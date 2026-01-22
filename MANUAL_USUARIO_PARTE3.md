# 📘 MANUAL DE USUARIO - PARTE 3
## Sistema de Gestión de Emergencias - Casos de Uso y Mejores Prácticas

**Versión:** 1.0.0 | **Fecha:** Noviembre 2025

---

## 🏠 MÓDULO 10: BENEFICIARIOS

### Registrar Beneficiario
```
Nombre, ID, Teléfono, Dirección
Tamaño de familia
Vulnerabilidad: Alta/Media/Baja
Notas especiales
```

### Filtrar
```
[Todos] [Alta] [Media] [Baja]
Búsqueda por nombre
```

---

## 🚚 MÓDULO 11: ENTREGAS

### Crear Entrega
1. Seleccionar items del inventario
2. Asignar beneficiario
3. Definir responsable y ubicación
4. Sistema decrementa inventario automáticamente

### Estados
```
Pendiente → En Ruta → Entregado
             ↓
         Cancelado
```

---

## 📊 MÓDULO 12: REPORTES

### Tipos Disponibles

**1. Tareas por Período**
- Filtros: Fecha, estado, prioridad, tipo
- Métricas: Total, completadas, tiempos promedio
- Export: Excel/PDF

**2. Desempeño Contratistas**
- Ranking por completadas
- Tasa de éxito
- Tiempo promedio respuesta

**3. Inventario**
- Stock actual/bajo/sin stock
- Items por vencer
- Movimientos del período

**4. Entregas**
- Total y por estado
- Beneficiarios atendidos
- Items distribuidos

---

## 🎓 CASO DE USO 1: EMERGENCIA INCENDIO

```
14:30 → Reporte recibido
14:31 → Login al sistema
14:32 → Consultar contratista disponible
14:33 → Crear tarea CRÍTICA
14:34 → Sistema envía WhatsApp automático
14:34 → Contratista lee notificación
14:35 → Estado: En progreso
15:45 → Trabajo completado
15:46 → Cerrar tarea con notas

Tiempo total: 1h 17min ✅
```

---

## 🎓 CASO DE USO 2: DISTRIBUCIÓN POST-INUNDACIÓN

**Día 1: Evaluación**
- Registrar 15 familias afectadas
- Clasificar por vulnerabilidad
- Verificar inventario disponible

**Día 2-4: Distribución**
- Prioridad: Alta vulnerabilidad primero
- Crear entregas con items específicos
- Actualizar estados en campo
- Sistema decrementa inventario automático

**Resultado:**
- 15 familias atendidas
- 60 personas beneficiadas
- Reporte ejecutivo generado

---

## 💡 MEJORES PRÁCTICAS

### Administradores
✅ **Seguridad**
- Cambiar password admin inicial
- Permisos mínimos necesarios
- Backup semanal MongoDB
- Revisar logs de acceso

✅ **Mantenimiento**
- Diario: Verificar WhatsApp, alertas
- Semanal: Reportes, inventarios, turnos
- Mensual: Métricas, backup completo

### Coordinadores
✅ **Emergencias**
- Descripciones detalladas
- Prioridades correctas
- Actualizar estados en tiempo real
- Cerrar tareas el mismo día

✅ **Notificaciones**
- Verificar números correctos
- Formato: 573001234567
- Confirmar recepción en críticas
- Llamar si falla 2 veces

✅ **Inventario**
- Revisar alertas diariamente
- Stock mínimo = 2 semanas
- Rotar por fecha vencimiento
- Reabastecer anticipadamente

### Visualizadores
✅ **Reportes**
- Exportar regularmente
- Comparar períodos
- Identificar tendencias
- Documentar hallazgos

---

## 🔧 SOLUCIÓN DE PROBLEMAS

### No puedo iniciar sesión
1. Verificar mayúsculas/espacios
2. Contactar admin para restablecer
3. Verificar que usuario esté activo

### WhatsApp no conecta
1. Verificar internet
2. Eliminar carpeta `whatsapp-session`
3. Reiniciar: `npm run dev`
4. Escanear nuevo QR
5. Verificar puerto 5000 libre

### Notificaciones no llegan
1. Verificar conexión WhatsApp (✅ Conectado)
2. Formato número: 573001234567
3. Verificar WhatsApp activo en móvil
4. Reintentar envío (max 3 veces)
5. Alternativa: llamada telefónica

### Sistema lento
1. Verificar conexión internet
2. Cerrar tabs innecesarios
3. Limpiar caché navegador
4. Usar filtros en consultas grandes
5. Limitar rangos de fecha en reportes

### Error al exportar
1. Permitir descargas en navegador
2. Reducir tamaño con filtros
3. Probar otro formato (Excel/PDF)
4. Verificar espacio en disco

---

## 📞 SOPORTE

### Reportar Bugs - Incluir:
1. **Descripción**: Qué pasó
2. **Pasos**: Cómo reproducir
3. **Esperado**: Qué debería pasar
4. **Actual**: Qué pasó realmente
5. **Info**: Navegador, rol, fecha/hora, captura

### Niveles
- **Nivel 1**: Consultar este manual
- **Nivel 2**: Contactar administrador
- **Nivel 3**: Soporte técnico (críticos)

---

## 📚 RECURSOS

- `README.md` - Instalación completa
- `QUICK_START.md` - Inicio rápido 5 min
- `REPORTE_ARQUITECTURA.md` - Documentación técnica
- `FEATURES.md` - Lista de funcionalidades

---

## ✅ CHECKLIST DE INICIO

### Primera Configuración
- [ ] Ejecutar `npm run setup`
- [ ] Login con admin@demo.com
- [ ] Configurar WhatsApp (escanear QR)
- [ ] Crear usuarios adicionales
- [ ] Registrar contratistas (mínimo 5)
- [ ] Configurar turnos
- [ ] Cargar inventario inicial
- [ ] Registrar proveedores
- [ ] Enviar tarea de prueba
- [ ] Verificar notificación recibida
- [ ] Generar reporte de prueba
- [ ] Cambiar password admin

### Operación Diaria
- [ ] Verificar conexión WhatsApp
- [ ] Revisar tareas pendientes
- [ ] Revisar alertas de inventario
- [ ] Actualizar estados de tareas
- [ ] Verificar entregas programadas
- [ ] Cerrar tareas completadas

### Revisión Semanal
- [ ] Generar reporte de tareas
- [ ] Revisar desempeño contratistas
- [ ] Actualizar inventarios
- [ ] Verificar beneficiarios activos
- [ ] Reabastecer items bajo stock

---

**FIN DEL MANUAL DE USUARIO**

Para más información consultar:
- MANUAL_USUARIO_PARTE1.md (Alcance y Diagramas)
- MANUAL_USUARIO_PARTE2.md (Guía por Módulo)
- REPORTE_ARQUITECTURA.md (Documentación Técnica)
