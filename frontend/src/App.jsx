import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import ClientList from './pages/ClientList';
import ClientDetail from './pages/ClientDetail';
import CompteList from './pages/CompteList';
import CompteDetail from './pages/CompteDetail';
import Operations from './pages/Operations';
import Historique from './pages/Historique';
import UserList from './pages/UserList';
import AuditLog from './pages/AuditLog';

function ProtectedRoute({ children, roles }) {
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
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="clients" element={<ClientList />} />
        <Route path="clients/:id" element={<ClientDetail />} />
        <Route path="comptes" element={<CompteList />} />
        <Route path="comptes/:numCompte" element={<CompteDetail />} />
        <Route path="operations" element={<Operations />} />
        <Route path="historique" element={<Historique />} />
        <Route path="users" element={<ProtectedRoute roles={['ADMIN']}><UserList /></ProtectedRoute>} />
        <Route path="audit" element={<ProtectedRoute roles={['ADMIN', 'CHEF_AGENCE']}><AuditLog /></ProtectedRoute>} />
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
