#!/usr/bin/env node

/**
 * Script de Verificación PWA
 * Verifica que todos los archivos y configuraciones estén correctos
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verificando configuración PWA...\n');

let errores = 0;
let advertencias = 0;

// Función helper para verificar archivos
function verificarArchivo(ruta, descripcion) {
  const rutaCompleta = path.join(__dirname, ruta);
  if (fs.existsSync(rutaCompleta)) {
    console.log(`✅ ${descripcion}: ${ruta}`);
    return true;
  } else {
    console.log(`❌ ${descripcion} NO ENCONTRADO: ${ruta}`);
    errores++;
    return false;
  }
}

// Función para leer y verificar contenido
function verificarContenido(ruta, buscar, descripcion) {
  const rutaCompleta = path.join(__dirname, ruta);
  if (fs.existsSync(rutaCompleta)) {
    const contenido = fs.readFileSync(rutaCompleta, 'utf8');
    if (contenido.includes(buscar)) {
      console.log(`✅ ${descripcion}`);
      return true;
    } else {
      console.log(`⚠️  ${descripcion} - NO ENCONTRADO en archivo`);
      advertencias++;
      return false;
    }
  } else {
    console.log(`❌ Archivo no existe: ${ruta}`);
    errores++;
    return false;
  }
}

console.log('📁 Verificando archivos necesarios...\n');

// Verificar iconos
verificarArchivo('client/public/icon.svg', 'Icono SVG');
verificarArchivo('client/public/pwa-192x192.png', 'Icono PNG 192x192');
verificarArchivo('client/public/pwa-512x512.png', 'Icono PNG 512x512');

console.log('\n📝 Verificando archivos de configuración...\n');

// Verificar vite.config.js
verificarArchivo('client/vite.config.js', 'Configuración Vite');
verificarContenido('client/vite.config.js', 'VitePWA', 'Plugin VitePWA importado');
verificarContenido('client/vite.config.js', 'pwa-192x192.png', 'Icono PNG 192 configurado');
verificarContenido('client/vite.config.js', 'pwa-512x512.png', 'Icono PNG 512 configurado');
verificarContenido('client/vite.config.js', "host: '0.0.0.0'", 'Host configurado para red local');

console.log('\n🌐 Verificando index.html...\n');

// Verificar index.html
verificarArchivo('client/index.html', 'HTML principal');
verificarContenido('client/index.html', 'apple-mobile-web-app-capable', 'Meta tag iOS PWA');
verificarContenido('client/index.html', 'apple-touch-icon', 'Icono iOS');
verificarContenido('client/index.html', 'theme-color', 'Color de tema');
verificarContenido('client/index.html', 'mobile-web-app-capable', 'Meta tag Android');

console.log('\n⚛️  Verificando componentes React...\n');

// Verificar componentes
verificarArchivo('client/src/components/PWAInstallPrompt.jsx', 'Componente de instalación');
verificarContenido('client/src/components/PWAInstallPrompt.jsx', 'isIOS', 'Detección de iOS');
verificarContenido('client/src/components/PWAInstallPrompt.jsx', 'showIOSInstructions', 'Instrucciones iOS');

console.log('\n🔧 Verificando main.jsx...\n');

// Verificar que NO tenga registro manual de SW
const mainPath = path.join(__dirname, 'client/src/main.jsx');
if (fs.existsSync(mainPath)) {
  const mainContent = fs.readFileSync(mainPath, 'utf8');
  if (mainContent.includes("serviceWorker.register('/sw.js'")) {
    console.log('⚠️  ADVERTENCIA: Registro manual de Service Worker detectado');
    console.log('   Esto puede causar conflictos con vite-plugin-pwa');
    advertencias++;
  } else {
    console.log('✅ Sin registro manual de Service Worker (correcto)');
  }
}

console.log('\n📦 Verificando dependencias...\n');

// Verificar package.json
const packagePath = path.join(__dirname, 'client/package.json');
if (fs.existsSync(packagePath)) {
  const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  
  if (packageJson.dependencies && packageJson.dependencies['lucide-react']) {
    console.log('✅ lucide-react instalado');
  } else {
    console.log('⚠️  lucide-react no encontrado en dependencias');
    advertencias++;
  }
  
  if (packageJson.devDependencies && packageJson.devDependencies['vite-plugin-pwa']) {
    console.log('✅ vite-plugin-pwa instalado');
  } else {
    console.log('❌ vite-plugin-pwa NO instalado');
    console.log('   Ejecuta: cd client && npm install -D vite-plugin-pwa');
    errores++;
  }
}

console.log('\n🌐 Información de red...\n');

// Obtener IPs
const os = require('os');
const interfaces = os.networkInterfaces();
let ipEncontrada = false;

console.log('📡 Direcciones IP disponibles:');
Object.keys(interfaces).forEach((ifname) => {
  interfaces[ifname].forEach((iface) => {
    if (iface.family === 'IPv4' && !iface.internal) {
      console.log(`   ✅ ${ifname}: ${iface.address}`);
      console.log(`      Acceso móvil: http://${iface.address}:5173`);
      ipEncontrada = true;
    }
  });
});

if (!ipEncontrada) {
  console.log('   ⚠️  No se encontraron interfaces de red activas');
  advertencias++;
}

// Resumen
console.log('\n' + '='.repeat(60));
console.log('📊 RESUMEN DE VERIFICACIÓN');
console.log('='.repeat(60));

if (errores === 0 && advertencias === 0) {
  console.log('\n✅ ¡TODO PERFECTO! La PWA está correctamente configurada.\n');
  console.log('🚀 Pasos siguientes:');
  console.log('   1. Inicia el servidor: npm run dev');
  console.log('   2. Accede desde tu celular usando la IP mostrada arriba');
  console.log('   3. Espera el banner de instalación');
  console.log('   4. Instala la app\n');
} else {
  console.log(`\n⚠️  Verificación completada con:`);
  console.log(`   ❌ Errores: ${errores}`);
  console.log(`   ⚠️  Advertencias: ${advertencias}\n`);
  
  if (errores > 0) {
    console.log('❌ ACCIÓN REQUERIDA: Corrige los errores antes de continuar.\n');
  }
  
  if (advertencias > 0) {
    console.log('⚠️  RECOMENDACIÓN: Revisa las advertencias para mejor funcionamiento.\n');
  }
}

console.log('📖 Consulta INSTALACION-MOVIL.md para instrucciones detalladas.\n');

process.exit(errores > 0 ? 1 : 0);
