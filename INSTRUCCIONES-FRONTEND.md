# 🚀 Instrucciones para Iniciar el Frontend

## Problema
El frontend tiene un error de permisos (EPERM) con esbuild que requiere ejecutar como administrador.

## Solución: Ejecutar como Administrador

### Opción A: Usar el Script Batch (Recomendado)

1. **Clic derecho** en el archivo `iniciar-frontend.bat`
2. Selecciona **"Ejecutar como administrador"**
3. Espera a que se inicie el servidor
4. Abre http://localhost:5173 en tu navegador

### Opción B: PowerShell Manual

1. Presiona **Windows + X**
2. Selecciona **"Windows PowerShell (Administrador)"** o **"Terminal (Administrador)"**
3. Ejecuta estos comandos:

```powershell
cd c:\Cursor\disaster-response-app\client
npm run dev
```

4. Cuando veas el mensaje `Local: http://localhost:5173/`, abre tu navegador

## Estado Actual de los Servicios

✅ **MongoDB**: Corriendo en puerto 27017  
✅ **Backend**: Corriendo en http://localhost:5000  
⏳ **Frontend**: Necesita ejecutarse como administrador

## Verificar que Todo Funciona

Una vez que el frontend esté corriendo:

1. Abre http://localhost:5173 en tu navegador
2. Deberías ver la página de login
3. Si es la primera vez, ejecuta `npm run setup` para crear el usuario admin:
   - Email: `admin@demo.com`
   - Password: `admin123`

## Notas

- El error de permisos es común en Windows con antivirus activo
- Si el problema persiste, considera agregar una excepción en tu antivirus para la carpeta del proyecto
- El backend y MongoDB ya están funcionando correctamente
