import { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { getCacheStats } from '../lib/offlineDB';

const OnlineStatus = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [cacheStats, setCacheStats] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    // Actualizar estado inicial basado en navigator.onLine
    setIsOnline(navigator.onLine);
    
    const handleOnline = () => {
      console.log('✅ Conexión restaurada');
      setIsOnline(true);
      loadCacheStats();
    };

    const handleOffline = () => {
      console.log('⚠️ Conexión perdida - Modo offline activado');
      setIsOnline(false);
      loadCacheStats();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Obtener estadísticas del cache
    loadCacheStats();

    // Verificar estado cada 3 segundos
    const interval = setInterval(() => {
      setIsOnline(navigator.onLine);
    }, 3000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  const loadCacheStats = async () => {
    const stats = await getCacheStats();
    setCacheStats(stats);
  };

  if (isOnline) {
    // Modo online - mostrar solo si se hace hover
    return (
      <div 
        className="fixed top-4 right-4 z-40 group hidden sm:block"
        onMouseEnter={() => setShowDetails(true)}
        onMouseLeave={() => setShowDetails(false)}
      >
        <div className="flex items-center gap-2 bg-green-500 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-full shadow-lg transition-all">
          <Wifi className="w-3 h-3 sm:w-4 sm:h-4" />
          <span className="text-xs sm:text-sm font-medium">Online</span>
        </div>
        
        {showDetails && cacheStats && (
          <div className="absolute bottom-full right-0 mb-2 bg-white rounded-lg shadow-xl p-4 min-w-[250px] border border-gray-200">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              Cache Local
            </h4>
            <div className="space-y-2 text-sm">
              {cacheStats.TASKS > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Tareas:</span>
                  <span className="font-semibold text-gray-900">{cacheStats.TASKS}</span>
                </div>
              )}
              {cacheStats.CONTRACTORS > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Contratistas:</span>
                  <span className="font-semibold text-gray-900">{cacheStats.CONTRACTORS}</span>
                </div>
              )}
              {cacheStats.BENEFICIARIES > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Beneficiarios:</span>
                  <span className="font-semibold text-gray-900">{cacheStats.BENEFICIARIES}</span>
                </div>
              )}
              <div className="pt-2 border-t border-gray-200 text-xs text-gray-500">
                Datos disponibles offline
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Modo offline - siempre visible
  return (
    <div className="fixed top-4 right-4 z-40 max-w-[calc(100vw-2rem)]">
      <div className="bg-yellow-500 text-white px-3 sm:px-4 py-2 sm:py-3 rounded-lg shadow-2xl">
        <div className="flex items-center gap-2 sm:gap-3 mb-2">
          <WifiOff className="w-4 h-4 sm:w-5 sm:h-5 animate-pulse flex-shrink-0" />
          <div className="min-w-0">
            <p className="font-bold text-xs sm:text-sm">Modo Offline</p>
            <p className="text-xs opacity-90 hidden sm:block">Sin conexión a internet</p>
            <p className="text-xs opacity-90 sm:hidden">Sin internet</p>
          </div>
        </div>
        
        {cacheStats && (
          <div className="mt-3 pt-3 border-t border-yellow-400">
            <p className="text-xs mb-2 font-medium">Datos disponibles:</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {cacheStats.TASKS > 0 && (
                <div className="bg-yellow-400 bg-opacity-30 px-2 py-1 rounded">
                  📋 {cacheStats.TASKS} tareas
                </div>
              )}
              {cacheStats.CONTRACTORS > 0 && (
                <div className="bg-yellow-400 bg-opacity-30 px-2 py-1 rounded">
                  👷 {cacheStats.CONTRACTORS} contratistas
                </div>
              )}
              {cacheStats.BENEFICIARIES > 0 && (
                <div className="bg-yellow-400 bg-opacity-30 px-2 py-1 rounded">
                  👥 {cacheStats.BENEFICIARIES} beneficiarios
                </div>
              )}
              {cacheStats.INVENTORY > 0 && (
                <div className="bg-yellow-400 bg-opacity-30 px-2 py-1 rounded">
                  📦 {cacheStats.INVENTORY} items
                </div>
              )}
            </div>
          </div>
        )}
        
        <div className="mt-3 text-xs opacity-75">
          Los cambios se sincronizarán cuando vuelva la conexión
        </div>
      </div>
    </div>
  );
};

export default OnlineStatus;
