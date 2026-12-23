// client/src/pages/Admin/AdminDashboard.jsx

import React, { useEffect, useRef, useState } from 'react';
import { api } from '../../api/api';
import '../Dashboard/Dashboard.css';
import './Admin.css';

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('stats');

  // Stats State
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Riddles State
  const [riddles, setRiddles] = useState([]);
  const [riddleSearch, setRiddleSearch] = useState('');
  const [riddleCategoryFilter, setRiddleCategoryFilter] = useState('');
  const [riddlesLoading, setRiddlesLoading] = useState(false);
  const [showRiddleModal, setShowRiddleModal] = useState(false);
  const dialogRef = useRef(null);
  const [editingRiddle, setEditingRiddle] = useState(null);
  const [riddleForm, setRiddleForm] = useState({
    question: '', answer: '', category: 'General Knowledge', difficulty: 'Easy', hint: ''
  });

  // Users State
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState('');

  useEffect(()=>{
    if(!showRiddleModal||!dialogRef.current)return;
    const previous=document.activeElement,dialog=dialogRef.current;
    const selectors='button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href]';
    const focusables=()=>Array.from(dialog.querySelectorAll(selectors));
    focusables()[0]?.focus();
    const onKey=(event)=>{
      if(event.key==='Escape'){event.preventDefault();setShowRiddleModal(false);return;}
      if(event.key!=='Tab')return;
      const elements=focusables(),first=elements[0],last=elements[elements.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
    };
    dialog.addEventListener('keydown',onKey);
    return()=>{dialog.removeEventListener('keydown',onKey);if(previous?.isConnected)previous.focus();};
  },[showRiddleModal]);



  useEffect(() => {
    if (activeTab === 'stats') loadStats();
    if (activeTab === 'riddles') loadRiddles();
    if (activeTab === 'users') loadUsers();
  }, [activeTab]);

  async function loadStats() {
    setStatsLoading(true);
    try {
      const data = await api.getAdminStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load admin stats:', err);
    } finally {
      setStatsLoading(false);
    }
  }

  async function loadRiddles() {
    setRiddlesLoading(true);
    try {
      const data = await api.getAdminRiddles({ search: riddleSearch, category: riddleCategoryFilter });
      setRiddles(data.riddles || []);
    } catch (err) {
      console.error('Failed to load admin riddles:', err);
    } finally {
      setRiddlesLoading(false);
    }
  }

  async function loadUsers() {
    setUsersLoading(true);
    try {
      const data = await api.getAdminUsers();
      setUsers(data.users || []);
    } catch (err) {
      console.error('Failed to load admin users:', err);
    } finally {
      setUsersLoading(false);
    }
  }

  // Riddle Form Submit
  async function handleRiddleSubmit(e) {
    e.preventDefault();
    try {
      if (editingRiddle) {
        await api.updateRiddle(editingRiddle._id, riddleForm);
      } else {
        await api.createRiddle(riddleForm);
      }
      setShowRiddleModal(false);
      setEditingRiddle(null);
      setRiddleForm({ question: '', answer: '', category: 'General Knowledge', difficulty: 'Easy', hint: '' });
      loadRiddles();
    } catch (err) {
      alert(err.message || 'Failed to save riddle.');
    }
  }

  async function handleDeleteRiddle(id) {
    if (window.confirm('Are you sure you want to delete this riddle?')) {
      try {
        await api.deleteRiddle(id);
        loadRiddles();
      } catch (err) {
        alert(err.message || 'Failed to delete riddle.');
      }
    }
  }

  function openEditRiddle(riddle) {
    setEditingRiddle(riddle);
    setRiddleForm({
      question: riddle.question,
      answer: riddle.answer,
      category: riddle.category,
      difficulty: riddle.difficulty,
      hint: riddle.hint
    });
    setShowRiddleModal(true);
  }

  async function handleToggleUserActive(userId, currentStatus) {
    if (!window.confirm(currentStatus ? 'Disable this account?' : 'Enable this account?')) return;
    try {
      await api.updateUserRoleOrStatus(userId, { isActive: !currentStatus });
      loadUsers();
    } catch (err) {
      alert(err.message || 'Failed to update user status.');
    }
  }

  async function handleToggleUserRole(userId, currentRole) {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    if (!window.confirm('Change this account’s role to ' + newRole + '?')) return;
    try {
      await api.updateUserRoleOrStatus(userId, { role: newRole });
      loadUsers();
    } catch (err) {
      alert(err.message || 'Failed to update user role.');
    }
  }

  return (
    <div className="container admin-shell">
      <div className="admin-header">
        <div>
          <p className="admin-kicker">PLATFORM MANAGEMENT</p>
          <h1>Admin workspace<span>.</span></h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage riddles, users, and platform analytics.</p>
        </div>
      </div>

      {/* Admin Nav Tabs */}
      <div className="admin-nav">
        <button 
          className={`admin-nav-btn ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          Statistics
        </button>
        <button 
          className={`admin-nav-btn ${activeTab === 'riddles' ? 'active' : ''}`}
          onClick={() => setActiveTab('riddles')}
        >
          Riddle management
        </button>
        <button 
          className={`admin-nav-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          User management
        </button>
      </div>

      {/* 1. STATISTICS TAB */}
      {activeTab === 'stats' && (
        <div>
          {statsLoading ? (
            <div>Loading statistics...</div>
          ) : (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">👥</div>
                  <div className="stat-value">{stats?.totalUsers || 0}</div>
                  <div className="stat-label">Total Users</div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">🧩</div>
                  <div className="stat-value">{stats?.totalRiddles || 0}</div>
                  <div className="stat-label">Total Riddles</div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">🎮</div>
                  <div className="stat-value">{stats?.totalGames || 0}</div>
                  <div className="stat-label">Games Played</div>
                </div>
              </div>

              <div className="dashboard-section" style={{ marginTop: '24px' }}>
                <h2>🔥 Popular Categories</h2>
                <div className="table-scroll"><table className="data-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Games Played</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats?.popularCategories?.map((cat, idx) => (
                      <tr key={idx}>
                        <td><strong>{cat.category}</strong></td>
                        <td>{cat.count} games</td>
                      </tr>
                    ))}
                  </tbody>
                </table></div>
              </div>
            </>
          )}
        </div>
      )}

      {/* 2. RIDDLE MANAGEMENT TAB */}
      {activeTab === 'riddles' && (
        <div className="dashboard-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', gap: '16px', flexWrap: 'wrap' }}>
            <div className="admin-filters">
              <input
                type="text"
                placeholder="Search riddles or answers…"
                aria-label="Search riddles"
                value={riddleSearch}
                onChange={e => setRiddleSearch(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && loadRiddles()}
                style={{ maxWidth: '300px' }}
              />
              <select aria-label="Filter riddle category" value={riddleCategoryFilter} onChange={e=>setRiddleCategoryFilter(e.target.value)}><option value="">All categories</option>{['General Knowledge','Logic','Programming','Cybersecurity','Science','Nature','History','Animals','Technology','Mathematics','Wordplay'].map(category=><option key={category} value={category}>{category}</option>)}</select><button className="btn btn-secondary" onClick={loadRiddles}>Search</button>
            </div>

            <button className="btn" onClick={() => {
              setEditingRiddle(null);
              setRiddleForm({ question: '', answer: '', category: 'General Knowledge', difficulty: 'Easy', hint: '' });
              setShowRiddleModal(true);
            }}>
              + Add New Riddle
            </button>
          </div>

          {riddlesLoading ? (
            <div>Loading riddles...</div>
          ) : (
            <div className="table-scroll"><table className="data-table">
              <thead>
                <tr>
                  <th>Question</th>
                  <th>Answer</th>
                  <th>Category</th>
                  <th>Difficulty</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {riddles.map((riddle) => (
                  <tr key={riddle._id}>
                    <td>{riddle.question}</td>
                    <td><code style={{ color: 'var(--accent)' }}>{riddle.answer}</code></td>
                    <td>{riddle.category}</td>
                    <td>
                      <span className={`badge badge-${riddle.difficulty.toLowerCase()}`}>
                        {riddle.difficulty}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: '12px', marginRight: '8px' }} onClick={() => openEditRiddle(riddle)}>
                        Edit
                      </button>
                      <button className="btn btn-danger" style={{ padding: '4px 10px', fontSize: '12px' }} onClick={() => handleDeleteRiddle(riddle._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          )}
        </div>
      )}

      {/* 3. USER MANAGEMENT TAB */}
      {activeTab === 'users' && (
        <div className="dashboard-section">
          <h2>Registered users</h2><input className="admin-user-search" aria-label="Search users" type="text" placeholder="Filter by name or email…" value={userSearch} onChange={e=>setUserSearch(e.target.value)}/>
          {usersLoading ? (
            <div>Loading users...</div>
          ) : (
            <div className="table-scroll"><table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Games</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.filter(u=>!userSearch.trim()||((u.name||'')+' '+(u.email||'')).toLowerCase().includes(userSearch.trim().toLowerCase())).map((u) => (
                  <tr key={u._id}>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge ${u.role === 'admin' ? 'badge-expert' : 'badge-easy'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <span style={{ color: u.isActive ? '#4caf50' : '#f44336', fontWeight: '600' }}>
                        {u.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td>{u.totalGamesPlayed}</td>
                    <td>
                      <button 
                        className={u.isActive?'btn btn-danger':'btn btn-secondary'}
                        style={{ padding: '4px 10px', fontSize: '12px', marginRight: '8px' }}
                        onClick={() => handleToggleUserActive(u._id, u.isActive)}
                      >
                        {u.isActive ? 'Disable' : 'Enable'}
                      </button>
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '4px 10px', fontSize: '12px' }}
                        onClick={() => handleToggleUserRole(u._id, u.role)}
                      >
                        Make {u.role === 'admin' ? 'User' : 'Admin'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          )}
        </div>
      )}

      {/* RIDDLE MODAL */}
      {showRiddleModal && (
        <div className="modal-overlay">
          <div className="modal-card" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="riddle-modal-title">
            <h2 id="riddle-modal-title" style={{ marginBottom: '20px', color: 'var(--text-primary)' }}>
              {editingRiddle ? 'Edit Riddle' : 'Add New Riddle'}
            </h2>

            <form onSubmit={handleRiddleSubmit}>
              <div className="form-group">
                <label htmlFor="riddle-question">Question</label>
                <input id="riddle-question"
                  type="text"
                  value={riddleForm.question}
                  onChange={e => setRiddleForm({ ...riddleForm, question: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="riddle-correct-answer">Answer (lowercase)</label>
                <input id="riddle-correct-answer"
                  type="text"
                  value={riddleForm.answer}
                  onChange={e => setRiddleForm({ ...riddleForm, answer: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="riddle-category">Category</label>
                <select id="riddle-category"
                  value={riddleForm.category}
                  onChange={e => setRiddleForm({ ...riddleForm, category: e.target.value })}
                >
                  <option value="General Knowledge">General Knowledge</option>
                  <option value="Science">Science</option>
                  <option value="Nature">Nature</option>
                  <option value="History">History</option>
                  <option value="Animals">Animals</option>
                  <option value="Technology">Technology</option>
                  <option value="Logic">Logic</option>
                  <option value="Programming">Programming</option>
                  <option value="Cybersecurity">Cybersecurity</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Wordplay">Wordplay</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="riddle-difficulty">Difficulty</label>
                <select id="riddle-difficulty"
                  value={riddleForm.difficulty}
                  onChange={e => setRiddleForm({ ...riddleForm, difficulty: e.target.value })}
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                  <option value="Expert">Expert</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="riddle-hint">Hint</label>
                <input id="riddle-hint"
                  type="text"
                  value={riddleForm.hint}
                  onChange={e => setRiddleForm({ ...riddleForm, hint: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowRiddleModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn">
                  Save Riddle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
