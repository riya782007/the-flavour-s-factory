---
tool: codex
model: astra
effort: high
branch: feat/whatsapp
---

Read AGENTS.md first and follow it. Work on a new git branch named `feat/whatsapp`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
NOTE: the restaurant already sends automated WhatsApp through an existing provider (see AGENTS.md). Put everything below behind a
`WhatsAppProvider` interface in `lib/whatsapp/` with one adapter for that provider's API and one for Meta Cloud API, so we reuse
their current number and templates. Ask before choosing if the provider is not named yet.

Integrate WhatsApp (adapter for Meta Graph API, latest version, shown here):
- `lib/whatsapp/client.ts`: send template message, send text (24h session only), with retries/backoff and typed errors.
- `app/api/whatsapp/webhook/route.ts`: GET verification (WHATSAPP_VERIFY_TOKEN); POST verifies `X-Hub-Signature-256` with WHATSAPP_APP_SECRET,
  stores delivery statuses into `messages`, handles inbound "STOP"/"UNSUBSCRIBE"/"रोकें" → opt-out in `consents` immediately and sends a confirmation;
  "POINTS" → replies with balance; anything else → friendly auto-reply with hours.
- Template registry `lib/whatsapp/templates.ts` (welcome, points_earned, reward_ready, winback_30, winback_60, birthday) with variable typing.
- Never send marketing templates to customers without an opted_in consent row — enforce in one function every sender must use.
- Tests with recorded fixture payloads; no real network calls in tests.
Env: WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_APP_SECRET, WHATSAPP_VERIFY_TOKEN.
