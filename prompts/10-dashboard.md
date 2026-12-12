---
tool: codex
model: sol
effort: medium
branch: feat/dashboard
---

Read AGENTS.md first and follow it. Work on a new git branch named `feat/dashboard`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
Build the owner/staff dashboard at `/dashboard` with Supabase Auth (email magic link; staff table decides role):
- Overview: members, new this week, repeat-visit rate, points issued/redeemed, lapsed counts, messages sent/delivered/read.
- Customers table: search by phone/name, filters (tier, lapsed bucket, opted-in), customer detail with visit + ledger history.
- Cashier view (mobile): enter phone + bill amount → award points; redeem code.
- Campaigns: list, results, and "Run win-back now (dry run)" button that calls the Lambda via a server action.
- Import page from prompt 07.
Role checks on the server for every action. Use shadcn components and the brand tokens. Responsive.
