from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()

    # 收集控制台错误
    errors = []
    page.on("console", lambda msg: errors.append(f"[{msg.type}] {msg.text}") if msg.type == "error" else None)
    page.on("pageerror", lambda err: errors.append(f"[PAGE ERROR] {err}"))

    page.goto('http://localhost:5173/')
    page.wait_for_load_state('networkidle')

    # 截图
    page.screenshot(path='C:/Users/A/.newmax/workspace/smartlayout/screenshot.png', full_page=True)

    # 打印结果
    print("=== 控制台错误 ===")
    for err in errors:
        print(err)

    if not errors:
        print("没有发现控制台错误")

    print("\n=== 页面内容预览 ===")
    print(page.content()[:2000])

    browser.close()
