import Link from "next/link";
import { DietMark } from "@/components/DietMark";
import { ItemArt } from "@/components/ItemArt";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { inr, TAG_LABEL } from "@/lib/format";
import { TIERS } from "@/lib/loyalty";
import { SITE, waHref } from "@/lib/site";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Home() {
  const store = getStore();
  const [{ items }, settings, offers] = await Promise.all([store.getMenu(), store.getSettings(), store.listOffers()]);
  const deals = items.filter((i) => i.categoryId === "deals" && i.available);
  const best = items.filter((i) => i.tags.includes("bestseller") && i.categoryId !== "deals" && i.available).slice(0, 6);
  const rating = process.env.NEXT_PUBLIC_GOOGLE_RATING;

  return (
    <>
      <SiteHeader />
      {settings.announcement && (
        <div className="bg-leaf px-4 py-2 text-center text-sm font-medium text-white">{settings.announcement}</div>
      )}
      <main>
        {/* Hero */}
        <section className="kolam relative overflow-hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-20">
            <div>
              <span className="chip bg-turmeric/30 text-ink">Connaught Place · Since day one, made fresh</span>
              <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] sm:text-6xl">
                Crisp dosas. Real filter coffee. <span className="text-chilli">Ready when you walk in.</span>
              </h1>
              <p className="mt-4 max-w-md text-lg text-muted">
                Order ahead from your desk in CP, get your token on WhatsApp and pick it up hot. Or scan the QR at your table and we bring it over.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/order?mode=takeaway" className="btn-primary text-lg">Order for pick-up</Link>
                <Link href="/order?mode=dinein" className="btn-ghost text-lg">Eating here? Order at table</Link>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-muted">
                {rating && <span>⭐ {rating} on Google</span>}
                <span>⏱ Ready in ~{settings.avgPrepMinutes} min</span>
                <span>🟢 Pure veg kitchen options, Jain on request</span>
              </div>
            </div>
            <div className="relative">
              <div className="card mx-auto aspect-square max-w-md overflow-hidden rounded-[2.5rem]">
                <ItemArt categoryId="dosa" name="Masala dosa" className="!text-[9rem]" />
              </div>
              <div className="card pop absolute -bottom-4 left-2 flex items-center gap-3 p-3 pr-5 sm:left-0">
                <span className="pulse-ring flex h-11 w-11 items-center justify-center rounded-full bg-leaf text-lg font-bold text-white">107</span>
                <div className="text-sm"><div className="font-bold">Order #107 is ready</div><div className="text-muted">Sent on WhatsApp · 11 min</div></div>
              </div>
              <div className="card absolute -top-3 right-2 p-3 text-sm sm:right-0">
                <div className="font-bold">Your usual? ☕</div>
                <div className="text-muted">Ghee roast + filter coffee</div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-6xl px-4 py-10">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ["📱", "Order on your phone", "Pick dine-in or pick-up. Make it your way: crispy, ghee roast, less spicy."],
              ["💬", "Get your token on WhatsApp", "Pay by UPI or at the counter. We message you the moment it's ready."],
              ["🎉", "Earn Dosa Club points", "Every ₹10 gets you a point. Points take money off your next order."],
            ].map(([e, t, d]) => (
              <div key={t} className="card p-5">
                <div className="text-3xl">{e}</div>
                <div className="mt-2 font-bold">{t}</div>
                <p className="mt-1 text-sm text-muted">{d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Deals */}
        <section className="mx-auto max-w-6xl px-4 py-6">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-3xl font-bold">Factory Deals 🔥</h2>
            <Link href="/order?cat=deals" className="text-sm font-semibold text-leaf">See all</Link>
          </div>
          <div className="no-scrollbar mt-4 flex snap-x gap-4 overflow-x-auto pb-2">
            {deals.map((d) => (
              <Link key={d.id} href={`/order?item=${d.id}`} className="card w-72 shrink-0 snap-start overflow-hidden">
                <div className="h-36"><ItemArt categoryId="deals" name={d.name} image={d.image} /></div>
                <div className="p-4">
                  <div className="flex items-center gap-2"><DietMark diet={d.diet} /><span className="font-bold">{d.name}</span></div>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{d.description}</p>
                  <div className="mt-3 flex items-center justify-between"><span className="text-lg font-bold">{inr(d.pricePaise)}</span><span className="chip bg-chilli text-white">Add</span></div>
                </div>
              </Link>
            ))}
            {offers.filter((o) => o.active).map((o) => (
              <div key={o.id} className="card flex w-64 shrink-0 snap-start flex-col justify-between bg-turmeric/20 p-5">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wide text-leaf">Offer</div>
                  <div className="mt-1 font-bold">{o.title}</div>
                  <p className="mt-1 text-sm text-muted">{o.description}</p>
                </div>
                <div className="mt-3 font-mono text-sm font-bold">{o.autoApply ? "Applied automatically" : `Code: ${o.code}`}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Bestsellers */}
        <section className="mx-auto max-w-6xl px-4 py-8">
          <h2 className="font-display text-3xl font-bold">What CP orders most</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3">
            {best.map((i) => (
              <Link key={i.id} href={`/order?item=${i.id}`} className="card overflow-hidden">
                <div className="h-28 sm:h-40"><ItemArt categoryId={i.categoryId} name={i.name} image={i.image} /></div>
                <div className="p-3">
                  <div className="flex items-center gap-1.5"><DietMark diet={i.diet} size={12} /><span className="text-sm font-bold sm:text-base">{i.name}</span></div>
                  <div className="mt-1 flex items-center justify-between text-sm">
                    <span className="font-bold">{inr(i.pricePaise)}</span>
                    {i.tags[0] && <span className="chip bg-cream text-muted">{TAG_LABEL[i.tags[0]] ?? i.tags[0]}</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Meri wali dosa */}
        <section className="mx-auto max-w-6xl px-4 py-8">
          <div className="card grid gap-6 overflow-hidden bg-leaf p-6 text-white md:grid-cols-2 md:p-10">
            <div>
              <h2 className="font-display text-3xl font-bold">Meri Wali Dosa</h2>
              <p className="mt-2 text-white/80">Extra crispy, ghee roast, mild, with cheese? Build it once, we remember it. Next time it's one tap: <b>“My usual”</b>.</p>
              <Link href="/club" className="btn mt-5 bg-turmeric text-ink">Save my dosa</Link>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {["Soft · Regular · Extra crispy", "No ghee · Light · Ghee roast", "Mild · Medium · Gunpowder hot", "Cheese · Paneer · Onion chilli"].map((s) => (
                <div key={s} className="rounded-2xl bg-white/10 p-3">{s}</div>
              ))}
            </div>
          </div>
        </section>

        {/* Dosa Club */}
        <section className="mx-auto max-w-6xl px-4 py-8">
          <h2 className="font-display text-3xl font-bold">The Dosa Club</h2>
          <p className="mt-1 text-muted">Free to join with your first order. 50 welcome points, and a bonus on every 5th order.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {TIERS.map((t, i) => (
              <div key={t.tier} className={`card p-5 ${i === 2 ? "ring-2 ring-turmeric" : ""}`}>
                <div className="text-sm font-semibold text-muted">{t.min}+ points</div>
                <div className="font-display text-2xl font-bold">{t.tier}</div>
                <p className="mt-1 text-sm">{t.perk}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Direct */}
        <section className="mx-auto max-w-6xl px-4 py-8">
          <div className="card p-6 md:p-8">
            <h2 className="font-display text-2xl font-bold">Order direct. It's better for both of us.</h2>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
              <li>✅ Lower prices than delivery apps</li>
              <li>✅ Dosa Club points on every rupee</li>
              <li>✅ Your order straight to our kitchen, no middleman</li>
            </ul>
            {(SITE.zomatoUrl || SITE.swiggyUrl) && (
              <p className="mt-3 text-xs text-muted">Want delivery to your home? We're also on {SITE.zomatoUrl && <a className="underline" href={SITE.zomatoUrl}>Zomato</a>}{SITE.zomatoUrl && SITE.swiggyUrl && " and "}{SITE.swiggyUrl && <a className="underline" href={SITE.swiggyUrl}>Swiggy</a>}.</p>
            )}
          </div>
        </section>

        {/* Visit */}
        <section className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold">Find us in CP</h2>
            <p className="mt-3">{SITE.address}</p>
            <p className="text-muted">{SITE.hours}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a className="btn-leaf" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapsQuery)}`}>Directions</a>
              {SITE.phone && <a className="btn-ghost" href={`tel:${SITE.phone}`}>Call</a>}
              <a className="btn-ghost" href={waHref("Hi! I'd like to order")}>WhatsApp</a>
            </div>
            <div className="mt-6 space-y-3 text-sm">
              <details className="card p-4"><summary className="cursor-pointer font-semibold">Do you do office and party orders?</summary><p className="mt-2 text-muted">Yes. Message us on WhatsApp with the headcount and time, and we'll send a quote.</p></details>
              <details className="card p-4"><summary className="cursor-pointer font-semibold">Is the food Jain friendly?</summary><p className="mt-2 text-muted">Many dishes can be made without onion and garlic. Tick “Jain” in your preferences and we'll note it on every order.</p></details>
              <details className="card p-4"><summary className="cursor-pointer font-semibold">How do points work?</summary><p className="mt-2 text-muted">1 point for every ₹10 you pay. 1 point = ₹1 off, up to 30% of a bill.</p></details>
            </div>
          </div>
          <div className="card min-h-72 overflow-hidden">
            <iframe title="Map" className="h-full min-h-72 w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps?q=${encodeURIComponent(SITE.mapsQuery)}&output=embed`} />
          </div>
        </section>
      </main>
      <SiteFooter />
      <a href={waHref("Hi! I'd like to order")} aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-3xl text-white shadow-xl">
        <svg viewBox="0 0 32 32" width="30" height="30" fill="currentColor" aria-hidden><path d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.2.6 4.4 1.7 6.3L3 29l7.3-1.9c1.8 1 3.8 1.5 5.8 1.5 7 0 12.7-5.7 12.7-12.6S23 3 16 3zm0 23.1c-1.9 0-3.7-.5-5.3-1.5l-.4-.2-4.3 1.1 1.2-4.2-.3-.4a10.4 10.4 0 0 1-1.6-5.4C5.3 9.8 10.1 5.1 16 5.1s10.6 4.7 10.6 10.5S21.9 26.1 16 26.1zm5.8-7.8c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.1-1.2 2.7 1.2 3.1 1.3 3.3 2.3 3.6 5.6 5c2.1.9 2.9 1 4 .8.6-.1 1.9-.8 2.2-1.5s.3-1.3.2-1.5-.3-.2-.6-.4z"/></svg>
      </a>
    </>
  );
}
