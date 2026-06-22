import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, CreditCard, ArrowLeftRight, Clock, UserCog, Shield, LogOut, Send } from 'lucide-react';
import { ROLE_LABELS } from '../utils';
import NotificationPanel from './NotificationPanel';
import novaBankLogo from '../assets/novabank_logo.png';

const NAV = [
  { section: 'Principal', items: [
    { path: '/', Icon: LayoutDashboard, label: 'Tableau de bord', roles: ['ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE'] },
    { path: '/', Icon: LayoutDashboard, label: 'Mon espace', roles: ['CLIENT'] },
  ]},
  { section: 'Gestion', items: [
    { path: '/clients',   Icon: Users,          label: 'Clients',       roles: ['ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE'] },
    { path: '/comptes',   Icon: CreditCard,      label: 'Comptes',       roles: ['ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE'] },
    { path: '/operations',Icon: ArrowLeftRight,  label: 'Opérations',    roles: ['CHEF_AGENCE'] },
    { path: '/historique',Icon: Clock,           label: 'Historique',    roles: ['ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE'] },
    { path: '/demandes',  Icon: Send,            label: 'Demandes',      roles: ['ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE', 'CLIENT'] },
  ]},
  { section: 'Administration', items: [
    { path: '/users', Icon: UserCog, label: 'Utilisateurs',  roles: ['ADMIN'] },
    { path: '/audit', Icon: Shield,  label: "Journal d'audit", roles: ['ADMIN', 'CHEF_AGENCE'] },
  ]},
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const initials = user?.nomComplet?.split(' ').map(n => n[0]).join('').slice(0, 2) || '??';

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <img src={novaBankLogo} alt="NovaBank" className="sidebar-logo-img" />
          <div><div className="sidebar-title">NovaBank</div><div className="sidebar-subtitle">Votre confiance, notre engagement</div></div>
        </div>
        <nav className="sidebar-nav">
          {NAV.map(({ section, items }) => {
            const visible = items.filter(i => i.roles.includes(user?.role));
            if (!visible.length) return null;
            return (
              <div key={section} className="sidebar-section">
                <div className="sidebar-section-title">{section}</div>
                {visible.map(({ path, Icon, label }) => (
                  <button key={path + label} className={`sidebar-link ${pathname === path ? 'active' : ''}`} onClick={() => navigate(path)}>
                    <Icon />{label}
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
              <div className="sidebar-user-role">{ROLE_LABELS[user?.role] || user?.role}</div>
            </div>
          </div>
          <button className="sidebar-link" onClick={() => { logout(); navigate('/login'); }} style={{ color: '#f87171', marginTop: 8 }}>
            <LogOut /> Déconnexion
          </button>
        </div>
      </aside>
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        <header style={{ height: 60, background: '#0f172a', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 24px', flexShrink: 0 }}>
          <NotificationPanel />
        </header>
        <main className="main-content"><Outlet /></main>
      </div>
    </div>
  );
}
