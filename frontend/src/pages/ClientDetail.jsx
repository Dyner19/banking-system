import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { ArrowLeft, CreditCard } from 'lucide-react';

const statutBadge = { ACTIF: 'badge-success', SUSPENDU: 'badge-warning', DESACTIVE: 'badge-danger' };

export default function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [comptes, setComptes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get(`/clients/${id}`), api.get(`/comptes/client/${id}`)])
      .then(([c, cp]) => { setClient(c.data); setComptes(cp.data); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading"><div className="spinner"></div></div>;
  if (!client) return null;

  return (
    <>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button className="btn btn-outline btn-icon" onClick={() => navigate('/clients')}><ArrowLeft size={18} /></button>
          <div><h1 className="page-title">{client.nom} {client.prenom}</h1><p className="page-subtitle">Fiche client — CIN : {client.cin}</p></div>
        </div>
      </div>
      <div className="page-content">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div className="card">
            <div className="card-header"><h3 className="card-title">Informations personnelles</h3></div>
            <div className="card-body">
              <div className="detail-grid">
                <div className="detail-item"><div className="detail-label">Nom</div><div className="detail-value">{client.nom}</div></div>
                <div className="detail-item"><div className="detail-label">Prénom</div><div className="detail-value">{client.prenom}</div></div>
                <div className="detail-item"><div className="detail-label">CIN</div><div className="detail-value">{client.cin}</div></div>
                <div className="detail-item"><div className="detail-label">Téléphone</div><div className="detail-value">{client.telephone || '—'}</div></div>
                <div className="detail-item"><div className="detail-label">Email</div><div className="detail-value">{client.email || '—'}</div></div>
                <div className="detail-item"><div className="detail-label">Statut</div><div className="detail-value"><span className={`badge ${statutBadge[client.statut]}`}>{client.statut}</span></div></div>
              </div>
              {client.adresse && <div className="detail-item" style={{ marginTop: 12 }}><div className="detail-label">Adresse</div><div className="detail-value">{client.adresse}</div></div>}
            </div>
          </div>

          <div className="card">
            <div className="card-header"><h3 className="card-title">Comptes ({comptes.length})</h3></div>
            <div className="card-body">
              {comptes.length === 0 ? <div className="empty-state"><CreditCard /><p>Aucun compte</p></div> : (
                comptes.map(c => (
                  <div key={c.numCompte} style={{ padding: '14px 0', borderBottom: '1px solid var(--border-light)', cursor: 'pointer' }}
                    onClick={() => navigate(`/comptes/${c.numCompte}`)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{c.numCompte}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.typeCompte}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>{Number(c.solde).toLocaleString('fr-MA', { minimumFractionDigits: 2 })} MAD</div>
                        <span className={`badge ${statutBadge[c.statut]}`}>{c.statut}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
