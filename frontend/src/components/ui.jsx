import { useState } from 'react';
import { X, Copy, CheckCircle } from 'lucide-react';

/** En-tête de page : titre + sous-titre + bouton d'action */
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="page-header">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/** Spinner de chargement */
export function Spinner() {
  return <div className="loading"><div className="spinner" /></div>;
}

/** Etat vide d'une liste */
export function EmptyRow({ colSpan, message = 'Aucune donnée' }) {
  return (
    <tr><td colSpan={colSpan}>
      <div className="empty-state"><p>{message}</p></div>
    </td></tr>
  );
}

/** Modale générique avec overlay, header, body et footer */
export function Modal({ title, onClose, children, footer, titleStyle }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header" style={titleStyle}>
          <h2 className="modal-title">{title}</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        {children}
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

/** Bouton de copie avec feedback visuel */
export function CopyBtn({ value, label }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: copied ? 'var(--success)' : 'var(--text-muted)' }}>
      {copied ? <><CheckCircle size={14} /> Copié</> : <><Copy size={14} /> {label || 'Copier'}</>}
    </button>
  );
}

/** Ligne de détail label/value */
export function DetailItem({ label, children }) {
  return (
    <div className="detail-item">
      <div className="detail-label">{label}</div>
      <div className="detail-value">{children}</div>
    </div>
  );
}

/** Boutons d'action groupés */
export function Actions({ children }) {
  return <div style={{ display: 'flex', gap: 6 }}>{children}</div>;
}

/** Badge générique */
export function Badge({ className, children }) {
  return <span className={`badge ${className}`}>{children}</span>;
}
