import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { fmt, apiErr } from '../utils';
import { PageHeader } from '../components/ui';
import { ArrowDownCircle, ArrowUpCircle, ArrowLeftRight } from 'lucide-react';

const TABS = [
  { key: 'depot',    label: 'Dépôt',    Icon: ArrowDownCircle,  endpoint: '/transactions/depot' },
  { key: 'retrait',  label: 'Retrait',   Icon: ArrowUpCircle,    endpoint: '/transactions/retrait' },
  { key: 'virement', label: 'Virement',  Icon: ArrowLeftRight,   endpoint: '/transactions/virement' },
];

const INIT = { compteSource: '', compteDestination: '', montant: '', description: '' };

export default function Operations() {
  const [tab, setTab] = useState('depot');
  const [comptes, setComptes] = useState([]);
  const [form, setForm] = useState(INIT);
  const [saving, setSaving] = useState(false);

  const loadComptes = () => api.get('/comptes').then(r => setComptes(r.data.filter(c => c.statut === 'ACTIF')));
  useEffect(() => { loadComptes(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { endpoint, label } = TABS.find(t => t.key === tab);
      await api.post(endpoint, { ...form, montant: Number(form.montant) });
      toast.success(`${label} de ${fmt(form.montant)} MAD effectué avec succès`);
      setForm(INIT);
      loadComptes();
    } catch (err) { toast.error(apiErr(err)); }
    finally { setSaving(false); }
  };

  const selectedCompte = comptes.find(c => c.numCompte === form.compteSource);

  return (
    <>
      <PageHeader title="Opérations" subtitle="Effectuer des opérations bancaires" />
      <div className="page-content">
        <div className="tabs">
          {TABS.map(({ key, label, Icon }) => (
            <button key={key} className={`tab ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>
              <Icon size={16} style={{ marginRight: 6 }} />{label}
            </button>
          ))}
        </div>
        <div className="card" style={{ maxWidth: 600 }}>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Compte {tab === 'virement' ? 'source' : ''} *</label>
                <select className="form-select" name="compteSource" value={form.compteSource} onChange={e => setForm(p => ({ ...p, compteSource: e.target.value }))} required>
                  <option value="">Sélectionner un compte</option>
                  {comptes.map(c => <option key={c.numCompte} value={c.numCompte}>{c.numCompte} — {c.clientNom} {c.clientPrenom} ({fmt(c.solde)} MAD)</option>)}
                </select>
              </div>
              {selectedCompte && (
                <div style={{ background: 'var(--primary-light)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', marginBottom: 18, fontSize: 14 }}>
                  <strong>Solde actuel :</strong> {fmt(selectedCompte.solde)} MAD
                </div>
              )}
              {tab === 'virement' && (
                <div className="form-group">
                  <label className="form-label">Compte destination *</label>
                  <select className="form-select" name="compteDestination" value={form.compteDestination} onChange={e => setForm(p => ({ ...p, compteDestination: e.target.value }))} required>
                    <option value="">Sélectionner un compte</option>
                    {comptes.filter(c => c.numCompte !== form.compteSource).map(c => <option key={c.numCompte} value={c.numCompte}>{c.numCompte} — {c.clientNom} {c.clientPrenom}</option>)}
                  </select>
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Montant (MAD) *</label>
                <input className="form-input" name="montant" type="number" step="0.01" min="0.01" value={form.montant} onChange={e => setForm(p => ({ ...p, montant: e.target.value }))} placeholder="0.00" required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" name="description" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Description optionnelle..." />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
                {saving ? 'Traitement...' : `Effectuer le ${tab}`}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
