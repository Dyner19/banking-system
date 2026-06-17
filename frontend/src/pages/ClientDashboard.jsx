import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { CreditCard, TrendingUp, TrendingDown, ArrowLeftRight, Send, IdCard, Wallet, Clock, Users, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { fmt, date, TYPE_TX, STATUT_DEMANDE } from '../utils';
import { PageHeader, Spinner } from '../components/ui';

const TYPE_LABEL = { DEPOT: 'Dépôt', RETRAIT: 'Retrait', VIREMENT: 'Virement' };

function CompteCard({ compte }) {
  const isActif = compte.statut === 'ACTIF';
  const label = { COURANT: 'Compte Courant', EPARGNE: 'Compte Épargne' }[compte.typeCompte] || compte.typeCompte;
  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div style={{ height: 4, background: isActif ? 'linear-gradient(90deg, var(--primary), #3b82f6)' : 'var(--border)' }} />
      <div className="card-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <div style={{ background: 'var(--primary-light)', borderRadius: 8, padding: 6, display: 'flex' }}><CreditCard size={16} color="var(--primary)" /></div>
              <span style={{ fontWeight: 600, fontSize: 14 }}>{label}</span>
            </div>
            <code style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: 1 }}>{compte.numCompte}</code>
          </div>
          <span className={`badge ${isActif ? 'badge-success' : 'badge-neutral'}`}>● {isActif ? 'ACTIF' : 'INACTIF'}</span>
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '0 0 4px' }}>Solde disponible</p>
        <p style={{ fontSize: 28, fontWeight: 800, color: isActif ? 'var(--text-primary)' : 'var(--text-muted)', margin: 0 }}>
          {fmt(compte.solde)} <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-muted)' }}>MAD</span>
        </p>
      </div>
    </div>
  );
}

export default function ClientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profil, setProfil] = useState(null);
  const [comptes, setComptes] = useState([]);
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/clients/mon-profil'), api.get('/comptes/mes-comptes'), api.get('/demandes/mes-demandes')])
      .then(([p, c, d]) => { setProfil(p.data); setComptes(c.data); setDemandes(d.data); })
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const totalSolde = comptes.reduce((acc, c) => acc + parseFloat(c.solde || 0), 0);
  const comptesActifs = comptes.filter(c => c.statut === 'ACTIF').length;
  const enAttente = demandes.filter(d => ['SOUMISE', 'EN_COURS'].includes(d.statut)).length;

  return (
    <>
      <PageHeader title="Mon espace" subtitle={`Bonjour, ${user?.nomComplet} 👋`}
        action={<button className="btn btn-primary" onClick={() => navigate('/demandes')} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Send size={16} /> Nouvelle demande</button>}
      />
      <div className="page-content">
        {/* Carte profil */}
        {profil && (
          <div className="card" style={{ marginBottom: 24, background: 'linear-gradient(135deg, var(--primary) 0%, #2563eb 100%)', border: 'none', color: 'white' }}>
            <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Users size={28} color="white" />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, color: 'rgba(255,255,255,0.75)', fontSize: 13 }}>Nom complet</p>
                <p style={{ margin: '2px 0 0', color: 'white', fontSize: 20, fontWeight: 800 }}>{profil.nom} {profil.prenom}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ margin: 0, color: 'rgba(255,255,255,0.75)', fontSize: 12 }}>Code client</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, justifyContent: 'flex-end' }}>
                  <IdCard size={16} color="white" />
                  <span style={{ color: 'white', fontSize: 22, fontWeight: 800, letterSpacing: 3, fontFamily: 'monospace' }}>{profil.clientCode || '—'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="stats-grid" style={{ marginBottom: 28 }}>
          {[
            { color: 'blue',   Icon: Wallet,    label: 'Solde total',          value: `${fmt(totalSolde)} MAD`, small: true },
            { color: 'green',  Icon: CreditCard, label: 'Comptes actifs',       value: comptesActifs },
            { color: 'orange', Icon: Clock,      label: 'Demandes en attente',  value: enAttente, onClick: () => enAttente > 0 && navigate('/demandes') },
          ].map(({ color, Icon, label, value, small, onClick }) => (
            <div key={label} className={`stat-card ${color}`} style={onClick ? { cursor: 'pointer' } : {}} onClick={onClick}>
              <div className={`stat-icon ${color}`}><Icon size={24} /></div>
              <div className="stat-info">
                <div className="stat-label">{label}</div>
                <div className="stat-value" style={small ? { fontSize: 20 } : {}}>{value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Comptes */}
        <div style={{ marginBottom: 28 }}>
          <div className="action-bar"><h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Mes comptes</h2></div>
          {!comptes.length ? (
            <div className="empty-state"><CreditCard size={48} /><p>Vous n'avez pas encore de compte bancaire.</p><p style={{ fontSize: 13 }}>Contactez votre agence pour en ouvrir un.</p></div>
          ) : (
            <div className="stats-grid">{comptes.map(c => <CompteCard key={c.numCompte} compte={c} />)}</div>
          )}
        </div>

        {/* Dernières demandes */}
        <div>
          <div className="action-bar">
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Dernières demandes</h2>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/demandes')} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Send size={13} /> Voir tout</button>
          </div>
          {!demandes.length ? (
            <div className="empty-state"><Send size={48} /><p>Aucune demande soumise.</p>
              <button className="btn btn-primary" onClick={() => navigate('/demandes')} style={{ marginTop: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}><Plus size={14} /> Soumettre ma première demande</button>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead><tr><th>N° Demande</th><th>Type</th><th>Montant</th><th>Date</th><th>Statut</th></tr></thead>
                <tbody>
                  {demandes.slice(0, 5).map(d => {
                    const cfg = TYPE_TX[d.typeTransaction] || TYPE_TX.VIREMENT;
                    const statut = STATUT_DEMANDE[d.statut] || { label: d.statut, color: 'var(--text-muted)', bg: '#f1f5f9' };
                    return (
                      <tr key={d.id}>
                        <td style={{ fontWeight: 600 }}>#{d.id}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ background: cfg.bg, borderRadius: 6, padding: 4, display: 'flex' }}><cfg.Icon size={14} color={cfg.color} /></div>
                            {TYPE_LABEL[d.typeTransaction]}
                          </div>
                        </td>
                        <td style={{ fontWeight: 700, color: cfg.color }}>{fmt(d.montant)} MAD</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{date(d.dateCreation)}</td>
                        <td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 100, fontSize: 12, fontWeight: 600, color: statut.color, background: statut.bg }}>{statut.label}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
