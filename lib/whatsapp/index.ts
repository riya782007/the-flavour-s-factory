// WhatsApp sending. One function for every sender so the consent check can't be skipped.
// Provider is chosen by WHATSAPP_PROVIDER: "meta" (Cloud API, cheapest, no middleman) or
// "dry_run" (default: logs only). The restaurant's existing provider can be added as another adapter.
import { getStore } from "../store";
import { TEMPLATES, type TemplateKey } from "./templates";

const GRAPH = "https://graph.facebook.com/v23.0";

export function whatsappMode(): "meta" | "dry_run" {
  return process.env.WHATSAPP_PROVIDER === "meta" && process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID ? "meta" : "dry_run";
}

/** wa.me click-to-chat link for the restaurant number (free; customer starts the chat). */
export function waLink(text: string): string {
  const num = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}

async function metaSend(body: Record<string, unknown>): Promise<{ id?: string; error?: string }> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(`${GRAPH}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", ...body }),
    });
    const json = (await res.json().catch(() => ({}))) as { messages?: { id: string }[]; error?: { message?: string } };
    if (res.ok) return { id: json.messages?.[0]?.id };
    if (res.status < 500 && res.status !== 429) return { error: json.error?.message ?? `HTTP ${res.status}` };
    await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
  }
  return { error: "WhatsApp API unavailable" };
}

export async function sendTemplate(args: {
  phone: string;
  template: TemplateKey;
  vars: string[];
  campaign?: string;
  lang?: string;
}): Promise<{ ok: boolean; status: string; error?: string }> {
  const def = TEMPLATES[args.template];
  const store = getStore();
  if (def.category === "marketing") {
    const c = await store.getCustomer(args.phone);
    if (!c?.waOptIn) {
      return { ok: false, status: "skipped", error: "No WhatsApp marketing consent" };
    }
  }
  const to = args.phone.replace("+", "");
  if (whatsappMode() === "dry_run") {
    await store.logMessage({ phone: args.phone, kind: "template", template: def.name, body: fill(def.sample, args.vars), status: "dry_run", campaign: args.campaign });
    return { ok: true, status: "dry_run" };
  }
  const params = args.vars.map((v) => ({ type: "text", text: v.slice(0, 900) }));
  const components: unknown[] = [{ type: "body", parameters: params }];
  if (def.category === "authentication") {
    components.push({ type: "button", sub_type: "url", index: "0", parameters: [{ type: "text", text: args.vars[0] }] });
  }
  const r = await metaSend({
    to,
    type: "template",
    template: { name: def.name, language: { code: args.lang ?? process.env.WHATSAPP_TEMPLATE_LANG ?? "en" }, components },
  });
  await store.logMessage({
    phone: args.phone, kind: "template", template: def.name, body: fill(def.sample, args.vars),
    status: r.id ? "sent" : "failed", providerId: r.id, error: r.error, campaign: args.campaign,
  });
  return { ok: !!r.id, status: r.id ? "sent" : "failed", error: r.error };
}

/** Free-form text. Only allowed inside the 24-hour window the customer opened. */
export async function sendText(phone: string, text: string) {
  const store = getStore();
  if (whatsappMode() === "dry_run") {
    await store.logMessage({ phone, kind: "text", body: text, status: "dry_run" });
    return { ok: true };
  }
  const r = await metaSend({ to: phone.replace("+", ""), type: "text", text: { body: text.slice(0, 4000), preview_url: true } });
  await store.logMessage({ phone, kind: "text", body: text, status: r.id ? "sent" : "failed", providerId: r.id, error: r.error });
  return { ok: !!r.id };
}

export function fill(sample: string, vars: string[]) {
  return sample.replace(/\{\{(\d+)\}\}/g, (_, n) => vars[Number(n) - 1] ?? "");
}
