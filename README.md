# X AI Reply Generator

🚀 **用 AI 让你的 X（Twitter）回复更专业、更深刻、更高效**

一个强大的浏览器扩展，使用 AI 大模型自动生成高质量 X 帖子回复。完全免费、开源，支持 8+ AI 提供商，可在任何 X 帖子页面一键生成专业回复。

## ✨ 为什么选择我们？

### 🎯 简单易用
- 打开任意 X 帖子 → 点击浮动按钮 → AI 自动生成回复
- 无需复杂设置，三分钟上手
- 一键复制，直接粘贴到 X 回复框

### 🔥 完全免费
- 无需订阅，无需付费
- 使用您自己的 API Key，完全控制成本
- 开源透明，安全可靠

### 🧠 智能专业
- 自动分析帖子内容和所有回复
- 根据您设定的提示词生成专业回复
- 支持 8+ AI 模型（GPT-4、Claude、Grok、Gemini、DeepSeek、Kimi、豆包、通义千问等）
- 可自定义提示词，打造专属回复风格

### 💡 强大灵活
- 支持 1-50 条回复内容提取
- 浮动按钮可拖拽调整位置
- 实时显示生成进度
- 响应式设计，完美适配各种屏幕

## 🎨 核心功能

- 🤖 **智能提取**：自动获取 X 帖子正文内容和所有回复
- 🎯 **多模型支持**：OpenAI、Claude、Grok、Gemini、DeepSeek、Kimi、豆包、通义千问等
- ⚙️ **灵活配置**：自定义 API Key、API Base URL 和提示词
- 🔧 **智能适配**：选择提供商后自动填写 API Base 和模型列表
- 📝 **一键复制**：生成的回复可直接复制到剪贴板
- 🖱️ **可拖拽按钮**：浮动按钮支持拖拽，不遮挡内容
- 📱 **响应式设计**：完美支持桌面和移动端
- 🎨 **美观界面**：现代化的 UI 设计，优雅的模态框展示

## 📦 快速开始

### 方式一：从源码安装（推荐用于开发）

1. **克隆项目**
```bash
git clone https://github.com/okay456okay/x-ai-reply.git
cd x-ai-reply
```

2. **安装到 Chrome/Edge**
   - 打开浏览器，进入扩展管理页面：
     - Chrome: `chrome://extensions/`
     - Edge: `edge://extensions/`
   - 开启右上角的"开发者模式"
   - 点击"加载已解压的扩展程序"
   - 选择项目文件夹
   - ✅ 安装完成！

3. **首次配置**
   - 点击浏览器工具栏的插件图标
   - 选择 AI 提供商（如 OpenAI）
   - 输入您的 API Key
   - 根据需要调整提示词
   - 点击"保存配置"

4. **开始使用**
   - 访问 X 任意帖子页面
   - 点击右下角的"AI回复"按钮
   - 等待生成完成
   - 复制回复并粘贴到 X

### 方式二：从扩展商店安装（即将推出）
- Chrome Web Store
- Microsoft Edge Add-ons

> ⚠️ 目前需要从源码安装，扩展商店版本正在审核中

## ⚙️ 详细配置

### 支持的 AI 提供商

| 提供商 | 说明 | 官方文档 |
|--------|------|----------|
| **OpenAI** | GPT-3.5/4 系列 | [OpenAI API](https://platform.openai.com) |
| **Claude** | Anthropic 的 Claude 系列 | [Anthropic API](https://www.anthropic.com/api) |
| **Grok** | xAI 的 Grok | [xAI API](https://x.ai/api) |
| **Gemini** | Google 的 Gemini 系列 | [Google AI Studio](https://aistudio.google.com) |
| **DeepSeek** | DeepSeek AI | [DeepSeek API](https://www.deepseek.com) |
| **Kimi** | 月之暗面的 Kimi | [Moonshot AI](https://www.moonshot.cn) |
| **豆包** | 字节跳动的豆包 | [火山引擎](https://www.volcengine.com) |
| **通义千问** | 阿里云的通义千问 | [阿里云](https://www.alibabacloud.com) |
| **自定义** | 支持任何兼容 OpenAI API 的服务 | 需要手动配置 |

> 💡 **提示**：选择提供商后会自动填写 API Base 和模型列表，无需手动输入

### API Key 获取指南

#### OpenAI
1. 访问 [platform.openai.com](https://platform.openai.com)
2. 登录账号
3. 进入 API Keys 页面
4. 创建新的 API Key
5. 复制并粘贴到插件设置

#### Claude
1. 访问 [console.anthropic.com](https://console.anthropic.com)
2. 创建账号
3. 进入 API Keys 页面
4. 创建 API Key

#### 其他提供商
每个提供商都有类似的流程，通常：
1. 注册账号
2. 进入 API 设置页面
3. 创建 API Key
4. 复制到插件设置

### 高级配置

#### 自定义提示词
默认提示词针对加密货币/Web3 场景优化，追求真实、口语化、有态度的表达风格：

```text
# 角色设定
你是一个在加密货币领域摸爬滚打多年的交易者和Web3参与者。
经历过牛市和熊市，踩过坑、交过学费，是一个有血有肉、会犯错、有情绪的真实玩家。

# 回复风格
- 真实性优先：像朋友聊天一样自然表达
- 适度的不完美：可以犹豫、自嘲、承认误判
- 情绪化表达：该兴奋时兴奋，该吐槽时吐槽
- 有态度：可以有明确倾向，但保持理性底线

# 内容要求
1. 紧贴帖子内容，给出真实看法
2. 可以分享个人经历和教训（"我之前..."、"上次..."）
3. 提供1-2个有价值的点，但不要说教
4. 字数控制在140字符以内

直接输出回复内容，不要任何解释。
```

#### 回复数量设置
- **默认**: 10 条回复
- **范围**: 1-50 条
- **建议**: 
  - 简洁快速：1-5 条
  - 平衡选择：10-15 条
  - 深度分析：20-50 条

#### 使用自定义 API Base
适用于：
- 使用代理服务器
- 部署自建 API 服务
- 使用第三方中转服务

只需在"API Base URL"中输入完整地址即可。

## 💻 使用指南

### 基本使用流程

1. **访问 X 帖子页面**
   - 打开任意 X 帖子（包括转发和引用推文）
   - 确保帖子已加载完成

2. **点击 AI 按钮**
   - 右下角会出现蓝色的"AI回复"浮动按钮
   - 点击开始生成

3. **等待生成**
   - 按钮会显示"生成中..."状态
   - 通常需要 5-15 秒（取决于网络和模型）

4. **复制回复**
   - 弹出窗口显示生成的回复
   - 点击"复制回复"按钮
   - 自动复制到剪贴板

5. **粘贴回复**
   - 在 X 的回复框中粘贴
   - 按需微调后发送

### 高级功能

#### 拖拽按钮位置
- 点击按钮任意区域并拖动
- 位置自动保存
- 下次打开页面会自动恢复位置
- 不会拖出屏幕边界

#### 调整按钮位置
如果您觉得默认位置不好，可以：
1. 拖拽按钮到合适位置
2. 位置会自动保存到 localStorage
3. 下次访问会自动恢复

### 使用技巧

#### 最佳实践
- ✅ 选择包含详细讨论的帖子
- ✅ 设置合适的回复数量（10-20 条）
- ✅ 根据领域自定义提示词
- ✅ 生成后适当编辑回复

#### 常见问题
- **Q**: 按钮不出现？
  - A: 确保在帖子详情页（URL 包含 `/status/` 或 `/i/status/`）

- **Q**: 生成很慢？
  - A: 尝试更换更快的模型（如 GPT-3.5 Turbo）

- **Q**: 回复质量不佳？
  - A: 调整提示词，增加回复数量，或更换更强的模型

- **Q**: API 错误？
  - A: 检查 API Key 和 API Base 是否正确

## 📁 项目结构

```
x-ai-reply/
├── manifest.json          # 扩展配置清单
├── popup.html             # 配置界面 HTML
├── popup.js               # 配置界面逻辑
├── content.js             # 页面内容脚本
├── content.css            # 页面样式
├── background.js          # 后台服务脚本
├── icons/                 # 图标文件
│   ├── icon16.png        # 16x16 图标
│   ├── icon48.png        # 48x48 图标
│   └── icon128.png       # 128x128 图标
├── README.md              # 项目说明
├── LICENSE                # MIT 许可证
├── CONTRIBUTING.md        # 贡献指南
└── .gitignore            # Git 忽略文件
```

## 🔧 技术实现

- **Manifest V3**: 使用最新的 Chrome 扩展 API 标准
- **Content Script**: 页面内容抓取和 UI 交互
- **Background Service Worker**: AI API 调用和数据处理
- **Popup Interface**: 配置界面
- **Chrome Storage API**: 配置信息持久化存储
- **原生 JavaScript**: 无依赖，纯原生实现

## ⚠️ 重要提示

### 使用前须知
1. 需要有效的 AI API Key 才能使用
2. API 调用费用由您自己承担
3. 请遵守 X（Twitter）的使用条款
4. 请遵守各 AI 服务商的使用条款

### 免责声明
- 生成的回复仅供参考，请根据实际情况调整
- 建议在生成回复前先预览内容
- 请勿生成有害、违法或不当内容
- 使用本插件产生的一切后果由用户自行承担

## 🛠️ 开发指南

### 本地开发环境

1. **克隆项目**
```bash
git clone https://github.com/okay456okay/x-ai-reply.git
cd x-ai-reply
```

2. **加载扩展**
   - 打开 `chrome://extensions/`
   - 开启"开发者模式"
   - 点击"加载已解压的扩展程序"
   - 选择项目文件夹

3. **开发调试**
   - 修改代码后，在扩展管理页面点击"重新加载"
   - 刷新 X 页面以加载最新的 content script
   - 使用 Chrome 开发者工具查看日志

### 调试方法

- **Content Script**: 打开 X 页面，按 F12 → Console
- **Background Script**: `chrome://extensions/` → 点击"检查视图 background"
- **Popup**: 右键扩展图标 → 检查弹出内容

## 📄 开源许可

本项目采用 [MIT License](LICENSE) 开源协议。

## 🤝 贡献

我们欢迎所有形式的贡献！请参阅 [CONTRIBUTING.md](CONTRIBUTING.md) 了解详情。

### 如何贡献
- 🐛 [报告 Bug](https://github.com/okay456okay/x-ai-reply/issues)
- 💡 [提出功能建议](https://github.com/okay456okay/x-ai-reply/issues)
- 🔧 [提交代码](https://github.com/okay456okay/x-ai-reply/pulls)
- 📝 [改进文档](https://github.com/okay456okay/x-ai-reply)
- 🌍 [翻译文档](https://github.com/okay456okay/x-ai-reply)

## ⭐ 支持我们

如果这个项目对您有帮助，请：
- ⭐ Star 这个仓库
- 📢 分享给更多人
- 🐛 提交问题和建议
- 💻 贡献代码

## 📞 联系我们

- 📧 问题反馈: [GitHub Issues](https://github.com/okay456okay/x-ai-reply/issues)
- 💬 讨论区: [GitHub Discussions](https://github.com/okay456okay/x-ai-reply/discussions)
- 🐦 X (Twitter): [@okay456okay](https://x.com/okay456okay)
- 🌐 网站: [远见拾贝 - 用远见洞察，赚确定性的钱](https://www.insightpearl.com/)
- 📱 微信公众号：远见拾贝

### 微信公众号二维码

扫码关注"远见拾贝"，获取更多专业洞察和投资策略：

<div align="center">
  <img src="images/InSightPearl21_qrcode.png" alt="远见拾贝公众号二维码" width="200" height="200">
  <br>
  <span style="font-size: 12px; color: #666;">扫码关注 · 获取更多深度内容</span>
</div>

---

**Made with ❤️ by [远见拾贝](https://www.insightpearl.com)**

⭐ **如果这个项目对您有帮助，给个 Star 吧！**
