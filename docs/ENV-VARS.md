# Environment variables — The Flavour's Factory

Add these in **Vercel → flavours-factory → Settings → Environment Variables** (or in Cloudflare
Worker → Settings → Variables and Secrets when production moves there). `NEXT_PUBLIC_*` values are
public. Everything else is a secret: type it only into Vercel/Cloudflare, never into chat or git.

Without `DATABASE_URL` the app runs in **preview mode** (sample data in memory, PINs 1234/0000,
login code shown on screen, WhatsApp messages only logged). Good for showing the owner, not for real orders.

## 1. Must have before real orders

| Variable | What it does | Where to get it |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public address, used in WhatsApp links and QR codes | Your domain, e.g. `https://flavoursfactory.in` (no trailing slash) |
| `DATABASE_URL` | Orders, customers, points | Supabase → project → **Connect** → *Transaction pooler* URI (port 6543), with the DB password filled in. A free Neon Postgres URL also works. Then run `supabase/migrations/20261230120000_ordering_app.sql` once in the SQL editor |
| `SESSION_SECRET` | Signs customer and staff logins | Random 32+ characters: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `OWNER_PIN` | Owner login for the control room (`/admin`): prices, offers, customers, campaigns | Pick 4–8 digits |
| `STAFF_PIN` | Kitchen/counter login: orders, sold-out switches, pause orders | Pick 4–8 digits, different from the owner's |

## 2. Restaurant details (public)

| Variable | Example | Notes |
|---|---|---|
| `NEXT_PUBLIC_RESTAURANT_NAME` | `The Flavour's Factory` | |
| `NEXT_PUBLIC_ADDRESS` | `N-19, Connaught Circus, Connaught Place, New Delhi 110001` | **Confirm with owner**: this one is from a public listing |
| `NEXT_PUBLIC_MAPS_QUERY` | `The Flavour's Factory Connaught Place` | What Google Maps should search for the map and Directions button |
| `NEXT_PUBLIC_HOURS` | `Every day, 11:00 am to 10:30 pm` | Confirm |
| `NEXT_PUBLIC_PHONE` | `+911140000000` | Shows a Call button |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | `919800000000` | Restaurant's WhatsApp number, digits only with 91. Powers every “Chat on WhatsApp” button |
| `NEXT_PUBLIC_INSTAGRAM_URL` | `https://instagram.com/...` | Optional |
| `NEXT_PUBLIC_GOOGLE_RATING` | `4.3 (2.7K)` | Optional, shown in the hero. Keep it true |
| `NEXT_PUBLIC_GOOGLE_REVIEW_URL` | `https://g.page/r/XXXX/review` | Google Business Profile → *Ask for reviews*. Happy customers (4–5★) get this button. Can also be set in /admin → Setup |
| `NEXT_PUBLIC_ZOMATO_URL`, `NEXT_PUBLIC_SWIGGY_URL` | listing links | Optional, for home delivery |

## 3. WhatsApp (Meta Cloud API)

Direct Meta Cloud API has no middleman markup; you pay only Meta's per-message rate
(India from 1 Oct 2026: marketing ≈ ₹0.86, utility/login ≈ ₹0.115, first 1,000 replies a month free).
If the restaurant already pays a provider (AiSensy, Interakt, Gupshup...), tell me which and I'll add an adapter instead.

| Variable | Where to get it |
|---|---|
| `WHATSAPP_PROVIDER` | `meta` to send for real; `dry_run` (default) only logs messages |
| `WHATSAPP_TOKEN` | Meta Business Suite → Business settings → System users → add a system user with the WhatsApp app → *Generate token* (permissions `whatsapp_business_messaging`, `whatsapp_business_management`, never expires) |
| `WHATSAPP_PHONE_NUMBER_ID` | developers.facebook.com → your app → WhatsApp → API Setup → *Phone number ID* (not the phone number) |
| `WHATSAPP_APP_SECRET` | App → Settings → Basic → *App secret*. Used to check webhooks really come from Meta |
| `WHATSAPP_VERIFY_TOKEN` | Any random string you choose; paste the same in Meta → WhatsApp → Configuration → Webhook, with callback URL `https://YOUR_DOMAIN/api/whatsapp/webhook`, and subscribe to **messages** |
| `WHATSAPP_TEMPLATE_LANG` | `en` (or `en_US`, matching the templates you create) |

Templates to create in WhatsApp Manager (same names, approval takes minutes to a day):
`ff_login_code` (authentication), `ff_order_confirmed`, `ff_order_ready`, `ff_points_earned` (utility),
`ff_winback`, `ff_birthday`, `ff_new_dish` (marketing). Wording is in `lib/whatsapp/templates.ts`.

## 4. Razorpay (UPI, cards)

Without these, customers pay at the counter (still works).

| Variable | Where to get it |
|---|---|
| `RAZORPAY_KEY_ID` | Razorpay Dashboard → Account & Settings → API keys (starts `rzp_live_` or `rzp_test_`) |
| `RAZORPAY_KEY_SECRET` | Shown once when you generate the key |
| `RAZORPAY_WEBHOOK_SECRET` | Dashboard → Webhooks → Add: URL `https://YOUR_DOMAIN/api/payments/razorpay/webhook`, events `payment.captured` and `payment.failed`, set a secret and paste it here |

## 5. Daily win-back and birthday messages

| Variable | Notes |
|---|---|
| `CRON_SECRET` | Random 32+ characters. Add the same value as a GitHub repo secret `CRON_SECRET`, plus `SITE_URL`, so `.github/workflows/daily-jobs.yml` runs it free at 11:00 IST |
| `WINBACK_DRY_RUN` | Keep `true` until the owner approves the wording; then `false` |
| `CAMPAIGN_DAILY_CAP` | Max marketing messages per run (default 200 ≈ ₹200 with GST) |

## 6. Optional / later

| Variable | Notes |
|---|---|
| `DEMO_MODE` | `true` only on preview deployments |
| `DATABASE_SSL` | `disable` only for a local Postgres |
| `DELIVERY_ENABLED` | Leave empty; delivery stays on Zomato/Swiggy for now |
| `PETPOOJA_RESTAURANT_ID`, `PETPOOJA_APP_KEY`, `PETPOOJA_APP_SECRET`, `PETPOOJA_ACCESS_TOKEN` | Pushing web orders into Petpooja billing needs Petpooja's integration approval; ask their support for “online ordering / third-party integration” credentials. Not wired up yet |
| `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` | Only if you deploy to Cloudflare Workers from CI (`npm run cf:deploy`) |

No longer needed from the old `.env.example`: `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
(the app talks to the database only from the server through `DATABASE_URL`), and the Bedrock/AWS keys.
