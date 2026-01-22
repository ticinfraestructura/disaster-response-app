# 🚨 Sistema de Gestión de Emergencias

Sistema completo de notificaciones WhatsApp para gestión de contratistas en atención a desastres y emergencias.

## 📋 Características Principales

### ✅ Gestión Completa (CRUD)
- **Usuarios**: Administración de usuarios con roles (Admin, Coordinador, Visualizador)
- **Contratistas**: Gestión de contratistas con especialidades y disponibilidad
- **Turnos**: Organización de turnos de trabajo con asignación de contratistas
- **Tareas**: Creación y seguimiento de tareas de emergencia
- **Notificaciones**: Historial completo de notificaciones WhatsApp

### 📱 Notificaciones WhatsApp
- Integración completa con WhatsApp Web
- Envío automático al asignar tareas
- Mensajes personalizados con detalles de emergencia
- Sistema de reintentos para mensajes fallidos
- Seguimiento de estado (enviado, entregado, leído)

### 📊 Reportes Personalizados
- Dashboard con estadísticas en tiempo real
- Reporte de desempeño de contratistas
- Reportes personalizados por fecha, estado y prioridad
- Exportación a Excel y PDF
- Análisis de tendencias y métricas

### 🔐 Seguridad
- Autenticación JWT
- Control de acceso basado en roles
- Encriptación de contraseñas con bcrypt
- Validación de datos en frontend y backend

## 🛠️ Tecnologías Utilizadas

### Backend
- **Node.js** + **Express**: API RESTful
- **MongoDB** + **Mongoose**: Base de datos
- **WhatsApp Web.js**: Integración WhatsApp
- **JWT**: Autenticación
- **ExcelJS** + **PDFKit**: Generación de reportes

### Frontend
- **React 18**: Framework UI
- **Vite**: Build tool
- **TailwindCSS**: Estilos
- **React Router**: Navegación
- **Zustand**: State management
- **React Hook Form**: Formularios
- **Axios**: HTTP client
- **Recharts**: Gráficos
- **date-fns**: Manejo de fechas

## 📦 Instalación

### Prerrequisitos
- Node.js 16+ 
- MongoDB 5+
- npm o yarn

### 1. Clonar el repositorio
```bash
cd disaster-response-app
```

### 2. Instalar dependencias

#### Backend
```bash
npm install
```

#### Frontend
```bash
cd client
npm install
cd ..
```

### 3. Configurar variables de entorno

Crear archivo `.env` en la raíz del proyecto:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/disaster-response

# JWT Secret (cambiar en producción)
JWT_SECRET=tu_clave_secreta_super_segura_aqui

# WhatsApp Configuration
WHATSAPP_SESSION_PATH=./whatsapp-session

# Frontend URL
FRONTEND_URL=http://localhost:5173
```

### 4. Iniciar MongoDB

```bash
# Windows
mongod

# Linux/Mac
sudo systemctl start mongod
```

### 5. Iniciar la aplicación

#### Modo desarrollo (backend y frontend simultáneamente)
```bash
npm run dev
```

#### O iniciar por separado:

**Backend:**
```bash
npm run server
```

**Frontend:**
```bash
npm run client
```

La aplicación estará disponible en:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## 🚀 Uso

### 1. Primer inicio de sesión

Credenciales por defecto (crear manualmente en MongoDB o usar registro):
```
Email: admin@demo.com
Password: admin123
```

### 2. Configurar WhatsApp

1. Ir a **WhatsApp** en el menú lateral
2. Hacer clic en **Iniciar Conexión**
3. Escanear el código QR con WhatsApp
4. Esperar confirmación de conexión

### 3. Crear contratistas

1. Ir a **Contratistas**
2. Hacer clic en **Nuevo Contratista**
3. Llenar el formulario con:
   - Nombre completo
   - Identificación
   - Teléfono (formato: 3001234567)
   - Email
   - Especialidad
   - Información de contacto de emergencia

### 4. Crear turnos

1. Ir a **Turnos**
2. Hacer clic en **Nuevo Turno**
3. Definir horarios y días de la semana
4. Asignar contratistas al turno

### 5. Crear tareas de emergencia

1. Ir a **Tareas**
2. Hacer clic en **Nueva Tarea**
3. Llenar información:
   - Título y descripción
   - Tipo de emergencia
   - Prioridad (baja, media, alta, crítica)
   - Ubicación
   - Contratista asignado
   - Fecha y hora programada
4. Al guardar, se enviará automáticamente una notificación WhatsApp

### 6. Generar reportes

1. Ir a **Reportes**
2. Seleccionar filtros (fechas, estado, prioridad)
3. Hacer clic en **Generar Reporte**
4. Exportar a Excel o PDF según necesidad

## 📱 Estructura del Proyecto

```
disaster-response-app/
├── server/                      # Backend
│   ├── models/                  # Modelos de MongoDB
│   │   ├── User.js
│   │   ├── Contractor.js
│   │   ├── Shift.js
│   │   ├── Task.js
│   │   └── Notification.js
│   ├── routes/                  # Rutas API
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── contractors.js
│   │   ├── shifts.js
│   │   ├── tasks.js
│   │   ├── notifications.js
│   │   ├── whatsapp.js
│   │   └── reports.js
│   ├── services/                # Servicios
│   │   ├── whatsappService.js
│   │   └── notificationService.js
│   ├── middleware/              # Middleware
│   │   └── auth.js
│   └── index.js                 # Punto de entrada
├── client/                      # Frontend
│   ├── src/
│   │   ├── components/          # Componentes React
│   │   │   └── Layout.jsx
│   │   ├── pages/               # Páginas
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Tasks.jsx
│   │   │   ├── Contractors.jsx
│   │   │   ├── Shifts.jsx
│   │   │   ├── Notifications.jsx
│   │   │   ├── Reports.jsx
│   │   │   ├── Users.jsx
│   │   │   └── WhatsAppConfig.jsx
│   │   ├── store/               # State management
│   │   │   └── useAuthStore.js
│   │   ├── lib/                 # Utilidades
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 🔑 Roles y Permisos

### Administrador
- Acceso completo al sistema
- Gestión de usuarios
- Eliminación de registros
- Configuración de WhatsApp

### Coordinador
- Gestión de tareas
- Gestión de contratistas
- Gestión de turnos
- Visualización de reportes
- Envío de notificaciones

### Visualizador
- Solo lectura
- Visualización de dashboard
- Visualización de tareas
- Visualización de reportes

## 📊 API Endpoints

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/me` - Obtener usuario actual

### Usuarios
- `GET /api/users` - Listar usuarios
- `GET /api/users/:id` - Obtener usuario
- `PUT /api/users/:id` - Actualizar usuario
- `DELETE /api/users/:id` - Eliminar usuario

### Contratistas
- `GET /api/contractors` - Listar contratistas
- `POST /api/contractors` - Crear contratista
- `PUT /api/contractors/:id` - Actualizar contratista
- `DELETE /api/contractors/:id` - Eliminar contratista
- `PATCH /api/contractors/:id/availability` - Toggle disponibilidad

### Turnos
- `GET /api/shifts` - Listar turnos
- `POST /api/shifts` - Crear turno
- `PUT /api/shifts/:id` - Actualizar turno
- `DELETE /api/shifts/:id` - Eliminar turno
- `POST /api/shifts/:id/contractors/:contractorId` - Agregar contratista
- `DELETE /api/shifts/:id/contractors/:contractorId` - Remover contratista

### Tareas
- `GET /api/tasks` - Listar tareas
- `POST /api/tasks` - Crear tarea (envía notificación)
- `PUT /api/tasks/:id` - Actualizar tarea
- `DELETE /api/tasks/:id` - Eliminar tarea
- `PATCH /api/tasks/:id/status` - Actualizar estado
- `POST /api/tasks/:id/resend-notification` - Reenviar notificación

### Notificaciones
- `GET /api/notifications` - Listar notificaciones
- `GET /api/notifications/:id` - Obtener notificación
- `POST /api/notifications/:id/retry` - Reintentar envío
- `GET /api/notifications/stats/summary` - Estadísticas

### WhatsApp
- `GET /api/whatsapp/status` - Estado de conexión
- `GET /api/whatsapp/qr` - Obtener código QR
- `POST /api/whatsapp/reconnect` - Reconectar
- `POST /api/whatsapp/test` - Enviar mensaje de prueba

### Reportes
- `GET /api/reports/dashboard` - Estadísticas dashboard
- `POST /api/reports/tasks-by-date` - Reporte personalizado
- `GET /api/reports/contractor-performance` - Desempeño contratistas
- `POST /api/reports/export/tasks/excel` - Exportar Excel
- `POST /api/reports/export/tasks/pdf` - Exportar PDF

## 🔧 Configuración Avanzada

### Formato de números WhatsApp

Los números deben incluir código de país sin el símbolo +:
- Colombia: `573001234567`
- México: `525512345678`
- España: `34612345678`

### Personalizar mensajes

Editar `server/services/notificationService.js` método `buildNotificationMessage()`

### Agregar nuevos tipos de emergencia

1. Actualizar enum en `server/models/Task.js`
2. Actualizar opciones en `client/src/pages/Tasks.jsx`

### Cambiar tema de colores

Editar `client/tailwind.config.js` sección `theme.extend.colors`

## 🐛 Solución de Problemas

### WhatsApp no se conecta
1. Verificar que el puerto 5000 esté disponible
2. Limpiar carpeta `whatsapp-session`
3. Reiniciar el servidor
4. Generar nuevo código QR

### Error de conexión a MongoDB
1. Verificar que MongoDB esté corriendo
2. Verificar la URI en `.env`
3. Crear la base de datos manualmente si es necesario

### Notificaciones no se envían
1. Verificar conexión WhatsApp en `/whatsapp`
2. Verificar formato de número de teléfono
3. Revisar logs del servidor
4. Intentar enviar mensaje de prueba

### Error al exportar reportes
1. Verificar permisos de escritura
2. Verificar que ExcelJS y PDFKit estén instalados
3. Revisar logs del navegador

## 📝 Notas de Producción

### Antes de desplegar:

1. **Cambiar JWT_SECRET** en `.env`
2. **Configurar MongoDB** en servidor remoto
3. **Configurar CORS** apropiadamente
4. **Usar HTTPS** para producción
5. **Configurar variables de entorno** en el servidor
6. **Compilar frontend**: `npm run build`
7. **Usar PM2** o similar para mantener el servidor activo

### Ejemplo con PM2:
```bash
npm install -g pm2
pm2 start server/index.js --name disaster-response
pm2 save
pm2 startup
```

## 🤝 Contribuciones

Este es un proyecto de demostración. Para mejoras:
1. Fork el proyecto
2. Crear rama feature (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

## 📄 Licencia

MIT License - ver archivo LICENSE para detalles

## 👨‍💻 Autor

Sistema desarrollado para gestión de emergencias y desastres

## 🙏 Agradecimientos

- WhatsApp Web.js por la integración
- React y Node.js communities
- TailwindCSS por el sistema de diseño

---

**⚠️ Nota**: Este sistema maneja información sensible de emergencias. Asegurar apropiadamente en producción.
