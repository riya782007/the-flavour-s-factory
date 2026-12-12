---
tool: codex
model: sol
effort: medium
branch: fix/<short-name>
---

Read AGENTS.md first and follow it. Work on a new git branch named `fix/<short-name>`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
Bug: <describe what happens, what should happen, steps to reproduce, screenshot/log if any>.
First write a failing test that reproduces it, then fix the root cause (not the symptom), then show the test passing.
Keep the diff minimal. If the bug spans several modules or you are not sure of the cause after one attempt,
stop and explain your findings instead of guessing (I will rerun this with GPT-6.3 Astra at high).
