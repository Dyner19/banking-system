import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, KeyRound, X, CheckCircle } from 'lucide-react';
import api from '../api/axios';
import novaBankLogo from '../assets/novabank_logo.png';

// Champ mot de passe avec bouton show/hide
function PwdInput({ value, onChange, placeholder, style }) {
  const [show, setShow] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <input className="form-input" type={show ? 'text' : 'password'} placeholder={placeholder} value={value} onChange={onChange} required style={{ paddingRight: 44, ...style }} />
      <button type="button" onClick={() => setShow(s => !s)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

function ForgotPasswordModal({ onClose }) {
  const [step, setStep] = useState(1);
  const [login, setLogin] = useState('');
  const [nouveauMdp, setNouveauMdp] = useState('');
  const [confirmMdp, setConfirmMdp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    if (nouveauMdp.length < 6) { setError('Le mot de passe doit contenir au moins 6 caractères'); return; }
    if (nouveauMdp !== confirmMdp) { setError('Les mots de passe ne correspondent pas'); return; }
    setLoading(true);
    try { await api.post('/auth/mot-de-passe-oublie', { login, nouveauMotDePasse: nouveauMdp }); setStep(3); }
    catch (err) { setError(err.response?.data?.message || 'Identifiant introuvable ou erreur serveur'); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: 10, padding: 8, display: 'flex' }}><KeyRound size={20} color="white" /></div>
            <h2 style={{ margin: 0, fontSize: 18, color: '#f1f5f9' }}>Mot de passe oublié</h2>
          </div>
          <button className="btn-icon" onClick={onClose}><X size={20} /></button>
        </div>

        {error && <div className="login-error" style={{ marginBottom: 16 }}>{error}</div>}

        {step === 1 && (
          <form onSubmit={e => { e.preventDefault(); if (!login.trim()) { setError('Veuillez saisir votre identifiant'); return; } setError(''); setStep(2); }}>
            <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 20 }}>Saisissez votre identifiant pour réinitialiser votre mot de passe.</p>
            <div className="form-group"><label className="form-label">Identifiant</label><input className="form-input" placeholder="Votre login" value={login} onChange={e => setLogin(e.target.value)} required /></div>
            <button className="login-btn" type="submit" style={{ marginTop: 8 }}>Continuer</button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleReset}>
            <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 20 }}>Nouveau mot de passe pour <strong style={{ color: '#6366f1' }}>{login}</strong>.</p>
            <div className="form-group"><label className="form-label">Nouveau mot de passe</label><PwdInput value={nouveauMdp} onChange={e => setNouveauMdp(e.target.value)} placeholder="Minimum 6 caractères" /></div>
            <div className="form-group"><label className="form-label">Confirmer</label><input className="form-input" type="password" placeholder="Répétez le mot de passe" value={confirmMdp} onChange={e => setConfirmMdp(e.target.value)} required /></div>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(1)} style={{ flex: 1 }}>Retour</button>
              <button className="login-btn" type="submit" disabled={loading} style={{ flex: 2 }}>{loading ? 'Mise à jour...' : 'Réinitialiser'}</button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <div style={{ color: '#10b981', marginBottom: 16 }}><CheckCircle size={48} /></div>
            <h3 style={{ color: '#f1f5f9', marginBottom: 8 }}>Mot de passe mis à jour !</h3>
            <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 24 }}>Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.</p>
            <button className="login-btn" onClick={onClose}>Fermer</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  const [login, setLogin] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [error, setError] = useState('');
  const [showForgot, setShowForgot] = useState(false);
  const { login: doLogin, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await doLogin(login, motDePasse);
    if (result.success) navigate('/');
    else setError(result.message);
  };

  return (
    <>
      <div className="login-container">
        <div className="login-card">
          <div className="login-logo">
            <img src={novaBankLogo} alt="NovaBank" className="login-logo-img" />
            <h1>NovaBank</h1>
            <p>Connectez-vous à votre espace</p>
          </div>
          {error && <div className="login-error">{error}</div>}
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Identifiant</label>
              <input id="login-username" className="form-input" type="text" placeholder="Entrez votre login" value={login} onChange={e => setLogin(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <PwdInput value={motDePasse} onChange={e => setMotDePasse(e.target.value)} placeholder="Entrez votre mot de passe" style={{ paddingRight: 44 }} />
            </div>
            <div style={{ textAlign: 'right', marginTop: -8, marginBottom: 16 }}>
              <button type="button" id="forgot-password-link" onClick={() => setShowForgot(true)} style={{ background: 'none', border: 'none', color: '#6366f1', fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }}>
                Mot de passe oublié ?
              </button>
            </div>
            <button id="login-submit" className="login-btn" type="submit" disabled={loading}>{loading ? 'Connexion en cours...' : 'Se connecter'}</button>
          </form>
          <p style={{ textAlign: 'center', color: '#64748b', fontSize: 12, marginTop: 24 }}>
            Comptes test : admin / agent1 / chef1 — Mot de passe : password
          </p>
        </div>
      </div>
      {showForgot && <ForgotPasswordModal onClose={() => setShowForgot(false)} />}
    </>
  );
}
