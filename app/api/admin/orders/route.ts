import { json, requireStaff } from "@/lib/http";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const denied = await requireStaff();
  if (denied) return denied;
  const hours = Math.min(Number(new URL(req.url).searchParams.get("hours") ?? 16), 24 * 7);
  const orders = await getStore().listOrders({ sinceIso: new Date(Date.now() - hours * 3600_000).toISOString(), limit: 300 });
  // Online orders show in the kitchen only once paid.
  return json({ orders: orders.filter((o) => o.paymentStatus !== "pending" && o.paymentStatus !== "failed") });
}
