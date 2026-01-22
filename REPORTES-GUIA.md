# 📊 Módulo de Reportes Avanzados - Guía Completa

## 🎯 Descripción General

El módulo de reportes robusto permite generar reportes personalizados de **todos los componentes del sistema** con filtros avanzados y exportación fácil en múltiples formatos (CSV, PDF, Excel).

---

## ✨ Características Principales

### 1. **Reportes Disponibles**

#### 📋 Tareas
- Filtros: Fecha inicio/fin, Estado, Prioridad, Tipo
- Exportación: CSV, PDF, Excel
- Datos incluidos: Título, Descripción, Tipo, Prioridad, Estado, Ubicación, Asignado a, Fechas, Duración

#### 👥 Contratistas
- Filtros: Especialidad, Disponibilidad, Estado, Calificación mínima, Búsqueda por nombre/documento/teléfono
- Exportación: CSV, PDF
- Datos incluidos: Información personal, Estadísticas de tareas, Contacto de emergencia, Calificación
- **Estadísticas automáticas**: Total tareas, Completadas, Pendientes

#### 📅 Turnos
- Filtros: Día de semana, Estado
- Exportación: CSV
- Datos incluidos: Nombre, Horarios, Días, Contratistas asignados, Estado

#### 🔔 Notificaciones
- Filtros: Fecha inicio/fin, Estado, Contratista
- Exportación: CSV, PDF
- Datos incluidos: Tarea relacionada, Contratista, Estado, Fechas (envío/entrega/lectura), Errores, Reintentos

#### 👤 Usuarios
- Filtros: Rol, Estado
- Exportación: CSV
- Datos incluidos: Nombre, Email, Rol, Teléfono, Estado, Fecha de registro

---

## 🚀 Cómo Usar

### Paso 1: Acceder al Módulo
1. Inicia sesión en la aplicación
2. Ve al menú lateral y haz clic en **"Reportes"**

### Paso 2: Seleccionar Tipo de Reporte
- Haz clic en uno de los 5 botones de tipo de reporte:
  - **Tareas** (Azul)
  - **Contratistas** (Verde)
  - **Turnos** (Morado)
  - **Notificaciones** (Amarillo)
  - **Usuarios** (Rojo)

### Paso 3: Aplicar Filtros
1. Los filtros se muestran automáticamente al seleccionar un tipo de reporte
2. Completa los campos deseados (todos son opcionales)
3. Haz clic en **"Generar Reporte"**

### Paso 4: Ver Resultados
- Los resultados se muestran en una tabla interactiva
- El contador muestra el total de registros encontrados

### Paso 5: Exportar
Selecciona el formato deseado:
- 📄 **CSV**: Archivo de texto separado por comas (compatible con Excel, Google Sheets)
- 📑 **PDF**: Documento PDF con formato profesional
- 📊 **Excel**: Archivo .xlsx (solo para Tareas, con estilos)

---

## 🎨 Formatos de Exportación

### CSV (Valores Separados por Comas)
- ✅ Compatible con Excel, Google Sheets, LibreOffice
- ✅ Incluye BOM UTF-8 para caracteres especiales (tildes, ñ)
- ✅ Ideal para análisis de datos y manipulación
- ✅ Todos los reportes tienen exportación CSV

**Ejemplo de uso:**
```
ID,Nombre,Especialidad,Teléfono,...
123abc,Juan Pérez,Electricista,3001234567,...
```

### PDF (Documento Portátil)
- ✅ Formato profesional con encabezados y pie de página
- ✅ Incluye fecha de generación
- ✅ Diseño limpio y legible
- ✅ Ideal para presentaciones e informes oficiales
- ✅ Colores diferenciados por estado

**Disponible para:**
- Tareas
- Contratistas
- Notificaciones

### Excel (.xlsx)
- ✅ Hoja de cálculo nativa de Excel
- ✅ Encabezados con formato (colores, negrita)
- ✅ Columnas con ancho optimizado
- ✅ Ideal para análisis avanzado

**Disponible para:**
- Tareas (con estilos profesionales)

---

## 🔍 Filtros Avanzados por Tipo de Reporte

### 📋 Tareas
| Filtro | Opciones |
|--------|----------|
| **Fecha Inicio** | Selector de fecha |
| **Fecha Fin** | Selector de fecha |
| **Estado** | Todos, Pendiente, Asignada, En Progreso, Completada, Cancelada |
| **Prioridad** | Todas, Baja, Media, Alta, Crítica |
| **Tipo** | Todos, Incendio, Inundación, Terremoto, Deslizamiento, Accidente, Otro |

### 👥 Contratistas
| Filtro | Opciones |
|--------|----------|
| **Especialidad** | Todas, Electricista, Plomero, Albañil, Carpintero, Técnico |
| **Disponibilidad** | Todos, Disponibles, No Disponibles |
| **Estado** | Todos, Activos, Inactivos |
| **Calificación Mínima** | Todas, 1+, 2+, 3+, 4+, 5 estrellas |
| **Búsqueda** | Texto libre (nombre, documento, teléfono) |

### 📅 Turnos
| Filtro | Opciones |
|--------|----------|
| **Día de Semana** | Todos, Lunes, Martes, Miércoles, Jueves, Viernes, Sábado, Domingo |
| **Estado** | Todos, Activos, Inactivos |

### 🔔 Notificaciones
| Filtro | Opciones |
|--------|----------|
| **Fecha Inicio** | Selector de fecha |
| **Fecha Fin** | Selector de fecha |
| **Estado** | Todos, Pendiente, Enviado, Entregado, Leído, Fallido |

### 👤 Usuarios
| Filtro | Opciones |
|--------|----------|
| **Rol** | Todos, Administrador, Coordinador, Visualizador |
| **Estado** | Todos, Activos, Inactivos |

---

## 📊 Ejemplos de Uso

### Ejemplo 1: Reporte de Tareas Críticas del Último Mes
```
1. Seleccionar tipo: Tareas
2. Filtros:
   - Fecha Inicio: 01/12/2024
   - Fecha Fin: 31/12/2024
   - Prioridad: Crítica
3. Generar Reporte
4. Exportar a PDF para presentación
```

### Ejemplo 2: Contratistas Electricistas Disponibles
```
1. Seleccionar tipo: Contratistas
2. Filtros:
   - Especialidad: Electricista
   - Disponibilidad: Disponibles
   - Estado: Activos
   - Calificación Mínima: 4+
3. Generar Reporte
4. Exportar a CSV para contacto masivo
```

### Ejemplo 3: Notificaciones Fallidas para Reenvío
```
1. Seleccionar tipo: Notificaciones
2. Filtros:
   - Estado: Fallido
   - Fecha Inicio: Última semana
3. Generar Reporte
4. Exportar a CSV para análisis de errores
```

---

## 🛠️ Características Técnicas

### Backend (API)
**Nuevas Rutas Implementadas:**

#### Reportes
- `POST /api/reports/contractors` - Reporte de contratistas
- `POST /api/reports/shifts` - Reporte de turnos
- `POST /api/reports/notifications` - Reporte de notificaciones
- `POST /api/reports/users` - Reporte de usuarios

#### Exportación CSV
- `POST /api/reports/export/tasks/csv`
- `POST /api/reports/export/contractors/csv`
- `POST /api/reports/export/shifts/csv`
- `POST /api/reports/export/notifications/csv`
- `POST /api/reports/export/users/csv`

#### Exportación PDF
- `POST /api/reports/export/contractors/pdf`
- `POST /api/reports/export/notifications/pdf`

### Frontend (React)
**Nuevo Componente:**
- `ReportsAdvanced.jsx` - Interfaz completa de reportes con:
  - Selección visual de tipo de reporte
  - Filtros dinámicos según el tipo
  - Vista previa de resultados
  - Múltiples botones de exportación
  - Diseño responsive y moderno

### Dependencias Nuevas
```json
{
  "json2csv": "^6.0.0"  // Para exportación CSV
}
```

---

## 🎯 Ventajas del Módulo

### ✅ Robusto
- Manejo de errores completo
- Validación de datos
- Feedback visual al usuario

### ✅ Intuitivo
- Interfaz visual clara
- Filtros contextuales
- Mensajes de éxito/error

### ✅ Completo
- Cubre todos los componentes del sistema
- Múltiples formatos de exportación
- Filtros avanzados y personalizables

### ✅ Profesional
- PDFs con diseño corporativo
- CSVs con UTF-8 para caracteres especiales
- Excel con estilos y formato

### ✅ Escalable
- Fácil agregar nuevos tipos de reportes
- Arquitectura modular
- Código reutilizable

---

## 🔐 Seguridad

- ✅ Todas las rutas requieren autenticación (middleware `auth`)
- ✅ Validación de datos en backend
- ✅ Prevención de inyección SQL (Mongoose)
- ✅ Control de acceso basado en roles

---

## 📈 Métricas y Estadísticas

### Contratistas
Cada reporte de contratistas incluye automáticamente:
- **Total de tareas** asignadas
- **Tareas completadas** (éxito)
- **Tareas pendientes** (en cola)

Esto permite evaluar el desempeño sin necesidad de consultas adicionales.

---

## 🚀 Próximas Mejoras Posibles

1. **Gráficos Visuales**
   - Integrar Recharts para visualización de datos
   - Gráficos de barras, líneas y pastel

2. **Reportes Programados**
   - Envío automático por email
   - Programación semanal/mensual

3. **Reportes Comparativos**
   - Comparar períodos
   - Tendencias y análisis

4. **Filtros Guardados**
   - Guardar configuraciones de filtros
   - Reportes favoritos

5. **Exportación a Excel Avanzada**
   - Múltiples hojas
   - Gráficos integrados
   - Formato condicional

---

## 📞 Soporte

Para preguntas o problemas con el módulo de reportes:
1. Verifica que estés autenticado
2. Revisa los logs del servidor en la consola
3. Asegúrate de que MongoDB esté conectado
4. Verifica que json2csv esté instalado: `npm list json2csv`

---

## 📝 Notas Técnicas

### Codificación UTF-8
Todos los CSVs incluyen BOM (Byte Order Mark) para garantizar la correcta visualización de:
- Tildes (á, é, í, ó, ú)
- Ñ/ñ
- Caracteres especiales

### Límites de Exportación PDF
Las notificaciones PDF están limitadas a 100 registros para evitar archivos muy grandes. Para reportes más extensos, usa CSV o Excel.

### Formato de Fechas
Todas las fechas se formatean en español colombiano (es-CO):
- Formato corto: DD/MM/AAAA
- Formato largo: DD/MM/AAAA HH:MM:SS

---

**¡Módulo de reportes listo para usar! 🎉**
