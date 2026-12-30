import { fail, json, readJson, requireStaff } from "@/lib/http";
import { getStore } from "@/lib/store";

export async function PATCH(req: Request) {
  const body = await readJson<{ id: string; available?: boolean; pricePaise?: number; tags?: string[] }>(req);
  // Staff may mark items sold out; only the owner changes prices and tags.
  const ownerOnly = body.pricePaise !== undefined || body.tags !== undefined;
  const denied = await requireStaff(ownerOnly ? "owner" : "staff");
  if (denied) return denied;
  if (body.pricePaise !== undefined && (!Number.isInteger(body.pricePaise) || body.pricePaise < 0 || body.pricePaise > 10_000_00)) return fail("Bad price");
  const patch: Record<string, unknown> = {};
  if (body.available !== undefined) patch.available = !!body.available;
  if (body.pricePaise !== undefined) patch.pricePaise = body.pricePaise;
  if (body.tags) patch.tags = body.tags.filter((t) => /^[a-z0-9-]{1,20}$/.test(t)).slice(0, 6);
  const item = await getStore().updateItem(body.id, patch);
  if (!item) return fail("Item not found", 404);
  return json({ item });
}
