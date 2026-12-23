import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../lib/apiClient';

const COMPLIANCE_DOCS = [
  {
    id: 'cpcb',
    title: 'CPCB PWM Rules 2022 Compliance Pack',
    authority: 'Central Pollution Control Board, India',
    code: 'RDV-CPCB-2022',
    badge: 'Plastic-Ban Exempt',
  },
  {
    id: 'cipet',
    title: 'CIPET Biodegradability Test Certificate',
    authority: 'Central Institute of Petrochemicals Eng. & Tech.',
    code: 'RDV-CIPET-ISO17088',
    badge: '90–180 Day Compost',
  },
  {
    id: 'fda',
    title: 'US FDA 21 CFR 176.170 Food Contact Report',
    authority: 'Direct Hot & Fatty Food Contact Standard',
    code: 'RDV-FDA-CFR176',
    badge: 'PFAS Free',
  },
  {
    id: 'gst',
    title: 'GST Registration & Vendor Empanelment Sheet',
    authority: 'GSTIN: 27AVPPT8792E1ZN (Maharashtra)',
    code: 'RDV-GST-NAGPUR',
    badge: 'ITC Eligible',
  },
];

export default function DashboardPage({ onNavigatePage, onOpenSampleKit }) {
  const { user, isAdmin, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview'); // overview | inquiries | samples | compliance | security
  const [overview, setOverview] = useState(null);
  const [inquiries, setInquiries] = useState([]);
  const [samples, setSamples] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [health, setHealth] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadWorkspaceData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ovRes, inqRes, smpRes, hlthRes] = await Promise.all([
        apiClient.get('/dashboard/overview'),
        apiClient.get(`/dashboard/inquiries?status=${encodeURIComponent(statusFilter)}&search=${encodeURIComponent(searchQuery)}`),
        apiClient.get('/dashboard/samples'),
        apiClient.get('/health'),
      ]);
      setOverview(ovRes.data);
      setInquiries(inqRes.data || []);
      setSamples(smpRes.data || []);
      setHealth(hlthRes);

      if (isAdmin) {
        const logRes = await apiClient.get('/dashboard/audit-logs');
        setAuditLogs(logRes.data || []);
      }
    } catch (err) {
      setError(err.message || 'Unable to load workspace data.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, statusFilter, searchQuery]);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  const handleInquiryStatus = async (id, status) => {
    try {
      await apiClient.patch(`/dashboard/inquiries/${encodeURIComponent(id)}`, { status });
      showToast(`Updated RFQ ${id} → ${status}`);
      loadWorkspaceData();
    } catch (err) {
      showToast(err.message || 'Failed to update status.');
    }
  };

  const handleSampleStatus = async (id, status) => {
    try {
      await apiClient.patch(`/dashboard/samples/${encodeURIComponent(id)}`, { status });
      showToast(`Updated sample ${id} → ${status}`);
      loadWorkspaceData();
    } catch (err) {
      showToast(err.message || 'Failed to update status.');
    }
  };

  const handleSignOut = async () => {
    await logout();
    if (onNavigatePage) onNavigatePage('home');
  };

  const navTabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'inquiries', label: 'Wholesale RFQs', icon: '📄' },
    { id: 'samples', label: 'Sample Requests', icon: '📦' },
    { id: 'compliance', label: 'Compliance Vault', icon: '🛡️' },
    { id: 'security', label: 'Security & API', icon: '🔐' },
  ];

  return (
    <div className="dash-shell">
      {/* Sidebar */}
      <aside className="dash-sidebar" aria-label="Workspace navigation">
        <div>
          <div className="dash-sidebar-label">RDV Workspace</div>
          <nav className="dash-nav-list">
            {navTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`dash-nav-btn ${activeTab === tab.id ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>

          <div style={{ height: 1, background: 'var(--saas-line)', margin: '18px 6px' }} />

          <div className="dash-sidebar-label">Quick Actions</div>
          <div className="dash-nav-list">
            <button type="button" className="dash-nav-btn" onClick={() => onOpenSampleKit?.()}>
              <span>➕</span>
              <span>New Sample Kit</span>
            </button>
            <button type="button" className="dash-nav-btn" onClick={() => onNavigatePage('contact')}>
              <span>✉️</span>
              <span>Submit New RFQ</span>
            </button>
            <button type="button" className="dash-nav-btn" onClick={() => onNavigatePage('products')}>
              <span>🛍️</span>
              <span>Browse Catalog</span>
            </button>
          </div>
        </div>

        <div className="dash-role-box">
          <span className={`dash-role-badge ${isAdmin ? 'role-admin' : ''}`}>
            {isAdmin ? '★ Admin Scope' : 'Buyer Scope'}
          </span>
          <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--saas-ink)' }}>
            {user?.fullName}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--saas-muted)', marginBottom: 10, wordBreak: 'break-all' }}>
            {user?.email}
          </div>
          <button
            type="button"
            className="saas-btn saas-btn-outline"
            style={{ width: '100%', padding: '7px 12px', fontSize: '0.8rem' }}
            onClick={handleSignOut}
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dash-main">
        <div className="dash-topbar">
          <div>
            <h1 className="dash-title">
              {navTabs.find((t) => t.id === activeTab)?.label}
            </h1>
            <p className="dash-subtitle">
              {isAdmin
                ? 'Organization-wide visibility across all RFQs, sample dispatches, and audit logs.'
                : 'Scoped buyer workspace showing your submitted RFQs, sample kits, and compliance pack.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="saas-btn saas-btn-outline" onClick={loadWorkspaceData}>
              ↻ Refresh
            </button>
            <button type="button" className="saas-btn saas-btn-primary" onClick={() => onOpenSampleKit?.()}>
              + Request Sample Kit
            </button>
          </div>
        </div>

        {toast && (
          <div className="auth-alert auth-alert-success" role="status">
            {toast}
          </div>
        )}
        {error && (
          <div className="auth-alert auth-alert-error" role="alert">
            {error}
          </div>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <>
            <div className="dash-kpi-grid">
              <div className="saas-kpi-card">
                <span className="saas-kpi-label">Total RFQs</span>
                <span className="saas-kpi-val">{overview?.totalInquiries ?? '—'}</span>
              </div>
              <div className="saas-kpi-card">
                <span className="saas-kpi-label">Open Inquiries</span>
                <span className="saas-kpi-val" style={{ color: 'var(--coral-dark)' }}>
                  {overview?.openInquiries ?? '—'}
                </span>
              </div>
              <div className="saas-kpi-card">
                <span className="saas-kpi-label">Pending Samples</span>
                <span className="saas-kpi-val" style={{ color: '#B45309' }}>
                  {overview?.pendingSamples ?? '—'}
                </span>
              </div>
              <div className="saas-kpi-card">
                <span className="saas-kpi-label">Active SKUs</span>
                <span className="saas-kpi-val" style={{ color: 'var(--forest-green)' }}>
                  {overview?.catalogCount ?? '—'}
                </span>
              </div>
            </div>

            <div className="dash-panel">
              <div className="dash-panel-header">
                <h2 className="dash-panel-title">Recent Security &amp; Activity Feed</h2>
                <span className="status-pill status-fulfilled">
                  {health?.status === 'healthy' ? 'API Healthy' : 'Checking'}
                </span>
              </div>
              <div className="dash-table-wrap">
                {loading ? (
                  <div className="dash-empty">Loading activity feed...</div>
                ) : (overview?.recentActivity || []).length === 0 ? (
                  <div className="dash-empty">No recent activity recorded yet. Submit an RFQ or sample kit to see live entries!</div>
                ) : (
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Action</th>
                        <th>Actor</th>
                        <th>Resource</th>
                        <th>Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overview.recentActivity.map((log) => (
                        <tr key={log.id}>
                          <td><strong>{log.action}</strong></td>
                          <td>{log.actor_email}</td>
                          <td><code>{log.resource || '—'}</code></td>
                          <td>{new Date(log.created_at).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </>
        )}

        {/* INQUIRIES TAB */}
        {activeTab === 'inquiries' && (
          <div className="dash-panel">
            <div className="dash-panel-header">
              <h2 className="dash-panel-title">Wholesale RFQ Queue ({inquiries.length})</h2>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input
                  type="text"
                  className="auth-input"
                  style={{ width: 220, padding: '7px 12px', fontSize: '0.83rem' }}
                  placeholder="Search business or ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <select
                  className="dash-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="quoted">Quoted</option>
                  <option value="fulfilled">Fulfilled</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
            <div className="dash-table-wrap">
              {loading ? (
                <div className="dash-empty">Loading inquiries...</div>
              ) : inquiries.length === 0 ? (
                <div className="dash-empty">
                  <p style={{ marginBottom: 12 }}>No wholesale inquiries match this scope/filter yet.</p>
                  <button type="button" className="saas-btn saas-btn-primary" onClick={() => onNavigatePage('contact')}>
                    Submit a Wholesale Inquiry
                  </button>
                </div>
              ) : (
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Business</th>
                      <th>Contact</th>
                      <th>Category</th>
                      <th>Volume</th>
                      <th>Status</th>
                      {isAdmin && <th>Update</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {inquiries.map((inq) => (
                      <tr key={inq.id}>
                        <td><code>{inq.id}</code></td>
                        <td><strong>{inq.business_name}</strong><div style={{ fontSize: '0.74rem', color: 'var(--saas-muted)' }}>{inq.city}</div></td>
                        <td>{inq.full_name}<div style={{ fontSize: '0.74rem', color: 'var(--saas-muted)' }}>{inq.phone}</div></td>
                        <td>{inq.product_category}</td>
                        <td>{inq.order_volume}</td>
                        <td><span className={`status-pill status-${inq.status}`}>{inq.status}</span></td>
                        {isAdmin && (
                          <td>
                            <select
                              className="dash-select"
                              value={inq.status}
                              onChange={(e) => handleInquiryStatus(inq.id, e.target.value)}
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="quoted">Quoted</option>
                              <option value="fulfilled">Fulfilled</option>
                              <option value="archived">Archived</option>
                            </select>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* SAMPLES TAB */}
        {activeTab === 'samples' && (
          <div className="dash-panel">
            <div className="dash-panel-header">
              <h2 className="dash-panel-title">Commercial Sample Kit Requests ({samples.length})</h2>
            </div>
            <div className="dash-table-wrap">
              {loading ? (
                <div className="dash-empty">Loading sample requests...</div>
              ) : samples.length === 0 ? (
                <div className="dash-empty">
                  <p style={{ marginBottom: 12 }}>No sample kit requests yet.</p>
                  <button type="button" className="saas-btn saas-btn-primary" onClick={() => onOpenSampleKit?.()}>
                    Request Your First Sample Kit
                  </button>
                </div>
              ) : (
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Contact</th>
                      <th>Venue / City</th>
                      <th>Items</th>
                      <th>Status</th>
                      {isAdmin && <th>Update</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {samples.map((smp) => (
                      <tr key={smp.id}>
                        <td><code>{smp.id}</code></td>
                        <td><strong>{smp.contact_name}</strong><div style={{ fontSize: '0.74rem', color: 'var(--saas-muted)' }}>{smp.phone}</div></td>
                        <td>{smp.business_name || smp.establishment_type}<div style={{ fontSize: '0.74rem', color: 'var(--saas-muted)' }}>{smp.city}</div></td>
                        <td>{Array.isArray(smp.items) ? `${smp.items.length} items` : 'Assorted Kit'}</td>
                        <td><span className={`status-pill status-${smp.status}`}>{smp.status}</span></td>
                        {isAdmin && (
                          <td>
                            <select
                              className="dash-select"
                              value={smp.status}
                              onChange={(e) => handleSampleStatus(smp.id, e.target.value)}
                            >
                              <option value="pending">Pending</option>
                              <option value="packed">Packed</option>
                              <option value="dispatched">Dispatched</option>
                              <option value="delivered">Delivered</option>
                            </select>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* COMPLIANCE VAULT TAB */}
        {activeTab === 'compliance' && (
          <div className="dash-panel">
            <div className="dash-panel-header">
              <h2 className="dash-panel-title">Regulatory &amp; Compliance Document Vault</h2>
              <span className="status-pill status-fulfilled">Audit Ready</span>
            </div>
            <div className="vault-grid">
              {COMPLIANCE_DOCS.map((doc) => (
                <div key={doc.id} className="vault-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <code style={{ fontSize: '0.72rem', color: 'var(--saas-muted)' }}>{doc.code}</code>
                    <span className="status-pill status-fulfilled">{doc.badge}</span>
                  </div>
                  <strong style={{ fontSize: '0.96rem', color: 'var(--saas-ink)' }}>{doc.title}</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--saas-muted)' }}>{doc.authority}</span>
                  <a
                    href={`https://wa.me/918378965139?text=${encodeURIComponent(`Hello RDV, please send the certified PDF copy of ${doc.title} (${doc.code}).`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="saas-btn saas-btn-outline"
                    style={{ marginTop: 'auto', fontSize: '0.8rem', padding: '8px 12px' }}
                  >
                    Request Certified Copy →
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECURITY & API TAB */}
        {activeTab === 'security' && (
          <>
            <div className="dash-panel">
              <div className="dash-panel-header">
                <h2 className="dash-panel-title">Active Security Controls</h2>
                <span className="status-pill status-fulfilled">
                  {health?.database || 'Connected'}
                </span>
              </div>
              <div className="security-status-grid">
                <div className="security-check-card">
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#166534', textTransform: 'uppercase' }}>HTTP Headers</div>
                  <strong style={{ fontSize: '0.92rem' }}>{health?.security?.headers || 'Helmet CSP'}</strong>
                </div>
                <div className="security-check-card">
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#166534', textTransform: 'uppercase' }}>Rate Limiting</div>
                  <strong style={{ fontSize: '0.92rem' }}>{health?.security?.rateLimiting || 'Active'}</strong>
                </div>
                <div className="security-check-card">
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#166534', textTransform: 'uppercase' }}>Session Auth</div>
                  <strong style={{ fontSize: '0.92rem' }}>{health?.security?.auth || 'HttpOnly + scrypt'}</strong>
                </div>
                <div className="security-check-card">
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#166534', textTransform: 'uppercase' }}>Input Validation</div>
                  <strong style={{ fontSize: '0.92rem' }}>{health?.security?.validation || 'Zod Strict Schemas'}</strong>
                </div>
              </div>
            </div>

            {isAdmin ? (
              <div className="dash-panel">
                <div className="dash-panel-header">
                  <h2 className="dash-panel-title">Security Audit Log (Admin Only)</h2>
                </div>
                <div className="dash-table-wrap">
                  {auditLogs.length === 0 ? (
                    <div className="dash-empty">No audit events recorded yet.</div>
                  ) : (
                    <table className="dash-table">
                      <thead>
                        <tr>
                          <th>Event</th>
                          <th>Actor</th>
                          <th>Role</th>
                          <th>Resource</th>
                          <th>IP</th>
                          <th>Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {auditLogs.map((entry) => (
                          <tr key={entry.id}>
                            <td><strong>{entry.action}</strong></td>
                            <td>{entry.actor_email}</td>
                            <td><span className="status-pill status-contacted">{entry.actor_role}</span></td>
                            <td><code>{entry.resource || '—'}</code></td>
                            <td><code>{entry.ip}</code></td>
                            <td>{new Date(entry.created_at).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            ) : (
              <div className="dash-panel">
                <div className="dash-empty">
                  Full organization-wide audit logs are restricted to <strong>Admin</strong> accounts via server-side RBAC enforcement.
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
