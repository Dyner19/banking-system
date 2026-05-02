import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';

export default function ClientModal({ client, onClose, onSaved }) {
  const [form, setForm] = useState({
    nom: client?.nom || '', prenom: client?.prenom || '', cin: client?.cin || '',
    telephone: client?.telephone || '', email: client?.email || '', adresse: client?.adresse || '',
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (client) await api.put(`/clients/${client.id}`, form);
      else await api.post('/clients', form);
      toast.success(client ? 'Client modifié' : 'Client créé');
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || Object.values(err.response?.data || {})[0] || 'Erreur');
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{client ? 'Modifier le client' : 'Nouveau client'}</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-row">
              <div className="form-group"><label className="form-label">Nom *</label><input className="form-input" name="nom" value={form.nom} onChange={handleChange} required /></div>
              <div className="form-group"><label className="form-label">Prénom *</label><input className="form-input" name="prenom" value={form.prenom} onChange={handleChange} required /></div>
            </div>
            <div className="form-group"><label className="form-label">CIN *</label><input className="form-input" name="cin" value={form.cin} onChange={handleChange} required disabled={!!client} /></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Téléphone</label><input className="form-input" name="telephone" value={form.telephone} onChange={handleChange} /></div>
              <div className="form-group"><label className="form-label">Email</label><input className="form-input" name="email" type="email" value={form.email} onChange={handleChange} /></div>
            </div>
            <div className="form-group"><label className="form-label">Adresse</label><textarea className="form-textarea" name="adresse" value={form.adresse} onChange={handleChange} /></div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
