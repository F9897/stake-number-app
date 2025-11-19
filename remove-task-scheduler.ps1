# Remove Windows Task Scheduler entry for Stake Number Server

$taskName = "StakeNumberServer"

try {
    $taskExists = Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
    
    if ($taskExists) {
        Unregister-ScheduledTask -TaskName $taskName -Confirm:$false
        Write-Host "Scheduled task '$taskName' removed successfully" -ForegroundColor Green
    } else {
        Write-Host "No scheduled task named '$taskName' was found" -ForegroundColor Yellow
    }
} catch {
    Write-Host "Error removing scheduled task: $_" -ForegroundColor Red
}

# Also try to stop any running instances
try {
    Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object {$_.CommandLine -like "*server.js*"} | Stop-Process -Force
    Write-Host "Stopped any running server instances" -ForegroundColor Green
} catch {
    # Ignore errors
}