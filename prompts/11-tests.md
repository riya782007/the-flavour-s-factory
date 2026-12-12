---
tool: codex
model: luna
effort: medium
branch: test/coverage
---

Read AGENTS.md first and follow it. Work on a new git branch named `test/coverage`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
Raise test coverage without changing behaviour:
- Run the coverage report; list files under 70%.
- Add unit tests for lib/ (loyalty, whatsapp, petpooja parsing, phone utils) and Playwright e2e for: join via QR, cashier awards points, redeem code, opt-out via webhook fixture.
- No real network: mock Supabase/WhatsApp/Bedrock. Tests must be deterministic (fake timers).
If a test reveals a real bug, do not fix it — list it in your reply.
