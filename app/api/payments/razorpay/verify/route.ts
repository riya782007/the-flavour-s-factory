import { fail, json, readJson } from "@/lib/http";
import { notifyConfirmed } from "@/lib/orders";
import { verifyPaymentSignature } from "@/lib/payments/razorpay";
import { getStore } from "@/lib/store";

export async function POST(req: Request) {
  const b = await readJson<{ razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }>(req);
  if (!b.razorpay_order_id || !b.razorpay_payment_id || !b.razorpay_signature) return fail("Missing payment details");
  if (!(await verifyPaymentSignature(b.razorpay_order_id, b.razorpay_payment_id, b.razorpay_signature))) return fail("Payment could not be verified", 400);
  const store = getStore();
  const order = await store.findOrderByRazorpayId(b.razorpay_order_id);
  if (!order) return fail("Order not found", 404);
  if (order.paymentStatus !== "paid") {
    const updated = await store.updateOrder(order.id, { paymentStatus: "paid", razorpayPaymentId: b.razorpay_payment_id });
    if (updated) await notifyConfirmed(updated);
  }
  return json({ ok: true, id: order.id });
}
