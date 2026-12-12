---
tool: claude
model: sonnet
effort: medium
branch: chore/deploy
---

Read AGENTS.md first and follow it. Work on a new git branch named `chore/deploy`. When done, run lint, typecheck and tests, commit, and reply with: what changed, how to test it, and any env vars or manual steps the owner must do.
Prepare deployment, but stop before anything that costs money or goes public and ask me:
1. Vercel: link the project (`vercel link`), list required env vars per environment, add them with `vercel env add` (I will paste values myself),
   configure the production domain plan, and run a preview deploy.
2. Supabase: `supabase link` to the project, `supabase db push` to staging first.
3. AWS: `cdk bootstrap` and `cdk deploy` for infra/ in ap-south-1 with DRY_RUN=true; confirm Bedrock model access is enabled.
4. Alternative: steps to host the Next.js app on AWS Amplify Gen 2 instead of Vercel, in `docs/AMPLIFY.md`.
Write `docs/DEPLOY.md` with the exact commands and a rollback plan.
