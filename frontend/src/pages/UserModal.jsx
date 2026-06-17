import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Modal } from '../components/ui';
import { apiErr } from '../utils';

export default function UserModal({ user, onClose, onSaved }) {
  const [form, setForm] = useState({ login: user?.login || '', nomComplet: user?.nomComplet || '', role: user?.role || 'AGENT_BANCAIRE', motDePasse: '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (user) await api.put(`/users/${user.id}`, form);
      else await api.post('/users', form);
      toast.success(user ? 'Utilisateur modifié' : 'Utilisateur créé');
      onSaved();
    } catch (err) { toast.error(apiErr(err)); }
    finally { setSaving(false); }
  };

  return (
    <Modal title={user ? "Modifier l'utilisateur" : 'Nouvel utilisateur'} onClose={onClose} footer={<>
      <button className="btn btn-outline" onClick={onClose}>Annuler</button>
      <button form="user-form" type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
    </>}>
      <form id="user-form" onSubmit={handleSubmit}>
        <div className="modal-body">
          <div className="form-group"><label className="form-label">Login *</label><input className="form-input" name="login" value={form.login} onChange={e => setForm(p => ({ ...p, login: e.target.value }))} required disabled={!!user} /></div>
          <div className="form-group"><label className="form-label">Nom complet *</label><input className="form-input" value={form.nomComplet} onChange={e => setForm(p => ({ ...p, nomComplet: e.target.value }))} required /></div>
          <div className="form-group">
            <label className="form-label">Rôle *</label>
            <select className="form-select" value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}>
              <option value="ADMIN">Administrateur</option>
              <option value="AGENT_BANCAIRE">Agent Bancaire</option>
              <option value="CHEF_AGENCE">Chef d'Agence</option>
            </select>
          </div>
          <div className="form-group"><label className="form-label">Mot de passe {user ? '(vide = inchangé)' : '*'}</label><input className="form-input" type="password" value={form.motDePasse} onChange={e => setForm(p => ({ ...p, motDePasse: e.target.value }))} required={!user} /></div>
        </div>
      </form>
    </Modal>
  );
}
