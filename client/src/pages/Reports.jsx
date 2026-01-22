import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Download, FileText, BarChart3, Calendar } from 'lucide-react';
import { reportsAPI } from '../lib/api';
import { format } from 'date-fns';

const Reports = () => {
  const [performance, setPerformance] = useState([]);
  const [customReport, setCustomReport] = useState([]);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit } = useForm();

  useEffect(() => {
    loadPerformance();
  }, []);

  const loadPerformance = async () => {
    try {
      const response = await reportsAPI.getContractorPerformance();
      setPerformance(response.data);
    } catch (error) {
      toast.error('Error al cargar reporte de desempeño');
    }
  };

  const onCustomReport = async (data) => {
    setLoading(true);
    try {
      const response = await reportsAPI.getTasksByDate(data);
      setCustomReport(response.data);
      toast.success('Reporte generado');
    } catch (error) {
      toast.error('Error al generar reporte');
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = async (data) => {
    try {
      const response = await reportsAPI.exportTasksExcel(data);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `tareas_${Date.now()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Reporte Excel descargado');
    } catch (error) {
      toast.error('Error al exportar Excel');
    }
  };

  const exportPDF = async (data) => {
    try {
      const response = await reportsAPI.exportTasksPDF(data);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `tareas_${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Reporte PDF descargado');
    } catch (error) {
      toast.error('Error al exportar PDF');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reportes</h1>
        <p className="text-gray-600 mt-1">Reportes y análisis del sistema</p>
      </div>

      {/* Custom Report Generator */}
      <div className="card">
        <div className="flex items-center mb-4">
          <Calendar className="w-6 h-6 text-primary-600 mr-2" />
          <h2 className="text-xl font-bold text-gray-900">
            Generar Reporte Personalizado
          </h2>
        </div>

        <form onSubmit={handleSubmit(onCustomReport)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Fecha inicio</label>
              <input
                type="date"
                {...register('startDate')}
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Fecha fin</label>
              <input
                type="date"
                {...register('endDate')}
                className="input"
              />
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
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary flex items-center"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              {loading ? 'Generando...' : 'Generar Reporte'}
            </button>
            <button
              type="button"
              onClick={handleSubmit(exportExcel)}
              className="btn btn-success flex items-center"
            >
              <Download className="w-4 h-4 mr-2" />
              Exportar Excel
            </button>
            <button
              type="button"
              onClick={handleSubmit(exportPDF)}
              className="btn btn-secondary flex items-center"
            >
              <FileText className="w-4 h-4 mr-2" />
              Exportar PDF
            </button>
          </div>
        </form>

        {/* Custom Report Results */}
        {customReport.length > 0 && (
          <div className="mt-6">
            <h3 className="font-semibold mb-3">
              Resultados ({customReport.length} tareas)
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Título
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Tipo
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Prioridad
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Estado
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Asignado a
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Fecha
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {customReport.map((task) => (
                    <tr key={task._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">{task.title}</td>
                      <td className="px-4 py-3 text-sm">{task.type}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`badge badge-${
                          task.priority === 'critica' ? 'danger' :
                          task.priority === 'alta' ? 'warning' :
                          task.priority === 'media' ? 'info' : 'success'
                        }`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`badge badge-${
                          task.status === 'completada' ? 'success' :
                          task.status === 'en_progreso' ? 'info' :
                          task.status === 'cancelada' ? 'gray' : 'warning'
                        }`}>
                          {task.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {task.assignedTo?.name || 'Sin asignar'}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {format(new Date(task.scheduledDate), 'dd/MM/yyyy')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Contractor Performance */}
      <div className="card">
        <div className="flex items-center mb-4">
          <BarChart3 className="w-6 h-6 text-primary-600 mr-2" />
          <h2 className="text-xl font-bold text-gray-900">
            Desempeño de Contratistas
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Contratista
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Especialidad
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Total Tareas
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Completadas
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  En Progreso
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Tasa Completado
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Duración Promedio
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Calificación
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {performance.map((item) => (
                <tr key={item.contractor.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium">
                    {item.contractor.name}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {item.contractor.specialty}
                  </td>
                  <td className="px-4 py-3 text-sm text-center">
                    {item.totalTasks}
                  </td>
                  <td className="px-4 py-3 text-sm text-center">
                    <span className="badge badge-success">
                      {item.completedTasks}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-center">
                    <span className="badge badge-info">
                      {item.inProgressTasks}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-center">
                    <div className="flex items-center justify-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div
                          className="bg-green-600 h-2 rounded-full"
                          style={{ width: `${item.completionRate}%` }}
                        ></div>
                      </div>
                      <span className="text-xs font-medium">
                        {item.completionRate}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-center">
                    {item.avgDuration} min
                  </td>
                  <td className="px-4 py-3 text-sm text-center">
                    {item.rating > 0 ? (
                      <span>⭐ {item.rating.toFixed(1)}</span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {performance.length === 0 && (
            <p className="text-center text-gray-500 py-8">
              No hay datos de desempeño disponibles
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
