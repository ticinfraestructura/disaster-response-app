# 📐 ESTRUCTURA DEL PROYECTO

## 🎯 Visión General

Este proyecto está organizado en **2 partes principales**: **Backend** y **Frontend**, completamente separadas.

```
disaster-response-app/
│
├── 📁 server/          ← BACKEND (API REST)
├── 📁 client/          ← FRONTEND (Aplicación Web)
│
├── 📄 package.json     (Scripts y dependencias del backend)
├── 📄 .env             (Variables de entorno)
└── 📄 README.md        (Documentación principal)
```

---

## 🔧 BACKEND (`/server`)

### Propósito
API REST que maneja:
- Autenticación y autorización
- Operaciones CRUD de todas las entidades
- Integración con WhatsApp
- Generación de reportes
- Base de datos MongoDB

### Estructura Detallada

```
server/
│
├── 📄 index.js                    ← PUNTO DE ENTRADA
│   └── Configura Express, MongoDB, rutas
│
├── 📁 models/                     ← MODELOS DE BASE DE DATOS
│   ├── User.js                    (Usuarios del sistema)
│   ├── Contractor.js              (Contratistas)
│   ├── Shift.js                   (Turnos de trabajo)
│   ├── Task.js                    (Tareas/Emergencias)
│   ├── Notification.js            (Historial de notificaciones)
│   ├── Inventory.js               (Inventario)
│   ├── Supplier.js                (Proveedores)
│   ├── Beneficiary.js             (Beneficiarios)
│   └── Delivery.js                (Entregas)
│
├── 📁 routes/                     ← RUTAS API
│   ├── auth.js                    POST /api/auth/login, /register
│   ├── users.js                   CRUD /api/users
│   ├── contractors.js             CRUD /api/contractors
│   ├── shifts.js                  CRUD /api/shifts
│   ├── tasks.js                   CRUD /api/tasks
│   ├── notifications.js           GET /api/notifications
│   ├── reports.js                 GET /api/reports/*
│   ├── whatsapp.js                GET/POST /api/whatsapp/*
│   ├── inventory.js               CRUD /api/inventory
│   ├── suppliers.js               CRUD /api/suppliers
│   ├── beneficiaries.js           CRUD /api/beneficiaries
│   └── deliveries.js              CRUD /api/deliveries
│
├── 📁 services/                   ← LÓGICA DE NEGOCIO
│   ├── whatsappService.js         (Conexión y envío WhatsApp)
│   └── notificationService.js     (Gestión de notificaciones)
│
└── 📁 middleware/                 ← MIDDLEWARE
    ├── auth.js                    (Verificación JWT)
    └── validateId.js              (Validación de IDs MongoDB)
```

### Tecnologías Backend
- **Node.js** + **Express** - Servidor web
- **MongoDB** + **Mongoose** - Base de datos
- **JWT** - Autenticación
- **WhatsApp Web.js** - Integración WhatsApp
- **ExcelJS** + **PDFKit** - Generación de reportes

### Endpoints Principales

```
POST   /api/auth/login              Iniciar sesión
POST   /api/auth/register           Registrar usuario
GET    /api/auth/me                 Usuario actual

GET    /api/users                   Listar usuarios
POST   /api/users                   Crear usuario
PUT    /api/users/:id               Actualizar usuario
DELETE /api/users/:id               Eliminar usuario

GET    /api/contractors            Listar contratistas
POST   /api/contractors            Crear contratista
PUT    /api/contractors/:id        Actualizar contratista
DELETE /api/contractors/:id        Eliminar contratista

GET    /api/tasks                   Listar tareas
POST   /api/tasks                   Crear tarea (envía WhatsApp)
PUT    /api/tasks/:id               Actualizar tarea
DELETE /api/tasks/:id               Eliminar tarea

GET    /api/whatsapp/status         Estado de conexión
GET    /api/whatsapp/qr             Obtener código QR
POST   /api/whatsapp/reconnect      Reconectar

GET    /api/reports/dashboard       Estadísticas dashboard
POST   /api/reports/export/tasks/excel  Exportar Excel
POST   /api/reports/export/tasks/pdf    Exportar PDF
```

---

## 🎨 FRONTEND (`/client`)

### Propósito
Aplicación web React que proporciona:
- Interfaz de usuario completa
- Gestión de todas las entidades
- Dashboard con estadísticas
- PWA con capacidades offline
- Sincronización de datos

### Estructura Detallada

```
client/
│
├── 📄 index.html                   ← HTML principal
├── 📄 vite.config.js               (Configuración Vite + PWA)
├── 📄 tailwind.config.js           (Configuración TailwindCSS)
│
├── 📁 public/                      ← ARCHIVOS ESTÁTICOS
│   ├── icon.svg                    (Icono PWA)
│   ├── pwa-192x192.png            (Icono 192x192)
│   ├── pwa-512x512.png            (Icono 512x512)
│   └── *.html                      (Páginas PWA)
│
└── 📁 src/                         ← CÓDIGO FUENTE
    │
    ├── 📄 main.jsx                 ← PUNTO DE ENTRADA
    │   └── Renderiza App.jsx
    │
    ├── 📄 App.jsx                  ← COMPONENTE PRINCIPAL
    │   └── Define rutas y layout
    │
    ├── 📁 pages/                   ← PÁGINAS/VIEWS
    │   ├── Login.jsx               (Página de login)
    │   ├── Dashboard.jsx           (Dashboard principal)
    │   ├── Users.jsx               (Gestión de usuarios)
    │   ├── Contractors.jsx        (Gestión de contratistas)
    │   ├── Shifts.jsx              (Gestión de turnos)
    │   ├── Tasks.jsx                (Gestión de tareas)
    │   ├── Notifications.jsx       (Historial notificaciones)
    │   ├── ReportsAdvanced.jsx    (Reportes avanzados)
    │   ├── WhatsAppConfig.jsx     (Configuración WhatsApp)
    │   ├── Inventory.jsx           (Gestión de inventario)
    │   ├── Suppliers.jsx           (Gestión de proveedores)
    │   ├── Beneficiaries.jsx      (Gestión de beneficiarios)
    │   └── Deliveries.jsx         (Gestión de entregas)
    │
    ├── 📁 components/              ← COMPONENTES REUTILIZABLES
    │   ├── Layout.jsx              (Layout principal con sidebar)
    │   ├── OnlineStatus.jsx        (Indicador de conexión)
    │   ├── InstallButton.jsx       (Botón instalar PWA)
    │   ├── SyncIndicator.jsx       (Indicador de sincronización)
    │   ├── SyncDebugPanel.jsx      (Panel debug sincronización)
    │   ├── PWAInstallPrompt.jsx    (Prompt instalación PWA)
    │   └── HeatmapChart.jsx        (Gráfico de calor)
    │
    ├── 📁 lib/                     ← UTILIDADES Y HELPERS
    │   ├── api.js                  (Cliente HTTP - Axios)
    │   ├── offlineDB.js            (Base de datos offline - IndexedDB)
    │   └── syncQueue.js            (Cola de sincronización)
    │
    ├── 📁 store/                   ← ESTADO GLOBAL
    │   └── useAuthStore.js         (Store Zustand - Autenticación)
    │
    └── 📄 index.css                (Estilos globales + Tailwind)
```

### Tecnologías Frontend
- **React 18** - Framework UI
- **Vite** - Build tool y dev server
- **TailwindCSS** - Estilos
- **React Router** - Navegación
- **Zustand** - State management
- **Axios** - HTTP client
- **Recharts** - Gráficos
- **React Hook Form** - Formularios
- **Vite PWA Plugin** - Capacidades PWA
- **IndexedDB** - Base de datos offline

### Características Frontend

#### 🔄 PWA (Progressive Web App)
- ✅ Instalable en móviles y desktop
- ✅ Funciona offline
- ✅ Sincronización automática cuando vuelve online
- ✅ Service Worker para cache

#### 📱 Responsive Design
- ✅ Diseño adaptativo (móvil, tablet, desktop)
- ✅ TailwindCSS para estilos

#### 🔐 Autenticación
- ✅ Login con JWT
- ✅ Protección de rutas
- ✅ Roles y permisos

---

## 🔄 Flujo de Datos

```
┌─────────────┐
│   Usuario   │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│  Frontend       │  React App (localhost:5173)
│  (client/)      │
└──────┬──────────┘
       │ HTTP Requests (Axios)
       │
       ▼
┌─────────────────┐
│  Backend        │  Express API (localhost:5000)
│  (server/)      │
└──────┬──────────┘
       │
       ├──► MongoDB (Base de datos)
       │
       └──► WhatsApp Web.js (Notificaciones)
```

---

## 📦 Dependencias Principales

### Backend (`package.json`)
```json
{
  "express": "^4.18.2",           // Servidor web
  "mongoose": "^7.5.0",           // ODM MongoDB
  "jsonwebtoken": "^9.0.2",       // JWT
  "whatsapp-web.js": "^1.23.0",  // WhatsApp
  "exceljs": "^4.3.0",           // Excel
  "pdfkit": "^0.13.0"            // PDF
}
```

### Frontend (`client/package.json`)
```json
{
  "react": "^18.2.0",            // Framework UI
  "react-router-dom": "^6.16.0", // Routing
  "zustand": "^4.4.1",           // State
  "axios": "^1.5.0",             // HTTP
  "recharts": "^2.8.0",          // Gráficos
  "tailwindcss": "^3.3.3"        // CSS
}
```

---

## 🚀 Scripts Disponibles

### En la raíz (`package.json`)
```bash
npm run dev          # Ejecuta backend + frontend
npm run server       # Solo backend
npm run client       # Solo frontend
npm run install-all  # Instala todas las dependencias
npm run setup        # Crea usuario admin
npm run build        # Build del frontend
npm start            # Producción
```

### En `/client` (`client/package.json`)
```bash
npm run dev          # Dev server (Vite)
npm run build        # Build producción
npm run preview      # Preview del build
```

---

## 🔐 Seguridad

### Backend
- ✅ Autenticación JWT
- ✅ Bcrypt para contraseñas
- ✅ Validación de datos (express-validator)
- ✅ Control de acceso por roles (RBAC)
- ✅ CORS configurado

### Frontend
- ✅ Protección de rutas
- ✅ Tokens JWT en localStorage
- ✅ Validación de formularios
- ✅ Manejo de errores

---

## 📊 Base de Datos

### MongoDB Collections
1. **users** - Usuarios del sistema
2. **contractors** - Contratistas
3. **shifts** - Turnos
4. **tasks** - Tareas/Emergencias
5. **notifications** - Historial notificaciones
6. **inventory** - Inventario
7. **suppliers** - Proveedores
8. **beneficiaries** - Beneficiarios
9. **deliveries** - Entregas

### Conexión
```
mongodb://127.0.0.1:27017/disaster-response
```

---

## 🎯 Próximos Pasos

1. ✅ Ejecutar `npm run install-all`
2. ✅ Ejecutar `npm run setup` (crear admin)
3. ✅ Ejecutar `npm run dev`
4. ✅ Abrir http://localhost:5173
5. ✅ Login con admin@demo.com / admin123

---

**📝 Esta estructura está optimizada para desarrollo y producción**
