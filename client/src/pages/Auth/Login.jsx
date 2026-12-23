// client/src/pages/Auth/Login.jsx

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AuthLayout, PasswordField } from './AuthLayout';
import './Auth.css';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  return <AuthLayout eyebrow="WELCOME BACK" title="Sign in to play." subtitle="Pick up where your curiosity left off." footer={<><p>New to Prahelikā? <Link to="/register">Create an account</Link></p><p><Link to="/forgot-password">Forgot your password?</Link></p></>}>
    <form onSubmit={handleSubmit}><div className="form-group"><label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/></div>
    <PasswordField id="password" label="Password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" placeholder="Enter your password"/>
    {error&&<div role="alert" className="auth-feedback auth-error">{error}</div>}
    <button type="submit" className="btn auth-submit" disabled={loading}>{loading?'Signing in…':'Sign in'} <span aria-hidden="true">→</span></button></form>
  </AuthLayout>;
}
