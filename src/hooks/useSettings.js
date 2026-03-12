/**
 * 用户设置 Hook - 管理 localStorage 中的配置
 */
import { useState, useCallback } from 'react';

const STORAGE_KEY = 'smartlayout_settings';

const DEFAULT_SETTINGS = {
  apiKey: '',
  baseUrl: 'https://api.openai.com/v1',
  model: 'gpt-3.5-turbo',
  unsplashKey: '',
  pexelsKey: '',
  pixabayKey: '',
  enabledSources: ['unsplash', 'pexels', 'pixabay'],
  defaultStyle: 'default',
  customStyles: [], // 自定义排版风格列表
  autoImage: true, // 自动配图开关
};

/**
 * 获取默认设置
 */
function getInitialSettings() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
    }
  } catch (e) {
    console.warn('读取设置失败:', e);
  }
  return DEFAULT_SETTINGS;
}

/**
 * 用户设置 Hook
 */
export function useSettings() {
  const [settings, setSettingsState] = useState(getInitialSettings);

  // 保存设置到 localStorage
  const saveSettings = useCallback((newSettings) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings));
    } catch (e) {
      console.warn('保存设置失败:', e);
    }
  }, []);

  // 更新设置
  const setSettings = useCallback((updates) => {
    setSettingsState(prev => {
      const newSettings = { ...prev, ...updates };
      saveSettings(newSettings);
      return newSettings;
    });
  }, [saveSettings]);

  // 重置设置
  const resetSettings = useCallback(() => {
    setSettingsState(DEFAULT_SETTINGS);
    saveSettings(DEFAULT_SETTINGS);
  }, [saveSettings]);

  // 添加自定义风格
  const addCustomStyle = useCallback((style) => {
    setSettingsState(prev => {
      const newStyle = {
        ...style,
        id: `custom_${Date.now()}`,
        isCustom: true,
      };
      const newSettings = {
        ...prev,
        customStyles: [...(prev.customStyles || []), newStyle],
      };
      saveSettings(newSettings);
      return newSettings;
    });
  }, [saveSettings]);

  // 更新自定义风格
  const updateCustomStyle = useCallback((styleId, updates) => {
    setSettingsState(prev => {
      const newSettings = {
        ...prev,
        customStyles: (prev.customStyles || []).map(s =>
          s.id === styleId ? { ...s, ...updates } : s
        ),
      };
      saveSettings(newSettings);
      return newSettings;
    });
  }, [saveSettings]);

  // 删除自定义风格
  const removeCustomStyle = useCallback((styleId) => {
    setSettingsState(prev => {
      const newSettings = {
        ...prev,
        customStyles: (prev.customStyles || []).filter(s => s.id !== styleId),
      };
      saveSettings(newSettings);
      return newSettings;
    });
  }, [saveSettings]);

  // 检查是否配置了必要的 API Key
  const hasAiKey = !!settings.apiKey;
  const hasImageSource = settings.enabledSources.some(source => {
    switch (source) {
      case 'unsplash': return !!settings.unsplashKey;
      case 'pexels': return !!settings.pexelsKey;
      case 'pixabay': return !!settings.pixabayKey;
      default: return false;
    }
  });

  // 获取可用的图库列表
  const availableSources = settings.enabledSources.filter(source => {
    switch (source) {
      case 'unsplash': return !!settings.unsplashKey;
      case 'pexels': return !!settings.pexelsKey;
      case 'pixabay': return !!settings.pixabayKey;
      default: return false;
    }
  });

  return {
    settings,
    setSettings,
    resetSettings,
    hasAiKey,
    hasImageSource,
    availableSources,
    // 自定义风格操作
    customStyles: settings.customStyles || [],
    addCustomStyle,
    updateCustomStyle,
    removeCustomStyle,
  };
}

export default useSettings;
