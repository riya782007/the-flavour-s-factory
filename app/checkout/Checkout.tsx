"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { DietMark } from "@/components/DietMark";
import { useMe, useMenu } from "@/components/useMenu";
import { cart, useCart } from "@/lib/cart-client";
import { inr } from "@/lib/format";
import { upsellIds } from "@/lib/menu-seed";

interface Quote {
  lines: { name: string; qty: number; totalPaise: number; choiceLabels: string[]; diet: string; note?: string }[];
  subtotalPaise: number; discountPaise: number; pointsRedeemed: number; pointsDiscountPaise: number;
  packingPaise: number; taxPaise: number; totalPaise: number; offerCode?: string; offerTitle?: string; offerError?: string;
  canRedeem: boolean; pointsBalance: number; error?: string;
}

declare global {
  interface Window { Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (e: string, cb: () => void) => void } }
}

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function Checkout() {
  const router = useRouter();
  const params = useSearchParams();
  const c = useCart();
  const data = useMenu();
  const { me } = useMe();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [code, setCode] = useState("");
  const [usePoints, setUsePoints] = useState(false);
  const [nameInput, setName] = useState<string | null>(null);
  const [phoneInput, setPhone] = useState<string | null>(null);
  const [waUpdates, setWaUpdates] = useState(true);
  const [waMarketing, setWaMarketing] = useState(false);
  const [note, setNote] = useState("");
  const [paymentPick, setPayment] = useState<"upi_online" | "counter">("upi_online");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const name = nameInput ?? me?.customer?.name ?? "";
  const phone = phoneInput ?? me?.customer?.phone.replace("+91", "") ?? "";
  const payment = data && !data.settings.onlinePayments ? "counter" : paymentPick;

  // Referral links look like /checkout?ref=CODE; remember the code for this device.
  useEffect(() => {
    const r = params.get("ref");
    if (r) localStorage.setItem("ff_ref", r);
  }, [params]);

  // Re-price on the server whenever the cart changes (the server is the source of truth).
  useEffect(() => {
    if (!c.lines.length) return;
    const t = setTimeout(async () => {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: c.lines, mode: c.mode, offerCode: c.offerCode, phone, pointsToRedeem: usePoints ? 100000 : 0 }),
      });
      const q = await res.json();
      setQuote(res.ok ? q : { ...(quote as Quote), error: q.error });
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.lines, c.mode, c.offerCode, phone, usePoints]);

  const upsells = useMemo(() => {
    if (!data) return [];
    const inCart = new Set(c.lines.map((l) => l.itemId));
    return upsellIds.map((id) => data.items.find((i) => i.id === id)).filter((i) => i && i.available && !inCart.has(i.id)).slice(0, 3);
  }, [data, c.lines]);

  async function place() {
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: c.lines, mode: c.mode, table: c.table, name, phone, offerCode: c.offerCode,
          pointsToRedeem: usePoints ? quote?.pointsRedeemed : 0, payment, note, waUpdates, waMarketing, referralCode: params.get("ref") || localStorage.getItem("ff_ref") || undefined,
        }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error);
      if (out.razorpayOrderId) {
        const ok = await loadRazorpay();
        if (!ok || !window.Razorpay) throw new Error("Couldn't open UPI payment. Choose pay at counter.");
        const rzp = new window.Razorpay({
          key: out.razorpayKeyId,
          order_id: out.razorpayOrderId,
          amount: out.totalPaise,
          currency: "INR",
          name: "The Flavour's Factory",
          description: `Order #${out.token}`,
          prefill: { name, contact: phone ? `+91${phone.replace(/\D/g, "").slice(-10)}` : undefined },
          theme: { color: "#1f6f3a" },
          handler: async (r: Record<string, string>) => {
            await fetch("/api/payments/razorpay/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r) });
            cart.clear();
            router.push(`/track/${out.id}`);
          },
          modal: { ondismiss: () => { setBusy(false); setError("Payment not finished. Try again or pick pay at counter."); } },
        });
        rzp.open();
        return;
      }
      cart.clear();
      router.push(`/track/${out.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setBusy(false);
    }
  }

  if (!c.lines.length) {
    return (
      <div className="mx-auto max-w-lg p-8 text-center">
        <div className="text-5xl">🥞</div>
        <h1 className="mt-3 font-display text-2xl font-bold">Your cart is empty</h1>
        <Link href="/order" className="btn-primary mt-5">Browse the menu</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 pb-36 pt-4">
      <div className="flex items-center gap-3">
        <Link href="/order" className="text-2xl" aria-label="Back">←</Link>
        <h1 className="font-display text-2xl font-bold">Your order</h1>
        <span className="chip ml-auto bg-white ring-1 ring-ink/10">{c.mode === "dinein" ? `🍽 Dine-in${c.table ? ` · Table ${c.table}` : ""}` : "🛍 Pick-up"}</span>
      </div>

      <div className="card mt-4 divide-y divide-ink/5">
        {c.lines.map((l, i) => {
          const q = quote?.lines[i];
          const item = data?.items.find((x) => x.id === l.itemId);
          return (
            <div key={i} className="flex items-start gap-3 p-4">
              <DietMark diet={item?.diet ?? "veg"} size={12} />
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{item?.name ?? "Item"}</div>
                {q && q.choiceLabels.length > 0 && <div className="text-xs text-muted">{q.choiceLabels.join(" · ")}</div>}
                {l.note && <div className="text-xs italic text-muted">“{l.note}”</div>}
              </div>
              <div className="flex items-center rounded-full ring-1 ring-ink/10">
                <button className="h-8 w-8" onClick={() => cart.setQty(i, l.qty - 1)} aria-label="Less">−</button>
                <span className="w-5 text-center text-sm font-bold">{l.qty}</span>
                <button className="h-8 w-8" onClick={() => cart.setQty(i, l.qty + 1)} aria-label="More">+</button>
              </div>
              <div className="w-16 text-right text-sm font-semibold">{q ? inr(q.totalPaise) : "…"}</div>
            </div>
          );
        })}
      </div>

      {upsells.length > 0 && (
        <div className="mt-5">
          <div className="text-sm font-bold">Goes well with</div>
          <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto">
            {upsells.map((u) => u && (
              <button key={u.id} onClick={() => cart.add({ itemId: u.id, qty: 1, choiceIds: [], meal: false })} className="card flex shrink-0 items-center gap-2 px-4 py-3 text-sm">
                <DietMark diet={u.diet} size={11} /> {u.name} <b>+{inr(u.pricePaise)}</b>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Offer */}
      <div className="card mt-5 p-4">
        <div className="flex gap-2">
          <input className="input !py-2 uppercase" placeholder="Offer code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} aria-label="Offer code" />
          <button className="btn-ghost !py-2" onClick={() => cart.set({ offerCode: code || undefined })}>Apply</button>
        </div>
        {quote?.offerTitle && !quote.offerError && <div className="mt-2 text-sm font-semibold text-leaf">✓ {quote.offerTitle}</div>}
        {quote?.offerError && <div className="mt-2 text-sm text-chilli">{quote.offerError}</div>}
        {data?.offers.filter((o) => !o.autoApply).map((o) => (
          <button key={o.code} className="mt-2 block text-left text-xs text-muted underline" onClick={() => { setCode(o.code); cart.set({ offerCode: o.code }); }}>
            {o.code}: {o.title}
          </button>
        ))}
      </div>

      {/* Points */}
      {quote?.canRedeem && quote.pointsBalance > 0 && (
        <label className="card mt-3 flex items-center justify-between p-4">
          <span><b>Use Dosa Club points</b><br /><span className="text-sm text-muted">You have {quote.pointsBalance} points</span></span>
          <input type="checkbox" className="h-6 w-6 accent-leaf" checked={usePoints} onChange={(e) => setUsePoints(e.target.checked)} />
        </label>
      )}

      {/* Details */}
      <div className="card mt-3 space-y-3 p-4">
        <input className="input" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        <input className="input" placeholder="WhatsApp number (10 digits)" inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
        <input className="input" placeholder="Note for the kitchen (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} />
        <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-0.5 h-5 w-5 accent-leaf" checked={waUpdates} onChange={(e) => setWaUpdates(e.target.checked)} />
          <span>Send my order updates on WhatsApp</span>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-0.5 h-5 w-5 accent-leaf" checked={waMarketing} onChange={(e) => setWaMarketing(e.target.checked)} />
          <span>Yes, send me Dosa Club offers on WhatsApp (about twice a month). I can reply STOP anytime.</span>
        </label>
        {!me?.signedIn && <p className="text-xs text-muted">Your number joins you to the Dosa Club with 50 welcome points.</p>}
      </div>

      {/* Payment */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button disabled={!data?.settings.onlinePayments} onClick={() => setPayment("upi_online")}
          className={`card p-4 text-left text-sm ${payment === "upi_online" ? "ring-2 ring-leaf" : ""} disabled:opacity-40`}>
          <b>Pay now</b><br /><span className="text-muted">UPI, cards{data && !data.settings.onlinePayments ? " (coming soon)" : ""}</span>
        </button>
        <button onClick={() => setPayment("counter")} className={`card p-4 text-left text-sm ${payment === "counter" ? "ring-2 ring-leaf" : ""}`}>
          <b>Pay at counter</b><br /><span className="text-muted">Cash or UPI</span>
        </button>
      </div>

      {/* Bill */}
      {quote && (
        <div className="card mt-3 space-y-1 p-4 text-sm">
          <Row k="Item total" v={inr(quote.subtotalPaise)} />
          {quote.discountPaise > 0 && <Row k={`Offer ${quote.offerCode ?? ""}`} v={`−${inr(quote.discountPaise)}`} green />}
          {quote.pointsDiscountPaise > 0 && <Row k={`${quote.pointsRedeemed} points`} v={`−${inr(quote.pointsDiscountPaise)}`} green />}
          {quote.packingPaise > 0 && <Row k="Packing" v={inr(quote.packingPaise)} />}
          <Row k="GST" v={inr(quote.taxPaise)} />
          <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-bold"><span>To pay</span><span>{inr(quote.totalPaise)}</span></div>
          {quote.error && <div className="text-chilli">{quote.error}</div>}
        </div>
      )}

      {error && <div className="mt-3 rounded-2xl bg-chilli/10 p-3 text-sm font-semibold text-chilli">{error}</div>}

      <div className="fixed inset-x-0 bottom-0 z-40 bg-cream/95 p-3 backdrop-blur">
        <button className="btn-primary mx-auto flex w-full max-w-lg text-lg" disabled={busy || !quote || !!quote.error || !data?.settings.acceptingOrders} onClick={place}>
          {busy ? "Placing…" : payment === "upi_online" ? `Pay ${quote ? inr(quote.totalPaise) : ""}` : `Place order · ${quote ? inr(quote.totalPaise) : ""}`}
        </button>
      </div>
    </div>
  );
}

function Row({ k, v, green }: { k: string; v: string; green?: boolean }) {
  return <div className={`flex justify-between ${green ? "text-leaf" : ""}`}><span>{k}</span><span>{v}</span></div>;
}
