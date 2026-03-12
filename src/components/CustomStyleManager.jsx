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

    // 根据关键词匹配不同的排版风格
    if (lowerDesc.includes('简约') || lowerDesc.includes('简洁') || lowerDesc.includes('极简')) {
      stylePrompt = `你是一位专业的排版专家。请将用户提供的文本转换为简洁优雅的 HTML 排版。

排版要求：
1. 整体风格：简约、留白充足、干净清爽
2. 字体：使用系统默认无衬线字体，主标题 24px，正文 16px
3. 颜色：主色调为深灰 #333，次要文字 #666，背景纯白
4. 间距：段落间距适中，标题与正文有明显间隔
5. 强调：使用细线或浅色背景区分重点内容
6. 图片位置：根据内容自然插入配图，图片居中，宽度不超过 80%
7. 不使用复杂装饰，保持页面整洁

请直接输出 HTML 代码，不要包含 CSS 样式（使用内联样式）。`;
    } else if (lowerDesc.includes('科技') || lowerDesc.includes('科技感') || lowerDesc.includes('现代')) {
      stylePrompt = `你是一位专业的排版专家。请将用户提供的文本转换为现代科技风格的 HTML 排版。

排版要求：
1. 整体风格：科技感、现代、专业
2. 字体：使用系统默认无衬线字体，主标题加粗
3. 邢色：主色调为深蓝 #1a365d，强调色为科技蓝 #3182ce，背景浅灰 #f7fafc
4. 卡片式布局：内容使用圆角卡片包裹，带有轻微阴影
5. 数据和数字使用醒目颜色突出
6. 图片位置：根据内容插入配图，图片使用圆角效果
7. 适当使用渐变背景和分隔线

请直接输出 HTML 代码，不要包含 CSS 样式（使用内联样式）。`;
    } else if (lowerDesc.includes('文艺') || lowerDesc.includes('文艺风') || lowerDesc.includes('清新')) {
      stylePrompt = `你是一位专业的排版专家。请将用户提供的文本转换为文艺清新风格的 HTML 排版。

排版要求：
1. 整体风格：文艺、清新、温暖
2. 字体：使用衬线字体作为标题，正文使用无衬线字体
3. 邢色：主色调为暖灰 #4a5568，强调色为淡粉 #ed8936 或浅绿 #68d391，背景米白 #fffbeb
4. 引用内容使用特殊样式，如左边框或斜体
5. 标题使用装饰性元素，如小图标或分割线
6. 图片位置：根据内容自然插入配图，图片可以略微倾斜或带有柔和边框
7. 整体氛围温馨舒适

请直接输出 HTML 代码，不要包含 CSS 样式（使用内联样式）。`;
    } else if (lowerDesc.includes('商务') || lowerDesc.includes('正式') || lowerDesc.includes('企业')) {
      stylePrompt = `你是一位专业的排版专家。请将用户提供的文本转换为商务正式风格的 HTML 排版。

排版要求：
1. 整体风格：正式、专业、权威
2. 字体：使用系统默认无衬线字体，标题加粗
3. 颜色：主色调为深蓝 #2c5282 或深灰 #2d3748，背景纯白
4. 清晰的层级结构：大标题、小标题、正文分明
5. 重点内容使用加粗或深色背景突出
6. 图片位置：根据内容插入配图，图片居中对齐，宽度适中
7. 整体布局规整，适合正式场合

请直接输出 HTML 代码，不要包含 CSS 样式（使用内联样式）。`;
    } else if (lowerDesc.includes('活泼') || lowerDesc.includes('年轻') || lowerDesc.includes('活力')) {
      stylePrompt = `你是一位专业的排版专家。请将用户提供的文本转换为活泼年轻风格的 HTML 排版。

排版要求：
1. 整体风格：活泼、年轻、有活力
2. 字体：使用圆润的无衬线字体，标题可以加粗
3. 颜色：使用明亮活泼的颜色，如橙色 #f6ad55、青色 #4fd1c5、背景浅色 #fff5f5
4. 适当使用表情符号或小图标点缀
5. 重点内容使用彩色标签或高亮背景
6. 图片位置：根据内容插入配图，图片可以使用圆角或阴影效果
7. 整体氛围轻松愉快

请直接输出 HTML 代码，不要包含 CSS 样式（使用内联样式）。`;
    } else {
      // 默认风格：根据用户描述生成通用 Prompt
      stylePrompt = `你是一位专业的排版专家。请将用户提供的文本转换为精美的 HTML 排版。

用户期望的风格：${description}

排版要求：
1. 根据用户描述的风格特点进行排版设计
2. 字体：使用系统默认字体，标题和正文有明显区分
3. 颜色：选择符合风格特点的配色方案
4. 间距：段落之间有适当间隔，阅读舒适
5. 重点内容适当突出显示
6. 图片位置：根据内容自然插入配图，图片居中，宽度适中
7. 整体风格与用户描述一致

请直接输出 HTML 代码，不要包含 CSS 样式（使用内联样式）。`;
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
