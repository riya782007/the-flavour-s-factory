"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { inr } from "@/lib/format";
import type { Order } from "@/lib/types";

type PubOrder = Omit<Order, "customerPhone"> & { googleReviewUrl?: string };
const STEPS = [
  { key: "placed", label: "Order received", icon: "🧾" },
  { key: "preparing", label: "On the tawa", icon: "🔥" },
  { key: "ready", label: "Ready to collect", icon: "✅" },
];

export function Tracker({ id }: { id: string }) {
  const [o, setO] = useState<PubOrder | null>(null);
  const [missing, setMissing] = useState(false);
  const [rated, setRated] = useState(0);

  useEffect(() => {
    let stop = false;
    const tick = async () => {
      const r = await fetch(`/api/orders/${id}`, { cache: "no-store" });
      if (r.status === 404) return setMissing(true);
      const d = (await r.json()) as PubOrder;
      if (!stop) setO(d);
    };
    tick();
    const t = setInterval(tick, 5000);
    return () => { stop = true; clearInterval(t); };
  }, [id]);

  if (missing) return <div className="p-10 text-center">We couldn&apos;t find that order. <Link className="text-leaf underline" href="/order">Back to menu</Link></div>;
  if (!o) return <div className="p-10 text-center text-muted">Loading your order…</div>;

  const stepIndex = o.status === "ready" || o.status === "completed" ? 2 : o.status === "placed" ? 0 : 1;
  const readyAt = new Date(Date.parse(o.createdAt) + o.etaMinutes * 60_000);
  const share = `https://wa.me/?text=${encodeURIComponent(`I just ordered at The Flavour's Factory, CP 🥞 Order yours: ${typeof window !== "undefined" ? window.location.origin : ""}/order`)}`;

  async function rate(n: number) {
    setRated(n);
    await fetch(`/api/orders/${id}/rate`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rating: n }) });
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <Link href="/" className="text-sm text-muted">← The Flavour&apos;s Factory</Link>
      <div className={`card mt-4 p-6 text-center ${o.status === "ready" ? "bg-leaf text-white" : ""}`}>
        <div className="text-sm font-semibold uppercase tracking-wide opacity-70">{o.mode === "dinein" ? (o.table ? `Table ${o.table}` : "Dine-in") : "Pick-up"} · Order</div>
        <div className={`mx-auto mt-2 flex h-28 w-28 items-center justify-center rounded-full font-display text-5xl font-bold ${o.status === "ready" ? "pulse-ring bg-white text-leaf" : "bg-turmeric/30"}`}>{o.token}</div>
        {o.status === "cancelled" ? (
          <div className="mt-3 font-bold text-chilli">This order was cancelled. Please ask at the counter.</div>
        ) : o.paymentStatus === "pending" ? (
          <div className="mt-3 font-semibold">Waiting for your payment…</div>
        ) : o.status === "ready" ? (
          <div className="mt-3 text-xl font-bold">{o.mode === "dinein" && o.table ? "Coming to your table now!" : "Ready! Show this number at the counter."}</div>
        ) : o.status === "completed" ? (
          <div className="mt-3 text-xl font-bold">Enjoy your meal! 🙏</div>
        ) : (
          <div className="mt-3">Ready around <b>{readyAt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}</b></div>
        )}
      </div>

      {o.status !== "cancelled" && (
        <ol className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
          {STEPS.map((s, i) => (
            <li key={s.key} className={`card p-3 ${i <= stepIndex ? "ring-2 ring-leaf" : "opacity-50"}`}>
              <div className="text-2xl">{s.icon}</div>
              <div className="mt-1 font-semibold">{s.label}</div>
            </li>
          ))}
        </ol>
      )}

      <div className="card mt-4 p-4 text-sm">
        {o.lines.map((l, i) => (
          <div key={i} className="flex justify-between py-1"><span>{l.qty} × {l.name}{l.choiceLabels.length ? <span className="text-muted"> ({l.choiceLabels.join(", ")})</span> : null}</span><span>{inr(l.totalPaise)}</span></div>
        ))}
        <div className="mt-2 flex justify-between border-t border-ink/10 pt-2 font-bold"><span>{o.paymentStatus === "paid" ? "Paid" : "To pay at counter"}</span><span>{inr(o.totalPaise)}</span></div>
        {o.pointsEarned > 0 && <div className="mt-2 font-semibold text-leaf">+{o.pointsEarned} Dosa Club points earned</div>}
      </div>

      {(o.status === "ready" || o.status === "completed") && (
        <div className="card mt-4 p-5 text-center">
          <div className="font-bold">How was it?</div>
          <div className="mt-2 flex justify-center gap-2 text-3xl">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} onClick={() => rate(n)} disabled={!!rated || !!o.rating} aria-label={`${n} stars`}>{n <= (rated || o.rating || 0) ? "★" : "☆"}</button>
            ))}
          </div>
          {(rated >= 4 || (o.rating ?? 0) >= 4) && o.googleReviewUrl && (
            <a className="btn-leaf mt-3" href={o.googleReviewUrl} target="_blank" rel="noopener">Share it on Google 🙏</a>
          )}
          {rated > 0 && rated < 4 && <p className="mt-2 text-sm text-muted">Sorry it wasn&apos;t perfect. The manager will see this and make it right.</p>}
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Link href="/club" className="btn-ghost">⭐ My points</Link>
        <a href={share} className="btn-ghost">Share</a>
      </div>
    </div>
  );
}
