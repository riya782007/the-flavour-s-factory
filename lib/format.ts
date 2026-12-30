export function inr(paise: number) {
  const r = paise / 100;
  return "₹" + r.toLocaleString("en-IN", { minimumFractionDigits: r % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

export const DIET: Record<string, { label: string; color: string }> = {
  veg: { label: "Veg", color: "#1f8a3a" },
  jain: { label: "Jain friendly", color: "#1f8a3a" },
  egg: { label: "Contains egg", color: "#c98a00" },
  nonveg: { label: "Non-veg", color: "#b3261e" },
};

export const ITEM_EMOJI: Record<string, string> = {
  dosa: "🥞", "idli-vada": "🍘", uttapam: "🫓", meals: "🍛", drinks: "☕", sweets: "🍮", deals: "🍱",
};

export const TAG_LABEL: Record<string, string> = {
  bestseller: "Bestseller", trending: "Trending", new: "New", chef: "Chef's pick", healthy: "Light", under199: "Under ₹199", value: "Value", under299: "Under ₹299",
};
