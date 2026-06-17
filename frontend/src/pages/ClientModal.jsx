import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { X, Copy, CheckCircle, Key, User } from 'lucide-react';

// Panneau affiché après création réussie — affiche les credentials une seule fois
function CredentialsPanel({ credentials, onClose }) {
  const [copied, setCopied] = useState({});

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(prev => ({ ...prev, [field]: true }));
      setTimeout(() => setCopied(prev => ({ ...prev, [field]: false })), 2000);
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header" style={{ background: '#f0fdf4', borderRadius: '20px 20px 0 0' }}>
          <div>
            <h2 className="modal-title" style={{ color: '#166534', display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle size={20} color="#16a34a" /> Client créé avec succès
            </h2>
            <p style={{ fontSize: 13, color: '#4b7c59', marginTop: 4 }}>
              Remettez ces identifiants au client — ils ne seront plus affichés après fermeture.
            </p>
          </div>
        </div>
        <div className="modal-body">
          {/* Code client */}
          <div style={{ background: '#f8fafc', borderRadius: 10, padding: '12px 16px', marginBottom: 12, border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>
              Code client (visible dans le profil)
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'monospace', fontSize: 18, fontWeight: 700, color: '#1a56db', letterSpacing: 2 }}>
                {credentials.clientCode}
              </span>
            </div>
          </div>

          {/* Login */}
          <div style={{ background: '#f8fafc', borderRadius: 10, padding: '12px 16px', marginBottom: 12, border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>
              <User size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />Identifiant de connexion
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'monospace', fontSize: 15, fontWeight: 600, color: '#1e293b' }}>
                {credentials.loginGenere}
              </span>
              <button onClick={() => copyToClipboard(credentials.loginGenere, 'login')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied.login ? '#0e9f6e' : '#94a3b8', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                {copied.login ? <><CheckCircle size={14} /> Copié</> : <><Copy size={14} /> Copier</>}
              </button>
            </div>
          </div>

          {/* Mot de passe */}
          <div style={{ background: '#fffbeb', borderRadius: 10, padding: '12px 16px', border: '1px solid #fde68a' }}>
            <div style={{ fontSize: 12, color: '#92400e', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>
              <Key size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />Mot de passe temporaire
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 700, color: '#92400e', letterSpacing: 2 }}>
                {credentials.motDePasseTemporaire}
              </span>
              <button onClick={() => copyToClipboard(credentials.motDePasseTemporaire, 'mdp')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied.mdp ? '#0e9f6e' : '#b45309', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                {copied.mdp ? <><CheckCircle size={14} /> Copié</> : <><Copy size={14} /> Copier</>}
              </button>
            </div>
            <p style={{ fontSize: 12, color: '#92400e', marginTop: 8, opacity: 0.8 }}>
              ⚠️ Le client devra changer ce mot de passe lors de sa première connexion.
            </p>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-primary" onClick={onClose}>Fermer et terminer</button>
        </div>
      </div>
    </div>
  );
}

export default function ClientModal({ client, onClose, onSaved }) {
  const [form, setForm] = useState({
    nom: client?.nom || '', prenom: client?.prenom || '', cin: client?.cin || '',
    telephone: client?.telephone || '', email: client?.email || '', adresse: client?.adresse || '',
  });
  const [saving, setSaving] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (client) {
        await api.put(`/clients/${client.id}`, form);
        toast.success('Client modifié');
        onSaved();
      } else {
        const { data } = await api.post('/clients', form);
        // Afficher les credentials générés avant de fermer
        if (data.loginGenere && data.motDePasseTemporaire) {
          setCreatedCredentials(data);
          onSaved(); // Rafraîchir la liste en fond
        } else {
          toast.success('Client créé');
          onSaved();
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || Object.values(err.response?.data || {})[0] || 'Erreur');
    } finally { setSaving(false); }
  };

  // Afficher le panneau de credentials si disponible
  if (createdCredentials) {
    return <CredentialsPanel credentials={createdCredentials} onClose={onClose} />;
  }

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
            {!client && (
              <div style={{ background: '#eff6ff', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#1e40af', border: '1px solid #bfdbfe' }}>
                ℹ️ Un identifiant et mot de passe de connexion seront <strong>générés automatiquement</strong> et affichés à la création.
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Création...' : client ? 'Enregistrer' : 'Créer le client'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
