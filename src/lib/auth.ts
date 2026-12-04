import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { compare } from "bcryptjs";
import { jwtVerify, SignJWT } from "jose";
import { cache } from "react";
import { readData, readDataForRequest } from "@/lib/store";
import type { User } from "@/lib/types";
import { isActiveUser, sessionVersionMatches } from "@/lib/user-access";

import { SESSION_COOKIE_MAX_AGE, SESSION_COOKIE_NAME as cookieName } from "@/lib/session-cookie";
import { resolveSessionSecret } from "@/lib/session-secret";

function secureSessionCookie() {
  if (process.env.SESSION_COOKIE_SECURE === "false") return false;
  if (process.env.SESSION_COOKIE_SECURE === "true") return true;
  return process.env.NODE_ENV === "production";
}

function secretKey() {
  return new TextEncoder().encode(resolveSessionSecret());
}

export type SessionUser = Pick<User, "id" | "name" | "email" | "role" | "featureAccess">;

export async function signIn(email: string, password: string) {
  const data = await readData();
  const user = data.users.find((item) => item.email.toLowerCase() === email.toLowerCase() && isActiveUser(item));
  if (!user) return null;
  const ok = await compare(password, user.passwordHash);
  if (!ok) return null;

  await issueSession(user);
  return user;
}

export async function issueSession(user: SessionUser & Pick<User, "sessionVersion">) {
  const token = await new SignJWT({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    sv: user.sessionVersion ?? 0,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .sign(secretKey());

  const cookieStore = await cookies();
  cookieStore.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: secureSessionCookie(),
    path: "/",
    maxAge: SESSION_COOKIE_MAX_AGE,
  });
}

export async function signOut() {
  const cookieStore = await cookies();
  cookieStore.delete(cookieName);
}

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (!token) return null;

  const key = secretKey();
  try {
    const verified = await jwtVerify(token, key);
    const payload = verified.payload;
    const user = (await readDataForRequest()).users.find((item) => item.id === payload.id && isActiveUser(item));
    if (!user || !sessionVersionMatches(user, payload.sv)) return null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      featureAccess: user.featureAccess,
    };
  } catch {
    return null;
  }
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
