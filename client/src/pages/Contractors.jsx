import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, UserCheck, UserX } from 'lucide-react';
import { contractorsAPI } from '../lib/api';
import useAuthStore from '../store/useAuthStore';

const Contractors = () => {
  const { user } = useAuthStore();
  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingContractor, setEditingContractor] = useState(null);
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const canEdit = user?.role === 'admin' || user?.role === 'coordinator';

  useEffect(() => {
    loadContractors();
  }, []);

  const loadContractors = async () => {
    try {
      const response = await contractorsAPI.getAll();
      setContractors(response.data);
    } catch (error) {
      toast.error('Error al cargar contratistas');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      // Asegurar que los valores booleanos sean true/false, no undefined
      const contractorData = {
        ...data,
        isActive: data.isActive === true || data.isActive === 'true',
        isAvailable: data.isAvailable === true || data.isAvailable === 'true'
      };
      
      if (editingContractor) {
        await contractorsAPI.update(editingContractor._id, contractorData);
        toast.success('Contratista actualizado');
      } else {
        await contractorsAPI.create(contractorData);
        toast.success('Contratista creado');
      }
      setShowModal(false);
      setEditingContractor(null);
      reset();
      loadContractors();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al guardar contratista');
    }
  };

  const handleEdit = (contractor) => {
    setEditingContractor(contractor);
    reset(contractor);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este contratista?')) return;
    
    try {
      await contractorsAPI.delete(id);
      toast.success('Contratista eliminado');
      loadContractors();
    } catch (error) {
      toast.error('Error al eliminar contratista');
    }
  };

  const toggleAvailability = async (id) => {
    try {
      await contractorsAPI.toggleAvailability(id);
      toast.success('Disponibilidad actualizada');
      loadContractors();
    } catch (error) {
      toast.error('Error al actualizar disponibilidad');
    }
  };

  const specialties = [
    'electricista',
    'plomero',
    'carpintero',
    'albañil',
    'tecnico',
    'paramedico',
    'bombero',
    'otro'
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
          <h1 className="text-3xl font-bold text-gray-900">Contratistas</h1>
          <p className="text-gray-600 mt-1">Gestión de contratistas de emergencia</p>
        </div>
        {canEdit && (
          <button
            onClick={() => {
              setEditingContractor(null);
              reset({
                isActive: true,
                isAvailable: true
              });
              setShowModal(true);
            }}
            className="btn btn-primary flex items-center"
          >
            <Plus className="w-5 h-5 mr-2" />
            Nuevo Contratista
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-sm text-gray-600">Total Contratistas</p>
          <p className="text-3xl font-bold text-gray-900">{contractors.length}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Disponibles</p>
          <p className="text-3xl font-bold text-green-600">
            {contractors.filter(c => c.isAvailable && c.isActive).length}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">No Disponibles</p>
          <p className="text-3xl font-bold text-orange-600">
            {contractors.filter(c => !c.isAvailable && c.isActive).length}
          </p>
        </div>
      </div>

      {/* Contractors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {contractors.map((contractor) => (
          <div key={contractor._id} className="card hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">
                  {contractor.name}
                </h3>
                <p className="text-sm text-gray-600">{contractor.specialty}</p>
              </div>
              <div className="flex gap-2">
                {contractor.isAvailable ? (
                  <span className="badge badge-success">Disponible</span>
                ) : (
                  <span className="badge badge-gray">No disponible</span>
                )}
              </div>
            </div>

            <div className="space-y-2 text-sm mb-4">
              <div>
                <span className="text-gray-500">ID:</span>
                <p className="font-medium">{contractor.identification}</p>
              </div>
              <div>
                <span className="text-gray-500">Teléfono:</span>
                <p className="font-medium">{contractor.phone}</p>
              </div>
              <div>
                <span className="text-gray-500">Email:</span>
                <p className="font-medium text-xs">{contractor.email}</p>
              </div>
              <div>
                <span className="text-gray-500">Tareas completadas:</span>
                <p className="font-medium">{contractor.totalTasks || 0}</p>
              </div>
              {contractor.rating > 0 && (
                <div>
                  <span className="text-gray-500">Calificación:</span>
                  <p className="font-medium">⭐ {contractor.rating.toFixed(1)}</p>
                </div>
              )}
            </div>

            {canEdit && (
              <div className="flex gap-2 pt-4 border-t border-gray-200">
                <button
                  onClick={() => toggleAvailability(contractor._id)}
                  className={`btn flex-1 flex items-center justify-center ${
                    contractor.isAvailable ? 'btn-secondary' : 'btn-success'
                  }`}
                  title={contractor.isAvailable ? 'Marcar no disponible' : 'Marcar disponible'}
                >
                  {contractor.isAvailable ? (
                    <UserX className="w-4 h-4" />
                  ) : (
                    <UserCheck className="w-4 h-4" />
                  )}
                </button>
                <button
                  onClick={() => handleEdit(contractor)}
                  className="btn btn-secondary flex items-center justify-center"
                >
                  <Edit className="w-4 h-4" />
                </button>
                {user?.role === 'admin' && (
                  <button
                    onClick={() => handleDelete(contractor._id)}
                    className="btn btn-danger flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        ))}

        {contractors.length === 0 && (
          <div className="col-span-full card text-center py-12">
            <p className="text-gray-500">No hay contratistas registrados</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6">
                {editingContractor ? 'Editar Contratista' : 'Nuevo Contratista'}
              </h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Nombre *</label>
                    <input
                      {...register('name', { required: 'Nombre requerido' })}
                      className="input"
                      placeholder="Nombre completo"
                    />
                    {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Identificación *</label>
                    <input
                      {...register('identification', { required: 'Identificación requerida' })}
                      className="input"
                      placeholder="Cédula o ID"
                    />
                    {errors.identification && <p className="text-red-600 text-sm mt-1">{errors.identification.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Teléfono *</label>
                    <input
                      {...register('phone', { required: 'Teléfono requerido' })}
                      className="input"
                      placeholder="3001234567"
                    />
                    {errors.phone && <p className="text-red-600 text-sm mt-1">{errors.phone.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Email *</label>
                    <input
                      type="email"
                      {...register('email', { 
                        required: 'Email requerido',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Email inválido'
                        }
                      })}
                      className="input"
                      placeholder="correo@ejemplo.com"
                    />
                    {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Especialidad *</label>
                    <select {...register('specialty', { required: true })} className="input">
                      <option value="">Seleccionar...</option>
                      {specialties.map(s => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-2">Dirección</label>
                    <input
                      {...register('address')}
                      className="input"
                      placeholder="Dirección de residencia"
                    />
                  </div>

                  <div className="col-span-2">
                    <p className="text-sm font-medium mb-2">Contacto de Emergencia</p>
                    <div className="grid grid-cols-3 gap-3">
                      <input
                        {...register('emergencyContact.name')}
                        className="input"
                        placeholder="Nombre"
                      />
                      <input
                        {...register('emergencyContact.phone')}
                        className="input"
                        placeholder="Teléfono"
                      />
                      <input
                        {...register('emergencyContact.relationship')}
                        className="input"
                        placeholder="Parentesco"
                      />
                    </div>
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

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      {...register('isAvailable')}
                      defaultChecked={!editingContractor}
                      className="w-4 h-4 text-primary-600 rounded"
                    />
                    <label className="ml-2 text-sm">Disponible</label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      {...register('isActive')}
                      defaultChecked={!editingContractor}
                      className="w-4 h-4 text-primary-600 rounded"
                    />
                    <label className="ml-2 text-sm">Activo</label>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingContractor(null);
                      reset();
                    }}
                    className="btn btn-secondary"
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingContractor ? 'Actualizar' : 'Crear Contratista'}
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

export default Contractors;
