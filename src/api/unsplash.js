/**
 * Unsplash API 封装
 */

/**
 * 搜索图片
 * @param {string} keyword - 搜索关键词
 * @param {string} accessKey - Unsplash Access Key
 * @param {number} count - 返回图片数量
 * @returns {Promise<Array>} 图片数组
 */
export async function searchImages(keyword, accessKey, count = 3) {
  if (!accessKey) {
    throw new Error('请先在设置中填写 Unsplash Access Key');
  }

  const response = await fetch(
    `https://api.unsplash.com/search/photos?query=${encodeURIComponent(keyword)}&per_page=${count}&orientation=portrait`,
    {
      headers: {
        'Authorization': `Client-ID ${accessKey}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.errors?.[0] || `Unsplash API 请求失败: ${response.status}`);
  }

  const data = await response.json();

  return data.results.map(img => ({
    id: img.id,
    url: img.urls.regular,
    thumbnail: img.urls.small,
    source: 'unsplash',
    photographer: img.user.name,
    photographerUrl: img.user.links.html,
    downloadUrl: img.urls.regular,
  }));
}

/**
 * 触发下载统计（Unsplash 要求）
 */
export async function triggerDownload(url, accessKey) {
  if (!accessKey) return;

  try {
    await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Client-ID ${accessKey}`,
      },
    });
  } catch (e) {
    // 忽略下载统计错误
  }
}
