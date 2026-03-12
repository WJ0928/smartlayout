/**
 * SmartLayout 主应用
 * AI 图文排版工具 - 支持自动配图
 */
import { useState, useCallback, useEffect } from 'react';
import InputPanel from './components/InputPanel';
import PreviewPanel from './components/PreviewPanel';
import SettingsModal from './components/SettingsModal';
import { useSettings } from './hooks/useSettings';
import { useLayout } from './hooks/useLayout';
import { useAutoImage } from './hooks/useAutoImage';
import { injectImagesAuto } from './utils/injectImages';

function App() {
  // 设置
  const {
    settings,
    setSettings,
    hasAiKey,
    customStyles,
    addCustomStyle,
    updateCustomStyle,
    removeCustomStyle,
  } = useSettings();

  // 排版
  const { html, setHtml, loading: layoutLoading, error: layoutError, generate } = useLayout();

  // 自动配图
  const {
    images,
    setImages,
    loading: imageLoading,
    error: imageError,
    progress: imageProgress,
    searchAndSelectImages,
  } = useAutoImage();

  // 设置面板状态
  const [showSettings, setShowSettings] = useState(false);

  // 显示首次使用提示
  const [showGuide, setShowGuide] = useState(false);

  // 用户原始输入文本（用于生成图片说明）
  const [originalText, setOriginalText] = useState('');

  // 处理后的 HTML（包含图片）
  const [finalHtml, setFinalHtml] = useState('');

  // 配图状态
  const [isAddingImages, setIsAddingImages] = useState(false);

  // 整体加载状态
  const isLoading = layoutLoading || imageLoading || isAddingImages;

  // 检查是否首次使用
  useEffect(() => {
    if (!hasAiKey && !localStorage.getItem('smartlayout_guide_shown')) {
      setShowGuide(true);
      localStorage.setItem('smartlayout_guide_shown', 'true');
    }
  }, [hasAiKey]);

  // 当 html 或 images 变化时，自动插入图片
  useEffect(() => {
    // 有 HTML 且没有正在添加图片
    if (html && !isAddingImages) {
      if (images.length > 0) {
        // 有图片，插入图片
        setIsAddingImages(true);
        // 使用 setTimeout 确保 React 状态更新完成
        setTimeout(() => {
          const result = injectImagesAuto(html, images, originalText);
          setFinalHtml(result);
          setIsAddingImages(false);
        }, 0);
      } else if (!imageLoading) {
        // 没有图片且不在加载中，直接显示 HTML
        setFinalHtml(html);
      }
    }
  }, [html, images, imageLoading, originalText, isAddingImages]);

  // 处理开始排版
  const handleSubmit = useCallback(
    async (text, style) => {
      // 重置所有状态
      setFinalHtml('');
      setImages([]);
      setOriginalText(text);

      try {
        // 第一步：生成排版 HTML
        const layoutHtml = await generate(text, style, settings, customStyles);

        if (!layoutHtml) {
          console.error('生成排版失败：返回结果为空');
          return;
        }

        // 第二步：自动配图
        if (settings.autoImage !== false) {
          await searchAndSelectImages(text, settings, layoutHtml);
        } else {
          setFinalHtml(layoutHtml);
        }
      } catch (err) {
        console.error('处理失败:', err);
      }
    },
    [settings, customStyles, generate, searchAndSelectImages, setImages]
  );

  // 合并错误信息
  const errorMessage = layoutError || imageError;

  // 获取状态提示文字
  const getStatusText = () => {
    if (layoutLoading) return 'AI 正在生成排版...';
    if (imageLoading && imageProgress) return imageProgress;
    if (isAddingImages) return '正在插入配图...';
    return '';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* 顶部导航栏 */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">SmartLayout</h1>
              <p className="text-xs text-gray-500">AI 图文排版工具</p>
            </div>
          </div>

          {/* 右侧操作区 */}
          <div className="flex items-center gap-3">
            {/* 配图开关 */}
            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoImage !== false}
                onChange={(e) => setSettings({ ...settings, autoImage: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span>自动配图</span>
            </label>

            {/* 设置按钮 */}
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="设置"
            >
              <svg
                className="w-6 h-6 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* 首次使用提示 */}
        {showGuide && (
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-blue-800">欢迎使用 SmartLayout</h3>
                <p className="text-sm text-blue-600 mt-1">
                  请先点击右上角的「设置」按钮，配置您的 AI API Key。如需自动配图功能，还需配置图库 API Key。
                </p>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                className="text-blue-400 hover:text-blue-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* 错误提示 */}
        {errorMessage && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="flex-1">
                <p className="text-red-700 text-sm whitespace-pre-line">{errorMessage}</p>
              </div>
              <button
                onClick={() => window.location.reload()}
                className="text-red-600 hover:text-red-800 text-sm underline"
              >
                重试
              </button>
            </div>
          </div>
        )}

        {/* 状态进度提示 */}
        {isLoading && !errorMessage && (
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-500 border-t-transparent"></div>
              <div className="flex-1">
                <p className="text-blue-700 text-sm font-medium">{getStatusText()}</p>
                {imageLoading && (
                  <p className="text-blue-500 text-xs mt-1">
                    {images.length > 0 ? `已找到 ${images.length} 张配图` : '正在搜索图库...'}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 配图结果提示 */}
        {!isLoading && images.length > 0 && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <p className="text-green-700 text-sm">
                已自动添加 {images.length} 张配图，图片来源：{[...new Set(images.map(img => img.source))].join(' / ')}
              </p>
            </div>
          </div>
        )}

        {/* 两栏布局 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 左侧：输入区 */}
          <div className="bg-white rounded-2xl shadow-sm p-6 min-h-[600px]">
            <InputPanel
              onSubmit={handleSubmit}
              loading={isLoading}
              hasAiKey={hasAiKey}
              customStyles={customStyles}
            />
          </div>

          {/* 右侧：预览区 */}
          <div className="bg-white rounded-2xl shadow-sm p-6 min-h-[600px]">
            <PreviewPanel
              html={finalHtml}
              loading={layoutLoading}
              hasImages={images.length > 0}
            />
          </div>
        </div>
      </main>

      {/* 设置面板 */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onSave={setSettings}
        customStyles={customStyles}
        onAddCustomStyle={addCustomStyle}
        onUpdateCustomStyle={updateCustomStyle}
        onRemoveCustomStyle={removeCustomStyle}
      />

      {/* 页脚 */}
      <footer className="text-center py-6 text-gray-500 text-sm">
        <p>SmartLayout - AI 图文排版工具</p>
        <p className="mt-1">
          支持 OpenAI、DeepSeek 等 AI 接口 · Unsplash / Pexels / Pixabay 图库 · 自定义排版风格
        </p>
      </footer>
    </div>
  );
}

export default App;
