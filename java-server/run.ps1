$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$src = Join-Path $root "src"
$out = Join-Path $root "out"

if (!(Test-Path $out)) { New-Item -ItemType Directory -Path $out | Out-Null }

Write-Host "Compiling Java sources..." -ForegroundColor Cyan
javac -encoding UTF-8 -d $out (Join-Path $src "Main.java")

Write-Host "Starting Java API server on :8080 ..." -ForegroundColor Cyan
java -cp $out Main --port 8080

