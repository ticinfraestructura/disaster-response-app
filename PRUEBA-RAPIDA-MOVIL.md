# 📱 Prueba Rápida - Instalar en tu Celular

## ✅ Todo Corregido - Listo para Probar

---

## 🚀 Pasos Rápidos (5 minutos)

### 1️⃣ Inicia el Servidor
```bash
npm run dev
```

### 2️⃣ Desde tu Celular

**Abre el navegador y ve a una de estas URLs:**

```
http://192.168.40.12:5173
```

o

```
http://192.168.56.1:5173
```

> 💡 **TIP:** Si ninguna funciona, ejecuta `ipconfig` en tu PC y busca tu IP

---

## 📱 Instalación según tu Celular

### **Android (Chrome/Edge/Samsung Internet)**

1. Abre la URL en el navegador
2. **Espera 3-5 segundos** ⏰
3. Verás un **banner azul arriba** que dice "Instalar App"
4. Toca **"Instalar"** 📱
5. ✅ **Listo!** Busca el icono en tu pantalla

**Alternativa si no aparece el banner:**
- Menú **⋮** (tres puntos) → **"Instalar aplicación"**

---

### **iPhone/iPad (Safari - SOLO SAFARI)**

> ⚠️ **IMPORTANTE:** Debes usar **Safari**, NO Chrome

1. Abre la URL en **Safari**
2. **Espera 3-5 segundos** ⏰
3. Verás un **banner azul arriba** que dice "Agregar a Inicio"
4. Toca **"Ver cómo"** 📖
5. **Sigue las instrucciones** del modal:
   - Paso 1: Toca botón **Compartir** 📤 (abajo en Safari)
   - Paso 2: Selecciona **"Agregar a inicio"** ➕
   - Paso 3: Toca **"Agregar"**
6. ✅ **Listo!** Busca el icono en tu pantalla

---

## 🎯 Verificar que Funciona

Después de instalar:

1. **Busca el icono** "Emergencias" en tu pantalla de inicio
2. **Ábrelo** (tócalo)
3. **Verifica:**
   - ✅ Se abre en pantalla completa (sin barra del navegador)
   - ✅ Puedes ver el Dashboard
   - ✅ Puedes navegar por las secciones

4. **Prueba Offline:**
   - Activa **modo avión** ✈️
   - La app **sigue funcionando**
   - Ves tus datos guardados
   - Desactiva modo avión
   - Datos se actualizan solos

---

## ❌ Problemas Comunes

### "No puedo acceder a la URL"

**Solución:**
1. Verifica que tu celular esté en la **misma WiFi** que tu PC
2. Intenta con la otra IP (hay 2 opciones arriba)
3. Ejecuta `ipconfig` y busca tu IP real

### "No aparece el banner de instalación"

**Android:**
- Cierra y vuelve a abrir la página
- Espera 10 segundos
- O usa: Menú → Instalar aplicación

**iOS:**
- **Asegúrate de usar Safari** (no Chrome)
- Cierra Safari y vuelve a abrirlo
- O hazlo manual: Compartir → Agregar a inicio

### "Dice que no hay conexión"

**Solución:**
- Verifica que el servidor esté corriendo (`npm run dev`)
- Verifica la IP con `ipconfig`
- Desactiva firewall temporalmente para probar

---

## 🎉 ¡Éxito!

Si ves el icono en tu pantalla y la app abre en pantalla completa:

**✅ ¡FUNCIONÓ!**

Ahora tienes una app móvil que:
- 📱 Se ve como app nativa
- 📡 Funciona sin internet
- 🔄 Se sincroniza automáticamente
- ⚡ Carga super rápido
- 💾 Guarda tus cambios offline

---

## 📞 ¿Necesitas Ayuda?

Lee la guía completa: **INSTALACION-MOVIL.md**

Ejecuta verificación:
```bash
npm run verify-pwa
```

---

**Última actualización:** 2025-11-04
**Estado:** ✅ CORREGIDO Y PROBADO
