import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, CreditCard, ArrowLeftRight, Clock, UserCog, Shield, LogOut } from 'lucide-react';

const navItems = [
  { section: 'Principal', items: [
    { path: '/', icon: LayoutDashboard, label: 'Tableau de bord', roles: ['ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE'] },
  ]},
  { section: 'Gestion', items: [
    { path: '/clients', icon: Users, label: 'Clients', roles: ['ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE'] },
    { path: '/comptes', icon: CreditCard, label: 'Comptes', roles: ['ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE'] },
    { path: '/operations', icon: ArrowLeftRight, label: 'Opérations', roles: ['ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE'] },
    { path: '/historique', icon: Clock, label: 'Historique', roles: ['ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE'] },
  ]},
  { section: 'Administration', items: [
    { path: '/users', icon: UserCog, label: 'Utilisateurs', roles: ['ADMIN'] },
    { path: '/audit', icon: Shield, label: 'Journal d\'audit', roles: ['ADMIN', 'CHEF_AGENCE'] },
  ]},
];

const roleLabels = { ADMIN: 'Administrateur', AGENT_BANCAIRE: 'Agent Bancaire', CHEF_AGENCE: 'Chef d\'Agence' };

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };
  const initials = user?.nomComplet?.split(' ').map(n => n[0]).join('').slice(0, 2) || '??';

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">🏦</div>
          <div>
            <div className="sidebar-title">BankSys</div>
            <div className="sidebar-subtitle">Gestion Bancaire</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(section => {
            const visible = section.items.filter(item => item.roles.includes(user?.role));
            if (!visible.length) return null;
            return (
              <div key={section.section} className="sidebar-section">
                <div className="sidebar-section-title">{section.section}</div>
                {visible.map(item => (
                  <button
                    key={item.path}
                    className={`sidebar-link ${location.pathname === item.path ? 'active' : ''}`}
                    onClick={() => navigate(item.path)}
                  >
                    <item.icon />
                    {item.label}
                  </button>
                ))}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.nomComplet}</div>
              <div className="sidebar-user-role">{roleLabels[user?.role] || user?.role}</div>
            </div>
          </div>
          <button className="sidebar-link" onClick={handleLogout} style={{ color: '#f87171', marginTop: 8 }}>
            <LogOut /> Déconnexion
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
