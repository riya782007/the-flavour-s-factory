import { json, requireStaff } from "@/lib/http";
import { tierFor } from "@/lib/loyalty";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const denied = await requireStaff("owner");
  if (denied) return denied;
  const u = new URL(req.url);
  const lapsed = Number(u.searchParams.get("lapsed") ?? 0) || undefined;
  const customers = await getStore().listCustomers({ lapsedDays: lapsed, search: u.searchParams.get("q") ?? undefined, limit: 500 });
  return json({ customers: customers.map((c) => ({ ...c, tier: tierFor(c.lifetimePoints).tier })) });
}
