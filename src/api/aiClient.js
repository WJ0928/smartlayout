/**
 * AI 客户端封装 - 支持 OpenAI 兼容接口（OpenAI、DeepSeek 等）
 */

// CORS 代理列表（用于解决浏览器跨域问题）
const CORS_PROXIES = [
  'https://corsproxy.io/?',
  'https://api.allorigins.win/raw?url=',
];

/**
 * 使用 CORS 代理发送请求
 */
async function fetchWithCorsProxy(url, options, maxRetries = 2) {
  let lastError = null;

  // 首先尝试直接请求
  try {
    const response = await fetch(url, {
      ...options,
      mode: 'cors',
    });
    if (response.ok) {
      return response;
    }
  } catch (err) {
    lastError = err;
    console.log('直接请求失败，尝试使用 CORS 代理...');
  }

  // 尝试使用 CORS 代理
  for (let i = 0; i < Math.min(maxRetries, CORS_PROXIES.length); i++) {
    const proxy = CORS_PROXIES[i];
    const proxyUrl = proxy + encodeURIComponent(url);

    try {
      console.log(`尝试 CORS 代理 ${i + 1}: ${proxy}`);
      const response = await fetch(proxyUrl, {
        ...options,
        mode: 'cors',
      });
      if (response.ok) {
        console.log('CORS 代理请求成功');
        return response;
      }
    } catch (err) {
      lastError = err;
      console.log(`CORS 代理 ${i + 1} 失败:`, err.message);
    }
  }

  throw lastError || new Error('所有请求尝试均失败');
}

/**
 * 调用 AI 生成排版 HTML
 * @param {string} text - 原始文本
 * @param {string} style - 排版风格 (default/magazine/minimal)
 * @param {object} settings - 用户设置
 * @param {string} settings.apiKey - AI API Key
 * @param {string} settings.baseUrl - AI API Base URL
 * @param {string} customPrompt - 自定义 Prompt（可选）
 * @returns {Promise<string>} 生成的 HTML
 */
export async function generateLayout(text, style, settings, customPrompt) {
  const { apiKey, baseUrl, model } = settings;

  if (!apiKey) {
    throw new Error('请先在设置中填写 AI API Key');
  }

  // 使用用户配置的模型，如果没有则默认使用 gpt-3.5-turbo
  const modelName = model || 'gpt-3.5-turbo';
  // 优先使用自定义 Prompt，否则使用预设风格
  const systemPrompt = customPrompt || getLayoutPrompt(style);

  const url = `${baseUrl}/chat/completions`;
  const body = JSON.stringify({
    model: modelName,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: text }
    ],
    temperature: 0.7,
  });

  try {
    const response = await fetchWithCorsProxy(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      const errorMsg = error.error?.message || error.message || `API 请求失败: ${response.status}`;
      throw new Error(errorMsg);
    }

    const data = await response.json();
    let html = data.choices[0]?.message?.content || '';

    // 提取 HTML 代码块（如果有 markdown 包裹）
    const htmlMatch = html.match(/```html\s*([\s\S]*?)```/);
    if (htmlMatch) {
      html = htmlMatch[1];
    } else {
      // 尝试提取纯 HTML
      const pureHtmlMatch = html.match(/<[\s\S]*>/);
      if (pureHtmlMatch) {
        html = pureHtmlMatch[0];
      }
    }

    return html.trim();
  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      throw new Error(`网络连接失败，请检查：\n1. Base URL 是否正确\n2. API Key 是否有效\n3. 网络是否能访问该服务\n\n错误详情: ${err.message}`);
    }
    throw err;
  }
}

/**
 * 从文章中提取配图关键词
 * @param {string} text - 文章文本
 * @param {object} settings - 用户设置
 * @returns {Promise<string[]>} 关键词数组
 */
export async function extractKeywords(text, settings) {
  const { apiKey, baseUrl, model } = settings;

  if (!apiKey) {
    throw new Error('请先在设置中填写 AI API Key');
  }

  // 使用用户配置的模型，如果没有则默认使用 gpt-3.5-turbo
  const modelName = model || 'gpt-3.5-turbo';

  const prompt = `从以下文章中提取3-5个最适合用于图片搜索的英文关键词。
关键词应具体且视觉化（如 coffee shop、mountain sunset、business meeting）。
用逗号分隔，只输出关键词，不要其他内容：

${text}`;

  const url = `${baseUrl}/chat/completions`;
  const body = JSON.stringify({
    model: modelName,
    messages: [
      { role: 'user', content: prompt }
    ],
    temperature: 0.5,
  });

  try {
    const response = await fetchWithCorsProxy(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      const errorMsg = error.error?.message || error.message || `API 请求失败: ${response.status}`;
      throw new Error(errorMsg);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '';

    // 解析关键词
    const keywords = content
      .split(/[,\n]/)
      .map(k => k.trim())
      .filter(k => k.length > 0 && k.length < 50)
      .slice(0, 5);

    return keywords;
  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      throw new Error(`网络连接失败，请检查：\n1. Base URL 是否正确\n2. API Key 是否有效\n3. 网络是否能访问该服务\n\n错误详情: ${err.message}`);
    }
    throw err;
  }
}

/**
 * 选择最佳配图（AI 辅助选择）
 * @param {string} text - 文章文本
 * @param {Array} candidates - 候选图片
 * @param {object} settings - 用户设置
 * @returns {Promise<Array>} 最佳图片数组
 */
export async function selectBestImages(text, candidates, settings) {
  if (!candidates || candidates.length === 0) {
    return [];
  }

  // 如果候选图片少于等于3张，直接返回
  if (candidates.length <= 3) {
    return candidates;
  }

  // 简化处理：返回前3张质量最好的图片
  // 按图片质量排序（宽度、是否有摄影师信息）
  const sorted = [...candidates].sort((a, b) => {
    const scoreA = (a.photographer ? 2 : 0) + (a.width > 1000 ? 1 : 0);
    const scoreB = (b.photographer ? 2 : 0) + (b.width > 1000 ? 1 : 0);
    return scoreB - scoreA;
  });

  return sorted.slice(0, 3);
}

/**
 * 获取排版风格的 Prompt
 */
function getLayoutPrompt(style) {
  const prompts = {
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

  return prompts[style] || prompts.default;
}
