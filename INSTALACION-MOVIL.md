# 📱 Guía de Instalación PWA en Móviles

## ✅ Correcciones Implementadas

Se han corregido los siguientes problemas para permitir la instalación en dispositivos móviles:

1. ✅ Iconos PNG correctos configurados (192x192 y 512x512)
2. ✅ Meta tags para iOS agregados
3. ✅ Manifest mejorado con íconos maskables
4. ✅ Service Worker registrado automáticamente
5. ✅ Detección específica de iOS
6. ✅ Instrucciones visuales para Safari

---

## 🚀 Cómo Acceder desde tu Celular

### Paso 1: Conectar a la misma red WiFi

Tu computadora y celular deben estar en la **misma red WiFi**.

### Paso 2: Obtener la IP de tu computadora

**En Windows:**
```cmd
ipconfig
```
Busca "Dirección IPv4" (ejemplo: 192.168.1.100)

**En Mac/Linux:**
```bash
ifconfig
```
Busca "inet" (ejemplo: 192.168.1.100)

### Paso 3: Iniciar el servidor

```bash
npm run dev
```

El servidor estará en: `http://0.0.0.0:5173`

### Paso 4: Abrir en el celular

En el navegador de tu celular, ingresa:
```
http://TU_IP:5173
```

Ejemplo: `http://192.168.1.100:5173`

---

## 📱 Instalación en Android

### Usando Chrome o Edge

1. **Abre la app** en Chrome/Edge
2. **Espera 3-5 segundos** - Aparecerá un banner azul arriba
3. **Toca "Instalar"** 📱
4. **Confirma** en el diálogo que aparece
5. ✅ **Listo!** La app estará en tu pantalla de inicio

### Instalación Manual

Si no aparece el banner:

1. Toca el menú **⋮** (tres puntos)
2. Selecciona **"Instalar aplicación"** o **"Agregar a pantalla de inicio"**
3. Confirma
4. ✅ Listo!

---

## 🍎 Instalación en iOS (iPhone/iPad)

### Usando Safari (Obligatorio)

> **⚠️ IMPORTANTE:** En iOS **DEBES usar Safari**. Chrome/Edge no permiten instalar PWA.

1. **Abre la app en Safari**
   ```
   http://TU_IP:5173
   ```

2. **Espera unos segundos** - Aparecerá un banner azul arriba

3. **Toca "Ver cómo"** - Se abrirá un tutorial

4. **Sigue las instrucciones:**
   
   **Paso 1:** Toca el botón **Compartir** 
   ```
   📤 (En la barra inferior de Safari)
   ```

   **Paso 2:** Desplázate y selecciona **"Agregar a inicio"**
   ```
   ➕ (Icono con un cuadrado y un +)
   ```

   **Paso 3:** Confirma tocando **"Agregar"**

5. ✅ **Listo!** La app aparecerá en tu pantalla de inicio

### Video Tutorial para iOS

Si es tu primera vez, busca en YouTube:
- "Como instalar PWA en iPhone"
- "Add to Home Screen iOS"

---

## 🔧 Verificar que Funciona

### Después de Instalar

1. **Busca el icono** en tu pantalla de inicio
   - Icono azul con símbolo de emergencia
   - Nombre: "Emergencias"

2. **Abre la app** tocando el icono

3. **Verifica que funcione:**
   - ✅ Se abre como app (sin barra del navegador)
   - ✅ Puedes ver el dashboard
   - ✅ Funciona sin internet (activa modo avión para probar)

---

## 📊 Características de la App Instalada

### Ventajas

- ✅ **Icono en pantalla de inicio** - Como una app nativa
- ✅ **Funciona sin internet** - Todos los datos cacheados
- ✅ **Pantalla completa** - Sin barra del navegador
- ✅ **Notificaciones** - Recibe alertas (próximamente)
- ✅ **Rápida** - Carga instantánea desde cache
- ✅ **Siempre actualizada** - Se actualiza automáticamente

### Funciona Offline

- 📋 Ver tareas
- 👷 Ver contratistas  
- 👥 Ver beneficiarios
- 📦 Ver inventario
- 📊 Ver dashboard con gráficos
- 🚚 Ver entregas
- 📈 Navegar entre secciones

---

## 🐛 Solución de Problemas

### ❌ "No aparece el banner de instalación"

**En Android:**
1. Cierra y vuelve a abrir la página
2. Espera 5-10 segundos
3. Refresca la página (pull down)
4. Si no aparece, usa instalación manual (⋮ → Instalar app)

**En iOS:**
1. **Verifica que uses Safari** (no Chrome)
2. Cierra pestañas y vuelve a abrir
3. Usa el método manual (Compartir → Agregar a inicio)

### ❌ "No puedo acceder desde el celular"

1. **Verifica la misma red WiFi**
   ```
   Computadora y celular en la misma red
   ```

2. **Verifica el firewall**
   ```
   Windows: Permitir puerto 5173 en firewall
   ```

3. **Verifica la IP correcta**
   ```
   Ejecuta: ipconfig (Windows) o ifconfig (Mac/Linux)
   Usa la IP que empieza con 192.168.x.x
   ```

4. **Prueba con HTTPS**
   ```
   Algunas PWAs requieren HTTPS
   Ver sección "Configuración Avanzada"
   ```

### ❌ "La app no funciona offline"

1. **Primero debes visitarla online**
   - Navega por todas las secciones
   - Esto guarda los datos en cache

2. **Verifica Service Worker**
   - Abre DevTools en el celular
   - Revisa que el SW esté activo

3. **Limpia cache y vuelve a intentar**
   - Configuración del navegador
   - Borrar datos de sitio
   - Visitar de nuevo con internet

### ❌ "En iOS no se instala"

**Causas comunes:**

1. **No estás usando Safari**
   - Copia la URL
   - Pégala en Safari
   - Intenta de nuevo

2. **Ya está instalada**
   - Busca el icono en tu pantalla
   - Puede estar en otra página

3. **Versión de iOS muy antigua**
   - Requiere iOS 11.3+
   - Actualiza iOS si es posible

### ❌ "Los iconos no se ven bien"

Esto es normal si:
- Los archivos PNG no se generaron correctamente

**Solución:**
```bash
# Regenerar iconos PNG desde el SVG
cd client/public
# Usa una herramienta online para convertir icon.svg a PNG
# Guarda como pwa-192x192.png y pwa-512x512.png
```

---

## ⚙️ Configuración Avanzada

### Usar HTTPS (Recomendado para Producción)

Para usar HTTPS en desarrollo local:

1. **Instalar mkcert**
   ```bash
   # Windows (con Chocolatey)
   choco install mkcert

   # Mac
   brew install mkcert
   ```

2. **Generar certificados**
   ```bash
   mkcert -install
   mkcert localhost 192.168.1.100
   ```

3. **Configurar Vite**
   ```javascript
   // vite.config.js
   server: {
     https: {
       key: './localhost-key.pem',
       cert: './localhost.pem'
     },
     host: '0.0.0.0',
     port: 5173
   }
   ```

4. **Acceder con HTTPS**
   ```
   https://TU_IP:5173
   ```

### Exponer a Internet (Pruebas)

Para que alguien fuera de tu red pruebe la app:

1. **Usar ngrok**
   ```bash
   npm install -g ngrok
   ngrok http 5173
   ```

2. **Obtendrás una URL pública**
   ```
   https://abc123.ngrok.io
   ```

3. **Compartir esa URL**
   - Funciona desde cualquier lugar
   - ⚠️ Solo para pruebas, no producción

---

## 📝 Checklist de Instalación

### Antes de instalar

- [ ] Servidor corriendo (`npm run dev`)
- [ ] Backend corriendo (puerto 5000)
- [ ] Celular en la misma WiFi
- [ ] IP de computadora obtenida
- [ ] Puedes acceder a `http://TU_IP:5173`

### Instalación

- [ ] Banner de instalación aparece
- [ ] Toco "Instalar" (Android) o sigo pasos (iOS)
- [ ] Icono aparece en pantalla de inicio
- [ ] Abro la app desde el icono
- [ ] Se ve en pantalla completa

### Verificación

- [ ] Puedo navegar entre secciones
- [ ] Dashboard carga correctamente
- [ ] Activo modo avión
- [ ] Sigo viendo los datos
- [ ] Indicador muestra "Offline"
- [ ] Desactivo modo avión
- [ ] Datos se actualizan

---

## 🎯 Próximos Pasos

Una vez instalada:

1. ✅ **Explora todas las secciones** (para cachear datos)
2. ✅ **Prueba modo offline** (activa modo avión)
3. ✅ **Crea tareas offline** (se sincronizarán automáticamente)
4. ✅ **Revisa el indicador de sincronización** (esquina inferior izquierda)

---

## 📞 Soporte

### Logs Útiles

Para reportar problemas, incluye:

1. **Versión del dispositivo**
   - Ejemplo: iPhone 12, iOS 16.5
   - Ejemplo: Samsung Galaxy S21, Android 13

2. **Navegador usado**
   - Safari, Chrome, Edge, etc.
   - Versión del navegador

3. **Logs de consola**
   - Abre DevTools en el navegador
   - Copia mensajes de error

4. **Captura de pantalla**
   - Del problema que ves

---

## ✅ Confirmación de Correcciones

### Cambios Realizados

**Archivos modificados:**

1. **`client/vite.config.js`**
   - ✅ Iconos PNG configurados (antes solo SVG)
   - ✅ Iconos maskables agregados

2. **`client/index.html`**
   - ✅ Meta tags iOS agregados
   - ✅ apple-touch-icon configurado
   - ✅ theme-color establecido
   - ✅ viewport optimizado

3. **`client/src/main.jsx`**
   - ✅ Registro manual de SW removido
   - ✅ vite-plugin-pwa maneja todo

4. **`client/src/components/PWAInstallPrompt.jsx`**
   - ✅ Detección de iOS agregada
   - ✅ Banner específico para iOS
   - ✅ Modal de instrucciones para Safari
   - ✅ Soporte para Share API

### Verificación

Para confirmar que todo funciona:

```bash
# 1. Reinicia el servidor
npm run dev

# 2. Abre en tu celular
http://TU_IP:5173

# 3. Verifica en consola del navegador
# Debe ver: ✅ SW registered: ...
# NO debe ver: ❌ SW registro falló
```

---

**¡Tu PWA ahora está lista para instalar en móviles!** 🎉
