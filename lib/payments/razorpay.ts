// Razorpay (UPI, cards, netbanking). Server-only. Uses the REST API directly: no SDK needed.
import { hmacHex, safeEqual } from "../crypto";

export function razorpayEnabled() {
  return !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export async function createRazorpayOrder(amountPaise: number, receipt: string): Promise<{ id: string }> {
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt: receipt.slice(0, 40), payment_capture: 1 }),
  });
  if (!res.ok) throw new Error(`Razorpay order failed (${res.status})`);
  return (await res.json()) as { id: string };
}

/** Checkout callback: signature = HMAC_SHA256(order_id|payment_id, key_secret). */
export async function verifyPaymentSignature(orderId: string, paymentId: string, signature: string) {
  const expected = await hmacHex(process.env.RAZORPAY_KEY_SECRET!, `${orderId}|${paymentId}`);
  return safeEqual(expected, signature);
}

/** Webhook: signature = HMAC_SHA256(raw body, webhook secret). */
export async function verifyWebhookSignature(rawBody: string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return false;
  return safeEqual(await hmacHex(secret, rawBody), signature);
}
