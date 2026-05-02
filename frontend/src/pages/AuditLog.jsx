import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function AuditLog() {
  const [audits, setAudits] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = (p = 0) => {
    setLoading(true);
    api.get(`/audit?page=${p}&size=15`).then(r => {
      setAudits(r.data.content);
      setTotalPages(r.data.totalPages);
      setPage(r.data.currentPage);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <>
      <div className="page-header">
        <div><h1 className="page-title">Journal d'audit</h1><p className="page-subtitle">Traçabilité des opérations du système</p></div>
      </div>
      <div className="page-content">
        {loading ? <div className="loading"><div className="spinner"></div></div> : (
          <>
            <div className="table-container">
              <table>
                <thead><tr><th>ID</th><th>Date</th><th>Action</th><th>Détails</th><th>Utilisateur</th></tr></thead>
                <tbody>
                  {audits.map(a => (
                    <tr key={a.id}>
                      <td>#{a.id}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{new Date(a.dateAction).toLocaleString('fr-FR')}</td>
                      <td><span className="badge badge-info">{a.action}</span></td>
                      <td style={{ maxWidth: 400, overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.details || '—'}</td>
                      <td>{a.utilisateurNom || '—'}</td>
                    </tr>
                  ))}
                  {!audits.length && <tr><td colSpan={5}><div className="empty-state"><p>Aucune entrée d'audit</p></div></td></tr>}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="pagination">
                <button disabled={page === 0} onClick={() => load(page - 1)}>Précédent</button>
                <span>Page {page + 1} / {totalPages}</span>
                <button disabled={page >= totalPages - 1} onClick={() => load(page + 1)}>Suivant</button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
