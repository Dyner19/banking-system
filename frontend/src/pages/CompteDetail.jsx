import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { fmt, date, datetime, STATUT_COMPTE_BADGE, TYPE_TX_BADGE } from '../utils';
import { Spinner, EmptyRow, DetailItem } from '../components/ui';
import { ArrowLeft } from 'lucide-react';
import { useState, useEffect } from 'react';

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

  if (loading) return <Spinner />;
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
              <DetailItem label="N° Compte">{compte.numCompte}</DetailItem>
              <DetailItem label="Type"><span className="badge badge-info">{compte.typeCompte}</span></DetailItem>
              <DetailItem label="Solde"><span style={{ fontSize: 22, fontWeight: 800, color: 'var(--primary)' }}>{fmt(compte.solde)} MAD</span></DetailItem>
              <DetailItem label="Statut"><span className={`badge ${STATUT_COMPTE_BADGE[compte.statut]}`}>{compte.statut}</span></DetailItem>
              <DetailItem label="Client">{compte.clientNom} {compte.clientPrenom}</DetailItem>
              <DetailItem label="Date d'ouverture">{date(compte.dateCreation)}</DetailItem>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><h3 className="card-title">Historique ({transactions.length})</h3></div>
            <div style={{ overflow: 'auto' }}>
              <table>
                <thead><tr><th>Date</th><th>Type</th><th>Montant</th><th>Description</th><th>Par</th></tr></thead>
                <tbody>
                  {transactions.map(t => (
                    <tr key={t.id}>
                      <td>{datetime(t.dateTransaction)}</td>
                      <td><span className={`badge ${TYPE_TX_BADGE[t.typeTransaction]}`}>{t.typeTransaction}</span></td>
                      <td style={{ fontWeight: 700 }}>{fmt(t.montant)} MAD</td>
                      <td>{t.description || '—'}</td>
                      <td>{t.effectueParNom || '—'}</td>
                    </tr>
                  ))}
                  {!transactions.length && <EmptyRow colSpan={5} message="Aucune transaction" />}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
