# Which AI tool, model and reasoning level for each task

Checked on 12 Dec 2026 against OpenAI's help centre, Anthropic's Claude Code docs, and the model list
the Codex app on this laptop has cached. Model names change every few weeks, so re-check `/model` in
both tools once a month and update this file.

## 1. What you have

### Claude Pro â†’ Claude Code (`claude`)
| Model (alias) | Best at | Speed / usage cost |
|---|---|---|
| **Opus 5.5** (`opus`, default on Pro) | Architecture, planning, tricky multi-file bugs, security/privacy review, SQL + RLS design, code review | Slowest, uses the 5-hour/weekly Pro limit fastest |
| **Sonnet 5.5** (`sonnet`) | Everyday feature work, refactors, tests, docs | Balanced: the workhorse when Opus limits get tight |
| **Haiku 5.5** (`haiku`) | Tiny edits, renames, copy changes, quick questions | Fastest, cheapest |
| `opusplan` | Opus plans in plan mode, Sonnet writes the code | Good value for medium features |
| Fable 5.2 (`fable`) | Not needed here: on Pro it bills to paid usage credits | â€” |

Effort: `low Â· medium Â· high Â· xhigh Â· max` (default `medium`). Set with `/effort high`, the `/model`
slider, or `claude --model opus --effort high`. Pro has a 5-hour and a weekly limit; `/usage` shows them.

### ChatGPT Plus â†’ Codex (`codex` CLI and the Codex app)
| Model | Best at | Speed / usage cost |
|---|---|---|
| **GPT-6.3 Astra** | Hardest jobs: big multi-file implementation, cross-file debugging, long autonomous runs | Slowest; Plus has a limited Astra allowance (â‰ˆ3Ã— more than 6.2 had) |
| **GPT-6.2 Sol** | Everyday coding: features, API routes, Lambdas, tests | Balanced: Codex's everyday default |
| **GPT-6.1 Terra** | UI from screenshots/designs, visual checks, copywriting, computer-use | Fast |
| **GPT-6 Luna** | Mechanical, well-specified work: boilerplate, seed data, renames, test fixtures | Fastest, cheapest |
| GPT-5.6 Luna | Legacy; skip | â€” |

Effort: `low Â· medium Â· high Â· xhigh Â· max Â· ultra` (ultra = parallel agents; Luna stops at max).
Set with `/model` in Codex, or `codex -m <model> -c model_reasoning_effort=high`.
Exact CLI slugs (e.g. `gpt-6.3-astra`) can differ per account: run `codex`, type `/model`, and copy
the names shown into `scripts/models.ps1` if they differ.

> **Tested on this laptop (12 Dec 2026):** the Codex sign-in here can only use `gpt-6-luna`,
> `gpt-5.6-terra`, `gpt-5.6-luna` and `gpt-reserve`. Astra, Sol and GPT-6.1 Terra are refused
> ("not supported when using Codex with a ChatGPT account"). That's what a Free/Go account gets, so
> Codex is probably signed in with the wrong ChatGPT account, or Plus is not active on it. Until that's
> fixed, `scripts/models.ps1` swaps in `gpt-5.6-terra` for Astra/Sol/Terra tasks (one effort level higher).
> Fix: `codex logout`, then `codex login` with the Plus account, then set `$UsePlusModels = $true`.

## 2. The rule of thumb
- **Think with Claude, build with Codex, review with Claude.** Opus plans and reviews; Codex Astra/Sol
  writes most of the code. Two subscriptions = two separate usage limits, so splitting work this way
  roughly doubles what you can do in a day.
- Start one effort level lower than you think. Go up only after a real failure.
- Never give one agent the whole project. One prompt = one PR-sized task.

## 3. Task â†’ tool, model, effort
| # | Task | Tool | Model | Effort | Prompt |
|---|---|---|---|---|---|
| 00 | Architecture + build plan | Claude Code | Opus 5.5 (plan mode) | high | `prompts/00-architecture-plan.md` |
| 01 | Scaffold Next.js repo, lint, test, CI | Codex | GPT-6.2 Sol | medium | `prompts/01-scaffold.md` |
| 02 | Supabase schema, RLS, consent tables | Claude Code | Opus 5.5 | high | `prompts/02-supabase-schema.md` |
| 03 | Website (menu, location, SEO) | Codex | GPT-6.1 Terra | medium | `prompts/03-website.md` |
| 04 | QR capture + Dosa Club join page | Codex | GPT-6.2 Sol | high | `prompts/04-qr-join.md` |
| 05 | Loyalty engine (points, tiers, rewards) | Codex | GPT-6.3 Astra | high | `prompts/05-loyalty-engine.md` |
| 06 | WhatsApp via existing provider (webhook, templates, opt-out) | Codex | GPT-6.3 Astra | high | `prompts/06-whatsapp.md` |
| 07 | Petpooja bill sync (CSV/API import) | Codex | GPT-6.2 Sol | high | `prompts/07-petpooja-sync.md` |
| 08 | Win-back cron Worker (Cloudflare) | Codex | GPT-6.3 Astra | xhigh | `prompts/08-winback-jobs.md` |
| 09 | Bedrock message personalisation | Claude Code | Sonnet 5.5 | high | `prompts/09-bedrock-personalise.md` |
| 10 | Owner dashboard | Codex | GPT-6.2 Sol | medium | `prompts/10-dashboard.md` |
| 11 | Unit + e2e tests | Codex | GPT-6 Luna â†’ Sol if flaky | medium | `prompts/11-tests.md` |
| 12 | Security + DPDP privacy review | Claude Code | Opus 5.5 | xhigh | `prompts/12-security-review.md` |
| 13 | Review a Codex branch before merge | Claude Code | Opus 5.5 | high | `prompts/13-review-pr.md` |
| 14 | Deploy to Cloudflare + secrets | Claude Code | Sonnet 5.5 | medium | `prompts/14-deploy.md` |
| 15 | Bug fix | Codex Sol (small) / Astra (spans files) | â€” | medium / high | `prompts/15-bugfix.md` |
| 16 | Tiny edits (copy, colours, rename) | Claude Code | Haiku 5.5 | low | write it inline |

Order: 00 â†’ 01 â†’ 02 â†’ (03, 04 in parallel) â†’ 05 â†’ 06 â†’ 07 â†’ 08 â†’ 09 â†’ 10 â†’ 11 â†’ 12 â†’ 14.
Run 13 on every Codex branch.

## 4. How to run a prompt
From the project folder in PowerShell:
```powershell
.\scripts\run-task.ps1 prompts\05-loyalty-engine.md
```
The script reads the `tool / model / effort` header at the top of the prompt file and starts Codex
or Claude Code with those settings. Add `-Interactive` to watch and steer it instead of a one-shot run.

Manual equivalents:
```powershell
codex -m gpt-6.3-astra -c model_reasoning_effort=high "$(Get-Content prompts\05-loyalty-engine.md -Raw)"
claude --model opus --effort high "$(Get-Content prompts\02-supabase-schema.md -Raw)"
```

## 5. When limits run out
- Claude Pro limit hit â†’ switch that task to Codex Sol at one effort level higher, or wait for reset (`/usage`).
- Codex Astra allowance gone â†’ Sol at `xhigh`, or hand the task to Claude Opus.
- Both gone â†’ Haiku / Luna for mechanical work only; leave design and security for later.

Sources: [OpenAI â€” GPT-6 and other models](https://help.openai.com/en/articles/20001354-gpt-6-and-other-models-in-chatgpt),
[Claude Code model config](https://code.claude.com/docs/en/model-config),
[Claude Code with Pro/Max](https://support.claude.com/en/articles/11145838-using-claude-code-with-your-pro-or-max-plan).
