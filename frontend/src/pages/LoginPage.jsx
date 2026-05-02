import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, User } from 'lucide-react';

export default function LoginPage() {
  const [login, setLogin] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [error, setError] = useState('');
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
    <div className="login-container">
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">🏦</div>
          <h1>Système Bancaire</h1>
          <p>Connectez-vous à votre espace</p>
        </div>

        {error && <div className="login-error">{error}</div>}

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Identifiant</label>
            <input id="login-username" className="form-input" type="text" placeholder="Entrez votre login"
              value={login} onChange={e => setLogin(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Mot de passe</label>
            <input id="login-password" className="form-input" type="password" placeholder="Entrez votre mot de passe"
              value={motDePasse} onChange={e => setMotDePasse(e.target.value)} required />
          </div>
          <button id="login-submit" className="login-btn" type="submit" disabled={loading}>
            {loading ? 'Connexion en cours...' : 'Se connecter'}
          </button>
        </form>

        <p style={{ textAlign: 'center', color: '#64748b', fontSize: '12px', marginTop: '24px' }}>
          Comptes test : admin / agent1 / chef1 — Mot de passe : password
        </p>
      </div>
    </div>
  );
}
