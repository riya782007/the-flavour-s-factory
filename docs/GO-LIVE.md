# Ordering app — what's built and how to go live

## What customers get
- **Website** (`/`): hero, Factory Deals, bestsellers, Meri Wali Dosa, Dosa Club tiers, why order direct, map, FAQ, floating WhatsApp button, SEO (JSON-LD Restaurant, sitemap, OpenGraph), installable as an app (PWA).
- **Kiosk-style menu** (`/order`), inspired by Burger King's ordering: big category rail, search (English/Hindi), filters (veg, under ₹199, light), veg/egg marks, calories, bestseller tags, **“Make it a meal” upgrade** on every dosa, customise sheet, sold-out items greyed out live.
- **Table QR ordering**: `/t/T7` opens the menu with table T7 set; staff print QR codes from /admin → Setup.
- **Checkout** (`/checkout`): server-priced cart, “Goes well with” upsells, offer codes and auto happy-hours, Dosa Club points, UPI/cards via Razorpay or pay at counter, separate tick boxes for order updates and for offers (DPDP-style consent), referral links.
- **Live tracking** (`/track/:id`): token number, ETA, status steps, “ready” alert, 1–5★ rating; 4–5★ get the Google review button (unhappy guests go to the manager, not Google).
- **Dosa Club** (`/club`), inspired by Chaayos: WhatsApp login code, points and tier progress, **your usual in one tap**, **Meri Wali Dosa** (saved crispiness, ghee, spice, Jain/no onion/less oil, applied to every dosa you open), birthday treat, refer-a-friend (100 points each), order history with reorder.
- **TV board** (`/board`): Preparing / Ready token screen for the counter, big flash when an order is ready.

## What the owner and staff get (`/admin`, installable on the counter tablet)
- **Orders (kitchen display)**: New → On the tawa → Ready → Handed over, beep on new orders, late orders turn red, mark paid, cancel (points refunded), pause online orders, set prep time.
- **Today's numbers** (owner): orders, sales, average order, meal-upgrade %, members, rating, top items.
- **Menu**: sold-out switch (staff), price edits (owner).
- **Offers**: codes, % or ₹ off, minimum order, time windows (happy hours), auto-apply.
- **Customers & WhatsApp**: list, 30/60/90-day lapsed filters, win-back / new dish / birthday campaigns with a free preview of reach and cost, message log.
- **Setup**: which connections are live, banner text, Google review link, packing charge, points cap, printable table QR codes.

## WhatsApp
- Inbound bot (`/api/whatsapp/webhook`): `MENU`/`hi` → order link (and “your usual” link), `TABLE 7` → table menu, `POINTS`, `STATUS`, `STOP`/`रोकें` (opt-out at once), `START`. Signature-checked.
- Outbound: login code, order confirmed, order ready (utility), win-back / birthday / new dish (marketing, only to opted-in, max once per 14 days, daily cap).

## Go-live checklist
1. Owner confirms: real menu + prices, address, hours, phone, WhatsApp number, logo/photos, GST (5% assumed), packing charge, points rules (1 per ₹10, 30% cap).
2. Database: create a free Supabase or Neon Postgres, run `supabase/migrations/20261230120000_ordering_app.sql`, set `DATABASE_URL`.
3. Set `SESSION_SECRET`, `OWNER_PIN`, `STAFF_PIN`, `NEXT_PUBLIC_*` details.
4. WhatsApp: Meta app + number + templates (docs/ENV-VARS.md §3), then `WHATSAPP_PROVIDER=meta`.
5. Razorpay keys + webhook.
6. Domain → hosting. Vercel Hobby is for non-commercial use, so for the live site either Vercel Pro (~$20/month) or Cloudflare Workers free plan (`npm run cf:deploy`, build already passes).
7. Print table QR codes, put the TV on `/board`, install `/admin` on the counter tablet.
8. Turn on `CRON_SECRET` + GitHub secrets for daily win-back, keep `WINBACK_DRY_RUN=true` for the first week.

## Running cost (approx., per month)
| Item | Cost |
|---|---|
| Hosting | ₹0 on Cloudflare Workers free plan (or ~₹1,800 on Vercel Pro) |
| Database | ₹0 (Supabase/Neon free tier) |
| WhatsApp | Meta rates only: order updates ≈ ₹0.115 each, offers ≈ ₹0.86 each, first 1,000 replies free |
| Razorpay | ~2% per online payment (UPI rates vary by plan) |
| QR codes, TV board, scheduler | ₹0 (GitHub Actions) |

## Tactics applied (research, Dec 2026)
- **Push direct orders**: aggregators charge 18–26% commission (YourStory, Jul 2025), so direct orders get a lower price (`DIRECT10`), points, and order-ahead convenience.
- **Order ahead for the CP office crowd** (Chaayos pre-order: “ready when you walk in”), plus an office lunch box combo on weekdays and Coffee hour 3–6 pm to fill slow slots (Petpooja's fixed-price combo advice).
- **Combos and upsells** like BK: meal upgrade on every dosa, value deals under ₹199, checkout add-ons; the dashboard tracks meal-upgrade %.
- **Personal memory** like Chaayos: saved dosa, “your usual”, birthday offer, refer-a-friend, tiers.
- **WhatsApp as the main channel**: India's cheapest re-engagement; utility messages for order updates, marketing only with consent and frequency caps; win-back of 30–90-day lapsed guests (Petpooja cites 8–12% coming back within a week).
- **Google reviews**: ask at the happy moment, route unhappy guests to the manager.
- **Global QSR**: order-ready board, kitchen display with late alerts, behaviour-based offers (LoyaltyPlant 2026 trends).

Sources: [YourStory on aggregator commissions](https://yourstory.com/2025/07/zomato-swiggy-vs-restaurants-online-food-delivery-ondc-rapido),
[Business Standard on WhatsApp rates from 1 Oct 2026](https://www.business-standard.com/world-news/whatsapp-business-pricing-changes-from-today-what-indian-firms-should-know-126100100165_1.html),
[Petpooja restaurant marketing ideas](https://blog.petpooja.com/growth-scaling/restaurant-marketing-ideas-india/),
[Chaayos app](https://apps.apple.com/in/app/chaayos-india/id1521406820), [Inc42 on Chaayos tech](https://inc42.com/?p=177362),
[Burger King India app](https://apps.apple.com/in/app/id1516627543), [LoyaltyPlant QSR loyalty trends 2026](https://loyaltyplant.com/blog/qsr-loyalty-trends-2026/).

## Not done yet
- Real menu, photos, logo (sample menu and placeholder art now).
- Pushing web orders into Petpooja (needs Petpooja integration credentials).
- Home delivery (kept on Zomato/Swiggy).
- Bedrock-written personal win-back lines from the earlier plan (fixed wording for now, keeps cost at zero).
