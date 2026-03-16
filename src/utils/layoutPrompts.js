/**
 * 排版风格 Prompt 模板
 */

// 预设风格列表
export const PRESET_STYLES = [
  { id: 'default', name: '默认风格', description: '微信公众号经典排版风格' },
  { id: 'magazine', name: '杂志风格', description: '精美杂志风格，适合长文' },
  { id: 'minimal', name: '简约风格', description: '极简黑白风格，大量留白' },
];

// 预设 Prompt 模板 - 优化版：确保内容完整 + 微信公众号兼容
export const PRESET_PROMPTS = {
  default: `你是微信公众号排版专家。将以下文本转换为适配移动端的精美HTML。

【重要规则】
1. 必须保留原文的**所有内容**，不能省略、删减或截断任何文字
2. 所有样式必须使用**内联CSS**（style属性），绝对不能使用<style>标签或外部CSS
3. 确保输出的HTML可以直接粘贴到微信公众号编辑器并保持样式

【排版要求】
- 整体容器：max-width:100%;padding:20px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif
- 一级标题：font-size:22px;font-weight:bold;border-left:4px solid #007AFF;padding-left:12px;margin:20px 0;color:#1a1a1a
- 二级标题：font-size:18px;color:#333;margin:24px 0 12px;font-weight:600
- 正文段落：font-size:15px;line-height:1.8;color:#333;margin:12px 0;text-align:justify
- 重点内容用<strong style="color:#007AFF;font-weight:600">加粗强调
- 引用块：border-left:3px solid #007AFF;padding:12px 16px;background:#f5f5f7;color:#666;margin:16px 0
- 链接：color:#007AFF;text-decoration:none

【图片占位】
- 在适当位置插入 <img src="图片URL" style="width:100%;margin:16px 0;border-radius:8px;" /> 占位

【输出格式】
- 只输出HTML代码，不要任何解释或markdown代码块标记`,

  magazine: `你是杂志风格排版专家。将以下文本转换为精美的杂志风格HTML。

【重要规则】
1. 必须保留原文的**所有内容**，不能省略、删减或截断任何文字
2. 所有样式必须使用**内联CSS**（style属性），绝对不能使用<style>标签或外部CSS
3. 确保输出的HTML可以直接粘贴到微信公众号编辑器并保持样式

【排版要求】
- 整体容器：max-width:100%;padding:20px;font-family:Georgia,"Times New Roman",serif
- 一级标题：font-size:24px;font-weight:bold;text-align:center;margin:20px 0;color:#1a1a1a;letter-spacing:2px
- 标题装饰线：<div style="width:60px;height:2px;background:#c0392b;margin:0 auto 20px;"></div>
- 二级标题：font-size:18px;color:#333;margin:28px 0 12px;border-bottom:1px solid #eee;padding-bottom:8px
- 正文段落：font-size:15px;line-height:1.9;color:#333;margin:14px 0;text-align:justify
- 引用块：border-left:3px solid #c0392b;padding:12px 16px;background:#fff9f9;color:#555;font-style:italic;margin:16px 0
- 重点内容：<strong style="color:#c0392b;font-weight:600">

【图片占位】
- 在适当位置插入 <img src="图片URL" style="width:100%;margin:16px 0;border-radius:4px;" /> 占位

【输出格式】
- 只输出HTML代码，不要任何解释或markdown代码块标记`,

  minimal: `你是极简主义排版专家。将以下文本转换为简洁优雅的HTML。

【重要规则】
1. 必须保留原文的**所有内容**，不能省略、删减或截断任何文字
2. 所有样式必须使用**内联CSS**（style属性），绝对不能使用<style>标签或外部CSS
3. 确保输出的HTML可以直接粘贴到微信公众号编辑器并保持样式

【排版要求】
- 整体容器：max-width:100%;padding:30px 20px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#fafafa
- 一级标题：font-size:24px;font-weight:300;margin:24px 0;color:#000;letter-spacing:1px
- 二级标题：font-size:16px;color:#000;margin:32px 0 16px;font-weight:500;letter-spacing:1px
- 正文段落：font-size:14px;line-height:2;color:#333;margin:16px 0
- 引用块：border-left:2px solid #000;padding:12px 20px;background:#fff;color:#333;margin:24px 0
- 重点内容：<strong style="font-weight:600">
- 整体风格：大量留白，黑白灰配色，无多余装饰

【图片占位】
- 在适当位置插入 <img src="图片URL" style="width:100%;margin:20px 0;" /> 占位

【输出格式】
- 只输出HTML代码，不要任何解释或markdown代码块标记`,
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
