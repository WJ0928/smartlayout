@echo off
echo ========================================
echo SmartLayout GitHub 推送脚本
echo ========================================
echo.

cd /d C:\Users\A\.newmax\workspace\smartlayout

echo [1/5] 检查 Git 状态...
git status

echo.
echo [2/5] 添加所有文件...
git add -A

echo.
echo [3/5] 创建提交...
git commit -m "Initial commit: SmartLayout AI图文排版工具"

echo.
echo [4/5] 设置远程仓库...
git remote remove origin 2>nul
git remote add origin https://github.com/WJ0928/smartlayout.git

echo.
echo [5/5] 推送到 GitHub...
git branch -M main
git push -u origin main

echo.
echo ========================================
echo 完成！请访问 https://github.com/WJ0928/smartlayout 确认
echo ========================================
pause
