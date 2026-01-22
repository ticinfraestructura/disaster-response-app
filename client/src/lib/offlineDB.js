import { openDB } from 'idb';

const DB_NAME = 'emergency-app-db';
const DB_VERSION = 1;

// Stores (tablas) de la base de datos
const STORES = {
  TASKS: 'tasks',
  CONTRACTORS: 'contractors',
  BENEFICIARIES: 'beneficiaries',
  INVENTORY: 'inventory',
  DELIVERIES: 'deliveries',
  SUPPLIERS: 'suppliers',
  DASHBOARD: 'dashboard',
  ANALYTICS: 'analytics'
};

// Inicializar base de datos
export const initDB = async () => {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Crear stores si no existen
      if (!db.objectStoreNames.contains(STORES.TASKS)) {
        db.createObjectStore(STORES.TASKS, { keyPath: '_id' });
      }
      if (!db.objectStoreNames.contains(STORES.CONTRACTORS)) {
        db.createObjectStore(STORES.CONTRACTORS, { keyPath: '_id' });
      }
      if (!db.objectStoreNames.contains(STORES.BENEFICIARIES)) {
        db.createObjectStore(STORES.BENEFICIARIES, { keyPath: '_id' });
      }
      if (!db.objectStoreNames.contains(STORES.INVENTORY)) {
        db.createObjectStore(STORES.INVENTORY, { keyPath: '_id' });
      }
      if (!db.objectStoreNames.contains(STORES.DELIVERIES)) {
        db.createObjectStore(STORES.DELIVERIES, { keyPath: '_id' });
      }
      if (!db.objectStoreNames.contains(STORES.SUPPLIERS)) {
        db.createObjectStore(STORES.SUPPLIERS, { keyPath: '_id' });
      }
      if (!db.objectStoreNames.contains(STORES.DASHBOARD)) {
        db.createObjectStore(STORES.DASHBOARD, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.ANALYTICS)) {
        db.createObjectStore(STORES.ANALYTICS, { keyPath: 'id' });
      }
    }
  });
};

// Guardar datos en cache
export const saveToCache = async (storeName, data) => {
  try {
    const db = await initDB();
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    
    if (Array.isArray(data)) {
      // Guardar múltiples items
      await Promise.all(data.map(item => store.put(item)));
    } else {
      // Guardar un solo item
      await store.put(data);
    }
    
    await tx.done;
    console.log(`✅ Datos guardados en cache: ${storeName}`);
  } catch (error) {
    console.error(`❌ Error guardando en cache ${storeName}:`, error);
  }
};

// Obtener datos del cache
export const getFromCache = async (storeName, key = null) => {
  try {
    const db = await initDB();
    
    if (key) {
      // Obtener un item específico
      return await db.get(storeName, key);
    } else {
      // Obtener todos los items
      return await db.getAll(storeName);
    }
  } catch (error) {
    console.error(`❌ Error obteniendo de cache ${storeName}:`, error);
    return key ? null : [];
  }
};

// Eliminar del cache
export const deleteFromCache = async (storeName, key) => {
  try {
    const db = await initDB();
    await db.delete(storeName, key);
    console.log(`🗑️ Eliminado de cache: ${storeName}/${key}`);
  } catch (error) {
    console.error(`❌ Error eliminando de cache ${storeName}:`, error);
  }
};

// Limpiar todo el cache de un store
export const clearCache = async (storeName) => {
  try {
    const db = await initDB();
    await db.clear(storeName);
    console.log(`🧹 Cache limpiado: ${storeName}`);
  } catch (error) {
    console.error(`❌ Error limpiando cache ${storeName}:`, error);
  }
};

// Limpiar toda la base de datos
export const clearAllCache = async () => {
  try {
    const db = await initDB();
    const storeNames = Object.values(STORES);
    
    await Promise.all(
      storeNames.map(storeName => db.clear(storeName))
    );
    
    console.log('🧹 Todo el cache ha sido limpiado');
  } catch (error) {
    console.error('❌ Error limpiando todo el cache:', error);
  }
};

// Wrapper para API calls con cache automático
export const fetchWithCache = async (apiCall, storeName, cacheKey = 'data') => {
  try {
    // Intentar obtener del servidor
    const response = await apiCall();
    const data = response.data;
    
    // Guardar en cache
    if (Array.isArray(data)) {
      await saveToCache(storeName, data);
    } else {
      await saveToCache(storeName, { id: cacheKey, ...data });
    }
    
    return data;
  } catch (error) {
    console.warn('⚠️ Error en API, usando cache:', error.message);
    
    // Si falla, intentar obtener del cache
    const cached = await getFromCache(storeName, Array.isArray([]) ? null : cacheKey);
    
    if (cached) {
      console.log('📦 Datos obtenidos del cache offline');
      return Array.isArray(cached) ? cached : cached;
    }
    
    throw error;
  }
};

// Obtener estadísticas del cache
export const getCacheStats = async () => {
  try {
    const db = await initDB();
    const stats = {};
    
    for (const [key, storeName] of Object.entries(STORES)) {
      const count = await db.count(storeName);
      stats[key] = count;
    }
    
    return stats;
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas:', error);
    return {};
  }
};

export { STORES };
export default {
  initDB,
  saveToCache,
  getFromCache,
  deleteFromCache,
  clearCache,
  clearAllCache,
  fetchWithCache,
  getCacheStats,
  STORES
};
