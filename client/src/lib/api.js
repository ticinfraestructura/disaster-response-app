import axios from 'axios';
import { saveToCache, getFromCache, STORES } from './offlineDB';
import { addToSyncQueue } from './syncQueue';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests and handle offline writes
api.interceptors.request.use(async (config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
});

// Handle auth errors and cache responses
api.interceptors.response.use(
  async (response) => {
    // Guardar datos GET en cache automáticamente
    if (response.config.method === 'get' && response.data) {
      const url = response.config.url;
      
      // Determinar qué store usar basado en la URL
      let storeName = null;
      let cacheKey = url;
      
      if (url.includes('/tasks')) {
        storeName = STORES.TASKS;
      } else if (url.includes('/contractors')) {
        storeName = STORES.CONTRACTORS;
      } else if (url.includes('/beneficiaries')) {
        storeName = STORES.BENEFICIARIES;
      } else if (url.includes('/inventory')) {
        storeName = STORES.INVENTORY;
      } else if (url.includes('/deliveries')) {
        storeName = STORES.DELIVERIES;
      } else if (url.includes('/suppliers')) {
        storeName = STORES.SUPPLIERS;
      } else if (url.includes('/dashboard')) {
        storeName = STORES.DASHBOARD;
        cacheKey = 'dashboard-data';
      } else if (url.includes('/analytics')) {
        storeName = STORES.ANALYTICS;
      }
      
      // Guardar en cache si encontramos un store
      if (storeName) {
        try {
          if (Array.isArray(response.data)) {
            await saveToCache(storeName, response.data);
          } else {
            await saveToCache(storeName, { id: cacheKey, ...response.data });
          }
        } catch (error) {
          console.warn('No se pudo guardar en cache:', error);
        }
      }
    }
    
    return response;
  },
  async (error) => {
    // Handle auth errors primero
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      return Promise.reject(error);
    }
    
    // Si hay una respuesta del servidor (aunque sea error), NO es un problema de conexión
    if (error.response) {
      console.log('❌ Error del servidor:', error.response.status, error.response.data);
      return Promise.reject(error);
    }
    
    // SOLO si no hay respuesta Y es un error de red
    const isNetworkError = error.message === 'Network Error' || 
                          error.code === 'ERR_NETWORK' ||
                          !error.response;
    
    if (isNetworkError && !navigator.onLine) {
      const url = error.config?.url;
      const method = error.config?.method?.toLowerCase();
      
      console.log('🔌 Sin conexión detectado, método:', method, 'url:', url);
      
      // Manejar operaciones de escritura offline
      if (['post', 'put', 'delete', 'patch'].includes(method)) {
        try {
          // Parsear data si es string, sino usar directamente
          let parsedData;
          if (error.config.data) {
            try {
              parsedData = typeof error.config.data === 'string' 
                ? JSON.parse(error.config.data) 
                : error.config.data;
            } catch (e) {
              parsedData = error.config.data;
            }
          }
          
          const operation = {
            method: method.toUpperCase(),
            endpoint: url,
            data: parsedData,
            headers: error.config.headers
          };
          
          // Añadir a cola de sincronización
          await addToSyncQueue(operation);
          
          console.log('📝 Operación guardada en cola offline');
          
          // Devolver respuesta simulada
          return {
            data: { 
              ...(operation.data || {}),
              _id: `temp-${Date.now()}`,
              _offline: true,
              _pendingSync: true
            },
            status: 200,
            statusText: 'OK (queued for sync)',
            headers: {},
            config: error.config,
            offline: true
          };
        } catch (queueError) {
          console.error('Error añadiendo a cola:', queueError);
          return Promise.reject(error);
        }
      }
      
      // Manejar operaciones de lectura con cache
      if (method === 'get' && url) {
        let storeName = null;
        let cacheKey = url;
        
        if (url.includes('/tasks')) storeName = STORES.TASKS;
        else if (url.includes('/contractors')) storeName = STORES.CONTRACTORS;
        else if (url.includes('/beneficiaries')) storeName = STORES.BENEFICIARIES;
        else if (url.includes('/inventory')) storeName = STORES.INVENTORY;
        else if (url.includes('/deliveries')) storeName = STORES.DELIVERIES;
        else if (url.includes('/suppliers')) storeName = STORES.SUPPLIERS;
        else if (url.includes('/dashboard')) {
          storeName = STORES.DASHBOARD;
          cacheKey = 'dashboard-data';
        } else if (url.includes('/analytics')) {
          storeName = STORES.ANALYTICS;
        }
        
        if (storeName) {
          try {
            const cachedData = await getFromCache(storeName, Array.isArray([]) ? null : cacheKey);
            
            if (cachedData) {
              console.log(`📦 Usando datos del cache: ${storeName}`);
              return {
                data: Array.isArray(cachedData) ? cachedData : cachedData,
                status: 200,
                statusText: 'OK (from cache)',
                headers: {},
                config: error.config,
                fromCache: true
              };
            }
          } catch (cacheError) {
            console.error('Error obteniendo del cache:', cacheError);
          }
        }
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
};

// Users
export const usersAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

// Contractors
export const contractorsAPI = {
  getAll: (params) => api.get('/contractors', { params }),
  getById: (id) => api.get(`/contractors/${id}`),
  create: (data) => api.post('/contractors', data),
  update: (id, data) => api.put(`/contractors/${id}`, data),
  delete: (id) => api.delete(`/contractors/${id}`),
  toggleAvailability: (id) => api.patch(`/contractors/${id}/availability`),
};

// Shifts
export const shiftsAPI = {
  getAll: () => api.get('/shifts'),
  getById: (id) => api.get(`/shifts/${id}`),
  create: (data) => api.post('/shifts', data),
  update: (id, data) => api.put(`/shifts/${id}`, data),
  delete: (id) => api.delete(`/shifts/${id}`),
  addContractor: (shiftId, contractorId) => 
    api.post(`/shifts/${shiftId}/contractors/${contractorId}`),
  removeContractor: (shiftId, contractorId) => 
    api.delete(`/shifts/${shiftId}/contractors/${contractorId}`),
};

// Tasks
export const tasksAPI = {
  getAll: (params) => api.get('/tasks', { params }),
  getById: (id) => api.get(`/tasks/${id}`),
  create: (data) => api.post('/tasks', data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  delete: (id) => api.delete(`/tasks/${id}`),
  updateStatus: (id, status) => api.patch(`/tasks/${id}/status`, { status }),
  resendNotification: (id) => api.post(`/tasks/${id}/resend-notification`),
};

// Notifications
export const notificationsAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  getById: (id) => api.get(`/notifications/${id}`),
  retry: (id) => api.post(`/notifications/${id}/retry`),
  getStats: () => api.get('/notifications/stats/summary'),
};

// WhatsApp
export const whatsappAPI = {
  getStatus: () => api.get('/whatsapp/status'),
  getQR: () => api.get('/whatsapp/qr'),
  reconnect: () => api.post('/whatsapp/reconnect'),
  sendTest: (data) => api.post('/whatsapp/test', data),
};

// Reports
export const reportsAPI = {
  getDashboard: () => api.get('/reports/dashboard'),
  getTasksByDate: (data) => api.post('/reports/tasks-by-date', data),
  getContractorPerformance: () => api.get('/reports/contractor-performance'),
  
  // Reportes avanzados
  getContractorsReport: (data) => api.post('/reports/contractors', data),
  getShiftsReport: (data) => api.post('/reports/shifts', data),
  getNotificationsReport: (data) => api.post('/reports/notifications', data),
  getUsersReport: (data) => api.post('/reports/users', data),
  getInventoryReport: (data) => api.post('/reports/inventory', data),
  getDeliveriesReport: (data) => api.post('/reports/deliveries', data),
  getSuppliersReport: (data) => api.post('/reports/suppliers', data),
  getBeneficiariesReport: (data) => api.post('/reports/beneficiaries', data),
  
  // Exportación Excel
  exportTasksExcel: (data) => 
    api.post('/reports/export/tasks/excel', data, { responseType: 'blob' }),
  exportContractorsExcel: (data) => 
    api.post('/reports/export/contractors/excel', data, { responseType: 'blob' }),
  exportInventoryExcel: (data) => 
    api.post('/reports/export/inventory/excel', data, { responseType: 'blob' }),
  exportDeliveriesExcel: (data) => 
    api.post('/reports/export/deliveries/excel', data, { responseType: 'blob' }),
  exportSuppliersExcel: (data) => 
    api.post('/reports/export/suppliers/excel', data, { responseType: 'blob' }),
  exportBeneficiariesExcel: (data) => 
    api.post('/reports/export/beneficiaries/excel', data, { responseType: 'blob' }),
  
  // Exportación CSV
  exportTasksCSV: (data) => 
    api.post('/reports/export/tasks/csv', data, { responseType: 'blob' }),
  exportContractorsCSV: (data) => 
    api.post('/reports/export/contractors/csv', data, { responseType: 'blob' }),
  exportShiftsCSV: (data) => 
    api.post('/reports/export/shifts/csv', data, { responseType: 'blob' }),
  exportNotificationsCSV: (data) => 
    api.post('/reports/export/notifications/csv', data, { responseType: 'blob' }),
  exportUsersCSV: (data) => 
    api.post('/reports/export/users/csv', data, { responseType: 'blob' }),
  exportInventoryCSV: (data) => 
    api.post('/reports/export/inventory/csv', data, { responseType: 'blob' }),
  exportDeliveriesCSV: (data) => 
    api.post('/reports/export/deliveries/csv', data, { responseType: 'blob' }),
  exportSuppliersCSV: (data) => 
    api.post('/reports/export/suppliers/csv', data, { responseType: 'blob' }),
  exportBeneficiariesCSV: (data) => 
    api.post('/reports/export/beneficiaries/csv', data, { responseType: 'blob' }),
  
  // Exportación PDF
  exportTasksPDF: (data) => 
    api.post('/reports/export/tasks/pdf', data, { responseType: 'blob' }),
  exportContractorsPDF: (data) => 
    api.post('/reports/export/contractors/pdf', data, { responseType: 'blob' }),
  exportNotificationsPDF: (data) => 
    api.post('/reports/export/notifications/pdf', data, { responseType: 'blob' }),
  exportShiftsPDF: (data) => 
    api.post('/reports/export/shifts/pdf', data, { responseType: 'blob' }),
  exportUsersPDF: (data) => 
    api.post('/reports/export/users/pdf', data, { responseType: 'blob' }),
  
  // Visualización PDF (inline)
  viewTasksPDF: (data) => 
    api.post('/reports/view/tasks/pdf', data, { responseType: 'blob' }),
  viewContractorsPDF: (data) => 
    api.post('/reports/view/contractors/pdf', data, { responseType: 'blob' }),
  viewNotificationsPDF: (data) => 
    api.post('/reports/view/notifications/pdf', data, { responseType: 'blob' }),
  viewShiftsPDF: (data) => 
    api.post('/reports/view/shifts/pdf', data, { responseType: 'blob' }),
  viewUsersPDF: (data) => 
    api.post('/reports/view/users/pdf', data, { responseType: 'blob' }),
  
  // Analytics Avanzado (Nuevos endpoints)
  getTrends: (period = '6months') => 
    api.get('/reports/analytics/trends', { params: { period } }),
  getHeatmap: (days = 30) => 
    api.get('/reports/analytics/heatmap', { params: { days } }),
  getDistribution: () => 
    api.get('/reports/analytics/distribution'),
  getComparison: () => 
    api.get('/reports/analytics/comparison'),
  getTopContractors: (limit = 10) => 
    api.get('/reports/analytics/top-contractors', { params: { limit } }),
};

// Inventory
export const inventoryAPI = {
  getAll: (params) => api.get('/inventory', { params }),
  getById: (id) => api.get(`/inventory/${id}`),
  create: (data) => api.post('/inventory', data),
  update: (id, data) => api.put(`/inventory/${id}`, data),
  delete: (id) => api.delete(`/inventory/${id}`),
  adjustQuantity: (id, cantidad, tipo) => 
    api.patch(`/inventory/${id}/adjust`, { cantidad, tipo }),
  getStats: () => api.get('/inventory/stats/summary'),
  getLowStock: () => api.get('/inventory/alerts/low-stock'),
  getExpiring: () => api.get('/inventory/alerts/expiring'),
};

// Deliveries
export const deliveriesAPI = {
  getAll: (params) => api.get('/deliveries', { params }),
  getById: (id) => api.get(`/deliveries/${id}`),
  create: (data) => api.post('/deliveries', data),
  update: (id, data) => api.put(`/deliveries/${id}`, data),
  delete: (id) => api.delete(`/deliveries/${id}`),
  updateStatus: (id, estado, observaciones) => 
    api.patch(`/deliveries/${id}/status`, { estado, observaciones }),
  getByBeneficiary: (identificacion) => 
    api.get(`/deliveries/beneficiary/${identificacion}`),
  getStats: () => api.get('/deliveries/stats/summary'),
  getPending: () => api.get('/deliveries/alerts/pending'),
};

// Beneficiaries
export const beneficiariesAPI = {
  getAll: (params) => api.get('/beneficiaries', { params }),
  getById: (id) => api.get(`/beneficiaries/${id}`),
  getByIdentification: (identificacion) => 
    api.get(`/beneficiaries/identificacion/${identificacion}`),
  getHistory: (id) => api.get(`/beneficiaries/${id}/historial`),
  create: (data) => api.post('/beneficiaries', data),
  update: (id, data) => api.put(`/beneficiaries/${id}`, data),
  delete: (id) => api.delete(`/beneficiaries/${id}`),
  updateStatus: (id, estado) => 
    api.patch(`/beneficiaries/${id}/status`, { estado }),
  registerDelivery: (id, valorEntrega) => 
    api.post(`/beneficiaries/${id}/registrar-entrega`, { valorEntrega }),
  getStats: () => api.get('/beneficiaries/stats/summary'),
  getNeedingAttention: () => api.get('/beneficiaries/stats/necesitan-atencion'),
};

// Suppliers
export const suppliersAPI = {
  getAll: (params) => api.get('/suppliers', { params }),
  getById: (id) => api.get(`/suppliers/${id}`),
  create: (data) => api.post('/suppliers', data),
  update: (id, data) => api.put(`/suppliers/${id}`, data),
  delete: (id) => api.delete(`/suppliers/${id}`),
  updateStatus: (id, estado) => 
    api.patch(`/suppliers/${id}/status`, { estado }),
  updateRating: (id, calificacion) => 
    api.patch(`/suppliers/${id}/rating`, { calificacion }),
  getByType: (tipo) => api.get(`/suppliers/type/${tipo}`),
  getStats: () => api.get('/suppliers/stats/summary'),
};

export default api;
