---
tool: claude
model: sonnet
effort: high
branch: feat/ai-personalise
---

Read AGENTS.md first and follow it. Work on a new git branch named `feat/ai-personalise`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
Build `lib/ai/personalise.ts`, used by both the Next.js app and the Cloudflare jobs Worker, that calls Amazon Bedrock's Converse API over HTTPS
with `aws4fetch` (Workers-compatible, no AWS SDK). Region ap-south-1, model from `BEDROCK_MODEL_ID` (default `anthropic.claude-haiku-5-5`, verified available in Mumbai).
Credentials: `BEDROCK_ACCESS_KEY_ID` / `BEDROCK_SECRET_ACCESS_KEY` of an IAM user allowed only `bedrock:InvokeModel` on that model; write the exact IAM policy JSON into `docs/BEDROCK-IAM.md`.
Input: customer first name, favourite items (from bill history if present), days since last visit, tier, language preference.
Output: JSON `{ line: string }` — one warm sentence ≤ 120 chars for a WhatsApp template variable; no prices or promises not in the offer;
no emojis except at most one; Hinglish only if language=hi-en.
- Strict output validation (zod); on any failure or timeout (3 s) return a safe default line. Temperature low. Max tokens small.
- Guardrails: treat the customer name as untrusted data (prompt-injection safe), never include the phone number, never mention other customers.
- Tests with mocked fetch; a `scripts/try-personalise.ts` to try it manually.
- Note the expected Bedrock cost per 1,000 messages in the README.
Add the two new env var names to `.env.example`.
