import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';
import { STATUT_CLIENT_BADGE, apiErr } from '../utils';
import { PageHeader, Spinner, EmptyRow, Actions } from '../components/ui';
import { Plus, Search, Eye, Edit, UserCheck, UserX, Trash2, KeyRound, Copy, EyeOff } from 'lucide-react';
import ClientModal from './ClientModal';

function LoginCell({ value }) {
  if (!value) return '—';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <code style={{ fontSize: 12, color: 'var(--primary)', background: 'var(--primary-light)', padding: '3px 8px', borderRadius: 6 }}>{value}</code>
      <button className="btn-icon" style={{ padding: 4 }} onClick={() => { navigator.clipboard.writeText(value); toast.success('Identifiant copié !'); }}><Copy size={13} /></button>
    </div>
  );
}

function PasswordCell({ value }) {
  const [show, setShow] = useState(false);
  if (!value) return <span style={{ color: 'var(--text-muted)' }}>—</span>;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <code style={{ fontSize: 12, background: 'var(--bg-main)', padding: '3px 8px', borderRadius: 6, color: show ? 'var(--text-primary)' : 'transparent', textShadow: show ? 'none' : '0 0 8px rgba(0,0,0,0.5)', whiteSpace: 'nowrap', maxWidth: 120, transition: 'all 0.2s' }}>
        {show ? value : '••••••••'}
      </code>
      <button className="btn-icon" style={{ padding: 4 }} onClick={() => setShow(s => !s)}>{show ? <EyeOff size={14} /> : <Eye size={14} />}</button>
      <button className="btn-icon" style={{ padding: 4 }} onClick={() => { navigator.clipboard.writeText(value); toast.success('Mot de passe copié !'); }}><Copy size={13} /></button>
    </div>
  );
}

export default function ClientList() {
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'new' | client obj
  const { hasRole } = useAuth();
  const navigate = useNavigate();
  const { data: clients, loading, setData: setClients, reload } = useApi('/clients');

  const doSearch = (e) => {
    e.preventDefault();
    const url = search ? `/clients/search?q=${search}` : '/clients';
    api.get(url).then(r => setClients(r.data)).catch(() => toast.error('Erreur de chargement'));
  };

  const changeStatut = (id, s) =>
    api.put(`/clients/${id}/statut?statut=${s}`)
      .then(() => { toast.success('Statut modifié'); reload(); })
      .catch(e => toast.error(apiErr(e)));

  const del = (id) =>
    api.delete(`/clients/${id}`)
      .then(() => { toast.success('Client supprimé'); reload(); })
      .catch(e => toast.error(apiErr(e)));

  return (
    <>
      <PageHeader title="Clients" subtitle="Gestion des clients de l'agence"
        action={<button className="btn btn-primary" onClick={() => setModal('new')}><Plus size={18} /> Nouveau Client</button>} />
      <div className="page-content">
        <form onSubmit={doSearch} className="search-bar">
          <Search /><input placeholder="Rechercher par nom, prénom ou CIN..." value={search} onChange={e => setSearch(e.target.value)} />
        </form>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, padding: '10px 14px', background: 'var(--primary-light)', borderRadius: 10, border: '1px solid rgba(26,86,219,0.15)' }}>
          <KeyRound size={15} color="var(--primary)" />
          <span style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 500 }}>Les identifiants et mots de passe clients sont toujours visibles pour l'agent/admin.</span>
        </div>
        {loading ? <Spinner /> : (
          <div className="table-container">
            <table>
              <thead><tr>
                <th>Nom</th><th>Prénom</th><th>CIN</th><th>Téléphone</th>
                <th><div style={{ display: 'flex', alignItems: 'center', gap: 5 }}><KeyRound size={13} color="var(--primary)" /> Identifiant</div></th>
                <th><div style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Eye size={13} color="var(--warning)" /> Mot de passe</div></th>
                <th>Statut</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {clients.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.nom}</td>
                    <td>{c.prenom}</td>
                    <td><code>{c.cin}</code></td>
                    <td>{c.telephone || '—'}</td>
                    <td><LoginCell value={c.loginGenere} /></td>
                    <td><PasswordCell value={c.motDePasseTemporaire} /></td>
                    <td><span className={`badge ${STATUT_CLIENT_BADGE[c.statut]}`}>{c.statut}</span></td>
                    <td>
                      <Actions>
                        <button className="btn btn-outline btn-sm btn-icon" onClick={() => navigate(`/clients/${c.id}`)}><Eye size={16} /></button>
                        <button className="btn btn-outline btn-sm btn-icon" onClick={() => setModal(c)}><Edit size={16} /></button>
                        {hasRole('ADMIN', 'CHEF_AGENCE') && c.statut === 'ACTIF' && (
                          <button className="btn btn-warning btn-sm btn-icon" onClick={() => changeStatut(c.id, 'SUSPENDU')}><UserX size={16} /></button>
                        )}
                        {hasRole('ADMIN', 'CHEF_AGENCE') && c.statut !== 'ACTIF' && (
                          <button className="btn btn-success btn-sm btn-icon" onClick={() => changeStatut(c.id, 'ACTIF')}><UserCheck size={16} /></button>
                        )}
                        {hasRole('ADMIN') && (
                          <button className="btn btn-danger btn-sm btn-icon" onClick={() => del(c.id)}><Trash2 size={16} /></button>
                        )}
                      </Actions>
                    </td>
                  </tr>
                ))}
                {!clients.length && <EmptyRow colSpan={8} message="Aucun client trouvé" />}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {modal && <ClientModal client={modal === 'new' ? null : modal} onClose={() => setModal(null)} onSaved={() => { setModal(null); reload(); }} />}
    </>
  );
}
