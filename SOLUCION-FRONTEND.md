# 🔧 Solución para el Error "npm run dev no reconocido"

## Si el comando no se reconoce, verifica lo siguiente:

### 1. Verificar que estás en el directorio correcto

Abre PowerShell o CMD y ejecuta:

```powershell
cd c:\Cursor\disaster-response-app\client
```

Luego verifica que estás en el lugar correcto:

```powershell
dir package.json
```

Si no ves el archivo `package.json`, estás en el directorio incorrecto.

### 2. Verificar que npm está instalado

Ejecuta:

```powershell
npm --version
```

Si no funciona, Node.js no está instalado o no está en el PATH.

### 3. Verificar que las dependencias están instaladas

```powershell
cd c:\Cursor\disaster-response-app\client
dir node_modules
```

Si no existe la carpeta `node_modules`, instala las dependencias:

```powershell
npm install
```

### 4. Ejecutar el comando correctamente

Una vez en el directorio correcto:

```powershell
npm run dev
```

## Solución al Error de Permisos (EPERM)

Si ves el error `Error: spawn EPERM`, necesitas ejecutar como **Administrador**:

### Opción A: Usar el Script Batch

1. Ve a `c:\Cursor\disaster-response-app`
2. **Clic derecho** en `iniciar-frontend.bat`
3. Selecciona **"Ejecutar como administrador"**

### Opción B: PowerShell como Administrador

1. Presiona **Windows + X**
2. Selecciona **"Terminal (Administrador)"** o **"PowerShell (Administrador)"**
3. Ejecuta:

```powershell
cd c:\Cursor\disaster-response-app\client
npm run dev
```

## Comandos Completos (Copia y Pega)

Si estás en una terminal nueva, ejecuta estos comandos en orden:

```powershell
# 1. Ir al directorio del cliente
cd c:\Cursor\disaster-response-app\client

# 2. Verificar que estás en el lugar correcto
dir package.json

# 3. Verificar npm
npm --version

# 4. Si no hay node_modules, instalar dependencias
npm install

# 5. Ejecutar el servidor
npm run dev
```

## Verificar que Todo Funciona

Una vez que el servidor inicie, deberías ver algo como:

```
  VITE v4.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.x.x:5173/
```

Abre http://localhost:5173 en tu navegador.

## Estado de los Servicios

- ✅ **MongoDB**: Puerto 27017
- ✅ **Backend**: http://localhost:5000
- ⏳ **Frontend**: http://localhost:5173 (necesita ejecutarse)
