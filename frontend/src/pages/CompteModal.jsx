import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Modal } from '../components/ui';
import { apiErr } from '../utils';

export default function CompteModal({ onClose, onSaved }) {
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({ clientId: '', typeCompte: 'COURANT' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { api.get('/clients').then(r => setClients(r.data.filter(c => c.statut === 'ACTIF'))); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try { await api.post('/comptes', form); toast.success('Compte ouvert avec succès'); onSaved(); }
    catch (err) { toast.error(apiErr(err)); }
    finally { setSaving(false); }
  };

  return (
    <Modal title="Ouvrir un compte" onClose={onClose} footer={<>
      <button className="btn btn-outline" onClick={onClose}>Annuler</button>
      <button form="compte-form" type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Ouverture...' : 'Ouvrir le compte'}</button>
    </>}>
      <form id="compte-form" onSubmit={handleSubmit}>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Client *</label>
            <select className="form-select" value={form.clientId} onChange={e => setForm(p => ({ ...p, clientId: Number(e.target.value) }))} required>
              <option value="">Sélectionner un client</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.nom} {c.prenom} — {c.cin}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Type de compte *</label>
            <select className="form-select" value={form.typeCompte} onChange={e => setForm(p => ({ ...p, typeCompte: e.target.value }))}>
              <option value="COURANT">Courant</option>
              <option value="EPARGNE">Épargne</option>
              <option value="PROFESSIONNEL">Professionnel</option>
            </select>
          </div>
        </div>
      </form>
    </Modal>
  );
}
