# 🧪 Guía de Prueba - Escritura Offline

## ✅ PROBLEMA RESUELTO

He corregido el error de sincronización. Ahora funcionará correctamente.

---

## 🔧 Cambios Aplicados

### **1. Movida lógica offline al error interceptor**
- Antes: Interceptaba en request (causaba problemas)
- Ahora: Intercepta en error response (funciona correctamente)

### **2. Mejorado parsing de datos**
- Maneja JSON strings y objetos
- Limpia flags offline antes de sincronizar

### **3. Sincronización secuencial**
- Antes: Paralela (podía causar problemas de orden)
- Ahora: Secuencial (mantiene orden correcto)

### **4. Mejor manejo de errores**
- Logs detallados
- Mensajes de error claros

---

## 🧪 CÓMO PROBAR AHORA

### **Paso 1: Limpiar Cache del Navegador**

**Importante:** Primero limpia el cache para que se cargue el nuevo código.

1. Presiona **F12** (DevTools)
2. **Clic derecho** en el botón de recargar
3. **"Vaciar caché y volver a cargar"**

O:

1. **Ctrl + Shift + Delete**
2. Seleccionar "Cache"
3. Eliminar

---

### **Paso 2: Prueba Básica - Crear Tarea Offline** ⭐

#### **A. Preparación:**
1. Abre la app: `http://192.168.40.12:5173` (o localhost:5173)
2. Login si no lo has hecho
3. Ve a la página de **Tareas**

#### **B. Activar Modo Offline:**

**Opción 1 - Modo Avión:**
- Activa modo avión en tu dispositivo ✈️

**Opción 2 - DevTools (Más fácil para desktop):**
1. Presiona **F12**
2. Ve a la pestaña **Network**
3. Cambia "No throttling" a **"Offline"**

```
┌────────────────────────────────┐
│ Network                        │
│ [Offline ▼] [Disable cache] □ │
└────────────────────────────────┘
```

#### **C. Crear Tarea:**
1. Clic en **"Nueva Tarea"** o **"+ Crear"**
2. Llena el formulario:
   ```
   Título: "Prueba offline"
   Tipo: "Médica"
   Prioridad: "Alta"
   Ubicación: "Zona de prueba"
   Descripción: "Probando escritura sin conexión"
   ```
3. Clic en **"Crear"** o **"Guardar"**

#### **D. Observa:**
✅ **Deberías ver:**
1. Toast azul: **"💾 Cambio guardado localmente. Se sincronizará cuando haya conexión."**
2. Tarea aparece en la lista
3. ID temporal: `temp-1699...`
4. **Indicador amarillo (abajo izquierda):** "🟡 1 cambio pendiente"

❌ **Si NO ves esto:**
- Presiona F12 → Console
- Busca mensajes de error
- Copia y pégalos

---

### **Paso 3: Verificar Cola de Sincronización**

#### **Con DevTools (F12):**

1. Ve a la pestaña **Application**
2. **IndexedDB** → `sync-queue-db` → `pending-operations`
3. Deberías ver **1 operación**:
   ```javascript
   {
     id: 1,
     method: "POST",
     endpoint: "/tasks",
     data: { title: "Prueba offline", ... },
     status: "pending",
     timestamp: 1699000000000
   }
   ```

---

### **Paso 4: Reconectar y Sincronizar**

#### **A. Volver Online:**

**Si usaste Modo Avión:**
- Desactiva modo avión 📶

**Si usaste DevTools:**
- Network tab → Cambiar "Offline" a **"No throttling"**

#### **B. Observa la Sincronización Automática:**

✅ **Deberías ver (en 2-3 segundos):**

1. **Indicador cambia:**
   - 🟡 "1 cambio pendiente"
   - → 🔄 "Sincronizando..." (brevemente)
   - → 🟢 "Todo sincronizado"

2. **Toast verde:**
   - "✅ 1 cambio sincronizado correctamente"

3. **En la lista de tareas:**
   - ID temporal `temp-...` → ID real del servidor

4. **En la Consola (F12):**
   ```javascript
   🔄 Sincronizando 1 operaciones pendientes...
   🔄 Sincronizando operación 1: POST /tasks
   ✅ Operación 1 sincronizada exitosamente
   🧹 1 operaciones completadas limpiadas
   ```

---

### **Paso 5: Sincronización Manual (Alternativa)**

Si no se sincroniza automáticamente:

1. **Haz clic** en el indicador amarillo (abajo izquierda)
2. Se abre panel con detalles
3. **Clic** en botón azul **"Sincronizar ahora"**
4. Espera a que complete

---

## 🎯 Pruebas Avanzadas

### **Prueba 2: Múltiples Operaciones**

1. **Activa offline**
2. **Crea 3 tareas** diferentes
3. **Edita 1 tarea** existente (cambiar prioridad)
4. **Verifica indicador:** "🟡 4 cambios pendientes"
5. **Vuelve online**
6. **Observa:** "✅ 4 cambios sincronizados"

---

### **Prueba 3: Otros Módulos**

Repite el mismo proceso con:
- **Contratistas** (crear/editar)
- **Beneficiarios** (crear/editar)
- **Inventario** (crear/editar)

Todos deberían funcionar igual.

---

## 🐛 Troubleshooting

### **"No aparece el indicador amarillo"**

**Posible causa:** La operación no se guardó en cola

**Solución:**
1. Abre Console (F12)
2. Busca mensaje: `📝 Operación guardada en cola offline`
3. Si NO aparece:
   - Verifica que estás realmente offline
   - Limpia cache del navegador
   - Recarga la página

---

### **"El indicador no sincroniza automáticamente"**

**Posible causa:** Evento 'online' no se dispara

**Solución:**
1. **Sincronización manual:**
   - Clic en indicador amarillo
   - Clic en "Sincronizar ahora"

2. **Verificar conexión:**
   - Abre una nueva pestaña
   - Ve a google.com
   - Si carga, estás online

---

### **"Dice que sincronizó pero la tarea no aparece"**

**Posible causa:** Error en el servidor

**Solución:**
1. Abre Console (F12)
2. Busca mensajes de error rojos
3. Revisa:
   ```javascript
   ❌ Error sincronizando operación 1:
   Detalles del error: [aquí está el error]
   ```

**Errores comunes:**
- **401 Unauthorized:** Token expirado → Re-login
- **400 Bad Request:** Datos inválidos → Verifica campos requeridos
- **500 Server Error:** Error en backend → Revisa logs del servidor

---

### **"La tarea se duplica"**

**Causa:** Problema con la respuesta simulada

**Solución:**
1. Recarga la página
2. La tarea real (con ID del servidor) debería quedar
3. Si persiste, elimina duplicados manualmente

---

## 📊 Verificación en DevTools

### **Ver operaciones pendientes:**

```javascript
// En Console (F12)
// Abrir IndexedDB manualmente:
// Application → IndexedDB → sync-queue-db → pending-operations
```

### **Limpiar cola manualmente (si necesario):**

```javascript
// En Console (F12)
const request = indexedDB.deleteDatabase('sync-queue-db');
request.onsuccess = () => console.log('✅ Cola limpiada');
// Luego recarga la página
```

---

## ✅ Checklist de Verificación

Marca cada uno cuando funcione:

- [ ] 1. Crear tarea offline → Aparece en lista
- [ ] 2. Indicador muestra "1 pendiente"
- [ ] 3. Toast: "Guardado localmente"
- [ ] 4. Operación en IndexedDB (sync-queue-db)
- [ ] 5. Volver online → Sincroniza automático
- [ ] 6. Toast: "1 cambio sincronizado"
- [ ] 7. Indicador: "Todo sincronizado"
- [ ] 8. Tarea tiene ID real (no temp-)
- [ ] 9. Sin duplicados
- [ ] 10. Sin errores en Console

---

## 📸 ¿Qué Deberías Ver?

### **Estado 1 - Offline y Operación Guardada:**
```
┌─────────────────────────────────────┐
│  Tareas                             │
│  ┌─────────────────────────────┐   │
│  │ ✅ Prueba offline (temp-...) │   │
│  │ Alta | Médica               │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────┐               │
│  │ 🟡 1 pendiente │  ← INDICADOR  │
│  └─────────────────┘               │
└─────────────────────────────────────┘
```

### **Estado 2 - Online y Sincronizando:**
```
┌─────────────────────────────────────┐
│  Tareas                             │
│  ┌─────────────────────────────────┐│
│  │ ✅ Prueba offline (507f1f77...) ││
│  │ Alta | Médica                   ││
│  └─────────────────────────────────┘│
│                                     │
│  Toast: ✅ 1 cambio sincronizado   │
│                                     │
│  ┌───────────────────┐             │
│  │ 🟢 Sincronizado   │  ← INDICADOR│
│  └───────────────────┘             │
└─────────────────────────────────────┘
```

---

## 🔍 Logs Esperados en Console

### **Cuando guardas offline:**
```
📝 Operación guardada en cola offline
✅ Operación añadida a cola de sincronización: 1
```

### **Cuando sincroniza:**
```
🔄 Sincronizando 1 operaciones pendientes...
🔄 Sincronizando operación 1: POST /tasks
✅ Operación 1 sincronizada exitosamente
🧹 1 operaciones completadas limpiadas
```

---

## 🎉 Si Todo Funciona...

¡Felicidades! Tu PWA Nivel 3 está **100% operativa**.

Ahora puedes:
- ✅ Trabajar completamente offline
- ✅ Crear, editar, eliminar sin internet
- ✅ Sincronización automática transparente
- ✅ Cero pérdida de datos

---

## 📞 Si Sigue Sin Funcionar...

Comparte estos datos:

1. **Console logs** (todo lo rojo)
2. **Network tab** (operaciones que fallan)
3. **IndexedDB** (screenshot de pending-operations)
4. **Pasos exactos** que hiciste

Y resolveré el problema específico.

---

## 🚀 URL de la App

```
http://192.168.40.12:5173
```

O localhost:
```
http://localhost:5173
```

---

**¡Pruébalo ahora!** 🧪✨
