---
tool: claude
model: sonnet
effort: medium
branch: chore/deploy
---

Read AGENTS.md first and follow it. Work on a new git branch named `chore/deploy`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
Prepare production on Cloudflare, but stop before anything that costs money or makes the site public and ask me:
1. Web app: confirm `@opennextjs/cloudflare` build works (`npm run preview` locally), `wrangler.jsonc` has the right name (`flavours-factory`), compatibility flags (`nodejs_compat`), and observability on.
   List every secret and set them with `wrangler secret put` (I will type values myself). Then `npm run deploy` to the workers.dev URL.
2. Custom domain: steps to attach the restaurant's domain (add zone to Cloudflare, then Workers → Custom Domains), with DNS changes listed for me to approve.
3. Jobs Worker (`workers/jobs/`): set secrets, deploy, confirm the cron shows in the dashboard, run once with WINBACK_DRY_RUN=true.
4. Supabase: apply migrations to the `flavours-factory` project (ref in .env.local) and set Auth redirect URLs to the production domain.
5. Vercel stays for preview deploys only: make sure production env there points at the same Supabase but no cron jobs run from Vercel.
6. GitHub Actions: deploy to Cloudflare on push to main using `CLOUDFLARE_API_TOKEN` (Workers edit scope only) and `CLOUDFLARE_ACCOUNT_ID` repo secrets.
Write `docs/DEPLOY.md` with the exact commands and a rollback plan (`wrangler rollback`).
