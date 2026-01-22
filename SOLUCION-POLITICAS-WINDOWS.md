# 🔒 Solución para Políticas de Windows que Bloquean Comandos

## Problema
Windows está bloqueando la ejecución de scripts y comandos debido a políticas de seguridad.

## Solución 1: Cambiar Política de Ejecución (Recomendado)

### Paso 1: Abre PowerShell como Administrador
1. Presiona **Windows + X**
2. Selecciona **"Terminal (Administrador)"** o **"PowerShell (Administrador)"**

### Paso 2: Verifica la política actual
```powershell
Get-ExecutionPolicy -List
```

### Paso 3: Cambia la política para el usuario actual
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Cuando te pregunte si quieres continuar, escribe **Y** y presiona Enter.

### Paso 4: Verifica que cambió
```powershell
Get-ExecutionPolicy
```

Debería mostrar `RemoteSigned` o `Bypass`.

### Paso 5: Ahora ejecuta el frontend
```powershell
cd c:\Cursor\disaster-response-app\client
npm run dev
```

## Solución 2: Ejecutar Comando Específico sin Cambiar Política

Si no puedes cambiar la política, puedes ejecutar comandos individuales:

### Opción A: Bypass temporal para un comando
```powershell
powershell -ExecutionPolicy Bypass -Command "cd c:\Cursor\disaster-response-app\client; npm run dev"
```

### Opción B: Ejecutar desde CMD (no afectado por políticas de PowerShell)
1. Abre **CMD** (no PowerShell)
2. Ejecuta:
```cmd
cd c:\Cursor\disaster-response-app\client
npm run dev
```

## Solución 3: Usar CMD en lugar de PowerShell

CMD no tiene las mismas restricciones de políticas:

1. Presiona **Windows + R**
2. Escribe `cmd` y presiona Enter
3. Ejecuta:
```cmd
cd c:\Cursor\disaster-response-app\client
npm run dev
```

## Solución 4: Crear un Script .bat (No requiere políticas)

He creado un archivo `iniciar-frontend.bat` que puedes usar directamente.

1. Ve a `c:\Cursor\disaster-response-app`
2. **Doble clic** en `iniciar-frontend.bat`
3. Si aparece error de permisos, **clic derecho** -> **"Ejecutar como administrador"**

## Solución 5: Ejecutar Node directamente

Si npm no funciona, puedes ejecutar Vite directamente:

```powershell
cd c:\Cursor\disaster-response-app\client
.\node_modules\.bin\vite.cmd --host
```

O desde CMD:
```cmd
cd c:\Cursor\disaster-response-app\client
node_modules\.bin\vite.cmd --host
```

## Verificar que Node.js y npm funcionan

Antes de intentar ejecutar el frontend, verifica:

```powershell
node --version
npm --version
```

Si estos comandos no funcionan, Node.js no está instalado o no está en el PATH.

## Resumen de Comandos Rápidos

### Para CMD (más fácil, sin políticas):
```cmd
cd c:\Cursor\disaster-response-app\client
npm run dev
```

### Para PowerShell con bypass temporal:
```powershell
powershell -ExecutionPolicy Bypass -Command "cd c:\Cursor\disaster-response-app\client; npm run dev"
```

### Para cambiar política permanentemente (requiere admin):
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## Estado Actual

- ✅ MongoDB: Corriendo
- ✅ Backend: Corriendo en http://localhost:5000
- ⏳ Frontend: Necesita ejecutarse (bloqueado por políticas)
