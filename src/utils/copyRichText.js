/**
 * 复制富文本到剪贴板
 */

/**
 * 复制富文本 HTML 到剪贴板
 * @param {string} html - 要复制的 HTML
 * @returns {Promise<boolean>} 是否成功
 */
export async function copyRichText(html) {
  try {
    // 使用 ClipboardItem API 复制富文本
    const blob = new Blob([html], { type: 'text/html' });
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
 * 使用 execCommand 方式复制（兼容性更好）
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
