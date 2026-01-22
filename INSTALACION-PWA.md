# 📱 Guía de Instalación PWA - Sistema de Emergencias

## ❓ ¿Por Qué No Aparece el Botón Automático de Instalación?

### **El Problema: HTTP vs HTTPS**

Tu aplicación funciona **perfectamente**, pero hay una limitación de seguridad de los navegadores:

Los navegadores **SOLO** muestran el prompt automático de instalación PWA en:
- ✅ `localhost` (mismo dispositivo donde corre el servidor)
- ✅ `https://` (conexión segura)
- ❌ `http://192.168.x.x` (IP local sin HTTPS) ← **TU CASO ACTUAL**

**Tu situación:**
- Servidor: `http://192.168.40.12:5173`
- Acceso desde celular: A través de WiFi local
- Problema: HTTP sin certificado SSL

---

## ✅ Soluciones Implementadas

He implementado **3 formas** de instalar la app que **SÍ funcionan**:

### **1. Botón Flotante Visible (PRINCIPAL)** ⭐

Ahora verás un **botón azul que rebota** en la esquina inferior derecha:

```
                    ┌─────────────────┐
                    │ 📱 Instalar App │  ← Botón animado
                    └─────────────────┘
```

**Qué hace:**
- ✅ Siempre visible (no depende del navegador)
- ✅ Al tocarlo, muestra instrucciones detalladas
- ✅ Detecta tu dispositivo automáticamente
- ✅ Te dice exactamente qué hacer

---

### **2. Botón en Menú Lateral** ⭐

En el menú ☰ (arriba izquierda):

```
☰ Menú
├─ Dashboard
├─ Tareas
├─ ...
│
├─ ┏━━━━━━━━━━━━━━┓
│  ┃ 📱 Instalar  ┃  ← Botón en menú
│  ┃    App       ┃
│  ┗━━━━━━━━━━━━━━┛
│
└─ Usuario
```

---

### **3. Página de Instrucciones** ⭐

Accede directamente a:
```
http://192.168.40.12:5173/install-instructions.html
```

Esta página contiene instrucciones paso a paso con imágenes.

---

## 📱 Cómo Instalar la App en Tu Celular

### **🤖 ANDROID (Chrome, Edge, Samsung Internet)**

#### **Opción A: Prompt del Navegador**
1. Abre la app en Chrome
2. Toca el menú **⋮** (3 puntos arriba derecha)
3. Busca **"Instalar app"** o **"Añadir a pantalla de inicio"**
4. Toca **"Instalar"**
5. ¡Listo! 🎉

#### **Opción B: Desde el Botón Azul**
1. Busca el botón azul que rebota: **📱 Instalar App**
2. Tócalo
3. Lee las instrucciones en el modal
4. Sigue los pasos
5. ¡Listo! 🎉

---

### **🍎 iPHONE / iPAD (Safari)**

#### **IMPORTANTE:** Debes usar **Safari** (no Chrome ni otros navegadores)

#### **Pasos:**
1. Abre `http://192.168.40.12:5173` en **Safari**
2. Toca el botón **Compartir** 📤 (centro, barra inferior)
3. Desplázate hacia abajo
4. Toca **"Añadir a pantalla de inicio"**
5. Edita el nombre si quieres
6. Toca **"Añadir"** (arriba derecha)
7. ¡Listo! 🎉

**El icono aparecerá en tu pantalla de inicio como cualquier otra app.**

---

### **💻 ESCRITORIO (Windows, Mac, Linux)**

1. Abre en Chrome, Edge o Firefox
2. Busca el ícono **⊕** o **⬇️** en la barra de dirección
3. O usa el menú → **"Instalar app"**
4. Haz clic en **"Instalar"**
5. ¡Listo! 🎉

---

## ⭐ Beneficios de Instalar la App

| Beneficio | Descripción |
|-----------|-------------|
| 📱 **Acceso rápido** | Icono en tu pantalla de inicio |
| 🔌 **Modo offline** | Funciona sin internet |
| ⚡ **Carga rápida** | Más rápido que abrir en navegador |
| 📱 **App nativa** | Se ve y funciona como app instalada |
| 🔔 **Notificaciones** | (Próximamente) Alertas en tiempo real |
| 💾 **Poco espacio** | Pesa muy poco en tu dispositivo |
| 🔄 **Auto-actualización** | Se actualiza automáticamente |

---

## 🔍 Verificar que Funciona

### **Después de Instalar:**

1. **Busca el icono** en tu pantalla de inicio
2. **Toca el icono** para abrir
3. **Deberías ver:**
   - ✅ Pantalla completa (sin barra del navegador)
   - ✅ Splash screen al abrir
   - ✅ Funciona igual que antes

### **Probar Modo Offline:**

1. **Navega** por varias secciones con internet
2. **Activa modo avión** o desconecta WiFi
3. **Abre la app** → ¡Debería seguir funcionando!
4. **Verás** un indicador amarillo "Modo Offline"
5. **Reconecta** → Los datos se sincronizan automáticamente

---

## 🐛 Solución de Problemas

### **"No veo el botón azul flotante"**

**Causa:** Puede que ya esté instalada o hay un error JS.

**Solución:**
1. Abre la consola del navegador (F12 en desktop)
2. Busca errores
3. Recarga la página (Ctrl+R o F5)
4. Si sigue sin aparecer, usa el **menú del navegador** directamente

---

### **"El botón no hace nada"**

**Solución:**
1. Abre el **menú del navegador** (⋮)
2. Busca **"Instalar app"**
3. Si no aparece, usa las instrucciones manuales arriba

---

### **iPhone: "No encuentro 'Añadir a pantalla de inicio'"**

**Solución:**
1. Asegúrate de usar **Safari** (no Chrome)
2. Toca el botón **Compartir** 📤 (barra inferior, centro)
3. **Desplázate hacia abajo** en el menú
4. Está en la lista de acciones

---

### **"La app se abre en el navegador, no como app"**

**Causa:** No se instaló correctamente.

**Solución:**
1. Elimina el acceso directo
2. Vuelve a instalar siguiendo los pasos arriba
3. Asegúrate de tocar **"Instalar"** y no solo "Añadir marcador"

---

## 🔐 Nota sobre HTTPS (Opcional - Para Producción)

Si quieres el **prompt automático** del navegador, necesitas HTTPS:

### **Opción 1: Certificado Local (Desarrollo)**
```bash
# Genera certificado autofirmado
openssl req -x509 -newkey rsa:2048 -nodes -sha256 -keyout localhost-key.pem -out localhost-cert.pem -days 365
```

Configura Vite para usar HTTPS:
```javascript
// vite.config.js
server: {
  https: {
    key: fs.readFileSync('localhost-key.pem'),
    cert: fs.readFileSync('localhost-cert.pem')
  }
}
```

### **Opción 2: Certificado Real (Producción)**
- Usa Let's Encrypt (gratis)
- Reverse proxy con Nginx/Apache
- Cloudflare (gratis)

---

## ✅ Resumen

### **ANTES:**
- ❌ Dependía del evento `beforeinstallprompt`
- ❌ Solo funcionaba en HTTPS o localhost
- ❌ No aparecía en HTTP + IP local

### **AHORA:**
- ✅ Botón flotante siempre visible
- ✅ Botón en menú lateral
- ✅ Instrucciones detalladas en modal
- ✅ Página de ayuda independiente
- ✅ Funciona en HTTP sin problemas
- ✅ Detecta dispositivo automáticamente

---

## 📞 ¿Necesitas Ayuda?

Si sigues teniendo problemas:

1. **Revisa la consola** del navegador (F12) por errores
2. **Prueba en otro navegador** (Chrome en Android, Safari en iOS)
3. **Verifica** que estás en la misma red WiFi
4. **Contacta** al administrador del sistema

---

## 🎉 ¡Disfruta de tu PWA!

Una vez instalada, tendrás acceso rápido, modo offline y todas las ventajas de una app nativa.

**¡Todo funciona 100% local en tu servidor on-premise!** 🏢
