// What the bot replies to inbound WhatsApp messages. Replies are "service" messages:
// the first 1,000 a month per number are free in India.
import { formatINR } from "../pricing";
import { tierFor } from "../loyalty";
import { getStore } from "../store";

const site = () => process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const STOP = /^(stop|unsubscribe|opt ?out|रोकें|बंद)$/i;
const START = /^(start|subscribe|join)$/i;

export async function replyFor(phone: string, text: string): Promise<string> {
  const store = getStore();
  const t = text.trim();
  const c = await store.getCustomer(phone);

  if (STOP.test(t)) {
    if (c) await store.upsertCustomer({ ...c, waOptIn: false, waOptInAt: new Date().toISOString(), waOptInSource: "whatsapp_stop" });
    return "You won't get offers from us on WhatsApp any more. You'll still get updates for orders you place. Reply START to join again.";
  }
  if (START.test(t)) {
    if (c) {
      await store.upsertCustomer({ ...c, waOptIn: true, waOptInAt: new Date().toISOString(), waOptInSource: "whatsapp_start" });
      return "You're in! We'll send Dosa Club offers now and then. Reply STOP anytime.";
    }
    return `Join the Dosa Club with your first order here: ${site()}/order`;
  }
  if (/^(points|balance|club)$/i.test(t)) {
    if (!c) return `You're not in the Dosa Club yet. Your first order joins you and gets 50 welcome points: ${site()}/order`;
    const tier = tierFor(c.lifetimePoints);
    return `You have ${c.pointsBalance} points (worth ${formatINR(c.pointsBalance * 100)}). Tier: ${tier.tier}. See rewards: ${site()}/club`;
  }
  if (/^(status|track|where)/i.test(t)) {
    const [last] = c ? await store.customerOrders(phone, 1) : [];
    if (!last) return `No recent orders on this number. Order here: ${site()}/order`;
    return `Order #${last.token} is ${last.status}. Live status: ${site()}/track/${last.id}`;
  }
  const table = t.match(/^(?:table\s*)?(T?\d{1,3})$/i);
  if (table) {
    const code = table[1].toUpperCase().startsWith("T") ? table[1].toUpperCase() : `T${table[1]}`;
    return `Here's the menu for table ${code}. Order from your phone and we'll bring it over: ${site()}/t/${code}`;
  }
  if (/^(hi|hello|hey|menu|order|namaste|नमस्ते|hii+)/i.test(t)) {
    const usual = c?.preferences.usual?.length ? `\n\nWant your usual? One tap: ${site()}/order?usual=1` : "";
    return `Namaste${c?.name ? " " + c.name : ""}! 🙏 Welcome to The Flavour's Factory.\n\nOrder ahead and skip the queue: ${site()}/order${usual}\n\nReply POINTS for your Dosa Club balance, STATUS for your order.`;
  }
  return `Thanks for your message! Our team will reply shortly. Meanwhile you can order here: ${site()}/order\nReply MENU, POINTS or STATUS anytime.`;
}
