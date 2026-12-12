<#
.SYNOPSIS
  Run a prompt from prompts/ with the tool, model and reasoning effort written in its header.
.EXAMPLE
  .\scripts\run-task.ps1 prompts\05-loyalty-engine.md
  .\scripts\run-task.ps1 prompts\05-loyalty-engine.md -Interactive
  .\scripts\run-task.ps1 prompts\15-bugfix.md -Model astra -Effort high   # override
#>
param(
  [Parameter(Mandatory = $true)][string]$PromptFile,
  [switch]$Interactive,
  [string]$Model,
  [string]$Effort,
  [switch]$DryRun
)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'models.ps1')

$raw = Get-Content $PromptFile -Raw
if ($raw -notmatch '(?s)^---\s*\r?\n(.*?)\r?\n---\s*\r?\n(.*)$') { throw "No ---header--- in $PromptFile" }
$header = @{}
foreach ($line in ($Matches[1] -split "`r?`n")) { if ($line -match '^\s*(\w+)\s*:\s*(.+?)\s*$') { $header[$Matches[1]] = $Matches[2] } }
$body = $Matches[2]

$tool = $header['tool']
$m = if ($Model) { $Model } else { $header['model'] }
$e = if ($Effort) { $Effort } else { $header['effort'] }
$modelId = if ($ModelMap.ContainsKey($m)) { $ModelMap[$m] } else { $m }

Write-Host "Task:   $PromptFile" -ForegroundColor Cyan
Write-Host "Tool:   $tool   Model: $modelId   Effort: $e" -ForegroundColor Cyan
if ($DryRun) { return }

$projectRoot = Split-Path $PSScriptRoot -Parent
Push-Location $projectRoot
try {
  switch ($tool) {
    'codex' {
      if ($Interactive) { codex -m $modelId -c "model_reasoning_effort=`"$e`"" $body }
      # workspace-write sandbox: Codex can edit this repo only; network on so it can npm install.
      # The prompt goes in through stdin ("-"): multi-line arguments break in the npm PowerShell shim.
      else { $body | codex exec -m $modelId -c "model_reasoning_effort=`"$e`"" -s workspace-write -c 'sandbox_workspace_write.network_access=true' - }
    }
    'claude' {
      if ($Interactive) { claude --model $modelId --effort $e $body }
      else { $body | claude -p --model $modelId --effort $e --permission-mode acceptEdits }
    }
    default { throw "Unknown tool '$tool' in $PromptFile" }
  }
} finally { Pop-Location }
