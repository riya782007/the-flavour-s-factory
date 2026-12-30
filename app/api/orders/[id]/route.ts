import { fail, json } from "@/lib/http";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

// Public tracking view: the unguessable order id is the key. Phone numbers are never returned.
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const order = await getStore().getOrder(id);
  if (!order) return fail("Order not found", 404);
  const { customerPhone: _p, razorpayPaymentId: _r, address: _a, ...pub } = order;
  void _p; void _r; void _a;
  const settings = await getStore().getSettings();
  return json({ ...pub, googleReviewUrl: settings.googleReviewUrl });
}
