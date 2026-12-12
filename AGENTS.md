# The Flavour's Factory — AI customer system

Instructions for any coding agent (Codex reads this file; Claude Code reads it through CLAUDE.md).

## What we are building
Software for The Flavour's Factory, a South Indian restaurant in Connaught Place, New Delhi.
Billing stays on **Petpooja** (we never replace it). We build around it:

1. **Dosa Club** — a WhatsApp loyalty programme (points per visit/bill, tiers, rewards).
2. **QR capture** — table/counter QR → mobile page → customer joins Dosa Club with WhatsApp opt-in.
3. **Win-back** — find lapsed customers and send personalised WhatsApp offers.
4. **Website** — fast public site: menu, location, timings, join-the-club CTA.
5. **Owner dashboard** — customers, visits, campaign results, one-click campaigns.

## Stack (do not change without asking)
- **Web**: Next.js (App Router, TypeScript, Server Actions), Tailwind CSS, shadcn/ui. **Production runs on Cloudflare Workers** via the `@opennextjs/cloudflare` adapter (`wrangler.jsonc`, `npm run deploy`). Vercel is used only for free preview deploys during development. Avoid Next.js features the adapter doesn't support (check opennext.js.org/cloudflare before using caching/ISR APIs or `next/image` loaders; use `unoptimized` images or Cloudflare Images).
- **Database/Auth**: **Supabase** (Postgres + Row Level Security + Supabase Auth for staff). Migrations live in `supabase/migrations/`.
- **Background jobs**: **Cloudflare Cron Triggers** (a separate small Worker in `workers/jobs/`, e.g. win-back daily 11:00 IST = `30 5 * * *` UTC). Secrets via `wrangler secret put`.
- **AI**: **Amazon Bedrock** in `ap-south-1` (Mumbai), model `anthropic.claude-haiku-5-5` (env `BEDROCK_MODEL_ID`), called from Workers with `aws4fetch` using a least-privilege IAM user that can only `bedrock:InvokeModel` that model. No other AWS resources unless asked.
- **Messaging**: the restaurant **already runs automated WhatsApp** through an existing provider (name to be confirmed). Integrate with that provider's API/webhooks and its existing number and templates; do not set up a second WhatsApp number or replace it. Only pre-approved templates for outbound marketing.
- **Tests**: Vitest (unit), Playwright (e2e). CI: GitHub Actions.

## Folder layout (target)
```
app/                 Next.js routes (site, /join, /dashboard, /api)
components/          UI components (shadcn in components/ui)
lib/                 shared logic (loyalty rules, whatsapp client, supabase clients)
supabase/migrations/ SQL migrations (one file per change)
workers/jobs/        Cloudflare cron Worker (winback, petpooja-sync) + wrangler config
lib/ai/              Bedrock personalisation (shared by app and jobs worker)
prompts/             task prompts for Codex / Claude Code (see docs/MODEL-GUIDE.md)
docs/                guides
```

## Rules
- **Secrets**: never hard-code or commit keys. Use `.env.local` (git-ignored) locally and `wrangler secret put` / Cloudflare dashboard in production. Keep `.env.example` up to date with names only.
- **Privacy (India DPDP Act 2023)**: store explicit consent (timestamp, source, text shown) before any WhatsApp marketing; honour STOP/opt-out immediately; keep only phone, name, birthday (optional), visits, points.
- **Supabase**: RLS on every table. Service-role key only on the server/Lambda, never in the browser.
- **Money/points**: integers (paise / points), never floats.
- Phone numbers stored in E.164 (`+91XXXXXXXXXX`).
- Small, reviewable commits. Run `npm run lint && npm run typecheck && npm test` before saying a task is done.
- Do not create paid cloud resources, public repos, or send real WhatsApp messages without the owner's explicit OK. Use test numbers and sandbox modes.
- Mobile-first: most customers open the QR page on a phone; target < 2 s load on 4G.
- UI copy in English; Hindi strings welcome where it helps (keep them in `lib/i18n`).

## Definition of done
Code builds, lint/typecheck/tests pass, new env vars are listed in `.env.example`, and a short note of what changed and how to test it is in the PR description.
