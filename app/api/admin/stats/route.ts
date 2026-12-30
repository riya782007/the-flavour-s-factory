import { json, requireStaff } from "@/lib/http";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireStaff();
  if (denied) return denied;
  const store = getStore();
  const istMidnight = new Date(Date.now() + 330 * 60_000);
  istMidnight.setUTCHours(0, 0, 0, 0);
  const since = new Date(istMidnight.getTime() - 330 * 60_000).toISOString();
  const orders = (await store.listOrders({ sinceIso: since, limit: 1000 })).filter((o) => o.status !== "cancelled" && o.paymentStatus !== "pending" && o.paymentStatus !== "failed");
  const revenue = orders.reduce((s, o) => s + o.totalPaise, 0);
  const counts = new Map<string, number>();
  for (const o of orders) for (const l of o.lines) counts.set(l.name, (counts.get(l.name) ?? 0) + l.qty);
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const rated = orders.filter((o) => o.rating);
  const meals = orders.reduce((s, o) => s + o.lines.filter((l) => l.meal).length, 0);
  const linesTotal = orders.reduce((s, o) => s + o.lines.length, 0);
  return json({
    orders: orders.length,
    revenuePaise: revenue,
    aovPaise: orders.length ? Math.round(revenue / orders.length) : 0,
    online: orders.filter((o) => o.paymentMethod === "upi_online").length,
    qr: orders.filter((o) => o.source === "qr").length,
    members: orders.filter((o) => o.customerPhone).length,
    mealAttachPct: linesTotal ? Math.round((meals / linesTotal) * 100) : 0,
    avgRating: rated.length ? +(rated.reduce((s, o) => s + (o.rating ?? 0), 0) / rated.length).toFixed(1) : null,
    top,
  });
}
