// Win-back and broadcast campaigns. Marketing templates only go to opted-in customers,
// and nobody gets more than one marketing message in 14 days.
import { getStore } from "./store";
import type { TemplateKey } from "./whatsapp/templates";
import { sendTemplate } from "./whatsapp";

const site = () => process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function runCampaign(args: {
  kind: "winback" | "new_dish" | "birthday";
  lapsedDays?: number;
  dish?: string;
  code?: string;
  dryRun: boolean;
  cap?: number;
}) {
  const store = getStore();
  const cap = Math.min(args.cap ?? Number(process.env.CAMPAIGN_DAILY_CAP ?? 200), 1000);
  const all = await store.listCustomers({ lapsedDays: args.kind === "winback" ? args.lapsedDays ?? 30 : undefined, limit: 5000 });
  const recent = await store.listMessages(1000);
  const since = Date.now() - 14 * 86400_000;
  const recentlyMarketed = new Set(recent.filter((m) => m.campaign && Date.parse(m.createdAt) > since && m.status !== "dry_run").map((m) => m.phone));
  const month = String(new Date(Date.now() + 330 * 60_000).getUTCMonth() + 1).padStart(2, "0");

  let audience = all.filter((c) => c.waOptIn && !recentlyMarketed.has(c.phone));
  if (args.kind === "birthday") audience = audience.filter((c) => c.birthday?.startsWith(month));
  audience = audience.slice(0, cap);

  const template: TemplateKey = args.kind;
  const sample = audience.slice(0, 3).map((c) => c.name || c.phone.slice(-4));
  if (args.dryRun) return { audience: audience.length, sent: 0, sample, estCostINR: +(audience.length * 0.8631 * 1.18).toFixed(0) };

  let sent = 0;
  for (const c of audience) {
    const name = c.name || "friend";
    const vars =
      args.kind === "winback" ? [name, "Your favourite dosa is on the tawa.", args.code || "MISSYOU"]
      : args.kind === "birthday" ? [name, args.code || "BDAYCOFFEE"]
      : [name, args.dish || "special", `${site()}/order`];
    const r = await sendTemplate({ phone: c.phone, template, vars, campaign: `${args.kind}-${new Date().toISOString().slice(0, 10)}` });
    if (r.ok) sent++;
  }
  return { audience: audience.length, sent, sample, estCostINR: +(sent * 0.8631 * 1.18).toFixed(0) };
}
