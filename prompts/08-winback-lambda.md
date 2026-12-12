---
tool: codex
model: astra
effort: xhigh
branch: feat/winback
---

Read AGENTS.md first and follow it. Work on a new git branch named `feat/winback`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
Create the AWS side with CDK (TypeScript) in `infra/` and handlers in `lambdas/`:
- Stack `FlavourFactoryJobs` in ap-south-1: Lambda `winback` (Node 22, arm64), EventBridge Scheduler daily 11:00 IST,
  secrets from AWS Secrets Manager (Supabase service key, WhatsApp token), least-privilege IAM, CloudWatch alarms on errors, log retention 30 days.
- winback handler: read `lapsed_customers` (30/60/90-day buckets), skip anyone messaged in the last 14 days or opted out,
  cap daily sends (config, default 200), pick template per bucket, ask the ai-personalise function (prompt 09) for the 1-line personal variable,
  send via the shared WhatsApp sender, write `messages` + `campaigns` rows. DRY_RUN env var defaults to true.
- `npm run cdk:synth` must work without AWS credentials; do NOT deploy. Write `infra/README.md` with deploy steps and a cost estimate.
- Unit tests for selection logic with a fake clock.
