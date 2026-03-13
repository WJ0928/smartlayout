@echo off
chcp 65001 >nul
echo ========================================
echo SmartLayout 代码更新推送脚本
echo ========================================
echo.

cd /d C:\Users\A\.newmax\workspace\smartlayout

echo [1/3] 检查修改的文件...
git status

echo.
echo [2/3] 请输入本次修改说明（按回车使用默认说明）：
set /p commit_msg=
if "%commit_msg%"=="" set commit_msg=更新代码

git add -A
git commit -m "%commit_msg%"

echo.
echo [3/3] 推送到 GitHub...
git push

echo.
echo ========================================
echo 推送完成！
echo GitHub: https://github.com/WJ0928/smartlayout
echo Vercel 会在 1-2 分钟内自动完成重新部署
echo 网址: https://smartlayout-j6ez.vercel.app/
echo ========================================
pause
