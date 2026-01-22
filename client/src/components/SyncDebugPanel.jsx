import { useState, useEffect } from 'react';
import { Bug, X, Trash2, RefreshCw } from 'lucide-react';
import { getPendingOperations, getFailedOperations, deleteOperation, retryFailedOperation } from '../lib/syncQueue';

const SyncDebugPanel = () => {
  const [showPanel, setShowPanel] = useState(false);
  const [pending, setPending] = useState([]);
  const [failed, setFailed] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadOperations = async () => {
    setLoading(true);
    try {
      const pendingOps = await getPendingOperations();
      const failedOps = await getFailedOperations();
      setPending(pendingOps);
      setFailed(failedOps);
    } catch (error) {
      console.error('Error cargando operaciones:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (showPanel) {
      loadOperations();
      const interval = setInterval(loadOperations, 3000);
      return () => clearInterval(interval);
    }
  }, [showPanel]);

  const handleDelete = async (id) => {
    if (confirm('¿Eliminar esta operación?')) {
      await deleteOperation(id);
      await loadOperations();
    }
  };

  const handleRetry = async (id) => {
    await retryFailedOperation(id);
    await loadOperations();
  };

  if (!showPanel) {
    return (
      <button
        onClick={() => setShowPanel(true)}
        className="fixed bottom-20 right-4 bg-purple-600 text-white p-3 rounded-full shadow-lg hover:bg-purple-700 transition z-50"
        title="Abrir panel de debug"
      >
        <Bug className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <Bug className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-bold">Panel de Debug - Cola de Sincronización</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadOperations}
              disabled={loading}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => setShowPanel(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Operaciones Pendientes */}
          <div>
            <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
              <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-sm">
                {pending.length} Pendientes
              </span>
            </h3>
            {pending.length === 0 ? (
              <p className="text-gray-500 text-sm">No hay operaciones pendientes</p>
            ) : (
              <div className="space-y-2">
                {pending.map((op) => (
                  <div key={op.id} className="border border-yellow-200 bg-yellow-50 rounded-lg p-3">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">
                          {op.method} {op.endpoint}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          ID: {op.id} | Timestamp: {new Date(op.timestamp).toLocaleString()}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDelete(op.id)}
                        className="text-red-600 hover:text-red-800 p-1"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="bg-white p-2 rounded text-xs">
                      <pre className="whitespace-pre-wrap break-all">
                        {JSON.stringify(op.data, null, 2)}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Operaciones Fallidas */}
          <div>
            <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
              <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-sm">
                {failed.length} Fallidas
              </span>
            </h3>
            {failed.length === 0 ? (
              <p className="text-gray-500 text-sm">No hay operaciones fallidas</p>
            ) : (
              <div className="space-y-2">
                {failed.map((op) => (
                  <div key={op.id} className="border border-red-200 bg-red-50 rounded-lg p-3">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">
                          {op.method} {op.endpoint}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          ID: {op.id} | Reintentos: {op.retries}/{op.maxRetries}
                        </div>
                        {op.error && (
                          <div className="text-xs text-red-600 mt-1 bg-white p-2 rounded">
                            <strong>Error:</strong> {op.error}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleRetry(op.id)}
                          className="text-blue-600 hover:text-blue-800 p-1"
                          title="Reintentar"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(op.id)}
                          className="text-red-600 hover:text-red-800 p-1"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="bg-white p-2 rounded text-xs">
                      <pre className="whitespace-pre-wrap break-all">
                        {JSON.stringify(op.data, null, 2)}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-gray-50">
          <div className="text-xs text-gray-600">
            <p><strong>Nota:</strong> Este panel es para debug. Muestra todas las operaciones en la cola de sincronización.</p>
            <p className="mt-1">Puedes eliminar operaciones manualmente o reintentar las fallidas.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SyncDebugPanel;
