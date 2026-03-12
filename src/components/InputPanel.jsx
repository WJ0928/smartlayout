/**
 * 文本输入区组件
 */
import { useState } from 'react';
import { getAllStyles } from '../utils/layoutPrompts';

function InputPanel({ onSubmit, loading, hasAiKey, customStyles = [] }) {
  const [text, setText] = useState('');
  const [style, setStyle] = useState('default');

  const handleSubmit = () => {
    if (text.trim() && onSubmit) {
      onSubmit(text, style);
    }
  };

  const wordCount = text.trim().length;

  // 合并预设和自定义风格
  const allStyles = getAllStyles(customStyles);

  return (
    <div className="flex flex-col h-full">
      {/* 标题栏 */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">文本输入</h2>
        <span className="text-sm text-gray-500">{wordCount} 字</span>
      </div>

      {/* 风格选择器 */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          排版风格
        </label>
        <div className="flex flex-wrap gap-2">
          {allStyles.map((s) => (
            <button
              key={s.id}
              onClick={() => setStyle(s.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                style === s.id
                  ? 'bg-blue-500 text-white'
                  : s.isCustom
                  ? 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              title={s.description}
            >
              {s.name}
              {s.isCustom && <span className="ml-1 text-xs">✨</span>}
            </button>
          ))}
        </div>
      </div>

      {/* 文本输入框 */}
      <div className="flex-1 mb-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="在此输入或粘贴您的文章内容...

支持纯文本或 Markdown 格式。

提示：
- 使用 # 表示标题
- 使用 **加粗** 表示重点
- 使用 > 表示引用"
          className="w-full h-full p-4 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-700 placeholder-gray-400"
        />
      </div>

      {/* 开始按钮 */}
      <button
        onClick={handleSubmit}
        disabled={loading || !text.trim()}
        className={`w-full py-3 rounded-xl font-medium transition-all ${
          loading || !text.trim()
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl'
        }`}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            正在处理...
          </span>
        ) : (
          '开始排版'
        )}
      </button>

      {/* 提示信息 */}
      {!hasAiKey && (
        <p className="mt-3 text-sm text-amber-600 text-center">
          请先点击右上角设置按钮配置 AI API Key
        </p>
      )}
    </div>
  );
}

export default InputPanel;
