# 🚀 CÓMO EJECUTAR LA APLICACIÓN

## 📁 Estructura del Proyecto

```
disaster-response-app/
│
├── 📁 server/              ← BACKEND (Node.js + Express + MongoDB)
│   ├── index.js            (Servidor principal - Puerto 5000)
│   ├── models/             (Modelos de base de datos)
│   ├── routes/             (Endpoints API REST)
│   ├── services/           (WhatsApp, Notificaciones)
│   └── middleware/         (Autenticación JWT)
│
├── 📁 client/              ← FRONTEND (React + Vite + TailwindCSS)
│   ├── src/
│   │   ├── pages/          (Páginas: Login, Dashboard, Tasks, etc.)
│   │   ├── components/     (Componentes reutilizables)
│   │   ├── lib/            (API client, Offline DB, Sync)
│   │   └── store/          (Estado global - Zustand)
│   └── public/             (Assets PWA)
│
└── 📄 package.json         (Scripts para ejecutar todo)
```

## ⚡ Pasos para Ejecutar

### 1️⃣ Instalar Dependencias

Abre una terminal en la raíz del proyecto y ejecuta:

```bash
# Instalar dependencias del backend
npm install

# Instalar dependencias del frontend
cd client
npm install
cd ..
```

**O usa el script todo-en-uno:**
```bash
npm run install-all
```

### 2️⃣ Verificar MongoDB

Asegúrate de que MongoDB esté corriendo:

```bash
# Windows - en otra terminal
mongod

# O verifica si ya está corriendo
# Debería estar en: mongodb://127.0.0.1:27017/disaster-response
```

### 3️⃣ Crear Usuario Administrador

```bash
npm run setup
```

Esto crea un usuario admin:
- **Email**: admin@demo.com
- **Password**: admin123

### 4️⃣ Ejecutar la Aplicación

**Opción A: Ejecutar todo junto (recomendado)**
```bash
npm run dev
```

Esto inicia:
- ✅ Backend en http://localhost:5000
- ✅ Frontend en http://localhost:5173

**Opción B: Ejecutar por separado**

Terminal 1 (Backend):
```bash
npm run server
```

Terminal 2 (Frontend):
```bash
npm run client
```

### 5️⃣ Acceder a la Aplicación

1. Abre tu navegador en: **http://localhost:5173**
2. Inicia sesión con:
   - Email: `admin@demo.com`
   - Password: `admin123`

## 🎯 Módulos Disponibles

Una vez dentro, verás estos módulos:

1. **📊 Dashboard** - Estadísticas y métricas
2. **👥 Usuarios** - Gestión de usuarios del sistema
3. **🔧 Contratistas** - Gestión de contratistas
4. **⏰ Turnos** - Organización de turnos de trabajo
5. **📋 Tareas** - Gestión de emergencias (envía WhatsApp automático)
6. **📱 WhatsApp** - Configuración de conexión WhatsApp
7. **🔔 Notificaciones** - Historial de notificaciones enviadas
8. **📦 Inventario** - Gestión de recursos
9. **🚚 Proveedores** - Gestión de proveedores
10. **👨‍👩‍👧 Beneficiarios** - Registro de afectados
11. **📦 Entregas** - Sistema de distribución
12. **📈 Reportes** - Reportes y análisis avanzados

## 🔧 Comandos Disponibles

```bash
# Desarrollo (backend + frontend simultáneamente)
npm run dev

# Solo backend
npm run server

# Solo frontend
npm run client

# Instalar todas las dependencias
npm run install-all

# Crear usuario admin
npm run setup

# Build para producción
npm run build

# Iniciar en producción
npm start
```

## ⚙️ Configuración

El archivo `.env` ya está configurado con:
- **Backend**: Puerto 5000
- **Frontend**: Puerto 5173
- **MongoDB**: mongodb://127.0.0.1:27017/disaster-response

Si necesitas cambiar algo, edita el archivo `.env` en la raíz.

## 🐛 Solución de Problemas

### ❌ Error: "Cannot connect to MongoDB"
**Solución**: Inicia MongoDB
```bash
mongod
```

### ❌ Error: "Port 5000 already in use"
**Solución**: Cambia el puerto en `.env`
```env
PORT=5001
```

### ❌ Error: "Module not found"
**Solución**: Instala las dependencias
```bash
npm install
cd client && npm install
```

### ❌ Frontend no carga
**Solución**: Verifica que el backend esté corriendo en el puerto 5000

## 📱 Configurar WhatsApp (Opcional)

1. Ve al menú **WhatsApp** en la aplicación
2. Haz clic en **Iniciar Conexión**
3. Escanea el código QR con tu WhatsApp
4. Espera la confirmación de conexión ✅

## ✅ Checklist de Ejecución

- [ ] Dependencias instaladas (`npm install` y `cd client && npm install`)
- [ ] MongoDB corriendo
- [ ] Usuario admin creado (`npm run setup`)
- [ ] Aplicación ejecutándose (`npm run dev`)
- [ ] Navegador abierto en http://localhost:5173
- [ ] Login exitoso con admin@demo.com

---

**¡Listo para gestionar emergencias! 🚨**
