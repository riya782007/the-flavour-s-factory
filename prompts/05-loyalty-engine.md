---
tool: codex
model: astra
effort: high
branch: feat/loyalty
---

Read AGENTS.md first and follow it. Work on a new git branch named `feat/loyalty`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
Implement the Dosa Club loyalty engine in `lib/loyalty/` as pure, well-tested TypeScript plus DB functions:
- Earn: 1 point per ₹10 spent (configurable), bonus on 5th/10th visit, birthday-month double points.
- Tiers: Idli (0+), Dosa (500+), Masala (1500+) based on rolling 12-month points; tier perks configurable in a `loyalty_config` table.
- Rewards: redeem points for catalog items; create one-time redemption codes (6 chars, no ambiguous characters), expiry 14 days.
- Staff API (Server Actions, staff role required): add visit/bill manually, redeem code, reverse a wrong entry (writes a negative ledger row, never deletes).
- All amounts integers; idempotency on petpooja_bill_id so the same bill never earns twice.
- 90%+ unit-test coverage for lib/loyalty; property tests for "balance == sum(ledger)".
Document the rules in `docs/LOYALTY-RULES.md` in plain language the owner can read.
