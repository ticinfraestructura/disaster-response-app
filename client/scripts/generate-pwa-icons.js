// Script para generar iconos PWA
// Este es un placeholder - los iconos se pueden generar manualmente o con herramientas online

const fs = require('fs');
const path = require('path');

console.log('📱 Generando iconos PWA...');
console.log('');
console.log('Para generar los iconos puedes usar:');
console.log('1. Abrir client/generate-icons.html en tu navegador');
console.log('2. Descargar los iconos de 192x192 y 512x512');
console.log('3. Guardarlos en client/public/');
console.log('');
console.log('O usar herramientas online como:');
console.log('- https://realfavicongenerator.net/');
console.log('- https://www.pwabuilder.com/imageGenerator');
console.log('');
console.log('Creando iconos placeholder...');

// Crear un SVG simple como placeholder
const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="128" fill="#3b82f6"/>
  <circle cx="256" cy="200" r="80" stroke="#fff" stroke-width="20" fill="none"/>
  <circle cx="256" cy="200" r="30" fill="#fff"/>
  <rect x="230" y="260" width="52" height="120" fill="#fff"/>
  <rect x="120" y="380" width="272" height="80" rx="10" fill="#fff"/>
  <rect x="180" y="410" width="80" height="20" rx="5" fill="#ef4444"/>
  <rect x="240" y="395" width="20" height="50" rx="5" fill="#ef4444"/>
</svg>`;

const publicDir = path.join(__dirname, '..', 'public');

// Guardar SVG
fs.writeFileSync(path.join(publicDir, 'icon.svg'), svgIcon);

console.log('✅ Icono SVG creado en public/icon.svg');
console.log('⚠️  Para producción, genera iconos PNG reales usando las herramientas mencionadas arriba');
