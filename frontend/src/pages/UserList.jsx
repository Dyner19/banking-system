import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useApi } from '../hooks/useApi';
import { ROLE_BADGE, ROLE_LABELS, apiErr, date } from '../utils';
import { PageHeader, Spinner, Actions } from '../components/ui';
import { Plus, Edit, ToggleLeft, ToggleRight } from 'lucide-react';
import UserModal from './UserModal';

export default function UserList() {
  const [modal, setModal] = useState(null);
  const { data: users, loading, reload } = useApi('/users');

  const toggleActif = (id) =>
    api.put(`/users/${id}/toggle`)
      .then(() => { toast.success('Statut modifié'); reload(); })
      .catch(e => toast.error(apiErr(e)));

  return (
    <>
      <PageHeader title="Utilisateurs" subtitle="Gestion des utilisateurs du système"
        action={<button className="btn btn-primary" onClick={() => setModal('new')}><Plus size={18} /> Nouvel utilisateur</button>} />
      <div className="page-content">
        {loading ? <Spinner /> : (
          <div className="table-container">
            <table>
              <thead><tr><th>Login</th><th>Nom complet</th><th>Rôle</th><th>Statut</th><th>Date création</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td><code style={{ fontWeight: 600 }}>{u.login}</code></td>
                    <td style={{ fontWeight: 500 }}>{u.nomComplet}</td>
                    <td><span className={`badge ${ROLE_BADGE[u.role]}`}>{ROLE_LABELS[u.role]}</span></td>
                    <td><span className={`badge ${u.actif ? 'badge-success' : 'badge-danger'}`}>{u.actif ? 'Actif' : 'Inactif'}</span></td>
                    <td>{date(u.dateCreation)}</td>
                    <td>
                      <Actions>
                        <button className="btn btn-outline btn-sm btn-icon" onClick={() => setModal(u)}><Edit size={16} /></button>
                        <button className={`btn btn-sm btn-icon ${u.actif ? 'btn-warning' : 'btn-success'}`} onClick={() => toggleActif(u.id)}>
                          {u.actif ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                        </button>
                      </Actions>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {modal && <UserModal user={modal === 'new' ? null : modal} onClose={() => setModal(null)} onSaved={() => { setModal(null); reload(); }} />}
    </>
  );
}
