import { useState } from 'react';
import { Download, X, Smartphone } from 'lucide-react';

const InstallButton = () => {
  const [showInstructions, setShowInstructions] = useState(false);
  
  // Detectar navegador
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isAndroid = /Android/.test(navigator.userAgent);
  const isSafari = /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent);
  const isChrome = /Chrome/.test(navigator.userAgent);
  
  // Verificar si ya está instalada
  const isInstalled = window.matchMedia('(display-mode: standalone)').matches || 
                      window.navigator.standalone === true;

  if (isInstalled) {
    return null; // Ya está instalada
  }

  const handleInstallClick = () => {
    setShowInstructions(true);
  };

  return (
    <>
      {/* Botón flotante siempre visible */}
      <button
        onClick={handleInstallClick}
        className="fixed bottom-4 right-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-3 rounded-full shadow-2xl hover:shadow-3xl hover:scale-105 transition-all z-40 flex items-center gap-2"
        title="Instalar aplicación"
      >
        <Smartphone className="w-5 h-5" />
        <span className="font-semibold text-sm hidden sm:inline">Instalar App</span>
      </button>

      {/* Modal con instrucciones */}
      {showInstructions && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowInstructions(false)}
              className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Smartphone className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-center text-gray-900">
                📱 Instalar App
              </h2>
              <p className="text-center text-gray-600 mt-2">
                Sistema de Gestión de Emergencias
              </p>
            </div>

            <div className="space-y-6">
              {/* Android Chrome */}
              {isAndroid && isChrome && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-bold text-green-900 mb-3 flex items-center gap-2">
                    <span className="text-2xl">🤖</span>
                    Android Chrome
                  </h3>
                  <ol className="space-y-2 text-sm text-gray-700">
                    <li className="flex gap-2">
                      <span className="font-bold text-green-600">1.</span>
                      <span>Toca el menú <strong>⋮</strong> (3 puntos arriba derecha)</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-green-600">2.</span>
                      <span>Selecciona <strong>"Instalar app"</strong> o <strong>"Añadir a pantalla de inicio"</strong></span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-green-600">3.</span>
                      <span>Toca <strong>"Instalar"</strong></span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-green-600">4.</span>
                      <span>¡Listo! El icono aparecerá en tu pantalla de inicio</span>
                    </li>
                  </ol>
                </div>
              )}

              {/* iPhone Safari */}
              {isIOS && isSafari && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                    <span className="text-2xl">🍎</span>
                    iPhone Safari
                  </h3>
                  <ol className="space-y-2 text-sm text-gray-700">
                    <li className="flex gap-2">
                      <span className="font-bold text-blue-600">1.</span>
                      <span>Toca el botón <strong>Compartir 📤</strong> (abajo en el centro)</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-blue-600">2.</span>
                      <span>Scroll hacia abajo y toca <strong>"Añadir a pantalla de inicio"</strong></span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-blue-600">3.</span>
                      <span>Toca <strong>"Añadir"</strong> (arriba derecha)</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-blue-600">4.</span>
                      <span>¡Listo! El icono aparecerá en tu pantalla de inicio</span>
                    </li>
                  </ol>
                </div>
              )}

              {/* Genérico Android */}
              {isAndroid && !isChrome && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h3 className="font-bold text-gray-900 mb-3">
                    📱 Android (Otros navegadores)
                  </h3>
                  <p className="text-sm text-gray-700 mb-2">
                    Para mejor experiencia, usa <strong>Chrome</strong>:
                  </p>
                  <ol className="space-y-2 text-sm text-gray-700">
                    <li>1. Abre esta página en Chrome</li>
                    <li>2. Menú ⋮ → "Instalar app"</li>
                    <li>3. Toca "Instalar"</li>
                  </ol>
                </div>
              )}

              {/* Genérico iOS */}
              {isIOS && !isSafari && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h3 className="font-bold text-gray-900 mb-3">
                    🍎 iPhone (Otros navegadores)
                  </h3>
                  <p className="text-sm text-gray-700 mb-2">
                    Para instalar, usa <strong>Safari</strong>:
                  </p>
                  <ol className="space-y-2 text-sm text-gray-700">
                    <li>1. Abre esta página en Safari</li>
                    <li>2. Toca Compartir 📤</li>
                    <li>3. "Añadir a pantalla de inicio"</li>
                    <li>4. Toca "Añadir"</li>
                  </ol>
                </div>
              )}

              {/* Desktop */}
              {!isAndroid && !isIOS && (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <h3 className="font-bold text-purple-900 mb-3">
                    💻 Escritorio
                  </h3>
                  <p className="text-sm text-gray-700 mb-2">
                    En Chrome, Edge o Firefox:
                  </p>
                  <ol className="space-y-2 text-sm text-gray-700">
                    <li>1. Busca el ícono ⊕ o ⬇️ en la barra de dirección</li>
                    <li>2. O usa el menú → "Instalar app"</li>
                    <li>3. Haz clic en "Instalar"</li>
                  </ol>
                </div>
              )}

              {/* Beneficios */}
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-bold text-gray-900 mb-2">
                  ⭐ Beneficios de Instalar:
                </h3>
                <ul className="space-y-1 text-sm text-gray-700">
                  <li>✅ Acceso rápido desde pantalla de inicio</li>
                  <li>✅ Funciona sin conexión a internet</li>
                  <li>✅ Carga más rápido</li>
                  <li>✅ Experiencia de app nativa</li>
                  <li>✅ Notificaciones (próximamente)</li>
                </ul>
              </div>
            </div>

            <button
              onClick={() => setShowInstructions(false)}
              className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default InstallButton;
