"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMe } from "@/components/useMenu";
import { cart } from "@/lib/cart-client";
import { inr } from "@/lib/format";
import { dosaBuilder } from "@/lib/menu-seed";
import type { Preferences } from "@/lib/types";

export function Club() {
  const { me, reload } = useMe();
  if (!me) return <div className="p-10 text-center text-muted">Loading…</div>;
  return me.signedIn ? <Dashboard me={me} reload={reload} /> : <Login onDone={reload} />;
}

function Login({ onDone }: { onDone: () => void }) {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [demo, setDemo] = useState<string>();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    setErr(""); setBusy(true);
    const r = await fetch("/api/auth/otp-send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone }) });
    const d = await r.json(); setBusy(false);
    if (!r.ok) return setErr(d.error);
    setSent(true); setDemo(d.demoCode);
  }
  async function verify() {
    setErr(""); setBusy(true);
    const r = await fetch("/api/auth/otp-verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone, code }) });
    const d = await r.json(); setBusy(false);
    if (!r.ok) return setErr(d.error);
    onDone();
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="font-display text-4xl font-bold">The Dosa Club</h1>
      <p className="mt-2 text-muted">Points on every order, your usual in one tap, a treat on your birthday.</p>
      <div className="card mt-6 space-y-3 p-5">
        {!sent ? (
          <>
            <label className="text-sm font-semibold" htmlFor="ph">Your WhatsApp number</label>
            <input id="ph" className="input" inputMode="numeric" placeholder="98xxxxxxxx" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <button className="btn-leaf w-full" disabled={busy} onClick={send}>Send code on WhatsApp</button>
          </>
        ) : (
          <>
            <label className="text-sm font-semibold" htmlFor="code">Enter the 6-digit code we sent</label>
            <input id="code" className="input text-center font-mono text-2xl tracking-[.4em]" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
            {demo && <p className="rounded-xl bg-turmeric/20 p-2 text-xs">Preview mode (WhatsApp not connected yet): your code is <b className="font-mono">{demo}</b></p>}
            <button className="btn-leaf w-full" disabled={busy || code.length !== 6} onClick={verify}>Sign in</button>
            <button className="w-full text-sm text-muted underline" onClick={() => setSent(false)}>Change number</button>
          </>
        )}
        {err && <p className="text-sm text-chilli">{err}</p>}
      </div>
    </div>
  );
}

function Dashboard({ me, reload }: { me: NonNullable<ReturnType<typeof useMe>["me"]>; reload: () => void }) {
  const c = me.customer!;
  const [prefs, setPrefs] = useState<Preferences>(c.preferences);
  const [fav, setFav] = useState(c.preferences.favouriteDosa ?? { batter: "rice", crisp: "crisp-extra", ghee: "ghee-light", filling: "" });
  const [name, setName] = useState(c.name ?? "");
  const [bday, setBday] = useState(c.birthday ?? "");
  const [saved, setSaved] = useState("");
  const router = useRouter();

  const progress = me.next ? Math.min(100, Math.round(((c.lifetimePoints - (me.tier?.min ?? 0)) / (me.next.min - (me.tier?.min ?? 0))) * 100)) : 100;
  const referral = typeof window !== "undefined" ? `${window.location.origin}/checkout?ref=${c.referralCode}` : "";

  async function save(body: Record<string, unknown>, msg = "Saved") {
    const r = await fetch("/api/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json();
    setSaved(r.ok ? msg : d.error);
    setTimeout(() => setSaved(""), 2500);
    if (r.ok) reload();
  }

  function reorder(lines: { itemId: string; qty: number; choiceIds: string[]; meal: boolean }[]) {
    lines.forEach((l) => cart.add({ itemId: l.itemId, qty: l.qty, choiceIds: l.choiceIds, meal: l.meal }));
    router.push("/checkout");
  }

  const groups = dosaBuilder.filter((g) => g.max === 1);
  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-6">
      <div className="card overflow-hidden">
        <div className="bg-leaf p-6 text-white">
          <div className="text-sm text-white/70">Namaste{c.name ? `, ${c.name}` : ""} 🙏</div>
          <div className="mt-1 flex items-end gap-3"><span className="font-display text-5xl font-bold">{c.pointsBalance}</span><span className="pb-2">points · worth {inr(c.pointsBalance * 100)}</span></div>
          <div className="mt-4 flex justify-between text-sm"><span className="font-bold">{me.tier?.tier} member</span>{me.next && <span>{me.next.min - c.lifetimePoints} to {me.next.tier}</span>}</div>
          <div className="mt-1 h-2 rounded-full bg-white/20"><div className="h-2 rounded-full bg-turmeric" style={{ width: `${progress}%` }} /></div>
          <p className="mt-2 text-xs text-white/80">{me.tier?.perk}</p>
        </div>
        <div className="grid grid-cols-3 divide-x divide-ink/5 text-center text-sm">
          <div className="p-3"><b>{c.visits}</b><br />orders</div>
          <div className="p-3"><b>{5 - (c.visits % 5)}</b><br />to next bonus</div>
          <div className="p-3"><b>{c.referralCode}</b><br />your code</div>
        </div>
      </div>

      {c.preferences.usual?.length ? (
        <button className="btn-primary w-full text-lg" onClick={() => reorder(c.preferences.usual!)}>☕ Order my usual again</button>
      ) : (
        <Link href="/order" className="btn-primary w-full text-lg">Start an order</Link>
      )}

      <section className="card p-5">
        <h2 className="font-display text-xl font-bold">Meri Wali Dosa</h2>
        <p className="text-sm text-muted">Set it once. Every dosa you open starts this way.</p>
        {groups.map((g) => (
          <div key={g.id} className="mt-3">
            <div className="text-sm font-semibold">{g.label}</div>
            <div className="mt-1 flex flex-wrap gap-2">
              {g.choices.map((ch) => {
                const field = g.id as "crisp" | "ghee";
                const on = g.id === "spice" ? `spice-${prefs.spice ?? "medium"}` === ch.id : (fav as Record<string, string>)[field] === ch.id;
                return (
                  <button key={ch.id} onClick={() => g.id === "spice" ? setPrefs({ ...prefs, spice: ch.id.replace("spice-", "") as Preferences["spice"] }) : setFav({ ...fav, [field]: ch.id })}
                    className={`rounded-full border px-3 py-1.5 text-sm ${on ? "border-leaf bg-leaf text-white" : "border-ink/15 bg-white"}`}>{ch.label}</button>
                );
              })}
            </div>
          </div>
        ))}
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          {([["jain", "Jain"], ["noOnion", "No onion"], ["lessOil", "Less oil"]] as const).map(([k, l]) => (
            <label key={k} className="flex items-center gap-2"><input type="checkbox" className="h-5 w-5 accent-leaf" checked={!!prefs[k]} onChange={(e) => setPrefs({ ...prefs, [k]: e.target.checked })} />{l}</label>
          ))}
        </div>
        <button className="btn-leaf mt-4" onClick={() => save({ preferences: { ...prefs, favouriteDosa: fav } }, "Your dosa is saved")}>Save my dosa</button>
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="font-display text-xl font-bold">About you</h2>
        <input className="input" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <label className="block text-sm">Birthday (MM-DD) for a free filter coffee
          <input className="input mt-1" placeholder="08-24" value={bday} disabled={!!c.birthday} onChange={(e) => setBday(e.target.value)} />
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-0.5 h-5 w-5 accent-leaf" checked={c.waOptIn} onChange={(e) => save({ waOptIn: e.target.checked }, e.target.checked ? "You'll get offers on WhatsApp" : "No more offers on WhatsApp")} />
          <span>Send me Dosa Club offers on WhatsApp (about twice a month)</span>
        </label>
        <button className="btn-ghost" onClick={() => save({ name, birthday: c.birthday ? undefined : bday })}>Save</button>
      </section>

      <section className="card p-5">
        <h2 className="font-display text-xl font-bold">Bring a friend, both get 100 points</h2>
        <p className="text-sm text-muted">When a friend places their first order with your link, you both get 100 points.</p>
        <a className="btn-leaf mt-3" href={`https://wa.me/?text=${encodeURIComponent(`Try the dosas at The Flavour's Factory, CP! Use my link and we both get 100 points: ${referral}`)}`}>Share on WhatsApp</a>
      </section>

      {me.orders && me.orders.length > 0 && (
        <section className="card p-5">
          <h2 className="font-display text-xl font-bold">Recent orders</h2>
          {me.orders.map((o) => (
            <div key={o.id} className="flex items-center justify-between border-b border-ink/5 py-3 text-sm last:border-0">
              <div><b>#{o.token}</b> · {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}<br /><span className="text-muted">{o.lines.map((l) => `${l.qty}× ${l.name}`).join(", ")}</span></div>
              <button className="btn-ghost !px-3 !py-1.5 text-xs" onClick={() => reorder(o.lines)}>Reorder</button>
            </div>
          ))}
        </section>
      )}

      {me.ledger && me.ledger.length > 0 && (
        <section className="card p-5 text-sm">
          <h2 className="font-display text-xl font-bold">Points history</h2>
          {me.ledger.map((l) => (
            <div key={l.id} className="flex justify-between py-1.5"><span className="capitalize">{l.reason}</span><span className={l.delta > 0 ? "text-leaf" : "text-chilli"}>{l.delta > 0 ? "+" : ""}{l.delta}</span></div>
          ))}
        </section>
      )}

      <button className="w-full text-sm text-muted underline" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); reload(); }}>Sign out</button>
      {saved && <div className="pop fixed bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-ink px-5 py-2 text-sm text-white">{saved}</div>}
    </div>
  );
}
