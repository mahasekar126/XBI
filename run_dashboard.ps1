# XBI-Gov: Launch Business Intelligence Dashboard & API Server
Write-Host "=======================================================================" -ForegroundColor Cyan
Write-Host "       XBI-Gov: Executive Government Intelligence BI Platform          " -ForegroundColor Yellow
Write-Host "=======================================================================" -ForegroundColor Cyan
Write-Host "Base Directory: $PSScriptRoot"
Set-Location $PSScriptRoot

Write-Host "Starting Flask API and Interactive BI Platform on http://127.0.0.1:5000..." -ForegroundColor Green
python -m api.app

