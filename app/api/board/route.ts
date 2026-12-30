import { json } from "@/lib/http";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

// Order-ready screen data (BK style). Tokens only, no names or numbers.
export async function GET() {
  const since = new Date(Date.now() - 6 * 3600_000).toISOString();
  const orders = await getStore().listOrders({ sinceIso: since, statuses: ["placed", "accepted", "preparing", "ready"] });
  const visible = orders.filter((o) => o.paymentStatus !== "pending" && o.paymentStatus !== "failed");
  return json({
    preparing: visible.filter((o) => o.status !== "ready").map((o) => o.token).sort((a, b) => a - b),
    ready: visible.filter((o) => o.status === "ready").map((o) => o.token).sort((a, b) => a - b),
  });
}
