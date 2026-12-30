// WhatsApp templates. Create each one in Meta WhatsApp Manager (or your provider) with the SAME
// name and variables, then wait for approval. Category decides the price (India, from 1 Oct 2026):
// utility/authentication ≈ ₹0.115, marketing ≈ ₹0.8631 per delivered message.
export type TemplateCategory = "utility" | "marketing" | "authentication";

export interface TemplateDef {
  name: string;
  category: TemplateCategory;
  vars: string[];
  sample: string;
}

export const TEMPLATES = {
  otp: { name: "ff_login_code", category: "authentication", vars: ["code"], sample: "{{1}} is your Flavour's Factory login code. It expires in 10 minutes." },
  order_confirmed: {
    name: "ff_order_confirmed", category: "utility", vars: ["name", "token", "eta", "link"],
    sample: "Hi {{1}}, your order #{{2}} is confirmed and will be ready in about {{3}} minutes. Track it: {{4}}",
  },
  order_ready: {
    name: "ff_order_ready", category: "utility", vars: ["name", "token"],
    sample: "{{1}}, order #{{2}} is ready at the counter. Enjoy!",
  },
  points_earned: {
    name: "ff_points_earned", category: "utility", vars: ["points", "balance"],
    sample: "You earned {{1}} Dosa Club points. Balance: {{2}} points.",
  },
  winback: {
    name: "ff_winback", category: "marketing", vars: ["name", "line", "code"],
    sample: "We miss you, {{1}}! {{2}} Show code {{3}} for a treat on your next visit. Reply STOP to opt out.",
  },
  birthday: {
    name: "ff_birthday", category: "marketing", vars: ["name", "code"],
    sample: "Happy birthday {{1}}! A free filter coffee is waiting for you this month. Code {{2}}. Reply STOP to opt out.",
  },
  new_dish: {
    name: "ff_new_dish", category: "marketing", vars: ["name", "dish", "link"],
    sample: "{{1}}, try our new {{2}} this week. Order ahead: {{3}}. Reply STOP to opt out.",
  },
} satisfies Record<string, TemplateDef>;

export type TemplateKey = keyof typeof TEMPLATES;
