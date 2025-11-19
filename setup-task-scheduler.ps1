# Create Windows Task Scheduler entry for Stake Number Server
# This will start the server automatically when Windows starts

Write-Host "Setting up automatic startup for Stake Number Server..." -ForegroundColor Green

# Get current directory
$scriptPath = $PSScriptRoot
$nodePath = "node"
$serverPath = "$scriptPath\server.js"
$logPath = "$scriptPath\scheduler-startup.log"

# Check if Node.js is available
try {
    $nodeVersion = node --version
    Write-Host "Node.js version detected: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "Error: Node.js not found in PATH" -ForegroundColor Red
    Write-Host "Please ensure Node.js is installed and in your PATH" -ForegroundColor Red
    exit 1
}

# Check if server.js exists
if (-not (Test-Path $serverPath)) {
    Write-Host "Error: server.js not found at $serverPath" -ForegroundColor Red
    exit 1
}

# Create startup batch file (hidden window)
$batchPath = "$scriptPath\start-server-silent.bat"
$batchContent = "@echo off
cd /d `"$scriptPath`"
$nodePath `"$serverPath`" >> `"$logPath`" 2>&1
"
$batchContent | Out-File -FilePath $batchPath -Encoding ASCII
Write-Host "Created startup batch file: $batchPath" -ForegroundColor Green

# Create or update the scheduled task
$taskName = "StakeNumberServer"

# Remove existing task if it exists
try {
    Unregister-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
    Write-Host "Removed existing task (if any)" -ForegroundColor Yellow
} catch {
    # Ignore if task doesn't exist
}

# Create new scheduled task
$action = New-ScheduledTaskAction -Execute $batchPath
$trigger = New-ScheduledTaskTrigger -AtLogon -User $env:USERNAME
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
$principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive -RunLevel Highest

try {
    Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description "Start Stake Number Server at logon"
    Write-Host "Scheduled task created successfully!" -ForegroundColor Green
    Write-Host "The server will start automatically when you log in to Windows" -ForegroundColor Green
    Write-Host "Log file: $logPath" -ForegroundColor Cyan
} catch {
    Write-Host "Error creating scheduled task: $_" -ForegroundColor Red
    exit 1
}

# Ask if user wants to start the server now
$startNow = Read-Host "Do you want to start the server now? (Y/N)"
if ($startNow -eq "Y" -or $startNow -eq "y") {
    Start-Process -FilePath $batchPath -WindowStyle Hidden
    Write-Host "Server started in background" -ForegroundColor Green
    Write-Host "Access URL: http://localhost:3000" -ForegroundColor Cyan
}

Write-Host "Setup complete!" -ForegroundColor Green
Write-Host "To remove the automatic startup, run:" -ForegroundColor Cyan
Write-Host "Unregister-ScheduledTask -TaskName '$taskName'" -ForegroundColor Cyan