"use client";
import { useMemo, useState } from "react";
import { DietMark } from "./DietMark";
import { ItemArt } from "./ItemArt";
import { inr } from "@/lib/format";
import type { MenuItem, Preferences } from "@/lib/types";

function defaultChoices(item: MenuItem, prefs?: Preferences): string[] {
  const out: string[] = [];
  const fav = prefs?.favouriteDosa;
  for (const g of item.optionGroups) {
    if (g.min < 1) continue;
    let pick = g.choices[g.id === "crisp" ? 1 : 0]?.id;
    if (fav && g.id === "crisp" && g.choices.some((c) => c.id === fav.crisp)) pick = fav.crisp;
    if (fav && g.id === "ghee" && g.choices.some((c) => c.id === fav.ghee)) pick = fav.ghee;
    if (g.id === "spice" && prefs?.spice) pick = `spice-${prefs.spice}`;
    if (pick) out.push(pick);
  }
  if (fav?.filling && item.optionGroups.some((g) => g.choices.some((c) => c.id === fav.filling))) out.push(fav.filling);
  return out;
}

export function ItemSheet({ item, prefs, onClose, onAdd }: {
  item: MenuItem;
  prefs?: Preferences;
  onClose: () => void;
  onAdd: (choiceIds: string[], meal: boolean, qty: number, note?: string) => void;
}) {
  const [choices, setChoices] = useState<string[]>(() => defaultChoices(item, prefs));
  const [meal, setMeal] = useState(false);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState(() => [prefs?.jain && "Jain", prefs?.noOnion && "No onion", prefs?.lessOil && "Less oil"].filter(Boolean).join(", "));

  const unit = useMemo(() => {
    let p = item.pricePaise;
    for (const g of item.optionGroups) for (const c of g.choices) if (choices.includes(c.id)) p += c.pricePaise;
    if (meal && item.mealUpgrade) p += item.mealUpgrade.pricePaise;
    return p;
  }, [choices, meal, item]);

  function toggle(groupId: string, choiceId: string) {
    const g = item.optionGroups.find((x) => x.id === groupId)!;
    const ids = new Set(g.choices.map((c) => c.id));
    setChoices((cur) => {
      if (g.max === 1) return [...cur.filter((c) => !ids.has(c)), choiceId];
      if (cur.includes(choiceId)) return cur.filter((c) => c !== choiceId);
      if (cur.filter((c) => ids.has(c)).length >= g.max) return cur;
      return [...cur, choiceId];
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center" onClick={onClose} role="dialog" aria-modal aria-label={item.name}>
      <div className="pop max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] bg-cream sm:rounded-[2rem]" onClick={(e) => e.stopPropagation()}>
        <div className="relative h-44"><ItemArt categoryId={item.categoryId} name={item.name} image={item.image} />
          <button onClick={onClose} className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg" aria-label="Close">✕</button>
        </div>
        <div className="p-5">
          <div className="flex items-center gap-2"><DietMark diet={item.diet} /><h3 className="font-display text-2xl font-bold">{item.name}</h3></div>
          {item.nameHi && <div className="text-sm text-muted">{item.nameHi}</div>}
          <p className="mt-1 text-muted">{item.description}</p>
          <div className="mt-1 text-xs text-muted">{item.kcal ? `${item.kcal} kcal · ` : ""}{inr(item.pricePaise)}</div>

          {item.mealUpgrade && (
            <button onClick={() => setMeal(!meal)} className={`mt-4 flex w-full items-center justify-between rounded-2xl border-2 p-4 text-left transition ${meal ? "border-chilli bg-chilli/5" : "border-dashed border-ink/20 bg-white"}`}>
              <div>
                <div className="font-bold">🍱 {item.mealUpgrade.label}</div>
                <div className="text-sm text-muted">Most people make it a meal</div>
              </div>
              <span className="chip bg-chilli text-white">{meal ? "✓ Added" : `+${inr(item.mealUpgrade.pricePaise)}`}</span>
            </button>
          )}

          {item.optionGroups.map((g) => (
            <fieldset key={g.id} className="mt-5">
              <legend className="mb-2 flex w-full justify-between font-semibold">
                <span>{g.label}</span>
                <span className="text-xs font-normal text-muted">{g.min ? "Required" : g.max > 1 ? `Up to ${g.max}` : "Optional"}</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {g.choices.map((c) => {
                  const on = choices.includes(c.id);
                  return (
                    <button key={c.id} type="button" onClick={() => toggle(g.id, c.id)} aria-pressed={on}
                      className={`rounded-full border px-4 py-2 text-sm font-medium transition ${on ? "border-leaf bg-leaf text-white" : "border-ink/15 bg-white"}`}>
                      {c.label}{c.pricePaise ? ` +${inr(c.pricePaise)}` : ""}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <label className="mt-5 block text-sm font-semibold">Note for the kitchen
            <input className="input mt-1" maxLength={140} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Jain, no onion, sambar on the side" />
          </label>
        </div>
        <div className="sticky bottom-0 flex items-center gap-3 border-t border-ink/10 bg-cream p-4">
          <div className="flex items-center rounded-full bg-white ring-1 ring-ink/10">
            <button className="h-11 w-11 text-xl" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Less">−</button>
            <span className="w-6 text-center font-bold">{qty}</span>
            <button className="h-11 w-11 text-xl" onClick={() => setQty(Math.min(20, qty + 1))} aria-label="More">+</button>
          </div>
          <button className="btn-primary flex-1 text-lg" onClick={() => onAdd(choices, meal, qty, note.trim() || undefined)} disabled={!item.available}>
            {item.available ? `Add · ${inr(unit * qty)}` : "Sold out"}
          </button>
        </div>
      </div>
    </div>
  );
}
