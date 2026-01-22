@echo off
chcp 65001 >nul
title Sistema de Emergencias - Frontend
color 0B

echo.
echo ======================================================
echo   SISTEMA DE GESTION DE EMERGENCIAS
echo   Iniciando Frontend...
echo ======================================================
echo.

REM Ir al directorio del cliente
cd /d "%~dp0client"

REM Verificar package.json
if not exist "package.json" (
    echo [ERROR] No se encontró package.json
    echo.
    echo Asegúrate de que este archivo esté en:
    echo c:\Cursor\disaster-response-app\
    echo.
    pause
    exit /b 1
)

echo [OK] Directorio: %CD%
echo.

REM Verificar Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js no está instalado o no está en el PATH
    echo.
    echo Por favor instala Node.js desde: https://nodejs.org
    echo.
    pause
    exit /b 1
)

REM Verificar npm
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm no está disponible
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js y npm están disponibles
echo.

REM Verificar dependencias
if not exist "node_modules" (
    echo [INFO] Instalando dependencias por primera vez...
    echo.
    call npm install
    if %errorlevel% neq 0 (
        echo.
        echo [ERROR] Falló la instalación de dependencias
        echo.
        pause
        exit /b 1
    )
    echo.
)

echo ======================================================
echo   Iniciando servidor de desarrollo...
echo ======================================================
echo.
echo Si aparece un error de permisos (EPERM):
echo   1. Cierra esta ventana
echo   2. Clic derecho en este archivo
echo   3. Selecciona "Ejecutar como administrador"
echo.
echo Presiona Ctrl+C para detener el servidor
echo.
echo ======================================================
echo.

REM Ejecutar
call npm run dev

echo.
echo Servidor detenido.
pause
