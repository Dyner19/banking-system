import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Send, CheckCircle, XCircle, Clock, Plus, RefreshCw } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { STATUT_DEMANDE, TYPE_TX, fmt, date, apiErr } from '../utils';
import { PageHeader, Spinner, Modal } from '../components/ui';

// ─── Badge statut ──────────────────────────────────────────────────────────────
function StatutBadge({ statut }) {
  const cfg = STATUT_DEMANDE[statut] || { label: statut, color: 'var(--text-muted)', bg: '#f1f5f9', Icon: Clock };
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 12px', borderRadius: 100, fontSize: 12, fontWeight: 600, color: cfg.color, background: cfg.bg }}>
      <cfg.Icon size={12} /> {cfg.label}
    </span>
  );
}

// ─── Carte demande réutilisable ────────────────────────────────────────────────
function DemandeCard({ d, children }) {
  const cfg = TYPE_TX[d.typeTransaction] || TYPE_TX.VIREMENT;
  return (
    <div className={`demande-card ${d.statut === 'SOUMISE' ? 'pending' : ''}`}>
      <div style={{ width: 44, height: 44, borderRadius: 12, flexShrink: 0, background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <cfg.Icon size={20} color={cfg.color} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
          <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 14 }}>#{d.id}</span>
          {d.clientNom && <span style={{ color: 'var(--text-primary)', fontSize: 14 }}>{d.clientNom}</span>}
          {d.clientCode && <span className="badge badge-info" style={{ fontSize: 11 }}>{d.clientCode}</span>}
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>
          {d.typeTransaction}{d.compteSourceNumero && ` · ${d.compteSourceNumero}`}{d.compteDestinationNumero && ` → ${d.compteDestinationNumero}`}
          {d.description && ` · "${d.description}"`}
        </div>
        {d.motifRefus && <div style={{ color: 'var(--danger)', fontSize: 12, marginTop: 4, fontStyle: 'italic' }}>Motif refus : {d.motifRefus}</div>}
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div style={{ fontWeight: 800, fontSize: 16, color: cfg.color }}>{fmt(d.montant)} MAD</div>
        <div style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 2 }}>{date(d.dateCreation)}</div>
      </div>
      <div style={{ flexShrink: 0 }}><StatutBadge statut={d.statut} /></div>
      {children}
    </div>
  );
}

// ─── Vue AGENT ────────────────────────────────────────────────────────────────
function VueAgent({ demandes, loading, onValider, onRefuser, onRefresh }) {
  const [filter, setFilter] = useState('TOUS');
  const [refusDemande, setRefusDemande] = useState(null);
  const [motif, setMotif] = useState('');

  const FILTERS = [
    { key: 'TOUS', label: 'Toutes' }, { key: 'SOUMISE', label: 'En attente' },
    { key: 'EN_COURS', label: 'En cours' }, { key: 'VALIDEE', label: 'Validées' }, { key: 'REFUSEE', label: 'Refusées' },
  ];
  const filtered = filter === 'TOUS' ? demandes : demandes.filter(d => d.statut === filter);
  const pending = demandes.filter(d => d.statut === 'SOUMISE').length;

  return (
    <>
      <PageHeader title="Gestion des demandes"
        subtitle={pending > 0 ? <span style={{ color: 'var(--warning)', fontWeight: 600 }}>⚠ {pending} demande{pending > 1 ? 's' : ''} en attente</span> : 'Traitement des demandes de transactions clients'}
        action={<button className="btn btn-outline" onClick={onRefresh} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><RefreshCw size={15} /> Actualiser</button>}
      />
      <div className="page-content">
        <div className="filter-pills">
          {FILTERS.map(f => {
            const count = f.key === 'TOUS' ? demandes.length : demandes.filter(d => d.statut === f.key).length;
            return (
              <button key={f.key} className={`filter-pill ${filter === f.key ? 'active' : ''}`} onClick={() => setFilter(f.key)}>
                {f.label}
                {count > 0 && <span style={{ marginLeft: 6, background: filter === f.key ? 'rgba(255,255,255,0.3)' : 'var(--primary-light)', color: filter === f.key ? 'white' : 'var(--primary)', borderRadius: 10, padding: '0 6px', fontSize: 11, fontWeight: 700 }}>{count}</span>}
              </button>
            );
          })}
        </div>
        {loading ? <Spinner /> : filtered.length === 0 ? (
          <div className="empty-state"><Clock size={48} /><p>Aucune demande{filter !== 'TOUS' ? ` "${STATUT_DEMANDE[filter]?.label}"` : ''}</p></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map(d => (
              <DemandeCard key={d.id} d={d}>
                {(d.statut === 'SOUMISE' || d.statut === 'EN_COURS') && (
                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    <button onClick={() => onValider(d.id)} className="btn btn-success btn-sm" style={{ display: 'flex', alignItems: 'center', gap: 5 }}><CheckCircle size={14} /> Valider</button>
                    <button onClick={() => setRefusDemande(d)} className="btn btn-danger btn-sm" style={{ display: 'flex', alignItems: 'center', gap: 5 }}><XCircle size={14} /> Refuser</button>
                  </div>
                )}
              </DemandeCard>
            ))}
          </div>
        )}
      </div>
      {refusDemande && (
        <Modal
          title={<><XCircle size={20} style={{ verticalAlign: 'middle', marginRight: 6 }} />Refuser la demande #{refusDemande.id}</>}
          onClose={() => setRefusDemande(null)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setRefusDemande(null)}>Annuler</button>
            <button className="btn btn-danger" onClick={async () => { await onRefuser(refusDemande.id, motif); setRefusDemande(null); setMotif(''); }}>Confirmer le refus</button>
          </>}
          titleStyle={{ color: 'var(--danger)' }}
        >
          <div className="modal-body">
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16 }}>
              {refusDemande.typeTransaction} de <strong>{fmt(refusDemande.montant)} MAD</strong> — {refusDemande.clientNom}
            </p>
            <div className="form-group">
              <label className="form-label">Motif du refus (optionnel)</label>
              <textarea className="form-textarea" rows={3} placeholder="Expliquez la raison du refus..." value={motif} onChange={e => setMotif(e.target.value)} />
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

// ─── Vue CLIENT ───────────────────────────────────────────────────────────────
const FORM_INIT = { typeTransaction: 'DEPOT', montant: '', compteSource: '', compteDestination: '', description: '' };

function VueClient({ demandes, loading, onSoumettre, onRefresh }) {
  const [showForm, setShowForm] = useState(false);
  const [comptes, setComptes] = useState([]);
  const [form, setForm] = useState(FORM_INIT);
  const [submitting, setSubmitting] = useState(false);
  const setField = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  useEffect(() => { api.get('/comptes/mes-comptes').then(r => setComptes(r.data)).catch(() => {}); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try { await onSoumettre(form); setShowForm(false); setForm(FORM_INIT); }
    finally { setSubmitting(false); }
  };

  return (
    <>
      <PageHeader title="Mes demandes" subtitle="Suivez vos demandes de transactions"
        action={<div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-outline" onClick={onRefresh}><RefreshCw size={15} /></button>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={16} /> Nouvelle demande</button>
        </div>}
      />
      <div className="page-content">
        {showForm && (
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-header" style={{ background: 'var(--primary-light)', borderRadius: '16px 16px 0 0' }}>
              <h3 className="card-title" style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 8 }}><Send size={16} /> Soumettre une demande</h3>
              <button className="btn-icon" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="card-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Type de transaction</label>
                    <select className="form-input" value={form.typeTransaction} onChange={setField('typeTransaction')}>
                      <option value="DEPOT">Dépôt</option><option value="RETRAIT">Retrait</option><option value="VIREMENT">Virement</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Montant (MAD)</label>
                    <input className="form-input" type="number" min="0.01" step="0.01" placeholder="0.00" value={form.montant} onChange={setField('montant')} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Compte source</label>
                    <select className="form-input" value={form.compteSource} onChange={setField('compteSource')} required>
                      <option value="">Sélectionnez un compte</option>
                      {comptes.map(c => <option key={c.numCompte} value={c.numCompte}>{c.numCompte} — {c.typeCompte} ({fmt(c.solde)} MAD)</option>)}
                    </select>
                    {!comptes.length && <p style={{ color: 'var(--danger)', fontSize: 12, marginTop: 4 }}>Aucun compte. Contactez votre agence.</p>}
                  </div>
                  {form.typeTransaction === 'VIREMENT' && (
                    <div className="form-group">
                      <label className="form-label">Compte destination</label>
                      <input className="form-input" placeholder="Numéro de compte destinataire" value={form.compteDestination} onChange={setField('compteDestination')} required />
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-label">Description (optionnel)</label>
                  <input className="form-input" placeholder="Motif de la demande..." value={form.description} onChange={setField('description')} />
                </div>
              </div>
              <div className="modal-footer" style={{ borderTop: '1px solid var(--border-light)', padding: '16px 24px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Annuler</button>
                <button className="btn btn-primary" type="submit" disabled={submitting} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {submitting ? 'Envoi...' : <><Send size={14} /> Soumettre</>}
                </button>
              </div>
            </form>
          </div>
        )}
        {loading ? <Spinner /> : !demandes.length ? (
          <div className="empty-state" style={{ paddingTop: 80 }}>
            <Send size={48} /><p>Vous n'avez pas encore soumis de demande.</p>
            <button className="btn btn-primary" onClick={() => setShowForm(true)} style={{ marginTop: 16, display: 'inline-flex', alignItems: 'center', gap: 6 }}><Plus size={16} /> Soumettre ma première demande</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {demandes.map(d => <DemandeCard key={d.id} d={d} />)}
          </div>
        )}
      </div>
    </>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────
export default function DemandesPage() {
  const { user } = useAuth();
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const isAgent = ['AGENT_BANCAIRE', 'CHEF_AGENCE', 'ADMIN'].includes(user?.role);

  const fetchDemandes = async () => {
    setLoading(true);
    try { const { data } = await api.get(isAgent ? '/demandes' : '/demandes/mes-demandes'); setDemandes(data); }
    catch { toast.error('Erreur lors du chargement'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDemandes(); }, []);

  const handleValider = async (id) => {
    try { await api.put(`/demandes/${id}/valider`); toast.success('Demande validée !'); fetchDemandes(); }
    catch (err) { toast.error(apiErr(err)); }
  };

  const handleRefuser = async (id, motif) => {
    try { await api.put(`/demandes/${id}/refuser`, { motifRefus: motif }); toast.success('Demande refusée'); fetchDemandes(); }
    catch (err) { toast.error(apiErr(err)); }
  };

  const handleSoumettre = async (form) => {
    try {
      await api.post('/demandes', { typeTransaction: form.typeTransaction, montant: parseFloat(form.montant), compteSource: form.compteSource, compteDestination: form.compteDestination || null, description: form.description || null });
      toast.success('Demande soumise !'); fetchDemandes();
    } catch (err) { toast.error(apiErr(err)); throw err; }
  };

  return isAgent
    ? <VueAgent demandes={demandes} loading={loading} onValider={handleValider} onRefuser={handleRefuser} onRefresh={fetchDemandes} />
    : <VueClient demandes={demandes} loading={loading} onSoumettre={handleSoumettre} onRefresh={fetchDemandes} />;
}
