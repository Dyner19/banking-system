import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import { STAFF_ROLES } from './utils';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import ClientDashboard from './pages/ClientDashboard';
import ClientList from './pages/ClientList';
import ClientDetail from './pages/ClientDetail';
import CompteList from './pages/CompteList';
import CompteDetail from './pages/CompteDetail';
import Operations from './pages/Operations';
import Historique from './pages/Historique';
import UserList from './pages/UserList';
import AuditLog from './pages/AuditLog';
import DemandesPage from './pages/DemandesPage';

function Guard({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <LoginPage />} />
      <Route path="/" element={<Guard><Layout /></Guard>}>
        <Route index element={user?.role === 'CLIENT' ? <ClientDashboard /> : <Dashboard />} />
        {[
          { path: 'clients',           El: ClientList },
          { path: 'clients/:id',       El: ClientDetail },
          { path: 'comptes',           El: CompteList },
          { path: 'comptes/:numCompte',El: CompteDetail },
          { path: 'historique',        El: Historique },
        ].map(({ path, El }) => (
          <Route key={path} path={path} element={<Guard roles={STAFF_ROLES}><El /></Guard>} />
        ))}
        <Route path="operations" element={<Guard roles={['CHEF_AGENCE']}><Operations /></Guard>} />
        <Route path="users" element={<Guard roles={['ADMIN']}><UserList /></Guard>} />
        <Route path="audit" element={<Guard roles={['ADMIN', 'CHEF_AGENCE']}><AuditLog /></Guard>} />
        <Route path="demandes" element={<DemandesPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ className: 'toast-custom', duration: 3000 }} />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
