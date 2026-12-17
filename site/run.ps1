# Cooked: Wrapped for your AI coding agents. Nothing to install first.
#
#   irm https://cooked-7752ee.gitlab.io/run.ps1 | iex
#
# What it does:
#   1. Uses your Node if it is 22.13 or newer. Otherwise it downloads the official
#      Node 22 build from nodejs.org once, checks its SHA-256, and keeps it in %USERPROFILE%\.cooked\runtime.
#   2. Downloads the Cooked app (about 160 KB) into %USERPROFILE%\.cooked\app.
#   3. Scans your agents' chat logs on this computer and opens your slides on localhost.
# Nothing is uploaded. Delete %USERPROFILE%\.cooked to remove everything.

& {
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue'
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

  $Base = if ($env:COOKED_BASE) { $env:COOKED_BASE } else { 'https://cooked-7752ee.gitlab.io' }
  $CookedHome = if ($env:COOKED_HOME) { $env:COOKED_HOME } else { Join-Path $env:USERPROFILE '.cooked' }
  $NodeDist = 'https://nodejs.org/dist/latest-v22.x'

  # node:sqlite works without a flag from Node 22.13 / 23.4
  function Test-NodeOk([string]$Exe) {
    try { $v = (& $Exe -p 'process.versions.node' 2>$null) } catch { return $false }
    if (-not $v) { return $false }
    $p = "$v".Trim().Split('.'); $maj = [int]$p[0]; $min = [int]$p[1]
    return ($maj -ge 24) -or ($maj -eq 23 -and $min -ge 4) -or ($maj -eq 22 -and $min -ge 13)
  }

  $tmp = Join-Path ([IO.Path]::GetTempPath()) ('cooked-' + [guid]::NewGuid())
  New-Item -ItemType Directory -Path $tmp | Out-Null
  try {
    $node = $null
    $sys = Get-Command node -ErrorAction SilentlyContinue
    $rt = Join-Path $CookedHome 'runtime'
    $rtNode = Join-Path $rt 'node.exe'
    if ($sys -and (Test-NodeOk $sys.Source)) { $node = $sys.Source }
    elseif ((Test-Path $rtNode) -and (Test-NodeOk $rtNode)) { $node = $rtNode }
    else {
      $arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'x64' }
      $sums = (Invoke-WebRequest "$NodeDist/SHASUMS256.txt" -UseBasicParsing).Content
      $line = ($sums -split "`n") | Where-Object { $_ -match "node-v22[\d.]+-win-$arch\.zip\s*$" } | Select-Object -First 1
      if (-not $line) { throw "Could not find a Node build for win-$arch" }
      $parts = $line.Trim() -split '\s+'
      $sum = $parts[0]; $file = $parts[1]

      Write-Host "🔥 Heating the pan: downloading Node ($file), one time only..."
      $zip = Join-Path $tmp $file
      Invoke-WebRequest "$NodeDist/$file" -OutFile $zip -UseBasicParsing
      $got = (Get-FileHash $zip -Algorithm SHA256).Hash.ToLower()
      if ($got -ne $sum) { throw 'Node download failed its checksum; nothing was installed' }

      Expand-Archive $zip -DestinationPath $tmp -Force
      New-Item -ItemType Directory -Path $CookedHome -Force | Out-Null
      if (Test-Path $rt) { Remove-Item $rt -Recurse -Force }
      Move-Item (Join-Path $tmp ($file -replace '\.zip$', '')) $rt
      $node = $rtNode
    }

    Write-Host '🍳 Grabbing the recipe...'
    $appZip = Join-Path $tmp 'cooked.zip'
    Invoke-WebRequest "$Base/cooked.zip" -OutFile $appZip -UseBasicParsing
    $app = Join-Path $CookedHome 'app'
    New-Item -ItemType Directory -Path $CookedHome -Force | Out-Null
    if (Test-Path $app) { Remove-Item $app -Recurse -Force }
    Expand-Archive $appZip -DestinationPath $app -Force

    Write-Host "🧑‍🍳 Cooking your year (reading your agents' logs on this computer)..."
    Write-Host "   Your slides open in the browser. Press Ctrl+C here when you're done."
    & $node --disable-warning=ExperimentalWarning (Join-Path $app 'bin\cooked.js') @args
  }
  finally {
    Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
  }
} @args
