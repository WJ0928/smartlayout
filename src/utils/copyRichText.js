/**
 * 复制富文本到剪贴板 - 微信公众号兼容版
 */

/**
 * 复制富文本 HTML 到剪贴板（微信公众号兼容）
 * @param {string} html - 要复制的 HTML
 * @returns {Promise<boolean>} 是否成功
 */
export async function copyRichText(html) {
  try {
    // 微信公众号需要完整的 HTML 结构
    const fullHtml = wrapHtmlForWechat(html);

    // 使用 ClipboardItem API 复制富文本
    const blob = new Blob([fullHtml], { type: 'text/html' });
    const clipboardItem = new ClipboardItem({
      'text/html': blob,
      'text/plain': new Blob([stripHtml(html)], { type: 'text/plain' })
    });

    await navigator.clipboard.write([clipboardItem]);
    return true;
  } catch (err) {
    // 降级方案：复制纯文本
    console.warn('富文本复制失败，尝试纯文本:', err);
    try {
      await navigator.clipboard.writeText(html);
      return true;
    } catch (fallbackErr) {
      console.error('复制失败:', fallbackErr);
      return false;
    }
  }
}

/**
 * 为微信公众号包装 HTML
 * 微信编辑器需要特定的 HTML 结构才能正确解析样式
 */
function wrapHtmlForWechat(html) {
  // 如果已经有完整的 HTML 结构，直接返回
  if (html.includes('<!DOCTYPE') || html.includes('<html')) {
    return html;
  }

  // 添加微信兼容的包装
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background: #fff;">
${html}
</body>
</html>`;
}

/**
 * 移除 HTML 标签，获取纯文本
 * @param {string} html - HTML 字符串
 * @returns {string} 纯文本
 */
function stripHtml(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

/**
 * 使用 execCommand 方式复制（兼容性更好，微信公众号专用）
 * @param {string} html - 要复制的 HTML
 * @returns {Promise<boolean>} 是否成功
 */
export async function copyRichTextFallback(html) {
  return new Promise((resolve) => {
    // 创建临时元素
    const container = document.createElement('div');
    container.innerHTML = html;
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    container.style.top = '0';
    container.style.width = '100%';
    container.style.background = '#fff';
    document.body.appendChild(container);

    // 选中内容
    const range = document.createRange();
    range.selectNodeContents(container);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);

    // 复制
    let success = false;
    try {
      success = document.execCommand('copy');
    } catch (e) {
      console.error('execCommand 复制失败:', e);
    }

    // 清理
    selection.removeAllRanges();
    document.body.removeChild(container);

    resolve(success);
  });
}

/**
 * 智能复制：自动选择最佳方案
 * @param {string} html - 要复制的 HTML
 * @returns {Promise<{success: boolean, method: string}>}
 */
export async function smartCopy(html) {
  // 优先使用 ClipboardItem
  if (window.ClipboardItem) {
    const success = await copyRichText(html);
    if (success) {
      return { success: true, method: 'ClipboardItem' };
    }
  }

  // 降级使用 execCommand
  const fallbackSuccess = await copyRichTextFallback(html);
  if (fallbackSuccess) {
    return { success: true, method: 'execCommand' };
  }

  return { success: false, method: 'none' };
}
