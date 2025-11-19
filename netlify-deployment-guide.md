Netlify 部署 + 本地数据存储方案
====================================

## 架构说明
```
B用户 → Netlify网站 → ngrok内网穿透 → A电脑本地API → 本地文件存储
```

## 部署步骤

### 第一步：准备本地服务器（A电脑）
1. 确保服务器配置为端口 3001
2. 启动服务器：
   ```bash
   cd "C:\Users\ADMIN\codebuddy\deploy-YD"
   node server.js
   ```

### 第二步：设置内网穿透
1. 下载 ngrok：https://ngrok.com/download
2. 注册并获取 authtoken：
   ```bash
   ngrok config add-authtoken YOUR_AUTH_TOKEN
   ```
3. 启动内网穿透：
   ```bash
   ngrok http 3001
   ```
4. 复制生成的 https URL（如：https://abc123.ngrok.io）

### 第三步：配置前端代码
1. 修改 `script.js` 中的 ngrok 地址：
   ```javascript
   // 将这行
   return 'https://xxxx.ngrok.io';
   // 改为实际的 ngrok 地址
   return 'https://abc123.ngrok.io';
   ```

2. 修改 `admin.html` 中的相同地址：
   ```javascript
   return 'https://xxxx.ngrok.io';
   // 改为
   return 'https://abc123.ngrok.io';
   ```

### 第四步：部署到 Netlify
1. 将所有文件推送到 GitHub 仓库
2. 在 Netlify 中连接 GitHub 仓库
3. 设置构建设置：
   - Build command: 留空
   - Publish directory: ./
4. 部署完成后，获得 Netlify 网址

## 数据流向
1. B 用户访问 Netlify 网站
2. B 用户生成桩号数据
3. 前端通过 ngrok URL 将数据发送到 A 电脑
4. A 电脑的 server.js 将数据保存到本地：`F:\中国移动桩号历史记录存储`
5. A 用户可通过本地 http://localhost:3001/admin 管理所有数据

## 优势
- ✅ 所有数据存储在本地，完全可控
- ✅ B 用户无需复杂配置，直接访问网址即可
- ✅ A 用户拥有完整的数据管理权限
- ✅ 支持多用户同时使用

## 注意事项
1. A 电脑必须保持开机和服务器运行
2. ngrok 免费版本有连接数和时间限制
3. 建议定期备份数据目录
4. 可考虑升级 ngrok 获得稳定服务

## 域名优化
如需固定域名，可：
1. 升级 ngrok付费版获得固定域名
2. 或使用花生壳等国内替代方案

## 故障排除
1. ngrok 连接失败：检查本地服务器是否正常启动
2. 数据无法保存：检查 ngrok URL 配置是否正确
3. 访问缓慢：考虑使用国内内网穿透服务