import { useState, useEffect } from 'react';
import { Download, X, Smartphone, Share } from 'lucide-react';

const PWAInstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSInstructions, setShowIOSInstructions] = useState(false);

  useEffect(() => {
    // Verificar si ya está instalada
    if (window.matchMedia('(display-mode: standalone)').matches || 
        window.navigator.standalone === true) {
      setIsInstalled(true);
      return;
    }

    // Detectar iOS
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    setIsIOS(isIOSDevice);

    // En iOS, mostrar instrucciones después de unos segundos
    if (isIOSDevice) {
      const timer = setTimeout(() => {
        const dismissed = localStorage.getItem('pwa-ios-dismissed');
        if (!dismissed) {
          setShowPrompt(true);
        }
      }, 3000);
      return () => clearTimeout(timer);
    }

    // Escuchar evento de instalación disponible
    const handleBeforeInstallPrompt = (e) => {
      // Prevenir que Chrome 67 y anteriores muestren el prompt automáticamente
      e.preventDefault();
      // Guardar el evento para usarlo después
      setDeferredPrompt(e);
      // Mostrar nuestro prompt personalizado
      setShowPrompt(true);
      
      console.log('📱 PWA instalable detectada');
    };

    // Escuchar cuando la app es instalada
    const handleAppInstalled = () => {
      console.log('✅ PWA instalada exitosamente');
      setIsInstalled(true);
      setShowPrompt(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    // Mostrar el prompt de instalación
    deferredPrompt.prompt();

    // Esperar a que el usuario responda
    const { outcome } = await deferredPrompt.userChoice;
    
    console.log(`Usuario ${outcome === 'accepted' ? 'aceptó' : 'rechazó'} la instalación`);

    if (outcome === 'accepted') {
      setShowPrompt(false);
    }

    // El prompt no se puede usar más de una vez
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    setShowIOSInstructions(false);
    // Guardar en localStorage que el usuario cerró el prompt
    if (isIOS) {
      localStorage.setItem('pwa-ios-dismissed', Date.now().toString());
    } else {
      localStorage.setItem('pwa-prompt-dismissed', Date.now().toString());
    }
  };

  const handleIOSInstallClick = () => {
    setShowIOSInstructions(true);
  };

  // No mostrar si ya está instalada
  if (isInstalled) {
    return null;
  }

  // Si no hay prompt para mostrar, no renderizar nada
  if (!showPrompt && !deferredPrompt) {
    return null;
  }

  return (
    <>
      {/* Banner de instalación para Android/Chrome */}
      {showPrompt && !isIOS && deferredPrompt && (
        <>
          <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg">
            <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                  <div className="bg-white bg-opacity-20 p-1.5 sm:p-2 rounded-lg flex-shrink-0">
                    <Smartphone className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-xs sm:text-sm truncate">Instalar App</p>
                    <p className="text-xs opacity-90 hidden sm:block">
                      Acceso rápido y funciona offline
                    </p>
                    <p className="text-xs opacity-90 sm:hidden">
                      Funciona sin internet
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                  <button
                    onClick={handleInstallClick}
                    className="bg-white text-blue-600 px-3 sm:px-4 py-2 rounded-lg font-semibold text-xs sm:text-sm hover:bg-blue-50 transition flex items-center gap-1 sm:gap-2 shadow"
                  >
                    <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">Instalar</span>
                    <span className="sm:hidden">📱</span>
                  </button>
                  <button
                    onClick={handleDismiss}
                    className="p-1.5 sm:p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition"
                    aria-label="Cerrar"
                  >
                    <X className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="h-14 sm:h-16"></div>
        </>
      )}

      {/* Banner de instalación para iOS */}
      {showPrompt && isIOS && (
        <>
          <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg">
            <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                  <div className="bg-white bg-opacity-20 p-1.5 sm:p-2 rounded-lg flex-shrink-0">
                    <Smartphone className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-xs sm:text-sm truncate">Agregar a Inicio</p>
                    <p className="text-xs opacity-90">
                      Usar como aplicación
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                  <button
                    onClick={handleIOSInstallClick}
                    className="bg-white text-blue-600 px-3 sm:px-4 py-2 rounded-lg font-semibold text-xs sm:text-sm hover:bg-blue-50 transition flex items-center gap-1 sm:gap-2 shadow"
                  >
                    <Share className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>Ver cómo</span>
                  </button>
                  <button
                    onClick={handleDismiss}
                    className="p-1.5 sm:p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition"
                    aria-label="Cerrar"
                  >
                    <X className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="h-14 sm:h-16"></div>
        </>
      )}

      {/* Modal de instrucciones para iOS */}
      {showIOSInstructions && isIOS && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Instalar en iOS</h3>
              <button
                onClick={() => setShowIOSInstructions(false)}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                <p className="text-sm text-gray-700">
                  Safari no permite instalación automática. Sigue estos pasos:
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                    1
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">Toca el botón compartir</p>
                    <div className="mt-1 flex items-center gap-2 text-gray-600">
                      <Share className="w-5 h-5 text-blue-600" />
                      <span className="text-xs">(En la barra inferior)</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                    2
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">Selecciona "Agregar a inicio"</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Busca el icono con un ➕
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                    3
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">Confirma</p>
                    <p className="text-xs text-gray-600 mt-1">
                      La app aparecerá en tu pantalla de inicio
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-green-50 p-3 rounded-lg">
                <p className="text-xs text-green-800">
                  ✅ Una vez instalada, funcionará sin conexión
                </p>
              </div>

              <button
                onClick={() => setShowIOSInstructions(false)}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Botón flotante para volver a mostrar */}
      {!showPrompt && (deferredPrompt || isIOS) && (
        <button
          onClick={() => setShowPrompt(true)}
          className="fixed bottom-20 right-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-3 rounded-full shadow-2xl hover:shadow-3xl transition-all z-40 flex items-center gap-2"
          title="Instalar aplicación"
        >
          <Smartphone className="w-5 h-5" />
          <span className="font-semibold text-sm">Instalar</span>
        </button>
      )}
    </>
  );
};

export default PWAInstallPrompt;
