# Short names used in prompts/*.md  ->  real model ids.
#
# Tested on 12 Dec 2026 with `codex exec` on this laptop's ChatGPT sign-in:
#   WORKS:    gpt-6-luna, gpt-5.6-terra, gpt-reserve, gpt-5.6-luna
#   REJECTED: gpt-6-astra, gpt-6.3-astra, gpt-6-sol, gpt-6.2-sol, gpt-6.1-terra
#             ("not supported when using Codex with a ChatGPT account")
# That matches a Free/Go-tier sign-in, not Plus. Once Codex is signed in with the
# Plus account, switch to the PLUS block below (check names with /model inside codex).

$UsePlusModels = $false

if ($UsePlusModels) {
  $Codex = @{ 'astra' = 'gpt-6-astra'; 'sol' = 'gpt-6-sol'; 'terra' = 'gpt-6.1-terra'; 'luna' = 'gpt-6-luna' }
} else {
  # Best substitutes that work today
  $Codex = @{ 'astra' = 'gpt-5.6-terra'; 'sol' = 'gpt-5.6-terra'; 'terra' = 'gpt-5.6-terra'; 'luna' = 'gpt-6-luna' }
}

$ModelMap = $Codex + @{
  # Claude Code (Claude Pro)
  'opus'     = 'opus'      # Opus 5.5
  'sonnet'   = 'sonnet'    # Sonnet 5.5
  'haiku'    = 'haiku'     # Haiku 5.5
  'opusplan' = 'opusplan'
}
