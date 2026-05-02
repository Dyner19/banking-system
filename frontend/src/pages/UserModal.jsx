import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';

export default function UserModal({ user, onClose, onSaved }) {
  const [form, setForm] = useState({
    login: user?.login || '', nomComplet: user?.nomComplet || '',
    role: user?.role || 'AGENT_BANCAIRE', motDePasse: '',
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (user) await api.put(`/users/${user.id}`, form);
      else await api.post('/users', form);
      toast.success(user ? 'Utilisateur modifié' : 'Utilisateur créé');
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || Object.values(err.response?.data || {})[0] || 'Erreur');
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{user ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group"><label className="form-label">Login *</label><input className="form-input" name="login" value={form.login} onChange={handleChange} required disabled={!!user} /></div>
            <div className="form-group"><label className="form-label">Nom complet *</label><input className="form-input" name="nomComplet" value={form.nomComplet} onChange={handleChange} required /></div>
            <div className="form-group">
              <label className="form-label">Rôle *</label>
              <select className="form-select" name="role" value={form.role} onChange={handleChange}>
                <option value="ADMIN">Administrateur</option>
                <option value="AGENT_BANCAIRE">Agent Bancaire</option>
                <option value="CHEF_AGENCE">Chef d'Agence</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Mot de passe {user ? '(laisser vide pour ne pas modifier)' : '*'}</label>
              <input className="form-input" name="motDePasse" type="password" value={form.motDePasse} onChange={handleChange} required={!user} />
            </div>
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
