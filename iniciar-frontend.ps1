# Script para iniciar el frontend
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Iniciando Frontend del Sistema" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Cambiar al directorio del cliente
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$clientPath = Join-Path $scriptPath "client"

if (-not (Test-Path $clientPath)) {
    Write-Host "ERROR: No se encontro la carpeta 'client'" -ForegroundColor Red
    Write-Host "Ruta esperada: $clientPath" -ForegroundColor Yellow
    Read-Host "Presiona Enter para salir"
    exit 1
}

Set-Location $clientPath
Write-Host "Directorio actual: $(Get-Location)" -ForegroundColor Green
Write-Host ""

# Verificar package.json
if (-not (Test-Path "package.json")) {
    Write-Host "ERROR: No se encontro package.json" -ForegroundColor Red
    Write-Host "Asegurate de estar en el directorio correcto" -ForegroundColor Yellow
    Read-Host "Presiona Enter para salir"
    exit 1
}

# Verificar npm
try {
    $npmVersion = npm --version 2>&1
    Write-Host "npm version: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "ERROR: npm no esta disponible" -ForegroundColor Red
    Write-Host "Asegurate de que Node.js este instalado" -ForegroundColor Yellow
    Read-Host "Presiona Enter para salir"
    exit 1
}

# Verificar dependencias
if (-not (Test-Path "node_modules")) {
    Write-Host "Las dependencias no estan instaladas. Instalando..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: Fallo la instalacion de dependencias" -ForegroundColor Red
        Read-Host "Presiona Enter para salir"
        exit 1
    }
}

Write-Host ""
Write-Host "Iniciando servidor de desarrollo..." -ForegroundColor Cyan
Write-Host ""
Write-Host "Si aparece un error de permisos (EPERM)," -ForegroundColor Yellow
Write-Host "ejecuta este script como Administrador:" -ForegroundColor Yellow
Write-Host "  Clic derecho -> Ejecutar con PowerShell -> Como Administrador" -ForegroundColor Yellow
Write-Host ""
Write-Host "Presiona Ctrl+C para detener el servidor" -ForegroundColor Gray
Write-Host ""

# Ejecutar npm run dev
npm run dev
