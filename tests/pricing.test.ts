import { describe, expect, it } from "vitest";
import { menuItems } from "@/lib/menu-seed";
import { computeTotals, offerApplies, priceLine, PricingError } from "@/lib/pricing";
import { defaultOffers, defaultSettings } from "@/lib/store/defaults";

const menu = new Map(menuItems.map((i) => [i.id, i]));
const dosa = menu.get("masala-dosa")!;

describe("priceLine", () => {
  it("adds option and meal prices, defaults required groups", () => {
    const l = priceLine(dosa, { itemId: dosa.id, qty: 2, choiceIds: ["ghee-loaded", "x-cheese"], meal: true });
    // 159 + 30 ghee + 40 cheese + 99 meal = 328
    expect(l.unitPaise).toBe(32800);
    expect(l.totalPaise).toBe(65600);
    expect(l.choiceLabels).toContain("Soft"); // crisp defaulted to first choice
  });
  it("rejects unknown options and bad qty", () => {
    expect(() => priceLine(dosa, { itemId: dosa.id, qty: 1, choiceIds: ["nope"], meal: false })).toThrow(PricingError);
    expect(() => priceLine(dosa, { itemId: dosa.id, qty: 0, choiceIds: [], meal: false })).toThrow(PricingError);
    expect(() => priceLine(menu.get("idli-2")!, { itemId: "idli-2", qty: 1, choiceIds: [], meal: true })).toThrow(PricingError);
  });
  it("rejects too many single-choice picks", () => {
    expect(() => priceLine(dosa, { itemId: dosa.id, qty: 1, choiceIds: ["spice-mild", "spice-hot"], meal: false })).toThrow(PricingError);
  });
});

describe("computeTotals", () => {
  it("applies GST, packing for pick-up, and caps points", () => {
    const t = computeTotals({
      lines: [{ itemId: "masala-dosa", qty: 2, choiceIds: [], meal: false }],
      menu, settings: defaultSettings, mode: "takeaway", firstOrder: false, pointsToRedeem: 999, pointsBalance: 999,
    });
    expect(t.subtotalPaise).toBe(31800);
    // 30% cap of 318 = 95.4 -> 95 points
    expect(t.pointsRedeemed).toBe(95);
    expect(t.packingPaise).toBe(1000);
    const taxable = 31800 - 9500 + 1000;
    expect(t.taxPaise).toBe(Math.round(taxable * 0.05));
    expect(t.totalPaise).toBe(taxable + t.taxPaise);
  });
  it("never lets points exceed the balance", () => {
    const t = computeTotals({ lines: [{ itemId: "south-thali", qty: 1, choiceIds: [], meal: false }], menu, settings: defaultSettings, mode: "dinein", firstOrder: false, pointsToRedeem: 50, pointsBalance: 20 });
    expect(t.pointsRedeemed).toBe(20);
    expect(t.packingPaise).toBe(0);
  });
  it("refuses sold-out items", () => {
    const m = new Map(menu);
    m.set("vada-1", { ...menu.get("vada-1")!, available: false });
    expect(() => computeTotals({ lines: [{ itemId: "vada-1", qty: 1, choiceIds: [], meal: false }], menu: m, settings: defaultSettings, mode: "dinein", firstOrder: false })).toThrow(/sold out/);
  });
  it("first-order offer needs a first order and a minimum", () => {
    const welcome = defaultOffers.find((o) => o.code === "WELCOME50")!;
    expect(offerApplies(welcome, { subtotalPaise: 30000, mode: "takeaway", firstOrder: false }).ok).toBe(false);
    expect(offerApplies(welcome, { subtotalPaise: 10000, mode: "takeaway", firstOrder: true }).ok).toBe(false);
    expect(offerApplies(welcome, { subtotalPaise: 30000, mode: "takeaway", firstOrder: true }).ok).toBe(true);
  });
  it("happy hour respects IST time and weekday", () => {
    const coffee = defaultOffers.find((o) => o.code === "COFFEEHOUR")!;
    // Wed 30 Dec 2026, 16:00 IST = 10:30 UTC
    expect(offerApplies(coffee, { subtotalPaise: 20000, mode: "dinein", firstOrder: false, now: new Date("2026-12-30T10:30:00Z") }).ok).toBe(true);
    // 19:00 IST
    expect(offerApplies(coffee, { subtotalPaise: 20000, mode: "dinein", firstOrder: false, now: new Date("2026-12-30T13:30:00Z") }).ok).toBe(false);
    // Sunday 3 Jan 2027 16:00 IST
    expect(offerApplies(coffee, { subtotalPaise: 20000, mode: "dinein", firstOrder: false, now: new Date("2027-01-03T10:30:00Z") }).ok).toBe(false);
  });
});
