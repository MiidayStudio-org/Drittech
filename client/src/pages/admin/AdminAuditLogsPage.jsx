import React, { useState, useEffect } from 'react';
import { ShieldCheck, Lock } from 'lucide-react';
import apiClient from '../../services/apiClient';
import './Admin.scss';

export const AdminAuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        const res = await apiClient.get('/admin/audit-logs');
        if (res.success) {
          setLogs(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return (
    <div className="admin-page">
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 style={{ margin: 0 }}>System & Clinical Security Audit Trail</h4>
            <p className="text-muted" style={{ fontSize: '0.8125rem' }}>
              Append-only, SHA-256 hash-chained audit logs with before/after JSON diffs
            </p>
          </div>
          <span className="badge badge--completed">
            <Lock size={12} /> Hash-Chained Immutable
          </span>
        </div>

        <div className="table-responsive">
          <table className="cf-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Actor</th>
                <th>Role</th>
                <th>Action</th>
                <th>Resource</th>
                <th>Hash Chain</th>
                <th>Diff</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-muted">Loading audit trail...</td>
                </tr>
              ) : logs.length > 0 ? (
                logs.map((log) => {
                  const hasDiff = !!(log.before || log.after);
                  const isExpanded = expandedId === log._id;
                  return (
                    <React.Fragment key={log._id}>
                      <tr>
                        <td>
                          <span className="font-mono text-muted" style={{ fontSize: '0.75rem' }}>
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                        </td>
                        <td>{log.userId?.name || 'System / Guest'}</td>
                        <td>
                          <span className="badge badge--called" style={{ textTransform: 'capitalize' }}>
                            {log.userRole || log.userId?.role || 'user'}
                          </span>
                        </td>
                        <td>
                          <strong className="font-mono" style={{ fontSize: '0.8125rem' }}>
                            {log.action}
                          </strong>
                        </td>
                        <td>{log.resourceType}</td>
                        <td>
                          <span className="font-mono text-muted" style={{ fontSize: '0.72rem' }} title={log.entryHash || ''}>
                            {log.entryHash ? `${log.entryHash.slice(0, 10)}...` : 'legacy'}
                          </span>
                        </td>
                        <td>
                          {hasDiff ? (
                            <button
                              type="button"
                              onClick={() => setExpandedId(isExpanded ? null : log._id)}
                              style={{
                                background: 'none',
                                border: '1px solid #1E2538',
                                borderRadius: '6px',
                                color: '#60A5FA',
                                padding: '0.25rem 0.5rem',
                                fontSize: '0.75rem',
                                cursor: 'pointer',
                              }}
                            >
                              {isExpanded ? 'Hide Diff' : 'View Diff'}
                            </button>
                          ) : (
                            <span className="text-muted" style={{ fontSize: '0.75rem' }}>-</span>
                          )}
                        </td>
                      </tr>
                      {isExpanded && hasDiff && (
                        <tr>
                          <td colSpan={7} style={{ backgroundColor: '#0D1018', padding: '1rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontFamily: 'monospace', fontSize: '0.75rem' }}>
                              <div>
                                <strong style={{ color: '#F87171', display: 'block', marginBottom: '0.35rem' }}>BEFORE</strong>
                                <pre style={{ margin: 0, whiteSpace: 'pre-wrap', color: '#94A3B8' }}>
                                  {JSON.stringify(log.before, null, 2)}
                                </pre>
                              </div>
                              <div>
                                <strong style={{ color: '#34D399', display: 'block', marginBottom: '0.35rem' }}>AFTER</strong>
                                <pre style={{ margin: 0, whiteSpace: 'pre-wrap', color: '#FFFFFF' }}>
                                  {JSON.stringify(log.after, null, 2)}
                                </pre>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-muted">
                    No audit log records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
