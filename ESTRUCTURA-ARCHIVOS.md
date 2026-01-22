# 📁 Estructura Completa del Proyecto

## 📂 Raíz del Proyecto

```
disaster-response-app/
│
├── 📄 Archivos de Configuración
│   ├── .env                          # Variables de entorno (local)
│   ├── .env.example                  # Ejemplo de variables de entorno
│   ├── .gitignore                    # Archivos ignorados por Git
│   ├── package.json                  # Dependencias y scripts del backend
│   ├── package-lock.json             # Lock de dependencias backend
│   ├── netlify.toml                  # Configuración de Netlify
│   └── setup.js                      # Script para crear usuario admin
│
├── 📄 Scripts de Inicio
│   ├── EJECUTAR-FRONTEND.bat         # Script para iniciar frontend (Windows)
│   ├── SOLO-FRONTEND.bat              # Script solo frontend
│   ├── iniciar-frontend.bat          # Script alternativo
│   ├── iniciar-frontend-cmd.bat      # Script para CMD
│   ├── iniciar-frontend.ps1          # Script PowerShell
│   └── verificar-pwa.js              # Script para verificar PWA
│
├── 📚 Documentación
│   ├── README.md                     # Documentación principal
│   ├── QUICK_START.md                # Guía de inicio rápido
│   ├── BASES-DE-DATOS.md             # Documentación de bases de datos
│   ├── ESTRUCTURA-PROYECTO.md        # Estructura del proyecto
│   ├── FEATURES.md                   # Características
│   ├── REPORTE_ARQUITECTURA.md        # Reporte de arquitectura
│   ├── DOCUMENTACION_EJECUTIVA.md     # Documentación ejecutiva
│   ├── EJECUTAR-APLICACION.md        # Cómo ejecutar la app
│   ├── MANUAL_USUARIO_PARTE1.md      # Manual usuario (parte 1)
│   ├── MANUAL_USUARIO_PARTE2.md      # Manual usuario (parte 2)
│   ├── MANUAL_USUARIO_PARTE3.md      # Manual usuario (parte 3)
│   ├── INSTALACION-PWA.md            # Instalación PWA
│   ├── INSTALACION-MOVIL.md          # Instalación móvil
│   ├── PWA-FEATURES.md               # Características PWA
│   ├── CORRECCIONES-PWA.md           # Correcciones PWA
│   ├── OFFLINE-WRITE.md              # Escritura offline
│   ├── PRUEBA-OFFLINE.md             # Pruebas offline
│   ├── PRUEBA-RAPIDA-MOVIL.md        # Pruebas móviles
│   ├── GENERAR-ICONOS.md             # Generar iconos
│   ├── REPORTES-GUIA.md              # Guía de reportes
│   ├── SOLUCION-FRONTEND.md          # Solución problemas frontend
│   ├── SOLUCION-POLITICAS-WINDOWS.md # Solución políticas Windows
│   └── SOLUCION-RAPIDA.txt           # Solución rápida
│
├── 📂 .vscode/                       # Configuración VS Code
│   └── settings.json                 # Configuraciones del editor
│
├── 📂 .windsurf/                     # Configuración Windsurf
│   ├── rules/
│   │   └── codigo.md                 # Reglas de código
│   └── workflows/
│       └── experimental-change.md     # Workflows experimentales
│
├── 📂 server/                        # ⚙️ BACKEND
│   │
│   ├── index.js                      # Punto de entrada del servidor
│   │
│   ├── 📂 models/                    # Modelos de MongoDB (Mongoose)
│   │   ├── User.js                   # Modelo de Usuario
│   │   ├── Contractor.js              # Modelo de Contratista
│   │   ├── Shift.js                  # Modelo de Turno
│   │   ├── Task.js                    # Modelo de Tarea
│   │   ├── Notification.js            # Modelo de Notificación
│   │   ├── Inventory.js               # Modelo de Inventario
│   │   ├── Supplier.js                # Modelo de Proveedor
│   │   ├── Beneficiary.js             # Modelo de Beneficiario
│   │   └── Delivery.js                 # Modelo de Entrega
│   │
│   ├── 📂 routes/                    # Rutas de la API
│   │   ├── auth.js                    # Autenticación (login, register)
│   │   ├── users.js                   # Gestión de usuarios
│   │   ├── contractors.js             # Gestión de contratistas
│   │   ├── shifts.js                  # Gestión de turnos
│   │   ├── tasks.js                   # Gestión de tareas
│   │   ├── notifications.js           # Gestión de notificaciones
│   │   ├── reports.js                 # Generación de reportes
│   │   ├── whatsapp.js                # Configuración WhatsApp
│   │   ├── inventory.js               # Gestión de inventario
│   │   ├── suppliers.js               # Gestión de proveedores
│   │   ├── beneficiaries.js           # Gestión de beneficiarios
│   │   └── deliveries.js                # Gestión de entregas
│   │
│   ├── 📂 services/                  # Servicios del backend
│   │   ├── whatsappService.js         # Servicio de WhatsApp
│   │   └── notificationService.js     # Servicio de notificaciones
│   │
│   └── 📂 middleware/                 # Middleware
│       ├── auth.js                    # Autenticación JWT
│       └── validateId.js              # Validación de IDs
│
└── 📂 client/                        # 🎨 FRONTEND (React)
    │
    ├── index.html                     # HTML principal
    ├── package.json                  # Dependencias del frontend
    ├── package-lock.json             # Lock de dependencias
    ├── vite.config.js                 # Configuración de Vite
    ├── tailwind.config.js             # Configuración de TailwindCSS
    ├── postcss.config.js              # Configuración de PostCSS
    ├── generate-icons.html            # Generador de iconos PWA
    │
    ├── 📂 public/                    # Archivos públicos
    │   ├── icon.svg                   # Icono de la app
    │   ├── pwa-192x192.png            # Icono PWA 192x192
    │   ├── pwa-512x512.png            # Icono PWA 512x512
    │   ├── emergency-sync.html        # Página de sincronización
    │   ├── install-instructions.html  # Instrucciones de instalación
    │   └── rescue-tasks.html          # Página de rescate de tareas
    │
    ├── 📂 scripts/                    # Scripts auxiliares
    │   └── generate-pwa-icons.js      # Generador de iconos PWA
    │
    ├── 📂 dev-dist/                   # Archivos generados (dev)
    │   ├── registerSW.js              # Service Worker registration
    │   ├── sw.js                      # Service Worker
    │   └── workbox-47da91e0.js        # Workbox (PWA)
    │
    └── 📂 src/                        # Código fuente del frontend
        │
        ├── main.jsx                   # Punto de entrada React
        ├── App.jsx                    # Componente principal
        ├── index.css                  # Estilos globales
        │
        ├── 📂 pages/                  # Páginas de la aplicación
        │   ├── Login.jsx              # Página de login
        │   ├── Dashboard.jsx          # Dashboard principal
        │   ├── Users.jsx              # Gestión de usuarios
        │   ├── Contractors.jsx        # Gestión de contratistas
        │   ├── Shifts.jsx             # Gestión de turnos
        │   ├── Tasks.jsx              # Gestión de tareas
        │   ├── Notifications.jsx      # Historial de notificaciones
        │   ├── Reports.jsx            # Reportes básicos
        │   ├── ReportsAdvanced.jsx    # Reportes avanzados
        │   ├── Inventory.jsx          # Gestión de inventario
        │   ├── Suppliers.jsx          # Gestión de proveedores
        │   ├── Beneficiaries.jsx      # Gestión de beneficiarios
        │   ├── Deliveries.jsx         # Gestión de entregas
        │   └── WhatsAppConfig.jsx     # Configuración WhatsApp
        │
        ├── 📂 components/            # Componentes reutilizables
        │   ├── Layout.jsx              # Layout principal
        │   ├── OnlineStatus.jsx       # Indicador de estado online/offline
        │   ├── SyncIndicator.jsx      # Indicador de sincronización
        │   ├── SyncDebugPanel.jsx     # Panel de debug de sincronización
        │   ├── PWAInstallPrompt.jsx    # Prompt de instalación PWA
        │   ├── InstallButton.jsx       # Botón de instalación
        │   └── HeatmapChart.jsx       # Gráfico de mapa de calor
        │
        ├── 📂 lib/                    # Librerías y utilidades
        │   ├── api.js                  # Cliente API (Axios)
        │   ├── offlineDB.js            # Base de datos IndexedDB
        │   └── syncQueue.js            # Cola de sincronización offline
        │
        └── 📂 store/                  # State management (Zustand)
            └── useAuthStore.js        # Store de autenticación
```

---

## 📊 Resumen de Archivos

### Backend (Server)
- **1** archivo principal (`index.js`)
- **9** modelos de base de datos
- **12** rutas de API
- **2** servicios
- **2** middlewares

### Frontend (Client)
- **14** páginas
- **7** componentes reutilizables
- **3** librerías/utilidades
- **1** store (Zustand)

### Documentación
- **20+** archivos de documentación

### Scripts
- **5** scripts de inicio (Windows)
- **2** scripts de utilidad

---

## 🔑 Archivos Clave

### Configuración
- `.env` - Variables de entorno (crear desde `.env.example`)
- `package.json` (raíz) - Dependencias backend
- `client/package.json` - Dependencias frontend
- `vite.config.js` - Configuración Vite + PWA
- `tailwind.config.js` - Configuración TailwindCSS

### Puntos de Entrada
- `server/index.js` - Servidor Express
- `client/src/main.jsx` - Aplicación React
- `client/src/App.jsx` - Componente raíz React

### Base de Datos
- `server/models/*.js` - Modelos MongoDB
- `client/src/lib/offlineDB.js` - IndexedDB (PWA)

### Autenticación
- `server/middleware/auth.js` - Middleware JWT
- `client/src/store/useAuthStore.js` - Store de auth
- `server/routes/auth.js` - Rutas de autenticación

### Servicios
- `server/services/whatsappService.js` - WhatsApp
- `server/services/notificationService.js` - Notificaciones

---

## 📦 Dependencias Principales

### Backend
- Express - Servidor web
- Mongoose - ODM MongoDB
- JWT - Autenticación
- WhatsApp Web.js - Integración WhatsApp
- ExcelJS, PDFKit - Generación de reportes

### Frontend
- React 18 - Framework UI
- Vite - Build tool
- TailwindCSS - Estilos
- React Router - Navegación
- Zustand - State management
- Axios - HTTP client
- Recharts - Gráficos
- idb - IndexedDB wrapper

---

## 🚀 Scripts Disponibles

### Raíz del Proyecto
```bash
npm run dev          # Inicia backend + frontend
npm run server       # Solo backend
npm run client       # Solo frontend
npm run setup        # Crea usuario admin
npm run build        # Build del frontend
npm start            # Producción
```

### Cliente
```bash
cd client
npm run dev          # Servidor de desarrollo
npm run build        # Build producción
npm run preview      # Preview del build
```

---

**Última actualización**: 2024
