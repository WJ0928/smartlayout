/**
 * AI 排版 Hook - 调用 AI 生成排版 HTML
 */
import { useState, useCallback } from 'react';
import { generateLayout } from '../api/aiClient';
import { getPromptByStyle } from '../utils/layoutPrompts';

/**
 * 排版 Hook
 */
export function useLayout() {
  const [html, setHtml] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * 生成排版
   * @param {string} text - 原始文本
   * @param {string} style - 排版风格
   * @param {object} settings - 用户设置
   * @param {Array} customStyles - 自定义风格列表
   */
  const generate = useCallback(async (text, style, settings, customStyles = []) => {
    if (!text.trim()) {
      setError('请输入文本内容');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 获取对应风格的 Prompt（支持自定义风格）
      const prompt = getPromptByStyle(style, customStyles);
      const result = await generateLayout(text, style, settings, prompt);
      setHtml(result);
      return result;
    } catch (err) {
      const message = err.message || '生成排版失败';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * 清空结果
   */
  const clear = useCallback(() => {
    setHtml('');
    setError(null);
  }, []);

  return {
    html,
    setHtml,
    loading,
    error,
    generate,
    clear,
  };
}

export default useLayout;
