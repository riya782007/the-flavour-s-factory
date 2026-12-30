// Meta WhatsApp Cloud API webhook. Callback URL: https://YOUR_DOMAIN/api/whatsapp/webhook
// Verify token = WHATSAPP_VERIFY_TOKEN; subscribe to the "messages" field.
import { hmacHex, safeEqual } from "@/lib/crypto";
import { fail, json } from "@/lib/http";
import { toE164 } from "@/lib/loyalty";
import { getStore } from "@/lib/store";
import { sendText } from "@/lib/whatsapp";
import { replyFor } from "@/lib/whatsapp/inbound";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const token = process.env.WHATSAPP_VERIFY_TOKEN;
  if (token && u.searchParams.get("hub.mode") === "subscribe" && u.searchParams.get("hub.verify_token") === token) {
    return new Response(u.searchParams.get("hub.challenge") ?? "", { status: 200 });
  }
  return new Response("forbidden", { status: 403 });
}

interface WaPayload {
  entry?: { changes?: { value?: {
    messages?: { from: string; id: string; type: string; text?: { body: string }; button?: { text: string }; interactive?: { button_reply?: { title: string } } }[];
    statuses?: { id: string; status: "sent" | "delivered" | "read" | "failed"; errors?: { title?: string }[] }[];
  } }[] }[];
}

export async function POST(req: Request) {
  const raw = await req.text();
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (!secret) return fail("not configured", 503);
  const sig = (req.headers.get("x-hub-signature-256") ?? "").replace(/^sha256=/, "");
  if (!safeEqual(sig, await hmacHex(secret, raw))) return fail("bad signature", 401);

  const body = JSON.parse(raw) as WaPayload;
  const store = getStore();
  for (const entry of body.entry ?? []) {
    for (const change of entry.changes ?? []) {
      for (const s of change.value?.statuses ?? []) {
        await store.updateMessageStatus(s.id, s.status, s.errors?.[0]?.title);
      }
      for (const m of change.value?.messages ?? []) {
        const phone = toE164(m.from);
        if (!phone) continue;
        const text = m.text?.body ?? m.button?.text ?? m.interactive?.button_reply?.title ?? "";
        await store.logMessage({ phone, kind: "text", body: text.slice(0, 1000), status: "received", providerId: m.id });
        if (text) await sendText(phone, await replyFor(phone, text));
      }
    }
  }
  return json({ ok: true });
}
