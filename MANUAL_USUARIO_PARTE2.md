# 📘 MANUAL DE USUARIO - PARTE 2
## Sistema de Gestión de Emergencias - Guía de Uso por Módulo

**Versión:** 1.0.0 | **Fecha:** Noviembre 2025

---

## 📑 NAVEGACIÓN DEL MANUAL

← **PARTE 1**: Alcance del Sistema y Diagramas de Flujo  
→ **PARTE 3**: Casos de Uso y Mejores Prácticas

---

## 🚀 INICIO RÁPIDO

### Credenciales de Acceso
```
📧 Email: admin@demo.com
🔑 Password: admin123
🌐 URL: http://localhost:5173
```

### Primer Acceso
1. Abrir navegador (Chrome, Firefox, Edge)
2. Navegar a `http://localhost:5173`
3. Ingresar credenciales
4. Click en "Iniciar Sesión"

---

## 📊 MÓDULO 1: DASHBOARD (Página Principal)

### Acceso
- Automático al iniciar sesión
- Icono: 📊 en menú lateral

### Visualización

#### Estadísticas Principales (Cards Superiores)
```
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│ Tareas Activas  │  │ Notificaciones  │  │ Contratistas    │
│      15         │  │  Enviadas: 42   │  │  Disponibles:8  │
└─────────────────┘  └─────────────────┘  └─────────────────┘

┌─────────────────┐
│ Stock Bajo      │
│  Alerta: 3 items│
└─────────────────┘
```

#### Gráficos Interactivos
- **Tareas por Estado** (Gráfico circular)
  - Pendiente: X%
  - En progreso: Y%
  - Completado: Z%
  
- **Tareas por Prioridad** (Gráfico de barras)
  - Crítica, Alta, Media, Baja

- **Tendencia de Notificaciones** (Gráfico de líneas)
  - Últimos 7 días

### Acciones Disponibles
- ✅ Ver resumen general
- ✅ Acceder rápido a módulos (click en cards)
- ✅ Monitorear alertas críticas

---

## 👥 MÓDULO 2: GESTIÓN DE USUARIOS

### Acceso
- **Menú**: Usuarios (icono 👥)
- **Permiso requerido**: Solo Administrador

### Listar Usuarios
Tabla muestra:
- Nombre
- Email
- Rol (Admin/Coordinador/Visualizador)
- Teléfono
- Estado (Activo/Inactivo)
- Acciones (Editar/Eliminar)

### Crear Nuevo Usuario

#### Paso a Paso
1. **Click**: Botón "Nuevo Usuario" (superior derecha)

2. **Formulario**:
   ```
   Nombre Completo: ___________________________
   Email: _____________________________________
   Contraseña: ________________________________
   Teléfono: __________________________________
   Rol: [Seleccionar ▼]
        • Administrador (control total)
        • Coordinador (operación diaria)
        • Visualizador (solo lectura)
   ```

3. **Validaciones**:
   - Email único (no repetido)
   - Contraseña mínimo 6 caracteres
   - Todos los campos obligatorios

4. **Guardar**: Click en "Guardar"

### Editar Usuario
1. Click en icono ✏️ (lápiz)
2. Modificar campos necesarios
3. Guardar cambios

### Desactivar/Eliminar
1. Click en icono 🗑️ (papelera)
2. Confirmar acción
3. Usuario queda inactivo

---

## 👷 MÓDULO 3: GESTIÓN DE CONTRATISTAS

### Acceso
- **Menú**: Contratistas (icono 👷)
- **Permiso**: Coordinador o Admin

### Listar Contratistas
Tabla con:
- Nombre
- Identificación
- Teléfono
- Especialidad
- Disponibilidad (toggle verde/gris)
- Acciones

### Crear Contratista

#### Formulario Completo
```
═══════════════════════════════════════
DATOS PERSONALES
───────────────────────────────────────
Nombre Completo: _______________________
Número de Identificación: ______________
Teléfono: ______________________________
  Formato: 3001234567 (sin espacios)
Email: _________________________________

═══════════════════════════════════════
INFORMACIÓN PROFESIONAL
───────────────────────────────────────
Especialidad: [Seleccionar ▼]
  • Electricista
  • Plomero
  • Médico/Paramédico
  • Bombero
  • Técnico en construcción
  • Logística
  • Otra

Disponibilidad: [✓] Disponible

═══════════════════════════════════════
CONTACTO DE EMERGENCIA
───────────────────────────────────────
Nombre: ________________________________
Teléfono: ______________________________
Relación: ______________________________

═══════════════════════════════════════
UBICACIÓN
───────────────────────────────────────
Dirección: _____________________________
```

### Modificar Disponibilidad Rápida
- **Toggle** en listado
- Verde ✅ = Disponible
- Gris ⚪ = No disponible
- Click para cambiar estado

### Buscar y Filtrar
```
🔍 Buscar: ________________

Filtros:
[Especialidad ▼] [Disponibilidad ▼]
```

---

## ⏰ MÓDULO 4: GESTIÓN DE TURNOS

### Acceso
- **Menú**: Turnos (icono ⏰)
- **Permiso**: Coordinador o Admin

### Crear Turno

#### Formulario
```
Nombre del Turno: ______________________
  Ejemplo: "Turno Mañana", "Guardia Nocturna"

Hora de Inicio: [08:00 ▼]
Hora de Fin: [16:00 ▼]

Días de la Semana:
☐ Lunes      ☐ Martes    ☐ Miércoles
☐ Jueves     ☐ Viernes   ☐ Sábado
☐ Domingo

Contratistas Asignados:
[Multi-selección ▼]
☐ Juan Pérez (Electricista)
☐ María García (Médico)
☐ Carlos López (Plomero)

Estado: [✓] Activo
```

### Modificar Turno
1. Click en ✏️ editar
2. Agregar/quitar contratistas
3. Cambiar horarios
4. Guardar

### Visualización
- Lista de turnos con horarios
- Contratistas asignados por turno
- Estados activo/inactivo

---

## 📋 MÓDULO 5: GESTIÓN DE TAREAS (PRINCIPAL)

### Acceso
- **Menú**: Tareas (icono 📋)
- **Permiso**: Coordinador o Admin

### Crear Tarea de Emergencia

#### Paso 1: Información Básica
```
═══════════════════════════════════════
INFORMACIÓN DE LA EMERGENCIA
───────────────────────────────────────
Título: ________________________________
  Ejemplo: "Falla eléctrica en oficina principal"

Descripción: ___________________________
_______________________________________
_______________________________________
  Detalles completos de la situación
```

#### Paso 2: Clasificación
```
═══════════════════════════════════════
CLASIFICACIÓN
───────────────────────────────────────
Tipo de Emergencia: [Seleccionar ▼]
  🔥 Incendio
  🌊 Inundación
  🏚️ Terremoto/Estructural
  ⚕️ Médica
  ⚡ Eléctrica
  📋 Otra

Prioridad: [Seleccionar ▼]
  🔴 Crítica (respuesta inmediata)
  🟠 Alta (respuesta en horas)
  🟡 Media (respuesta en día)
  🔵 Baja (programable)
```

#### Paso 3: Asignación
```
═══════════════════════════════════════
ASIGNACIÓN Y PROGRAMACIÓN
───────────────────────────────────────
Asignar a: [Seleccionar Contratista ▼]
  (Solo muestra disponibles)

Ubicación: _____________________________
  Dirección exacta de la emergencia

Fecha Programada: [📅 Selector]
Hora Programada: [🕐 Selector]
```

#### Paso 4: Guardar
```
[Cancelar] [Guardar y Notificar]
```

**Importante**: Al guardar, se envía notificación WhatsApp automáticamente.

### Visualizar Tareas

#### Vista de Lista
```
┌─────────────────────────────────────────────────┐
│ 🔴 Falla eléctrica Torre B                      │
│ Estado: Pendiente | Prioridad: Crítica         │
│ Asignado: Juan Pérez | Fecha: 03 Nov 19:30    │
│ [Ver] [Editar] [Cambiar Estado] [Reenviar]    │
└─────────────────────────────────────────────────┘
```

### Actualizar Estado de Tarea

#### Cambio de Estado
1. Click en botón "Cambiar Estado"
2. Seleccionar nuevo estado:
   ```
   Flujo típico:
   Pendiente → En progreso → Completado
   ```
3. Sistema registra:
   - Timestamp del cambio
   - Usuario que hizo el cambio
   - Actualiza métricas

### Reenviar Notificación
Si notificación falla:
1. Click en "Reenviar"
2. Sistema intenta nuevamente
3. Actualiza estado

### Filtros Avanzados
```
🔍 Buscar por palabra clave: ___________

Filtros:
[Estado ▼] [Prioridad ▼] [Tipo ▼]

[Fecha Desde] [Fecha Hasta]

[Contratista ▼]

[Aplicar Filtros] [Limpiar]
```

---

## 📱 MÓDULO 6: CONFIGURACIÓN DE WHATSAPP

### Acceso
- **Menú**: WhatsApp (icono 📱)
- **Permiso**: Admin

### Primera Configuración

#### Paso a Paso
1. **Estado Inicial**: "Desconectado ❌"

2. **Click**: "Iniciar Conexión"

3. **Aparece Código QR**:
   ```
   ┌─────────────────┐
   │  █████████████  │
   │  ███  QR  ███  │
   │  █████████████  │
   └─────────────────┘
   
   Instrucciones:
   1. Abre WhatsApp en tu móvil
   2. Ve a Configuración > Dispositivos vinculados
   3. Toca "Vincular un dispositivo"
   4. Escanea este código QR
   ```

4. **Esperar**: "Conectando..."

5. **Confirmación**: "Conectado ✅"

### Verificar Estado
```
Estado Actual: Conectado ✅

Información:
• Número vinculado: +57 300 123 4567
• Última conexión: Hace 2 minutos
• Mensajes enviados hoy: 15
• Tasa de éxito: 98%

[Desconectar] [Reconectar] [Mensaje de Prueba]
```

### Enviar Mensaje de Prueba
1. Click "Mensaje de Prueba"
2. Ingresar número destino
3. Sistema envía mensaje de prueba
4. Verifica recepción

### Solución de Problemas
Si estado muestra "Desconectado":
1. Click en "Reconectar"
2. Escanear nuevo código QR
3. Confirmar conexión

---

## 🔔 MÓDULO 7: HISTORIAL DE NOTIFICACIONES

### Acceso
- **Menú**: Notificaciones (icono 🔔)
- **Permiso**: Coordinador o Admin

### Lista de Notificaciones

#### Formato de Visualización
```
┌──────────────────────────────────────────────┐
│ 🚨 Falla eléctrica Torre B                   │
│ Para: Juan Pérez (3001234567)               │
│ Estado: ✓✓ Entregado                        │
│ Enviado: 03 Nov 2025 19:35                  │
│ Entregado: 03 Nov 2025 19:35:03             │
│ [Ver Mensaje] [Reintentar]                  │
└──────────────────────────────────────────────┘
```

### Estados de Notificación

| Ícono | Estado | Significado |
|-------|--------|-------------|
| ⏳ | Pendiente | En cola de envío |
| ✅ | Enviado | Salió del servidor |
| ✓✓ | Entregado | Llegó al dispositivo |
| ✓✓ (azul) | Leído | Visto por destinatario |
| ❌ | Fallido | Error en envío |

### Ver Detalle de Mensaje
Click en "Ver Mensaje":
```
═══════════════════════════════════════
DETALLES DE NOTIFICACIÓN
───────────────────────────────────────
Tarea: Falla eléctrica Torre B
Contratista: Juan Pérez
Teléfono: 3001234567

Estado Actual: Entregado ✓✓

Timeline:
• Creado: 03 Nov 19:35:00
• Enviado: 03 Nov 19:35:01
• Entregado: 03 Nov 19:35:03
• Leído: 03 Nov 19:40:15

Intentos de envío: 1 de 3

Mensaje enviado:
───────────────────────────────────────
🚨 TAREA DE EMERGENCIA
────────────────────
Título: Falla eléctrica Torre B
Prioridad: 🔴 CRÍTICA
Tipo: ⚡ Eléctrica

📍 Ubicación:
Calle 123 #45-67, Torre B, Piso 2

⏰ Programado para:
03 Nov 2025 - 19:30

📞 Contacto:
Coordinador: María Rodríguez
Tel: 300-987-6543

ℹ️ Descripción:
Corte total de energía en segundo piso...
───────────────────────────────────────
```

### Reintentar Envío
Si estado es "Fallido":
1. Click en "Reintentar"
2. Sistema intenta nuevamente
3. Máximo 3 intentos
4. Actualiza estado

### Filtros
```
[Estado ▼] [Fecha ▼] [Contratista ▼]

[Aplicar] [Limpiar]
```

---

## 📦 MÓDULO 8: GESTIÓN DE INVENTARIO

### Acceso
- **Menú**: Inventario (icono 📦)
- **Permiso**: Coordinador o Admin

### Agregar Item al Inventario

#### Formulario
```
═══════════════════════════════════════
INFORMACIÓN DEL ITEM
───────────────────────────────────────
Nombre: ________________________________
  Ejemplo: "Agua embotellada 500ml"

Categoría: [Seleccionar ▼]
  • Alimentos
  • Agua potable
  • Medicamentos
  • Herramientas
  • Ropa y abrigo
  • Higiene personal
  • Material de construcción
  • Otro

═══════════════════════════════════════
CANTIDAD
───────────────────────────────────────
Cantidad Actual: _______________________
Unidad de Medida: ______________________
  Ejemplo: unidades, cajas, litros, kg

Stock Mínimo (Alerta): _________________
  Sistema alertará cuando baje de esto

═══════════════════════════════════════
UBICACIÓN Y PROVEEDOR
───────────────────────────────────────
Ubicación de Almacenamiento: ___________
  Ejemplo: "Bodega A - Estante 3"

Proveedor: [Seleccionar ▼]

Fecha de Vencimiento: [📅 Selector]
  (Opcional)

═══════════════════════════════════════
NOTAS
───────────────────────────────────────
Notas Adicionales: _____________________
_______________________________________
```

### Lista de Inventario

#### Visualización
```
┌──────────────────────────────────────────────┐
│ Agua embotellada 500ml                       │
│ Cantidad: 150 unidades | Stock mín: 50      │
│ Ubicación: Bodega A - Estante 3             │
│ Estado: ✅ Stock Normal                      │
│ [Ver] [Editar] [Reabastecer]                │
└──────────────────────────────────────────────┘

┌──────────────────────────────────────────────┐
│ Medicamentos básicos                         │
│ Cantidad: 25 cajas | Stock mín: 30          │
│ Ubicación: Bodega B - Refrigerador          │
│ Estado: 🔴 Stock Bajo                       │
│ Vence: 15 Dic 2025                          │
│ [Ver] [Editar] [Reabastecer] [Alerta]      │
└──────────────────────────────────────────────┘
```

### Reabastecer Inventario
1. Click en "Reabastecer"
2. Ingresar cantidad a agregar:
   ```
   Cantidad actual: 150
   Agregar: _____ unidades
   Nueva cantidad: 150 + _____ = _____
   ```
3. Guardar
4. Sistema registra movimiento

### Alertas Automáticas
Dashboard muestra:
```
🔴 ALERTAS DE INVENTARIO
─────────────────────────
• 3 items bajo stock mínimo
• 2 items próximos a vencer (< 30 días)
```

---

## 🏢 MÓDULO 9: GESTIÓN DE PROVEEDORES

### Acceso
- **Menú**: Proveedores (icono 🏢)
- **Permiso**: Coordinador o Admin

### Agregar Proveedor

#### Formulario
```
═══════════════════════════════════════
DATOS DEL PROVEEDOR
───────────────────────────────────────
Nombre de la Empresa: __________________

Persona de Contacto: ___________________

Teléfono: ______________________________

Email: _________________________________

Dirección: _____________________________
_______________________________________

═══════════════════════════════════════
PRODUCTOS QUE SUMINISTRA
───────────────────────────────────────
Productos: _____________________________
_______________________________________
  Ejemplo: "Agua, alimentos no perecederos, 
           medicamentos básicos"

Estado: [✓] Activo
```

### Lista de Proveedores
```
┌─────────────────────────────────────────┐
│ Distribuidora ABC S.A.                  │
│ Contacto: Juan Merchant                │
│ Tel: 601-234-5678                      │
│ Productos: Agua, alimentos             │
│ [Ver] [Editar] [Desactivar]            │
└─────────────────────────────────────────┘
```

---

**Continúa en MANUAL_USUARIO_PARTE3.md** →
