---
tool: codex
model: sol
effort: high
branch: feat/qr-join
---

Read AGENTS.md first and follow it. Work on a new git branch named `feat/qr-join`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
Build the QR capture flow:
- Route `/join?t=<table_code>`: phone (Indian mobile, validate & normalise to E.164), name, optional birthday,
  a clear unticked consent checkbox: "Send me Dosa Club offers on WhatsApp. Reply STOP anytime." The exact text is saved.
- Submit via Server Action calling the Supabase `join_club` RPC. Handle already-member (show their points).
- Success screen: welcome + points balance + "Save our WhatsApp number" button (wa.me link).
- Basic abuse protection: honeypot field + per-IP rate limit (simple, e.g. Upstash-free in-memory fallback OK for now, note it in README).
- `scripts/make-qr.ts`: generates printable PNG/PDF QR codes for table codes T1..T30 pointing at the production URL from env.
- Unit tests for phone normalisation and the action; Playwright test of the happy path against a local Supabase or mocked RPC.
