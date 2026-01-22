import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ClipboardList, 
  Users, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  TrendingUp,
  Package,
  Truck,
  Building2,
  TrendingDown,
  DollarSign,
  BarChart3,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';
import { reportsAPI } from '../lib/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';
import HeatmapChart from '../components/HeatmapChart';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [trends, setTrends] = useState([]);
  const [distribution, setDistribution] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [topContractors, setTopContractors] = useState([]);
  const [heatmapData, setHeatmapData] = useState([]);
  const [period, setPeriod] = useState('30days');
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    loadDashboard();
    loadAnalytics();
  }, [period]);

  // Auto-refresh cada 30 segundos
  useEffect(() => {
    if (!autoRefresh) return;
    
    const interval = setInterval(() => {
      loadDashboard();
      loadAnalytics();
    }, 30000); // 30 segundos

    return () => clearInterval(interval);
  }, [autoRefresh, period]);

  const loadDashboard = async () => {
    try {
      const response = await reportsAPI.getDashboard();
      setStats(response.data);
    } catch (error) {
      toast.error('Error al cargar dashboard');
    } finally {
      setLoading(false);
    }
  };

  const loadAnalytics = async () => {
    try {
      const [trendsRes, distRes, compRes, topRes, heatmapRes] = await Promise.all([
        reportsAPI.getTrends(period),
        reportsAPI.getDistribution(),
        reportsAPI.getComparison(),
        reportsAPI.getTopContractors(5),
        reportsAPI.getHeatmap(30)
      ]);

      setTrends(trendsRes.data);
      setDistribution(distRes.data);
      setComparison(compRes.data);
      setTopContractors(topRes.data);
      setHeatmapData(heatmapRes.data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const statCards = [
    {
      name: 'Tareas Totales',
      value: stats?.tasks?.total || 0,
      icon: ClipboardList,
      color: 'bg-blue-500',
      link: '/tasks'
    },
    {
      name: 'Tareas Pendientes',
      value: stats?.tasks?.pending || 0,
      icon: AlertTriangle,
      color: 'bg-yellow-500',
      link: '/tasks?status=pendiente'
    },
    {
      name: 'Tareas Completadas',
      value: stats?.tasks?.completed || 0,
      icon: CheckCircle,
      color: 'bg-green-500',
      link: '/tasks?status=completada'
    },
    {
      name: 'Contratistas Activos',
      value: stats?.contractors?.total || 0,
      icon: Users,
      color: 'bg-purple-500',
      link: '/contractors'
    },
    {
      name: 'Items Inventario',
      value: stats?.inventory?.total || 0,
      icon: Package,
      color: 'bg-emerald-500',
      link: '/inventory'
    },
    {
      name: 'Bajo Stock',
      value: stats?.inventory?.lowStock || 0,
      icon: TrendingDown,
      color: 'bg-orange-500',
      link: '/inventory?estado=bajo_stock'
    },
    {
      name: 'Entregas Totales',
      value: stats?.deliveries?.total || 0,
      icon: Truck,
      color: 'bg-indigo-500',
      link: '/deliveries'
    },
    {
      name: 'Entregas Pendientes',
      value: stats?.deliveries?.pending || 0,
      icon: Clock,
      color: 'bg-yellow-600',
      link: '/deliveries?estado=pendiente'
    },
    {
      name: 'Proveedores Activos',
      value: stats?.suppliers?.active || 0,
      icon: Building2,
      color: 'bg-violet-500',
      link: '/suppliers'
    },
  ];

  const priorityColors = {
    baja: 'bg-green-100 text-green-800',
    media: 'bg-yellow-100 text-yellow-800',
    alta: 'bg-orange-100 text-orange-800',
    critica: 'bg-red-100 text-red-800',
  };

  const statusColors = {
    pendiente: 'bg-yellow-100 text-yellow-800',
    asignada: 'bg-blue-100 text-blue-800',
    en_progreso: 'bg-orange-100 text-orange-800',
    completada: 'bg-green-100 text-green-800',
    cancelada: 'bg-gray-100 text-gray-800',
  };

  // Colores para gráficos
  const COLORS = {
    baja: '#10b981',
    media: '#f59e0b',
    alta: '#f97316',
    critica: '#ef4444',
    completada: '#10b981',
    pendiente: '#f59e0b',
    en_progreso: '#3b82f6',
    cancelada: '#6b7280'
  };

  const CHART_COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];

  const getTrendIcon = (change) => {
    if (change > 0) return <ArrowUp className="w-4 h-4 text-green-600" />;
    if (change < 0) return <ArrowDown className="w-4 h-4 text-red-600" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  const getTrendColor = (change) => {
    if (change > 0) return 'text-green-600';
    if (change < 0) return 'text-red-600';
    return 'text-gray-400';
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header with controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard Analytics</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            Análisis en tiempo real del sistema
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          {/* Period Selector */}
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="input w-full sm:w-auto text-sm"
          >
            <option value="7days">7 días</option>
            <option value="30days">30 días</option>
            <option value="3months">3 meses</option>
            <option value="6months">6 meses</option>
            <option value="12months">1 año</option>
          </select>
          
          {/* Auto-refresh toggle */}
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg transition text-sm ${
              autoRefresh 
                ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${autoRefresh ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{autoRefresh ? 'Auto ON' : 'Auto OFF'}</span>
            <span className="sm:hidden">Auto</span>
          </button>
          
          {/* Manual refresh */}
          <button
            onClick={() => { loadDashboard(); loadAnalytics(); }}
            className="btn btn-primary flex items-center gap-2 text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">Actualizar</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.name}
              to={stat.link}
              className="card hover:shadow-md transition-shadow"
            >
              <div className="flex items-center">
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">
                    {stat.name}
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* KPIs Mejorados con Comparativas */}
      {comparison && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="card bg-gradient-to-br from-blue-50 to-blue-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Total Tareas</span>
              {getTrendIcon(comparison.changes.total)}
            </div>
            <p className="text-3xl font-bold text-gray-900">{comparison.current.total}</p>
            <p className={`text-sm mt-2 flex items-center gap-1 ${getTrendColor(comparison.changes.total)}`}>
              {comparison.changes.total > 0 ? '+' : ''}{comparison.changes.total}% vs mes anterior
            </p>
          </div>

          <div className="card bg-gradient-to-br from-green-50 to-green-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Completadas</span>
              {getTrendIcon(comparison.changes.completadas)}
            </div>
            <p className="text-3xl font-bold text-gray-900">{comparison.current.completadas}</p>
            <p className={`text-sm mt-2 flex items-center gap-1 ${getTrendColor(comparison.changes.completadas)}`}>
              {comparison.changes.completadas > 0 ? '+' : ''}{comparison.changes.completadas}% vs mes anterior
            </p>
          </div>

          <div className="card bg-gradient-to-br from-yellow-50 to-yellow-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Tasa Completado</span>
              {getTrendIcon(comparison.changes.tasaCompletado)}
            </div>
            <p className="text-3xl font-bold text-gray-900">{comparison.current.tasaCompletado}%</p>
            <p className={`text-sm mt-2 flex items-center gap-1 ${getTrendColor(comparison.changes.tasaCompletado)}`}>
              {comparison.changes.tasaCompletado > 0 ? '+' : ''}{comparison.changes.tasaCompletado}% vs mes anterior
            </p>
          </div>

          <div className="card bg-gradient-to-br from-red-50 to-red-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Críticas</span>
              {getTrendIcon(comparison.changes.criticas)}
            </div>
            <p className="text-3xl font-bold text-gray-900">{comparison.current.criticas}</p>
            <p className={`text-sm mt-2 flex items-center gap-1 ${getTrendColor(comparison.changes.criticas)}`}>
              {comparison.changes.criticas > 0 ? '+' : ''}{comparison.changes.criticas}% vs mes anterior
            </p>
          </div>
        </div>
      )}

      {/* Gráficos Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Gráfico de Tendencias (Líneas) */}
        <div className="card">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <span className="text-sm sm:text-xl">Tendencias de Tareas</span>
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => new Date(value).toLocaleDateString('es-CO', { month: 'short', day: 'numeric' })}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                labelFormatter={(value) => new Date(value).toLocaleDateString('es-CO')}
              />
              <Legend />
              <Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} name="Total" />
              <Line type="monotone" dataKey="completadas" stroke="#10b981" strokeWidth={2} name="Completadas" />
              <Line type="monotone" dataKey="pendientes" stroke="#f59e0b" strokeWidth={2} name="Pendientes" />
              <Line type="monotone" dataKey="criticas" stroke="#ef4444" strokeWidth={2} name="Críticas" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Gráfico de Distribución por Tipo (Barras) */}
        <div className="card">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
            Distribución por Tipo
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={distribution?.byType || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
              <Legend />
              <Bar dataKey="value" fill="#3b82f6" name="Total" radius={[8, 8, 0, 0]} />
              <Bar dataKey="completadas" fill="#10b981" name="Completadas" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Gráfico de Distribución por Prioridad (Torta) */}
        <div className="card">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
            Distribución por Prioridad
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={distribution?.byPriority || []}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {(distribution?.byPriority || []).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[entry.name] || CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Gráfico de Área - Completadas vs Pendientes */}
        <div className="card">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
            Completadas vs Pendientes
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => new Date(value).toLocaleDateString('es-CO', { month: 'short', day: 'numeric' })}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                labelFormatter={(value) => new Date(value).toLocaleDateString('es-CO')}
              />
              <Legend />
              <Area type="monotone" dataKey="completadas" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} name="Completadas" />
              <Area type="monotone" dataKey="pendientes" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} name="Pendientes" />
              <Area type="monotone" dataKey="enProgreso" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} name="En Progreso" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Contratistas con Gráfico */}
      {topContractors.length > 0 && (
        <div className="card">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">
            Top 5 Contratistas
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={topContractors} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis dataKey="name" type="category" width={150} tick={{ fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                formatter={(value, name) => {
                  if (name === 'totalTasks') return [value, 'Tareas'];
                  if (name === 'avgDuration') return [value + ' min', 'Duración promedio'];
                  return [value, name];
                }}
              />
              <Legend />
              <Bar dataKey="totalTasks" fill="#3b82f6" name="Tareas Completadas" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Heatmap de Actividad */}
      {heatmapData.length > 0 && (
        <div className="card overflow-x-auto">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">
            Mapa de Calor - Actividad
          </h2>
          <HeatmapChart data={heatmapData} />
        </div>
      )}

      {/* Recent Tasks */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            Tareas Recientes
          </h2>
          <Link to="/tasks" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
            Ver todas →
          </Link>
        </div>

        <div className="space-y-4">
          {stats?.recentTasks?.slice(0, 5).map((task) => (
            <div
              key={task._id}
              className="flex items-start p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-gray-900">
                    {task.title}
                  </h3>
                  <span className={`badge ${priorityColors[task.priority]}`}>
                    {task.priority}
                  </span>
                  <span className={`badge ${statusColors[task.status]}`}>
                    {task.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  📍 {task.location}
                </p>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span>
                    👤 {task.assignedTo?.name || 'Sin asignar'}
                  </span>
                  <span>
                    📅 {format(new Date(task.scheduledDate), 'PPp', { locale: es })}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {(!stats?.recentTasks || stats.recentTasks.length === 0) && (
            <p className="text-center text-gray-500 py-8">
              No hay tareas registradas
            </p>
          )}
        </div>
      </div>

      {/* Additional Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Inventory Stats */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Inventario</h2>
            <Package className="text-emerald-600" size={24} />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total Items</span>
              <span className="font-semibold">{stats?.inventory?.total || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Bajo Stock</span>
              <span className="font-semibold text-orange-600">{stats?.inventory?.lowStock || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Agotados</span>
              <span className="font-semibold text-red-600">{stats?.inventory?.outOfStock || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Valor Total</span>
              <span className="font-semibold text-green-600">
                ${(stats?.inventory?.totalValue || 0).toLocaleString()}
              </span>
            </div>
          </div>
          <Link to="/inventory" className="text-emerald-600 hover:text-emerald-700 text-sm font-medium mt-4 inline-block">
            Ver inventario →
          </Link>
        </div>

        {/* Deliveries Stats */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Entregas</h2>
            <Truck className="text-indigo-600" size={24} />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total</span>
              <span className="font-semibold">{stats?.deliveries?.total || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Pendientes</span>
              <span className="font-semibold text-yellow-600">{stats?.deliveries?.pending || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">En Camino</span>
              <span className="font-semibold text-blue-600">{stats?.deliveries?.inTransit || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Beneficiarios</span>
              <span className="font-semibold text-green-600">{stats?.deliveries?.uniqueBeneficiaries || 0}</span>
            </div>
          </div>
          <Link to="/deliveries" className="text-indigo-600 hover:text-indigo-700 text-sm font-medium mt-4 inline-block">
            Ver entregas →
          </Link>
        </div>

        {/* Suppliers Stats */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Proveedores</h2>
            <Building2 className="text-violet-600" size={24} />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total</span>
              <span className="font-semibold">{stats?.suppliers?.total || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Activos</span>
              <span className="font-semibold text-green-600">{stats?.suppliers?.active || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Calificación Prom.</span>
              <span className="font-semibold text-yellow-600">
                {(stats?.suppliers?.avgRating || 0).toFixed(1)} ⭐
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Tipos</span>
              <span className="font-semibold">{stats?.suppliers?.byType?.length || 0}</span>
            </div>
          </div>
          <Link to="/suppliers" className="text-violet-600 hover:text-violet-700 text-sm font-medium mt-4 inline-block">
            Ver proveedores →
          </Link>
        </div>
      </div>

      {/* Top Contractors */}
      {stats?.contractors?.top && stats.contractors.top.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            Top Contratistas
          </h2>
          <div className="space-y-3">
            {stats.contractors.top.map((item, index) => (
              <div
                key={item._id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold mr-3">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {item.contractor.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      {item.contractor.specialty}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-primary-600">
                    {item.taskCount}
                  </p>
                  <p className="text-xs text-gray-500">tareas</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
