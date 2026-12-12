---
tool: claude
model: opus
effort: xhigh
branch: review/security
---

Read AGENTS.md first and follow it. Work on a new git branch named `review/security`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
Do a security and privacy review of the whole repo. Do not change code yet.
Check: secrets exposure (client bundles, logs, git history), Supabase RLS gaps (try to read/write other customers' rows as anon and as cashier),
webhook signature verification, rate limiting on /join, SSRF/injection, IAM least privilege in infra/, Bedrock prompt-injection via customer names,
WhatsApp policy compliance, and India DPDP Act 2023 duties (consent record, purpose limitation, opt-out, data deletion request flow, breach notice readiness).
Output `docs/SECURITY-REVIEW.md`: findings ranked Critical/High/Medium/Low, each with file:line, the risk in plain words, and the fix.
Then ask me which fixes to apply.
