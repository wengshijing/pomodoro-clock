@echo off
cd /d "%~dp0"
npm run build
echo.
echo 构建完成! 现在启动应用...
echo.
npx electron .
pause
