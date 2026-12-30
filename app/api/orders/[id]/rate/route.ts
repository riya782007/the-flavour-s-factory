import { fail, json, readJson } from "@/lib/http";
import { getStore } from "@/lib/store";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const { rating } = await readJson<{ rating: number }>(req);
  if (![1, 2, 3, 4, 5].includes(rating)) return fail("Pick 1 to 5 stars");
  const store = getStore();
  const o = await store.getOrder(id);
  if (!o || o.rating) return fail("Already rated or not found");
  await store.updateOrder(id, { rating });
  return json({ ok: true });
}
