# ngrok 配置脚本
Write-Host "=== ngrok 内网穿透配置 ===" -ForegroundColor Green

# 检查 ngrok 是否存在
if (-not (Test-Path ".\ngrok.exe")) {
    Write-Host "下载 ngrok..." -ForegroundColor Yellow
    Invoke-WebRequest -Uri "https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-windows-amd64.zip" -OutFile "ngrok.zip"
    Expand-Archive -Path "ngrok.zip" -DestinationPath "." -Force
    Remove-Item "ngrok.zip"
    Write-Host "ngrok 下载完成!" -ForegroundColor Green
}

# 提示用户输入 authtoken
Write-Host "请按以下步骤操作:" -ForegroundColor Cyan
Write-Host "1. 访问: https://dashboard.ngrok.com/signup" -ForegroundColor White
Write-Host "2. 注册账户并登录" -ForegroundColor White
Write-Host "3. 访问: https://dashboard.ngrok.com/get-started/your-authtoken" -ForegroundColor White
Write-Host "4. 复制您的 authtoken" -ForegroundColor White

$authtoken = Read-Host "请输入您的 ngrok authtoken"

if ($authtoken) {
    # 配置 authtoken
    & ".\ngrok.exe" config add-authtoken $authtoken
    Write-Host "authtoken 配置成功!" -ForegroundColor Green
    
    # 启动 ngrok
    Write-Host "启动 ngrok 内网穿透..." -ForegroundColor Yellow
    & ".\ngrok.exe" http 3001
} else {
    Write-Host "未输入 authtoken，配置失败。" -ForegroundColor Red
    Write-Host "请手动运行: .\ngrok.exe config add-authtoken YOUR_TOKEN" -ForegroundColor Yellow
    Write-Host "然后运行: .\ngrok.exe http 3001" -ForegroundColor Yellow
}