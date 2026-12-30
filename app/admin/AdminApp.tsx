"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { DietMark } from "@/components/DietMark";
import { inr } from "@/lib/format";
import type { Customer, MenuItem, MessageLog, Offer, Order, OrderStatus, Settings } from "@/lib/types";

type Tab = "orders" | "menu" | "offers" | "customers" | "settings";
const api = async (url: string, init?: RequestInit) => {
  const r = await fetch(url, { cache: "no-store", ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) } });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401) location.reload();
  if (!r.ok) throw new Error(d.error ?? "Failed");
  return d;
};

export function AdminApp({ role, demo, integrations, siteUrl }: { role: "owner" | "staff"; demo: boolean; integrations: Record<string, boolean>; siteUrl: string }) {
  const [tab, setTab] = useState<Tab>("orders");
  const tabs: [Tab, string][] = [["orders", "🔥 Orders"], ["menu", "📋 Menu"], ...(role === "owner" ? ([["offers", "🏷 Offers"], ["customers", "👥 Customers"], ["settings", "⚙️ Setup"]] as [Tab, string][]) : [])];
  return (
    <div className="min-h-dvh bg-[#f6efe2]">
      <header className="sticky top-0 z-30 flex items-center gap-2 bg-ink px-3 py-2 text-white">
        <img src="/icon.svg" alt="" className="h-8 w-8 rounded-lg" />
        <nav className="no-scrollbar flex flex-1 gap-1 overflow-x-auto">
          {tabs.map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${tab === k ? "bg-turmeric text-ink" : "text-white/80"}`}>{l}</button>
          ))}
        </nav>
        <button className="text-xs text-white/60" onClick={async () => { await fetch("/api/admin/logout", { method: "POST" }); location.reload(); }}>Lock</button>
      </header>
      {demo && <div className="bg-turmeric px-3 py-1.5 text-center text-xs font-semibold">Preview mode: sample data, resets on restart. Nothing is sent on WhatsApp.</div>}
      <main className="mx-auto max-w-7xl p-3 sm:p-5">
        {tab === "orders" && <Orders role={role} />}
        {tab === "menu" && <Menu role={role} />}
        {tab === "offers" && <Offers />}
        {tab === "customers" && <Customers />}
        {tab === "settings" && <Setup integrations={integrations} siteUrl={siteUrl} />}
      </main>
    </div>
  );
}

/* ---------------- Orders (kitchen display) ---------------- */
const COLS: { key: OrderStatus[]; title: string; next?: OrderStatus; nextLabel?: string; tone: string }[] = [
  { key: ["placed", "accepted"], title: "New", next: "preparing", nextLabel: "Start cooking", tone: "bg-chilli" },
  { key: ["preparing"], title: "On the tawa", next: "ready", nextLabel: "Mark ready", tone: "bg-turmeric" },
  { key: ["ready"], title: "Ready", next: "completed", nextLabel: "Handed over", tone: "bg-leaf" },
];

function beep() {
  try {
    const ctx = new AudioContext();
    const o = ctx.createOscillator();
    o.frequency.value = 880;
    o.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.25);
  } catch { /* ignore */ }
}

function Orders({ role }: { role: string }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<Record<string, unknown> | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [err, setErr] = useState("");
  const seen = useRef<Set<string>>(new Set());
  const first = useRef(true);
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async () => {
    try {
      const [o, s] = await Promise.all([api("/api/admin/orders"), api("/api/admin/stats")]);
      const fresh = (o.orders as Order[]).filter((x) => !seen.current.has(x.id) && x.status === "placed");
      if (fresh.length && !first.current) beep();
      (o.orders as Order[]).forEach((x) => seen.current.add(x.id));
      first.current = false;
      setOrders(o.orders);
      setStats(s);
      setNow(Date.now());
    } catch (e) { setErr((e as Error).message); }
  }, []);

  useEffect(() => {
    const start = setTimeout(load, 0);
    api("/api/admin/settings").then((d) => setSettings(d.settings)).catch(() => undefined);
    const t = setInterval(load, 4000);
    return () => { clearTimeout(start); clearInterval(t); };
  }, [load]);

  async function move(o: Order, status: OrderStatus) {
    try { await api(`/api/admin/orders/${o.id}`, { method: "PATCH", body: JSON.stringify({ status }) }); load(); } catch (e) { setErr((e as Error).message); }
  }
  async function markPaid(o: Order) {
    await api(`/api/admin/orders/${o.id}`, { method: "PATCH", body: JSON.stringify({ paid: true }) }); load();
  }
  async function toggleAccepting() {
    if (!settings) return;
    const d = await api("/api/admin/settings", { method: "PATCH", body: JSON.stringify({ acceptingOrders: !settings.acceptingOrders }) });
    setSettings(d.settings);
  }
  async function setPrep(m: number) {
    const d = await api("/api/admin/settings", { method: "PATCH", body: JSON.stringify({ avgPrepMinutes: m }) });
    setSettings(d.settings);
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {settings && (
          <>
            <button onClick={toggleAccepting} className={`btn !py-2 text-sm ${settings.acceptingOrders ? "bg-leaf text-white" : "bg-chilli text-white"}`}>
              {settings.acceptingOrders ? "● Taking online orders" : "■ Online orders paused"}
            </button>
            <label className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm">Prep time
              <select value={settings.avgPrepMinutes} onChange={(e) => setPrep(Number(e.target.value))} className="bg-transparent font-bold">
                {[8, 10, 12, 15, 20, 25, 30, 40].map((m) => <option key={m} value={m}>{m} min</option>)}
              </select>
            </label>
          </>
        )}
        <a href="/board" target="_blank" className="btn-ghost !py-2 text-sm">📺 Open TV board</a>
        {err && <span className="text-sm text-chilli">{err}</span>}
      </div>

      {stats && role === "owner" && (
        <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-6">
          <Stat k="Orders today" v={String(stats.orders)} />
          <Stat k="Sales today" v={inr(stats.revenuePaise as number)} />
          <Stat k="Avg order" v={inr(stats.aovPaise as number)} />
          <Stat k="Meal upgrades" v={`${stats.mealAttachPct}%`} />
          <Stat k="Club members" v={String(stats.members)} />
          <Stat k="Rating" v={stats.avgRating ? `${stats.avgRating}★` : "–"} />
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-3">
        {COLS.map((col) => {
          const list = orders.filter((o) => col.key.includes(o.status)).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
          return (
            <section key={col.title} className="rounded-3xl bg-white/60 p-2">
              <h2 className="flex items-center gap-2 px-2 py-1 font-bold"><span className={`h-3 w-3 rounded-full ${col.tone}`} />{col.title}<span className="ml-auto text-sm text-muted">{list.length}</span></h2>
              <div className="space-y-2">
                {list.map((o) => {
                  const mins = Math.floor((now - Date.parse(o.createdAt)) / 60000);
                  const late = mins > o.etaMinutes && o.status !== "ready";
                  return (
                    <article key={o.id} className={`card p-3 ${late ? "ring-2 ring-chilli" : ""}`}>
                      <div className="flex items-center justify-between">
                        <span className="font-display text-3xl font-bold">#{o.token}</span>
                        <span className={`text-sm font-bold ${late ? "text-chilli" : "text-muted"}`}>{mins} min</span>
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1 text-xs">
                        <span className="chip bg-ink text-white">{o.mode === "dinein" ? `Table ${o.table ?? "?"}` : "Pick-up"}</span>
                        <span className={`chip ${o.paymentStatus === "paid" ? "bg-leaf/15 text-leaf" : "bg-chilli/10 text-chilli"}`}>{o.paymentStatus === "paid" ? "Paid" : `Collect ${inr(o.totalPaise)}`}</span>
                        {o.customerName && <span className="chip bg-cream">{o.customerName}</span>}
                      </div>
                      <ul className="mt-2 space-y-1 text-sm">
                        {o.lines.map((l, i) => (
                          <li key={i}><b>{l.qty}×</b> {l.name}{l.choiceLabels.length > 0 && <span className="text-muted"> · {l.choiceLabels.join(", ")}</span>}{l.note && <div className="text-xs font-semibold text-chilli">“{l.note}”</div>}</li>
                        ))}
                      </ul>
                      {o.note && <div className="mt-1 rounded-lg bg-turmeric/20 p-1.5 text-xs">{o.note}</div>}
                      <div className="mt-2 flex gap-2">
                        {col.next && <button className="btn-leaf flex-1 !py-2 text-sm" onClick={() => move(o, col.next!)}>{col.nextLabel}</button>}
                        {o.paymentStatus !== "paid" && <button className="btn-ghost !py-2 text-sm" onClick={() => markPaid(o)}>Paid</button>}
                        {o.status !== "ready" && <button className="rounded-full px-2 text-xs text-muted" onClick={() => confirm(`Cancel order #${o.token}?`) && move(o, "cancelled")}>Cancel</button>}
                      </div>
                    </article>
                  );
                })}
                {!list.length && <p className="p-4 text-center text-sm text-muted">Nothing here</p>}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return <div className="card p-3"><div className="text-xs text-muted">{k}</div><div className="text-xl font-bold">{v}</div></div>;
}

/* ---------------- Menu ---------------- */
function Menu({ role }: { role: string }) {
  const [items, setItems] = useState<MenuItem[]>([]);
  const load = () => fetch("/api/menu", { cache: "no-store" }).then((r) => r.json()).then((d) => setItems(d.items));
  useEffect(() => { load(); }, []);
  async function patch(id: string, body: Record<string, unknown>) {
    await api("/api/admin/menu", { method: "PATCH", body: JSON.stringify({ id, ...body }) });
    load();
  }
  return (
    <div className="card divide-y divide-ink/5">
      <p className="p-4 text-sm text-muted">Tap a switch when something runs out. It disappears from online orders at once.{role === "owner" ? " Tap a price to change it." : ""}</p>
      {items.map((i) => (
        <div key={i.id} className="flex items-center gap-3 p-3">
          <DietMark diet={i.diet} size={12} />
          <div className="min-w-0 flex-1"><div className="font-semibold">{i.name}</div><div className="text-xs text-muted">{i.tags.join(" · ")}</div></div>
          {role === "owner" ? (
            <button className="rounded-full bg-cream px-3 py-1 text-sm font-bold" onClick={() => {
              const v = prompt(`New price for ${i.name} (₹)`, String(i.pricePaise / 100));
              if (v && /^\d+(\.\d{1,2})?$/.test(v)) patch(i.id, { pricePaise: Math.round(Number(v) * 100) });
            }}>{inr(i.pricePaise)}</button>
          ) : <span className="text-sm font-bold">{inr(i.pricePaise)}</span>}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="h-6 w-6 accent-leaf" checked={i.available} onChange={(e) => patch(i.id, { available: e.target.checked })} />
            <span className={i.available ? "text-leaf" : "text-chilli"}>{i.available ? "On" : "Sold out"}</span>
          </label>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Offers ---------------- */
function Offers() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [draft, setDraft] = useState({ code: "", title: "", kind: "percent", value: "10", min: "199", start: "", end: "", auto: false });
  const [err, setErr] = useState("");
  const load = () => api("/api/admin/offers").then((d) => setOffers(d.offers));
  useEffect(() => { load(); }, []);
  async function save(o: Offer) { try { await api("/api/admin/offers", { method: "POST", body: JSON.stringify(o) }); setErr(""); load(); } catch (e) { setErr((e as Error).message); } }
  const toMin = (t: string) => (t ? Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5)) : undefined);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-2">
        {offers.map((o) => (
          <div key={o.id} className="card flex items-center justify-between p-4">
            <div><div className="font-mono font-bold">{o.code}</div><div className="text-sm">{o.title}</div>
              <div className="text-xs text-muted">{o.autoApply ? "Auto-applies" : "Customer enters code"}{o.startMinute != null ? ` · ${Math.floor(o.startMinute / 60)}:00 to ${Math.floor((o.endMinute ?? 0) / 60)}:00` : ""}{o.firstOrderOnly ? " · first order" : ""}</div></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-6 w-6 accent-leaf" checked={o.active} onChange={(e) => save({ ...o, active: e.target.checked })} />{o.active ? "Live" : "Off"}</label>
          </div>
        ))}
      </div>
      <div className="card space-y-3 p-4">
        <h3 className="font-bold">New offer or happy hour</h3>
        <input className="input" placeholder="CODE (e.g. LUNCH20)" value={draft.code} onChange={(e) => setDraft({ ...draft, code: e.target.value.toUpperCase() })} />
        <input className="input" placeholder="Title customers see" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        <div className="flex gap-2">
          <select className="input" value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value })}><option value="percent">% off</option><option value="flat">₹ off</option></select>
          <input className="input" inputMode="numeric" placeholder="Value" value={draft.value} onChange={(e) => setDraft({ ...draft, value: e.target.value })} />
          <input className="input" inputMode="numeric" placeholder="Min ₹" value={draft.min} onChange={(e) => setDraft({ ...draft, min: e.target.value })} />
        </div>
        <div className="flex items-center gap-2 text-sm">Only between <input type="time" className="input !w-auto" value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} /> and <input type="time" className="input !w-auto" value={draft.end} onChange={(e) => setDraft({ ...draft, end: e.target.value })} /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5 accent-leaf" checked={draft.auto} onChange={(e) => setDraft({ ...draft, auto: e.target.checked })} />Apply automatically (no code needed)</label>
        <button className="btn-leaf w-full" onClick={() => save({
          id: "", code: draft.code, title: draft.title, description: draft.title, kind: draft.kind as Offer["kind"],
          value: draft.kind === "flat" ? Math.round(Number(draft.value) * 100) : Number(draft.value), minOrderPaise: Math.round(Number(draft.min || 0) * 100),
          startMinute: toMin(draft.start), endMinute: toMin(draft.end), active: true, autoApply: draft.auto,
        })}>Create offer</button>
        {err && <p className="text-sm text-chilli">{err}</p>}
      </div>
    </div>
  );
}

/* ---------------- Customers & WhatsApp ---------------- */
function Customers() {
  const [list, setList] = useState<(Customer & { tier: string })[]>([]);
  const [lapsed, setLapsed] = useState(0);
  const [q, setQ] = useState("");
  const [msgs, setMsgs] = useState<{ mode: string; messages: MessageLog[] } | null>(null);
  const [camp, setCamp] = useState<{ kind: "winback" | "new_dish" | "birthday"; dish: string; code: string }>({ kind: "winback", dish: "", code: "MISSYOU" });
  const [result, setResult] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    api(`/api/admin/customers?lapsed=${lapsed}&q=${encodeURIComponent(q)}`).then((d) => setList(d.customers)).catch(() => undefined);
  }, [lapsed, q]);
  useEffect(() => { api("/api/admin/messages").then(setMsgs).catch(() => undefined); }, [result]);

  async function run(dryRun: boolean) {
    if (!dryRun && !confirm("Send this WhatsApp campaign now? Each message costs about ₹0.86 + GST.")) return;
    setResult(await api("/api/admin/campaigns", { method: "POST", body: JSON.stringify({ ...camp, lapsedDays: lapsed || 30, dryRun }) }));
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <div className="card overflow-hidden">
        <div className="flex flex-wrap gap-2 p-3">
          <input className="input !w-48 !py-2" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
          {[[0, "Everyone"], [30, "Not seen 30+ days"], [60, "60+ days"], [90, "90+ days"]].map(([d, l]) => (
            <button key={d} onClick={() => setLapsed(d as number)} className={`chip ${lapsed === d ? "bg-ink text-white" : "bg-cream"}`}>{l}</button>
          ))}
        </div>
        <div className="max-h-[60vh] overflow-auto">
          <table className="w-full text-sm">
            <thead className="bg-cream text-left text-xs text-muted"><tr><th className="p-2">Name</th><th>Phone</th><th>Tier</th><th>Points</th><th>Orders</th><th>Last order</th><th>Offers</th></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.phone} className="border-t border-ink/5">
                  <td className="p-2">{c.name ?? "–"}</td><td className="font-mono text-xs">{c.phone}</td><td>{c.tier}</td><td>{c.pointsBalance}</td><td>{c.visits}</td>
                  <td>{c.lastOrderAt ? new Date(c.lastOrderAt).toLocaleDateString("en-IN") : "–"}</td><td>{c.waOptIn ? "✅" : "–"}</td>
                </tr>
              ))}
              {!list.length && <tr><td colSpan={7} className="p-6 text-center text-muted">No customers yet. They appear after their first order.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      <div className="space-y-4">
        <div className="card space-y-3 p-4">
          <h3 className="font-bold">WhatsApp campaign</h3>
          <select className="input" value={camp.kind} onChange={(e) => setCamp({ ...camp, kind: e.target.value as typeof camp.kind })}>
            <option value="winback">Win back people not seen in {lapsed || 30}+ days</option>
            <option value="new_dish">Announce a new dish</option>
            <option value="birthday">Birthdays this month</option>
          </select>
          {camp.kind === "new_dish" && <input className="input" placeholder="Dish name" value={camp.dish} onChange={(e) => setCamp({ ...camp, dish: e.target.value })} />}
          {camp.kind !== "new_dish" && <input className="input" placeholder="Offer code to include" value={camp.code} onChange={(e) => setCamp({ ...camp, code: e.target.value.toUpperCase() })} />}
          <p className="text-xs text-muted">Goes only to people who ticked “send me offers”, and never more than once in 14 days.</p>
          <div className="flex gap-2"><button className="btn-ghost flex-1" onClick={() => run(true)}>Preview</button><button className="btn-primary flex-1" onClick={() => run(false)}>Send</button></div>
          {result && <div className="rounded-2xl bg-cream p-3 text-sm">Reaches <b>{String(result.audience)}</b> people · sent {String(result.sent)} · about ₹{String(result.estCostINR)}</div>}
        </div>
        <div className="card p-4">
          <h3 className="font-bold">WhatsApp log {msgs && <span className="chip ml-1 bg-cream">{msgs.mode === "meta" ? "Live" : "Dry run"}</span>}</h3>
          <div className="mt-2 max-h-80 space-y-2 overflow-auto text-xs">
            {msgs?.messages.map((m) => (
              <div key={m.id} className="rounded-xl bg-cream p-2"><b>{m.phone.slice(-4)}</b> · {m.template ?? m.kind} · <i>{m.status}</i><div className="text-muted">{m.body}</div></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Setup ---------------- */
function Setup({ integrations, siteUrl }: { integrations: Record<string, boolean>; siteUrl: string }) {
  const [s, setS] = useState<Settings | null>(null);
  const [tables, setTables] = useState("T1-T12");
  useEffect(() => { api("/api/admin/settings").then((d) => setS(d.settings)); }, []);
  async function save(patch: Partial<Settings>) { const d = await api("/api/admin/settings", { method: "PATCH", body: JSON.stringify(patch) }); setS(d.settings); }
  const m = tables.match(/^T?(\d+)-T?(\d+)$/i);
  const list = m ? Array.from({ length: Math.min(60, Number(m[2]) - Number(m[1]) + 1) }, (_, i) => `T${Number(m[1]) + i}`) : [];
  const base = siteUrl || (typeof window !== "undefined" ? window.location.origin : "");
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card p-4">
        <h3 className="font-bold">Connections</h3>
        <ul className="mt-2 space-y-1 text-sm">
          {Object.entries(integrations).map(([k, v]) => <li key={k} className="flex justify-between"><span>{k}</span><span>{v ? "✅ Connected" : "⚪ Not set"}</span></li>)}
        </ul>
      </div>
      {s && (
        <div className="card space-y-3 p-4">
          <h3 className="font-bold">Restaurant settings</h3>
          <label className="block text-sm">Banner message<input className="input mt-1" defaultValue={s.announcement} onBlur={(e) => save({ announcement: e.target.value })} /></label>
          <label className="block text-sm">Google review link<input className="input mt-1" defaultValue={s.googleReviewUrl} placeholder="https://g.page/r/..." onBlur={(e) => save({ googleReviewUrl: e.target.value })} /></label>
          <label className="block text-sm">Packing charge (₹)<input className="input mt-1" inputMode="numeric" defaultValue={s.packingPaise / 100} onBlur={(e) => save({ packingPaise: Math.round(Number(e.target.value) * 100) })} /></label>
          <label className="block text-sm">Max % of a bill payable with points<input className="input mt-1" inputMode="numeric" defaultValue={s.maxRedeemPercent} onBlur={(e) => save({ maxRedeemPercent: Number(e.target.value) })} /></label>
        </div>
      )}
      <div className="card p-4 lg:col-span-2">
        <h3 className="font-bold">Table QR codes</h3>
        <p className="text-sm text-muted">Print these and stick one on each table. Scanning opens the menu with the table filled in.</p>
        <input className="input mt-2 !w-48" value={tables} onChange={(e) => setTables(e.target.value)} />
        <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
          {list.map((t) => (
            <div key={t} className="rounded-2xl border border-ink/10 bg-white p-2 text-center">
              <img alt={`QR for ${t}`} className="mx-auto" width={120} height={120}
                src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(`${base}/t/${t}`)}`} />
              <div className="mt-1 text-sm font-bold">{t}</div>
              <div className="text-[10px] text-muted">Scan to order</div>
            </div>
          ))}
        </div>
        <button className="btn-ghost mt-3" onClick={() => window.print()}>Print</button>
      </div>
    </div>
  );
}
