---
tool: claude
model: opus
effort: high
branch: feat/db-schema
---

Read AGENTS.md first and follow it. Work on a new git branch named `feat/db-schema`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
Design and write the Supabase schema as SQL migrations in `supabase/migrations/` (Supabase CLI naming).
Tables: customers (phone E.164 unique, name, birthday nullable, tier, points_balance int, first_seen, last_visit_at),
consents (customer_id, channel 'whatsapp', status opted_in/opted_out, source qr/staff/website, consent_text, ip_hash, created_at),
visits, bills (petpooja_bill_id unique, amount_paise int, visit_id), points_ledger (append-only, delta int, reason, ref),
rewards (catalog), redemptions (code, status, expires_at), campaigns, messages (template, status, wa_message_id, error),
staff (auth.users link, role owner/manager/cashier).
Requirements:
- RLS enabled on every table; staff can read per role; anon can only call the `join_club` RPC.
- `points_balance` kept in sync by trigger from points_ledger (never updated directly).
- `join_club(phone, name, consent_text, source, table_code)` security-definer RPC with input validation and rate-limit friendly design.
- Views: `lapsed_customers` (no visit in 30/60/90 days, opted-in only).
- Seed file with 20 fake customers (no real numbers: use +9199999xxxxx).
- Generate TypeScript types to `lib/database.types.ts`.
Explain every RLS policy in a comment. Run `supabase db lint` if the CLI is available.
