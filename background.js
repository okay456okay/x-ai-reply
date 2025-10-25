// background.js - 后台服务脚本
class AIAPIService {
    constructor() {
        this.init();
    }
    
    init() {
        console.log('AI API Service 初始化');
        
        // 监听来自content script的消息
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            this.handleMessage(message, sender, sendResponse);
            return true; // 保持消息通道开放
        });
    }
    
    async handleMessage(message, sender, sendResponse) {
        try {
            switch (message.action) {
                case 'generateReply':
                    const reply = await this.generateReply(message.postData, message.config);
                    sendResponse({ success: true, reply: reply });
                    break;
                    
                default:
                    sendResponse({ success: false, error: '未知操作' });
            }
        } catch (error) {
            console.error('处理消息失败:', error);
            sendResponse({ success: false, error: error.message });
        }
    }
    
    async generateReply(postData, config) {
        console.log('🤖 开始生成AI回复...');
        console.log('📊 配置信息:', {
            provider: config.provider || 'unknown',
            model: config.model,
            apiBase: config.apiBase,
            promptLength: config.prompt?.length || 0
        });
        
        try {
            // 构建提示词
            const prompt = this.buildPrompt(postData, config.prompt);
            console.log('📝 构建的提示词长度:', prompt.length);
            console.log('📝 提示词预览:', prompt.substring(0, 200) + '...');
            
            // 调用AI API
            console.log('🚀 开始调用AI API...');
            const reply = await this.callAIAPI(prompt, config);
            console.log('✅ AI回复生成成功，长度:', reply.length);
            console.log('📝 回复预览:', reply.substring(0, 100) + '...');
            
            return reply;
            
        } catch (error) {
            console.error('❌ 生成回复失败:', error);
            throw error;
        }
    }
    
    buildPrompt(postData, customPrompt) {
        let prompt = customPrompt || `你是一个加密货币和web3专家，拥有丰富的Web3项目经验，精通加密货币交易，历经多年牛熊，对加密货币行业、金融市场、人性心理具有深刻洞见。

请根据以下X帖子的内容和回复，生成一个专业、深刻、有价值的回复。要求：
1. 回复要紧贴市场现状，体现专业见解
2. 语言简洁有力，避免空洞的套话
3. 可以适当引用数据或趋势分析
4. 保持独立客观的立场
5. 字数控制在280字以内（X字符限制）

请直接输出回复内容，不要包含任何解释或前缀。`;

        prompt += '\n\n=== 帖子内容 ===\n';
        prompt += `作者: ${postData.author}\n`;
        prompt += `内容: ${postData.content}\n`;
        
        if (postData.replies && postData.replies.length > 0) {
            prompt += '\n=== 回复内容 ===\n';
            postData.replies.forEach((reply, index) => {
                prompt += `${index + 1}. ${reply.author}: ${reply.content}\n`;
            });
        }
        
        prompt += '\n=== 请生成回复 ===\n';
        
        return prompt;
    }
    
    async callAIAPI(prompt, config) {
        const { apiKey, apiBase, model } = config;
        
        console.log('🔧 检测API提供商...');
        console.log('🔗 API Base:', apiBase);
        console.log('🤖 模型:', model);
        
        // 根据不同的API提供商构建请求
        const requestData = await this.buildRequestData(prompt, model, apiBase, apiKey);
        
        console.log('📤 发送API请求:', {
            url: requestData.url,
            method: 'POST',
            headers: Object.keys(requestData.headers),
            bodySize: JSON.stringify(requestData.body).length
        });
        
        const startTime = Date.now();
        
        try {
            const response = await fetch(requestData.url, {
                method: 'POST',
                headers: requestData.headers,
                body: JSON.stringify(requestData.body)
            });
            
            const endTime = Date.now();
            const duration = endTime - startTime;
            
            console.log(`⏱️ API请求耗时: ${duration}ms`);
            console.log('📥 响应状态:', response.status, response.statusText);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ API请求失败:', {
                    status: response.status,
                    statusText: response.statusText,
                    error: errorText
                });
                throw new Error(`API请求失败: ${response.status} ${errorText}`);
            }
            
            const result = await response.json();
            console.log('📥 API响应结构:', Object.keys(result));
            
            const reply = this.extractReply(result, apiBase);
            console.log('✅ 成功提取回复，长度:', reply.length);
            
            return reply;
            
        } catch (error) {
            console.error('❌ API调用失败:', error);
            throw error;
        }
    }
    
    buildRequestData(prompt, model, apiBase, apiKey) {
        // 检测API提供商类型
        if (apiBase.includes('openai.com') || apiBase.includes('api.openai.com')) {
            return this.buildOpenAIRequest(prompt, model, apiBase, apiKey);
        } else if (apiBase.includes('anthropic.com') || apiBase.includes('api.anthropic.com')) {
            return this.buildClaudeRequest(prompt, model, apiBase, apiKey);
        } else if (apiBase.includes('x.ai') || apiBase.includes('api.x.ai')) {
            return this.buildGrokRequest(prompt, model, apiBase, apiKey);
        } else if (apiBase.includes('generativelanguage.googleapis.com')) {
            return this.buildGeminiRequest(prompt, model, apiBase, apiKey);
        } else if (apiBase.includes('deepseek.com') || apiBase.includes('api.deepseek.com')) {
            return this.buildDeepSeekRequest(prompt, model, apiBase, apiKey);
        } else if (apiBase.includes('moonshot.cn') || apiBase.includes('api.moonshot.cn')) {
            return this.buildKimiRequest(prompt, model, apiBase, apiKey);
        } else if (apiBase.includes('volces.com') || apiBase.includes('ark.cn-beijing.volces.com')) {
            return this.buildDoubaoRequest(prompt, model, apiBase, apiKey);
        } else if (apiBase.includes('dashscope.aliyuncs.com')) {
            return this.buildQwenRequest(prompt, model, apiBase, apiKey);
        } else {
            // 默认使用OpenAI格式
            return this.buildOpenAIRequest(prompt, model, apiBase, apiKey);
        }
    }
    
    buildOpenAIRequest(prompt, model, apiBase, apiKey) {
        const url = `${apiBase}/chat/completions`;
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        };
        
        const body = {
            model: model,
            messages: [
                {
                    role: 'user',
                    content: prompt
                }
            ],
            max_tokens: 500,
            temperature: 0.7,
            top_p: 1,
            frequency_penalty: 0,
            presence_penalty: 0
        };
        
        return { url, headers, body };
    }
    
    buildClaudeRequest(prompt, model, apiBase, apiKey) {
        const url = `${apiBase}/v1/messages`;
        const headers = {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01'
        };
        
        const body = {
            model: model,
            max_tokens: 500,
            messages: [
                {
                    role: 'user',
                    content: prompt
                }
            ]
        };
        
        return { url, headers, body };
    }
    
    buildGrokRequest(prompt, model, apiBase, apiKey) {
        const url = `${apiBase}/chat/completions`;
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        };
        
        const body = {
            model: model,
            messages: [
                {
                    role: 'user',
                    content: prompt
                }
            ],
            max_tokens: 500,
            temperature: 0.7,
            top_p: 1,
            frequency_penalty: 0,
            presence_penalty: 0
        };
        
        return { url, headers, body };
    }
    
    buildGeminiRequest(prompt, model, apiBase, apiKey) {
        const url = `${apiBase}/models/${model}:generateContent?key=${apiKey}`;
        const headers = {
            'Content-Type': 'application/json'
        };
        
        const body = {
            contents: [
                {
                    parts: [
                        {
                            text: prompt
                        }
                    ]
                }
            ],
            generationConfig: {
                maxOutputTokens: 500,
                temperature: 0.7,
                topP: 1,
                topK: 1
            }
        };
        
        return { url, headers, body };
    }
    
    buildDeepSeekRequest(prompt, model, apiBase, apiKey) {
        const url = `${apiBase}/chat/completions`;
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        };
        
        const body = {
            model: model,
            messages: [
                {
                    role: 'user',
                    content: prompt
                }
            ],
            max_tokens: 500,
            temperature: 0.7,
            top_p: 1,
            frequency_penalty: 0,
            presence_penalty: 0
        };
        
        return { url, headers, body };
    }
    
    buildKimiRequest(prompt, model, apiBase, apiKey) {
        const url = `${apiBase}/chat/completions`;
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        };
        
        const body = {
            model: model,
            messages: [
                {
                    role: 'user',
                    content: prompt
                }
            ],
            max_tokens: 500,
            temperature: 0.7,
            top_p: 1,
            frequency_penalty: 0,
            presence_penalty: 0
        };
        
        return { url, headers, body };
    }
    
    buildDoubaoRequest(prompt, model, apiBase, apiKey) {
        const url = `${apiBase}/chat/completions`;
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        };
        
        const body = {
            model: model,
            messages: [
                {
                    role: 'user',
                    content: prompt
                }
            ],
            max_tokens: 500,
            temperature: 0.7,
            top_p: 1,
            frequency_penalty: 0,
            presence_penalty: 0
        };
        
        return { url, headers, body };
    }
    
    buildQwenRequest(prompt, model, apiBase, apiKey) {
        const url = `${apiBase}/services/aigc/text-generation/generation`;
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        };
        
        const body = {
            model: model,
            input: {
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ]
            },
            parameters: {
                max_tokens: 500,
                temperature: 0.7
            }
        };
        
        return { url, headers, body };
    }
    
    async extractReply(result, apiBase) {
        try {
            if (apiBase.includes('openai.com') || apiBase.includes('api.openai.com')) {
                return result.choices[0].message.content.trim();
            } else if (apiBase.includes('anthropic.com') || apiBase.includes('api.anthropic.com')) {
                return result.content[0].text.trim();
            } else if (apiBase.includes('x.ai') || apiBase.includes('api.x.ai')) {
                return result.choices[0].message.content.trim();
            } else if (apiBase.includes('generativelanguage.googleapis.com')) {
                return result.candidates[0].content.parts[0].text.trim();
            } else if (apiBase.includes('deepseek.com') || apiBase.includes('api.deepseek.com')) {
                return result.choices[0].message.content.trim();
            } else if (apiBase.includes('moonshot.cn') || apiBase.includes('api.moonshot.cn')) {
                return result.choices[0].message.content.trim();
            } else if (apiBase.includes('volces.com') || apiBase.includes('ark.cn-beijing.volces.com')) {
                return result.choices[0].message.content.trim();
            } else if (apiBase.includes('dashscope.aliyuncs.com')) {
                return result.output.text.trim();
            } else {
                // 尝试通用解析
                if (result.choices && result.choices[0] && result.choices[0].message) {
                    return result.choices[0].message.content.trim();
                } else if (result.content && result.content[0] && result.content[0].text) {
                    return result.content[0].text.trim();
                } else if (result.output && result.output.text) {
                    return result.output.text.trim();
                } else if (result.candidates && result.candidates[0] && result.candidates[0].content) {
                    return result.candidates[0].content.parts[0].text.trim();
                } else {
                    throw new Error('无法解析API响应格式');
                }
            }
        } catch (error) {
            console.error('解析API响应失败:', error, result);
            throw new Error('解析AI回复失败: ' + error.message);
        }
    }
}

// 初始化服务
const aiAPIService = new AIAPIService();
