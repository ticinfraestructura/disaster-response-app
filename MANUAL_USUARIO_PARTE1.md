# 📘 MANUAL DE USUARIO - PARTE 1
## Sistema de Gestión de Emergencias - Alcance y Diagramas

**Versión:** 1.0.0 | **Fecha:** Noviembre 2025

---

## 📑 ÍNDICE DEL MANUAL COMPLETO

- **PARTE 1** (Este documento): Alcance del Sistema y Diagramas de Flujo
- **PARTE 2**: Guía de Uso por Módulo
- **PARTE 3**: Casos de Uso y Mejores Prácticas

---

## 🎯 ALCANCE DEL SISTEMA

### Propósito
Sistema web integral para coordinar la respuesta ante desastres naturales y emergencias, facilitando la comunicación automatizada con personal de respuesta y la administración eficiente de recursos.

### Objetivos Principales
1. **Centralizar** la gestión de personal, recursos y operaciones
2. **Automatizar** notificaciones vía WhatsApp
3. **Optimizar** asignación de tareas según especialidad
4. **Monitorear** en tiempo real el estado de operaciones
5. **Generar** reportes para análisis y decisiones
6. **Garantizar** trazabilidad completa

---

## ✅ FUNCIONALIDADES INCLUIDAS

### 1. Gestión de Personal
- **Usuarios del Sistema**: Admin, Coordinador, Visualizador con permisos diferenciados
- **Contratistas**: Registro completo con especialidades y disponibilidad
- **Turnos**: Organización de horarios y asignación de personal
- **Control de disponibilidad** en tiempo real

### 2. Gestión de Emergencias
- **Tareas**: Creación, seguimiento y actualización de emergencias
- **Tipos**: Incendio, inundación, terremoto, médica, eléctrica, otras
- **Prioridades**: Baja, media, alta, crítica
- **Estados**: Pendiente, en progreso, completado, cancelado
- **Asignación automática** según especialidad

### 3. Notificaciones Automatizadas
- **Integración WhatsApp Web** con código QR
- **Envío automático** al crear/asignar tareas
- **Mensajes personalizados** con detalles completos
- **Sistema de reintentos** (máximo 3 intentos)
- **Seguimiento de estado**: pendiente, enviado, entregado, leído, fallido
- **Historial completo** de notificaciones

### 4. Gestión de Recursos
- **Inventario**: Control de suministros con alertas de stock bajo
- **Proveedores**: Directorio completo con productos
- **Fechas de vencimiento** y ubicaciones de almacenamiento
- **Reabastecimiento** con trazabilidad

### 5. Gestión de Beneficiarios
- **Registro de afectados** con información completa
- **Clasificación por vulnerabilidad**: alta, media, baja
- **Datos de familia** y contactos
- **Historial de ayudas** recibidas

### 6. Sistema de Entregas
- **Programación de distribuciones** de ayuda
- **Asignación de recursos** a beneficiarios
- **Control de estados**: pendiente, en ruta, entregado, cancelado
- **Actualización automática** de inventario
- **Trazabilidad completa**

### 7. Reportes y Análisis
- **Dashboard en tiempo real** con métricas clave
- **Reportes personalizados** por fecha, estado, prioridad
- **Análisis de desempeño** de contratistas
- **Estadísticas de inventario** y entregas
- **Exportación Excel y PDF**

---

## ❌ FUERA DEL ALCANCE

### No Incluido en Versión Actual
- ❌ Aplicación móvil nativa
- ❌ Geolocalización GPS en tiempo real
- ❌ Videollamadas o llamadas de voz
- ❌ Notificaciones por SMS o email
- ❌ Chat en tiempo real entre usuarios
- ❌ Integración con ERP/CRM externos
- ❌ Sistema de pagos o facturación
- ❌ Inteligencia artificial predictiva

### Capacidades Técnicas

| Métrica | Límite Recomendado |
|---------|-------------------|
| Usuarios concurrentes | 50 |
| Contratistas | 5,000 |
| Tareas por día | 1,000 |
| Notificaciones/hora | 500 |
| Tamaño archivos | 10 MB |

---

## 📊 DIAGRAMA 1: ARQUITECTURA GENERAL

```
┌─────────────────────────────────────────────────┐
│          ENTRADA DE INFORMACIÓN                 │
│                                                  │
│  [Administrador] [Coordinador] [Visualizador]  │
│         │              │              │          │
│         └──────────────┴──────────────┘          │
│                        ↓                         │
│              ┌──────────────────┐               │
│              │ Autenticación JWT│               │
│              └──────────────────┘               │
└─────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────┐
│         CAPA DE PRESENTACIÓN                    │
│                                                  │
│  ┌──────────────────────────────────────────┐  │
│  │    INTERFAZ WEB (React SPA)              │  │
│  │  • Formularios de captura                │  │
│  │  • Dashboard y visualizaciones           │  │
│  │  • Consultas y reportes                  │  │
│  └──────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
                        ↓
            (REST API - JSON sobre HTTP)
                        ↓
┌─────────────────────────────────────────────────┐
│         CAPA DE APLICACIÓN                      │
│                                                  │
│  ┌──────────────────────────────────────────┐  │
│  │   API REST (Node.js + Express)           │  │
│  │  • Validación de datos                   │  │
│  │  • Autorización por rol                  │  │
│  │  • Lógica de negocio                     │  │
│  └──────────────────────────────────────────┘  │
│                                                  │
│  ┌─────────┐  ┌──────────┐  ┌──────────┐      │
│  │WhatsApp │  │Notification│ │ Reports  │      │
│  │Service  │  │  Service   │ │Generator │      │
│  └─────────┘  └──────────┘  └──────────┘      │
└─────────────────────────────────────────────────┘
         ↓              ↓              ↓
┌──────────────┐ ┌─────────────┐ ┌──────────┐
│ WhatsApp API │ │   MongoDB   │ │Excel/PDF │
│  (Externo)   │ │  Database   │ │  Files   │
└──────────────┘ └─────────────┘ └──────────┘
         ↓              ↓              ↓
┌─────────────────────────────────────────────────┐
│         SALIDA DE INFORMACIÓN                   │
│                                                  │
│  • Confirmaciones de operaciones                │
│  • Notificaciones WhatsApp enviadas             │
│  • Reportes Excel/PDF descargables              │
│  • Dashboard actualizado en tiempo real         │
│  • Alertas de stock bajo                        │
│  • Estadísticas y análisis                      │
└─────────────────────────────────────────────────┘
```

---

## 🔄 DIAGRAMA 2: FLUJO DE GESTIÓN DE EMERGENCIAS

```
[EVENTO] Emergencia detectada en campo
    │
    ↓
┌──────────────────────────────────────┐
│ 1. AUTENTICACIÓN                     │
│ • Login al sistema                   │
│ • Validación de credenciales         │
│ • Generación de token JWT            │
│ ⏱️ Tiempo: 5 segundos                 │
└──────────────────────────────────────┘
    │
    ↓
┌──────────────────────────────────────┐
│ 2. VERIFICAR RECURSOS DISPONIBLES    │
│ • Consulta módulo "Contratistas"     │
│ • Filtra por especialidad            │
│ • Verifica disponibilidad            │
│ • Selecciona contratista óptimo      │
│ ⏱️ Tiempo: 30 segundos                │
└──────────────────────────────────────┘
    │
    ↓
┌──────────────────────────────────────┐
│ 3. CREAR TAREA DE EMERGENCIA         │
│ Formulario completa:                 │
│ • Título y descripción               │
│ • Tipo y prioridad                   │
│ • Ubicación                          │
│ • Asignación de contratista          │
│ • Fecha/hora programada              │
│ ⏱️ Tiempo: 1-2 minutos                │
└──────────────────────────────────────┘
    │
    ↓
┌──────────────────────────────────────┐
│ 4. PROCESAMIENTO AUTOMÁTICO          │
│ Sistema ejecuta:                     │
│ • Validación de datos                │
│ • Guardado en MongoDB                │
│ • Construcción de mensaje            │
│ • Envío a WhatsApp Service           │
│ • Creación de notificación           │
│ ⏱️ Tiempo: 2-5 segundos               │
└──────────────────────────────────────┘
    │
    ↓
┌──────────────────────────────────────┐
│ 5. ENVÍO DE NOTIFICACIÓN WHATSAPP    │
│ Formato del mensaje:                 │
│                                      │
│ 🚨 TAREA DE EMERGENCIA               │
│ ────────────────────                 │
│ Título: [...]                        │
│ Prioridad: 🔴 CRÍTICA                │
│ Tipo: ⚡ Eléctrica                   │
│ 📍 Ubicación: [...]                  │
│ ⏰ Programado: [fecha/hora]          │
│ 📞 Contacto: [...]                   │
│                                      │
│ ⏱️ Tiempo: 3-5 segundos               │
└──────────────────────────────────────┘
    │
    ↓
┌──────────────────────────────────────┐
│ 6. RECEPCIÓN EN MÓVIL                │
│ • Contratista recibe notificación    │
│ • Sistema registra: enviado          │
│ • Sistema registra: entregado        │
│ • Sistema registra: leído            │
│ ⏱️ Tiempo: Inmediato                  │
└──────────────────────────────────────┘
    │
    ↓
┌──────────────────────────────────────┐
│ 7. SEGUIMIENTO EN SISTEMA            │
│ • Monitoreo en dashboard             │
│ • Actualización de estados           │
│ • Opción de reenvío si falla         │
│ ⏱️ Tiempo: Continuo                   │
└──────────────────────────────────────┘
    │
    ↓
┌──────────────────────────────────────┐
│ 8. ACTUALIZACIÓN DE PROGRESO         │
│ Estados:                             │
│ Pendiente → En progreso → Completado │
│ • Coordinador actualiza              │
│ • Sistema registra timestamps        │
│ • Historial completo guardado        │
│ ⏱️ Tiempo: Variable (horas)           │
└──────────────────────────────────────┘
    │
    ↓
┌──────────────────────────────────────┐
│ 9. CIERRE Y DOCUMENTACIÓN            │
│ • Cambio de estado a "Completado"    │
│ • Registro de notas finales          │
│ • Cálculo de métricas                │
│ • Actualización de estadísticas      │
│ ⏱️ Tiempo: 1 minuto                   │
└──────────────────────────────────────┘
    │
    ↓
[FIN] Emergencia gestionada y documentada
```

---

## 📱 DIAGRAMA 3: CONFIGURACIÓN INICIAL

```
[INICIO] Sistema instalado
    │
    ↓
1. EJECUTAR SETUP
   npm run setup
   Crea usuario admin
    │
    ↓
2. INICIAR APLICACIÓN
   npm run dev
   Backend + Frontend
    │
    ↓
3. PRIMER LOGIN
   Email: admin@demo.com
   Password: admin123
    │
    ↓
4. CONFIGURAR WHATSAPP
   • Menú WhatsApp
   • Escanear código QR
   • Confirmar conexión
    │
    ↓
5. REGISTRAR CONTRATISTAS
   • Datos personales
   • Especialidades
   • Contactos
    │
    ↓
6. CONFIGURAR TURNOS
   • Horarios
   • Asignación de personal
    │
    ↓
7. CARGAR INVENTARIO
   • Items de emergencia
   • Stocks mínimos
    │
    ↓
8. PRUEBA DEL SISTEMA
   • Tarea de prueba
   • Verificar notificación
    │
    ↓
[FIN] Sistema listo para operación
```

---

## 🚚 DIAGRAMA 4: GESTIÓN DE ENTREGAS

```
[INICIO] Necesidad de distribuir ayuda
    │
    ↓
1. IDENTIFICAR BENEFICIARIOS
   • Filtrar por vulnerabilidad
   • Seleccionar destinatarios
    │
    ↓
2. VERIFICAR INVENTARIO
   • Consultar disponibilidad
   • Confirmar cantidades
    │
    ↓
3. CREAR ENTREGA
   • Seleccionar items
   • Definir cantidades
   • Asignar beneficiario
   • Indicar ubicación
    │
    ↓
4. PROCESAMIENTO AUTOMÁTICO
   • Validar stock
   • Crear registro
   • Decrementar inventario
   • Estado: Pendiente
    │
    ↓
5. PREPARACIÓN
   • Empacar suministros
   • Actualizar: En ruta
    │
    ↓
6. ENTREGA EN CAMPO
   • Entregar a beneficiario
   • Actualizar: Entregado
   • Registrar fecha/hora
    │
    ↓
7. ACTUALIZACIÓN INVENTARIO
   • Stock actualizado automáticamente
   • Alerta si < stock mínimo
    │
    ↓
8. GENERACIÓN DE REPORTES
   • Entregas del día
   • Consumo de inventario
   • Necesidades de reabastecimiento
    │
    ↓
[FIN] Entrega completada y documentada
```

---

## 💡 CONCEPTOS CLAVE

### Roles de Usuario
- **Admin**: Control total, gestión de usuarios, configuración
- **Coordinador**: Operación diaria, creación de tareas, gestión de recursos
- **Visualizador**: Solo lectura, consultas y reportes

### Estados de Tarea
- **Pendiente**: Recién creada, esperando inicio
- **En progreso**: Contratista trabajando en ella
- **Completado**: Trabajo terminado exitosamente
- **Cancelado**: Tarea cancelada antes de completar

### Estados de Notificación
- **⏳ Pendiente**: En cola de envío
- **✅ Enviado**: Salió del servidor
- **✓✓ Entregado**: Llegó al dispositivo
- **✓✓ Leído**: Visto por destinatario (azul)
- **❌ Fallido**: Error en envío

### Niveles de Prioridad
- **🔴 Crítica**: Respuesta inmediata, vida en riesgo
- **🟠 Alta**: Respuesta en horas, situación seria
- **🟡 Media**: Respuesta en día, importante
- **🔵 Baja**: Programable, no urgente

---

**Continúa en MANUAL_USUARIO_PARTE2.md** →
