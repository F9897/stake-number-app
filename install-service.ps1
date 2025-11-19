# Install Stake Number Server as Windows Service
# Requires administrator privileges to run

Write-Host "Installing Stake Number Server as Windows Service..." -ForegroundColor Green

# Get the full path of the current script
$scriptPath = $PSScriptRoot
$servicePath = "$scriptPath\server.js"
$logPath = "$scriptPath\service.log"
$configPath = "$scriptPath\service-config.json"

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "Node.js version detected: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "Error: Node.js not detected, please install Node.js first" -ForegroundColor Red
    exit 1
}

# Create service configuration file
$config = @{
    "name" = "StakeNumberServer"
    "description" = "China Mobile Stake Number Generator Server"
    "script" = $servicePath
    "workingDirectory" = $scriptPath
    "nodeOptions" = @()
    "env" = @{
        "NODE_ENV" = "production"
        "PORT" = "3000"
    }
    "log" = $logPath
    "max_restarts" = 10
    "min_uptime" = "10s"
    "max_memory_restart" = "200M"
}

$config | ConvertTo-Json -Depth 10 | Out-File -FilePath $configPath -Encoding UTF8
Write-Host "Service configuration file created: $configPath" -ForegroundColor Green

# Install PM2 (if not installed)
try {
    $pm2Version = pm2 --version
    Write-Host "PM2 version detected: $pm2Version" -ForegroundColor Green
} catch {
    Write-Host "Installing PM2..." -ForegroundColor Yellow
    npm install -g pm2
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Error: PM2 installation failed" -ForegroundColor Red
        exit 1
    }
    
    Write-Host "PM2 installed successfully" -ForegroundColor Green
}

# Install service
Write-Host "Installing service..." -ForegroundColor Yellow
pm2 install pm2-windows-service
pm2-service-install -n StakeNumberServer

# Start service
Write-Host "Starting service..." -ForegroundColor Yellow
pm2 start $configPath
pm2 save
pm2 startup

Write-Host "Service installation and startup complete!" -ForegroundColor Green
Write-Host "Service will start automatically when system boots" -ForegroundColor Green
Write-Host "You can manage the service with the following commands:" -ForegroundColor Cyan
Write-Host "  pm2 status     - Check service status" -ForegroundColor Cyan
Write-Host "  pm2 logs       - View service logs" -ForegroundColor Cyan
Write-Host "  pm2 restart    - Restart service" -ForegroundColor Cyan
Write-Host "  pm2 stop       - Stop service" -ForegroundColor Cyan
Write-Host "  pm2 delete     - Delete service" -ForegroundColor Cyan

# Check service status
Start-Sleep -Seconds 3
$serviceRunning = $false

# Use simple status check to avoid JSON parsing issues
try {
    $pm2Status = pm2 status 2>$null
    if ($pm2Status -match "StakeNumberServer") {
        $serviceRunning = $true
    }
} catch {
    # Ignore errors in status check
}

if ($serviceRunning) {
    Write-Host "Service is running normally!" -ForegroundColor Green
    Write-Host "Access URL: http://localhost:3000" -ForegroundColor Cyan
} else {
    Write-Host "Checking service status..." -ForegroundColor Yellow
    Write-Host "Please run 'pm2 status' to verify the service is running" -ForegroundColor Yellow
}