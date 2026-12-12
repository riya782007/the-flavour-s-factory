@AGENTS.md

## Claude Code notes
- Which tool/model/effort to use for each task: see `docs/MODEL-GUIDE.md`. Ready-made prompts are in `prompts/`.
- Claude Code's main jobs in this repo: architecture and plans, database schema + RLS, security/privacy review, and reviewing Codex's changes before merge.
- Before a big change, use plan mode (Shift+Tab) and write the plan into the PR or `docs/plans/`.
- Use `/model opus` + `/effort high` for design/review; `/model sonnet` + `/effort medium` for routine edits; `/model haiku` for tiny fixes.
