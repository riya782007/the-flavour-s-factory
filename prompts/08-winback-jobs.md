---
tool: codex
model: astra
effort: xhigh
branch: feat/winback
---

Read AGENTS.md first and follow it. Work on a new git branch named `feat/winback`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
Create the background jobs Worker on Cloudflare in `workers/jobs/` (TypeScript, its own `wrangler.jsonc`):
- Cron Trigger daily at 11:00 IST (`30 5 * * *` UTC) running `winback`; a `fetch` handler only for a protected manual run (requires header `Authorization: Bearer $CRON_SECRET`) and `/health`.
- winback: read `lapsed_customers` from Supabase (30/60/90-day buckets) using the service-role key from a Worker secret; skip anyone messaged in the last 14 days or opted out;
  cap daily sends (WINBACK_DAILY_CAP, default 200); pick template per bucket; get the 1-line personal variable from `lib/ai` (prompt 09);
  send through the shared WhatsApp sender (existing provider adapter); write `messages` + `campaigns` rows. WINBACK_DRY_RUN defaults to true.
- Also call a Supabase keep-alive query daily so the free project never pauses.
- Use Workers-compatible libraries only (fetch-based supabase-js, no Node-only deps). `wrangler deploy --dry-run` must pass; do NOT deploy.
- Unit tests for selection logic with a fake clock (Vitest + @cloudflare/vitest-pool-workers if useful).
- `workers/jobs/README.md`: secrets to set with `wrangler secret put`, how to run locally (`wrangler dev --test-scheduled`), cost (Cloudflare free plan covers this).
