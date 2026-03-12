# -*- coding: utf-8 -*-
"""
SmartLayout 应用全面测试脚本
"""
from playwright.sync_api import sync_playwright
import time
import os
import sys

# 设置输出编码
sys.stdout.reconfigure(encoding='utf-8')

# 创建截图目录
os.makedirs('/tmp/smartlayout_test', exist_ok=True)

def test_app():
    issues = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={'width': 1400, 'height': 900})
        page = context.new_page()

        # 收集控制台错误
        console_logs = []
        page.on('console', lambda msg: console_logs.append(f'{msg.type}: {msg.text}'))

        print("1. 访问应用首页...")
        try:
            page.goto('http://localhost:5173/', timeout=30000)
            page.wait_for_load_state('networkidle', timeout=15000)
            page.screenshot(path='/tmp/smartlayout_test/01_initial.png')
            print("   [OK] 首页加载成功")
        except Exception as e:
            issues.append(f"首页加载失败: {e}")
            print(f"   [FAIL] 首页加载失败: {e}")
            browser.close()
            return issues

        print("\n2. 检查页面主要元素...")
        try:
            # 检查标题
            title = page.locator('text=SmartLayout')
            if title.count() > 0:
                print("   [OK] 标题存在")
            else:
                issues.append("缺少标题")
                print("   [FAIL] 缺少标题")

            # 检查输入区域
            textarea = page.locator('textarea')
            if textarea.count() > 0:
                print("   [OK] 文本输入框存在")
            else:
                issues.append("缺少文本输入框")
                print("   [FAIL] 缺少文本输入框")

            # 检查风格选择器
            style_select = page.locator('select')
            if style_select.count() > 0:
                print("   [OK] 风格选择器存在")
            else:
                issues.append("缺少风格选择器")
                print("   [FAIL] 缺少风格选择器")

            # 检查开始排版按钮
            submit_btn = page.locator('button:has-text("开始排版")')
            if submit_btn.count() > 0:
                print("   [OK] 开始排版按钮存在")
            else:
                issues.append("缺少开始排版按钮")
                print("   [FAIL] 缺少开始排版按钮")

            # 检查设置按钮
            settings_btn = page.locator('button:has-text("设置")')
            if settings_btn.count() > 0:
                print("   [OK] 设置按钮存在")
            else:
                issues.append("缺少设置按钮")
                print("   [FAIL] 缺少设置按钮")

        except Exception as e:
            issues.append(f"元素检查失败: {e}")
            print(f"   [FAIL] 元素检查失败: {e}")

        print("\n3. 测试设置面板...")
        try:
            settings_btn = page.locator('button').filter(has_text='设置')
            if settings_btn.count() > 0:
                settings_btn.first.click()
                page.wait_for_timeout(500)
                page.screenshot(path='/tmp/smartlayout_test/02_settings_panel.png')

                # 检查设置面板内容
                modal_content = page.locator('[role="dialog"], .modal, [class*="modal"]').inner_text()
                print(f"   设置面板内容预览: {modal_content[:100]}...")

                # 检查各种输入框
                all_inputs = page.locator('input').all()
                print(f"   [OK] 找到 {len(all_inputs)} 个输入框")

                # 检查模型名称输入框
                model_input = page.locator('input[placeholder*="模型"], input[placeholder*="model"]')
                if model_input.count() > 0:
                    print("   [OK] 模型名称输入框存在")
                else:
                    issues.append("设置面板缺少模型名称输入框")
                    print("   [FAIL] 缺少模型名称输入框")

                # 检查自定义排版区域
                custom_style = page.locator('text=自定义排版, text=Custom')
                if custom_style.count() > 0:
                    print("   [OK] 自定义排版区域存在")
                else:
                    issues.append("设置面板缺少自定义排版区域")
                    print("   [FAIL] 缺少自定义排版区域")

                # 关闭设置面板
                page.keyboard.press('Escape')
                page.wait_for_timeout(300)

            else:
                issues.append("无法找到设置按钮")
        except Exception as e:
            issues.append(f"设置面板测试失败: {e}")
            print(f"   [FAIL] 设置面板测试失败: {e}")

        print("\n4. 测试风格选择...")
        try:
            style_select = page.locator('select').first
            if style_select.count() > 0:
                options = style_select.locator('option').all_inner_texts()
                print(f"   可用风格: {options}")

                expected_styles = ['默认', '杂志风', '简约风', '自定义']
                for style in expected_styles:
                    if any(style in opt for opt in options):
                        print(f"   [OK] {style}风格存在")
                    else:
                        issues.append(f"缺少{style}风格选项")
                        print(f"   [FAIL] 缺少{style}风格选项")
        except Exception as e:
            issues.append(f"风格选择测试失败: {e}")

        print("\n5. 检查预览区域...")
        try:
            # 查找预览框架（模拟手机屏幕）
            preview_frame = page.locator('[class*="preview"], [class*="phone"]')
            if preview_frame.count() > 0:
                print("   [OK] 预览区域存在")
                page.screenshot(path='/tmp/smartlayout_test/03_preview.png')
            else:
                issues.append("缺少预览区域")
                print("   [FAIL] 缺少预览区域")

            # 检查复制按钮
            copy_btn = page.locator('button:has-text("复制"), button:has-text("copy")')
            if copy_btn.count() > 0:
                print("   [OK] 复制按钮存在")
            else:
                issues.append("缺少复制按钮")
                print("   [FAIL] 缺少复制按钮")

        except Exception as e:
            issues.append(f"预览区域检查失败: {e}")

        print("\n6. 测试输入和按钮交互...")
        try:
            textarea = page.locator('textarea').first
            if textarea.count() > 0:
                test_text = "# 测试标题\n\n这是测试内容。"
                textarea.fill(test_text)
                page.wait_for_timeout(300)
                print("   [OK] 文本输入成功")
                page.screenshot(path='/tmp/smartlayout_test/04_text_input.png')

                # 点击开始排版按钮（会因为没有API Key而失败，但可以测试按钮是否工作）
                submit_btn = page.locator('button:has-text("开始排版")')
                if submit_btn.count() > 0:
                    submit_btn.first.click()
                    page.wait_for_timeout(2000)
                    page.screenshot(path='/tmp/smartlayout_test/05_after_click.png')
                    print("   [OK] 按钮点击成功")

                    # 检查是否有错误提示（预期会有，因为没有配置API）
                    error_visible = page.locator('text=请先配置, text=API Key, .error, [class*="error"]').count()
                    if error_visible > 0:
                        print("   [OK] 正确显示配置提示")
                    else:
                        print("   [INFO] 没有显示配置提示（可能需要检查）")

        except Exception as e:
            issues.append(f"交互测试失败: {e}")
            print(f"   [FAIL] 交互测试失败: {e}")

        print("\n7. 检查控制台错误...")
        errors = [log for log in console_logs if 'error' in log.lower()]
        if errors:
            for err in errors[:5]:
                issues.append(f"控制台错误: {err}")
                print(f"   [ERROR] {err}")
        else:
            print("   [OK] 没有控制台错误")

        print("\n8. 检查响应式布局...")
        try:
            # 测试不同屏幕尺寸
            sizes = [
                {'width': 768, 'height': 1024, 'name': 'tablet'},
                {'width': 375, 'height': 667, 'name': 'mobile'},
            ]
            for size in sizes:
                page.set_viewport_size(size)
                page.wait_for_timeout(300)
                page.screenshot(path=f'/tmp/smartlayout_test/06_{size["name"]}.png')

            # 恢复桌面尺寸
            page.set_viewport_size({'width': 1400, 'height': 900})
            print("   [OK] 响应式测试完成")
        except Exception as e:
            issues.append(f"响应式测试失败: {e}")

        # 最终截图
        page.screenshot(path='/tmp/smartlayout_test/07_final.png')

        browser.close()

    return issues

if __name__ == '__main__':
    print("=" * 60)
    print("SmartLayout 应用测试开始")
    print("=" * 60)

    issues = test_app()

    print("\n" + "=" * 60)
    print("测试完成！发现的问题：")
    print("=" * 60)

    if issues:
        for i, issue in enumerate(issues, 1):
            print(f"{i}. {issue}")
    else:
        print("没有发现明显问题！")

    print("\n截图已保存到 /tmp/smartlayout_test/ 目录")
