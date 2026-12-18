import { requireUser } from "@/lib/auth";
import { can, canAccessCompany } from "@/lib/rbac";
import { fareQuery, findRailFare } from "@/lib/rail-fares";

export async function POST(request: Request) {
  const user = await requireUser();
  if (!can(user, "submit:expenses") || !canAccessCompany(user, "JAPAN")) {
    return Response.json({ error: "権限がありません" }, { status: 403 });
  }
  const query = fareQuery.safeParse(await request.json().catch(() => null));
  if (!query.success) return Response.json({ message: "利用日と駅名を確認してください。" }, { status: 400 });
  return Response.json(await findRailFare(query.data));
}
