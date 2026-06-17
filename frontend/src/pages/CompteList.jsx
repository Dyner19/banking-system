import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';
import { STATUT_COMPTE_BADGE, apiErr, fmt } from '../utils';
import { PageHeader, Spinner, EmptyRow, Actions } from '../components/ui';
import { Plus, Eye, Lock, Unlock, Trash2 } from 'lucide-react';
import CompteModal from './CompteModal';

export default function CompteList() {
  const [modal, setModal] = useState(false);
  const { hasRole } = useAuth();
  const navigate = useNavigate();
  const { data: comptes, loading, reload } = useApi('/comptes');

  const changeStatut = (num, s) =>
    api.put(`/comptes/${num}/statut?statut=${s}`)
      .then(() => { toast.success('Statut modifié'); reload(); })
      .catch(e => toast.error(apiErr(e)));

  const del = (num) =>
    api.delete(`/comptes/${num}`)
      .then(() => { toast.success('Compte supprimé'); reload(); })
      .catch(e => toast.error(apiErr(e)));

  return (
    <>
      <PageHeader title="Comptes" subtitle="Gestion des comptes bancaires"
        action={<button className="btn btn-primary" onClick={() => setModal(true)}><Plus size={18} /> Ouvrir un compte</button>} />
      <div className="page-content">
        {loading ? <Spinner /> : (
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
                    <td><span className={`badge ${STATUT_COMPTE_BADGE[c.statut]}`}>{c.statut}</span></td>
                    <td>
                      <Actions>
                        <button className="btn btn-outline btn-sm btn-icon" onClick={() => navigate(`/comptes/${c.numCompte}`)}><Eye size={16} /></button>
                        {hasRole('ADMIN', 'CHEF_AGENCE') && c.statut === 'ACTIF' && (
                          <button className="btn btn-danger btn-sm btn-icon" title="Bloquer" onClick={() => changeStatut(c.numCompte, 'BLOQUE')}><Lock size={16} /></button>
                        )}
                        {hasRole('ADMIN', 'CHEF_AGENCE') && c.statut === 'BLOQUE' && (
                          <button className="btn btn-success btn-sm btn-icon" title="Débloquer" onClick={() => changeStatut(c.numCompte, 'ACTIF')}><Unlock size={16} /></button>
                        )}
                        {hasRole('ADMIN') && (
                          <button className="btn btn-danger btn-sm btn-icon" onClick={() => del(c.numCompte)}><Trash2 size={16} /></button>
                        )}
                      </Actions>
                    </td>
                  </tr>
                ))}
                {!comptes.length && <EmptyRow colSpan={6} message="Aucun compte" />}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {modal && <CompteModal onClose={() => setModal(false)} onSaved={() => { setModal(false); reload(); }} />}
    </>
  );
}
