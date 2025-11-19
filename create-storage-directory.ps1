// 这个文件用于在Windows上创建存储目录
// 在PowerShell中运行: .\create-storage-directory.ps1

# 存储目录路径
$storageDir = "F:\中国移动桩号历史记录存储"

# 检查目录是否存在
if (Test-Path $storageDir) {
    Write-Host "目录已存在: $storageDir"
} else {
    # 创建目录
    New-Item -Path $storageDir -ItemType Directory -Force
    Write-Host "已创建目录: $storageDir"
}

# 创建子目录结构（可选）
$subDirs = @(
    "$storageDir\user_records",
    "$storageDir\backups",
    "$storageDir\logs"
)

foreach ($dir in $subDirs) {
    if (Test-Path $dir) {
        Write-Host "子目录已存在: $dir"
    } else {
        New-Item -Path $dir -ItemType Directory -Force
        Write-Host "已创建子目录: $dir"
    }
}

Write-Host "目录结构创建完成！"