import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';

export default function CompteModal({ onClose, onSaved }) {
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({ clientId: '', typeCompte: 'COURANT' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { api.get('/clients').then(r => setClients(r.data.filter(c => c.statut === 'ACTIF'))); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/comptes', form);
      toast.success('Compte ouvert avec succès');
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Ouvrir un compte</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Client *</label>
              <select className="form-select" value={form.clientId} onChange={e => setForm({ ...form, clientId: Number(e.target.value) })} required>
                <option value="">Sélectionner un client</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.nom} {c.prenom} — {c.cin}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Type de compte *</label>
              <select className="form-select" value={form.typeCompte} onChange={e => setForm({ ...form, typeCompte: e.target.value })}>
                <option value="COURANT">Courant</option>
                <option value="EPARGNE">Épargne</option>
                <option value="PROFESSIONNEL">Professionnel</option>
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Ouverture...' : 'Ouvrir le compte'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
