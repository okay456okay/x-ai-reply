// content.js - 页面内容脚本
class XAIReplyGenerator {
    constructor() {
        this.isGenerating = false;
        this.config = null;
        this.triggerMode = 'manual'; // 'manual' 或 'auto'
        this.replyCount = 10; // 默认回复数量
        this.init();
    }
    
    async init() {
        console.log('X AI Reply Generator 初始化');
        
        // 加载配置
        await this.loadConfig();
        
        // 检查是否在帖子页面
        if (this.isPostPage()) {
            this.createFloatingButton();
            this.setupAutoTrigger();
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
                'prompt',
                'triggerMode',
                'replyCount'
            ]);
            
            this.config = result;
            this.triggerMode = result.triggerMode || 'manual';
            this.replyCount = result.replyCount || 10;
            console.log('配置加载完成:', this.config);
            console.log('触发模式:', this.triggerMode, '回复数量:', this.replyCount);
        } catch (error) {
            console.error('加载配置失败:', error);
        }
    }
    
    isPostPage() {
        const url = window.location.href;
        return url.includes('/status/') || url.includes('/i/status/') || url.includes('/compose/post');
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
            <div class="ai-mode-indicator">${this.triggerMode === 'auto' ? 'AUTO' : 'MANUAL'}</div>
        `;
        
        // 添加点击事件（仅在手动模式下）
        if (this.triggerMode === 'manual') {
            button.addEventListener('click', () => {
                this.generateReply();
            });
        }
        
        // 添加拖拽功能
        this.makeDraggable(button);
        
        // 添加到页面
        document.body.appendChild(button);
        
        console.log(`浮动按钮已创建，模式: ${this.triggerMode}`);
    }
    
    makeDraggable(element) {
        let isDragging = false;
        let startX, startY, startLeft, startTop;
        
        // 鼠标按下事件
        element.addEventListener('mousedown', (e) => {
            // 只在点击按钮图标区域时开始拖拽
            if (e.target.classList.contains('ai-btn-icon') || e.target.classList.contains('ai-btn-text') || e.target.classList.contains('ai-mode-indicator')) {
                isDragging = true;
                startX = e.clientX;
                startY = e.clientY;
                startLeft = parseInt(window.getComputedStyle(element).left, 10);
                startTop = parseInt(window.getComputedStyle(element).top, 10);
                
                element.style.cursor = 'grabbing';
                element.style.userSelect = 'none';
                
                e.preventDefault();
            }
        });
        
        // 鼠标移动事件
        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            
            const deltaX = e.clientX - startX;
            const deltaY = e.clientY - startY;
            
            let newLeft = startLeft + deltaX;
            let newTop = startTop + deltaY;
            
            // 限制在视窗范围内
            const buttonRect = element.getBoundingClientRect();
            const maxLeft = window.innerWidth - buttonRect.width;
            const maxTop = window.innerHeight - buttonRect.height;
            
            newLeft = Math.max(0, Math.min(newLeft, maxLeft));
            newTop = Math.max(0, Math.min(newTop, maxTop));
            
            element.style.left = newLeft + 'px';
            element.style.top = newTop + 'px';
            element.style.right = 'auto';
            element.style.bottom = 'auto';
        });
        
        // 鼠标释放事件
        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                element.style.cursor = 'pointer';
                element.style.userSelect = 'auto';
                
                // 保存位置到localStorage
                const rect = element.getBoundingClientRect();
                localStorage.setItem('x-ai-btn-position', JSON.stringify({
                    left: rect.left,
                    top: rect.top
                }));
            }
        });
        
        // 加载保存的位置
        this.loadButtonPosition(element);
    }
    
    loadButtonPosition(element) {
        try {
            const savedPosition = localStorage.getItem('x-ai-btn-position');
            if (savedPosition) {
                const position = JSON.parse(savedPosition);
                element.style.left = position.left + 'px';
                element.style.top = position.top + 'px';
                element.style.right = 'auto';
                element.style.bottom = 'auto';
                console.log('加载保存的按钮位置:', position);
            }
        } catch (error) {
            console.error('加载按钮位置失败:', error);
        }
    }
    
    setupAutoTrigger() {
        if (this.triggerMode !== 'auto') {
            return;
        }
        
        console.log('设置自动触发模式');
        
        // 监听回复按钮点击
        document.addEventListener('click', (e) => {
            // 检查是否点击了回复按钮
            const replyButton = e.target.closest('[data-testid="reply"]');
            if (replyButton) {
                console.log('🔍 检测到回复按钮点击');
                setTimeout(() => {
                    this.checkAndTriggerAutoReply();
                }, 1000); // 等待回复框出现
            }
        });
        
        // 监听文本框焦点事件
        document.addEventListener('focusin', (e) => {
            console.log('🔍 焦点事件:', e.target);
            if (this.isReplyTextBox(e.target)) {
                console.log('🔍 检测到回复文本框获得焦点');
                setTimeout(() => {
                    this.checkAndTriggerAutoReply();
                }, 500);
            }
        });
        
        // 监听compose页面的文本框点击
        document.addEventListener('click', (e) => {
            if (this.isReplyTextBox(e.target)) {
                console.log('🔍 检测到回复文本框点击');
                setTimeout(() => {
                    this.checkAndTriggerAutoReply();
                }, 500);
            }
        });
    }
    
    isReplyTextBox(element) {
        const textBoxSelectors = [
            '[data-testid="tweetTextarea_0"]',
            '[data-testid="tweetTextarea_1"]',
            '[data-testid="tweetTextarea_2"]',
            '[aria-label*="Tweet text"]',
            '[aria-label*="Post text"]',
            '[placeholder*="Tweet"]',
            '[placeholder*="Post"]',
            '.public-DraftEditor-content',
            '[contenteditable="true"]',
            'div[role="textbox"]'
        ];
        
        // 检查元素本身
        if (textBoxSelectors.some(selector => element.matches(selector))) {
            return true;
        }
        
        // 检查父元素
        let parent = element.parentElement;
        while (parent && parent !== document.body) {
            if (textBoxSelectors.some(selector => parent.matches(selector))) {
                return true;
            }
            parent = parent.parentElement;
        }
        
        return false;
    }
    
    async checkAndTriggerAutoReply() {
        if (this.isGenerating) {
            console.log('正在生成中，跳过自动触发');
            return;
        }
        
        // 检查是否已经有内容
        const textBox = this.findReplyTextBox();
        if (textBox && this.hasTextContent(textBox)) {
            console.log('文本框已有内容，跳过自动触发');
            return;
        }
        
        console.log('触发自动生成回复');
        await this.generateReply();
    }
    
    findReplyTextBox() {
        const textBoxSelectors = [
            '[data-testid="tweetTextarea_0"]',
            '[data-testid="tweetTextarea_1"]',
            '[data-testid="tweetTextarea_2"]',
            '[aria-label*="Tweet text"]',
            '[aria-label*="Post text"]',
            '[placeholder*="Tweet"]',
            '[placeholder*="Post"]',
            '.public-DraftEditor-content',
            '[contenteditable="true"]',
            'div[role="textbox"]'
        ];
        
        for (const selector of textBoxSelectors) {
            const element = document.querySelector(selector);
            if (element) {
                console.log(`找到回复文本框: ${selector}`);
                return element;
            }
        }
        
        // 如果没找到，尝试查找Draft.js编辑器的内容区域
        const draftContent = document.querySelector('[data-contents="true"]');
        if (draftContent) {
            console.log('找到Draft.js内容区域');
            return draftContent;
        }
        
        console.log('未找到回复文本框');
        return null;
    }
    
    hasTextContent(element) {
        if (element.tagName === 'TEXTAREA') {
            return element.value.trim().length > 0;
        } else if (element.contentEditable === 'true' || element.getAttribute('contenteditable') === 'true') {
            // 检查Draft.js编辑器的内容
            const textContent = element.textContent.trim();
            const innerHTML = element.innerHTML.trim();
            
            // 如果只有<br>标签或空内容，认为没有内容
            if (textContent === '' || textContent === '\n' || innerHTML === '<br>' || innerHTML === '<br data-text="true">') {
                return false;
            }
            
            return textContent.length > 0;
        } else if (element.hasAttribute('data-contents')) {
            // Draft.js内容区域
            const textContent = element.textContent.trim();
            return textContent.length > 0 && textContent !== '\n';
        }
        return false;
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
                        this.setupAutoTrigger();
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
        console.log('🔍 开始提取帖子内容...');
        this.showDebugInfo('开始提取帖子内容...');
        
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
                console.log('✅ 找到主帖子元素');
                this.showDebugInfo('✅ 找到主帖子元素');
                
                // 获取帖子文本内容
                const textElement = mainTweet.querySelector('[data-testid="tweetText"]');
                if (textElement) {
                    postData.content = textElement.innerText.trim();
                    console.log(`📝 主帖内容: ${postData.content.substring(0, 100)}${postData.content.length > 100 ? '...' : ''}`);
                    this.showDebugInfo(`📝 主帖内容: ${postData.content.substring(0, 50)}${postData.content.length > 50 ? '...' : ''}`);
                } else {
                    console.log('⚠️ 未找到主帖文本内容');
                    this.showDebugInfo('⚠️ 未找到主帖文本内容');
                }
                
                // 获取作者信息
                const authorElement = mainTweet.querySelector('[data-testid="User-Name"]');
                if (authorElement) {
                    postData.author = authorElement.innerText.trim();
                    console.log(`👤 作者: ${postData.author}`);
                    this.showDebugInfo(`👤 作者: ${postData.author}`);
                } else {
                    console.log('⚠️ 未找到作者信息');
                    this.showDebugInfo('⚠️ 未找到作者信息');
                }
            } else {
                console.log('❌ 未找到主帖子元素');
                this.showDebugInfo('❌ 未找到主帖子元素');
            }
            
            // 获取回复内容
            console.log('🔍 开始提取回复内容...');
            this.showDebugInfo('🔍 开始提取回复内容...');
            const replies = await this.extractReplies();
            postData.replies = replies;
            
            console.log(`✅ 提取完成: 主帖内容 ${postData.content.length} 字符, ${replies.length} 条回复`);
            this.showDebugInfo(`✅ 提取完成: 主帖内容 ${postData.content.length} 字符, ${replies.length} 条回复`);
            
            // 显示提取的详细内容
            this.showExtractedContent(postData);
            
        } catch (error) {
            console.error('❌ 提取帖子内容失败:', error);
            this.showDebugInfo(`❌ 提取帖子内容失败: ${error.message}`);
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
            console.log(`🔍 找到 ${replyElements.length} 个推文元素`);
            this.showDebugInfo(`🔍 找到 ${replyElements.length} 个推文元素`);
            
            // 跳过第一个（主帖子）
            for (let i = 1; i < Math.min(replyElements.length, this.replyCount + 1); i++) {
                const replyElement = replyElements[i];
                
                const textElement = replyElement.querySelector('[data-testid="tweetText"]');
                const authorElement = replyElement.querySelector('[data-testid="User-Name"]');
                
                if (textElement && authorElement) {
                    const reply = {
                        author: authorElement.innerText.trim(),
                        content: textElement.innerText.trim()
                    };
                    replies.push(reply);
                    console.log(`📝 回复 ${i}: ${reply.author} - ${reply.content.substring(0, 50)}${reply.content.length > 50 ? '...' : ''}`);
                }
            }
            
            console.log(`✅ 成功提取 ${replies.length} 条回复`);
            this.showDebugInfo(`✅ 成功提取 ${replies.length} 条回复`);
            
        } catch (error) {
            console.error('❌ 提取回复失败:', error);
            this.showDebugInfo(`❌ 提取回复失败: ${error.message}`);
        }
        
        return replies;
    }
    
    showDebugInfo(message) {
        // 更新浮动按钮的调试信息
        const button = document.getElementById('x-ai-reply-btn');
        if (button) {
            const debugText = button.querySelector('.ai-debug-text');
            if (!debugText) {
                const debugDiv = document.createElement('div');
                debugDiv.className = 'ai-debug-text';
                debugDiv.style.cssText = `
                    position: absolute;
                    top: -30px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: rgba(0,0,0,0.8);
                    color: white;
                    padding: 5px 10px;
                    border-radius: 4px;
                    font-size: 10px;
                    white-space: nowrap;
                    z-index: 10001;
                    max-width: 200px;
                    word-wrap: break-word;
                `;
                button.appendChild(debugDiv);
            }
            
            const debugElement = button.querySelector('.ai-debug-text');
            if (debugElement) {
                debugElement.textContent = message;
                debugElement.style.display = 'block';
                
                // 3秒后隐藏
                setTimeout(() => {
                    debugElement.style.display = 'none';
                }, 3000);
            }
        }
    }
    
    showExtractedContent(postData) {
        // 创建调试面板显示提取的内容
        const debugPanel = document.createElement('div');
        debugPanel.id = 'x-ai-debug-panel';
        debugPanel.innerHTML = `
            <div class="ai-debug-overlay">
                <div class="ai-debug-content">
                    <div class="ai-debug-header">
                        <h3>🔍 内容提取调试</h3>
                        <button class="ai-debug-close">&times;</button>
                    </div>
                    <div class="ai-debug-body">
                        <div class="debug-section">
                            <h4>📝 主帖内容</h4>
                            <div class="debug-content">${postData.content || '未找到内容'}</div>
                        </div>
                        <div class="debug-section">
                            <h4>👤 作者</h4>
                            <div class="debug-content">${postData.author || '未找到作者'}</div>
                        </div>
                        <div class="debug-section">
                            <h4>💬 回复内容 (${postData.replies.length}条)</h4>
                            <div class="debug-replies">
                                ${postData.replies.map((reply, index) => `
                                    <div class="debug-reply">
                                        <strong>${reply.author}:</strong> ${reply.content}
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                    <div class="ai-debug-footer">
                        <button class="ai-btn-close">关闭</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(debugPanel);
        
        // 添加事件监听
        debugPanel.querySelector('.ai-debug-close').addEventListener('click', () => {
            debugPanel.remove();
        });
        
        debugPanel.querySelector('.ai-btn-close').addEventListener('click', () => {
            debugPanel.remove();
        });
        
        // 点击遮罩层关闭
        debugPanel.querySelector('.ai-debug-overlay').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                debugPanel.remove();
            }
        });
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
        // 尝试自动填写到回复文本框
        const filled = this.fillReplyToTextBox(reply);
        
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
                        ${filled ? '<div class="ai-success-msg">✅ 回复已自动填写到文本框</div>' : '<div class="ai-warning-msg">⚠️ 无法自动填写，请手动复制</div>'}
                    </div>
                    <div class="ai-modal-footer">
                        <button class="ai-btn-fill" ${filled ? 'style="display:none"' : ''}>填写到文本框</button>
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
                this.showToast('回复已复制到剪贴板', 'success');
            });
        });
        
        // 手动填写按钮
        const fillBtn = modal.querySelector('.ai-btn-fill');
        if (fillBtn) {
            fillBtn.addEventListener('click', () => {
                const success = this.fillReplyToTextBox(reply);
                if (success) {
                    fillBtn.textContent = '✅ 已填写';
                    fillBtn.disabled = true;
                    modal.querySelector('.ai-warning-msg').innerHTML = '✅ 回复已填写到文本框';
                    modal.querySelector('.ai-warning-msg').className = 'ai-success-msg';
                } else {
                    alert('无法找到回复文本框，请手动复制');
                }
            });
        }
        
        // 点击遮罩层关闭
        modal.querySelector('.ai-modal-overlay').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                modal.remove();
            }
        });
    }
    
    fillReplyToTextBox(reply) {
        console.log('尝试填写回复到文本框...');
        
        // 查找回复文本框的多种可能选择器
        const textBoxSelectors = [
            '[data-testid="tweetTextarea_0"]', // 主要回复文本框
            '[data-testid="tweetTextarea_1"]', // 备用回复文本框
            '[data-testid="tweetTextarea_2"]', // 备用回复文本框
            '[aria-label*="Tweet text"]', // 通过aria-label查找
            '[aria-label*="Post text"]', // 通过aria-label查找
            '[placeholder*="Tweet"]', // 通过placeholder查找
            '[placeholder*="Post"]', // 通过placeholder查找
            '.public-DraftEditor-content', // Draft.js编辑器
            '[contenteditable="true"]', // 可编辑元素
            'div[role="textbox"]' // 角色为textbox的div
        ];
        
        let textBox = null;
        
        // 尝试各种选择器
        for (const selector of textBoxSelectors) {
            textBox = document.querySelector(selector);
            if (textBox) {
                console.log(`找到文本框: ${selector}`);
                break;
            }
        }
        
        if (!textBox) {
            console.log('未找到回复文本框');
            return false;
        }
        
        try {
            // 尝试不同的填写方法
            if (textBox.tagName === 'TEXTAREA') {
                // 普通textarea
                textBox.value = reply;
                textBox.dispatchEvent(new Event('input', { bubbles: true }));
                textBox.dispatchEvent(new Event('change', { bubbles: true }));
                console.log('通过textarea填写成功');
            } else if (textBox.contentEditable === 'true' || textBox.getAttribute('contenteditable') === 'true') {
                // Draft.js编辑器
                console.log('检测到Draft.js编辑器，使用特殊方法填写');
                
                // 聚焦到编辑器
                textBox.focus();
                
                // 清空现有内容
                textBox.innerHTML = '';
                
                // 设置新内容
                textBox.textContent = reply;
                
                // 触发必要的事件
                textBox.dispatchEvent(new Event('input', { bubbles: true }));
                textBox.dispatchEvent(new Event('change', { bubbles: true }));
                textBox.dispatchEvent(new Event('keydown', { key: 'Enter', bubbles: true }));
                textBox.dispatchEvent(new Event('keyup', { key: 'Enter', bubbles: true }));
                
                console.log('通过Draft.js编辑器填写成功');
            } else if (textBox.hasAttribute('data-contents')) {
                // Draft.js内容区域
                console.log('检测到Draft.js内容区域');
                textBox.textContent = reply;
                textBox.dispatchEvent(new Event('input', { bubbles: true }));
                textBox.dispatchEvent(new Event('change', { bubbles: true }));
                console.log('通过Draft.js内容区域填写成功');
            } else {
                // 尝试直接设置值
                textBox.value = reply;
                textBox.textContent = reply;
                textBox.innerHTML = reply;
                textBox.dispatchEvent(new Event('input', { bubbles: true }));
                textBox.dispatchEvent(new Event('change', { bubbles: true }));
                console.log('通过通用方法填写成功');
            }
            
            // 聚焦到文本框
            textBox.focus();
            
            // 触发一些额外的事件以确保X检测到变化
            textBox.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
            textBox.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
            
            console.log('回复填写完成');
            return true;
            
        } catch (error) {
            console.error('填写回复失败:', error);
            return false;
        }
    }
    
    showToast(message, type = 'info') {
        // 移除已存在的toast
        const existingToast = document.getElementById('x-ai-toast');
        if (existingToast) {
            existingToast.remove();
        }
        
        // 创建toast
        const toast = document.createElement('div');
        toast.id = 'x-ai-toast';
        toast.className = `ai-toast ai-toast-${type}`;
        toast.textContent = message;
        
        // 添加到页面
        document.body.appendChild(toast);
        
        // 显示动画
        setTimeout(() => {
            toast.classList.add('ai-toast-show');
        }, 100);
        
        // 3秒后自动隐藏
        setTimeout(() => {
            toast.classList.remove('ai-toast-show');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.remove();
                }
            }, 300);
        }, 3000);
    }
}

// 初始化
const xAIReplyGenerator = new XAIReplyGenerator();
