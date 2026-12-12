# Tool setup and sign-ins (Windows)

## Cloud projects created (12 Dec 2026)
- GitHub: https://github.com/riya782007/the-flavour-s-factory (main pushed). It is **public**; make it private in repo Settings.
- Supabase: project `flavours-factory`, ref `ngkwhllrbzabrscrmtsd`, region ap-south-1 (Mumbai), free plan.
  URL https://ngkwhllrbzabrscrmtsd.supabase.co. Service-role key: copy from Supabase → Project Settings → API keys, and add it yourself
  (`vercel env add SUPABASE_SERVICE_ROLE_KEY`); never paste it in chat.
- Vercel: project `flavours-factory` (Hobby, region bom1), with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY set.
  Connect the GitHub repo in Vercel → Project → Settings → Git if it isn't linked.

State on 12 Dec 2026, checked on this laptop:

| Tool | Installed | Signed in | What you still do |
|---|---|---|---|
| Claude Code | yes | yes (claude.ai, Pro) | nothing |
| Codex CLI 0.177.3 | yes | yes (ChatGPT), **but only Free/Go-tier models work** | Step 1 |
| GitHub CLI 2.106.1 | yes | no | Step 2 |
| AWS CLI 2.43.7 (+ Amplify via `npx ampx`) | yes | no | Step 3 |
| Vercel CLI | yes | CLI no; Claude's Vercel connector yes (Hobby plan) | Step 4 |
| Supabase | CLI blocked by Windows App Control; Claude's Supabase connector works | connector yes | Step 5 |

Open a **new** PowerShell window first, so the new PATH is loaded. Never paste passwords, keys or
codes into the chat; type them only into the browser or the terminal.

## Step 1 — Codex on the right ChatGPT account
Check your plan at chatgpt.com → Settings → Account. If Plus is on a different account than the one
Codex is using:
```powershell
codex logout
```
```powershell
codex login
```
Then open `codex`, type `/model`, and confirm GPT-6.3 Astra / Sol / Terra are listed. Set
`$UsePlusModels = $true` in `scripts/models.ps1` (and fix the names if `/model` shows different ones).

## Step 2 — GitHub
```powershell
gh auth login --hostname github.com --git-protocol https --web
```
Choose the browser login and enter the one-time code it shows on github.com. Check with `gh auth status`.
Creating the repo (private) is done later, after you OK it.

## Step 3 — AWS (and Amplify)
Easiest for a personal account (CLI 2.32+):
```powershell
aws login
```
It opens the AWS console sign-in in the browser. Pick region `ap-south-1`. Check with:
```powershell
aws sts get-caller-identity
```
Don't use the root user for daily work; create an admin user in IAM Identity Center when you can.
Amplify Gen 2 needs no separate login: `npx ampx` uses these AWS credentials. Bedrock: in the AWS
console → Bedrock → Model access, enable the Claude model you want (no cost until used).

## Step 4 — Vercel
```powershell
vercel login
```
Pick "Continue with GitHub" (same as your Vercel account). Check with `vercel whoami`.

## Step 5 — Supabase
Windows App Control blocks the unsigned `supabase.exe`, so we don't use the CLI on this laptop
(don't turn that protection off). Instead:
- Claude Code's Supabase connector is already signed in and can create tables, run migrations and read logs.
- Codex has the Supabase plugin enabled in its config; it will ask you to sign in the first time it uses it.
- Migrations still live as SQL files in `supabase/migrations/` so they can be applied either way.

The `flavours-factory` project is the only active one in the org; the other 3 stay paused (free plan allows 2 active).

## Step 6 — Cloudflare (production host)
Wrangler 4.173 is installed. Sign in once:
```powershell
wrangler login
```
Then check with `wrangler whoami` and copy the Account ID into `CLOUDFLARE_ACCOUNT_ID` in `.env.local`.

## AWS note
The AWS connector is signed in as the **root** user (account 777539904420). Create an admin user in IAM Identity Center for daily work and enable MFA on root. Bedrock Claude Haiku 5.5 is available in ap-south-1.
