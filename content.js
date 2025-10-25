// content.js - 页面内容脚本
class XAIReplyGenerator {
    constructor() {
        this.isGenerating = false;
        this.config = null;
        this.init();
    }
    
    async init() {
        console.log('X AI Reply Generator 初始化');
        
        // 加载配置
        await this.loadConfig();
        
        // 检查是否在帖子页面
        if (this.isPostPage()) {
            this.createFloatingButton();
        }
        
        // 监听配置更新
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            if (message.action === 'configUpdated') {
                this.loadConfig();
            }
        });
        
        // 监听页面变化（SPA路由）
        this.observePageChanges();
    }
    
    async loadConfig() {
        try {
            const result = await chrome.storage.sync.get([
                'apiKey', 
                'apiBase', 
                'model', 
                'prompt'
            ]);
            
            this.config = result;
            console.log('配置加载完成:', this.config);
        } catch (error) {
            console.error('加载配置失败:', error);
        }
    }
    
    isPostPage() {
        const url = window.location.href;
        return url.includes('/status/') || url.includes('/i/status/');
    }
    
    createFloatingButton() {
        // 移除已存在的按钮
        const existingBtn = document.getElementById('x-ai-reply-btn');
        if (existingBtn) {
            existingBtn.remove();
        }
        
        // 创建浮动按钮
        const button = document.createElement('div');
        button.id = 'x-ai-reply-btn';
        button.innerHTML = `
            <div class="ai-btn-icon">🤖</div>
            <div class="ai-btn-text">AI回复</div>
        `;
        
        // 添加点击事件
        button.addEventListener('click', () => {
            this.generateReply();
        });
        
        // 添加到页面
        document.body.appendChild(button);
        
        console.log('浮动按钮已创建');
    }
    
    observePageChanges() {
        // 监听URL变化（SPA路由）
        let lastUrl = location.href;
        new MutationObserver(() => {
            const url = location.href;
            if (url !== lastUrl) {
                lastUrl = url;
                console.log('页面URL变化:', url);
                
                // 延迟检查，等待页面加载完成
                setTimeout(() => {
                    if (this.isPostPage()) {
                        this.createFloatingButton();
                    } else {
                        const existingBtn = document.getElementById('x-ai-reply-btn');
                        if (existingBtn) {
                            existingBtn.remove();
                        }
                    }
                }, 1000);
            }
        }).observe(document, { subtree: true, childList: true });
    }
    
    async generateReply() {
        if (this.isGenerating) {
            console.log('正在生成中，请等待...');
            return;
        }
        
        if (!this.config || !this.config.apiKey) {
            alert('请先在插件设置中配置API Key');
            return;
        }
        
        this.isGenerating = true;
        this.updateButtonState(true);
        
        try {
            console.log('开始生成AI回复...');
            
            // 获取帖子内容
            const postData = await this.extractPostContent();
            console.log('帖子数据:', postData);
            
            if (!postData.content) {
                throw new Error('无法获取帖子内容');
            }
            
            // 发送到background script处理
            const response = await chrome.runtime.sendMessage({
                action: 'generateReply',
                postData: postData,
                config: this.config
            });
            
            if (response.success) {
                this.showGeneratedReply(response.reply);
            } else {
                throw new Error(response.error || '生成回复失败');
            }
            
        } catch (error) {
            console.error('生成回复失败:', error);
            alert('生成回复失败: ' + error.message);
        } finally {
            this.isGenerating = false;
            this.updateButtonState(false);
        }
    }
    
    async extractPostContent() {
        console.log('开始提取帖子内容...');
        
        // 等待页面加载完成
        await this.waitForElement('[data-testid="tweet"]');
        
        const postData = {
            content: '',
            author: '',
            replies: []
        };
        
        try {
            // 获取主帖子内容
            const mainTweet = document.querySelector('[data-testid="tweet"]');
            if (mainTweet) {
                // 获取帖子文本内容
                const textElement = mainTweet.querySelector('[data-testid="tweetText"]');
                if (textElement) {
                    postData.content = textElement.innerText.trim();
                }
                
                // 获取作者信息
                const authorElement = mainTweet.querySelector('[data-testid="User-Name"]');
                if (authorElement) {
                    postData.author = authorElement.innerText.trim();
                }
            }
            
            // 获取回复内容
            const replies = await this.extractReplies();
            postData.replies = replies;
            
            console.log(`提取完成: 主帖内容 ${postData.content.length} 字符, ${replies.length} 条回复`);
            
        } catch (error) {
            console.error('提取帖子内容失败:', error);
        }
        
        return postData;
    }
    
    async extractReplies() {
        const replies = [];
        
        try {
            // 等待回复加载
            await this.waitForElement('[data-testid="tweet"]', 3000);
            
            // 获取所有回复元素
            const replyElements = document.querySelectorAll('[data-testid="tweet"]');
            
            // 跳过第一个（主帖子）
            for (let i = 1; i < Math.min(replyElements.length, 20); i++) {
                const replyElement = replyElements[i];
                
                const textElement = replyElement.querySelector('[data-testid="tweetText"]');
                const authorElement = replyElement.querySelector('[data-testid="User-Name"]');
                
                if (textElement && authorElement) {
                    replies.push({
                        author: authorElement.innerText.trim(),
                        content: textElement.innerText.trim()
                    });
                }
            }
            
        } catch (error) {
            console.error('提取回复失败:', error);
        }
        
        return replies;
    }
    
    waitForElement(selector, timeout = 5000) {
        return new Promise((resolve, reject) => {
            const element = document.querySelector(selector);
            if (element) {
                resolve(element);
                return;
            }
            
            const observer = new MutationObserver((mutations, obs) => {
                const element = document.querySelector(selector);
                if (element) {
                    obs.disconnect();
                    resolve(element);
                }
            });
            
            observer.observe(document.body, {
                childList: true,
                subtree: true
            });
            
            setTimeout(() => {
                observer.disconnect();
                reject(new Error(`等待元素超时: ${selector}`));
            }, timeout);
        });
    }
    
    updateButtonState(isGenerating) {
        const button = document.getElementById('x-ai-reply-btn');
        if (button) {
            if (isGenerating) {
                button.classList.add('generating');
                button.querySelector('.ai-btn-text').textContent = '生成中...';
            } else {
                button.classList.remove('generating');
                button.querySelector('.ai-btn-text').textContent = 'AI回复';
            }
        }
    }
    
    showGeneratedReply(reply) {
        // 创建模态框显示生成的回复
        const modal = document.createElement('div');
        modal.id = 'x-ai-reply-modal';
        modal.innerHTML = `
            <div class="ai-modal-overlay">
                <div class="ai-modal-content">
                    <div class="ai-modal-header">
                        <h3>AI生成的回复</h3>
                        <button class="ai-modal-close">&times;</button>
                    </div>
                    <div class="ai-modal-body">
                        <textarea readonly>${reply}</textarea>
                    </div>
                    <div class="ai-modal-footer">
                        <button class="ai-btn-copy">复制回复</button>
                        <button class="ai-btn-close">关闭</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // 添加事件监听
        modal.querySelector('.ai-modal-close').addEventListener('click', () => {
            modal.remove();
        });
        
        modal.querySelector('.ai-btn-close').addEventListener('click', () => {
            modal.remove();
        });
        
        modal.querySelector('.ai-btn-copy').addEventListener('click', () => {
            navigator.clipboard.writeText(reply).then(() => {
                alert('回复已复制到剪贴板');
            });
        });
        
        // 点击遮罩层关闭
        modal.querySelector('.ai-modal-overlay').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                modal.remove();
            }
        });
    }
}

// 初始化
const xAIReplyGenerator = new XAIReplyGenerator();
