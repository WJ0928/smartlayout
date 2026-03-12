/**
 * Pixabay API 封装
 */

/**
 * 搜索图片
 * @param {string} keyword - 搜索关键词
 * @param {string} apiKey - Pixabay API Key
 * @param {number} count - 返回图片数量
 * @returns {Promise<Array>} 图片数组
 */
export async function searchImages(keyword, apiKey, count = 3) {
  if (!apiKey) {
    throw new Error('请先在设置中填写 Pixabay API Key');
  }

  const response = await fetch(
    `https://pixabay.com/api/?key=${apiKey}&q=${encodeURIComponent(keyword)}&per_page=${count}&orientation=vertical&image_type=photo&safesearch=true`
  );

  if (!response.ok) {
    throw new Error(`Pixabay API 请求失败: ${response.status}`);
  }

  const data = await response.json();

  return data.hits.map(img => ({
    id: img.id.toString(),
    url: img.largeImageURL,
    thumbnail: img.webformatURL,
    source: 'pixabay',
    photographer: img.user,
    photographerUrl: `https://pixabay.com/users/${img.user}-${img.user_id}/`,
    downloadUrl: img.largeImageURL,
  }));
}
