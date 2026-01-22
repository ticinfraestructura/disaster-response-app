@echo off
echo ========================================
echo   Iniciando Frontend del Sistema
echo ========================================
echo.

REM Verificar que estamos en el directorio correcto
cd /d "%~dp0client"
if not exist "package.json" (
    echo ERROR: No se encontro package.json
    echo Asegurate de que este script este en la raiz del proyecto
    pause
    exit /b 1
)

echo Directorio actual: %CD%
echo.

REM Verificar que npm esta disponible
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: npm no esta disponible en el PATH
    echo Asegurate de que Node.js este instalado
    pause
    exit /b 1
)

echo Verificando dependencias...
if not exist "node_modules" (
    echo Las dependencias no estan instaladas. Instalando...
    call npm install
    if %errorlevel% neq 0 (
        echo ERROR: Fallo la instalacion de dependencias
        pause
        exit /b 1
    )
)

echo.
echo Iniciando servidor de desarrollo...
echo.
echo Si aparece un error de permisos (EPERM), cierra esta ventana
echo y ejecuta este script como Administrador (clic derecho -^> Ejecutar como administrador)
echo.
echo Presiona Ctrl+C para detener el servidor
echo.

call npm run dev

pause
