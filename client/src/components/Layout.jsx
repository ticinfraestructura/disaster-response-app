import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Users, 
  Clock, 
  Bell, 
  BarChart3, 
  Settings,
  LogOut,
  MessageSquare,
  UserCog,
  Package,
  Truck,
  Building2,
  UserCheck,
  Download,
  Smartphone,
  Menu,
  X
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallButton, setShowInstallButton] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Detectar si la app ya está instalada
    const isInstalled = window.matchMedia('(display-mode: standalone)').matches ||
                        window.navigator.standalone === true;
    
    // Mostrar botón siempre si NO está instalada
    if (!isInstalled) {
      setShowInstallButton(true);
      
      const handleBeforeInstallPrompt = (e) => {
        e.preventDefault();
        setDeferredPrompt(e);
      };

      const handleAppInstalled = () => {
        setShowInstallButton(false);
        setDeferredPrompt(null);
      };

      window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.addEventListener('appinstalled', handleAppInstalled);

      return () => {
        window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        window.removeEventListener('appinstalled', handleAppInstalled);
      };
    }
  }, []);

  const handleInstallClick = () => {
    // Detectar navegador y mostrar instrucciones apropiadas
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isAndroid = /Android/.test(navigator.userAgent);
    
    let message = 'Para instalar la app:\n\n';
    
    if (isAndroid) {
      message += '📱 Android:\n' +
                 '1. Toca el menú ⋮ (arriba derecha)\n' +
                 '2. Selecciona "Instalar app"\n' +
                 '3. Toca "Instalar"\n\n' +
                 '¡La app aparecerá en tu pantalla de inicio!';
    } else if (isIOS) {
      message += '🍎 iPhone:\n' +
                 '1. Toca el botón Compartir 📤 (abajo centro)\n' +
                 '2. Scroll y selecciona "Añadir a pantalla de inicio"\n' +
                 '3. Toca "Añadir"\n\n' +
                 '¡La app aparecerá en tu pantalla de inicio!';
    } else {
      message += '💻 Escritorio:\n' +
                 '1. Busca el ícono ⊕ en la barra de dirección\n' +
                 '2. O usa el menú → "Instalar app"\n' +
                 '3. Haz clic en "Instalar"';
    }
    
    alert(message);
  };

  const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Tareas', href: '/tasks', icon: ClipboardList },
    { name: 'Contratistas', href: '/contractors', icon: Users },
    { name: 'Turnos', href: '/shifts', icon: Clock },
    { name: 'Inventario', href: '/inventory', icon: Package },
    { name: 'Entregas', href: '/deliveries', icon: Truck },
    { name: 'Beneficiarios', href: '/beneficiaries', icon: UserCheck },
    { name: 'Proveedores', href: '/suppliers', icon: Building2 },
    { name: 'Notificaciones', href: '/notifications', icon: Bell },
    { name: 'Reportes', href: '/reports', icon: BarChart3 },
  ];

  const adminNavigation = [
    { name: 'Usuarios', href: '/users', icon: UserCog },
    { name: 'WhatsApp', href: '/whatsapp', icon: MessageSquare },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-50 flex items-center justify-between px-4">
        <h1 className="text-lg font-bold text-primary-600">
          🚨 Emergencias
        </h1>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? (
            <X className="w-6 h-6 text-gray-700" />
          ) : (
            <Menu className="w-6 h-6 text-gray-700" />
          )}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-200 z-50 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center h-16 px-6 border-b border-gray-200">
            <h1 className="text-xl font-bold text-primary-600">
              🚨 Emergencias
            </h1>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    isActive(item.href)
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.name}
                </Link>
              );
            })}

            {user?.role === 'admin' && (
              <>
                <div className="pt-4 mt-4 border-t border-gray-200">
                  <p className="px-3 text-xs font-semibold text-gray-500 uppercase">
                    Administración
                  </p>
                </div>
                {adminNavigation.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                        isActive(item.href)
                          ? 'bg-primary-50 text-primary-700'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="w-5 h-5 mr-3" />
                      {item.name}
                    </Link>
                  );
                })}
              </>
            )}
          </nav>

          {/* Install App Button */}
          {showInstallButton && (
            <div className="px-3 pb-4">
              <button
                onClick={handleInstallClick}
                className="flex items-center justify-center w-full px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg"
              >
                <Smartphone className="w-5 h-5 mr-2" />
                📱 Instalar App
              </button>
              <p className="text-xs text-center text-gray-500 mt-2">
                Usa la app desde tu celular
              </p>
            </div>
          )}

          {/* User section */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center mb-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white font-semibold">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
              </div>
              <div className="ml-3 flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user?.role}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-3 py-2 text-sm font-medium text-red-700 rounded-lg hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64 pt-16 lg:pt-0">
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
