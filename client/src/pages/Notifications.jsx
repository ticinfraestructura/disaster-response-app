import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { RefreshCw, MessageSquare } from 'lucide-react';
import { notificationsAPI } from '../lib/api';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    loadNotifications();
    loadStats();
  }, [filter]);

  const loadNotifications = async () => {
    try {
      const params = filter ? { status: filter } : {};
      const response = await notificationsAPI.getAll(params);
      setNotifications(response.data);
    } catch (error) {
      toast.error('Error al cargar notificaciones');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await notificationsAPI.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error al cargar estadísticas');
    }
  };

  const handleRetry = async (id) => {
    try {
      await notificationsAPI.retry(id);
      toast.success('Notificación reenviada');
      loadNotifications();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al reenviar');
    }
  };

  const statusColors = {
    pendiente: 'badge-warning',
    enviado: 'badge-info',
    entregado: 'badge-success',
    leido: 'badge-success',
    fallido: 'badge-danger'
  };

  const statusIcons = {
    pendiente: '⏳',
    enviado: '📤',
    entregado: '✅',
    leido: '👁️',
    fallido: '❌'
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Notificaciones</h1>
        <p className="text-gray-600 mt-1">Historial de notificaciones WhatsApp</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="card">
            <p className="text-sm text-gray-600">Total</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600">Hoy</p>
            <p className="text-2xl font-bold text-blue-600">{stats.todayCount}</p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600">Enviadas</p>
            <p className="text-2xl font-bold text-green-600">{stats.byStatus?.enviado || 0}</p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600">Pendientes</p>
            <p className="text-2xl font-bold text-yellow-600">{stats.byStatus?.pendiente || 0}</p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600">Fallidas</p>
            <p className="text-2xl font-bold text-red-600">{stats.byStatus?.fallido || 0}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card">
        <div className="flex items-center gap-4">
          <MessageSquare className="w-5 h-5 text-gray-500" />
          <select
            className="input w-auto"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">Todos los estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="enviado">Enviado</option>
            <option value="entregado">Entregado</option>
            <option value="leido">Leído</option>
            <option value="fallido">Fallido</option>
          </select>
          <button
            onClick={loadNotifications}
            className="btn btn-secondary flex items-center"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Actualizar
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {notifications.map((notification) => (
          <div key={notification._id} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">{statusIcons[notification.status]}</span>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {notification.contractor?.name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      📱 {notification.phone}
                    </p>
                  </div>
                  <span className={`badge ${statusColors[notification.status]}`}>
                    {notification.status}
                  </span>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg mb-3">
                  <p className="text-sm font-medium text-gray-700 mb-1">Tarea:</p>
                  <p className="text-sm text-gray-900">
                    {notification.task?.title || 'Tarea eliminada'}
                  </p>
                  {notification.task && (
                    <div className="flex gap-4 mt-2 text-xs text-gray-600">
                      <span>Tipo: {notification.task.type}</span>
                      <span>Prioridad: {notification.task.priority}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">Creada:</span>
                    <p className="font-medium">
                      {format(new Date(notification.createdAt), 'dd/MM/yyyy HH:mm', { locale: es })}
                    </p>
                  </div>
                  {notification.sentAt && (
                    <div>
                      <span className="text-gray-500">Enviada:</span>
                      <p className="font-medium">
                        {format(new Date(notification.sentAt), 'dd/MM/yyyy HH:mm', { locale: es })}
                      </p>
                    </div>
                  )}
                  {notification.deliveredAt && (
                    <div>
                      <span className="text-gray-500">Entregada:</span>
                      <p className="font-medium">
                        {format(new Date(notification.deliveredAt), 'dd/MM/yyyy HH:mm', { locale: es })}
                      </p>
                    </div>
                  )}
                  {notification.retryCount > 0 && (
                    <div>
                      <span className="text-gray-500">Reintentos:</span>
                      <p className="font-medium">{notification.retryCount}</p>
                    </div>
                  )}
                </div>

                {notification.errorMessage && (
                  <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                    <strong>Error:</strong> {notification.errorMessage}
                  </div>
                )}
              </div>

              {notification.status === 'fallido' && notification.retryCount < 3 && (
                <button
                  onClick={() => handleRetry(notification._id)}
                  className="btn btn-primary btn-sm flex items-center ml-4"
                >
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Reintentar
                </button>
              )}
            </div>
          </div>
        ))}

        {notifications.length === 0 && (
          <div className="card text-center py-12">
            <p className="text-gray-500">No hay notificaciones</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
