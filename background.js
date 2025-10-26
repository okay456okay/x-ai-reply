// background.js - 后台服务脚本
class AIAPIService {
    constructor() {
        this.init();
    }
    
    init() {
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
        
        try {
            // 构建提示词
            const prompt = this.buildPrompt(postData, config.prompt);
            
            // 调用AI API
            const reply = await this.callAIAPI(prompt, config);
            
            return reply;
            
        } catch (error) {
            console.error('❌ 生成回复失败:', error);
            throw error;
        }
    }
    
    buildPrompt(postData, customPrompt) {
        let prompt = customPrompt || `# 角色设定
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
        
        
        // 根据不同的API提供商构建请求
        const requestData = await this.buildRequestData(prompt, model, apiBase, apiKey);
        
        
        const startTime = Date.now();
        
        try {
            const response = await fetch(requestData.url, {
                method: 'POST',
                headers: requestData.headers,
                body: JSON.stringify(requestData.body)
            });
            
            const endTime = Date.now();
            const duration = endTime - startTime;
            
            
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
            
            const reply = this.extractReply(result, apiBase);
            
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
