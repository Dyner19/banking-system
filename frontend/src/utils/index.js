import { Clock, CheckCircle, XCircle, RefreshCw, TrendingUp, TrendingDown, ArrowLeftRight } from 'lucide-react';

// ─── Formatters ───────────────────────────────────────────────────────────────
export const fmt   = (n) => Number(n || 0).toLocaleString('fr-MA', { minimumFractionDigits: 2 });
export const date  = (d) => new Date(d).toLocaleDateString('fr-FR');
export const datetime = (d) => new Date(d).toLocaleString('fr-FR');
export const timeAgo = (d) => {
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60) return "À l'instant";
  if (s < 3600) return `Il y a ${Math.floor(s / 60)} min`;
  if (s < 86400) return `Il y a ${Math.floor(s / 3600)}h`;
  return `Il y a ${Math.floor(s / 86400)}j`;
};

// ─── Constantes ───────────────────────────────────────────────────────────────
export const STAFF_ROLES = ['ADMIN', 'AGENT_BANCAIRE', 'CHEF_AGENCE'];

export const ROLE_LABELS = {
  ADMIN: 'Administrateur', AGENT_BANCAIRE: 'Agent Bancaire',
  CHEF_AGENCE: "Chef d'Agence", CLIENT: 'Client',
};

export const ROLE_BADGE = {
  ADMIN: 'badge-danger', AGENT_BANCAIRE: 'badge-info',
  CHEF_AGENCE: 'badge-warning', CLIENT: 'badge-neutral',
};

export const STATUT_CLIENT_BADGE = {
  ACTIF: 'badge-success', SUSPENDU: 'badge-warning', DESACTIVE: 'badge-danger',
};

export const STATUT_COMPTE_BADGE = {
  ACTIF: 'badge-success', BLOQUE: 'badge-danger', CLOTURE: 'badge-neutral',
};

export const TYPE_TX_BADGE = {
  DEPOT: 'badge-success', RETRAIT: 'badge-danger', VIREMENT: 'badge-info',
};

export const STATUT_DEMANDE = {
  SOUMISE:  { label: 'En attente', color: 'var(--warning)',  bg: 'var(--warning-light)',  Icon: Clock },
  EN_COURS: { label: 'En cours',   color: 'var(--info)',     bg: 'var(--info-light)',     Icon: RefreshCw },
  VALIDEE:  { label: 'Validée',    color: 'var(--success)',  bg: 'var(--success-light)',  Icon: CheckCircle },
  REFUSEE:  { label: 'Refusée',    color: 'var(--danger)',   bg: 'var(--danger-light)',   Icon: XCircle },
};

export const TYPE_TX = {
  DEPOT:    { Icon: TrendingUp,      color: 'var(--success)', bg: 'var(--success-light)' },
  RETRAIT:  { Icon: TrendingDown,    color: 'var(--danger)',  bg: 'var(--danger-light)'  },
  VIREMENT: { Icon: ArrowLeftRight,  color: 'var(--primary)', bg: 'var(--primary-light)' },
};

// ─── Helper ────────────────────────────────────────────────────────────────────
export const apiErr = (err) =>
  err?.response?.data?.message || Object.values(err?.response?.data || {})[0] || 'Erreur';
