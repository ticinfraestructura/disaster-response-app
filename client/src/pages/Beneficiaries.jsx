import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Users, Search, Plus, Edit, Trash2, Eye, AlertTriangle, MapPin, Phone, X } from 'lucide-react';
import { beneficiariesAPI } from '../lib/api';

const Beneficiaries = () => {
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedBeneficiary, setSelectedBeneficiary] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    loadBeneficiaries();
  }, []);

  const loadBeneficiaries = async () => {
    try {
      setLoading(true);
      const params = { busqueda: searchTerm };
      const response = await beneficiariesAPI.getAll(params);
      setBeneficiaries(response.data);
    } catch (error) {
      toast.error('Error al cargar beneficiarios');
    } finally {
      setLoading(false);
    }
  };

  const openModal = (beneficiary = null) => {
    setSelectedBeneficiary(beneficiary);
    if (beneficiary) {
      reset({
        ...beneficiary,
        direccion: beneficiary.direccion?.calle || '',
        barrio: beneficiary.direccion?.barrio || '',
        ciudad: beneficiary.direccion?.ciudad || 'Bogotá',
        departamento: beneficiary.direccion?.departamento || 'Cundinamarca'
      });
    } else {
      reset({
        vulnerabilidad: 'media',
        estado: 'activo',
        numeroFamiliares: 1,
        ciudad: 'Bogotá',
        departamento: 'Cundinamarca'
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedBeneficiary(null);
    reset();
  };

  const onSubmit = async (data) => {
    try {
      const beneficiaryData = {
        ...data,
        direccion: {
          calle: data.direccion,
          barrio: data.barrio,
          ciudad: data.ciudad,
          departamento: data.departamento
        }
      };

      if (selectedBeneficiary) {
        await beneficiariesAPI.update(selectedBeneficiary._id, beneficiaryData);
        toast.success('Beneficiario actualizado');
      } else {
        await beneficiariesAPI.create(beneficiaryData);
        toast.success('Beneficiario creado');
      }
      
      closeModal();
      loadBeneficiaries();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al guardar');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este beneficiario?')) return;
    
    try {
      await beneficiariesAPI.delete(id);
      toast.success('Beneficiario eliminado');
      loadBeneficiaries();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al eliminar');
    }
  };

  const vulnerabilityColors = {
    baja: 'bg-green-100 text-green-800',
    media: 'bg-yellow-100 text-yellow-800',
    alta: 'bg-orange-100 text-orange-800',
    critica: 'bg-red-100 text-red-800'
  };

  const statusColors = {
    activo: 'bg-green-100 text-green-800',
    inactivo: 'bg-gray-100 text-gray-800',
    reubicado: 'bg-blue-100 text-blue-800'
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Beneficiarios</h1>
          <p className="text-gray-600 mt-1">Gestión de familias atendidas</p>
        </div>
        <button 
          onClick={() => openModal()} 
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          Nuevo Beneficiario
        </button>
      </div>

      {/* Search */}
      <div className="card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar por nombre, cédula..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyUp={loadBeneficiaries}
            className="input pl-10"
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card bg-blue-50">
          <p className="text-sm text-gray-600">Total</p>
          <p className="text-2xl font-bold text-blue-600">{beneficiaries.length}</p>
        </div>
        <div className="card bg-orange-50">
          <p className="text-sm text-gray-600">Alta Vulnerabilidad</p>
          <p className="text-2xl font-bold text-orange-600">
            {beneficiaries.filter(b => b.vulnerabilidad === 'alta').length}
          </p>
        </div>
        <div className="card bg-red-50">
          <p className="text-sm text-gray-600">Críticos</p>
          <p className="text-2xl font-bold text-red-600">
            {beneficiaries.filter(b => b.vulnerabilidad === 'critica').length}
          </p>
        </div>
        <div className="card bg-green-50">
          <p className="text-sm text-gray-600">Total Familias</p>
          <p className="text-2xl font-bold text-green-600">
            {beneficiaries.reduce((sum, b) => sum + (b.numeroFamiliares || 0), 0)}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Identificación</th>
                <th>Nombre Completo</th>
                <th>Teléfono</th>
                <th>Dirección</th>
                <th>Familias</th>
                <th>Vulnerabilidad</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {beneficiaries.map((ben) => (
                <tr key={ben._id}>
                  <td className="font-mono text-sm">{ben.identificacion}</td>
                  <td className="font-medium">{ben.nombre} {ben.apellido}</td>
                  <td>
                    {ben.telefono && (
                      <div className="flex items-center gap-1">
                        <Phone size={14} />
                        {ben.telefono}
                      </div>
                    )}
                  </td>
                  <td className="text-sm">
                    <div className="flex items-center gap-1">
                      <MapPin size={14} />
                      {ben.direccion?.calle?.substring(0, 30)}...
                    </div>
                  </td>
                  <td className="text-center">{ben.numeroFamiliares || 1}</td>
                  <td>
                    <span className={`badge ${vulnerabilityColors[ben.vulnerabilidad]}`}>
                      {ben.vulnerabilidad}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${statusColors[ben.estado]}`}>
                      {ben.estado}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openModal(ben)}
                        className="btn-icon text-yellow-600 hover:bg-yellow-50"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(ben._id)}
                        className="btn-icon text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {beneficiaries.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Users size={48} className="mx-auto mb-4 opacity-50" />
              <p>No se encontraron beneficiarios</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal Form */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content max-w-4xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">
                {selectedBeneficiary ? 'Editar' : 'Nuevo'} Beneficiario
              </h2>
              <button onClick={closeModal} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Información Personal */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Información Personal</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="label">Identificación *</label>
                    <input
                      {...register('identificacion', { required: 'Campo requerido' })}
                      className="input"
                    />
                    {errors.identificacion && (
                      <span className="text-red-500 text-sm">{errors.identificacion.message}</span>
                    )}
                  </div>

                  <div>
                    <label className="label">Nombre *</label>
                    <input
                      {...register('nombre', { required: 'Campo requerido' })}
                      className="input"
                    />
                    {errors.nombre && (
                      <span className="text-red-500 text-sm">{errors.nombre.message}</span>
                    )}
                  </div>

                  <div>
                    <label className="label">Apellido *</label>
                    <input
                      {...register('apellido', { required: 'Campo requerido' })}
                      className="input"
                    />
                    {errors.apellido && (
                      <span className="text-red-500 text-sm">{errors.apellido.message}</span>
                    )}
                  </div>

                  <div>
                    <label className="label">Teléfono</label>
                    <input {...register('telefono')} className="input" />
                  </div>

                  <div>
                    <label className="label">Correo</label>
                    <input {...register('correo')} type="email" className="input" />
                  </div>

                  <div>
                    <label className="label">Número de Familiares *</label>
                    <input
                      {...register('numeroFamiliares', { required: true, min: 1 })}
                      type="number"
                      className="input"
                      defaultValue={1}
                    />
                  </div>
                </div>
              </div>

              {/* Dirección */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Dirección</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="label">Dirección Completa *</label>
                    <input
                      {...register('direccion', { required: 'Campo requerido' })}
                      className="input"
                    />
                    {errors.direccion && (
                      <span className="text-red-500 text-sm">{errors.direccion.message}</span>
                    )}
                  </div>

                  <div>
                    <label className="label">Barrio</label>
                    <input {...register('barrio')} className="input" />
                  </div>

                  <div>
                    <label className="label">Ciudad</label>
                    <input {...register('ciudad')} className="input" defaultValue="Bogotá" />
                  </div>
                </div>
              </div>

              {/* Clasificación */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Clasificación</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Vulnerabilidad *</label>
                    <select {...register('vulnerabilidad')} className="input">
                      <option value="baja">Baja</option>
                      <option value="media">Media</option>
                      <option value="alta">Alta</option>
                      <option value="critica">Crítica</option>
                    </select>
                  </div>

                  <div>
                    <label className="label">Estado *</label>
                    <select {...register('estado')} className="input">
                      <option value="activo">Activo</option>
                      <option value="inactivo">Inactivo</option>
                      <option value="reubicado">Reubicado</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3">
                <button type="button" onClick={closeModal} className="btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  {selectedBeneficiary ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Beneficiaries;