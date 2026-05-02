import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Plus, Search, Eye, Edit, UserCheck, UserX, Trash2 } from 'lucide-react';
import ClientModal from './ClientModal';

const statutBadge = { ACTIF: 'badge-success', SUSPENDU: 'badge-warning', DESACTIVE: 'badge-danger' };

export default function ClientList() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editClient, setEditClient] = useState(null);
  const { hasRole } = useAuth();
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    const url = search ? `/clients/search?q=${search}` : '/clients';
    api.get(url).then(r => setClients(r.data)).catch(() => toast.error('Erreur de chargement')).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    load();
  };

  const handleStatut = (id, statut) => {
    api.put(`/clients/${id}/statut?statut=${statut}`).then(() => { toast.success('Statut modifié'); load(); }).catch(e => toast.error(e.response?.data?.message || 'Erreur'));
  };

  const handleDelete = (id) => {
    api.delete(`/clients/${id}`)
      .then(() => { toast.success('Client supprimé avec succès'); load(); })
      .catch(e => toast.error(e.response?.data?.message || 'Erreur lors de la suppression'));
  };

  return (
    <>
      <div className="page-header">
        <div><h1 className="page-title">Clients</h1><p className="page-subtitle">Gestion des clients de l'agence</p></div>
        <button className="btn btn-primary" onClick={() => { setEditClient(null); setModalOpen(true); }}><Plus size={18} /> Nouveau Client</button>
      </div>
      <div className="page-content">
        <form onSubmit={handleSearch} className="search-bar">
          <Search /><input placeholder="Rechercher par nom, prénom ou CIN..." value={search} onChange={e => setSearch(e.target.value)} />
        </form>

        {loading ? <div className="loading"><div className="spinner"></div></div> : (
          <div className="table-container">
            <table>
              <thead><tr><th>Nom</th><th>Prénom</th><th>CIN</th><th>Téléphone</th><th>Email</th><th>Statut</th><th>Actions</th></tr></thead>
              <tbody>
                {clients.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.nom}</td>
                    <td>{c.prenom}</td>
                    <td><code>{c.cin}</code></td>
                    <td>{c.telephone || '—'}</td>
                    <td>{c.email || '—'}</td>
                    <td><span className={`badge ${statutBadge[c.statut]}`}>{c.statut}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline btn-sm btn-icon" title="Voir" onClick={() => navigate(`/clients/${c.id}`)}><Eye size={16} /></button>
                        <button className="btn btn-outline btn-sm btn-icon" title="Modifier" onClick={() => { setEditClient(c); setModalOpen(true); }}><Edit size={16} /></button>
                        {hasRole('ADMIN', 'CHEF_AGENCE') && c.statut === 'ACTIF' && (
                          <button className="btn btn-warning btn-sm btn-icon" title="Suspendre" onClick={() => handleStatut(c.id, 'SUSPENDU')}><UserX size={16} /></button>
                        )}
                        {hasRole('ADMIN', 'CHEF_AGENCE') && c.statut !== 'ACTIF' && (
                          <button className="btn btn-success btn-sm btn-icon" title="Activer" onClick={() => handleStatut(c.id, 'ACTIF')}><UserCheck size={16} /></button>
                        )}
                        {hasRole('ADMIN') && (
                          <button className="btn btn-danger btn-sm btn-icon" title="Supprimer" onClick={() => handleDelete(c.id)} style={{marginLeft: 'auto'}}><Trash2 size={16} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!clients.length && <tr><td colSpan={7}><div className="empty-state"><p>Aucun client trouvé</p></div></td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {modalOpen && <ClientModal client={editClient} onClose={() => setModalOpen(false)} onSaved={() => { setModalOpen(false); load(); }} />}
    </>
  );
}
