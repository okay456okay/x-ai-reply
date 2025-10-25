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
                'triggerMode',
                'replyCount'
            ]);
            
            const provider = result.provider || 'openai';
            providerSelect.value = provider;
            
            document.getElementById('apiKey').value = result.apiKey || '';
            document.getElementById('apiBase').value = result.apiBase || providerConfigs[provider].apiBase;
            document.getElementById('customModel').value = result.customModel || '';
            document.getElementById('triggerMode').value = result.triggerMode || 'manual';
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
        const triggerMode = document.getElementById('triggerMode').value;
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
                triggerMode: triggerMode,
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
