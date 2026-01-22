import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Plus, Edit, Trash2, Package, AlertTriangle, TrendingUp, 
  TrendingDown, Filter, X, Search, Calendar 
} from 'lucide-react';
import { inventoryAPI } from '../lib/api';
import { format } from 'date-fns';
import useAuthStore from '../store/useAuthStore';

const Inventory = () => {
  const { user } = useAuthStore();
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [adjustingItem, setAdjustingItem] = useState(null);
  const [filters, setFilters] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm();
  const esPerecedero = watch('esPerecedero', false);

  const canEdit = user?.role === 'admin' || user?.role === 'coordinator';

  const categorias = [
    { value: 'alimentos', label: 'Alimentos' },
    { value: 'aseo', label: 'Aseo' },
    { value: 'cocina', label: 'Cocina' },
    { value: 'otros', label: 'Otros' }
  ];

  const unidadesMedida = [
    { value: 'unidades', label: 'Unidades' },
    { value: 'kilogramos', label: 'Kilogramos' },
    { value: 'litros', label: 'Litros' },
    { value: 'metros', label: 'Metros' },
    { value: 'cajas', label: 'Cajas' },
    { value: 'paquetes', label: 'Paquetes' },
    { value: 'toneladas', label: 'Toneladas' }
  ];

  const estados = [
    { value: 'disponible', label: 'Disponible', color: 'green' },
    { value: 'bajo_stock', label: 'Bajo Stock', color: 'yellow' },
    { value: 'agotado', label: 'Agotado', color: 'red' }
  ];

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    try {
      const queryParams = {
        ...filters,
        busqueda: searchTerm
      };
      
      const [itemsRes, statsRes] = await Promise.all([
        inventoryAPI.getAll(queryParams),
        inventoryAPI.getStats()
      ]);
      
      setItems(itemsRes.data);
      setStats(statsRes.data);
    } catch (error) {
      toast.error('Error al cargar inventario');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      if (editingItem) {
        await inventoryAPI.update(editingItem._id, data);
        toast.success('Item actualizado');
      } else {
        await inventoryAPI.create(data);
        toast.success('Item creado');
      }
      setShowModal(false);
      setEditingItem(null);
      reset();
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al guardar item');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    reset({
      ...item,
      fechaVencimiento: item.fechaVencimiento 
        ? format(new Date(item.fechaVencimiento), 'yyyy-MM-dd')
        : ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este item del inventario?')) return;
    
    try {
      await inventoryAPI.delete(id);
      toast.success('Item eliminado');
      loadData();
    } catch (error) {
      toast.error('Error al eliminar item');
    }
  };

  const handleAdjustQuantity = async (data) => {
    try {
      await inventoryAPI.adjustQuantity(
        adjustingItem._id,
        parseInt(data.cantidad),
        data.tipo
      );
      toast.success('Cantidad ajustada exitosamente');
      setShowAdjustModal(false);
      setAdjustingItem(null);
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al ajustar cantidad');
    }
  };

  const openAdjustModal = (item) => {
    setAdjustingItem(item);
    setShowAdjustModal(true);
  };

  const handleSearch = () => {
    loadData();
  };

  const getEstadoBadge = (estado) => {
    const estadoConfig = estados.find(e => e.value === estado);
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold bg-${estadoConfig.color}-100 text-${estadoConfig.color}-800`}>
        {estadoConfig.label}
      </span>
    );
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Inventario</h1>
          <p className="text-gray-600 mt-1">Control de ayudas humanitarias</p>
        </div>
        {canEdit && (
          <button
            onClick={() => {
              setEditingItem(null);
              reset({
                nombre: '',
                unidadMedida: 'unidades',
                proveedor: '',
                cantidadDisponible: 0,
                esPerecedero: false,
                categoria: 'otros',
                nivelMinimo: 10,
                costoUnitario: 0
              });
              setShowModal(true);
            }}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            <Plus size={20} />
            Agregar Item
          </button>
        )}
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Items</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalItems}</p>
              </div>
              <Package className="text-blue-600" size={32} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Bajo Stock</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.bajoStock}</p>
              </div>
              <AlertTriangle className="text-yellow-600" size={32} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Agotados</p>
                <p className="text-2xl font-bold text-red-600">{stats.agotados}</p>
              </div>
              <TrendingDown className="text-red-600" size={32} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Valor Total</p>
                <p className="text-2xl font-bold text-green-600">
                  ${stats.valorTotal?.toLocaleString() || 0}
                </p>
              </div>
              <TrendingUp className="text-green-600" size={32} />
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Buscar
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Nombre, proveedor..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={handleSearch}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Search size={20} />
              </button>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Categoría
            </label>
            <select
              value={filters.categoria || ''}
              onChange={(e) => setFilters({...filters, categoria: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Todas</option>
              {categorias.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Estado
            </label>
            <select
              value={filters.estado || ''}
              onChange={(e) => setFilters({...filters, estado: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Todos</option>
              {estados.map(est => (
                <option key={est.value} value={est.value}>{est.label}</option>
              ))}
            </select>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={() => {
                setFilters({});
                setSearchTerm('');
                loadData();
              }}
              className="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 flex items-center justify-center gap-2"
            >
              <X size={20} />
              Limpiar
            </button>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Item
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoría
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cantidad
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Proveedor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Vencimiento
                </th>
                {canEdit && (
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {items.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {item.nombre}
                        </div>
                        {item.esPerecedero && (
                          <span className="text-xs text-orange-600 flex items-center gap-1">
                            <AlertTriangle size={12} />
                            Perecedero
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                      {categorias.find(c => c.value === item.categoria)?.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {item.cantidadDisponible} {item.unidadMedida}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.proveedor}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getEstadoBadge(item.estado)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.fechaVencimiento ? (
                      <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        {format(new Date(item.fechaVencimiento), 'dd/MM/yyyy')}
                      </span>
                    ) : (
                      <span className="text-gray-400">N/A</span>
                    )}
                  </td>
                  {canEdit && (
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openAdjustModal(item)}
                          className="text-green-600 hover:text-green-900"
                          title="Ajustar cantidad"
                        >
                          <TrendingUp size={18} />
                        </button>
                        <button
                          onClick={() => handleEdit(item)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Editar"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="text-red-600 hover:text-red-900"
                          title="Eliminar"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          
          {items.length === 0 && (
            <div className="text-center py-12">
              <Package className="mx-auto text-gray-400" size={48} />
              <p className="mt-2 text-gray-500">No hay items en el inventario</p>
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingItem ? 'Editar Item' : 'Nuevo Item'}
                </h2>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setEditingItem(null);
                    reset();
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nombre *
                    </label>
                    <input
                      {...register('nombre', { required: 'Campo requerido' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    {errors.nombre && (
                      <p className="text-red-500 text-xs mt-1">{errors.nombre.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Categoría *
                    </label>
                    <select
                      {...register('categoria', { required: 'Campo requerido' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {categorias.map(cat => (
                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cantidad Disponible *
                    </label>
                    <input
                      type="number"
                      {...register('cantidadDisponible', { 
                        required: 'Campo requerido',
                        min: { value: 0, message: 'Debe ser mayor o igual a 0' }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    {errors.cantidadDisponible && (
                      <p className="text-red-500 text-xs mt-1">{errors.cantidadDisponible.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Unidad de Medida *
                    </label>
                    <select
                      {...register('unidadMedida', { required: 'Campo requerido' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {unidadesMedida.map(um => (
                        <option key={um.value} value={um.value}>{um.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Proveedor *
                    </label>
                    <input
                      {...register('proveedor', { required: 'Campo requerido' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    {errors.proveedor && (
                      <p className="text-red-500 text-xs mt-1">{errors.proveedor.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nivel Mínimo
                    </label>
                    <input
                      type="number"
                      {...register('nivelMinimo', { 
                        min: { value: 0, message: 'Debe ser mayor o igual a 0' }
                      })}
                      defaultValue={10}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Costo Unitario
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      {...register('costoUnitario', { 
                        min: { value: 0, message: 'Debe ser mayor o igual a 0' }
                      })}
                      defaultValue={0}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ubicación
                    </label>
                    <input
                      {...register('ubicacion')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      {...register('esPerecedero')}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-900">
                      Es Perecedero
                    </label>
                  </div>

                  {esPerecedero && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Fecha de Vencimiento
                      </label>
                      <input
                        type="date"
                        {...register('fechaVencimiento')}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Descripción
                  </label>
                  <textarea
                    {...register('descripcion')}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingItem(null);
                      reset();
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    {editingItem ? 'Actualizar' : 'Crear'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Adjust Quantity Modal */}
      {showAdjustModal && adjustingItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-900">
                  Ajustar Cantidad
                </h2>
                <button
                  onClick={() => {
                    setShowAdjustModal(false);
                    setAdjustingItem(null);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Item</p>
                <p className="font-semibold text-gray-900">{adjustingItem.nombre}</p>
                <p className="text-sm text-gray-600 mt-2">Cantidad Actual</p>
                <p className="font-semibold text-gray-900">
                  {adjustingItem.cantidadDisponible} {adjustingItem.unidadMedida}
                </p>
              </div>

              <form onSubmit={handleSubmit(handleAdjustQuantity)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo de Ajuste *
                  </label>
                  <select
                    {...register('tipo', { required: 'Campo requerido' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="aumentar">Aumentar (+)</option>
                    <option value="reducir">Reducir (-)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cantidad *
                  </label>
                  <input
                    type="number"
                    {...register('cantidad', { 
                      required: 'Campo requerido',
                      min: { value: 1, message: 'Debe ser mayor a 0' }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {errors.cantidad && (
                    <p className="text-red-500 text-xs mt-1">{errors.cantidad.message}</p>
                  )}
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAdjustModal(false);
                      setAdjustingItem(null);
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Ajustar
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

export default Inventory;
