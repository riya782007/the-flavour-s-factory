---
tool: codex
model: sol
effort: high
branch: feat/petpooja-sync
---

Read AGENTS.md first and follow it. Work on a new git branch named `feat/petpooja-sync`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
Build bill ingestion from Petpooja so visits and points happen automatically.
Assume two options and implement both behind one interface `lib/petpooja/source.ts`:
A) CSV export upload in the dashboard (`/dashboard/import`): parse Petpooja's sales report CSV (make the column mapping configurable),
   preview rows, match customers by phone, import idempotently.
B) A Lambda `lambdas/petpooja-sync/` that would poll/receive Petpooja's API or webhook — stub the HTTP part with a clear TODO
   and the expected payload shape, since API access must be requested from Petpooja.
Both call the same `recordBill()` from lib/loyalty. Unmatched bills are stored for later matching. Add tests with a sample CSV in `fixtures/`.
