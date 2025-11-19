// 获取DOM元素
const baseInput = document.getElementById('baseInput');
const quantityInput = document.getElementById('quantityInput');
const typeSelect = document.getElementById('typeSelect');
const screenTypeSelect = document.getElementById('screenTypeSelect');
const generateBtn = document.getElementById('generateBtn');
const resultBody = document.getElementById('resultBody');
const exportExcelBtn = document.getElementById('exportExcelBtn');
const exportCsvBtn = document.getElementById('exportCsvBtn');
const clearBtn = document.getElementById('clearBtn');
const historyBtn = document.getElementById('historyBtn');

// 存储生成的数据
let generatedData = [];

// 存储历史记录
let historyRecords = JSON.parse(localStorage.getItem('stakeNumberHistory')) || [];
let currentUserId = localStorage.getItem('stakeNumberUserId') || null;

// 服务器API配置
// 本地开发环境
// const API_BASE_URL = 'http://localhost:3001';

// 局域网访问环境（A电脑IP为 192.168.88.93）
// const API_BASE_URL = 'http://192.168.88.93:3001';

// 内网穿透环境（ngrok生成的地址）
// const API_BASE_URL = 'https://xxxx.ngrok.io'; // 替换为实际的ngrok地址

// Netlify部署环境（当前域名）
const API_BASE_URL = window.location.origin; // 自动获取当前域名和端口

// 检测当前环境并自动选择API地址
function getApiBaseUrl() {
    // 如果在本地开发环境
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        return 'http://localhost:3001';
    }
    
    // 如果部署在 Netlify，需要配置内网穿透地址
    if (window.location.hostname.includes('netlify.app')) {
        // 这里需要手动配置 ngrok 地址
        return 'https://ydzhuanghao.loca.lt'; // 自动配置的内网穿透地址
    }
    
    // 默认使用当前域名
    return window.location.origin;
}

// 使用动态API地址
const DYNAMIC_API_BASE_URL = getApiBaseUrl();

// 生成桩号按钮点击事件
generateBtn.addEventListener('click', generateStakeNumbers);

// 历史记录按钮点击事件
historyBtn && historyBtn.addEventListener('click', showHistory);

// 导出Excel按钮点击事件
exportExcelBtn.addEventListener('click', () => exportToExcel('xlsx'));

// 导出CSV按钮点击事件
exportCsvBtn.addEventListener('click', () => exportToExcel('csv'));

// 清空数据按钮点击事件
clearBtn.addEventListener('click', clearData);

// 保存记录到服务器
async function saveRecordToServer(record) {
    try {
        const response = await fetch(`${DYNAMIC_API_BASE_URL}/api/save-record`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(record),
        });
        
        const data = await response.json();
        
        if (data.success) {
            console.log('记录已成功保存到服务器');
            // 保存用户ID到本地存储
            if (data.userId) {
                currentUserId = data.userId;
                localStorage.setItem('stakeNumberUserId', currentUserId);
            }
            return true;
        } else {
            console.error('保存到服务器失败:', data.error);
            return false;
        }
    } catch (error) {
        console.error('发送记录到服务器时出错:', error);
        return false;
    }
}

// 生成桩号函数
async function generateStakeNumbers() {
    const baseValue = baseInput.value.trim();
    const quantity = parseInt(quantityInput.value);
    const selectedType = typeSelect.value;
    const selectedScreenType = screenTypeSelect.value;
    
    // 验证输入
    if (!baseValue) {
        alert('请输入起始桩号!');
        return;
    }
    
    // 验证桩号是否为数字
    if (!/^\d+$/.test(baseValue)) {
        alert('起始桩号必须是纯数字!');
        return;
    }
    
    // 检查数量输入
    if (quantityInput.value.trim() === '') {
        // 如果数量为空，默认设置为0
        quantityInput.value = '0';
        alert('生成数量为空，已默认设置为0');
        return;
    } else if (isNaN(quantity) || quantity < 0) {
        alert('请输入有效的生成数量!');
        return;
    } else if (quantity === 0) {
        alert('生成数量为0，无数据生成');
        return;
    }
    
    // 清空现有数据
    generatedData = [];
    resultBody.innerHTML = '';
    
    // 生成桩号
    let startNumber = BigInt(baseValue); // 使用BigInt处理大数字
    
    for (let i = 0; i < quantity; i++) {
        const currentNumber = startNumber + BigInt(i);
        const deviceId = currentNumber.toString();
        const label = ""; // 空白Label
        
        // 添加到数据数组
        generatedData.push({
            DeviceID: deviceId,
            Label: label,
            Type: selectedType
            // 不包含屏幕类型，因为导出时不需要
        });
        
        // 添加到表格
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${deviceId}</td>
            <td>${label}</td>
            <td>${selectedType}</td>
            <td>${selectedScreenType}</td>
        `;
        resultBody.appendChild(row);
    }
    
    // 创建生成记录
    const now = new Date();
    const timestamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    
    const record = {
        id: Date.now(),
        timestamp: timestamp,
        baseValue: baseValue,
        quantity: quantity,
        type: selectedType,
        screenType: selectedScreenType,
        endValue: (startNumber + BigInt(quantity - 1)).toString()
    };
    
    // 询问是否保存记录
    if (confirm(`桩号生成完成！
起始桩号: ${baseValue}
结束桩号: ${record.endValue}
数量: ${quantity}
类型: ${selectedType}
屏幕类型: ${selectedScreenType}

是否保存此次生成记录？`)) {
        // 同时保存到本地和服务器
        let localSaved = false;
        let serverSaved = false;
        
        try {
            // 保存到本地历史记录
            historyRecords.push(record);
            localStorage.setItem('stakeNumberHistory', JSON.stringify(historyRecords));
            localSaved = true;
            
            // 尝试保存到服务器
            serverSaved = await saveRecordToServer(record);
        } catch (error) {
            console.error('保存记录时出错:', error);
        }
        
        if (localSaved && serverSaved) {
            alert('记录已保存到本地和服务器！');
        } else if (localSaved) {
            alert('记录已保存到本地，但保存到服务器失败！');
        } else {
            alert('保存记录失败，请重试！');
        }
    }
}

// 导出到Excel/CSV函数
function exportToExcel(fileType) {
    if (generatedData.length === 0) {
        alert('没有数据可导出!');
        return;
    }
    
    try {
        // 创建工作簿
        const wb = XLSX.utils.book_new();
        
        // 创建工作表
        const ws = XLSX.utils.json_to_sheet(generatedData);
        
        // 设置列宽
        const columnWidths = [
            { wch: 20 },  // DeviceID 列宽
            { wch: 15 },  // Label 列宽
            { wch: 25 }   // Type 列宽
        ];
        ws['!cols'] = columnWidths;
        
        // 添加样式（SheetJS免费版不支持样式，但我们可以添加一些基本设置）
        
        // 将工作表添加到工作簿
        XLSX.utils.book_append_sheet(wb, ws, '桩号数据');
        
        // 生成带时间戳的文件名，确保唯一性（年月日时分格式）
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        
        const timestamp = `${year}${month}${day}_${hours}${minutes}`;
        const fileName = `桩号数据_${timestamp}`;
        
        // 导出文件
        if (fileType === 'xlsx') {
            XLSX.writeFile(wb, `${fileName}.xlsx`);
            console.log('Excel文件导出成功');
        } else if (fileType === 'csv') {
            XLSX.writeFile(wb, `${fileName}.csv`, { bookType: 'csv' });
            console.log('CSV文件导出成功');
        }
    } catch (error) {
        console.error('导出文件时出错:', error);
        alert('导出文件时出错，请重试!');
    }
}

// 清空数据函数
function clearData() {
    if (generatedData.length === 0) {
        alert('没有数据可清空!');
        return;
    }
    
    if (confirm('确定要清空所有数据吗?')) {
        generatedData = [];
        resultBody.innerHTML = '';
    }
}

// 类型选择变化事件
typeSelect.addEventListener('change', function() {
    // 如果已经有数据，询问是否要更新现有数据的类型
    if (generatedData.length > 0) {
        const newType = this.value;
        if (confirm('是否要将现有数据的类型更新为 ' + newType + '?')) {
            updateExistingDataType(newType);
        }
    }
});

// 屏幕类型选择变化事件
screenTypeSelect.addEventListener('change', function() {
    // 如果已经有数据，询问是否要更新现有数据的屏幕类型
    if (generatedData.length > 0) {
        const newScreenType = this.value;
        if (confirm('是否要将现有数据的屏幕类型更新为 ' + newScreenType + '?')) {
            updateExistingScreenType(newScreenType);
        }
    }
});

// 更新现有数据的类型
function updateExistingDataType(newType) {
    // 更新数据数组
    generatedData.forEach(item => {
        item.Type = newType;
    });
    
    // 更新表格显示
    const rows = resultBody.querySelectorAll('tr');
    rows.forEach(row => {
        const typeCell = row.cells[2];
        typeCell.textContent = newType;
    });
}

// 更新现有数据的屏幕类型
function updateExistingScreenType(newScreenType) {
    // 更新数据数组
    generatedData.forEach(item => {
        item.ScreenType = newScreenType;
    });
    
    // 更新表格显示
    const rows = resultBody.querySelectorAll('tr');
    rows.forEach(row => {
        const screenTypeCell = row.cells[3];
        screenTypeCell.textContent = newScreenType;
    });
}

// 显示历史记录
function showHistory() {
    if (historyRecords.length === 0) {
        alert('暂无历史记录！');
        return;
    }
    
    // 创建历史记录弹窗
    const historyModal = document.createElement('div');
    historyModal.className = 'history-modal';
    historyModal.style.position = 'fixed';
    historyModal.style.top = '0';
    historyModal.style.left = '0';
    historyModal.style.width = '100%';
    historyModal.style.height = '100%';
    historyModal.style.backgroundColor = 'rgba(0,0,0,0.5)';
    historyModal.style.display = 'flex';
    historyModal.style.justifyContent = 'center';
    historyModal.style.alignItems = 'center';
    historyModal.style.zIndex = '1000';
    
    // 创建历史记录内容
    const historyContent = document.createElement('div');
    historyContent.className = 'history-content';
    historyContent.style.backgroundColor = 'white';
    historyContent.style.padding = '30px';
    historyContent.style.borderRadius = '8px';
    historyContent.style.width = '90%';
    historyContent.style.maxWidth = '1200px'; // 增加最大宽度
    historyContent.style.maxHeight = '85%';
    historyContent.style.overflowY = 'auto';
    historyContent.style.position = 'relative'; // 为绝对定位的元素提供参考
    historyContent.style.boxShadow = '0 4px 8px rgba(0,0,0,0.2)'; // 添加阴影效果
    
    // 添加标题
    const title = document.createElement('h2');
    title.textContent = '桩号生成历史记录';
    title.style.marginBottom = '20px';
    title.style.textAlign = 'center';
    title.style.fontSize = '24px';
    title.style.color = '#000000'; // 设置为纯黑色
    title.style.fontWeight = 'bold'; // 加粗显示
    historyContent.appendChild(title);
    
    // 添加关闭按钮
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '关闭';
    closeBtn.style.position = 'absolute';
    closeBtn.style.top = '15px';
    closeBtn.style.right = '15px';
    closeBtn.style.padding = '8px 15px';
    closeBtn.style.cursor = 'pointer';
    closeBtn.style.backgroundColor = '#f44336';
    closeBtn.style.color = 'white';
    closeBtn.style.border = 'none';
    closeBtn.style.borderRadius = '4px';
    closeBtn.style.fontWeight = 'bold';
    closeBtn.addEventListener('click', () => {
        document.body.removeChild(historyModal);
    });
    historyContent.appendChild(closeBtn);
    
    // 添加清空历史记录按钮
    const clearHistoryBtn = document.createElement('button');
    clearHistoryBtn.textContent = '清空历史记录';
    clearHistoryBtn.style.marginBottom = '25px';
    clearHistoryBtn.style.padding = '8px 15px';
    clearHistoryBtn.style.cursor = 'pointer';
    clearHistoryBtn.style.backgroundColor = '#ff9800';
    clearHistoryBtn.style.color = 'white';
    clearHistoryBtn.style.border = 'none';
    clearHistoryBtn.style.borderRadius = '4px';
    clearHistoryBtn.style.fontWeight = 'bold';
    clearHistoryBtn.addEventListener('click', () => {
        if (confirm('确定要清空所有历史记录吗？此操作不可恢复！')) {
            historyRecords = [];
            localStorage.removeItem('stakeNumberHistory');
            document.body.removeChild(historyModal);
            alert('历史记录已清空！');
        }
    });
    historyContent.appendChild(clearHistoryBtn);
    
    // 创建表格
    const table = document.createElement('table');
    table.style.width = '100%';
    table.style.borderCollapse = 'collapse';
    table.style.marginBottom = '20px';
    table.style.boxShadow = '0 2px 3px rgba(0,0,0,0.1)';
    
    // 添加表头
    const thead = document.createElement('thead');
    thead.innerHTML = `
        <tr>
            <th style="border: 1px solid #ddd; padding: 10px; text-align: center; width: 12%; background-color: #4CAF50; color: white; font-weight: bold;">时间</th>
            <th style="border: 1px solid #ddd; padding: 10px; text-align: center; width: 12%; background-color: #4CAF50; color: white; font-weight: bold;">起始桩号</th>
            <th style="border: 1px solid #ddd; padding: 10px; text-align: center; width: 12%; background-color: #4CAF50; color: white; font-weight: bold;">结束桩号</th>
            <th style="border: 1px solid #ddd; padding: 10px; text-align: center; width: 8%; background-color: #4CAF50; color: white; font-weight: bold;">数量</th>
            <th style="border: 1px solid #ddd; padding: 10px; text-align: center; width: 15%; background-color: #4CAF50; color: white; font-weight: bold;">类型</th>
            <th style="border: 1px solid #ddd; padding: 10px; text-align: center; width: 20%; background-color: #4CAF50; color: white; font-weight: bold;">屏幕类型</th>
            <th style="border: 1px solid #ddd; padding: 10px; text-align: center; width: 18%; background-color: #4CAF50; color: white; font-weight: bold;">操作</th>
        </tr>
    `;
    table.appendChild(thead);
    
    // 添加表格内容
    const tbody = document.createElement('tbody');
    historyRecords.forEach((record, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td style="border: 1px solid #ddd; padding: 8px;">${record.timestamp}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${record.baseValue}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${record.endValue}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${record.quantity}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${record.type}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${record.screenType || '未指定'}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">
                <button class="load-btn" data-index="${index}" style="margin-right: 8px; padding: 6px 12px; background-color: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer;">加载</button>
                <button class="delete-btn" data-index="${index}" style="padding: 6px 12px; background-color: #f44336; color: white; border: none; border-radius: 4px; cursor: pointer;">删除</button>
            </td>
        `;
        tbody.appendChild(row);
    });
    table.appendChild(tbody);
    historyContent.appendChild(table);
    
    // 添加事件监听
    historyContent.addEventListener('click', (e) => {
        if (e.target.classList.contains('load-btn')) {
            const index = e.target.getAttribute('data-index');
            showRecordDetails(historyRecords[index]);
            document.body.removeChild(historyModal);
        } else if (e.target.classList.contains('delete-btn')) {
            const index = e.target.getAttribute('data-index');
            if (confirm('确定要删除此记录吗？')) {
                historyRecords.splice(index, 1);
                localStorage.setItem('stakeNumberHistory', JSON.stringify(historyRecords));
                document.body.removeChild(historyModal);
                showHistory(); // 重新显示历史记录
            }
        }
    });
    
    historyModal.appendChild(historyContent);
    document.body.appendChild(historyModal);
}

// 显示记录详情
function showRecordDetails(record) {
    // 创建详情弹窗
    const detailModal = document.createElement('div');
    detailModal.className = 'detail-modal';
    detailModal.style.position = 'fixed';
    detailModal.style.top = '0';
    detailModal.style.left = '0';
    detailModal.style.width = '100%';
    detailModal.style.height = '100%';
    detailModal.style.backgroundColor = 'rgba(0,0,0,0.5)';
    detailModal.style.display = 'flex';
    detailModal.style.justifyContent = 'center';
    detailModal.style.alignItems = 'center';
    detailModal.style.zIndex = '1001';
    
    // 创建详情内容
    const detailContent = document.createElement('div');
    detailContent.className = 'detail-content';
    detailContent.style.backgroundColor = 'white';
    detailContent.style.padding = '30px';
    detailContent.style.borderRadius = '8px';
    detailContent.style.width = '60%';
    detailContent.style.maxWidth = '800px';
    detailContent.style.boxShadow = '0 4px 8px rgba(0,0,0,0.2)';
    detailContent.style.position = 'relative';
    
    // 添加标题
    const title = document.createElement('h2');
    title.textContent = '桩号生成详情';
    title.style.marginBottom = '20px';
    title.style.textAlign = 'center';
    title.style.fontSize = '24px';
    title.style.color = '#000000';
    title.style.fontWeight = 'bold';
    detailContent.appendChild(title);
    
    // 添加关闭按钮
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '关闭';
    closeBtn.style.position = 'absolute';
    closeBtn.style.top = '15px';
    closeBtn.style.right = '15px';
    closeBtn.style.padding = '8px 15px';
    closeBtn.style.cursor = 'pointer';
    closeBtn.style.backgroundColor = '#f44336';
    closeBtn.style.color = 'white';
    closeBtn.style.border = 'none';
    closeBtn.style.borderRadius = '4px';
    closeBtn.style.fontWeight = 'bold';
    closeBtn.addEventListener('click', () => {
        document.body.removeChild(detailModal);
    });
    detailContent.appendChild(closeBtn);
    
    // 添加详情内容
    const details = document.createElement('div');
    details.innerHTML = `
        <p style="margin-bottom: 20px; font-size: 18px;"><strong>起始桩号:</strong> ${record.baseValue}</p>
        <p style="margin-bottom: 20px; font-size: 18px;"><strong>结束桩号:</strong> ${record.endValue}</p>
        <p style="margin-bottom: 30px; font-size: 18px;"><strong>数量:</strong> ${record.quantity}</p>
        <p style="margin-bottom: 20px; font-weight: bold; font-size: 16px;">是否加载此记录？</p>
    `;
    detailContent.appendChild(details);
    
    // 添加操作按钮
    const btnContainer = document.createElement('div');
    btnContainer.style.display = 'flex';
    btnContainer.style.justifyContent = 'center';
    btnContainer.style.gap = '20px';
    
    const confirmBtn = document.createElement('button');
    confirmBtn.textContent = '确认加载';
    confirmBtn.style.padding = '10px 20px';
    confirmBtn.style.cursor = 'pointer';
    confirmBtn.style.backgroundColor = '#4CAF50';
    confirmBtn.style.color = 'white';
    confirmBtn.style.border = 'none';
    confirmBtn.style.borderRadius = '4px';
    confirmBtn.style.fontWeight = 'bold';
    confirmBtn.addEventListener('click', () => {
        document.body.removeChild(detailModal);
        loadRecord(record, true); // 传递skipSavePrompt=true参数
    });
    
    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = '取消';
    cancelBtn.style.padding = '10px 20px';
    cancelBtn.style.cursor = 'pointer';
    cancelBtn.style.backgroundColor = '#f44336';
    cancelBtn.style.color = 'white';
    cancelBtn.style.border = 'none';
    cancelBtn.style.borderRadius = '4px';
    cancelBtn.style.fontWeight = 'bold';
    cancelBtn.addEventListener('click', () => {
        document.body.removeChild(detailModal);
    });
    
    btnContainer.appendChild(confirmBtn);
    btnContainer.appendChild(cancelBtn);
    detailContent.appendChild(btnContainer);
    
    detailModal.appendChild(detailContent);
    document.body.appendChild(detailModal);
}

// 加载历史记录
function loadRecord(record, skipSavePrompt = false) {
    baseInput.value = record.baseValue;
    quantityInput.value = record.quantity;
    typeSelect.value = record.type;
    
    // 如果历史记录中有屏幕类型，则设置屏幕类型
    if (record.screenType && screenTypeSelect) {
        screenTypeSelect.value = record.screenType;
    }
    
    if(skipSavePrompt) {
        // 直接生成桩号不提示保存
        generatedData = [];
        resultBody.innerHTML = '';
        
        let startNumber = BigInt(record.baseValue);
        for (let i = 0; i < record.quantity; i++) {
            const currentNumber = startNumber + BigInt(i);
            const deviceId = currentNumber.toString();
            
            generatedData.push({
                DeviceID: deviceId,
                Label: "",
                Type: record.type
            });
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${deviceId}</td>
                <td></td>
                <td>${record.type}</td>
                <td>${record.screenType || ''}</td>
            `;
            resultBody.appendChild(row);
        }
        return;
    }
    
    // 正常触发生成桩号
    generateStakeNumbers();
}