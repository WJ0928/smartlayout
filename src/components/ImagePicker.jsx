/**
 * 图片选择器组件
 */
import { useState } from 'react';

function ImagePicker({
  images,
  selectedImages,
  onSelect,
  onInsert,
  loading,
  keywordLoading,
}) {
  const [expandedKeyword, setExpandedKeyword] = useState(null);

  if (!images || images.length === 0) {
    return null;
  }

  const isSelected = (imageId) => {
    return selectedImages.some((img) => img.id === imageId);
  };

  return (
    <div className="mt-6 border-t pt-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">智能配图</h3>
        {loading && (
          <span className="text-sm text-blue-500 flex items-center gap-1">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            搜索中...
          </span>
        )}
      </div>

      {/* 关键词列表 */}
      <div className="space-y-4">
        {images.map((item) => (
          <div key={item.keyword} className="border rounded-xl overflow-hidden">
            {/* 关键词标题 */}
            <button
              onClick={() =>
                setExpandedKeyword(
                  expandedKeyword === item.keyword ? null : item.keyword
                )
              }
              className="w-full px-4 py-3 bg-gray-50 flex items-center justify-between hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-700">{item.keyword}</span>
                <span className="text-sm text-gray-500">
                  {item.images.length} 张图片
                </span>
              </div>
              <svg
                className={`w-5 h-5 text-gray-400 transition-transform ${
                  expandedKeyword === item.keyword ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {/* 图片网格 */}
            {expandedKeyword === item.keyword && (
              <div className="p-4 grid grid-cols-3 gap-3">
                {item.images.map((img) => (
                  <button
                    key={img.id}
                    onClick={() => onSelect({ ...img, keyword: item.keyword })}
                    className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      isSelected(img.id)
                        ? 'border-blue-500 ring-2 ring-blue-200'
                        : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <img
                      src={img.thumbnail}
                      alt={item.keyword}
                      className="w-full h-full object-cover"
                    />
                    {isSelected(img.id) && (
                      <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center">
                        <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                          <svg
                            className="w-4 h-4 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                      </div>
                    )}
                    {/* 来源标签 */}
                    <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs py-1 text-center">
                      {img.source}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 操作按钮 */}
      {selectedImages.length > 0 && (
        <div className="mt-4 flex items-center gap-4">
          <span className="text-sm text-gray-600">
            已选择 {selectedImages.length} 张图片
          </span>
          <button
            onClick={onInsert}
            className="flex-1 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
          >
            插入排版
          </button>
        </div>
      )}
    </div>
  );
}

export default ImagePicker;
