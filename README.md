# X AI Reply Generator

一个Chrome浏览器插件，用于在X（Twitter）页面自动获取帖子内容和回复，然后使用AI大模型生成智能回复。

## 功能特性

- 🤖 自动获取X帖子的正文内容和所有回复
- 🎯 支持多种AI大模型（OpenAI、Claude、通义千问等）
- ⚙️ 可自定义API Key、API Base URL和提示词
- 📱 响应式设计，支持桌面和移动端
- 🎨 美观的浮动按钮和模态框界面
- 📊 实时显示生成进度

## 安装方法

1. 下载或克隆此项目到本地
2. 打开Chrome浏览器，进入 `chrome://extensions/`
3. 开启"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择项目文件夹
6. 插件安装完成

## 配置说明

### 1. API Key
- 支持OpenAI、Claude、通义千问等主流AI模型
- 在插件设置中输入您的API Key

### 2. API Base URL
- OpenAI: `https://api.openai.com/v1`
- Claude: `https://api.anthropic.com`
- 通义千问: `https://dashscope.aliyuncs.com`

### 3. 模型选择
- GPT-3.5 Turbo
- GPT-4
- GPT-4 Turbo
- Claude 3 Sonnet
- Claude 3 Opus
- 通义千问 Turbo

### 4. 自定义提示词
默认提示词：
```
你是一个加密货币和web3专家，拥有丰富的Web3项目经验，精通加密货币交易，历经多年牛熊，对加密货币行业、金融市场、人性心理具有深刻洞见。

请根据以下X帖子的内容和回复，生成一个专业、深刻、有价值的回复。要求：
1. 回复要紧贴市场现状，体现专业见解
2. 语言简洁有力，避免空洞的套话
3. 可以适当引用数据或趋势分析
4. 保持独立客观的立场
5. 字数控制在280字以内（X字符限制）

请直接输出回复内容，不要包含任何解释或前缀。
```

## 使用方法

1. 访问X（Twitter）的任意帖子页面
2. 页面右下角会出现蓝色的"AI回复"浮动按钮
3. 点击按钮开始生成AI回复
4. 等待生成完成，会弹出模态框显示生成的回复
5. 可以复制回复内容到剪贴板

## 技术架构

- **Manifest V3**: 使用最新的Chrome扩展API
- **Content Script**: 页面内容抓取和UI交互
- **Background Script**: AI API调用和数据处理
- **Popup**: 配置界面
- **Storage API**: 配置信息持久化存储

## 文件结构

```
twitter-x-reply/
├── manifest.json          # 插件配置文件
├── popup.html            # 配置页面HTML
├── popup.js              # 配置页面逻辑
├── content.js            # 页面内容脚本
├── content.css           # 页面样式
├── background.js         # 后台服务脚本
├── icons/                # 图标文件
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md            # 说明文档
```

## 注意事项

1. 需要有效的AI API Key才能使用
2. 请遵守X（Twitter）的使用条款
3. 生成的回复仅供参考，请根据实际情况调整
4. 建议在生成回复前先预览内容

## 开发说明

### 本地开发
1. 修改代码后，在Chrome扩展管理页面点击"重新加载"
2. 刷新X页面以加载最新的content script

### 调试
- 使用Chrome开发者工具查看console日志
- Content script日志在页面控制台
- Background script日志在扩展页面控制台

## 许可证

MIT License
