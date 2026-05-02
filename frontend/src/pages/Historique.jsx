import { useState, useEffect } from 'react';
import api from '../api/axios';

const typeBadge = { DEPOT: 'badge-success', RETRAIT: 'badge-danger', VIREMENT: 'badge-info' };
const fmt = (n) => Number(n || 0).toLocaleString('fr-MA', { minimumFractionDigits: 2 });

export default function Historique() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    api.get('/transactions').then(r => setTransactions(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'ALL' ? transactions : transactions.filter(t => t.typeTransaction === filter);

  return (
    <>
      <div className="page-header">
        <div><h1 className="page-title">Historique</h1><p className="page-subtitle">Toutes les transactions</p></div>
      </div>
      <div className="page-content">
        <div className="action-bar">
          <div className="tabs" style={{ marginBottom: 0 }}>
            {['ALL', 'DEPOT', 'RETRAIT', 'VIREMENT'].map(t => (
              <button key={t} className={`tab ${filter === t ? 'active' : ''}`} onClick={() => setFilter(t)}>
                {t === 'ALL' ? 'Toutes' : t === 'DEPOT' ? 'Dépôts' : t === 'RETRAIT' ? 'Retraits' : 'Virements'}
              </button>
            ))}
          </div>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{filtered.length} transaction(s)</span>
        </div>

        {loading ? <div className="loading"><div className="spinner"></div></div> : (
          <div className="table-container">
            <table>
              <thead><tr><th>ID</th><th>Date</th><th>Type</th><th>Montant</th><th>Compte Source</th><th>Compte Dest.</th><th>Description</th><th>Par</th></tr></thead>
              <tbody>
                {filtered.map(t => (
                  <tr key={t.id}>
                    <td>#{t.id}</td>
                    <td>{new Date(t.dateTransaction).toLocaleString('fr-FR')}</td>
                    <td><span className={`badge ${typeBadge[t.typeTransaction]}`}>{t.typeTransaction}</span></td>
                    <td style={{ fontWeight: 700 }}>{fmt(t.montant)} MAD</td>
                    <td><code>{t.compteSource || '—'}</code></td>
                    <td><code>{t.compteDestination || '—'}</code></td>
                    <td>{t.description || '—'}</td>
                    <td>{t.effectueParNom || '—'}</td>
                  </tr>
                ))}
                {!filtered.length && <tr><td colSpan={8}><div className="empty-state"><p>Aucune transaction</p></div></td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
