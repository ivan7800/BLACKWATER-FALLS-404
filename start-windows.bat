@echo off
cd /d "%~dp0"
echo BLACKWATER FALLS 404 - Abre http://localhost:8080/ (Ctrl+C para detener).
where py >nul 2>nul
if not errorlevel 1 (
  py -3 -m http.server 8080 --bind 127.0.0.1
) else (
  python -m http.server 8080 --bind 127.0.0.1
)
if errorlevel 1 pause
