import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, Shield } from 'lucide-react';
import { usersAPI } from '../lib/api';
import useAuthStore from '../store/useAuthStore';

const Users = () => {
  const { user: currentUser } = useAuthStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await usersAPI.getAll();
      setUsers(response.data);
    } catch (error) {
      toast.error('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      if (editingUser) {
        await usersAPI.update(editingUser._id, data);
        toast.success('Usuario actualizado');
      } else {
        await usersAPI.create(data);
        toast.success('Usuario creado');
      }
      setShowModal(false);
      setEditingUser(null);
      reset();
      loadUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al guardar usuario');
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    reset({
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      isActive: user.isActive
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (id === currentUser?.id) {
      toast.error('No puedes eliminar tu propio usuario');
      return;
    }
    
    if (!window.confirm('¿Eliminar este usuario?')) return;
    
    try {
      await usersAPI.delete(id);
      toast.success('Usuario eliminado');
      loadUsers();
    } catch (error) {
      toast.error('Error al eliminar usuario');
    }
  };

  const roleColors = {
    admin: 'badge-danger',
    coordinator: 'badge-info',
    viewer: 'badge-gray'
  };

  const roleLabels = {
    admin: 'Administrador',
    coordinator: 'Coordinador',
    viewer: 'Visualizador'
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
          <h1 className="text-3xl font-bold text-gray-900">Usuarios</h1>
          <p className="text-gray-600 mt-1">Gestión de usuarios del sistema</p>
        </div>
        <button
          onClick={() => {
            setEditingUser(null);
            reset({ isActive: true, role: 'viewer' });
            setShowModal(true);
          }}
          className="btn btn-primary flex items-center"
        >
          <Plus className="w-5 h-5 mr-2" />
          Nuevo Usuario
        </button>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map((user) => (
          <div key={user._id} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold text-lg mr-3">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {user.name}
                  </h3>
                  <p className="text-sm text-gray-600">{user.email}</p>
                </div>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Rol:</span>
                <span className={`badge ${roleColors[user.role]}`}>
                  {roleLabels[user.role]}
                </span>
              </div>
              {user.phone && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Teléfono:</span>
                  <span className="text-sm font-medium">{user.phone}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Estado:</span>
                {user.isActive ? (
                  <span className="badge badge-success">Activo</span>
                ) : (
                  <span className="badge badge-gray">Inactivo</span>
                )}
              </div>
            </div>

            <div className="flex gap-2 pt-4 border-t border-gray-200">
              <button
                onClick={() => handleEdit(user)}
                className="btn btn-secondary flex-1 flex items-center justify-center"
              >
                <Edit className="w-4 h-4 mr-1" />
                Editar
              </button>
              {user._id !== currentUser?.id && (
                <button
                  onClick={() => handleDelete(user._id)}
                  className="btn btn-danger flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}

        {users.length === 0 && (
          <div className="col-span-full card text-center py-12">
            <p className="text-gray-500">No hay usuarios registrados</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-lg w-full">
            <div className="p-6">
              <div className="flex items-center mb-6">
                <Shield className="w-6 h-6 text-primary-600 mr-2" />
                <h2 className="text-2xl font-bold">
                  {editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
                </h2>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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

                {!editingUser && (
                  <div>
                    <label className="block text-sm font-medium mb-2">Contraseña *</label>
                    <input
                      type="password"
                      {...register('password', { 
                        required: !editingUser ? 'Contraseña requerida' : false,
                        minLength: {
                          value: 6,
                          message: 'Mínimo 6 caracteres'
                        }
                      })}
                      className="input"
                      placeholder="••••••••"
                    />
                    {errors.password && <p className="text-red-600 text-sm mt-1">{errors.password.message}</p>}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium mb-2">Teléfono</label>
                  <input
                    {...register('phone')}
                    className="input"
                    placeholder="3001234567"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Rol *</label>
                  <select {...register('role', { required: true })} className="input">
                    <option value="viewer">Visualizador</option>
                    <option value="coordinator">Coordinador</option>
                    <option value="admin">Administrador</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    <strong>Visualizador:</strong> Solo lectura | 
                    <strong> Coordinador:</strong> Gestión de tareas y contratistas | 
                    <strong> Admin:</strong> Control total
                  </p>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    {...register('isActive')}
                    className="w-4 h-4 text-primary-600 rounded"
                  />
                  <label className="ml-2 text-sm">Usuario activo</label>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingUser(null);
                      reset();
                    }}
                    className="btn btn-secondary"
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingUser ? 'Actualizar' : 'Crear Usuario'}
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

export default Users;
