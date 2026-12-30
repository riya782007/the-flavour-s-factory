import { clientIp, fail, json, rateLimit, readJson } from "@/lib/http";
import { OrderError, placeOrder, type PlaceOrderInput } from "@/lib/orders";
import { getCustomerPhone } from "@/lib/session";

export async function POST(req: Request) {
  if (!rateLimit(`order:${clientIp(req)}`, 10, 10 * 60_000)) return fail("Too many orders from this device. Please ask at the counter.", 429);
  try {
    const body = await readJson<PlaceOrderInput & { website?: string }>(req);
    if (body.website) return fail("Bad request"); // honeypot
    const { order, razorpayKeyId } = await placeOrder({ ...body, sessionPhone: await getCustomerPhone() });
    return json({ id: order.id, token: order.token, totalPaise: order.totalPaise, razorpayOrderId: order.razorpayOrderId, razorpayKeyId, paymentStatus: order.paymentStatus });
  } catch (e) {
    if (e instanceof OrderError) return fail(e.message);
    console.error("order failed", e);
    return fail("Something went wrong placing your order. Please try again.", 500);
  }
}
