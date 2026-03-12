/**
 * 设置面板组件
 */
import { useState, useEffect } from 'react';
import CustomStyleManager from './CustomStyleManager';

function SettingsModal({
  isOpen,
  onClose,
  settings,
  onSave,
  customStyles = [],
  onAddCustomStyle,
  onUpdateCustomStyle,
  onRemoveCustomStyle,
}) {
  const [localSettings, setLocalSettings] = useState(settings);

  // 当 settings prop 变化时同步更新
  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleChange = (key, value) => {
    setLocalSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSourceToggle = (source) => {
    const enabled = localSettings.enabledSources.includes(source);
    const newSources = enabled
      ? localSettings.enabledSources.filter((s) => s !== source)
      : [...localSettings.enabledSources, source];
    handleChange('enabledSources', newSources);
  };

  const handleSave = () => {
    onSave(localSettings);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 背景遮罩 */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      {/* 模态框 */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-auto">
        {/* 标题栏 */}
        <div className="sticky top-0 bg-white px-6 py-4 border-b flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">设置</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg
              className="w-5 h-5 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* 内容区 */}
        <div className="p-6 space-y-6">
          {/* AI 设置 */}
          <div>
            <h3 className="font-medium text-gray-800 mb-3">AI 设置</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  API Key <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={localSettings.apiKey}
                  onChange={(e) => handleChange('apiKey', e.target.value)}
                  placeholder="sk-..."
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Base URL
                </label>
                <input
                  type="text"
                  value={localSettings.baseUrl}
                  onChange={(e) => handleChange('baseUrl', e.target.value)}
                  placeholder="https://api.openai.com/v1"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="mt-1 text-xs text-gray-500">
                  支持 OpenAI、DeepSeek 等兼容接口
                </p>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  模型名称
                </label>
                <input
                  type="text"
                  value={localSettings.model}
                  onChange={(e) => handleChange('model', e.target.value)}
                  placeholder="gpt-3.5-turbo"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="mt-1 text-xs text-gray-500">
                  常用模型：gpt-3.5-turbo、gpt-4、deepseek-chat、qwen-plus 等
                </p>
              </div>
            </div>
          </div>

          {/* 图库设置 */}
          <div>
            <h3 className="font-medium text-gray-800 mb-3">图库设置</h3>
            <div className="space-y-4">
              {/* Unsplash */}
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-700">Unsplash</span>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={localSettings.enabledSources.includes('unsplash')}
                      onChange={() => handleSourceToggle('unsplash')}
                      className="w-4 h-4 text-blue-500 rounded focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-600">启用</span>
                  </label>
                </div>
                <input
                  type="password"
                  value={localSettings.unsplashKey}
                  onChange={(e) => handleChange('unsplashKey', e.target.value)}
                  placeholder="Access Key"
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Pexels */}
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-700">Pexels</span>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={localSettings.enabledSources.includes('pexels')}
                      onChange={() => handleSourceToggle('pexels')}
                      className="w-4 h-4 text-blue-500 rounded focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-600">启用</span>
                  </label>
                </div>
                <input
                  type="password"
                  value={localSettings.pexelsKey}
                  onChange={(e) => handleChange('pexelsKey', e.target.value)}
                  placeholder="API Key"
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Pixabay */}
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-700">Pixabay</span>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={localSettings.enabledSources.includes('pixabay')}
                      onChange={() => handleSourceToggle('pixabay')}
                      className="w-4 h-4 text-blue-500 rounded focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-600">启用</span>
                  </label>
                </div>
                <input
                  type="password"
                  value={localSettings.pixabayKey}
                  onChange={(e) => handleChange('pixabayKey', e.target.value)}
                  placeholder="API Key"
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* 自定义排版风格 */}
          <CustomStyleManager
            customStyles={customStyles}
            onAdd={onAddCustomStyle}
            onUpdate={onUpdateCustomStyle}
            onDelete={onRemoveCustomStyle}
          />

          {/* 获取 API Key 链接 */}
          <div className="text-sm text-gray-500">
            <p className="mb-2">获取 API Key：</p>
            <div className="space-y-1">
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-blue-500 hover:underline"
              >
                OpenAI API Keys
              </a>
              <a
                href="https://unsplash.com/developers"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-blue-500 hover:underline"
              >
                Unsplash Developers
              </a>
              <a
                href="https://www.pexels.com/api/"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-blue-500 hover:underline"
              >
                Pexels API
              </a>
              <a
                href="https://pixabay.com/api/docs/"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-blue-500 hover:underline"
              >
                Pixabay API
              </a>
            </div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="sticky bottom-0 bg-white px-6 py-4 border-t flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2 border rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
}

export default SettingsModal;
