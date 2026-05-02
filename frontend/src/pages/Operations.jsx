import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { ArrowDownCircle, ArrowUpCircle, ArrowLeftRight } from 'lucide-react';

const fmt = (n) => Number(n || 0).toLocaleString('fr-MA', { minimumFractionDigits: 2 });

export default function Operations() {
  const [tab, setTab] = useState('depot');
  const [comptes, setComptes] = useState([]);
  const [form, setForm] = useState({ compteSource: '', compteDestination: '', montant: '', description: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { api.get('/comptes').then(r => setComptes(r.data.filter(c => c.statut === 'ACTIF'))); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, montant: Number(form.montant) };
      if (tab === 'depot') await api.post('/transactions/depot', payload);
      else if (tab === 'retrait') await api.post('/transactions/retrait', payload);
      else await api.post('/transactions/virement', payload);

      const labels = { depot: 'Dépôt', retrait: 'Retrait', virement: 'Virement' };
      toast.success(`${labels[tab]} de ${fmt(form.montant)} MAD effectué avec succès`);
      setForm({ compteSource: '', compteDestination: '', montant: '', description: '' });
      // Refresh comptes to show updated balances
      api.get('/comptes').then(r => setComptes(r.data.filter(c => c.statut === 'ACTIF')));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de l\'opération');
    } finally { setSaving(false); }
  };

  const selectedCompte = comptes.find(c => c.numCompte === form.compteSource);

  return (
    <>
      <div className="page-header">
        <div><h1 className="page-title">Opérations</h1><p className="page-subtitle">Effectuer des opérations bancaires</p></div>
      </div>
      <div className="page-content">
        <div className="tabs">
          <button className={`tab ${tab === 'depot' ? 'active' : ''}`} onClick={() => setTab('depot')}><ArrowDownCircle size={16} style={{ marginRight: 6 }} />Dépôt</button>
          <button className={`tab ${tab === 'retrait' ? 'active' : ''}`} onClick={() => setTab('retrait')}><ArrowUpCircle size={16} style={{ marginRight: 6 }} />Retrait</button>
          <button className={`tab ${tab === 'virement' ? 'active' : ''}`} onClick={() => setTab('virement')}><ArrowLeftRight size={16} style={{ marginRight: 6 }} />Virement</button>
        </div>

        <div className="card" style={{ maxWidth: 600 }}>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Compte {tab === 'virement' ? 'source' : ''} *</label>
                <select className="form-select" name="compteSource" value={form.compteSource} onChange={handleChange} required>
                  <option value="">Sélectionner un compte</option>
                  {comptes.map(c => (
                    <option key={c.numCompte} value={c.numCompte}>
                      {c.numCompte} — {c.clientNom} {c.clientPrenom} ({fmt(c.solde)} MAD)
                    </option>
                  ))}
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
                  <select className="form-select" name="compteDestination" value={form.compteDestination} onChange={handleChange} required>
                    <option value="">Sélectionner un compte</option>
                    {comptes.filter(c => c.numCompte !== form.compteSource).map(c => (
                      <option key={c.numCompte} value={c.numCompte}>
                        {c.numCompte} — {c.clientNom} {c.clientPrenom}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Montant (MAD) *</label>
                <input className="form-input" name="montant" type="number" step="0.01" min="0.01" value={form.montant} onChange={handleChange} placeholder="0.00" required />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" name="description" value={form.description} onChange={handleChange} placeholder="Description optionnelle..." />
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
