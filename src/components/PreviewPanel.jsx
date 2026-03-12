/**
 * 预览区组件 - 优化版
 * 调整预览框高度，使复制按钮区独立显示
 */
import { useState } from 'react';
import { smartCopy } from '../utils/copyRichText';

function PreviewPanel({ html, loading, hasImages }) {
  const [copyStatus, setCopyStatus] = useState(null);

  const handleCopy = async () => {
    if (!html) return;

    const result = await smartCopy(html);
    if (result.success) {
      setCopyStatus('success');
      setTimeout(() => setCopyStatus(null), 2000);
    } else {
      setCopyStatus('error');
      setTimeout(() => setCopyStatus(null), 2000);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* 标题栏 */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold text-gray-800">预览</h2>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className="px-2 py-1 bg-gray-100 rounded">375px</span>
          <span>手机宽度</span>
        </div>
      </div>

      {/* 手机预览框 - 调整高度 */}
      <div className="flex-1 bg-gray-100 rounded-2xl p-3 overflow-hidden" style={{ maxHeight: '480px' }}>
        <div className="h-full bg-white rounded-xl shadow-lg overflow-auto">
          {/* 手机状态栏模拟 */}
          <div className="sticky top-0 bg-gray-50 px-4 py-2 flex items-center justify-between text-xs text-gray-500 border-b z-10">
            <span>9:41</span>
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 3C7.46 3 3.34 4.78.29 7.67c-.18.18-.29.43-.29.71 0 .28.11.53.29.71l2.48 2.48c.18.18.43.29.71.29.27 0 .52-.11.7-.28.79-.74 1.69-1.36 2.66-1.85.33-.16.56-.5.56-.9v-3.1c1.45-.48 3-.73 4.6-.73s3.15.25 4.6.73v3.1c0 .4.23.74.56.9.98.49 1.87 1.12 2.67 1.85.18.18.43.28.7.28.28 0 .53-.11.71-.29l2.48-2.48c.18-.18.29-.43.29-.71 0-.28-.11-.53-.29-.71C20.66 4.78 16.54 3 12 3z"/>
              </svg>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4z"/>
              </svg>
            </div>
          </div>

          {/* 内容区域 */}
          <div className="min-h-[400px]">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent mb-3"></div>
                <p className="text-gray-500 text-sm">AI 正在排版中...</p>
              </div>
            ) : html ? (
              <div
                dangerouslySetInnerHTML={{ __html: html }}
                className="preview-content"
              />
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                <svg className="w-14 h-14 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-sm">在左侧输入文本后点击「开始排版」</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 复制按钮区域 - 独立显示 */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <button
          onClick={handleCopy}
          disabled={!html || loading}
          className={`w-full py-3 rounded-xl font-medium transition-all ${
            !html || loading
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : copyStatus === 'success'
              ? 'bg-green-500 text-white'
              : copyStatus === 'error'
              ? 'bg-red-500 text-white'
              : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-md hover:shadow-lg'
          }`}
        >
          {copyStatus === 'success' ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              复制成功！
            </span>
          ) : copyStatus === 'error' ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              复制失败，请重试
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              一键复制 HTML
            </span>
          )}
        </button>

        <div className="mt-2 flex items-center justify-center gap-4 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            可粘贴到微信公众号
          </span>
          {hasImages && (
            <span className="flex items-center gap-1 text-green-600">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              含配图
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default PreviewPanel;
