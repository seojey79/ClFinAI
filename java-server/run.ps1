<#
.SYNOPSIS
  FinStockInfo(Java :8080) 및 선택적으로 Next.js(:3000) 기동

.PARAMETER Mode
  - Java : 8080 점유 프로세스 종료 → 컴파일 → Java만 포그라운드 기동(기본)
  - Web  : 3000 점유 프로세스 종료 → npm run dev(별도 창) → 브라우저(기본)
  - All  : 8080·3000 정리 → Java·Next 모두 기동(각각 별도 창) → 브라우저(기본)

.PARAMETER NoBrowser
  Web / All 일 때 http://localhost:3000 자동 열기 생략

.EXAMPLE
  .\run.ps1
  .\run.ps1 -Mode Java
  .\run.ps1 -Mode Web
  .\run.ps1 -Mode All
  .\run.ps1 -Mode All -NoBrowser
#>
param(
  [Parameter(Mandatory = $false)]
  [ValidateSet('Java', 'Web', 'All')]
  [string] $Mode = 'Java',

  [Parameter(Mandatory = $false)]
  [switch] $NoBrowser
)

$ErrorActionPreference = 'Stop'

$root = $PSScriptRoot
$src = Join-Path $root 'src'
$out = Join-Path $root 'out'
$repoRoot = Split-Path $root -Parent

function Stop-ListenersOnPort {
  param([int] $Port)
  $pids = @(
    Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique
  ) | Where-Object { $_ -and $_ -gt 0 }
  foreach ($procId in $pids) {
    Write-Host "Stopping PID $procId (port $Port)..." -ForegroundColor Yellow
    Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
  }
  if ($pids.Count) { Start-Sleep -Milliseconds 600 }
}

function Wait-PortListen {
  param([int] $Port, [int] $TimeoutSec = 90)
  $deadline = (Get-Date).AddSeconds($TimeoutSec)
  while ((Get-Date) -lt $deadline) {
    if (Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue) {
      return $true
    }
    Start-Sleep -Milliseconds 400
  }
  return $false
}

function Invoke-CompileJava {
  if (!(Test-Path $out)) { New-Item -ItemType Directory -Path $out | Out-Null }
  Write-Host 'Compiling Java sources...' -ForegroundColor Cyan
  javac -encoding UTF-8 -d $out (Join-Path $src 'Valiables.java') (Join-Path $src 'FinStockInfo.java')
}

function Start-JavaBackground {
  Write-Host 'Starting Java API on :8080 (minimized window)...' -ForegroundColor Cyan
  Start-Process -FilePath 'java' -WorkingDirectory $root `
    -ArgumentList @('-cp', $out, 'FinStockInfo', '--port', '8080') `
    -WindowStyle Minimized
}

function Start-NextBackground {
  Write-Host 'Starting Next.js on :3000 (minimized window)...' -ForegroundColor Cyan
  $psArgs = "-NoProfile -ExecutionPolicy Bypass -Command `"Set-Location -LiteralPath '$repoRoot'; npm.cmd run dev`""
  Start-Process -FilePath 'powershell.exe' -WorkingDirectory $repoRoot `
    -ArgumentList $psArgs -WindowStyle Minimized
}

# --- Mode: Java (기본, 포그라운드) ---
if ($Mode -eq 'Java') {
  Stop-ListenersOnPort -Port 8080
  Invoke-CompileJava
  Write-Host 'Starting Java API server on :8080 ...' -ForegroundColor Cyan
  Write-Host '  GET http://localhost:8080/api/health' -ForegroundColor DarkGray
  java -cp $out FinStockInfo --port 8080
  exit
}

# --- Mode: Web only ---
if ($Mode -eq 'Web') {
  Stop-ListenersOnPort -Port 3000
  Start-NextBackground
  if (-not (Wait-PortListen -Port 3000 -TimeoutSec 120)) {
    Write-Warning 'Port 3000 did not become LISTEN within timeout. Check the npm window.'
  }
  else {
    Write-Host 'Next.js: http://localhost:3000' -ForegroundColor Green
  }
  if (-not $NoBrowser) {
    Write-Host 'Opening browser...' -ForegroundColor Cyan
    Start-Process 'http://localhost:3000'
  }
  exit
}

# --- Mode: All ---
if ($Mode -eq 'All') {
  Stop-ListenersOnPort -Port 8080
  Stop-ListenersOnPort -Port 3000
  Invoke-CompileJava
  Start-JavaBackground
  if (-not (Wait-PortListen -Port 8080 -TimeoutSec 60)) {
    Write-Warning 'Port 8080 did not open in time. Check Java / firewall.'
  }
  else {
    Write-Host 'Java API: http://localhost:8080' -ForegroundColor Green
  }

  Start-NextBackground
  if (-not (Wait-PortListen -Port 3000 -TimeoutSec 120)) {
    Write-Warning 'Port 3000 did not open in time. Check the npm window.'
  }
  else {
    Write-Host 'Next.js: http://localhost:3000' -ForegroundColor Green
  }

  if (-not $NoBrowser) {
    Write-Host 'Opening browser...' -ForegroundColor Cyan
    Start-Process 'http://localhost:3000'
  }
  Write-Host 'Done: Java and Next run in separate windows. This window can be closed.' -ForegroundColor Green
  exit
}
