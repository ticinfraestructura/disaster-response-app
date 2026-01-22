import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  Download, 
  FileText, 
  FileSpreadsheet, 
  Filter,
  Users,
  ClipboardList,
  Bell,
  Calendar,
  UserCog,
  ChevronDown,
  ChevronUp,
  Eye,
  X,
  Package,
  Truck,
  Building2,
  UserCheck
} from 'lucide-react';
import { reportsAPI } from '../lib/api';

const ReportsAdvanced = () => {
  const [activeReport, setActiveReport] = useState('tasks');
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(true);
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(null);
  const { register, handleSubmit, reset } = useForm();

  const reportTypes = [
    { id: 'tasks', name: 'Tareas', icon: ClipboardList, color: 'blue' },
    { id: 'contractors', name: 'Contratistas', icon: Users, color: 'green' },
    { id: 'shifts', name: 'Turnos', icon: Calendar, color: 'purple' },
    { id: 'inventory', name: 'Inventario', icon: Package, color: 'emerald' },
    { id: 'deliveries', name: 'Entregas', icon: Truck, color: 'indigo' },
    { id: 'suppliers', name: 'Proveedores', icon: Building2, color: 'violet' },
    { id: 'beneficiaries', name: 'Beneficiarios', icon: UserCheck, color: 'teal' },
    { id: 'notifications', name: 'Notificaciones', icon: Bell, color: 'yellow' },
    { id: 'users', name: 'Usuarios', icon: UserCog, color: 'red' }
  ];

  const generateReport = async (data) => {
    setLoading(true);
    try {
      let response;
      switch (activeReport) {
        case 'tasks':
          response = await reportsAPI.getTasksByDate(data);
          break;
        case 'contractors':
          response = await reportsAPI.getContractorsReport(data);
          break;
        case 'shifts':
          response = await reportsAPI.getShiftsReport(data);
          break;
        case 'inventory':
          response = await reportsAPI.getInventoryReport(data);
          break;
        case 'deliveries':
          response = await reportsAPI.getDeliveriesReport(data);
          break;
        case 'suppliers':
          response = await reportsAPI.getSuppliersReport(data);
          break;
        case 'beneficiaries':
          response = await reportsAPI.getBeneficiariesReport(data);
          break;
        case 'notifications':
          response = await reportsAPI.getNotificationsReport(data);
          break;
        case 'users':
          response = await reportsAPI.getUsersReport(data);
          break;
        default:
          break;
      }
      setReportData(response.data);
      toast.success(`Reporte generado: ${response.data.length} registros`);
    } catch (error) {
      toast.error('Error al generar reporte');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const downloadFile = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const exportReport = async (format, data) => {
    try {
      toast.loading(`Exportando a ${format.toUpperCase()}...`);
      let response;
      const timestamp = Date.now();

      switch (activeReport) {
        case 'tasks':
          if (format === 'csv') response = await reportsAPI.exportTasksCSV(data);
          else if (format === 'excel') response = await reportsAPI.exportTasksExcel(data);
          else response = await reportsAPI.exportTasksPDF(data);
          downloadFile(response.data, `tareas_${timestamp}.${format === 'excel' ? 'xlsx' : format}`);
          break;
        case 'contractors':
          if (format === 'csv') response = await reportsAPI.exportContractorsCSV(data);
          else response = await reportsAPI.exportContractorsPDF(data);
          downloadFile(response.data, `contratistas_${timestamp}.${format === 'excel' ? 'xlsx' : format}`);
          break;
        case 'shifts':
          if (format === 'csv') response = await reportsAPI.exportShiftsCSV(data);
          else response = await reportsAPI.exportShiftsPDF(data);
          downloadFile(response.data, `turnos_${timestamp}.${format}`);
          break;
        case 'inventory':
          if (format === 'csv') response = await reportsAPI.exportInventoryCSV(data);
          else if (format === 'excel') response = await reportsAPI.exportInventoryExcel(data);
          downloadFile(response.data, `inventario_${timestamp}.${format === 'excel' ? 'xlsx' : format}`);
          break;
        case 'deliveries':
          if (format === 'csv') response = await reportsAPI.exportDeliveriesCSV(data);
          else if (format === 'excel') response = await reportsAPI.exportDeliveriesExcel(data);
          downloadFile(response.data, `entregas_${timestamp}.${format === 'excel' ? 'xlsx' : format}`);
          break;
        case 'suppliers':
          if (format === 'csv') response = await reportsAPI.exportSuppliersCSV(data);
          else if (format === 'excel') response = await reportsAPI.exportSuppliersExcel(data);
          downloadFile(response.data, `proveedores_${timestamp}.${format === 'excel' ? 'xlsx' : format}`);
          break;
        case 'beneficiaries':
          if (format === 'csv') response = await reportsAPI.exportBeneficiariesCSV(data);
          else if (format === 'excel') response = await reportsAPI.exportBeneficiariesExcel(data);
          downloadFile(response.data, `beneficiarios_${timestamp}.${format === 'excel' ? 'xlsx' : format}`);
          break;
        case 'notifications':
          if (format === 'csv') response = await reportsAPI.exportNotificationsCSV(data);
          else response = await reportsAPI.exportNotificationsPDF(data);
          downloadFile(response.data, `notificaciones_${timestamp}.${format}`);
          break;
        case 'users':
          if (format === 'csv') response = await reportsAPI.exportUsersCSV(data);
          else response = await reportsAPI.exportUsersPDF(data);
          downloadFile(response.data, `usuarios_${timestamp}.${format}`);
          break;
        default:
          break;
      }
      toast.dismiss();
      toast.success(`Reporte exportado a ${format.toUpperCase()}`);
    } catch (error) {
      toast.dismiss();
      toast.error('Error al exportar reporte');
      console.error(error);
    }
  };

  const viewPDF = async (data) => {
    try {
      toast.loading('Generando vista previa...');
      let response;

      switch (activeReport) {
        case 'tasks':
          response = await reportsAPI.viewTasksPDF(data);
          break;
        case 'contractors':
          response = await reportsAPI.viewContractorsPDF(data);
          break;
        case 'notifications':
          response = await reportsAPI.viewNotificationsPDF(data);
          break;
        case 'shifts':
          response = await reportsAPI.viewShiftsPDF(data);
          break;
        case 'users':
          response = await reportsAPI.viewUsersPDF(data);
          break;
        default:
          toast.dismiss();
          toast.error('Vista PDF no disponible para este tipo de reporte');
          return;
      }

      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      setPdfUrl(url);
      setShowPdfViewer(true);
      toast.dismiss();
      toast.success('Vista previa generada');
    } catch (error) {
      toast.dismiss();
      toast.error('Error al generar vista previa');
      console.error(error);
    }
  };

  const closePdfViewer = () => {
    if (pdfUrl) {
      window.URL.revokeObjectURL(pdfUrl);
      setPdfUrl(null);
    }
    setShowPdfViewer(false);
  };

  const clearFilters = () => {
    reset();
    setReportData([]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reportes Avanzados</h1>
        <p className="text-gray-600 mt-1">
          Genera reportes personalizados con filtros avanzados y exporta en múltiples formatos
        </p>
      </div>

      {/* Report Type Selection */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {reportTypes.map((type) => {
          const Icon = type.icon;
          const isActive = activeReport === type.id;
          return (
            <button
              key={type.id}
              onClick={() => {
                setActiveReport(type.id);
                setReportData([]);
                reset();
              }}
              className={`p-4 rounded-lg border-2 transition-all ${
                isActive
                  ? `border-${type.color}-500 bg-${type.color}-50`
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <Icon className={`w-8 h-8 mx-auto mb-2 ${
                isActive ? `text-${type.color}-600` : 'text-gray-400'
              }`} />
              <p className={`text-sm font-medium ${
                isActive ? `text-${type.color}-900` : 'text-gray-700'
              }`}>
                {type.name}
              </p>
            </button>
          );
        })}
      </div>

      {/* Filters Card */}
      <div className="card">
        <div 
          className="flex items-center justify-between cursor-pointer"
          onClick={() => setShowFilters(!showFilters)}
        >
          <div className="flex items-center">
            <Filter className="w-5 h-5 text-primary-600 mr-2" />
            <h2 className="text-xl font-bold text-gray-900">Filtros</h2>
          </div>
          {showFilters ? <ChevronUp /> : <ChevronDown />}
        </div>

        {showFilters && (
          <form onSubmit={handleSubmit(generateReport)} className="mt-4">
            {/* Filtros para Tareas */}
            {activeReport === 'tasks' && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Fecha Inicio</label>
                  <input type="date" {...register('startDate')} className="input" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Fecha Fin</label>
                  <input type="date" {...register('endDate')} className="input" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Estado</label>
                  <select {...register('status')} className="input">
                    <option value="">Todos</option>
                    <option value="pendiente">Pendiente</option>
                    <option value="asignada">Asignada</option>
                    <option value="en_progreso">En Progreso</option>
                    <option value="completada">Completada</option>
                    <option value="cancelada">Cancelada</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Prioridad</label>
                  <select {...register('priority')} className="input">
                    <option value="">Todas</option>
                    <option value="baja">Baja</option>
                    <option value="media">Media</option>
                    <option value="alta">Alta</option>
                    <option value="critica">Crítica</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Tipo</label>
                  <select {...register('type')} className="input">
                    <option value="">Todos</option>
                    <option value="Incendio">Incendio</option>
                    <option value="Inundación">Inundación</option>
                    <option value="Terremoto">Terremoto</option>
                    <option value="Deslizamiento">Deslizamiento</option>
                    <option value="Accidente">Accidente</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
              </div>
            )}

            {/* Filtros para Contratistas */}
            {activeReport === 'contractors' && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Especialidad</label>
                  <select {...register('specialty')} className="input">
                    <option value="">Todas</option>
                    <option value="Electricista">Electricista</option>
                    <option value="Plomero">Plomero</option>
                    <option value="Albañil">Albañil</option>
                    <option value="Carpintero">Carpintero</option>
                    <option value="Técnico">Técnico</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Disponibilidad</label>
                  <select {...register('isAvailable')} className="input">
                    <option value="">Todos</option>
                    <option value="true">Disponibles</option>
                    <option value="false">No Disponibles</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Estado</label>
                  <select {...register('isActive')} className="input">
                    <option value="">Todos</option>
                    <option value="true">Activos</option>
                    <option value="false">Inactivos</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Calificación Mínima</label>
                  <select {...register('minRating')} className="input">
                    <option value="">Todas</option>
                    <option value="1">1+ ⭐</option>
                    <option value="2">2+ ⭐</option>
                    <option value="3">3+ ⭐</option>
                    <option value="4">4+ ⭐</option>
                    <option value="5">5 ⭐</option>
                  </select>
                </div>
                <div className="md:col-span-4">
                  <label className="block text-sm font-medium mb-2">Buscar</label>
                  <input 
                    type="text" 
                    {...register('search')} 
                    placeholder="Nombre, documento o teléfono..."
                    className="input" 
                  />
                </div>
              </div>
            )}

            {/* Filtros para Turnos */}
            {activeReport === 'shifts' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Día de Semana</label>
                  <select {...register('dayOfWeek')} className="input">
                    <option value="">Todos</option>
                    <option value="0">Domingo</option>
                    <option value="1">Lunes</option>
                    <option value="2">Martes</option>
                    <option value="3">Miércoles</option>
                    <option value="4">Jueves</option>
                    <option value="5">Viernes</option>
                    <option value="6">Sábado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Estado</label>
                  <select {...register('isActive')} className="input">
                    <option value="">Todos</option>
                    <option value="true">Activos</option>
                    <option value="false">Inactivos</option>
                  </select>
                </div>
              </div>
            )}

            {/* Filtros para Notificaciones */}
            {activeReport === 'notifications' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Fecha Inicio</label>
                  <input type="date" {...register('startDate')} className="input" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Fecha Fin</label>
                  <input type="date" {...register('endDate')} className="input" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Estado</label>
                  <select {...register('status')} className="input">
                    <option value="">Todos</option>
                    <option value="pendiente">Pendiente</option>
                    <option value="enviado">Enviado</option>
                    <option value="entregado">Entregado</option>
                    <option value="leido">Leído</option>
                    <option value="fallido">Fallido</option>
                  </select>
                </div>
              </div>
            )}

            {/* Filtros para Usuarios */}
            {activeReport === 'users' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Rol</label>
                  <select {...register('role')} className="input">
                    <option value="">Todos</option>
                    <option value="admin">Administrador</option>
                    <option value="coordinator">Coordinador</option>
                    <option value="viewer">Visualizador</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Estado</label>
                  <select {...register('isActive')} className="input">
                    <option value="">Todos</option>
                    <option value="true">Activos</option>
                    <option value="false">Inactivos</option>
                  </select>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-4 border-t">
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary flex items-center"
              >
                <Filter className="w-4 h-4 mr-2" />
                {loading ? 'Generando...' : 'Generar Reporte'}
              </button>

              <button
                type="button"
                onClick={handleSubmit((data) => exportReport('csv', data))}
                className="btn btn-success flex items-center"
              >
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Exportar CSV
              </button>

              {/* Botones de PDF disponibles para todos los reportes */}
              <button
                type="button"
                onClick={handleSubmit(viewPDF)}
                className="btn bg-purple-600 hover:bg-purple-700 text-white flex items-center"
              >
                <Eye className="w-4 h-4 mr-2" />
                Ver PDF
              </button>
              
              <button
                type="button"
                onClick={handleSubmit((data) => exportReport('pdf', data))}
                className="btn btn-secondary flex items-center"
              >
                <FileText className="w-4 h-4 mr-2" />
                Descargar PDF
              </button>

              {activeReport === 'tasks' && (
                <button
                  type="button"
                  onClick={handleSubmit((data) => exportReport('excel', data))}
                  className="btn bg-green-600 hover:bg-green-700 text-white flex items-center"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Exportar Excel
                </button>
              )}

              <button
                type="button"
                onClick={clearFilters}
                className="btn btn-outline"
              >
                Limpiar Filtros
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Results */}
      {reportData.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              Resultados ({reportData.length} registros)
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                {activeReport === 'tasks' && (
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Título</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prioridad</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Asignado</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                  </tr>
                )}
                {activeReport === 'contractors' && (
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Especialidad</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teléfono</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Total Tareas</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Completadas</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                  </tr>
                )}
                {activeReport === 'shifts' && (
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Horario</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Días</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Contratistas</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                  </tr>
                )}
                {activeReport === 'notifications' && (
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tarea</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contratista</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teléfono</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                  </tr>
                )}
                {activeReport === 'users' && (
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rol</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teléfono</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                  </tr>
                )}
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {reportData.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    {activeReport === 'tasks' && (
                      <>
                        <td className="px-4 py-3 text-sm">{item.title}</td>
                        <td className="px-4 py-3 text-sm">{item.type}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`badge badge-${
                            item.priority === 'critica' ? 'danger' :
                            item.priority === 'alta' ? 'warning' :
                            item.priority === 'media' ? 'info' : 'success'
                          }`}>
                            {item.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`badge badge-${
                            item.status === 'completada' ? 'success' :
                            item.status === 'en_progreso' ? 'info' :
                            item.status === 'cancelada' ? 'gray' : 'warning'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">{item.assignedTo?.name || 'Sin asignar'}</td>
                        <td className="px-4 py-3 text-sm">
                          {new Date(item.scheduledDate).toLocaleDateString('es-CO')}
                        </td>
                      </>
                    )}
                    {activeReport === 'contractors' && (
                      <>
                        <td className="px-4 py-3 text-sm font-medium">{item.name}</td>
                        <td className="px-4 py-3 text-sm">{item.specialty}</td>
                        <td className="px-4 py-3 text-sm">{item.phone}</td>
                        <td className="px-4 py-3 text-sm text-center">{item.totalTasks || 0}</td>
                        <td className="px-4 py-3 text-sm text-center">
                          <span className="badge badge-success">{item.completedTasks || 0}</span>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`badge badge-${item.isActive ? 'success' : 'gray'}`}>
                            {item.isActive ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                      </>
                    )}
                    {activeReport === 'shifts' && (
                      <>
                        <td className="px-4 py-3 text-sm font-medium">{item.name}</td>
                        <td className="px-4 py-3 text-sm">{item.startTime} - {item.endTime}</td>
                        <td className="px-4 py-3 text-sm">
                          {item.daysOfWeek.map(d => ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][d]).join(', ')}
                        </td>
                        <td className="px-4 py-3 text-sm text-center">{item.contractors?.length || 0}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`badge badge-${item.isActive ? 'success' : 'gray'}`}>
                            {item.isActive ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                      </>
                    )}
                    {activeReport === 'notifications' && (
                      <>
                        <td className="px-4 py-3 text-sm">{item.task?.title || 'N/A'}</td>
                        <td className="px-4 py-3 text-sm">{item.contractor?.name || 'N/A'}</td>
                        <td className="px-4 py-3 text-sm">{item.phone}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`badge badge-${
                            item.status === 'enviado' ? 'success' :
                            item.status === 'fallido' ? 'danger' :
                            item.status === 'leido' ? 'info' : 'warning'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {new Date(item.createdAt).toLocaleDateString('es-CO')}
                        </td>
                      </>
                    )}
                    {activeReport === 'users' && (
                      <>
                        <td className="px-4 py-3 text-sm font-medium">{item.name}</td>
                        <td className="px-4 py-3 text-sm">{item.email}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`badge badge-${
                            item.role === 'admin' ? 'danger' :
                            item.role === 'coordinator' ? 'warning' : 'info'
                          }`}>
                            {item.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">{item.phone || '-'}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`badge badge-${item.isActive ? 'success' : 'gray'}`}>
                            {item.isActive ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {reportData.length === 0 && !loading && (
        <div className="card text-center py-12">
          <div className="text-gray-400 mb-4">
            <FileText className="w-16 h-16 mx-auto" />
          </div>
          <p className="text-gray-600">
            Selecciona los filtros y haz clic en "Generar Reporte" para ver los resultados
          </p>
        </div>
      )}

      {/* PDF Viewer Modal */}
      {showPdfViewer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-6xl h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-xl font-bold text-gray-900 flex items-center">
                <Eye className="w-6 h-6 mr-2 text-purple-600" />
                Vista Previa del Reporte
              </h2>
              <button
                onClick={closePdfViewer}
                className="btn btn-outline flex items-center"
              >
                <X className="w-4 h-4 mr-2" />
                Cerrar
              </button>
            </div>
            
            {/* PDF Viewer */}
            <div className="flex-1 overflow-hidden">
              {pdfUrl && (
                <iframe
                  src={pdfUrl}
                  className="w-full h-full border-0"
                  title="Vista previa PDF"
                />
              )}
            </div>
            
            {/* Footer */}
            <div className="p-4 border-t bg-gray-50 flex justify-between items-center">
              <p className="text-sm text-gray-600">
                💡 Puedes usar los controles del navegador para imprimir, hacer zoom o guardar el PDF
              </p>
              <button
                onClick={closePdfViewer}
                className="btn btn-primary"
              >
                Cerrar Vista Previa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsAdvanced;
