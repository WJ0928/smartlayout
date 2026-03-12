/**
 * 排版风格 Prompt 模板
 */

// 预设风格列表
export const PRESET_STYLES = [
  { id: 'default', name: '默认风格', description: '微信公众号经典排版风格' },
  { id: 'magazine', name: '杂志风格', description: '精美杂志风格，适合长文' },
  { id: 'minimal', name: '简约风格', description: '极简黑白风格，大量留白' },
];

// 预设 Prompt 模板
export const PRESET_PROMPTS = {
  default: `你是微信公众号排版专家。将以下文本转换为适配移动端的精美HTML。
要求：
- 全部使用内联CSS，不依赖外部样式表
- 整体容器 max-width:375px，margin:0 auto，padding:20px，font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif
- 一级标题：font-size:22px，font-weight:bold，border-left:4px solid #007AFF，padding-left:10px，margin-bottom:16px，color:#1a1a1a
- 二级标题：font-size:18px，color:#333，margin-top:24px，font-weight:600
- 正文段落：font-size:15px，line-height:1.8，color:#444，margin-bottom:12px
- 关键词或重要词用 <strong style="color:#007AFF"> 加粗并着色
- 重要句子用引用块：border-left:3px solid #007AFF，padding:8px 12px，background:#f5f5f7，color:#666，border-radius:0 8px 8px 0
- 链接使用蓝色：color:#007AFF，text-decoration:none
- 只输出HTML代码，不要任何解释`,

  magazine: `你是杂志风格排版专家。将以下文本转换为精美的杂志风格HTML。
要求：
- 全部使用内联CSS，不依赖外部样式表
- 整体容器 max-width:375px，margin:0 auto，padding:20px，font-family:Georgia,"Times New Roman",serif
- 一级标题：font-size:26px，font-weight:bold，text-align:center，margin-bottom:20px，color:#1a1a1a，letter-spacing:2px
- 标题下方添加装饰线：<div style="width:60px，height:3px，background:linear-gradient(90deg,#e74c3c,#f39c12)，margin:0 auto 20px"></div>
- 二级标题：font-size:18px，color:#333，margin-top:28px，border-bottom:1px solid #eee，padding-bottom:8px
- 正文段落：font-size:15px，line-height:1.9，color:#333，margin-bottom:14px，text-align:justify
- 重要内容使用引用块：border-left:3px solid #e74c3c，padding:12px 16px，background:#fff9f9，color:#555，font-style:italic
- 关键词加粗并使用深红色：<strong style="color:#c0392b">
- 只输出HTML代码，不要任何解释`,

  minimal: `你是极简主义排版专家。将以下文本转换为简洁优雅的HTML。
要求：
- 全部使用内联CSS，不依赖外部样式表
- 整体容器 max-width:375px，margin:0 auto，padding:30px 20px，font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif，background:#fafafa
- 一级标题：font-size:24px，font-weight:300，margin-bottom:24px，color:#000，letter-spacing:1px
- 二级标题：font-size:16px，color:#000，margin-top:32px，font-weight:500，text-transform:uppercase，letter-spacing:2px
- 正文段落：font-size:14px，line-height:2，color:#333，margin-bottom:16px
- 大量留白，段落间距要宽松
- 重要内容使用引用块：border-left:2px solid #000，padding:12px 20px，background:#fff，color:#333，margin:24px 0
- 关键词加粗：<strong style="font-weight:600">
- 整体风格：黑白灰配色，无多余装饰
- 只输出HTML代码，不要任何解释`,
};

/**
 * 获取所有风格列表（包括自定义风格）
 * @param {Array} customStyles - 自定义风格列表
 * @returns {Array} 风格列表
 */
export function getAllStyles(customStyles = []) {
  return [...PRESET_STYLES, ...customStyles.map(s => ({ ...s, isCustom: true }))];
}

/**
 * 获取指定风格的 Prompt
 * @param {string} styleId - 风格 ID
 * @param {Array} customStyles - 自定义风格列表
 * @returns {string} Prompt 字符串
 */
export function getPromptByStyle(styleId, customStyles = []) {
  // 先检查是否是预设风格
  if (PRESET_PROMPTS[styleId]) {
    return PRESET_PROMPTS[styleId];
  }

  // 再检查是否是自定义风格
  const customStyle = customStyles.find(s => s.id === styleId);
  if (customStyle) {
    return customStyle.prompt;
  }

  // 默认返回预设的 default
  return PRESET_PROMPTS.default;
}

// 兼容旧代码的导出
export const LAYOUT_STYLES = PRESET_STYLES;
export const LAYOUT_PROMPTS = PRESET_PROMPTS;
