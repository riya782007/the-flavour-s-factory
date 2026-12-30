"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { DietMark } from "@/components/DietMark";
import { ItemArt } from "@/components/ItemArt";
import { ItemSheet } from "@/components/ItemSheet";
import { useMe, useMenu } from "@/components/useMenu";
import { cart, useCart } from "@/lib/cart-client";
import { inr, TAG_LABEL } from "@/lib/format";
import type { MenuItem, OrderMode } from "@/lib/types";

export function OrderApp() {
  const params = useSearchParams();
  const router = useRouter();
  const data = useMenu();
  const { me } = useMe();
  const c = useCart();
  const [openId, setOpenId] = useState<string | null>(() => params.get("item"));
  const [filter, setFilter] = useState<"all" | "veg" | "under199" | "healthy">("all");
  const [q, setQ] = useState("");
  const [toast, setToast] = useState("");
  const [activeCat, setActiveCat] = useState<string>("");
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const handled = useRef(false);
  const usualDone = useRef(false);

  // Apply ?mode=, ?table=, ?item=, ?usual=1 once the menu is loaded.
  useEffect(() => {
    if (!data || handled.current) return;
    handled.current = true;
    const mode = params.get("mode") as OrderMode | null;
    const table = params.get("table");
    if (table) cart.set({ mode: "dinein", table: table.toUpperCase().slice(0, 8) });
    else if (mode === "dinein" || mode === "takeaway") cart.set({ mode });
    const cat = params.get("cat");
    if (cat) setTimeout(() => sectionRefs.current[cat]?.scrollIntoView({ behavior: "smooth" }), 300);
  }, [data, params]);

  useEffect(() => {
    if (usualDone.current) return;
    if (params.get("usual") === "1" && me?.customer?.preferences.usual?.length) {
      usualDone.current = true;
      addUsual();
      router.replace("/order");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me]);

  const items = useMemo(() => {
    if (!data) return [];
    const s = q.trim().toLowerCase();
    return data.items.filter((i) =>
      (filter === "all" || (filter === "veg" && (i.diet === "veg" || i.diet === "jain")) || (filter === "under199" && i.pricePaise <= 19900) || (filter === "healthy" && i.tags.includes("healthy"))) &&
      (!s || i.name.toLowerCase().includes(s) || i.description.toLowerCase().includes(s) || (i.nameHi ?? "").includes(s)),
    );
  }, [data, filter, q]);

  const count = c.lines.reduce((s, l) => s + l.qty, 0);
  const subtotal = useMemo(() => {
    if (!data) return 0;
    const byId = new Map(data.items.map((i) => [i.id, i]));
    return c.lines.reduce((s, l) => {
      const it = byId.get(l.itemId);
      if (!it) return s;
      let p = it.pricePaise + (l.meal && it.mealUpgrade ? it.mealUpgrade.pricePaise : 0);
      for (const g of it.optionGroups) for (const ch of g.choices) if (l.choiceIds.includes(ch.id)) p += ch.pricePaise;
      return s + p * l.qty;
    }, 0);
  }, [c.lines, data]);

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 1800);
  }

  function addUsual() {
    const usual = me?.customer?.preferences.usual;
    if (!usual?.length) return;
    usual.forEach((l) => cart.add({ ...l }));
    flash("Your usual is in the cart ✓");
  }

  function quickAdd(item: MenuItem) {
    if (item.optionGroups.length || item.mealUpgrade) return setOpenId(item.id);
    cart.add({ itemId: item.id, qty: 1, choiceIds: [], meal: false });
    flash(`${item.name} added`);
  }

  if (!data) return <div className="p-10 text-center text-muted">Loading the menu…</div>;
  const open = openId ? data.items.find((i) => i.id === openId) ?? null : null;
  const usualNames = me?.customer?.preferences.usual?.map((l) => data.items.find((i) => i.id === l.itemId)?.name).filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl pb-32">
      {/* Top bar */}
      <div className="sticky top-0 z-30 bg-cream/95 backdrop-blur">
        <div className="flex items-center gap-3 px-4 pt-3">
          <Link href="/" className="text-2xl" aria-label="Home">←</Link>
          <div className="flex rounded-full bg-white p-1 ring-1 ring-ink/10">
            {(["takeaway", "dinein"] as const).map((m) => (
              <button key={m} onClick={() => cart.set({ mode: m, table: m === "takeaway" ? undefined : c.table })}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${c.mode === m ? "bg-leaf text-white" : ""}`}>
                {m === "takeaway" ? "🛍 Pick-up" : `🍽 Dine-in${c.table ? ` · ${c.table}` : ""}`}
              </button>
            ))}
          </div>
          <Link href="/club" className="ml-auto text-sm font-semibold text-leaf">{me?.signedIn ? `⭐ ${me.customer?.pointsBalance ?? 0} pts` : "Sign in"}</Link>
        </div>
        <div className="flex gap-2 px-4 py-2">
          <input className="input !rounded-full !py-2" placeholder="Search dosa, coffee, थाली…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search menu" />
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-2">
          {data.categories.map((cat) => (
            <button key={cat.id} onClick={() => { setActiveCat(cat.id); sectionRefs.current[cat.id]?.scrollIntoView({ behavior: "smooth", block: "start" }); }}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${activeCat === cat.id ? "bg-ink text-white" : "bg-white ring-1 ring-ink/10"}`}>
              {cat.emoji} {cat.name}
            </button>
          ))}
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3 text-xs">
          {([["all", "All"], ["veg", "🟢 Veg only"], ["under199", "Under ₹199"], ["healthy", "Light & healthy"]] as const).map(([k, l]) => (
            <button key={k} onClick={() => setFilter(k)} className={`chip shrink-0 ${filter === k ? "bg-turmeric text-ink" : "bg-white ring-1 ring-ink/10"}`}>{l}</button>
          ))}
        </div>
      </div>

      {!data.settings.acceptingOrders && (
        <div className="mx-4 mt-2 rounded-2xl bg-chilli/10 p-4 text-sm font-semibold text-chilli">We've paused online orders for a few minutes. Please order at the counter.</div>
      )}

      {/* Your usual (Chaayos-style) */}
      {usualNames && usualNames.length > 0 && (
        <div className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-3xl bg-leaf p-4 text-white">
          <div>
            <div className="text-xs uppercase tracking-wide text-white/70">Welcome back{me?.customer?.name ? `, ${me.customer.name}` : ""}</div>
            <div className="font-bold">Your usual: {usualNames.join(" + ")}</div>
          </div>
          <button className="btn shrink-0 bg-turmeric !py-2 text-ink" onClick={addUsual}>Add all</button>
        </div>
      )}

      {/* Sections */}
      {data.categories.map((cat) => {
        const list = items.filter((i) => i.categoryId === cat.id);
        if (!list.length) return null;
        return (
          <section key={cat.id} ref={(el) => { sectionRefs.current[cat.id] = el; }} className="scroll-mt-48 px-4 pt-6">
            <h2 className="font-display text-2xl font-bold">{cat.emoji} {cat.name}</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((i) => (
                <div key={i.id} className={`card flex gap-3 overflow-hidden p-3 ${!i.available ? "opacity-50" : ""}`}>
                  <button className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl" onClick={() => setOpenId(i.id)} aria-label={`Open ${i.name}`}>
                    <ItemArt categoryId={i.categoryId} name={i.name} image={i.image} />
                  </button>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <button className="text-left" onClick={() => setOpenId(i.id)}>
                      <div className="flex items-center gap-1.5"><DietMark diet={i.diet} size={12} /><span className="font-bold leading-tight">{i.name}</span></div>
                      <p className="mt-0.5 line-clamp-2 text-xs text-muted">{i.description}</p>
                    </button>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div>
                        <span className="font-bold">{inr(i.pricePaise)}</span>
                        {i.tags.filter((t) => TAG_LABEL[t]).slice(0, 1).map((t) => <span key={t} className="chip ml-2 bg-turmeric/25 text-[10px]">{TAG_LABEL[t]}</span>)}
                      </div>
                      {i.available ? (
                        <button className="rounded-full bg-chilli px-4 py-1.5 text-sm font-bold text-white" onClick={() => quickAdd(i)}>ADD{i.optionGroups.length ? " +" : ""}</button>
                      ) : <span className="text-xs font-bold text-chilli">Sold out</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      {open && (
        <ItemSheet item={open} prefs={me?.customer?.preferences} onClose={() => setOpenId(null)}
          onAdd={(choiceIds, meal, qty, note) => { cart.add({ itemId: open.id, qty, choiceIds, meal, note }); setOpenId(null); flash(`${open.name} added`); }} />
      )}

      {toast && <div className="pop fixed left-1/2 top-24 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white shadow-lg">{toast}</div>}

      {count > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 p-3">
          <Link href="/checkout" className="mx-auto flex max-w-lg items-center justify-between rounded-full bg-leaf px-6 py-4 text-white shadow-2xl">
            <span className="font-semibold">{count} item{count > 1 ? "s" : ""} · {inr(subtotal)}</span>
            <span className="font-bold">View cart →</span>
          </Link>
        </div>
      )}
    </div>
  );
}
