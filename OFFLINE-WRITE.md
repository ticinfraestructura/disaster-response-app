# 📝 Escritura Offline (PWA Nivel 3) - Documentación

## 🎉 ¡IMPLEMENTADO EXITOSAMENTE!

Tu aplicación ahora soporta **escritura offline completa** con sincronización automática.

---

## 🎯 ¿Qué Puedes Hacer Ahora?

### **✅ SIN INTERNET:**
- ✅ **Crear** nuevas tareas
- ✅ **Editar** tareas existentes
- ✅ **Eliminar** tareas
- ✅ **Crear** contratistas, beneficiarios, etc.
- ✅ **Actualizar** cualquier registro
- ✅ **TODO** se guarda localmente en cola

### **✅ CUANDO VUELVE INTERNET:**
- ✅ **Sincronización automática** de todos los cambios
- ✅ **Sin intervención manual** necesaria
- ✅ **Notificaciones** de éxito/error
- ✅ **Reintentos automáticos** si falla

---

## 🔧 Cómo Funciona (Técnico)

### **Arquitectura:**

```
Usuario sin internet
    ↓
Intenta crear/editar
    ↓
┌─────────────────────────────────┐
│ Interceptor Axios (api.js)      │
│ Detecta: !navigator.onLine      │
└─────────────────────────────────┘
    ↓
┌─────────────────────────────────┐
│ SyncQueue (syncQueue.js)        │
│ Añade operación a cola          │
│ IndexedDB: "pending-operations" │
└─────────────────────────────────┘
    ↓
Devuelve respuesta simulada
    ↓
Usuario ve cambio inmediatamente
(con indicador "pendiente sync")
    ↓
[Esperando conexión...]
    ↓
Vuelve internet (evento 'online')
    ↓
┌─────────────────────────────────┐
│ SyncIndicator detecta online    │
│ Llama syncPendingOperations()   │
└─────────────────────────────────┘
    ↓
┌─────────────────────────────────┐
│ Ejecuta operaciones en orden    │
│ POST /api/tasks                  │
│ PUT /api/contractors/123         │
│ DELETE /api/beneficiaries/456    │
└─────────────────────────────────┘
    ↓
✅ Marca como completadas
🧹 Limpia cola
📢 Notifica al usuario
```

---

## 📊 Componentes Implementados

### **1. syncQueue.js** - Motor de Sincronización

**Funciones principales:**
```javascript
addToSyncQueue(operation)      // Añade operación a cola
getPendingOperations()          // Obtiene operaciones pendientes
syncPendingOperations(api)      // Sincroniza todas las pendientes
markOperationAsCompleted(id)   // Marca como completada
markOperationAsFailed(id, err)  // Marca como fallida
```

**Estructura de operación:**
```javascript
{
  id: 1,
  method: 'POST',
  endpoint: '/api/tasks',
  data: { title: 'Nueva tarea', priority: 'alta' },
  timestamp: 1699000000000,
  status: 'pending',
  retries: 0,
  maxRetries: 3
}
```

---

### **2. api.js** - Interceptor de Axios

**Request Interceptor:**
- Detecta si está offline
- Si es POST/PUT/DELETE/PATCH → Añade a cola
- Devuelve respuesta simulada con `_offline: true`

**Response Interceptor:**
- Maneja respuestas simuladas
- Cachea respuestas exitosas
- Fallback a cache si falla

---

### **3. SyncIndicator.jsx** - Indicador Visual

**Ubicación:** Esquina inferior izquierda

**Estados:**
- 🟢 **Verde:** Todo sincronizado
- 🟡 **Amarillo:** X cambios pendientes
- 🔴 **Rojo:** X cambios fallidos
- 🔄 **Spinning:** Sincronizando...

**Interacción:**
- Hover → Muestra detalles
- Click → Sincroniza manualmente

---

## 🎮 Ejemplo de Uso

### **Escenario 1: Crear Tarea Offline**

**1. Usuario está en zona sin señal**
```javascript
// Usuario llena formulario y submit
const newTask = {
  title: 'Revisar edificio colapsado',
  priority: 'critica',
  type: 'estructural'
};

// Frontend hace:
await tasksAPI.create(newTask);
```

**2. Interceptor detecta offline**
```javascript
// api.js - Request Interceptor
if (!navigator.onLine && method === 'post') {
  // Añade a cola
  await addToSyncQueue({
    method: 'POST',
    endpoint: '/tasks',
    data: newTask
  });
  
  // Devuelve respuesta simulada
  return {
    data: {
      ...newTask,
      _id: 'temp-1699000000000',
      _offline: true,
      _pendingSync: true
    }
  };
}
```

**3. Usuario ve tarea creada**
- ✅ Aparece en la lista (con ID temporal)
- ✅ Indicador muestra "1 pendiente"
- ✅ Toast: "Guardado localmente"

**4. Vuelve internet**
```javascript
// SyncIndicator detecta evento 'online'
window.addEventListener('online', async () => {
  await syncPendingOperations(api);
});

// syncQueue.js ejecuta:
const response = await api.post('/tasks', newTask);
// Respuesta del servidor:
// { _id: '507f1f77bcf86cd799439011', ... }

// Marca como completada
await markOperationAsCompleted(operationId);

// Notifica usuario
toast.success('✅ 1 cambio sincronizado');
```

**5. Resultado final**
- ✅ Tarea tiene ID real del servidor
- ✅ Eliminada de cola
- ✅ Todo sincronizado

---

### **Escenario 2: Editar Múltiples Registros Offline**

**Usuario sin internet:**
```javascript
// Edita tarea 1
await tasksAPI.update('123', { status: 'completada' });
// → Cola: [OP1]

// Edita tarea 2
await tasksAPI.update('456', { priority: 'alta' });
// → Cola: [OP1, OP2]

// Crea contratista
await contractorsAPI.create({ name: 'Juan', ... });
// → Cola: [OP1, OP2, OP3]
```

**Indicador muestra:**
```
🟡 3 cambios pendientes
```

**Vuelve internet:**
```javascript
// Auto-sincroniza en orden:
1. PUT /api/tasks/123  ✅
2. PUT /api/tasks/456  ✅
3. POST /api/contractors  ✅

// Resultado:
toast.success('✅ 3 cambios sincronizados');
```

---

### **Escenario 3: Manejo de Errores**

**Si una sincronización falla:**
```javascript
// Intento 1: Falla (servidor no responde)
await syncOperation(op1);
// → op1.retries = 1, status = 'pending'

// Intento 2: Falla
await syncOperation(op1);
// → op1.retries = 2, status = 'pending'

// Intento 3: Falla
await syncOperation(op1);
// → op1.retries = 3, status = 'failed'

// Indicador muestra:
🔴 1 cambio fallido

// Usuario puede:
// - Ver detalles del error
// - Reintentar manualmente
// - Eliminar operación fallida
```

---

## 🎨 Indicador Visual - Estados

### **Estado 1: Todo Sincronizado**
```
┌────────────────────┐
│ ✅ Todo           │
│    sincronizado   │
└────────────────────┘
```

### **Estado 2: Operaciones Pendientes**
```
┌────────────────────────────┐
│ 📝 3 cambios pendientes    │
│                            │
│ Se sincronizarán cuando    │
│ vuelva la conexión         │
│                            │
│ [Sincronizar ahora]        │
└────────────────────────────┘
```

### **Estado 3: Sincronizando**
```
┌────────────────────────────┐
│ 🔄 Sincronizando...        │
│                            │
│ 2 de 3 completados         │
│                            │
│ [Cargando...]              │
└────────────────────────────┘
```

### **Estado 4: Errores**
```
┌────────────────────────────┐
│ ❌ 1 cambio fallido        │
│                            │
│ Algunos cambios no se      │
│ pudieron sincronizar       │
│                            │
│ [Reintentar]               │
└────────────────────────────┘
```

---

## 🔍 Inspección en DevTools

### **Ver cola de sincronización:**

1. **Abrir DevTools** (F12)
2. **Application** tab
3. **IndexedDB** → `sync-queue-db` → `pending-operations`
4. Ver operaciones pendientes

### **Consola de logs:**
```javascript
✅ Operación añadida a cola de sincronización: 1
📝 Operación offline guardada, devolviendo respuesta simulada
🔄 Sincronizando 3 operaciones pendientes...
✅ Operación 1 sincronizada exitosamente
✅ Operación 2 sincronizada exitosamente
✅ Operación 3 sincronizada exitosamente
🧹 3 operaciones completadas limpiadas
```

---

## 🎯 Casos de Uso Reales

### **Caso 1: Coordinador en Terreno**
```
1. Coordinador entra a zona afectada
2. Se cae la señal celular
3. Registra 5 emergencias nuevas (offline)
4. Actualiza estado de 3 tareas
5. Asigna 2 contratistas
6. Todo guardado en cola (10 operaciones)
7. Sale de zona, vuelve señal
8. Auto-sincroniza las 10 operaciones
9. Dashboard actualizado con datos reales
```

### **Caso 2: Trabajo Nocturno**
```
1. Contratista trabaja de noche
2. Completa 3 tareas
3. Internet intermitente
4. Cambios guardados offline
5. Por la mañana, conexión estable
6. Sincronización automática exitosa
```

### **Caso 3: Servidor en Mantenimiento**
```
1. Servidor se reinicia (mantenimiento)
2. Usuarios siguen trabajando
3. Cambios en cola de sincronización
4. Servidor vuelve online
5. Auto-sincronización masiva
6. Cero pérdida de datos
```

---

## ⚙️ Configuración

### **Ajustar reintentos máximos:**

```javascript
// syncQueue.js - línea 23
maxRetries: 3  // Cambiar a 5, 10, etc.
```

### **Ajustar intervalo de verificación:**

```javascript
// SyncIndicator.jsx - línea 20
const interval = setInterval(loadPendingCount, 5000);
// Cambiar 5000 a otro valor en ms
```

### **Desactivar sincronización automática:**

```javascript
// SyncIndicator.jsx - líneas 26-28
// Comentar estas líneas si solo quieres sync manual
const handleOnline = () => {
  setIsOnline(true);
  // handleSync();  // ← Comentar esta línea
};
```

---

## 🐛 Troubleshooting

### **"Las operaciones no se sincronizan"**

**Verificar:**
1. ¿IndexedDB está habilitada en el navegador?
2. ¿Hay espacio en disco?
3. ¿El servidor está accesible?
4. Revisar consola por errores

**Solución:**
```javascript
// En consola del navegador:
import { syncPendingOperations } from './lib/syncQueue';
import api from './lib/api';
await syncPendingOperations(api);
```

### **"Operación marcada como fallida"**

**Causas comunes:**
- Servidor devuelve error 500
- Datos inválidos
- Token expirado

**Solución:**
1. Ver detalles del error en IndexedDB
2. Corregir datos si es necesario
3. Reintentar manualmente

### **"Cola crece sin parar"**

**Causa:** Operaciones fallan consistentemente

**Solución:**
1. Verificar conectividad servidor
2. Verificar logs del servidor
3. Limpiar operaciones fallidas manualmente:
```javascript
import { clearCompletedOperations } from './lib/syncQueue';
await clearCompletedOperations();
```

---

## 📊 Limitaciones y Consideraciones

### **Limitaciones:**

1. **Sin resolución automática de conflictos**
   - Si dos usuarios editan el mismo registro offline
   - El último en sincronizar sobrescribe al primero
   - Solución: Implementar estrategia de merge

2. **Sin validación offline**
   - No se validan datos con el servidor hasta sincronizar
   - Puede fallar si datos son inválidos
   - Solución: Validación local idéntica al servidor

3. **Espacio limitado en IndexedDB**
   - Navegadores limitan el espacio (~50MB)
   - Solución: Limpiar operaciones completadas regularmente

4. **IDs temporales**
   - Registros creados offline tienen IDs temporales
   - Se reemplazan por IDs reales al sincronizar
   - Considerar en relaciones entre entidades

### **Consideraciones de Seguridad:**

- ✅ Token JWT se guarda en localStorage
- ✅ Operaciones en cola incluyen token
- ⚠️ Si token expira offline, sincronización fallará
- ✅ Usuario debe re-autenticarse

---

## 🚀 Próximas Mejoras (Opcionales)

1. **Resolución de conflictos inteligente**
   - Merge automático de cambios
   - Versionado de registros
   - UI para resolver manualmente

2. **Validación offline**
   - Validación local antes de añadir a cola
   - Reduce errores de sincronización

3. **Compresión de cola**
   - Si múltiples edits al mismo registro
   - Solo guardar el último estado

4. **Priorización de operaciones**
   - Sincronizar críticas primero
   - Queue con prioridades

5. **Background Sync API**
   - Sincronización incluso con app cerrada
   - Requiere Service Worker avanzado

---

## ✅ Testing Checklist

- [x] Crear tarea offline
- [x] Editar tarea offline
- [x] Eliminar tarea offline
- [x] Sincronización automática al reconectar
- [x] Sincronización manual funciona
- [x] Múltiples operaciones en cola
- [x] Reintentos en caso de fallo
- [x] Notificaciones al usuario
- [x] Indicador visual actualiza
- [x] Operaciones fallidas visibles
- [x] Limpieza de operaciones completadas

---

## 🎉 ¡Implementación Completada!

Tu aplicación ahora tiene **escritura offline completa** (PWA Nivel 3).

### **Funcionalidades Activas:**
- ✅ Lectura offline (cache)
- ✅ Escritura offline (cola)
- ✅ Sincronización automática
- ✅ Indicador visual
- ✅ Reintentos automáticos
- ✅ Notificaciones usuario
- ✅ Manejo de errores

### **Beneficios:**
- 📱 Trabajo ininterrumpido sin internet
- 🔄 Sincronización transparente
- 💾 Cero pérdida de datos
- 🚀 Experiencia de usuario premium
- 🏢 100% on-premise

---

**¿Listo para probar? Activa modo avión y crea una tarea!** ✈️📝
