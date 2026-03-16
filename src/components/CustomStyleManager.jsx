/**
 * 自定义排版风格管理组件 - 简化版
 * 用户只需输入风格描述，AI 自动生成详细 Prompt
 */
import { useState } from 'react';

function CustomStyleManager({ customStyles, onAdd, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editingStyle, setEditingStyle] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [styleDescription, setStyleDescription] = useState('');

  // 开始创建新风格
  const handleCreate = () => {
    setStyleDescription('');
    setEditingStyle(null);
    setIsEditing(true);
  };

  // 开始编辑现有风格
  const handleEdit = (style) => {
    setStyleDescription(style.description || style.name);
    setEditingStyle(style.id);
    setIsEditing(true);
  };

  // 根据描述生成风格名称和 Prompt
  const generateStyleFromDescription = (description) => {
    // 从描述中提取关键词作为名称
    const name = description.length > 8
      ? description.substring(0, 8)
      : description;

    // 根据描述关键词生成对应的 Prompt
    const lowerDesc = description.toLowerCase();

    let stylePrompt = '';

    // 根据关键词匹配不同的排版风格 - 优化版：确保内容完整 + 微信兼容
    if (lowerDesc.includes('简约') || lowerDesc.includes('简洁') || lowerDesc.includes('极简')) {
      stylePrompt = `你是一位专业的排版专家。请将用户提供的文本转换为简洁优雅的 HTML 排版。

【重要规则】
1. 必须保留原文的**所有内容**，不能省略、删减或截断任何文字
2. 所有样式必须使用**内联CSS**（style属性），绝对不能使用<style>标签或外部CSS
3. 确保输出的HTML可以直接粘贴到微信公众号编辑器并保持样式

【排版要求】
- 整体容器：max-width:100%;padding:20px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#fff
- 主标题：font-size:24px;font-weight:300;color:#000;margin:24px 0;letter-spacing:1px
- 副标题：font-size:18px;color:#333;margin:20px 0 12px;font-weight:500
- 正文：font-size:15px;line-height:1.9;color:#333;margin:12px 0
- 引用块：border-left:2px solid #333;padding:12px 20px;background:#fafafa;margin:16px 0
- 重点内容：<strong style="font-weight:600">
- 整体风格：大量留白，干净清爽，无复杂装饰

【图片占位】
- 在适当位置插入 <img src="图片URL" style="width:100%;margin:20px 0;" />

【输出格式】
- 只输出HTML代码，不要任何解释或markdown代码块标记`;
    } else if (lowerDesc.includes('科技') || lowerDesc.includes('科技感') || lowerDesc.includes('现代')) {
      stylePrompt = `你是一位专业的排版专家。请将用户提供的文本转换为现代科技风格的 HTML 排版。

【重要规则】
1. 必须保留原文的**所有内容**，不能省略、删减或截断任何文字
2. 所有样式必须使用**内联CSS**（style属性），绝对不能使用<style>标签或外部CSS
3. 确保输出的HTML可以直接粘贴到微信公众号编辑器并保持样式

【排版要求】
- 整体容器：max-width:100%;padding:20px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#f7fafc
- 主标题：font-size:24px;font-weight:bold;color:#1a365d;margin:20px 0
- 副标题：font-size:18px;color:#2c5282;margin:20px 0 12px;font-weight:600
- 正文：font-size:15px;line-height:1.8;color:#2d3748;margin:12px 0
- 重点数字/数据：color:#3182ce;font-weight:600
- 卡片效果：border:1px solid #e2e8f0;border-radius:8px;padding:16px;margin:16px 0;background:#fff
- 引用块：border-left:3px solid #3182ce;padding:12px 16px;background:#ebf8ff;margin:16px 0

【图片占位】
- 在适当位置插入 <img src="图片URL" style="width:100%;margin:16px 0;border-radius:8px;" />

【输出格式】
- 只输出HTML代码，不要任何解释或markdown代码块标记`;
    } else if (lowerDesc.includes('文艺') || lowerDesc.includes('文艺风') || lowerDesc.includes('清新')) {
      stylePrompt = `你是一位专业的排版专家。请将用户提供的文本转换为文艺清新风格的 HTML 排版。

【重要规则】
1. 必须保留原文的**所有内容**，不能省略、删减或截断任何文字
2. 所有样式必须使用**内联CSS**（style属性），绝对不能使用<style>标签或外部CSS
3. 确保输出的HTML可以直接粘贴到微信公众号编辑器并保持样式

【排版要求】
- 整体容器：max-width:100%;padding:20px;font-family:Georgia,"Times New Roman",serif;background:#fffbeb
- 主标题：font-size:24px;font-weight:normal;color:#4a5568;margin:20px 0;text-align:center
- 副标题：font-size:18px;color:#718096;margin:20px 0 12px;font-style:italic
- 正文：font-size:15px;line-height:1.9;color:#4a5568;margin:12px 0
- 引用块：border-left:3px solid #ed8936;padding:12px 16px;background:#fffaf0;margin:16px 0;font-style:italic
- 重点内容：<strong style="color:#ed8936;font-weight:600">
- 分隔线：<div style="width:40px;height:1px;background:#ed8936;margin:20px auto;"></div>

【图片占位】
- 在适当位置插入 <img src="图片URL" style="width:100%;margin:16px 0;border-radius:4px;" />

【输出格式】
- 只输出HTML代码，不要任何解释或markdown代码块标记`;
    } else if (lowerDesc.includes('商务') || lowerDesc.includes('正式') || lowerDesc.includes('企业')) {
      stylePrompt = `你是一位专业的排版专家。请将用户提供的文本转换为商务正式风格的 HTML 排版。

【重要规则】
1. 必须保留原文的**所有内容**，不能省略、删减或截断任何文字
2. 所有样式必须使用**内联CSS**（style属性），绝对不能使用<style>标签或外部CSS
3. 确保输出的HTML可以直接粘贴到微信公众号编辑器并保持样式

【排版要求】
- 整体容器：max-width:100%;padding:20px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#fff
- 主标题：font-size:22px;font-weight:bold;color:#2c5282;margin:20px 0;border-bottom:2px solid #2c5282;padding-bottom:8px
- 副标题：font-size:17px;color:#2d3748;margin:20px 0 12px;font-weight:600
- 正文：font-size:15px;line-height:1.8;color:#2d3748;margin:12px 0
- 引用块：border-left:4px solid #2c5282;padding:12px 16px;background:#f7fafc;margin:16px 0
- 重点内容：<strong style="color:#2c5282;font-weight:600">

【图片占位】
- 在适当位置插入 <img src="图片URL" style="width:100%;margin:16px 0;" />

【输出格式】
- 只输出HTML代码，不要任何解释或markdown代码块标记`;
    } else if (lowerDesc.includes('活泼') || lowerDesc.includes('年轻') || lowerDesc.includes('活力')) {
      stylePrompt = `你是一位专业的排版专家。请将用户提供的文本转换为活泼年轻风格的 HTML 排版。

【重要规则】
1. 必须保留原文的**所有内容**，不能省略、删减或截断任何文字
2. 所有样式必须使用**内联CSS**（style属性），绝对不能使用<style>标签或外部CSS
3. 确保输出的HTML可以直接粘贴到微信公众号编辑器并保持样式

【排版要求】
- 整体容器：max-width:100%;padding:20px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#fff5f5
- 主标题：font-size:24px;font-weight:bold;color:#f6ad55;margin:20px 0;text-align:center
- 副标题：font-size:18px;color:#4fd1c5;margin:20px 0 12px;font-weight:600
- 正文：font-size:15px;line-height:1.8;color:#4a5568;margin:12px 0
- 引用块：border-left:4px solid #4fd1c5;padding:12px 16px;background:#ffffff;margin:16px 0;border-radius:0 8px 8px 0
- 重点内容：<strong style="color:#f6ad55;font-weight:600">
- 彩色标签：display:inline-block;padding:2px 8px;background:#fed7d7;color:#c53030;border-radius:4px;font-size:13px

【图片占位】
- 在适当位置插入 <img src="图片URL" style="width:100%;margin:16px 0;border-radius:12px;" />

【输出格式】
- 只输出HTML代码，不要任何解释或markdown代码块标记`;
    } else {
      // 默认风格：根据用户描述生成通用 Prompt
      stylePrompt = `你是一位专业的排版专家。请将用户提供的文本转换为精美的 HTML 排版。

用户期望的风格：${description}

【重要规则】
1. 必须保留原文的**所有内容**，不能省略、删减或截断任何文字
2. 所有样式必须使用**内联CSS**（style属性），绝对不能使用<style>标签或外部CSS
3. 确保输出的HTML可以直接粘贴到微信公众号编辑器并保持样式

【排版要求】
- 根据用户描述的风格特点进行排版设计
- 使用系统默认字体，标题和正文有明显区分
- 选择符合风格特点的配色方案
- 段落之间有适当间隔，阅读舒适
- 重点内容适当突出显示

【图片占位】
- 在适当位置插入 <img src="图片URL" style="width:100%;margin:16px 0;" />

【输出格式】
- 只输出HTML代码，不要任何解释或markdown代码块标记`;
    }

    return { name, prompt: stylePrompt };
  };

  // 保存风格
  const handleSave = () => {
    if (!styleDescription.trim()) {
      alert('请描述您想要的排版风格');
      return;
    }

    const { name, prompt } = generateStyleFromDescription(styleDescription.trim());

    if (editingStyle) {
      onUpdate(editingStyle, {
        name,
        description: styleDescription.trim(),
        prompt
      });
    } else {
      onAdd({
        name,
        description: styleDescription.trim(),
        prompt
      });
    }

    setIsEditing(false);
    setEditingStyle(null);
    setStyleDescription('');
  };

  // 取消编辑
  const handleCancel = () => {
    setIsEditing(false);
    setEditingStyle(null);
    setStyleDescription('');
  };

  return (
    <div className="border-t border-gray-200 pt-4 mt-4">
      <h3 className="font-medium text-gray-800 mb-3 flex items-center justify-between">
        <span>自定义排版风格</span>
        {!isEditing && (
          <button
            onClick={handleCreate}
            className="text-sm text-blue-500 hover:text-blue-600 flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            添加风格
          </button>
        )}
      </h3>

      {/* 编辑表单 - 简化版 */}
      {isEditing && (
        <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-3">
          <div>
            <label className="block text-sm text-gray-600 mb-1">描述您想要的风格 *</label>
            <textarea
              value={styleDescription}
              onChange={(e) => setStyleDescription(e.target.value)}
              placeholder="例如：简约科技风、文艺清新、商务正式、活泼年轻...

只需简单描述，系统会自动生成专业的排版 Prompt。"
              rows={3}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="mt-2 text-xs text-gray-500">
              💡 提示：描述越具体，排版效果越符合您的期望。支持的关键词：简约、科技、文艺、商务、活泼等
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={!styleDescription.trim()}
              className={`flex-1 py-2 rounded-lg transition-colors ${
                styleDescription.trim()
                  ? 'bg-blue-500 text-white hover:bg-blue-600'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              {editingStyle ? '保存修改' : '添加风格'}
            </button>
            <button
              onClick={handleCancel}
              className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {/* 已有的自定义风格列表 */}
      {!isEditing && customStyles.length > 0 && (
        <div className="space-y-2">
          {customStyles.map((style) => (
            <div
              key={style.id}
              className="flex items-center justify-between p-3 bg-purple-50 rounded-lg"
            >
              <div className="flex-1 min-w-0">
                <div className="font-medium text-purple-800 truncate">{style.name}</div>
                {style.description && (
                  <div className="text-sm text-purple-600 truncate">{style.description}</div>
                )}
              </div>
              <div className="flex gap-1 ml-2">
                <button
                  onClick={() => handleEdit(style)}
                  className="p-1.5 text-purple-600 hover:bg-purple-100 rounded transition-colors"
                  title="编辑"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`确定要删除风格「${style.name}」吗？`)) {
                      onDelete(style.id);
                    }
                  }}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors"
                  title="删除"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 无自定义风格提示 */}
      {!isEditing && customStyles.length === 0 && (
        <p className="text-sm text-gray-500 text-center py-4">
          暂无自定义风格，点击上方「添加风格」创建
        </p>
      )}
    </div>
  );
}

export default CustomStyleManager;
