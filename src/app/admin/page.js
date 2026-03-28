'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import '../../styles/globals.css';
import '../../styles/admin.css';

export default function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [enrolments, setEnrolments] = useState([]);
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('all');
  const [sortKey, setSortKey] = useState('date');
  const [sortDir, setSortDir] = useState(-1);
  const usernameRef = useRef();
  const passwordRef = useRef();

  // Check session on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('smartcamp_admin') === 'true') {
      setLoggedIn(true);
    }
  }, []);

  // Fetch enrolments when logged in
  const fetchEnrolments = useCallback(async () => {
    try {
      const res = await fetch('/api/enrollments');
      const data = await res.json();
      setEnrolments(data);
    } catch { setEnrolments([]); }
  }, []);

  useEffect(() => {
    if (loggedIn) fetchEnrolments();
  }, [loggedIn, fetchEnrolments]);

  // Login handler
  function handleLogin(e) {
    e.preventDefault();
    const user = usernameRef.current.value.trim();
    const pass = passwordRef.current.value;
    if (user === 'admin' && pass === 'admin123') {
      sessionStorage.setItem('smartcamp_admin', 'true');
      setLoginError('');
      setLoggedIn(true);
    } else {
      setLoginError('Invalid username or password');
      passwordRef.current.value = '';
      passwordRef.current.focus();
    }
  }

  function handleLogout() {
    sessionStorage.removeItem('smartcamp_admin');
    setLoggedIn(false);
    setLoginError('');
  }

  // Delete single
  async function handleDelete(id) {
    if (!confirm('Delete this enrolment record?')) return;
    await fetch(`/api/enrollments/${id}`, { method: 'DELETE' });
    fetchEnrolments();
  }

  // Clear all
  async function handleClearAll() {
    if (!confirm('Are you sure you want to delete ALL enrolment records? This cannot be undone.')) return;
    await fetch('/api/enrollments/clear', { method: 'DELETE' });
    fetchEnrolments();
  }

  // Export CSV
  function handleExport() {
    if (enrolments.length === 0) { alert('No enrolments to export.'); return; }
    const headers = ['Child Name', 'Age', 'Parent Name', 'Email', 'Phone', 'Batch', 'Date'];
    const rows = enrolments.map(e => [e.childName, e.childAge, e.parentName, e.email, e.phone, e.batch, e.date]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${(v || '').toString().replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartcamp_enrolments_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // View detail modal
  const [detailEntry, setDetailEntry] = useState(null);

  // Escape HTML
  function esc(str) { return str || ''; }

  function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ' ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }

  // Filtered + sorted data
  const filtered = enrolments
    .filter(e => {
      const s = search.toLowerCase();
      const matchSearch = !s ||
        (e.childName || '').toLowerCase().includes(s) ||
        (e.parentName || '').toLowerCase().includes(s) ||
        (e.email || '').toLowerCase().includes(s) ||
        (e.phone || '').includes(s);
      const matchBatch = batchFilter === 'all' || e.batch === batchFilter;
      return matchSearch && matchBatch;
    })
    .sort((a, b) => {
      let va = a[sortKey] || '';
      let vb = b[sortKey] || '';
      if (sortKey === 'childAge') { va = +va; vb = +vb; }
      else if (sortKey === 'date') { va = new Date(va); vb = new Date(vb); }
      else { va = va.toString().toLowerCase(); vb = vb.toString().toLowerCase(); }
      if (va < vb) return -1 * sortDir;
      if (va > vb) return 1 * sortDir;
      return 0;
    });

  // Stats
  const totalEnrolments = enrolments.length;
  const weekdayCount = enrolments.filter(e => e.batch === 'weekday').length;
  const weekendCount = enrolments.filter(e => e.batch === 'weekend').length;
  const spotsLeft = Math.max(0, 18 - totalEnrolments);

  function handleSort(key) {
    if (sortKey === key) setSortDir(d => d * -1);
    else { setSortKey(key); setSortDir(1); }
  }

  // LOGIN SCREEN
  if (!loggedIn) {
    return (
      <div className="login-screen" style={{display:'flex'}}>
        <div className="login-card">
          <div className="login-logo">
            <img src="/logo.svg" alt="SmartCamp" className="logo-img" style={{width:'60px',height:'60px'}} />
          </div>
          <h2>Admin Portal</h2>
          <p className="login-sub">Sign in to manage enrolments</p>
          <form onSubmit={handleLogin}>
            <div className="login-field">
              <label htmlFor="username">Username</label>
              <input type="text" id="username" ref={usernameRef} required placeholder="Enter username" autoComplete="username" />
            </div>
            <div className="login-field">
              <label htmlFor="password">Password</label>
              <div className="password-wrap">
                <input type={showPass ? 'text' : 'password'} id="password" ref={passwordRef} required placeholder="Enter password" autoComplete="current-password" />
                <button type="button" className="toggle-pass" onClick={() => setShowPass(!showPass)} aria-label="Show password">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
              </div>
            </div>
            {loginError && <p className="login-error">{loginError}</p>}
            <button type="submit" className="btn btn-primary btn-full">Sign In</button>
          </form>
        </div>
      </div>
    );
  }

  // DASHBOARD
  return (
    <div className="dashboard" style={{display:'block'}}>
      {/* Top bar */}
      <header className="admin-header">
        <div className="container admin-header-inner">
          <Link href="/" className="logo">
            <img src="/logo.svg" alt="SmartCamp" className="logo-img" /> SmartCamp
            <span className="admin-badge">Admin</span>
          </Link>
          <div className="admin-actions">
            <span className="admin-user">&#128100; admin</span>
            <button className="btn btn-small btn-outline" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </header>

      {/* Stats */}
      <section className="admin-stats">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-box" style={{'--sb':'#FF6B6B'}}>
              <span className="stat-box-icon">&#128101;</span>
              <div><span className="stat-box-num">{totalEnrolments}</span><span className="stat-box-label">Total Enrolments</span></div>
            </div>
            <div className="stat-box" style={{'--sb':'#A78BFA'}}>
              <span className="stat-box-icon">&#128218;</span>
              <div><span className="stat-box-num">{weekdayCount}</span><span className="stat-box-label">Weekday Batch</span></div>
            </div>
            <div className="stat-box" style={{'--sb':'#FECA57'}}>
              <span className="stat-box-icon">&#127752;</span>
              <div><span className="stat-box-num">{weekendCount}</span><span className="stat-box-label">Weekend Batch</span></div>
            </div>
            <div className="stat-box" style={{'--sb':'#26DE81'}}>
              <span className="stat-box-icon">&#127919;</span>
              <div><span className="stat-box-num">{spotsLeft}</span><span className="stat-box-label">Spots Remaining</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <section className="admin-toolbar">
        <div className="container toolbar-inner">
          <h2>Enrolment Records</h2>
          <div className="toolbar-actions">
            <div className="search-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="text" placeholder="Search by name, email..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="filter-select" value={batchFilter} onChange={e => setBatchFilter(e.target.value)}>
              <option value="all">All Batches</option>
              <option value="weekday">Weekday</option>
              <option value="weekend">Weekend</option>
            </select>
            <button className="btn btn-small" onClick={handleExport}>&#128229; Export CSV</button>
            <button className="btn btn-small" style={{background:'var(--coral)'}} onClick={handleClearAll}>&#128465; Clear All</button>
          </div>
        </div>
      </section>

      {/* Table */}
      <section className="admin-table-section">
        <div className="container">
          {filtered.length > 0 ? (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>#</th>
                    {[['childName',"Child's Name"],['childAge','Age'],['parentName','Parent']].map(([key,label]) => (
                      <th key={key} className={`sortable${sortKey===key?' sorted':''}`} onClick={() => handleSort(key)}>
                        {label} <span className="sort-arrow">{sortKey===key?(sortDir===1?'▲':'▼'):''}</span>
                      </th>
                    ))}
                    <th>Email</th>
                    <th>Phone</th>
                    <th className={`sortable${sortKey==='batch'?' sorted':''}`} onClick={() => handleSort('batch')}>
                      Batch <span className="sort-arrow">{sortKey==='batch'?(sortDir===1?'▲':'▼'):''}</span>
                    </th>
                    <th className={`sortable${sortKey==='date'?' sorted':''}`} onClick={() => handleSort('date')}>
                      Date <span className="sort-arrow">{sortKey==='date'?(sortDir===1?'▲':'▼'):''}</span>
                    </th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((e, i) => (
                    <tr key={e.id}>
                      <td style={{color:'#bbb',fontWeight:800}}>{i+1}</td>
                      <td><strong>{esc(e.childName)}</strong></td>
                      <td>{esc(e.childAge)}</td>
                      <td>{esc(e.parentName)}</td>
                      <td>{esc(e.email)}</td>
                      <td>{esc(e.phone)}</td>
                      <td><span className={`batch-pill ${e.batch}`}>{e.batch === 'weekday' ? 'Weekday' : 'Weekend'}</span></td>
                      <td className="date-cell">{formatDate(e.date)}</td>
                      <td>
                        <button className="action-btn" onClick={() => setDetailEntry(e)} title="View">&#128065;</button>
                        <button className="action-btn delete" onClick={() => handleDelete(e.id)} title="Delete">&#128465;</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state" style={{display:'block'}}>
              <span className="empty-icon">&#128203;</span>
              <h3>No enrolments yet</h3>
              <p>Enrolments submitted on the main site will appear here.</p>
            </div>
          )}
        </div>
      </section>

      {/* Detail Modal */}
      {detailEntry && (
        <div className="detail-modal open" onClick={e => { if (e.target === e.currentTarget) setDetailEntry(null); }}>
          <div className="detail-modal-content">
            <button className="detail-close" onClick={() => setDetailEntry(null)}>&times;</button>
            <h3 style={{marginBottom:'20px',textAlign:'center'}}>Enrolment Details</h3>
            <div className="detail-row"><span className="detail-label">Child&apos;s Name</span><span className="detail-value">{esc(detailEntry.childName)}</span></div>
            <div className="detail-row"><span className="detail-label">Age</span><span className="detail-value">{esc(detailEntry.childAge)} years</span></div>
            <div className="detail-row"><span className="detail-label">Parent&apos;s Name</span><span className="detail-value">{esc(detailEntry.parentName)}</span></div>
            <div className="detail-row"><span className="detail-label">Email</span><span className="detail-value">{esc(detailEntry.email)}</span></div>
            <div className="detail-row"><span className="detail-label">Phone</span><span className="detail-value">{esc(detailEntry.phone)}</span></div>
            <div className="detail-row"><span className="detail-label">Batch</span><span className="detail-value"><span className={`batch-pill ${detailEntry.batch}`}>{detailEntry.batch === 'weekday' ? 'Weekday' : 'Weekend'}</span></span></div>
            <div className="detail-row"><span className="detail-label">Enrolled On</span><span className="detail-value">{formatDate(detailEntry.date)}</span></div>
          </div>
        </div>
      )}
    </div>
  );
}
