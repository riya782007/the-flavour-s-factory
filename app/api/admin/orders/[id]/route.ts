import { fail, json, readJson, requireStaff } from "@/lib/http";
import { OrderError, setOrderStatus } from "@/lib/orders";
import { getStore } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const denied = await requireStaff();
  if (denied) return denied;
  const { id } = await ctx.params;
  const body = await readJson<{ status?: OrderStatus; paid?: boolean }>(req);
  try {
    let order = null;
    if (body.paid) order = await getStore().updateOrder(id, { paymentStatus: "paid" });
    if (body.status) order = await setOrderStatus(id, body.status);
    return json({ order });
  } catch (e) {
    return fail(e instanceof OrderError ? e.message : "Update failed");
  }
}
