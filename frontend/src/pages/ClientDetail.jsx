import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { STATUT_CLIENT_BADGE, STATUT_COMPTE_BADGE } from '../utils';
import { Spinner, DetailItem } from '../components/ui';
import { ArrowLeft, KeyRound, Eye, EyeOff, Copy } from 'lucide-react';

function PasswordField({ value }) {
  const [show, setShow] = useState(false);
  if (!value) return <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>Non disponible</span>;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <code style={{ fontSize: 14, fontFamily: 'monospace', filter: show ? 'none' : 'blur(5px)', transition: 'all 0.2s', background: 'var(--bg-main)', padding: '4px 10px', borderRadius: 6 }}>{value}</code>
      <button className="btn-icon" onClick={() => setShow(s => !s)}>{show ? <EyeOff size={15} /> : <Eye size={15} />}</button>
      <button className="btn-icon" onClick={() => { navigator.clipboard.writeText(value); toast.success('Copié !'); }}><Copy size={14} /></button>
    </div>
  );
}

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

  if (loading) return <Spinner />;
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
          {/* Infos personnelles */}
          <div className="card">
            <div className="card-header"><h3 className="card-title">Informations personnelles</h3></div>
            <div className="card-body">
              <DetailItem label="Nom">{client.nom}</DetailItem>
              <DetailItem label="Prénom">{client.prenom}</DetailItem>
              <DetailItem label="CIN">{client.cin}</DetailItem>
              <DetailItem label="Téléphone">{client.telephone || '—'}</DetailItem>
              <DetailItem label="Email">{client.email || '—'}</DetailItem>
              <DetailItem label="Statut"><span className={`badge ${STATUT_CLIENT_BADGE[client.statut]}`}>{client.statut}</span></DetailItem>
              {client.adresse && <DetailItem label="Adresse">{client.adresse}</DetailItem>}
            </div>
          </div>

          {/* Identifiants */}
          <div className="card" style={{ border: '1px solid rgba(26,86,219,0.25)', background: 'linear-gradient(135deg, var(--bg-card) 0%, var(--primary-light) 100%)' }}>
            <div className="card-header" style={{ borderBottom: '1px solid rgba(26,86,219,0.15)' }}>
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary)' }}><KeyRound size={16} /> Identifiants de connexion</h3>
              <span className="badge badge-info" style={{ fontSize: 11 }}>Visible agent</span>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {[
                { label: 'IDENTIFIANT', content: client.loginGenere ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <code style={{ fontSize: 15, color: 'var(--primary)', background: 'white', padding: '6px 12px', borderRadius: 8, border: '1px solid rgba(26,86,219,0.2)', fontWeight: 600 }}>{client.loginGenere}</code>
                    <button className="btn-icon" onClick={() => { navigator.clipboard.writeText(client.loginGenere); toast.success('Copié !'); }}><Copy size={15} /></button>
                  </div>
                ) : '—' },
                { label: 'MOT DE PASSE', content: <PasswordField value={client.motDePasseTemporaire} /> },
                { label: 'CODE CLIENT', content: client.clientCode ? <code style={{ fontSize: 15, background: 'white', padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border)', fontWeight: 700, letterSpacing: 2 }}>{client.clientCode}</code> : null },
              ].filter(i => i.content).map(({ label, content }) => (
                <div key={label}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</div>
                  {content}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Comptes */}
        <div style={{ marginTop: 20 }}>
          <div className="card">
            <div className="card-header"><h3 className="card-title">Comptes ({comptes.length})</h3></div>
            <div className="card-body">
              {comptes.length === 0 ? <div className="empty-state"><p>Aucun compte</p></div> : comptes.map(c => (
                <div key={c.numCompte} style={{ padding: '14px 0', borderBottom: '1px solid var(--border-light)', cursor: 'pointer' }} onClick={() => navigate(`/comptes/${c.numCompte}`)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{c.numCompte}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.typeCompte}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{Number(c.solde).toLocaleString('fr-MA', { minimumFractionDigits: 2 })} MAD</div>
                      <span className={`badge ${STATUT_COMPTE_BADGE[c.statut]}`}>{c.statut}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
