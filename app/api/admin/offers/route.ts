import { fail, json, readJson, requireStaff } from "@/lib/http";
import { getStore } from "@/lib/store";
import type { Offer } from "@/lib/types";

export async function GET() {
  const denied = await requireStaff();
  if (denied) return denied;
  return json({ offers: await getStore().listOffers() });
}

export async function POST(req: Request) {
  const denied = await requireStaff("owner");
  if (denied) return denied;
  const o = await readJson<Offer>(req);
  if (!/^[A-Z0-9]{3,16}$/.test(o.code ?? "")) return fail("Code: 3 to 16 capital letters or digits");
  if (!o.title || o.title.length > 80) return fail("Add a short title");
  if (!["percent", "flat", "free_item"].includes(o.kind)) return fail("Bad offer type");
  if (o.kind === "percent" && (o.value < 1 || o.value > 60)) return fail("Percent must be 1 to 60");
  if (!Number.isInteger(o.value) || !Number.isInteger(o.minOrderPaise)) return fail("Amounts must be whole paise");
  const offer: Offer = { ...o, id: o.id || `of-${crypto.randomUUID().slice(0, 8)}`, code: o.code.toUpperCase(), description: (o.description ?? "").slice(0, 200) };
  return json({ offer: await getStore().upsertOffer(offer) });
}
