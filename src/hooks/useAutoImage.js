/**
 * 自动配图 Hook - 快速版
 * AI 分析配图位置 + 快速搜索通用配图
 */
import { useState, useCallback } from 'react';
import * as unsplashApi from '../api/unsplash';
import * as pexelsApi from '../api/pexels';
import * as pixabayApi from '../api/pixabay';

// 预设的通用关键词（快速配图，无需 AI 分析）
const FALLBACK_KEYWORDS = ['minimal', 'abstract', 'nature', 'business', 'technology'];

/**
 * 自动配图 Hook
 */
export function useAutoImage() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState('');

  /**
   * 快速搜索配图（无 AI 关键词提取，无图片验证）
   * @param {string} text - 用户输入的文本
   * @param {object} settings - 用户设置
   * @param {string} html - 生成的 HTML
   */
  const searchAndSelectImages = useCallback(async (text, settings, html) => {
    // 检查是否配置了图库
    const enabledSources = [];
    if (settings.unsplashKey) enabledSources.push('unsplash');
    if (settings.pexelsKey) enabledSources.push('pexels');
    if (settings.pixabayKey) enabledSources.push('pixabay');

    if (enabledSources.length === 0) {
      console.log('未配置图库 API，跳过配图');
      setProgress('');
      setLoading(false);
      return [];
    }

    // 先设置 loading 状态
    setLoading(true);
    setError(null);
    setProgress('正在搜索配图...');
    // 注意：不在这里清空 images，由调用方负责清空

    try {
      // 快速提取关键词（本地处理，无需 AI API 调用）
      const keywords = extractLocalKeywords(text);
      console.log('本地提取关键词:', keywords);

      // 根据文章长度决定配图数量
      const paragraphCount = (html.match(/<p|<h1|<h2|<h3|<blockquote/g) || []).length;
      const imageCount = Math.min(Math.max(1, Math.floor(paragraphCount / 4)), 3);
      console.log(`计划配图 ${imageCount} 张`);

      // 使用第一个可用图库快速搜索（只用一个关键词，大幅提速）
      const keyword = keywords[0] || 'abstract';
      const source = enabledSources[0];

      setProgress(`正在搜索 "${keyword}" 相关配图...`);

      let searchResults = [];
      const startTime = Date.now();

      // 只搜索一次，使用第一个可用图库
      try {
        if (source === 'unsplash' && settings.unsplashKey) {
          searchResults = await unsplashApi.searchImages(keyword, settings.unsplashKey, imageCount + 2);
          searchResults = searchResults.map(img => ({ ...img, keyword, source: 'unsplash' }));
        } else if (source === 'pexels' && settings.pexelsKey) {
          searchResults = await pexelsApi.searchImages(keyword, settings.pexelsKey, imageCount + 2);
          searchResults = searchResults.map(img => ({ ...img, keyword, source: 'pexels' }));
        } else if (source === 'pixabay' && settings.pixabayKey) {
          searchResults = await pixabayApi.searchImages(keyword, settings.pixabayKey, imageCount + 2);
          searchResults = searchResults.map(img => ({ ...img, keyword, source: 'pixabay' }));
        }
      } catch (err) {
        console.warn('主图库搜索失败，尝试备用关键词:', err.message);
        // 使用备用关键词重试一次
        const fallbackKeyword = FALLBACK_KEYWORDS[Math.floor(Math.random() * FALLBACK_KEYWORDS.length)];
        try {
          if (source === 'unsplash' && settings.unsplashKey) {
            searchResults = await unsplashApi.searchImages(fallbackKeyword, settings.unsplashKey, imageCount);
          } else if (source === 'pexels' && settings.pexelsKey) {
            searchResults = await pexelsApi.searchImages(fallbackKeyword, settings.pexelsKey, imageCount);
          } else if (source === 'pixabay' && settings.pixabayKey) {
            searchResults = await pixabayApi.searchImages(fallbackKeyword, settings.pixabayKey, imageCount);
          }
        } catch (fallbackErr) {
          console.warn('备用搜索也失败:', fallbackErr.message);
        }
      }

      const elapsed = Date.now() - startTime;
      console.log(`搜索完成，耗时 ${elapsed}ms，找到 ${searchResults.length} 张图片`);

      // 直接选择前 N 张图片（跳过验证，信任图库 API 返回的结果）
      const selectedImages = searchResults.slice(0, imageCount);

      console.log(`最终选择 ${selectedImages.length} 张配图`);
      setImages(selectedImages);
      setProgress('');
      setLoading(false);
      return selectedImages;

    } catch (err) {
      console.error('自动配图失败:', err);
      setError(err.message || '自动配图失败');
      setProgress('');
      setLoading(false);
      return [];
    }
  }, []);

  /**
   * 本地关键词提取（无需 AI API，超快速）
   */
  function extractLocalKeywords(text) {
    // 中文关键词映射
    const keywordMap = {
      '技术': 'technology',
      '科技': 'technology',
      '代码': 'coding',
      '编程': 'programming',
      '商业': 'business',
      '公司': 'office',
      '工作': 'work',
      '生活': 'lifestyle',
      '健康': 'health',
      '运动': 'fitness',
      '美食': 'food',
      '旅行': 'travel',
      '自然': 'nature',
      '城市': 'city',
      '教育': 'education',
      '学习': 'study',
      '创业': 'startup',
      '投资': 'investment',
      '金融': 'finance',
      '设计': 'design',
      '艺术': 'art',
      '音乐': 'music',
      '电影': 'cinema',
      '阅读': 'reading',
      '写作': 'writing',
      '产品': 'product',
      '营销': 'marketing',
      '团队': 'team',
      '管理': 'management',
      '成长': 'growth',
      '成功': 'success',
      '创新': 'innovation',
      '未来': 'future',
      '数据': 'data',
      '人工智能': 'artificial intelligence',
      'AI': 'artificial intelligence',
      '互联网': 'internet',
      '手机': 'mobile',
      '应用': 'application',
      '软件': 'software',
    };

    // 从文本中提取关键词
    const lowerText = text.toLowerCase();
    const foundKeywords = [];

    for (const [chinese, english] of Object.entries(keywordMap)) {
      if (lowerText.includes(chinese.toLowerCase()) || lowerText.includes(english)) {
        if (!foundKeywords.includes(english)) {
          foundKeywords.push(english);
        }
      }
    }

    // 如果没有匹配到，返回通用关键词
    if (foundKeywords.length === 0) {
      return ['minimal', 'abstract'];
    }

    return foundKeywords.slice(0, 2);
  }

  /**
   * 重置状态
   */
  const reset = useCallback(() => {
    setImages([]);
    setError(null);
    setProgress('');
  }, []);

  return {
    images,
    setImages,
    loading,
    error,
    progress,
    searchAndSelectImages,
    reset,
  };
}

export default useAutoImage;
