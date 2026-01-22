# 🗄️ Bases de Datos del Sistema

## Resumen

Esta aplicación utiliza **2 bases de datos**:

1. **MongoDB** - Base de datos principal (Backend)
2. **IndexedDB** - Base de datos local del navegador (Frontend/PWA)

---

## 📊 MongoDB (Base de Datos Principal)

### Configuración
- **Tipo**: NoSQL (Document Database)
- **ODM**: Mongoose v7.5.0
- **URI**: `mongodb://127.0.0.1:27017/disaster-response`
- **Puerto**: 27017
- **Base de datos**: `disaster-response`

### Colecciones (Modelos)

| Colección | Modelo | Descripción |
|-----------|--------|-------------|
| `users` | User.js | Usuarios del sistema (admin, coordinador, visualizador) |
| `contractors` | Contractor.js | Contratistas con especialidades |
| `shifts` | Shift.js | Turnos de trabajo |
| `tasks` | Task.js | Tareas y emergencias |
| `notifications` | Notification.js | Historial de notificaciones WhatsApp |
| `inventory` | Inventory.js | Inventario de recursos |
| `suppliers` | Supplier.js | Proveedores |
| `beneficiaries` | Beneficiary.js | Beneficiarios |
| `deliveries` | Delivery.js | Entregas |

### Ubicación de Modelos
```
server/models/
├── User.js
├── Contractor.js
├── Shift.js
├── Task.js
├── Notification.js
├── Inventory.js
├── Supplier.js
├── Beneficiary.js
└── Delivery.js
```

### Conexión
La conexión se establece en `server/index.js`:
```javascript
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
```

### Variables de Entorno
```env
MONGODB_URI=mongodb://127.0.0.1:27017/disaster-response
```

---

## 💾 IndexedDB (Base de Datos Local - PWA)

### Configuración
- **Tipo**: Base de datos del navegador (Browser Database)
- **Librería**: `idb` (IndexedDB wrapper)
- **Nombre**: `emergency-app-db`
- **Versión**: 1
- **Propósito**: Cache local para funcionamiento offline

### Stores (Tablas)

| Store | Descripción |
|-------|-------------|
| `tasks` | Cache de tareas |
| `contractors` | Cache de contratistas |
| `beneficiaries` | Cache de beneficiarios |
| `inventory` | Cache de inventario |
| `deliveries` | Cache de entregas |
| `suppliers` | Cache de proveedores |
| `dashboard` | Datos del dashboard |
| `analytics` | Datos analíticos |

### Ubicación
```
client/src/lib/offlineDB.js
```

### Funcionalidades
- ✅ Cache automático de datos del servidor
- ✅ Funcionamiento offline
- ✅ Sincronización cuando vuelve la conexión
- ✅ Persistencia local en el navegador

### Uso
```javascript
import { saveToCache, getFromCache, fetchWithCache } from './lib/offlineDB';

// Guardar en cache
await saveToCache('tasks', tasksData);

// Obtener del cache
const cachedTasks = await getFromCache('tasks');

// Fetch con cache automático
const data = await fetchWithCache(
  () => api.get('/api/tasks'),
  'tasks'
);
```

---

## 🔧 Herramientas de Gestión

### MongoDB

#### MongoDB Compass (GUI Recomendado)
- Descarga: https://www.mongodb.com/try/download/compass
- Conectar a: `mongodb://127.0.0.1:27017`
- Base de datos: `disaster-response`

#### MongoDB Shell (mongosh)
```bash
mongosh mongodb://127.0.0.1:27017/disaster-response
```

#### Comandos Útiles
```javascript
// Ver todas las colecciones
show collections

// Contar documentos
db.users.countDocuments()

// Ver documentos
db.users.find()

// Buscar usuario específico
db.users.findOne({ email: "admin@demo.com" })
```

### IndexedDB

#### Chrome DevTools
1. Abre DevTools (F12)
2. Ve a la pestaña **Application**
3. En el menú lateral, expande **IndexedDB**
4. Selecciona `emergency-app-db`
5. Explora los stores

#### Limpiar Cache
```javascript
// Desde la consola del navegador
import { clearAllCache } from './lib/offlineDB';
await clearAllCache();
```

---

## 📈 Estructura de Datos

### Ejemplo: Usuario (MongoDB)
```javascript
{
  _id: ObjectId("..."),
  name: "Administrador",
  email: "admin@demo.com",
  password: "$2a$10$...", // Hash bcrypt
  role: "admin",
  phone: "3001234567",
  isActive: true,
  createdAt: ISODate("2024-01-01T00:00:00Z"),
  updatedAt: ISODate("2024-01-01T00:00:00Z")
}
```

### Ejemplo: Tarea (IndexedDB Cache)
```javascript
{
  _id: "507f1f77bcf86cd799439011",
  title: "Falla eléctrica",
  description: "Corte de energía en oficina",
  priority: "alta",
  status: "pending",
  // ... otros campos
}
```

---

## 🔄 Sincronización

### Flujo de Datos

1. **Online**: 
   - Frontend → API → MongoDB
   - API → Frontend → IndexedDB (cache)

2. **Offline**:
   - Frontend → IndexedDB (lectura/escritura local)
   - Cuando vuelve online → Sincronización automática

### Queue de Sincronización
El sistema usa `syncQueue.js` para manejar operaciones pendientes cuando está offline.

---

## 🛠️ Mantenimiento

### Backup MongoDB
```bash
# Exportar base de datos
mongodump --uri="mongodb://127.0.0.1:27017/disaster-response" --out=./backup

# Restaurar
mongorestore --uri="mongodb://127.0.0.1:27017/disaster-response" ./backup/disaster-response
```

### Limpiar IndexedDB
Desde la aplicación o DevTools del navegador.

---

## 📝 Notas Importantes

1. **MongoDB** es la fuente de verdad (source of truth)
2. **IndexedDB** es solo cache local para offline
3. Los datos en IndexedDB se sincronizan automáticamente
4. MongoDB debe estar corriendo para que la app funcione completamente
5. La app puede funcionar en modo offline usando IndexedDB

---

## 🔍 Verificar Estado

### MongoDB
```bash
# Verificar que MongoDB está corriendo
mongosh mongodb://127.0.0.1:27017/disaster-response --eval "db.stats()"
```

### IndexedDB
Abre DevTools → Application → IndexedDB → `emergency-app-db`

---

**Última actualización**: 2024
