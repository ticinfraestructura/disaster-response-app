import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import useAuthStore from './store/useAuthStore';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Contractors from './pages/Contractors';
import Shifts from './pages/Shifts';
import Notifications from './pages/Notifications';
import ReportsAdvanced from './pages/ReportsAdvanced';
import Users from './pages/Users';
import WhatsAppConfig from './pages/WhatsAppConfig';
import Inventory from './pages/Inventory';
import Deliveries from './pages/Deliveries';
import Suppliers from './pages/Suppliers';
import Beneficiaries from './pages/Beneficiaries';

// Layout
import Layout from './components/Layout';

// PWA Components
import OnlineStatus from './components/OnlineStatus';
import InstallButton from './components/InstallButton';
import SyncIndicator from './components/SyncIndicator';
import SyncDebugPanel from './components/SyncDebugPanel';

// Offline DB
import { initDB } from './lib/offlineDB';
import { initSyncDB } from './lib/syncQueue';

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function App() {
  // Inicializar base de datos offline al cargar la app
  useEffect(() => {
    const setupOfflineDB = async () => {
      try {
        await initDB();
        await initSyncDB();
        console.log('✅ Base de datos offline y sincronización inicializadas');
      } catch (error) {
        console.error('❌ Error inicializando DB offline:', error);
      }
    };

    setupOfflineDB();
  }, []);

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      
      {/* Componentes PWA */}
      <InstallButton />
      <OnlineStatus />
      <SyncIndicator />
      <SyncDebugPanel />
      
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }>
          <Route index element={<Dashboard />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="contractors" element={<Contractors />} />
          <Route path="shifts" element={<Shifts />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="reports" element={<ReportsAdvanced />} />
          <Route path="users" element={<Users />} />
          <Route path="whatsapp" element={<WhatsAppConfig />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="deliveries" element={<Deliveries />} />
          <Route path="suppliers" element={<Suppliers />} />
          <Route path="beneficiaries" element={<Beneficiaries />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
