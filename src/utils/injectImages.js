/**
 * 图片插入工具 - 快速版
 * 根据文章段落智能分布配图位置，生成适配内容的图片说明
 */

/**
 * 自动插入图片（智能定位）
 * @param {string} html - 原始 HTML
 * @param {Array} images - 图片数组
 * @param {string} originalText - 用户原始输入文本（用于生成图片说明）
 * @returns {string} 插入图片后的 HTML
 */
export function injectImagesAuto(html, images, originalText = '') {
  if (!images || images.length === 0) {
    console.log('没有图片需要插入');
    return html;
  }

  console.log('开始插入图片，数量:', images.length);

  // 创建临时 DOM 解析 HTML
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  // 获取所有段落元素
  const paragraphs = Array.from(doc.querySelectorAll('p, h1, h2, h3, blockquote'));
  console.log('找到段落数量:', paragraphs.length);

  // 从原文中提取关键内容用于生成图片说明
  const keyPoints = extractKeyPoints(originalText || doc.body.textContent || '', images.length);

  if (paragraphs.length === 0) {
    // 如果没有段落，在末尾追加图片
    images.forEach((img, index) => {
      const caption = keyPoints[index] || generateDefaultCaption(index);
      const imgElement = createImageElement(doc, img, caption);
      doc.body.appendChild(imgElement);
    });
    return doc.body.innerHTML;
  }

  // 智能计算插入位置
  const insertPositions = calculateSmartPositions(paragraphs, images.length);

  // 从后往前插入，避免索引变化
  insertPositions.sort((a, b) => b.position - a.position);

  // 插入图片
  insertPositions.forEach(({ position, imageIndex }) => {
    const image = images[imageIndex];
    if (!image) return;

    const targetElement = paragraphs[position];
    if (targetElement && targetElement.parentNode) {
      const caption = keyPoints[imageIndex] || generateDefaultCaption(imageIndex);
      const imgElement = createImageElement(doc, image, caption);
      targetElement.parentNode.insertBefore(imgElement, targetElement.nextSibling);
      console.log(`在段落 ${position} 后插入图片`);
    }
  });

  return doc.body.innerHTML;
}

/**
 * 从原文提取关键点作为图片说明
 * 生成精简、高度概括的说明文字
 * @param {string} text - 原文
 * @param {number} count - 需要的说明数量
 * @returns {Array<string>} 图片说明数组
 */
function extractKeyPoints(text, count) {
  if (!text) return [];

  // 提取文章主题关键词
  const themeKeywords = extractThemeKeywords(text);

  // 提取核心内容摘要
  const coreSummaries = extractCoreSummaries(text, count);

  // 组合生成图片说明
  const captions = [];
  for (let i = 0; i < count; i++) {
    if (coreSummaries[i]) {
      captions.push(coreSummaries[i]);
    } else if (themeKeywords[i]) {
      captions.push(themeKeywords[i]);
    } else {
      captions.push(generateDefaultCaption(i));
    }
  }

  return captions;
}

/**
 * 提取文章主题关键词
 */
function extractThemeKeywords(text) {
  const keywords = [];

  // 主题模式匹配
  const patterns = [
    // 活动类
    { regex: /(\w+大会|\w+峰会|\w+论坛|\w+活动|\w+比赛|\w+赛事)/g, type: 'activity' },
    // 产品/项目类
    { regex: /(\w+产品|\w+项目|\w+计划|\w+战略|\w+方案)/g, type: 'product' },
    // 核心概念类
    { regex: /(数字化转型|人工智能|大数据|云计算|区块链|元宇宙|新能源|碳中和)/g, type: 'concept' },
    // 场景类
    { regex: /(工作场景|应用场景|使用场景|典型场景|实践案例)/g, type: 'scene' },
    // 标语类（引号内容）
    { regex: /「([^」]+)」|"([^"]+)"/g, type: 'slogan' },
  ];

  patterns.forEach(({ regex, type }) => {
    let match;
    while ((match = regex.exec(text)) !== null) {
      const word = match[1] || match[2];
      if (word && word.length >= 2 && word.length <= 15 && !keywords.includes(word)) {
        keywords.push(word);
      }
    }
  });

  return keywords.slice(0, 5);
}

/**
 * 提取核心内容摘要
 */
function extractCoreSummaries(text, count) {
  const summaries = [];

  // 按段落分割
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim().length > 20);

  // 提取每个段落的核心意思
  paragraphs.forEach((para, index) => {
    if (summaries.length >= count) return;

    // 尝试提取标题性内容
    const titleMatch = para.match(/^#\s*(.+)$/m);
    if (titleMatch) {
      summaries.push(titleMatch[1].trim());
      return;
    }

    // 尝试提取关键句（通常在段落开头或结尾）
    const sentences = para.split(/[。！？\n]/).filter(s => s.trim().length > 5);
    if (sentences.length > 0) {
      // 优先选择首句或总结性句子
      let summary = sentences[0];
      for (const s of sentences) {
        if (s.includes('核心') || s.includes('关键') || s.includes('重点') || s.includes('主要')) {
          summary = s;
          break;
        }
      }
      // 精简为核心短语
      const refined = refineToCaption(summary);
      if (refined) {
        summaries.push(refined);
      }
    }
  });

  return summaries;
}

/**
 * 精简句子为图片说明
 */
function refineToCaption(sentence) {
  if (!sentence) return '';

  // 清理多余内容
  let cleaned = sentence
    .replace(/^(因此|所以|但是|然而|不过|而且|并且|同时|另外|此外|首先|其次|最后|总之|综上所述|由此可见|实际上|事实上|当然|显然|毫无疑问|众所周知|不难发现|值得一提的是|我们需要|我们应该|大家可以|通过|基于|根据)/, '')
    .replace(/(的|了|着|过|吧|啊|呢|吗|呀|哦|嘛|而已|罢了)+$/g, '')
    .replace(/[，、；：]/g, '')
    .trim();

  // 截取合理长度（图片说明 4-12 字最佳）
  if (cleaned.length <= 12 && cleaned.length >= 4) {
    return cleaned;
  }

  // 如果过长，尝试提取核心短语
  if (cleaned.length > 12) {
    // 尝试按动词分割，取前半部分
    const verbSplit = cleaned.split(/是|为|有|在|做|用|让|使|把|将|给|对|向|从|到|由|比|跟|同|和|与|及/);
    if (verbSplit[0] && verbSplit[0].length >= 4 && verbSplit[0].length <= 12) {
      return verbSplit[0];
    }
    // 直接截取前 10 个字
    return cleaned.substring(0, 10);
  }

  // 如果过短，返回默认
  if (cleaned.length < 4) {
    return '';
  }

  return cleaned;
}

/**
 * 生成默认图片说明
 */
function generateDefaultCaption(index) {
  const defaults = [
    '场景示意',
    '核心内容',
    '相关配图',
    '补充说明',
  ];
  return defaults[index % defaults.length];
}

/**
 * 智能计算插入位置
 * 策略：均匀分布，避开标题，优先在完整段落后插入
 */
function calculateSmartPositions(paragraphs, imageCount) {
  const positions = [];
  const totalParagraphs = paragraphs.length;

  // 过滤出适合插入的位置（非标题元素后面）
  const validPositions = [];
  paragraphs.forEach((p, index) => {
    // 标题后面不立即插入图片
    if (['H1', 'H2', 'H3'].includes(p.tagName)) {
      return;
    }
    // 避开第一个位置（通常是引言）
    if (index === 0) {
      return;
    }
    validPositions.push(index);
  });

  // 如果有效位置不足，使用所有位置
  if (validPositions.length < imageCount) {
    validPositions.length = 0;
    for (let i = 1; i < totalParagraphs; i++) {
      validPositions.push(i);
    }
  }

  // 均匀分布图片
  const step = Math.max(1, Math.floor(validPositions.length / (imageCount + 1)));

  for (let i = 0; i < imageCount; i++) {
    const posIndex = Math.min((i + 1) * step, validPositions.length - 1);
    const position = validPositions[posIndex] || Math.floor(totalParagraphs * (i + 1) / (imageCount + 1));
    positions.push({ position, imageIndex: i });
  }

  return positions;
}

/**
 * 创建图片元素
 * @param {Document} doc - DOM 文档
 * @param {Object} imageInfo - 图片信息
 * @param {string} caption - 图片说明文字
 * @returns {HTMLElement} 图片容器元素
 */
export function createImageElement(doc, imageInfo, caption = '') {
  const container = doc.createElement('div');
  container.setAttribute('style', 'margin: 20px 0; text-align: center;');

  const img = doc.createElement('img');
  // 优先使用完整尺寸的图片 URL，确保微信公众号兼容性
  // 不使用 thumbnail，因为 thumbnail 分辨率太低
  let imageUrl = imageInfo.url || imageInfo.downloadUrl || imageInfo.thumbnail;

  // 针对 Unsplash：添加参数确保图片质量和稳定性
  if (imageInfo.source === 'unsplash' && imageUrl) {
    if (!imageUrl.includes('?')) {
      imageUrl = imageUrl + '?w=800&q=80&fm=jpg';
    }
  }

  // 针对 Pexels：使用原始 large 尺寸
  if (imageInfo.source === 'pexels' && imageUrl) {
    // Pexels URL 已经是完整格式，无需处理
  }

  // 针对 Pixabay：使用 largeImageURL
  if (imageInfo.source === 'pixabay' && imageUrl) {
    // Pixabay URL 已经是完整格式
  }

  img.setAttribute('src', imageUrl);
  img.setAttribute('alt', caption || imageInfo.keyword || '配图');
  // 移除 lazy loading，确保图片立即加载

  const imgStyle = `
 width: 100%;
 max-width: 100%;
 height: auto;
 border-radius: 8px;
 display: block;
 margin: 0 auto;
 `.replace(/\s+/g, ' ').trim();

  img.setAttribute('style', imgStyle);
  container.appendChild(img);

  // 图片说明（替换原来的版权信息）
  if (caption) {
    const captionEl = doc.createElement('p');
    const captionStyle = `
 font-size: 13px;
 color: #666;
 margin-top: 10px;
 text-align: center;
 line-height: 1.5;
 padding: 0 10px;
 `.replace(/\s+/g, ' ').trim();

    captionEl.setAttribute('style', captionStyle);
    captionEl.textContent = caption;
    container.appendChild(captionEl);
  }

  return container;
}

/**
 * 手动选择插入图片（保留原有接口）
 */
export function injectImages(html, images, originalText) {
  return injectImagesAuto(html, images, originalText);
}

/**
 * 解析 HTML 中的文本内容
 */
export function extractText(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  return doc.body.textContent || '';
}
