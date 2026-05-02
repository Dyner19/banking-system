import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Edit, ToggleLeft, ToggleRight, X } from 'lucide-react';
import UserModal from './UserModal';

const roleBadge = { ADMIN: 'badge-danger', AGENT_BANCAIRE: 'badge-info', CHEF_AGENCE: 'badge-warning', CLIENT: 'badge-neutral' };
const roleLabel = { ADMIN: 'Administrateur', AGENT_BANCAIRE: 'Agent Bancaire', CHEF_AGENCE: 'Chef d\'Agence', CLIENT: 'Client' };

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/users').then(r => setUsers(r.data)).catch(() => toast.error('Erreur')).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const toggleActif = (id) => {
    api.put(`/users/${id}/toggle`).then(() => { toast.success('Statut modifié'); load(); }).catch(e => toast.error(e.response?.data?.message || 'Erreur'));
  };

  return (
    <>
      <div className="page-header">
        <div><h1 className="page-title">Utilisateurs</h1><p className="page-subtitle">Gestion des utilisateurs du système</p></div>
        <button className="btn btn-primary" onClick={() => { setEditUser(null); setModalOpen(true); }}><Plus size={18} /> Nouvel utilisateur</button>
      </div>
      <div className="page-content">
        {loading ? <div className="loading"><div className="spinner"></div></div> : (
          <div className="table-container">
            <table>
              <thead><tr><th>Login</th><th>Nom complet</th><th>Rôle</th><th>Statut</th><th>Date création</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td><code style={{ fontWeight: 600 }}>{u.login}</code></td>
                    <td style={{ fontWeight: 500 }}>{u.nomComplet}</td>
                    <td><span className={`badge ${roleBadge[u.role]}`}>{roleLabel[u.role]}</span></td>
                    <td><span className={`badge ${u.actif ? 'badge-success' : 'badge-danger'}`}>{u.actif ? 'Actif' : 'Inactif'}</span></td>
                    <td>{new Date(u.dateCreation).toLocaleDateString('fr-FR')}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline btn-sm btn-icon" title="Modifier" onClick={() => { setEditUser(u); setModalOpen(true); }}><Edit size={16} /></button>
                        <button className={`btn btn-sm btn-icon ${u.actif ? 'btn-warning' : 'btn-success'}`} title={u.actif ? 'Désactiver' : 'Activer'} onClick={() => toggleActif(u.id)}>
                          {u.actif ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {modalOpen && <UserModal user={editUser} onClose={() => setModalOpen(false)} onSaved={() => { setModalOpen(false); load(); }} />}
    </>
  );
}
