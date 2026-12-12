---
tool: codex
model: sol
effort: medium
branch: feat/scaffold
---

Read AGENTS.md first and follow it. Work on a new git branch named `feat/scaffold`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
Scaffold the repo in the current folder (it already has AGENTS.md, CLAUDE.md, docs/, prompts/, scripts/ â€” keep them):
- Next.js latest version supported by @opennextjs/cloudflare, App Router; add @opennextjs/cloudflare + wrangler, `wrangler.jsonc` (name flavours-factory, account_id 5a7fc4fe22368e31c32d1d4b1ef827e0, nodejs_compat), scripts `preview` and `deploy` (opennextjs-cloudflare build + deploy), `open-next.config.ts`. Do not deploy.
- Next.js App Router, TypeScript strict, Tailwind, ESLint, `src/`-less layout as in AGENTS.md.
- shadcn/ui initialised with Button, Input, Card, Dialog, Table, Toast.
- Vitest + Testing Library with one sample test; Playwright with one smoke test of `/`.
- package.json scripts: dev, build, start, lint, typecheck (`tsc --noEmit`), test, test:e2e.
- `lib/supabase/server.ts` and `lib/supabase/client.ts` using @supabase/ssr (env: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY server-only).
- `.env.example` with every variable name (no values), `.gitignore` covering .env*, .vercel, node_modules, cdk.out.
- GitHub Actions workflow `.github/workflows/ci.yml`: install, lint, typecheck, test, and `opennextjs-cloudflare build` on push/PR (Node 22). No deploy step yet.
- Brand tokens in Tailwind: warm turmeric yellow, banana-leaf green, off-white; font Inter + a display font.
