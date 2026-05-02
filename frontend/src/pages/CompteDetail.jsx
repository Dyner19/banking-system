import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { ArrowLeft } from 'lucide-react';

const statutBadge = { ACTIF: 'badge-success', BLOQUE: 'badge-danger', CLOTURE: 'badge-neutral' };
const typeBadge = { DEPOT: 'badge-success', RETRAIT: 'badge-danger', VIREMENT: 'badge-info' };
const fmt = (n) => Number(n || 0).toLocaleString('fr-MA', { minimumFractionDigits: 2 });

export default function CompteDetail() {
  const { numCompte } = useParams();
  const navigate = useNavigate();
  const [compte, setCompte] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get(`/comptes/${numCompte}`), api.get(`/transactions/compte/${numCompte}`)])
      .then(([c, t]) => { setCompte(c.data); setTransactions(t.data); })
      .finally(() => setLoading(false));
  }, [numCompte]);

  if (loading) return <div className="loading"><div className="spinner"></div></div>;
  if (!compte) return null;

  return (
    <>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button className="btn btn-outline btn-icon" onClick={() => navigate('/comptes')}><ArrowLeft size={18} /></button>
          <div><h1 className="page-title">Compte {numCompte}</h1><p className="page-subtitle">{compte.clientNom} {compte.clientPrenom}</p></div>
        </div>
      </div>
      <div className="page-content">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20 }}>
          <div className="card">
            <div className="card-header"><h3 className="card-title">Détails du compte</h3></div>
            <div className="card-body">
              <div className="detail-item"><div className="detail-label">N° Compte</div><div className="detail-value">{compte.numCompte}</div></div>
              <div className="detail-item"><div className="detail-label">Type</div><div className="detail-value"><span className="badge badge-info">{compte.typeCompte}</span></div></div>
              <div className="detail-item"><div className="detail-label">Solde</div><div className="detail-value" style={{ fontSize: 22, fontWeight: 800, color: 'var(--primary)' }}>{fmt(compte.solde)} MAD</div></div>
              <div className="detail-item"><div className="detail-label">Statut</div><div className="detail-value"><span className={`badge ${statutBadge[compte.statut]}`}>{compte.statut}</span></div></div>
              <div className="detail-item"><div className="detail-label">Client</div><div className="detail-value">{compte.clientNom} {compte.clientPrenom}</div></div>
              <div className="detail-item"><div className="detail-label">Date d'ouverture</div><div className="detail-value">{new Date(compte.dateCreation).toLocaleDateString('fr-FR')}</div></div>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><h3 className="card-title">Historique des transactions ({transactions.length})</h3></div>
            <div style={{ overflow: 'auto' }}>
              <table>
                <thead><tr><th>Date</th><th>Type</th><th>Montant</th><th>Description</th><th>Par</th></tr></thead>
                <tbody>
                  {transactions.map(t => (
                    <tr key={t.id}>
                      <td>{new Date(t.dateTransaction).toLocaleString('fr-FR')}</td>
                      <td><span className={`badge ${typeBadge[t.typeTransaction]}`}>{t.typeTransaction}</span></td>
                      <td style={{ fontWeight: 700 }}>{fmt(t.montant)} MAD</td>
                      <td>{t.description || '—'}</td>
                      <td>{t.effectueParNom || '—'}</td>
                    </tr>
                  ))}
                  {!transactions.length && <tr><td colSpan={5}><div className="empty-state"><p>Aucune transaction</p></div></td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
