import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, Send, Filter, X } from 'lucide-react';
import { tasksAPI, contractorsAPI, shiftsAPI } from '../lib/api';
import { format } from 'date-fns';
import useAuthStore from '../store/useAuthStore';

const Tasks = () => {
  const { user } = useAuthStore();
  const [tasks, setTasks] = useState([]);
  const [contractors, setContractors] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filters, setFilters] = useState({});
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const canEdit = user?.role === 'admin' || user?.role === 'coordinator';

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    try {
      const [tasksRes, contractorsRes, shiftsRes] = await Promise.all([
        tasksAPI.getAll(filters),
        contractorsAPI.getAll({ isActive: true, isAvailable: true }),
        shiftsAPI.getAll()
      ]);
      setTasks(tasksRes.data);
      setContractors(contractorsRes.data);
      setShifts(shiftsRes.data);
    } catch (error) {
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      // Limpiar campos vacíos (convertir strings vacíos a undefined)
      const cleanedData = {
        ...data,
        assignedTo: data.assignedTo || undefined,
        shift: data.shift || undefined,
        estimatedDuration: data.estimatedDuration || 60,
      };
      
      console.log('📤 Enviando tarea:', cleanedData);
      
      let result;
      if (editingTask) {
        result = await tasksAPI.update(editingTask._id, cleanedData);
        toast.success('Tarea actualizada');
      } else {
        result = await tasksAPI.create(cleanedData);
        console.log('✅ Tarea creada:', result);
        toast.success('Tarea creada y notificación enviada');
      }
      
      setShowModal(false);
      setEditingTask(null);
      reset();
      loadData();
    } catch (error) {
      console.error('❌ Error completo:', error);
      console.error('❌ Error response:', error.response);
      console.error('❌ Error data:', error.response?.data);
      
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error ||
                          error.message ||
                          'Error al guardar tarea';
      
      toast.error(errorMessage);
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    reset({
      ...task,
      assignedTo: task.assignedTo?._id,
      shift: task.shift?._id,
      scheduledDate: format(new Date(task.scheduledDate), "yyyy-MM-dd'T'HH:mm")
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta tarea?')) return;
    
    try {
      await tasksAPI.delete(id);
      toast.success('Tarea eliminada');
      loadData();
    } catch (error) {
      toast.error('Error al eliminar tarea');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await tasksAPI.updateStatus(id, status);
      toast.success('Estado actualizado');
      loadData();
    } catch (error) {
      toast.error('Error al actualizar estado');
    }
  };

  const handleResendNotification = async (id) => {
    try {
      await tasksAPI.resendNotification(id);
      toast.success('Notificación reenviada');
    } catch (error) {
      toast.error('Error al reenviar notificación');
    }
  };

  const priorityColors = {
    baja: 'badge-success',
    media: 'badge-warning',
    alta: 'badge-danger',
    critica: 'badge-danger'
  };

  const statusColors = {
    pendiente: 'badge-warning',
    asignada: 'badge-info',
    en_progreso: 'badge-info',
    completada: 'badge-success',
    cancelada: 'badge-gray'
  };

  const typeOptions = [
    { value: 'incendio', label: '🔥 Incendio' },
    { value: 'inundacion', label: '💧 Inundación' },
    { value: 'terremoto', label: '🌍 Terremoto' },
    { value: 'accidente', label: '⚠️ Accidente' },
    { value: 'falla_electrica', label: '⚡ Falla Eléctrica' },
    { value: 'falla_agua', label: '🚰 Falla de Agua' },
    { value: 'otro', label: '📋 Otro' }
  ];

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tareas</h1>
          <p className="text-gray-600 mt-1">Gestión de tareas de emergencia</p>
        </div>
        {canEdit && (
          <button
            onClick={() => {
              setEditingTask(null);
              reset({});
              setShowModal(true);
            }}
            className="btn btn-primary flex items-center"
          >
            <Plus className="w-5 h-5 mr-2" />
            Nueva Tarea
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex items-center gap-4 flex-wrap">
          <Filter className="w-5 h-5 text-gray-500" />
          
          <select
            className="input w-auto"
            value={filters.status || ''}
            onChange={(e) => setFilters({ ...filters, status: e.target.value || undefined })}
          >
            <option value="">Todos los estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="asignada">Asignada</option>
            <option value="en_progreso">En Progreso</option>
            <option value="completada">Completada</option>
            <option value="cancelada">Cancelada</option>
          </select>

          <select
            className="input w-auto"
            value={filters.priority || ''}
            onChange={(e) => setFilters({ ...filters, priority: e.target.value || undefined })}
          >
            <option value="">Todas las prioridades</option>
            <option value="baja">Baja</option>
            <option value="media">Media</option>
            <option value="alta">Alta</option>
            <option value="critica">Crítica</option>
          </select>

          {Object.keys(filters).length > 0 && (
            <button
              onClick={() => setFilters({})}
              className="btn btn-secondary flex items-center"
            >
              <X className="w-4 h-4 mr-1" />
              Limpiar
            </button>
          )}
        </div>
      </div>

      {/* Tasks List */}
      <div className="grid gap-4">
        {tasks.map((task) => (
          <div key={task._id} className="card hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {task.title}
                  </h3>
                  <span className={`badge ${priorityColors[task.priority]}`}>
                    {task.priority}
                  </span>
                  <span className={`badge ${statusColors[task.status]}`}>
                    {task.status}
                  </span>
                </div>

                <p className="text-gray-600 mb-3">{task.description}</p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">Tipo:</span>
                    <p className="font-medium">{task.type}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Ubicación:</span>
                    <p className="font-medium">{task.location}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Asignado a:</span>
                    <p className="font-medium">{task.assignedTo?.name || 'Sin asignar'}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Fecha:</span>
                    <p className="font-medium">
                      {format(new Date(task.scheduledDate), 'dd/MM/yyyy HH:mm')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 ml-4">
                {canEdit && (
                  <>
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task._id, e.target.value)}
                      className="input text-sm"
                    >
                      <option value="pendiente">Pendiente</option>
                      <option value="asignada">Asignada</option>
                      <option value="en_progreso">En Progreso</option>
                      <option value="completada">Completada</option>
                      <option value="cancelada">Cancelada</option>
                    </select>

                    <button
                      onClick={() => handleEdit(task)}
                      className="btn btn-secondary btn-sm flex items-center justify-center"
                    >
                      <Edit className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleResendNotification(task._id)}
                      className="btn btn-primary btn-sm flex items-center justify-center"
                      title="Reenviar notificación"
                    >
                      <Send className="w-4 h-4" />
                    </button>

                    {user?.role === 'admin' && (
                      <button
                        onClick={() => handleDelete(task._id)}
                        className="btn btn-danger btn-sm flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        ))}

        {tasks.length === 0 && (
          <div className="card text-center py-12">
            <p className="text-gray-500">No hay tareas registradas</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6">
                {editingTask ? 'Editar Tarea' : 'Nueva Tarea'}
              </h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-2">Título *</label>
                    <input
                      {...register('title', { required: 'Título requerido' })}
                      className="input"
                      placeholder="Título de la tarea"
                    />
                    {errors.title && <p className="text-red-600 text-sm mt-1">{errors.title.message}</p>}
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-2">Descripción *</label>
                    <textarea
                      {...register('description', { required: 'Descripción requerida' })}
                      className="input"
                      rows="3"
                      placeholder="Descripción detallada"
                    />
                    {errors.description && <p className="text-red-600 text-sm mt-1">{errors.description.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Tipo *</label>
                    <select {...register('type', { required: true })} className="input">
                      <option value="">Seleccionar...</option>
                      {typeOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Prioridad *</label>
                    <select {...register('priority', { required: true })} className="input">
                      <option value="baja">Baja</option>
                      <option value="media">Media</option>
                      <option value="alta">Alta</option>
                      <option value="critica">Crítica</option>
                    </select>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-2">Ubicación *</label>
                    <input
                      {...register('location', { required: 'Ubicación requerida' })}
                      className="input"
                      placeholder="Dirección o ubicación"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Contratista</label>
                    <select {...register('assignedTo')} className="input">
                      <option value="">Sin asignar</option>
                      {contractors.map(c => (
                        <option key={c._id} value={c._id}>
                          {c.name} - {c.specialty}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Turno</label>
                    <select {...register('shift')} className="input">
                      <option value="">Sin turno</option>
                      {shifts.map(s => (
                        <option key={s._id} value={s._id}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Fecha programada *</label>
                    <input
                      type="datetime-local"
                      {...register('scheduledDate', { required: true })}
                      className="input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Duración estimada (min)</label>
                    <input
                      type="number"
                      {...register('estimatedDuration')}
                      className="input"
                      placeholder="60"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-2">Notas</label>
                    <textarea
                      {...register('notes')}
                      className="input"
                      rows="2"
                      placeholder="Notas adicionales"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingTask(null);
                      reset();
                    }}
                    className="btn btn-secondary"
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingTask ? 'Actualizar' : 'Crear Tarea'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
