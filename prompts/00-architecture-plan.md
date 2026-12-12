---
tool: claude
model: opus
effort: high
branch: plan/architecture
---

Read AGENTS.md first and follow it. Work on a new git branch named `plan/architecture`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
You are the lead architect for The Flavour's Factory system described in AGENTS.md.
Do not write app code yet. Produce `docs/ARCHITECTURE.md` containing:
1. A component diagram (Mermaid) of: Next.js app on Vercel, Supabase (DB + Auth), AWS Lambdas
   (winback, petpooja-sync, ai-personalise) + EventBridge Scheduler, Amazon Bedrock, WhatsApp Cloud API, Petpooja.
2. The data model at table level (customers, consents, visits, bills, points_ledger, rewards,
   redemptions, campaigns, messages, staff) with key columns and relationships.
3. Data flows for: QR join, bill → points, win-back campaign, opt-out (STOP).
4. Security model: which keys live where, RLS approach, webhook signature checks.
5. Cost estimate per month at 3,000 customers / 6,000 messages (WhatsApp, AWS, Supabase, Vercel), cheapest sensible tiers.
6. A milestone plan matching prompts/01..14 with risks and open questions for the owner
   (e.g. does Petpooja give API access or only CSV exports?).
Keep it under ~4 pages. Ask me before assuming anything that changes cost.
