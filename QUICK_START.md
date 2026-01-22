# 🚀 Guía de Inicio Rápido

## Instalación en 5 minutos

### 1️⃣ Instalar dependencias

```bash
# Instalar dependencias del backend
npm install

# Instalar dependencias del frontend
cd client cd winds
npm install
cd ..
```

### 2️⃣ Configurar variables de entorno

Copiar el archivo de ejemplo y editarlo:

```bash
# Windows
copy .env.example .env

# Linux/Mac
cp .env.example .env
```

Editar `.env` con tus configuraciones (la configuración por defecto funciona para desarrollo local).

### 3️⃣ Iniciar MongoDB

Asegúrate de que MongoDB esté corriendo:

```bash
# Windows - abrir en otra terminal
mongod

# Linux/Mac
sudo systemctl start mongod
```

### 4️⃣ Crear usuario administrador

```bash
npm run setup
```

Esto creará un usuario admin con:
- **Email**: admin@demo.com
- **Password**: admin123

### 5️⃣ Iniciar la aplicación

```bash
npm run dev
```

Esto iniciará:
- Backend en http://localhost:5000
- Frontend en http://localhost:5173

### 6️⃣ Acceder a la aplicación

1. Abrir http://localhost:5173 en tu navegador
2. Iniciar sesión con las credenciales del admin
3. ¡Listo! 🎉

## Configuración de WhatsApp

1. Ir al menú **WhatsApp** (icono de mensaje)
2. Hacer clic en **Iniciar Conexión**
3. Escanear el código QR con tu WhatsApp
4. Esperar confirmación de conexión ✅

## Primeros pasos

### Crear un contratista

1. Ir a **Contratistas**
2. Clic en **Nuevo Contratista**
3. Llenar el formulario:
   - Nombre: Juan Pérez
   - Identificación: 1234567890
   - Teléfono: 3001234567 (tu número de WhatsApp para pruebas)
   - Email: juan@ejemplo.com
   - Especialidad: Electricista
4. Guardar

### Crear una tarea de emergencia

1. Ir a **Tareas**
2. Clic en **Nueva Tarea**
3. Llenar el formulario:
   - Título: Falla eléctrica en oficina principal
   - Descripción: Se reporta corte de energía en el segundo piso
   - Tipo: Falla Eléctrica
   - Prioridad: Alta
   - Ubicación: Calle 123 #45-67
   - Asignado a: Seleccionar el contratista creado
   - Fecha programada: Seleccionar fecha y hora
4. Guardar

**¡Se enviará automáticamente una notificación WhatsApp al contratista!** 📱

### Ver reportes

1. Ir a **Reportes**
2. Explorar el dashboard con estadísticas
3. Generar reportes personalizados
4. Exportar a Excel o PDF

## Estructura de roles

### 👨‍💼 Administrador
- Control total del sistema
- Gestión de usuarios
- Configuración de WhatsApp

### 👨‍🔧 Coordinador
- Gestión de tareas y contratistas
- Envío de notificaciones
- Generación de reportes

### 👁️ Visualizador
- Solo lectura
- Visualización de dashboard y reportes

## Comandos útiles

```bash
# Desarrollo (backend + frontend)
npm run dev

# Solo backend
npm run server

# Solo frontend
npm run client

# Crear usuario admin
npm run setup

# Build para producción
npm run build

# Iniciar en producción
npm start
```

## Solución rápida de problemas

### ❌ Error: Cannot connect to MongoDB
**Solución**: Asegúrate de que MongoDB esté corriendo
```bash
mongod
```

### ❌ Error: Port 5000 already in use
**Solución**: Cambiar el puerto en `.env`
```env
PORT=5001
```

### ❌ WhatsApp no se conecta
**Solución**: 
1. Eliminar carpeta `whatsapp-session`
2. Reiniciar el servidor
3. Generar nuevo código QR

### ❌ Notificaciones no se envían
**Solución**:
1. Verificar que WhatsApp esté conectado (menú WhatsApp)
2. Verificar formato de teléfono: `573001234567` (con código de país)
3. Probar con mensaje de prueba en configuración WhatsApp

## Recursos adicionales

- 📖 [README completo](README.md)
- 🔧 [Configuración avanzada](README.md#configuración-avanzada)
- 🐛 [Solución de problemas](README.md#solución-de-problemas)

## ¿Necesitas ayuda?

Revisa los logs en la consola donde ejecutaste `npm run dev` para más información sobre errores.

---

**¡Disfruta gestionando emergencias de manera eficiente!** 🚨
