$ErrorActionPreference = "Stop"

Write-Host "--- Starting Azhagu Industries Dev Environment ---" -ForegroundColor Cyan

# Define paths
$UvicornPath = Join-Path $PSScriptRoot "AZHAZU_INDUSTRIES\.venv\Scripts\uvicorn.exe"
$BackendDir = Join-Path $PSScriptRoot "AZHAZU_INDUSTRIES\backend"
$FrontendDir = Join-Path $PSScriptRoot "AZHAZU_INDUSTRIES"

# Validation
if (-not (Test-Path $UvicornPath)) {
    Write-Error "Uvicorn not found at $UvicornPath"
    exit 1
}
if (-not (Test-Path $BackendDir)) {
    Write-Error "Backend directory not found at $BackendDir"
    exit 1
}

# Start API
Write-Host "[API] Starting FastAPI server on port 8000..." -ForegroundColor Green
Start-Process "$UvicornPath" -ArgumentList "main:app --reload --port 8000" -WorkingDirectory "$BackendDir"

# Start Frontend
Write-Host "[UI] Starting Vite frontend on port 5174..." -ForegroundColor Yellow
cd "$FrontendDir"
npm run dev -- --port 5174
