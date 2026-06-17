import { useState, useEffect, useRef } from 'react';
import { Bell, Check, CheckCheck, X } from 'lucide-react';
import api from '../api/axios';
import { timeAgo } from '../utils';

const TYPE_COLORS = { CLIENT: '#6366f1', AGENT: '#f59e0b', ADMIN: '#ef4444' };

const panelStyle = {
  position: 'absolute', top: 'calc(100% + 10px)', right: 0,
  width: 380, maxHeight: 480, background: '#1e293b',
  border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16,
  boxShadow: '0 25px 50px rgba(0,0,0,0.5)', display: 'flex',
  flexDirection: 'column', overflow: 'hidden', zIndex: 1000, animation: 'slideDown 0.2s ease',
};
const iconBtn = (color = '#64748b') => ({
  background: 'none', border: 'none', cursor: 'pointer', color,
  padding: 4, borderRadius: 6, display: 'flex', alignItems: 'center',
});

export default function NotificationPanel() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef(null);

  const fetchCount = async () => {
    try { const { data } = await api.get('/notifications/count'); setCount(data.count || 0); } catch {}
  };

  useEffect(() => {
    fetchCount();
    const id = setInterval(fetchCount, 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const h = e => { if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const fetchNotifs = async () => {
    setLoading(true);
    try { const { data } = await api.get('/notifications'); setNotifications(data); }
    catch { setNotifications([]); }
    finally { setLoading(false); }
  };

  const marquerLue = async (id, e) => {
    e.stopPropagation();
    try {
      await api.put(`/notifications/${id}/lire`);
      setNotifications(p => p.map(n => n.id === id ? { ...n, lu: true } : n));
      setCount(p => Math.max(0, p - 1));
    } catch {}
  };

  const marquerToutLu = async () => {
    try {
      await api.put('/notifications/lire-tout');
      setNotifications(p => p.map(n => ({ ...n, lu: true })));
      setCount(0);
    } catch {}
  };

  const unread = notifications.filter(n => !n.lu);

  return (
    <div ref={panelRef} style={{ position: 'relative' }}>
      <button id="notification-bell" onClick={() => setOpen(p => { if (!p) fetchNotifs(); return !p; })} style={{ position: 'relative', background: open ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '8px 10px', cursor: 'pointer', color: '#e2e8f0', display: 'flex', alignItems: 'center', transition: 'all 0.2s' }}>
        <Bell size={20} />
        {count > 0 && (
          <span style={{ position: 'absolute', top: -6, right: -6, background: '#ef4444', color: 'white', borderRadius: '50%', minWidth: 18, height: 18, fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', animation: 'pulse 2s infinite' }}>
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>

      {open && (
        <div style={panelStyle}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 15, color: '#f1f5f9', fontWeight: 600 }}>Notifications</h3>
              {unread.length > 0 && <span style={{ fontSize: 12, color: '#94a3b8' }}>{unread.length} non lue{unread.length > 1 ? 's' : ''}</span>}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {unread.length > 0 && <button onClick={marquerToutLu} title="Tout marquer comme lu" style={iconBtn('#6366f1')}><CheckCheck size={16} /></button>}
              <button onClick={() => setOpen(false)} style={iconBtn()}><X size={16} /></button>
            </div>
          </div>

          <div style={{ overflowY: 'auto', flex: 1 }}>
            {loading ? (
              <div style={{ padding: 32, textAlign: 'center', color: '#64748b' }}>Chargement...</div>
            ) : !notifications.length ? (
              <div style={{ padding: 40, textAlign: 'center' }}>
                <Bell size={32} color="#334155" style={{ marginBottom: 12 }} />
                <p style={{ color: '#64748b', margin: 0, fontSize: 14 }}>Aucune notification</p>
              </div>
            ) : notifications.map(n => (
              <div key={n.id} style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: n.lu ? 'transparent' : 'rgba(99,102,241,0.06)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ marginTop: 4, flexShrink: 0 }}>
                  {!n.lu ? <div style={{ width: 8, height: 8, borderRadius: '50%', background: TYPE_COLORS[n.typeNotification] || '#6366f1' }} /> : <div style={{ width: 8, height: 8 }} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>{n.titre}</p>
                    <span style={{ fontSize: 11, color: '#475569', flexShrink: 0 }}>{timeAgo(n.dateCreation)}</span>
                  </div>
                  <p style={{ margin: '4px 0 0', fontSize: 12, color: '#94a3b8' }}>{n.message}</p>
                </div>
                {!n.lu && <button onClick={e => marquerLue(n.id, e)} title="Marquer comme lu" style={iconBtn()}><Check size={14} /></button>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
