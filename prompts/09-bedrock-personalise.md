---
tool: claude
model: sonnet
effort: high
branch: feat/ai-personalise
---

Read AGENTS.md first and follow it. Work on a new git branch named `feat/ai-personalise`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
Build `lambdas/ai-personalise/` (and add it to the CDK stack) that uses Amazon Bedrock (Converse API, @aws-sdk/client-bedrock-runtime)
with a current Claude model available in ap-south-1 (check availability; fall back to a cross-region inference profile if needed — make the model id an env var).
Input: customer first name, favourite items (from bill history if present), days since last visit, tier, language preference.
Output: JSON `{ line: string }` — one warm sentence ≤ 120 chars for a WhatsApp template variable; no prices or promises not in the offer;
no emojis except at most one; Hinglish only if language=hi-en.
- Strict output validation (zod); on any failure return a safe default line. Temperature low. Max tokens small.
- Guardrails: never include the phone number, never mention other customers.
- Tests with a mocked Bedrock client; a `scripts/try-personalise.ts` to try it manually.
- Note the expected Bedrock cost per 1,000 messages in the README.
