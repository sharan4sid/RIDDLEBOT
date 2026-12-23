// client/src/pages/Auth/Register.jsx

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AuthLayout, PasswordField } from './AuthLayout';
import './Auth.css';

export function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  }

  const mismatch = confirmPassword.length>0 && confirmPassword!==password;
  return <AuthLayout eyebrow="JOIN THE ARENA" title="Create your account." subtitle="Save your scores, unlock AI challenges and build your record." footer={<p>Already a player? <Link to="/login">Sign in</Link></p>}>
    <form onSubmit={handleSubmit}><div className="form-group"><label htmlFor="name">Full name</label><input id="name" type="text" value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" autoComplete="name" required/></div><div className="form-group"><label htmlFor="email">Email address</label><input id="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" required/></div>
    <PasswordField id="password" label="Password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password" describedBy="password-help" placeholder="At least 6 characters" minLength={6}/>
    <p className="form-helper" id="password-help">Use at least 6 characters. A longer, unique password is safer.</p>
    <PasswordField id="confirmPassword" label="Confirm password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} autoComplete="new-password" describedBy={mismatch?'password-mismatch':undefined} invalid={mismatch} placeholder="Repeat your password" minLength={6}/>
    {mismatch&&<p className="auth-inline-error" id="password-mismatch" role="status">Passwords don't match yet.</p>}
    {error&&<div role="alert" className="auth-feedback auth-error">{error}</div>}
    <button type="submit" className="btn auth-submit" disabled={loading||mismatch}>{loading?'Creating account…':'Create account'} <span aria-hidden="true">→</span></button></form>
  </AuthLayout>;
}
