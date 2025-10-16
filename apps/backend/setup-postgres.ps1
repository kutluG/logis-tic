# PostgreSQL Setup Script for Windows
# Run this script as Administrator

$pgBin = "C:\Program Files\PostgreSQL\18\bin"
$pgData = "C:\Program Files\PostgreSQL\18\data"

Write-Host "Checking PostgreSQL installation..." -ForegroundColor Cyan

# Add to PATH for this session
$env:Path += ";$pgBin"

# Check if data directory is initialized
if (Test-Path "$pgData\postgresql.conf") {
    Write-Host "✓ PostgreSQL data directory is initialized" -ForegroundColor Green
} else {
    Write-Host "✗ PostgreSQL data directory not initialized" -ForegroundColor Red
    Write-Host "Run this as Administrator:" -ForegroundColor Yellow
    Write-Host "  & '$pgBin\initdb.exe' -D '$pgData' -U postgres" -ForegroundColor Yellow
    exit 1
}

# Try to start PostgreSQL
Write-Host "`nStarting PostgreSQL server..." -ForegroundColor Cyan
& "$pgBin\pg_ctl.exe" start -D "$pgData" -l "$pgData\logfile"

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ PostgreSQL server started successfully" -ForegroundColor Green
    
    # Wait a moment for server to be ready
    Start-Sleep -Seconds 2
    
    # Create database
    Write-Host "`nCreating database 'logistic_db'..." -ForegroundColor Cyan
    & "$pgBin\psql.exe" -U postgres -c "CREATE DATABASE logistic_db;" 2>&1 | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Database 'logistic_db' created successfully" -ForegroundColor Green
    } else {
        # Database might already exist
        Write-Host "ℹ Database might already exist (this is ok)" -ForegroundColor Yellow
    }
    
    Write-Host "`n✓ PostgreSQL is ready!" -ForegroundColor Green
    Write-Host "Connection: postgresql://postgres:postgres@localhost:5432/logistic_db" -ForegroundColor Cyan
} else {
    Write-Host "✗ Failed to start PostgreSQL" -ForegroundColor Red
    Write-Host "Try registering as a Windows service:" -ForegroundColor Yellow
    Write-Host "  & '$pgBin\pg_ctl.exe' register -N postgresql-18 -D '$pgData'" -ForegroundColor Yellow
}
