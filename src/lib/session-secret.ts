// Instrumentation and request handlers can load separate copies of this module.
const warningState = process as typeof process & { triangleSessionSecretWarned?: boolean };

export function resolveSessionSecret(
  env: Record<string, string | undefined> = process.env,
  warn = console.warn,
): string {
  const secret = env.SESSION_SECRET;
  if (secret?.trim()) return secret;

  if (env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET is not set. The app refuses to run in production without it. Set SESSION_SECRET on the host and restart.");
  }

  if (!warningState.triangleSessionSecretWarned) {
    warningState.triangleSessionSecretWarned = true;
    warn("[auth] SESSION_SECRET is not set. Using the local development secret.");
  }
  return "triangle-invoice-os-local-development-secret";
}
