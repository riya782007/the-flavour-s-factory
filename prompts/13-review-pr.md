---
tool: claude
model: opus
effort: high
branch: -
---

Read AGENTS.md first.
Review the changes on the current branch against main (`git diff main...HEAD`), written by Codex.
Check against AGENTS.md: correctness, missing edge cases, security/RLS, consent enforcement before any WhatsApp send, integer money/points,
idempotency, tests that actually assert behaviour, and anything that would cost money or message real customers.
Reply with: verdict (merge / fix first), a short list of must-fix issues with file:line, and optional nice-to-haves.
If must-fix items are small, write a ready-to-paste Codex prompt that fixes them.
