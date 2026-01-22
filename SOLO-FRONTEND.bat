@echo off
title Frontend - Sistema de Emergencias
color 0A

echo.
echo ======================================================
echo   INICIANDO SOLO EL FRONTEND
echo ======================================================
echo.
echo NOTA: Este script solo inicia el frontend.
echo       El backend debe estar corriendo por separado.
echo.

REM Ir al directorio del cliente
cd /d "%~dp0client"

REM Verificar que estamos en el lugar correcto
if not exist "package.json" (
    echo [ERROR] No se encontro package.json
    pause
    exit /b 1
)

echo [OK] Directorio: %CD%
echo.

REM Ejecutar solo el frontend
echo Iniciando Vite (Frontend)...
echo.
echo Cuando veas "Local: http://localhost:5173/"
echo Abre tu navegador en esa direccion
echo.
echo Presiona Ctrl+C para detener
echo.
echo ======================================================
echo.

call npm run dev

pause
