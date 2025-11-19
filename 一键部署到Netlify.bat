@echo off
echo ======== 自动部署到 Netlify ========
echo.

echo 1. 检查 Git 仓库状态...
git status

echo.
echo 2. 添加所有文件...
git add .

echo.
echo 3. 提交更改...
git commit -m "配置内网穿透，支持多用户访问本地数据存储"

echo.
echo 4. 推送到 GitHub...
git push

echo.
echo ======== 部署完成! ========
echo.
echo 请按以下步骤完成 Netlify 部署:
echo 1. 访问: https://app.netlify.com/drop
echo 2. 将整个项目文件夹拖拽到页面中
echo 3. 等待部署完成
echo 4. 获得 Netlify 网址
echo.
echo 当前配置:
echo - 内网穿透地址: https://ydzhuanghao.loca.lt
echo - 本地服务器: http://localhost:3001
echo - 管理界面: http://localhost:3001/admin
echo.
echo B 用户访问 Netlify 网址即可使用，数据将保存到本地!
echo =================================
pause