import { openDB } from 'idb';
import { toast } from 'react-hot-toast';

const SYNC_DB_NAME = 'sync-queue-db';
const SYNC_DB_VERSION = 1;
const SYNC_STORE = 'pending-operations';

// Inicializar base de datos de sincronización
export const initSyncDB = async () => {
  return openDB(SYNC_DB_NAME, SYNC_DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(SYNC_STORE)) {
        const store = db.createObjectStore(SYNC_STORE, { 
          keyPath: 'id',
          autoIncrement: true 
        });
        store.createIndex('timestamp', 'timestamp');
        store.createIndex('status', 'status');
        store.createIndex('endpoint', 'endpoint');
      }
    }
  });
};

// Añadir operación a la cola
export const addToSyncQueue = async (operation) => {
  try {
    const db = await initSyncDB();
    const tx = db.transaction(SYNC_STORE, 'readwrite');
    const store = tx.objectStore(SYNC_STORE);
    
    const operationWithMetadata = {
      ...operation,
      timestamp: Date.now(),
      status: 'pending',
      retries: 0,
      maxRetries: 3
    };
    
    const id = await store.add(operationWithMetadata);
    await tx.done;
    
    console.log(`✅ Operación añadida a cola de sincronización: ${id}`);
    
    // Mostrar notificación al usuario
    toast.success('Cambio guardado localmente. Se sincronizará cuando haya conexión.', {
      duration: 3000,
      icon: '💾'
    });
    
    return id;
  } catch (error) {
    console.error('❌ Error añadiendo a cola de sincronización:', error);
    throw error;
  }
};

// Obtener operaciones pendientes
export const getPendingOperations = async () => {
  try {
    const db = await initSyncDB();
    const operations = await db.getAllFromIndex(SYNC_STORE, 'status', 'pending');
    return operations.sort((a, b) => a.timestamp - b.timestamp);
  } catch (error) {
    console.error('❌ Error obteniendo operaciones pendientes:', error);
    return [];
  }
};

// Contar operaciones pendientes
export const getPendingCount = async () => {
  try {
    const operations = await getPendingOperations();
    return operations.length;
  } catch (error) {
    console.error('❌ Error contando operaciones pendientes:', error);
    return 0;
  }
};

// Marcar operación como completada
export const markOperationAsCompleted = async (id) => {
  try {
    const db = await initSyncDB();
    const tx = db.transaction(SYNC_STORE, 'readwrite');
    const store = tx.objectStore(SYNC_STORE);
    
    const operation = await store.get(id);
    if (operation) {
      operation.status = 'completed';
      operation.completedAt = Date.now();
      await store.put(operation);
    }
    
    await tx.done;
    console.log(`✅ Operación ${id} marcada como completada`);
  } catch (error) {
    console.error(`❌ Error marcando operación ${id} como completada:`, error);
  }
};

// Marcar operación como fallida
export const markOperationAsFailed = async (id, error) => {
  try {
    const db = await initSyncDB();
    const tx = db.transaction(SYNC_STORE, 'readwrite');
    const store = tx.objectStore(SYNC_STORE);
    
    const operation = await store.get(id);
    if (operation) {
      operation.retries = (operation.retries || 0) + 1;
      
      if (operation.retries >= operation.maxRetries) {
        operation.status = 'failed';
        operation.error = error.message || 'Unknown error';
      }
      
      operation.lastAttempt = Date.now();
      await store.put(operation);
    }
    
    await tx.done;
    console.log(`⚠️ Operación ${id} falló (intento ${operation.retries})`);
  } catch (err) {
    console.error(`❌ Error marcando operación ${id} como fallida:`, err);
  }
};

// Eliminar operación
export const deleteOperation = async (id) => {
  try {
    const db = await initSyncDB();
    await db.delete(SYNC_STORE, id);
    console.log(`🗑️ Operación ${id} eliminada de la cola`);
  } catch (error) {
    console.error(`❌ Error eliminando operación ${id}:`, error);
  }
};

// Limpiar operaciones completadas
export const clearCompletedOperations = async () => {
  try {
    const db = await initSyncDB();
    const tx = db.transaction(SYNC_STORE, 'readwrite');
    const store = tx.objectStore(SYNC_STORE);
    
    const allOperations = await store.getAll();
    const completedOps = allOperations.filter(op => op.status === 'completed');
    
    for (const op of completedOps) {
      await store.delete(op.id);
    }
    
    await tx.done;
    console.log(`🧹 ${completedOps.length} operaciones completadas limpiadas`);
  } catch (error) {
    console.error('❌ Error limpiando operaciones completadas:', error);
  }
};

// Sincronizar todas las operaciones pendientes
export const syncPendingOperations = async (apiInstance) => {
  const operations = await getPendingOperations();
  
  if (operations.length === 0) {
    console.log('✅ No hay operaciones pendientes para sincronizar');
    return { success: 0, failed: 0 };
  }
  
  console.log(`🔄 Sincronizando ${operations.length} operaciones pendientes...`);
  
  let successCount = 0;
  let failedCount = 0;
  
  // Sincronizar secuencialmente para mantener orden
  for (const operation of operations) {
    try {
      console.log(`🔄 Sincronizando operación ${operation.id}:`, {
        method: operation.method,
        endpoint: operation.endpoint,
        data: operation.data
      });
      
      // Limpiar datos de flags offline si existen
      const cleanData = operation.data ? { ...operation.data } : undefined;
      if (cleanData) {
        delete cleanData._id;
        delete cleanData._offline;
        delete cleanData._pendingSync;
      }
      
      // Construir URL completa
      const token = localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      };
      
      // Hacer la petición usando fetch directamente para evitar interceptores
      const url = `${window.location.origin}/api${operation.endpoint}`;
      
      console.log(`📡 Haciendo petición a: ${url}`);
      
      const fetchOptions = {
        method: operation.method,
        headers: headers,
        ...(cleanData && { body: JSON.stringify(cleanData) })
      };
      
      const response = await fetch(url, fetchOptions);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(`HTTP ${response.status}: ${errorData.message || response.statusText}`);
      }
      
      const responseData = await response.json().catch(() => ({}));
      
      // Marcar como completada
      await markOperationAsCompleted(operation.id);
      successCount++;
      
      console.log(`✅ Operación ${operation.id} sincronizada exitosamente`, responseData);
      
    } catch (error) {
      console.error(`❌ Error sincronizando operación ${operation.id}:`, error);
      console.error('Mensaje de error:', error.message);
      
      await markOperationAsFailed(operation.id, error);
      failedCount++;
    }
  }
  
  // Limpiar operaciones completadas
  await clearCompletedOperations();
  
  // Notificar al usuario
  if (successCount > 0) {
    toast.success(`✅ ${successCount} cambio(s) sincronizado(s) correctamente`, {
      duration: 4000
    });
  }
  
  if (failedCount > 0) {
    toast.error(`❌ ${failedCount} cambio(s) no se pudieron sincronizar`, {
      duration: 5000
    });
  }
  
  return { success: successCount, failed: failedCount };
};

// Obtener operaciones fallidas
export const getFailedOperations = async () => {
  try {
    const db = await initSyncDB();
    const operations = await db.getAllFromIndex(SYNC_STORE, 'status', 'failed');
    return operations;
  } catch (error) {
    console.error('❌ Error obteniendo operaciones fallidas:', error);
    return [];
  }
};

// Reintentar operación fallida
export const retryFailedOperation = async (id) => {
  try {
    const db = await initSyncDB();
    const tx = db.transaction(SYNC_STORE, 'readwrite');
    const store = tx.objectStore(SYNC_STORE);
    
    const operation = await store.get(id);
    if (operation && operation.status === 'failed') {
      operation.status = 'pending';
      operation.retries = 0;
      delete operation.error;
      await store.put(operation);
    }
    
    await tx.done;
    console.log(`🔄 Operación ${id} marcada para reintentar`);
  } catch (error) {
    console.error(`❌ Error reintentando operación ${id}:`, error);
  }
};

export default {
  initSyncDB,
  addToSyncQueue,
  getPendingOperations,
  getPendingCount,
  markOperationAsCompleted,
  markOperationAsFailed,
  deleteOperation,
  clearCompletedOperations,
  syncPendingOperations,
  getFailedOperations,
  retryFailedOperation
};
