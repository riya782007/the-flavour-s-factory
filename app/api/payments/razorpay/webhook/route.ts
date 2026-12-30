// Razorpay webhook (backup for when the customer closes the page before the callback).
// Subscribe to: payment.captured, payment.failed. Secret = RAZORPAY_WEBHOOK_SECRET.
import { fail, json } from "@/lib/http";
import { notifyConfirmed } from "@/lib/orders";
import { verifyWebhookSignature } from "@/lib/payments/razorpay";
import { getStore } from "@/lib/store";

export async function POST(req: Request) {
  const raw = await req.text();
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  if (!(await verifyWebhookSignature(raw, sig))) return fail("bad signature", 401);
  const evt = JSON.parse(raw) as { event: string; payload?: { payment?: { entity?: { id: string; order_id: string } } } };
  const p = evt.payload?.payment?.entity;
  if (!p?.order_id) return json({ ok: true });
  const store = getStore();
  const order = await store.findOrderByRazorpayId(p.order_id);
  if (!order) return json({ ok: true });
  if (evt.event === "payment.captured" && order.paymentStatus !== "paid") {
    const u = await store.updateOrder(order.id, { paymentStatus: "paid", razorpayPaymentId: p.id });
    if (u) await notifyConfirmed(u);
  } else if (evt.event === "payment.failed" && order.paymentStatus === "pending") {
    await store.updateOrder(order.id, { paymentStatus: "failed" });
  }
  return json({ ok: true });
}
