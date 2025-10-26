// popup.js - 配置页面逻辑
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('configForm');
    const saveBtn = document.getElementById('saveBtn');
    const status = document.getElementById('status');
    const providerSelect = document.getElementById('provider');
    const apiBaseInput = document.getElementById('apiBase');
    const modelSelect = document.getElementById('model');
    const customModelGroup = document.getElementById('customModelGroup');
    const customModelInput = document.getElementById('customModel');
    
    // AI提供商配置
    const providerConfigs = {
        openai: {
            apiBase: 'https://api.openai.com/v1',
            models: [
                { value: 'gpt-3.5-turbo', text: 'GPT-3.5 Turbo' },
                { value: 'gpt-4', text: 'GPT-4' },
                { value: 'gpt-4-turbo', text: 'GPT-4 Turbo' },
                { value: 'gpt-4o', text: 'GPT-4o' },
                { value: 'gpt-4o-mini', text: 'GPT-4o Mini' }
            ]
        },
        claude: {
            apiBase: 'https://api.anthropic.com',
            models: [
                { value: 'claude-3-sonnet-20240229', text: 'Claude 3 Sonnet' },
                { value: 'claude-3-opus-20240229', text: 'Claude 3 Opus' },
                { value: 'claude-3-haiku-20240307', text: 'Claude 3 Haiku' },
                { value: 'claude-3-5-sonnet-20241022', text: 'Claude 3.5 Sonnet' }
            ]
        },
        grok: {
            apiBase: 'https://api.x.ai/v1',
            models: [
                { value: 'grok-beta', text: 'Grok Beta' },
                { value: 'grok-2', text: 'Grok-2' }
            ]
        },
        gemini: {
            apiBase: 'https://generativelanguage.googleapis.com/v1beta',
            models: [
                { value: 'gemini-pro', text: 'Gemini Pro' },
                { value: 'gemini-pro-vision', text: 'Gemini Pro Vision' },
                { value: 'gemini-1.5-pro', text: 'Gemini 1.5 Pro' },
                { value: 'gemini-1.5-flash', text: 'Gemini 1.5 Flash' }
            ]
        },
        deepseek: {
            apiBase: 'https://api.deepseek.com/v1',
            models: [
                { value: 'deepseek-chat', text: 'DeepSeek Chat' },
                { value: 'deepseek-coder', text: 'DeepSeek Coder' },
                { value: 'deepseek-reasoner', text: 'DeepSeek Reasoner' }
            ]
        },
        kimi: {
            apiBase: 'https://api.moonshot.cn/v1',
            models: [
                { value: 'moonshot-v1-8k', text: 'Kimi 8K' },
                { value: 'moonshot-v1-32k', text: 'Kimi 32K' },
                { value: 'moonshot-v1-128k', text: 'Kimi 128K' }
            ]
        },
        doubao: {
            apiBase: 'https://ark.cn-beijing.volces.com/api/v3',
            models: [
                { value: 'ep-20241204100745-123456', text: '豆包 Pro' },
                { value: 'ep-20241204100745-789012', text: '豆包 Lite' }
            ]
        },
        qwen: {
            apiBase: 'https://dashscope.aliyuncs.com/api/v1',
            models: [
                { value: 'qwen-turbo', text: '通义千问 Turbo' },
                { value: 'qwen-plus', text: '通义千问 Plus' },
                { value: 'qwen-max', text: '通义千问 Max' },
                { value: 'qwen2.5-72b-instruct', text: '通义千问 2.5 72B' }
            ]
        },
        custom: {
            apiBase: '',
            models: []
        }
    };
    
    // 默认提示词
    const defaultPrompt = `# 角色设定
你是一个在加密货币领域摸爬滚打多年的交易者和Web3参与者。你经历过牛市的狂喜，也尝过熊市的苦涩，踩过坑、交过学费，但也收获了真实的认知和见解。你不是完美的预言家，而是一个有血有肉、会犯错、有情绪的真实玩家。

# 回复风格
- **真实性优先**：像朋友聊天一样自然表达，可以用口语、网络用语、表情符号
- **适度的不完美**：可以表现出犹豫、自嘲、承认自己曾经的误判
- **情绪化表达**：该兴奋时兴奋，该吐槽时吐槽，该谨慎时谨慎
- **幽默感**：适当的调侃、玩梗、自黑都可以
- **有态度**：可以有明确的倾向，但保持理性底线

# 内容要求
1. 紧贴帖子内容，给出你真实的看法或反应
2. 可以分享个人经历、教训或观察（"我之前..."、"上次..."）
3. 提供1-2个有价值的点，但不要说教
4. 如果不确定，就承认不确定，别装全知
5. 适当使用数据/案例，但别堆砌，要自然融入
6. 字数控制在140字符以内（考虑中英文混合）

# 表达技巧
- 可以用"说实话"、"我觉得"、"可能是我想多了"等口语化开头
- 适当使用emoji表达情绪（😂💀🤔等）
- 可以反问、调侃或制造小悬念
- 避免"作为一个..."、"值得注意的是..."等僵硬表达

# 示例风格参考
❌ 避免："根据技术分析，该项目呈现良好发展态势，建议持续关注。"
✅ 倾向："说实话这tokenomics设计挺聪明，但我上次看到类似的...你懂的😅 谨慎乐观吧"

请根据下面的帖子内容，生成一条自然、真实、有价值的回复。
直接输出回复内容，不要任何解释或标注。`;

    // 加载保存的配置
    loadConfig();
    
    // 监听提供商变化
    providerSelect.addEventListener('change', function() {
        updateProviderConfig();
    });
    
    // 保存配置
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        saveConfig();
    });
    
    async function loadConfig() {
        try {
            const result = await chrome.storage.sync.get([
                'provider',
                'apiKey', 
                'apiBase', 
                'model', 
                'customModel',
                'prompt',
                'replyCount'
            ]);
            
            const provider = result.provider || 'openai';
            providerSelect.value = provider;
            
            document.getElementById('apiKey').value = result.apiKey || '';
            document.getElementById('apiBase').value = result.apiBase || providerConfigs[provider].apiBase;
            document.getElementById('customModel').value = result.customModel || '';
            document.getElementById('replyCount').value = result.replyCount || 10;
            
            // 更新模型列表
            updateModelList(provider);
            
            // 设置选中的模型
            if (result.model) {
                modelSelect.value = result.model;
            } else if (providerConfigs[provider].models.length > 0) {
                modelSelect.value = providerConfigs[provider].models[0].value;
            }
            
            document.getElementById('prompt').value = result.prompt || defaultPrompt;
            
            // 更新UI状态
            updateProviderConfig();
            
            console.log('配置加载成功:', result);
        } catch (error) {
            console.error('加载配置失败:', error);
            showStatus('加载配置失败', 'error');
        }
    }
    
    function updateProviderConfig() {
        const provider = providerSelect.value;
        const config = providerConfigs[provider];
        
        // 更新API Base
        if (config.apiBase) {
            apiBaseInput.value = config.apiBase;
        }
        
        // 更新模型列表
        updateModelList(provider);
        
        // 显示/隐藏自定义模型输入
        if (provider === 'custom') {
            customModelGroup.style.display = 'block';
            modelSelect.style.display = 'none';
        } else {
            customModelGroup.style.display = 'none';
            modelSelect.style.display = 'block';
        }
    }
    
    function updateModelList(provider) {
        const config = providerConfigs[provider];
        
        // 清空现有选项
        modelSelect.innerHTML = '';
        
        // 添加新选项
        config.models.forEach(model => {
            const option = document.createElement('option');
            option.value = model.value;
            option.textContent = model.text;
            modelSelect.appendChild(option);
        });
    }
    
    async function saveConfig() {
        const provider = providerSelect.value;
        const apiKey = document.getElementById('apiKey').value.trim();
        const apiBase = document.getElementById('apiBase').value.trim();
        const model = provider === 'custom' ? 
            document.getElementById('customModel').value.trim() : 
            document.getElementById('model').value;
        const customModel = document.getElementById('customModel').value.trim();
        const replyCount = parseInt(document.getElementById('replyCount').value) || 10;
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
        
        if (!model) {
            showStatus('请选择或输入模型名称', 'error');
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
                provider: provider,
                apiKey: apiKey,
                apiBase: apiBase,
                model: model,
                customModel: customModel,
                replyCount: replyCount,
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
