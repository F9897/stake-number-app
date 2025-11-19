const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
const PORT = 3001;

// 中间件
app.use(cors()); // 允许跨域请求
app.use(express.json()); // 解析JSON请求体
app.use(express.static('.')); // 静态文件服务

// 允许所有IP访问
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
    } else {
        next();
    }
});

// 确保存储目录存在
const storageDir = 'F:\\中国移动桩号历史记录存储';
if (!fs.existsSync(storageDir)) {
    fs.mkdirSync(storageDir, { recursive: true });
    console.log(`创建存储目录: ${storageDir}`);
}

// 生成用户ID（基于IP和时间戳的简单哈希）
function generateUserId(req) {
    const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
    const timestamp = new Date().toISOString().slice(0, 10); // 只取日期部分
    const hash = crypto.createHash('md5').update(clientIP + timestamp).digest('hex').substring(0, 8);
    return `user_${hash}`;
}

// 保存记录到文件
function saveRecord(userId, record) {
    // 生成文件名（使用时间戳）
    const timestamp = new Date().toISOString().replace(/:/g, '-').replace(/\..+/, '');
    const filename = `${timestamp}.json`;
    const filepath = path.join(storageDir, filename);
    
    // 添加用户ID到记录中
    record.userId = userId;
    
    // 写入文件
    fs.writeFileSync(filepath, JSON.stringify(record, null, 2));
    console.log(`记录已保存: ${filepath}`);
    
    return { success: true, filepath };
}

// 获取所有历史记录
function getAllRecords() {
    if (!fs.existsSync(storageDir)) {
        return [];
    }
    
    const recordFiles = fs.readdirSync(storageDir).filter(file => file.endsWith('.json'));
    const allRecords = [];
    
    recordFiles.forEach(file => {
        try {
            const filepath = path.join(storageDir, file);
            const content = fs.readFileSync(filepath, 'utf8');
            const record = JSON.parse(content);
            
            // 添加文件信息
            record.filename = file;
            record.filepath = filepath;
            
            allRecords.push(record);
        } catch (error) {
            console.error(`读取文件失败: ${file}`, error);
        }
    });
    
    // 按时间戳降序排序
    allRecords.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    return allRecords;
}

// API 路由

// 保存记录接口
app.post('/api/save-record', (req, res) => {
    try {
        const userId = generateUserId(req);
        const record = req.body;
        
        const result = saveRecord(userId, record);
        res.json({ success: true, userId, ...result });
    } catch (error) {
        console.error('保存记录失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 获取所有记录接口
app.get('/api/get-all-records', (req, res) => {
    try {
        const records = getAllRecords();
        res.json({ success: true, records });
    } catch (error) {
        console.error('获取记录失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 删除记录接口
app.delete('/api/delete-record', (req, res) => {
    try {
        const { filename } = req.body;
        
        if (!filename) {
            return res.status(400).json({ success: false, error: '缺少文件名参数' });
        }
        
        const filepath = path.join(storageDir, filename);
        
        if (fs.existsSync(filepath)) {
            fs.unlinkSync(filepath);
            console.log(`记录已删除: ${filepath}`);
            res.json({ success: true });
        } else {
            res.status(404).json({ success: false, error: '记录不存在' });
        }
    } catch (error) {
        console.error('删除记录失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 静态文件路由 - 提供管理员界面
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// 启动服务器
app.listen(PORT, '0.0.0.0', () => {
    console.log(`桩号记录服务器已启动，运行在 http://0.0.0.0:${PORT}`);
    console.log(`本地访问: http://localhost:${PORT}`);
    console.log(`局域网访问: http://192.168.88.93:${PORT}`);
    console.log(`存储目录: ${storageDir}`);
    console.log(`管理员界面: http://localhost:${PORT}/admin`);
    console.log("\n=== Netlify 部署配置说明 ===");
    console.log("1. 使用 ngrok 生成公网 URL:");
    console.log("   ngrok http 3001");
    console.log("2. 将生成的 URL 替换前端代码中的 API_BASE_URL");
    console.log("3. 前端将所有请求发送到 ngrok URL");
    console.log("==============================");
});