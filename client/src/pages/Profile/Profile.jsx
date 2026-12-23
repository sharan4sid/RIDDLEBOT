// client/src/pages/Profile/Profile.jsx

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/api';
import './Profile.css';

export function Profile() {
  const { user, updateUserState } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleUpdate(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      const data = await api.updateProfile({ name });
      updateUserState(data.user);
      setMessage('Profile updated successfully!');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  }

  const initial=user?.name ? user.name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase() : 'U';
  const memberSince = user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : null;
  return <div className="container profile-shell"><header className="profile-heading"><p className="profile-kicker">YOUR ACCOUNT</p><h1>Make it yours<span>.</span></h1><p>Manage how your name appears on Prahelikā.</p></header><div className="profile-grid"><aside className="profile-identity"><div className="profile-avatar">{initial}</div><h2>{user?.name}</h2><p>{user?.email}</p>{memberSince&&<span className="profile-meta">Member since {memberSince}</span>}<Link to="/dashboard" className="btn btn-secondary">Player dashboard →</Link></aside><section className="profile-card"><p className="profile-kicker">PERSONAL DETAILS</p><h2>Profile settings</h2><p>Update the name displayed on your profile and leaderboard.</p><form onSubmit={handleUpdate}><div className="form-group"><label htmlFor="name">Full name</label><input id="name" type="text" value={name} onChange={e=>setName(e.target.value)} autoComplete="name" required/></div><div className="form-group"><label htmlFor="profile-email">Email address</label><input id="profile-email" type="email" value={user?.email||''} readOnly aria-describedby="email-note"/><small id="email-note">Your account email is read-only here.</small></div>{message&&<div role="status" className="auth-feedback auth-success">{message}</div>}{error&&<div role="alert" className="auth-feedback auth-error">{error}</div>}<button type="submit" className="btn" disabled={loading||!name.trim()||name===user?.name}>{loading?'Saving…':'Save changes'} <span aria-hidden="true">→</span></button></form></section></div></div>;
}
