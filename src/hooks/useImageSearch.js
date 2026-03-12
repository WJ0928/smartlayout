/**
 * 图片搜索 Hook - 提取关键词并搜索图片
 */
import { useState, useCallback } from 'react';
import { extractKeywords } from '../api/aiClient';
import * as unsplashApi from '../api/unsplash';
import * as pexelsApi from '../api/pexels';
import * as pixabayApi from '../api/pixabay';

/**
 * 图片搜索 Hook
 */
export function useImageSearch() {
  const [keywords, setKeywords] = useState([]);
  const [images, setImages] = useState([]); // { keyword, images: [] }
  const [selectedImages, setSelectedImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [keywordLoading, setKeywordLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * 提取关键词
   */
  const extractKeywordsFromText = useCallback(async (text, settings) => {
    setKeywordLoading(true);
    setError(null);

    try {
      const result = await extractKeywords(text, settings);
      setKeywords(result);
      return result;
    } catch (err) {
      setError(err.message || '提取关键词失败');
      throw err;
    } finally {
      setKeywordLoading(false);
    }
  }, []);

  /**
   * 搜索图片
   */
  const searchImages = useCallback(async (keywordsList, settings) => {
    if (!keywordsList || keywordsList.length === 0) return;

    setLoading(true);
    setError(null);
    setImages([]);

    const results = [];

    for (const keyword of keywordsList) {
      const keywordImages = [];

      // 按启用的图库搜索
      for (const source of settings.enabledSources) {
        try {
          let images = [];
          switch (source) {
            case 'unsplash':
              if (settings.unsplashKey) {
                images = await unsplashApi.searchImages(keyword, settings.unsplashKey, 2);
              }
              break;
            case 'pexels':
              if (settings.pexelsKey) {
                images = await pexelsApi.searchImages(keyword, settings.pexelsKey, 2);
              }
              break;
            case 'pixabay':
              if (settings.pixabayKey) {
                images = await pixabayApi.searchImages(keyword, settings.pixabayKey, 2);
              }
              break;
          }
          keywordImages.push(...images);
        } catch (err) {
          console.warn(`${source} 搜索失败:`, err);
        }
      }

      if (keywordImages.length > 0) {
        results.push({
          keyword,
          images: keywordImages.slice(0, 6), // 每个关键词最多 6 张
        });
      }
    }

    setImages(results);
    setLoading(false);
    return results;
  }, []);

  /**
   * 选择图片
   */
  const selectImage = useCallback((image) => {
    setSelectedImages(prev => {
      // 如果已选中，则取消选中
      const exists = prev.find(img => img.id === image.id);
      if (exists) {
        return prev.filter(img => img.id !== image.id);
      }
      // 否则添加
      return [...prev, image];
    });
  }, []);

  /**
   * 取消选择所有图片
   */
  const clearSelection = useCallback(() => {
    setSelectedImages([]);
  }, []);

  /**
   * 清空所有数据
   */
  const reset = useCallback(() => {
    setKeywords([]);
    setImages([]);
    setSelectedImages([]);
    setError(null);
  }, []);

  return {
    keywords,
    images,
    selectedImages,
    loading,
    keywordLoading,
    error,
    extractKeywordsFromText,
    searchImages,
    selectImage,
    clearSelection,
    reset,
  };
}

export default useImageSearch;
