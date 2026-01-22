import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Plus, Edit, Trash2, Package, Truck, Check, X, 
  Clock, User, MapPin, Phone, Calendar,
  FileText, Search
} from 'lucide-react';
import { deliveriesAPI, inventoryAPI, usersAPI } from '../lib/api';
import { format } from 'date-fns';
import useAuthStore from '../store/useAuthStore';

const Deliveries = () => {
  const { user } = useAuthStore();
  const [deliveries, setDeliveries] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDelivery, setEditingDelivery] = useState(null);
  const [filters, setFilters] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  
  const { register, handleSubmit, control, reset, formState: { errors } } = useForm({
    defaultValues: {
      items: [{ inventoryItem: '', cantidad: 1 }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items"
  });

  const canEdit = user?.role === 'admin' || user?.role === 'coordinator';

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    try {
      const queryParams = {
        ...filters,
        busqueda: searchTerm
      };
      
      const [deliveriesRes, inventoryRes, usersRes, statsRes] = await Promise.all([
        deliveriesAPI.getAll(queryParams),
        inventoryAPI.getAll({ estado: 'disponible' }),
        usersAPI.getAll(),
        deliveriesAPI.getStats()
      ]);
      
      setDeliveries(deliveriesRes.data);
      setInventory(inventoryRes.data);
      setUsers(usersRes.data);
      setStats(statsRes.data);
    } catch (error) {
      toast.error('Error al cargar entregas');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      const deliveryData = {
        ...data,
        beneficiario: {
          nombre: data.beneficiarioNombre,
          identificacion: data.beneficiarioIdentificacion,
          telefono: data.beneficiarioTelefono,
          direccion: data.beneficiarioDireccion,
          numeroFamiliares: parseInt(data.beneficiarioNumeroFamiliares)
        },
        conductor: data.conductorNombre ? {
          nombre: data.conductorNombre,
          telefono: data.conductorTelefono,
          vehiculo: data.conductorVehiculo
        } : undefined,
        items: data.items.map(item => ({
          inventoryItem: item.inventoryItem,
          cantidad: parseInt(item.cantidad),
          unidadMedida: inventory.find(i => i._id === item.inventoryItem)?.unidadMedida
        }))
      };

      if (editingDelivery) {
        await deliveriesAPI.update(editingDelivery._id, deliveryData);
        toast.success('Entrega actualizada');
      } else {
        await deliveriesAPI.create(deliveryData);
        toast.success('Entrega creada');
      }
      
      setShowModal(false);
      setEditingDelivery(null);
      reset();
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al guardar entrega');
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Entregas</h1>
          <p className="text-gray-600 mt-1">Control de distribución de ayudas humanitarias</p>
        </div>
        {canEdit && (
          <button
            onClick={() => {
              setEditingDelivery(null);
              reset({
                items: [{ inventoryItem: '', cantidad: 1 }],
                tipoEntrega: 'programada',
                prioridad: 'media',
                beneficiarioNumeroFamiliares: 1
              });
              setShowModal(true);
            }}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            <Plus size={20} />
            Nueva Entrega
          </button>
        )}
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Entregas</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalEntregas}</p>
              </div>
              <Package className="text-blue-600" size={32} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pendientes</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pendientes}</p>
              </div>
              <Clock className="text-yellow-600" size={32} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">En Camino</p>
                <p className="text-2xl font-bold text-blue-600">{stats.enCamino}</p>
              </div>
              <Truck className="text-blue-600" size={32} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Entregadas</p>
                <p className="text-2xl font-bold text-green-600">{stats.entregadas}</p>
              </div>
              <Check className="text-green-600" size={32} />
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {deliveries.map((delivery) => (
          <div key={delivery._id} className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {delivery.numeroEntrega}
                </h3>
                <div className="text-sm space-y-1">
                  <div className="flex items-center gap-2">
                    <User size={16} />
                    <span>{delivery.beneficiario?.nombre}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={16} />
                    <span>{delivery.beneficiario?.direccion}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar size={16} />
                    <span>{format(new Date(delivery.fechaProgramada), 'dd/MM/yyyy HH:mm')}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                  delivery.estado === 'entregada' ? 'bg-green-100 text-green-800' :
                  delivery.estado === 'en_camino' ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {delivery.estado}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-2xl font-bold mb-4">Nueva Entrega</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input
                  {...register('beneficiarioNombre', { required: true })}
                  placeholder="Nombre del beneficiario"
                  className="px-3 py-2 border rounded-lg"
                />
                <input
                  {...register('beneficiarioIdentificacion', { required: true })}
                  placeholder="Identificación"
                  className="px-3 py-2 border rounded-lg"
                />
                <input
                  {...register('beneficiarioDireccion', { required: true })}
                  placeholder="Dirección"
                  className="px-3 py-2 border rounded-lg col-span-2"
                />
                <input
                  type="datetime-local"
                  {...register('fechaProgramada', { required: true })}
                  className="px-3 py-2 border rounded-lg"
                />
                <select
                  {...register('responsable')}
                  className="px-3 py-2 border rounded-lg"
                >
                  <option value="">Seleccionar responsable</option>
                  {users.map(u => (
                    <option key={u._id} value={u._id}>{u.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Items</h3>
                {fields.map((field, index) => (
                  <div key={field.id} className="flex gap-2 mb-2">
                    <select
                      {...register(`items.${index}.inventoryItem`, { required: true })}
                      className="flex-1 px-3 py-2 border rounded-lg"
                    >
                      <option value="">Seleccionar item</option>
                      {inventory.map(item => (
                        <option key={item._id} value={item._id}>
                          {item.nombre} ({item.cantidadDisponible} {item.unidadMedida})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      {...register(`items.${index}.cantidad`, { required: true, min: 1 })}
                      placeholder="Cantidad"
                      className="w-24 px-3 py-2 border rounded-lg"
                    />
                    {fields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="px-3 py-2 bg-red-100 text-red-700 rounded"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => append({ inventoryItem: '', cantidad: 1 })}
                  className="text-sm text-blue-600 flex items-center gap-1"
                >
                  <Plus size={16} />
                  Agregar item
                </button>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                >
                  Crear Entrega
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Deliveries;
