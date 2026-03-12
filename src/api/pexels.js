/**
 * Pexels API 封装
 */

/**
 * 搜索图片
 * @param {string} keyword - 搜索关键词
 * @param {string} apiKey - Pexels API Key
 * @param {number} count - 返回图片数量
 * @returns {Promise<Array>} 图片数组
 */
export async function searchImages(keyword, apiKey, count = 3) {
  if (!apiKey) {
    throw new Error('请先在设置中填写 Pexels API Key');
  }

  const response = await fetch(
    `https://api.pexels.com/v1/search?query=${encodeURIComponent(keyword)}&per_page=${count}&orientation=portrait`,
    {
      headers: {
        'Authorization': apiKey,
      },
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || `Pexels API 请求失败: ${response.status}`);
  }

  const data = await response.json();

  return data.photos.map(img => ({
    id: img.id.toString(),
    url: img.src.large,
    thumbnail: img.src.small,
    source: 'pexels',
    photographer: img.photographer,
    photographerUrl: img.photographer_url,
    downloadUrl: img.src.original,
  }));
}
