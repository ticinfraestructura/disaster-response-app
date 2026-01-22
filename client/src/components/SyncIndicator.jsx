import { useState, useEffect } from 'react';
import { Cloud, CloudOff, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { getPendingCount, syncPendingOperations, getFailedOperations } from '../lib/syncQueue';
import api from '../lib/api';
import toast from 'react-hot-toast';

const SyncIndicator = () => {
  const [pendingCount, setPendingCount] = useState(0);
  const [failedCount, setFailedCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [failedOperations, setFailedOperations] = useState([]);

  const loadPendingCount = async () => {
    const count = await getPendingCount();
    const failed = await getFailedOperations();
    setPendingCount(count);
    setFailedCount(failed.length);
    setFailedOperations(failed);
  };

  useEffect(() => {
    // Establecer estado inicial
    setIsOnline(navigator.onLine);
    loadPendingCount();

    let syncTimeout = null;

    // Actualizar cada 3 segundos
    const interval = setInterval(() => {
      loadPendingCount();
      setIsOnline(navigator.onLine);
    }, 3000);

    // Eventos de conexión del navegador
    const handleOnline = () => {
      console.log('✅ Evento online detectado en SyncIndicator');
      setIsOnline(true);
      // Esperar un poco antes de sincronizar
      if (syncTimeout) clearTimeout(syncTimeout);
      syncTimeout = setTimeout(() => {
        if (navigator.onLine) {
          console.log('🔄 Intentando auto-sincronizar...');
          handleSync();
        }
      }, 3000);
    };

    const handleOffline = () => {
      console.log('⚠️ Evento offline detectado en SyncIndicator');
      setIsOnline(false);
      if (syncTimeout) clearTimeout(syncTimeout);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      clearInterval(interval);
      if (syncTimeout) clearTimeout(syncTimeout);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleSync = async () => {
    if (isSyncing) return;
    
    // Verificar conexión real
    if (!navigator.onLine) {
      console.log('⚠️ Sin conexión, no se puede sincronizar');
      return;
    }

    setIsSyncing(true);
    try {
      console.log('🔄 Iniciando sincronización manual...');
      const result = await syncPendingOperations(api);
      console.log('✅ Sincronización completada:', result);
      await loadPendingCount();
      
      // Recargar la página si se sincronizó algo
      if (result.success > 0) {
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      }
    } catch (error) {
      console.error('❌ Error sincronizando:', error);
      toast.error('Error al sincronizar. Usa la página de emergencia.');
    } finally {
      setIsSyncing(false);
    }
  };

  // No mostrar si no hay operaciones pendientes y está online
  if (pendingCount === 0 && isOnline && failedCount === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 z-40">
      <div 
        className={`relative ${showDetails ? 'bg-white shadow-2xl rounded-lg p-4' : ''}`}
        onMouseEnter={() => setShowDetails(true)}
        onMouseLeave={() => setShowDetails(false)}
      >
        {/* Indicador compacto */}
        {!showDetails && (
          <button
            onClick={() => setShowDetails(true)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full shadow-lg transition-all ${
              failedCount > 0
                ? 'bg-red-500 hover:bg-red-600'
                : pendingCount > 0
                ? 'bg-yellow-500 hover:bg-yellow-600'
                : 'bg-green-500 hover:bg-green-600'
            } text-white`}
          >
            {isSyncing ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : failedCount > 0 ? (
              <AlertCircle className="w-4 h-4" />
            ) : pendingCount > 0 ? (
              <CloudOff className="w-4 h-4" />
            ) : (
              <CheckCircle className="w-4 h-4" />
            )}
            <span className="font-semibold text-sm">
              {pendingCount > 0 && `${pendingCount} pendiente${pendingCount > 1 ? 's' : ''}`}
              {failedCount > 0 && ` (${failedCount} fallido${failedCount > 1 ? 's' : ''})`}
            </span>
          </button>
        )}

        {/* Panel detallado */}
        {showDetails && (
          <div className="min-w-[300px]">
            <div className="mb-3">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                {isOnline ? (
                  <>
                    <Cloud className="w-5 h-5 text-green-600" />
                    <span>Conectado</span>
                  </>
                ) : (
                  <>
                    <CloudOff className="w-5 h-5 text-yellow-600" />
                    <span>Sin conexión</span>
                  </>
                )}
              </h3>
            </div>

            <div className="space-y-3">
              {/* Operaciones pendientes */}
              {pendingCount > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-yellow-900">
                      📝 {pendingCount} cambio{pendingCount > 1 ? 's' : ''} pendiente{pendingCount > 1 ? 's' : ''}
                    </span>
                  </div>
                  <p className="text-xs text-yellow-700">
                    Se sincronizarán automáticamente cuando vuelva la conexión
                  </p>
                </div>
              )}

              {/* Operaciones fallidas */}
              {failedCount > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-red-900">
                      ❌ {failedCount} cambio{failedCount > 1 ? 's' : ''} fallido{failedCount > 1 ? 's' : ''}
                    </span>
                  </div>
                  <p className="text-xs text-red-700 mb-2">
                    Algunos cambios no se pudieron sincronizar
                  </p>
                  {failedOperations.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {failedOperations.slice(0, 3).map(op => (
                        <div key={op.id} className="text-xs bg-white p-2 rounded border border-red-100">
                          <div className="font-medium text-red-800">
                            {op.method} {op.endpoint}
                          </div>
                          <div className="text-red-600 mt-1">
                            Error: {op.error || 'Error desconocido'}
                          </div>
                          <div className="text-gray-500 mt-1">
                            Reintentos: {op.retries}/{op.maxRetries}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Todo sincronizado */}
              {pendingCount === 0 && failedCount === 0 && isOnline && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium text-green-900">
                      Todo sincronizado
                    </span>
                  </div>
                </div>
              )}

              {/* Botón de sincronización manual */}
              {isOnline && (pendingCount > 0 || failedCount > 0) && (
                <>
                  <button
                    onClick={handleSync}
                    disabled={isSyncing}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span className="font-medium text-sm">
                      {isSyncing ? 'Sincronizando...' : 'Sincronizar ahora'}
                    </span>
                  </button>
                  
                  <button
                    onClick={() => window.open('/emergency-sync.html', '_blank')}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition text-sm"
                  >
                    🚨 Sincronización de Emergencia
                  </button>
                </>
              )}

              {/* Mensaje si está offline */}
              {!isOnline && pendingCount > 0 && (
                <div className="text-xs text-gray-500 text-center pt-2 border-t border-gray-200">
                  Los cambios se guardarán localmente y se sincronizarán cuando vuelva la conexión
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SyncIndicator;
