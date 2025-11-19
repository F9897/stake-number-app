# Uninstall Stake Number Server Windows Service
# Requires administrator privileges to run

Write-Host "Uninstalling Stake Number Server Service..." -ForegroundColor Yellow

# Stop service
Write-Host "Stopping service..." -ForegroundColor Yellow
pm2 stop StakeNumberServer

# Delete service
Write-Host "Deleting service..." -ForegroundColor Yellow
pm2 delete StakeNumberServer
pm2 save

# Uninstall PM2 Windows service
Write-Host "Uninstalling PM2 Windows service..." -ForegroundColor Yellow
pm2-service-uninstall

Write-Host "Service uninstallation complete!" -ForegroundColor Green
Write-Host "To reinstall, please run install-service.ps1" -ForegroundColor Cyan