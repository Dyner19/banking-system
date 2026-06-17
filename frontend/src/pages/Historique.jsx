import { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { fmt, TYPE_TX_BADGE, datetime } from '../utils';
import { PageHeader, Spinner, EmptyRow } from '../components/ui';

export default function Historique() {
  const [filter, setFilter] = useState('ALL');
  const { data: transactions, loading } = useApi('/transactions');
  const filtered = filter === 'ALL' ? transactions : transactions.filter(t => t.typeTransaction === filter);

  return (
    <>
      <PageHeader title="Historique" subtitle="Toutes les transactions" />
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
        {loading ? <Spinner /> : (
          <div className="table-container">
            <table>
              <thead><tr><th>ID</th><th>Date</th><th>Type</th><th>Montant</th><th>Compte Source</th><th>Compte Dest.</th><th>Description</th><th>Par</th></tr></thead>
              <tbody>
                {filtered.map(t => (
                  <tr key={t.id}>
                    <td>#{t.id}</td><td>{datetime(t.dateTransaction)}</td>
                    <td><span className={`badge ${TYPE_TX_BADGE[t.typeTransaction]}`}>{t.typeTransaction}</span></td>
                    <td style={{ fontWeight: 700 }}>{fmt(t.montant)} MAD</td>
                    <td><code>{t.compteSource || '—'}</code></td>
                    <td><code>{t.compteDestination || '—'}</code></td>
                    <td>{t.description || '—'}</td>
                    <td>{t.effectueParNom || '—'}</td>
                  </tr>
                ))}
                {!filtered.length && <EmptyRow colSpan={8} message="Aucune transaction" />}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
