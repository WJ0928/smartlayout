# SmartLayout

AI 图文排版工具 - 智能生成微信公众号排版内容

## 功能特点

- 支持 AI 自动生成排版 HTML
- 自动配图功能（支持 Unsplash、Pexels、Pixabay）
- 自定义排版风格
- 一键复制到微信公众号编辑器

## 在线使用

访问：**https://smartlayout-j6ez.vercel.app/**

## 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 配置

首次使用需要在「设置」中配置：

1. **AI API Key**：支持 OpenAI、DeepSeek 等兼容接口
2. **图库 API Key**：用于自动配图功能

所有配置保存在浏览器本地存储中，不会上传到服务器。

## 技术栈

- React 18
- Vite 5
- Tailwind CSS

## License

MIT
