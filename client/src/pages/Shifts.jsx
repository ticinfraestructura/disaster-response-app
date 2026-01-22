import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, UserPlus, UserMinus } from 'lucide-react';
import { shiftsAPI, contractorsAPI } from '../lib/api';
import useAuthStore from '../store/useAuthStore';

const Shifts = () => {
  const { user } = useAuthStore();
  const [shifts, setShifts] = useState([]);
  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showContractorModal, setShowContractorModal] = useState(false);
  const [editingShift, setEditingShift] = useState(null);
  const [selectedShift, setSelectedShift] = useState(null);
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const canEdit = user?.role === 'admin' || user?.role === 'coordinator';

  const daysOfWeek = [
    { value: 0, label: 'Domingo' },
    { value: 1, label: 'Lunes' },
    { value: 2, label: 'Martes' },
    { value: 3, label: 'Miércoles' },
    { value: 4, label: 'Jueves' },
    { value: 5, label: 'Viernes' },
    { value: 6, label: 'Sábado' }
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [shiftsRes, contractorsRes] = await Promise.all([
        shiftsAPI.getAll(),
        contractorsAPI.getAll({ isActive: true })
      ]);
      setShifts(shiftsRes.data);
      setContractors(contractorsRes.data);
    } catch (error) {
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      // Convert daysOfWeek to array of numbers
      const daysArray = Object.keys(data.daysOfWeek || {})
        .filter(key => data.daysOfWeek[key])
        .map(Number);

      const shiftData = {
        ...data,
        daysOfWeek: daysArray
      };

      if (editingShift) {
        await shiftsAPI.update(editingShift._id, shiftData);
        toast.success('Turno actualizado');
      } else {
        await shiftsAPI.create(shiftData);
        toast.success('Turno creado');
      }
      setShowModal(false);
      setEditingShift(null);
      reset();
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al guardar turno');
    }
  };

  const handleEdit = (shift) => {
    setEditingShift(shift);
    const daysObj = {};
    shift.daysOfWeek?.forEach(day => {
      daysObj[day] = true;
    });
    reset({
      ...shift,
      daysOfWeek: daysObj
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este turno?')) return;
    
    try {
      await shiftsAPI.delete(id);
      toast.success('Turno eliminado');
      loadData();
    } catch (error) {
      toast.error('Error al eliminar turno');
    }
  };

  const handleManageContractors = (shift) => {
    setSelectedShift(shift);
    setShowContractorModal(true);
  };

  const addContractor = async (contractorId) => {
    try {
      await shiftsAPI.addContractor(selectedShift._id, contractorId);
      toast.success('Contratista agregado al turno');
      loadData();
      setShowContractorModal(false);
    } catch (error) {
      toast.error('Error al agregar contratista');
    }
  };

  const removeContractor = async (contractorId) => {
    try {
      await shiftsAPI.removeContractor(selectedShift._id, contractorId);
      toast.success('Contratista removido del turno');
      loadData();
    } catch (error) {
      toast.error('Error al remover contratista');
    }
  };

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
          <h1 className="text-3xl font-bold text-gray-900">Turnos</h1>
          <p className="text-gray-600 mt-1">Gestión de turnos de trabajo</p>
        </div>
        {canEdit && (
          <button
            onClick={() => {
              setEditingShift(null);
              reset({});
              setShowModal(true);
            }}
            className="btn btn-primary flex items-center"
          >
            <Plus className="w-5 h-5 mr-2" />
            Nuevo Turno
          </button>
        )}
      </div>

      {/* Shifts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {shifts.map((shift) => (
          <div key={shift._id} className="card hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">
                  {shift.name}
                </h3>
                <p className="text-sm text-gray-600">
                  {shift.startTime} - {shift.endTime}
                </p>
              </div>
              {shift.isActive ? (
                <span className="badge badge-success">Activo</span>
              ) : (
                <span className="badge badge-gray">Inactivo</span>
              )}
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Días de la semana:</p>
              <div className="flex flex-wrap gap-2">
                {shift.daysOfWeek?.map(day => (
                  <span key={day} className="badge badge-info">
                    {daysOfWeek.find(d => d.value === day)?.label}
                  </span>
                ))}
                {(!shift.daysOfWeek || shift.daysOfWeek.length === 0) && (
                  <span className="text-sm text-gray-500">Todos los días</span>
                )}
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                Contratistas asignados ({shift.contractors?.length || 0}):
              </p>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {shift.contractors?.map(contractor => (
                  <div key={contractor._id} className="flex items-center justify-between text-sm bg-gray-50 p-2 rounded">
                    <span>{contractor.name}</span>
                    {canEdit && (
                      <button
                        onClick={() => removeContractor(contractor._id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <UserMinus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                {(!shift.contractors || shift.contractors.length === 0) && (
                  <p className="text-sm text-gray-500">Sin contratistas asignados</p>
                )}
              </div>
            </div>

            {canEdit && (
              <div className="flex gap-2 pt-4 border-t border-gray-200">
                <button
                  onClick={() => handleManageContractors(shift)}
                  className="btn btn-success flex-1 flex items-center justify-center"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Agregar
                </button>
                <button
                  onClick={() => handleEdit(shift)}
                  className="btn btn-secondary flex items-center justify-center"
                >
                  <Edit className="w-4 h-4" />
                </button>
                {user?.role === 'admin' && (
                  <button
                    onClick={() => handleDelete(shift._id)}
                    className="btn btn-danger flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        ))}

        {shifts.length === 0 && (
          <div className="col-span-full card text-center py-12">
            <p className="text-gray-500">No hay turnos registrados</p>
          </div>
        )}
      </div>

      {/* Shift Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-lg w-full">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6">
                {editingShift ? 'Editar Turno' : 'Nuevo Turno'}
              </h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Nombre *</label>
                  <input
                    {...register('name', { required: 'Nombre requerido' })}
                    className="input"
                    placeholder="Ej: Turno Mañana"
                  />
                  {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Hora inicio *</label>
                    <input
                      type="time"
                      {...register('startTime', { required: true })}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Hora fin *</label>
                    <input
                      type="time"
                      {...register('endTime', { required: true })}
                      className="input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Días de la semana</label>
                  <div className="grid grid-cols-2 gap-2">
                    {daysOfWeek.map(day => (
                      <label key={day.value} className="flex items-center">
                        <input
                          type="checkbox"
                          {...register(`daysOfWeek.${day.value}`)}
                          className="w-4 h-4 text-primary-600 rounded mr-2"
                        />
                        <span className="text-sm">{day.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    {...register('isActive')}
                    defaultChecked
                    className="w-4 h-4 text-primary-600 rounded"
                  />
                  <label className="ml-2 text-sm">Turno activo</label>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingShift(null);
                      reset();
                    }}
                    className="btn btn-secondary"
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingShift ? 'Actualizar' : 'Crear Turno'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Contractor Selection Modal */}
      {showContractorModal && selectedShift && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-lg w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6">
                Agregar Contratista a {selectedShift.name}
              </h2>

              <div className="space-y-2">
                {contractors
                  .filter(c => !selectedShift.contractors?.some(sc => sc._id === c._id))
                  .map(contractor => (
                    <div
                      key={contractor._id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                    >
                      <div>
                        <p className="font-medium">{contractor.name}</p>
                        <p className="text-sm text-gray-600">{contractor.specialty}</p>
                      </div>
                      <button
                        onClick={() => addContractor(contractor._id)}
                        className="btn btn-primary btn-sm"
                      >
                        Agregar
                      </button>
                    </div>
                  ))}
                
                {contractors.filter(c => !selectedShift.contractors?.some(sc => sc._id === c._id)).length === 0 && (
                  <p className="text-center text-gray-500 py-8">
                    Todos los contratistas ya están asignados
                  </p>
                )}
              </div>

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => setShowContractorModal(false)}
                  className="btn btn-secondary"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shifts;
