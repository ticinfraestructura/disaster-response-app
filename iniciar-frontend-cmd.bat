@echo off
REM Script para iniciar frontend desde CMD (no afectado por políticas de PowerShell)
title Iniciando Frontend - Sistema de Emergencias
color 0A

echo ========================================
echo   Iniciando Frontend del Sistema
echo ========================================
echo.

REM Cambiar al directorio del cliente
cd /d "%~dp0client"

REM Verificar que estamos en el lugar correcto
if not exist "package.json" (
    echo ERROR: No se encontro package.json
    echo Asegurate de que este script este en la raiz del proyecto
    echo.
    pause
    exit /b 1
)

echo Directorio: %CD%
echo.

REM Verificar npm
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: npm no esta disponible
    echo Asegurate de que Node.js este instalado
    echo.
    pause
    exit /b 1
)

echo Verificando dependencias...
if not exist "node_modules" (
    echo Instalando dependencias...
    call npm install
    if %errorlevel% neq 0 (
        echo ERROR: Fallo la instalacion
        pause
        exit /b 1
    )
)

echo.
echo ========================================
echo   Iniciando servidor de desarrollo...
echo ========================================
echo.
echo Si aparece error de permisos (EPERM):
echo   - Cierra esta ventana
echo   - Clic derecho en este archivo
echo   - Selecciona "Ejecutar como administrador"
echo.
echo Presiona Ctrl+C para detener el servidor
echo.
echo ========================================
echo.

REM Ejecutar npm run dev
call npm run dev

REM Si llegamos aqui, el servidor se detuvo
echo.
echo Servidor detenido.
pause
