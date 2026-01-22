# 📱 Progressive Web App (PWA) - Funcionalidades

## ✅ Implementación Completada

Tu Sistema de Gestión de Emergencias ahora es una **Progressive Web App** completa con capacidades offline.

---

## 🎯 Características Implementadas

### 1. **Instalación como App Nativa** ✅

La aplicación se puede instalar en cualquier dispositivo:

- **Desktop:** Windows, macOS, Linux
- **Móvil:** Android, iOS (Safari)
- **Tablet:** iPad, Android tablets

**Cómo instalar:**
1. Abre la app en el navegador
2. Busca el botón "Instalar" o el ícono ⬇️
3. Haz clic en "Instalar"
4. La app aparecerá en tu pantalla de inicio/escritorio

---

### 2. **Modo Offline Completo** ✅

La aplicación funciona **sin conexión a internet**.

**Funcionalidades offline:**
- ✅ Ver Dashboard con gráficos analytics
- ✅ Ver lista de tareas
- ✅ Ver contratistas
- ✅ Ver beneficiarios
- ✅ Ver inventario
- ✅ Ver entregas
- ✅ Ver proveedores
- ✅ Navegar entre secciones

**Cómo funciona:**
1. La primera vez que visitas cada sección con internet, se guarda en cache
2. Si se pierde la conexión, puedes seguir viendo los datos guardados
3. Cuando vuelve internet, los datos se actualizan automáticamente

---

### 3. **Cache Inteligente** ✅

**Estrategias implementadas:**

#### Network First (Prioridad Red)
- **Uso:** APIs de datos (tasks, contractors, etc.)
- **Comportamiento:**
  1. Intenta obtener datos del servidor
  2. Si falla o tarda > 10s, usa cache
  3. Guarda respuesta en cache para futuro uso

#### Cache First (Prioridad Cache)
- **Uso:** Fuentes, iconos, assets estáticos
- **Comportamiento:**
  1. Busca primero en cache
  2. Si no existe, descarga del servidor
  3. Guarda en cache por 1 año

---

### 4. **Indicador de Estado** ✅

**Ubicación:** Esquina inferior derecha

**Estados:**

🟢 **Online (Verde)**
```
┌─────────────┐
│ 🌐 Online   │
└─────────────┘
```
- Hover muestra estadísticas de cache
- Indica que hay conexión activa

🟡 **Offline (Amarillo)**
```
┌──────────────────────────┐
│ ⚠️ Modo Offline          │
│ Sin conexión a internet │
│                         │
│ Datos disponibles:      │
│ 📋 45 tareas           │
│ 👷 12 contratistas     │
│ 👥 89 beneficiarios    │
└──────────────────────────┘
```
- Siempre visible
- Muestra datos disponibles offline
- Avisa que cambios se sincronizarán

---

### 5. **Almacenamiento Local (IndexedDB)** ✅

**Base de datos en el navegador:**

| Store | Contenido | Capacidad |
|-------|-----------|-----------|
| `tasks` | Tareas de emergencia | 100 items |
| `contractors` | Contratistas | 100 items |
| `beneficiaries` | Beneficiarios | 100 items |
| `inventory` | Items de inventario | 100 items |
| `deliveries` | Entregas | 100 items |
| `suppliers` | Proveedores | 100 items |
| `dashboard` | Datos del dashboard | 50 items |
| `analytics` | Datos analytics | 50 items |

**Expiración de cache:**
- Datos API: 5-10 minutos
- Fuentes/Assets: 1 año
- Dashboard: Se actualiza cada 30s (si hay internet)

---

### 6. **Service Worker Automático** ✅

**Generado por Vite PWA Plugin**

**Funciones:**
- ✅ Intercepta todas las peticiones de red
- ✅ Decide usar cache o servidor
- ✅ Actualiza cache automáticamente
- ✅ Pre-cachea archivos críticos

**Archivos pre-cacheados:**
```
- index.html
- *.js (todos los JavaScript)
- *.css (todos los estilos)
- *.png, *.svg (iconos e imágenes)
- *.woff2 (fuentes)
```

---

### 7. **Manifest Web App** ✅

**Configuración de la app instalada:**

```json
{
  "name": "Sistema de Gestión de Emergencias",
  "short_name": "Emergencias",
  "description": "Sistema integral para gestión de emergencias",
  "theme_color": "#3b82f6",
  "background_color": "#ffffff",
  "display": "standalone",
  "start_url": "/"
}
```

**Características:**
- ✅ Pantalla de splash personalizada
- ✅ Color de tema azul (#3b82f6)
- ✅ Sin barra de navegador (standalone)
- ✅ Iconos en múltiples tamaños

---

## 🚀 Cómo Usar

### Primera Vez (Con Internet)

1. **Abrir la app:** `http://localhost:5173`
2. **Navega por todas las secciones** para guardar datos en cache
3. **Instala la app** (botón superior o navegador)

### Trabajar Offline

1. **Desconecta internet** o entra a zona sin señal
2. **Abre la app** (si instalada) o desde navegador
3. **Trabaja normalmente** - verás datos cacheados
4. **Reconecta internet** - datos se actualizan automáticamente

---

## 🔧 Archivos Creados

### Backend
Ningún cambio necesario - funciona con tu API actual

### Frontend

**Configuración:**
```
client/
├── vite.config.js ................. Configuración PWA
├── public/
│   ├── icon.svg ................... Icono principal
│   └── pwa-512x512.png ............ Icono instalación
└── generate-icons.html ............ Generador de iconos
```

**Código PWA:**
```
client/src/
├── lib/
│   ├── offlineDB.js ............... IndexedDB manager
│   └── api.js ..................... API con cache offline
├── components/
│   ├── OnlineStatus.jsx ........... Indicador online/offline
│   └── PWAInstallPrompt.jsx ....... Botón de instalación
└── App.jsx ........................ Integración PWA
```

---

## 📊 Monitoreo y Debug

### Consola del Navegador

**Mensajes de PWA:**
```javascript
✅ Base de datos offline inicializada
✅ Datos guardados en cache: tasks
📦 Usando datos del cache: contractors
⚠️ Conexión perdida - Modo offline activado
✅ Conexión restaurada
```

### DevTools (F12)

**Application Tab:**
1. **Service Workers** - Ver estado del SW
2. **Storage > IndexedDB** - Ver datos cacheados
3. **Cache Storage** - Ver archivos cacheados
4. **Manifest** - Ver configuración PWA

**Simular Offline:**
1. F12 → Network tab
2. Dropdown "Online" → "Offline"
3. Recargar página

---

## 🎯 Escenarios de Uso

### Escenario 1: Zona de Desastre
```
Usuario en terreno → Se cae la red
  ↓
App sigue funcionando offline
  ↓
Puede ver:
- Dashboard con estadísticas
- Lista de tareas asignadas
- Datos de beneficiarios
- Inventario disponible
  ↓
Regresa a zona con señal
  ↓
Datos se actualizan automáticamente
```

### Escenario 2: Servidor en Mantenimiento
```
Servidor se reinicia por mantenimiento
  ↓
Usuario sigue trabajando
  ↓
Ve datos del cache (últimos guardados)
  ↓
Servidor vuelve online
  ↓
Datos se sincronizan sin intervención
```

### Escenario 3: Conexión Lenta
```
Internet lento (3G, edge)
  ↓
Service Worker usa cache primero
  ↓
App carga instantáneamente
  ↓
Actualiza datos en segundo plano
```

---

## ⚙️ Configuración Avanzada

### Ajustar Tiempo de Cache

Edita `client/vite.config.js`:

```javascript
{
  urlPattern: /\/api\/reports\/.*/,
  handler: 'NetworkFirst',
  options: {
    cacheName: 'reports-cache',
    expiration: {
      maxEntries: 50,
      maxAgeSeconds: 60 * 10 // Cambiar aquí (segundos)
    }
  }
}
```

### Cambiar Estrategia de Cache

**Opciones disponibles:**
- `NetworkFirst` - Red primero, cache de fallback
- `CacheFirst` - Cache primero, red de fallback
- `NetworkOnly` - Solo red (no cache)
- `CacheOnly` - Solo cache (no red)
- `StaleWhileRevalidate` - Cache + actualiza en background

---

## 🐛 Troubleshooting

### La app no se puede instalar
✅ **Solución:**
1. Verifica que estés en `localhost` o `https://`
2. Asegúrate que el manifest.json se cargue correctamente
3. Revisa consola por errores

### Los datos no se guardan en cache
✅ **Solución:**
1. Abre DevTools → Application → IndexedDB
2. Verifica que la DB `emergency-app-db` exista
3. Revisa consola por errores de guardado

### Service Worker no se registra
✅ **Solución:**
1. Borra cache del navegador
2. Cierra y abre el navegador
3. Verifica que estés en modo desarrollo con HTTPS o localhost

### Datos desactualizados offline
✅ **Solución:**
- Es normal - verás los últimos datos guardados
- Navega por las secciones con internet para actualizar cache
- Los datos se actualizan automáticamente al reconectar

---

## 📈 Próximas Mejoras Posibles

### Nivel 3: Escritura Offline (No implementado aún)
- ❌ Crear tareas offline
- ❌ Editar contratistas offline
- ❌ Cola de sincronización
- ❌ Resolución de conflictos

### Nivel 4: Avanzado (No implementado aún)
- ❌ Notificaciones Push Web
- ❌ Background Sync periódico
- ❌ Compartir via Web Share API
- ❌ Geolocalización offline

---

## ✅ Testing Checklist

- [x] App se instala correctamente
- [x] Service Worker se registra
- [x] Datos se guardan en IndexedDB
- [x] Funciona offline (modo avión)
- [x] Indicador online/offline funciona
- [x] Datos se actualizan al reconectar
- [x] Dashboard analytics carga offline
- [x] Navegación funciona offline

---

## 🎉 Resultado Final

Tu app ahora:
- ✅ Se instala como app nativa
- ✅ Funciona completamente offline
- ✅ Cache inteligente automático
- ✅ Indicador visual de estado
- ✅ 100% on-premise (nada en la nube)
- ✅ Cero costo adicional
- ✅ Experiencia de usuario premium

**¡Todo funciona localmente en tu infraestructura!** 🏢
