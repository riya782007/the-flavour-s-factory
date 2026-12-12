# Architecture — The Flavour's Factory (Dosa Club)

Status: v1, 12 Dec 2026. Production on Cloudflare; Supabase for data; Bedrock (Mumbai) for AI text.

## 1. Components
```mermaid
flowchart LR
  subgraph Guest phone
    QR[Table QR] --> JOIN[/join page/]
    WA[(WhatsApp)]
  end
  subgraph Cloudflare
    WEB[Next.js app on Workers\nsite, /join, /dashboard, /api]
    JOBS[jobs Worker\ncron 11:00 IST]
  end
  subgraph Supabase ap-south-1
    DB[(Postgres + RLS)]
    AUTH[Auth: staff magic link]
  end
  BR[Amazon Bedrock\nHaiku 5.5, Mumbai]
  WAP[Existing WhatsApp provider]
  PP[Petpooja POS]

  JOIN --> WEB
  WEB <--> DB
  WEB <--> AUTH
  JOBS <--> DB
  JOBS --> BR
  JOBS --> WAP
  WEB --> WAP
  WAP -- delivery + inbound webhooks --> WEB
  WAP --> WA
  PP -- CSV export / API --> WEB
  PP -. API sync if granted .-> JOBS
```

## 2. Data model (table level)
| Table | Key columns | Notes |
|---|---|---|
| `customers` | id, phone (E.164, unique), name, birthday?, tier, points_balance, first_seen_at, last_visit_at, language | balance maintained by trigger |
| `consents` | customer_id, channel, status (opted_in/opted_out), source (qr/staff/website/whatsapp), consent_text, ip_hash, created_at | append-only history; latest row wins |
| `visits` | id, customer_id, visited_at, source (bill/manual/qr), table_code | |
| `bills` | id, petpooja_bill_id (unique), customer_id?, amount_paise, billed_at, items jsonb, visit_id | unmatched bills keep customer_id null |
| `points_ledger` | id, customer_id, delta, reason (earn/bonus/redeem/reverse/expire), ref_type, ref_id, created_by | append-only, never updated |
| `rewards` | id, name, points_cost, active | catalogue |
| `redemptions` | id, customer_id, reward_id, code (6 chars), status, expires_at, redeemed_by | |
| `campaigns` | id, kind (winback_30/60/90, birthday, manual), status, dry_run, counts, started_at | |
| `messages` | id, customer_id, campaign_id?, template, variables jsonb, provider_message_id, status, error, sent_at | |
| `staff` | user_id → auth.users, role (owner/manager/cashier), active | |
| `loyalty_config` | single row: rupees_per_point, tier thresholds, visit bonuses | |

Views: `lapsed_customers` (opted-in, last_visit 30/60/90 days ago, not messaged in 14 days).
RPC: `join_club(...)` security definer; staff RPCs for award/redeem/reverse.

## 3. Key flows
- **QR join:** guest scans table QR → `/join?t=T7` → phone + name + unticked consent box → server action → `join_club` RPC writes customer + consent + welcome points → welcome sent as a *utility* template through the existing provider.
- **Bill → points:** Petpooja CSV upload (or API sync later) → `recordBill()` → idempotent on `petpooja_bill_id` → ledger row → balance trigger → optional "points earned" utility message.
- **Win-back:** cron 11:00 IST → `lapsed_customers` → cap 200/day → Bedrock writes one personal line → marketing template → `messages` rows. `WINBACK_DRY_RUN=true` until the owner approves.
- **Opt-out:** inbound "STOP"/"रोकें" webhook (signature-checked) → new `opted_out` consent row immediately → confirmation reply → every sender checks the latest consent before sending.

## 4. Security
- Browser gets only the Supabase URL + publishable key. Service-role key, provider API key, Bedrock IAM keys live as Cloudflare Worker secrets.
- RLS on every table: anon can only execute `join_club`; cashier reads customers + writes via RPCs; owner reads all.
- Webhooks verified with the provider's signature/secret; manual job trigger needs `CRON_SECRET`.
- `/join` protected by honeypot, per-IP rate limit and Cloudflare Turnstile (free).
- Bedrock IAM user limited to `bedrock:InvokeModel` on the one model; customer names passed as data, never as instructions.
- AWS root account must not be used day to day (IAM Identity Center admin + MFA).

## 5. Monthly cost (3,000 members, 6,000 messages)
| Item | Cost |
|---|---|
| Cloudflare Workers + cron + Turnstile | ₹0 (free plan), ₹450 if traffic outgrows it |
| Supabase | ₹0 (free plan) |
| Bedrock Haiku 5.5 (~6,000 short calls) | < ₹100 |
| Vercel previews (Hobby, dev only) | ₹0 |
| WhatsApp via existing provider | the provider's plan + Meta fees (~₹0.86/marketing msg, ~₹0.12/utility msg) |

## 6. Milestones
1. 01 scaffold (Codex) → 02 schema + RLS (Claude) → 03 website + 04 QR join (Codex, parallel)
2. 05 loyalty engine → 06 WhatsApp adapter for the existing provider → 07 Petpooja import
3. 08 win-back cron + 09 Bedrock lines → 10 dashboard → 11 tests → 12 security review → 14 deploy
Claude reviews each Codex branch (13) before merge.

## 7. Open questions for the owner
1. Which WhatsApp provider/number is used today, and do they have API access + webhook support?
2. Does Petpooja give this outlet API access, or only CSV/Excel sales exports?
3. Domain: does the restaurant already own one, and where is its DNS?
4. Loyalty rules: OK to start with 1 point per ₹10, tiers Idli/Dosa/Masala at 0/500/1,500 points?
5. Who on staff gets dashboard access (owner, manager, cashiers)?
