import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Plus, Eye, Lock, Unlock, Trash2 } from 'lucide-react';
import CompteModal from './CompteModal';

const statutBadge = { ACTIF: 'badge-success', BLOQUE: 'badge-danger', CLOTURE: 'badge-neutral' };
const fmt = (n) => Number(n || 0).toLocaleString('fr-MA', { minimumFractionDigits: 2 });

export default function CompteList() {
  const [comptes, setComptes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const { hasRole } = useAuth();
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    api.get('/comptes').then(r => setComptes(r.data)).catch(() => toast.error('Erreur')).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleStatut = (num, statut) => {
    api.put(`/comptes/${num}/statut?statut=${statut}`).then(() => { toast.success('Statut modifié'); load(); }).catch(e => toast.error(e.response?.data?.message || 'Erreur'));
  };

  const handleDelete = (num) => {
    api.delete(`/comptes/${num}`)
      .then(() => { toast.success('Compte supprimé'); load(); })
      .catch(e => toast.error(e.response?.data?.message || 'Erreur lors de la suppression'));
  };

  return (
    <>
      <div className="page-header">
        <div><h1 className="page-title">Comptes</h1><p className="page-subtitle">Gestion des comptes bancaires</p></div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}><Plus size={18} /> Ouvrir un compte</button>
      </div>
      <div className="page-content">
        {loading ? <div className="loading"><div className="spinner"></div></div> : (
          <div className="table-container">
            <table>
              <thead><tr><th>N° Compte</th><th>Type</th><th>Client</th><th>Solde</th><th>Statut</th><th>Actions</th></tr></thead>
              <tbody>
                {comptes.map(c => (
                  <tr key={c.numCompte}>
                    <td><code style={{ fontWeight: 600 }}>{c.numCompte}</code></td>
                    <td><span className="badge badge-info">{c.typeCompte}</span></td>
                    <td>{c.clientNom} {c.clientPrenom}</td>
                    <td style={{ fontWeight: 700 }}>{fmt(c.solde)} MAD</td>
                    <td><span className={`badge ${statutBadge[c.statut]}`}>{c.statut}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline btn-sm btn-icon" onClick={() => navigate(`/comptes/${c.numCompte}`)}><Eye size={16} /></button>
                        {hasRole('ADMIN', 'CHEF_AGENCE') && c.statut === 'ACTIF' && (
                          <button className="btn btn-danger btn-sm btn-icon" title="Bloquer" onClick={() => handleStatut(c.numCompte, 'BLOQUE')}><Lock size={16} /></button>
                        )}
                        {hasRole('ADMIN', 'CHEF_AGENCE') && c.statut === 'BLOQUE' && (
                          <button className="btn btn-success btn-sm btn-icon" title="Débloquer" onClick={() => handleStatut(c.numCompte, 'ACTIF')}><Unlock size={16} /></button>
                        )}
                        {hasRole('ADMIN') && (
                          <button className="btn btn-danger btn-sm btn-icon" title="Supprimer" onClick={() => handleDelete(c.numCompte)} style={{marginLeft: 'auto'}}><Trash2 size={16} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!comptes.length && <tr><td colSpan={6}><div className="empty-state"><p>Aucun compte</p></div></td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {modalOpen && <CompteModal onClose={() => setModalOpen(false)} onSaved={() => { setModalOpen(false); load(); }} />}
    </>
  );
}
