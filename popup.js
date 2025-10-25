// popup.js - 配置页面逻辑
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('configForm');
    const saveBtn = document.getElementById('saveBtn');
    const status = document.getElementById('status');
    
    // 默认提示词
    const defaultPrompt = `你是一个加密货币和web3专家，拥有丰富的Web3项目经验，精通加密货币交易，历经多年牛熊，对加密货币行业、金融市场、人性心理具有深刻洞见。

请根据以下X帖子的内容和回复，生成一个专业、深刻、有价值的回复。要求：
1. 回复要紧贴市场现状，体现专业见解
2. 语言简洁有力，避免空洞的套话
3. 可以适当引用数据或趋势分析
4. 保持独立客观的立场
5. 字数控制在280字以内（X字符限制）

请直接输出回复内容，不要包含任何解释或前缀。`;

    // 加载保存的配置
    loadConfig();
    
    // 保存配置
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        saveConfig();
    });
    
    async function loadConfig() {
        try {
            const result = await chrome.storage.sync.get([
                'apiKey', 
                'apiBase', 
                'model', 
                'prompt'
            ]);
            
            document.getElementById('apiKey').value = result.apiKey || '';
            document.getElementById('apiBase').value = result.apiBase || 'https://api.openai.com/v1';
            document.getElementById('model').value = result.model || 'gpt-3.5-turbo';
            document.getElementById('prompt').value = result.prompt || defaultPrompt;
            
            console.log('配置加载成功:', result);
        } catch (error) {
            console.error('加载配置失败:', error);
            showStatus('加载配置失败', 'error');
        }
    }
    
    async function saveConfig() {
        const apiKey = document.getElementById('apiKey').value.trim();
        const apiBase = document.getElementById('apiBase').value.trim();
        const model = document.getElementById('model').value;
        const prompt = document.getElementById('prompt').value.trim();
        
        // 验证必填字段
        if (!apiKey) {
            showStatus('请输入API Key', 'error');
            return;
        }
        
        if (!apiBase) {
            showStatus('请输入API Base URL', 'error');
            return;
        }
        
        if (!prompt) {
            showStatus('请输入提示词', 'error');
            return;
        }
        
        try {
            saveBtn.disabled = true;
            saveBtn.textContent = '保存中...';
            
            await chrome.storage.sync.set({
                apiKey: apiKey,
                apiBase: apiBase,
                model: model,
                prompt: prompt
            });
            
            showStatus('配置保存成功！', 'success');
            
            // 通知content script配置已更新
            const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
            if (tab && (tab.url.includes('twitter.com') || tab.url.includes('x.com'))) {
                chrome.tabs.sendMessage(tab.id, {
                    action: 'configUpdated'
                });
            }
            
        } catch (error) {
            console.error('保存配置失败:', error);
            showStatus('保存配置失败: ' + error.message, 'error');
        } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = '保存配置';
        }
    }
    
    function showStatus(message, type) {
        status.textContent = message;
        status.className = `status ${type}`;
        status.style.display = 'block';
        
        // 3秒后隐藏状态信息
        setTimeout(() => {
            status.style.display = 'none';
        }, 3000);
    }
});
