// client/src/pages/Auth/ForgotPassword.jsx

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/api';
import { AuthLayout } from './AuthLayout';
import './Auth.css';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const data = await api.forgotPassword({ email });
      setMessage(data.message);
    } catch (err) {
      setError('Failed to process request. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return <AuthLayout eyebrow="ACCOUNT ACCESS" title="Reset your password." subtitle="Enter your email to request password reset instructions." footer={<p>Remember your password? <Link to="/login">Back to sign in</Link></p>}>
    <form onSubmit={handleSubmit}><div className="form-group"><label htmlFor="email">Email address</label><input id="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" required/></div>{message&&<div role="status" className="auth-feedback auth-success">{message}</div>}{error&&<div role="alert" className="auth-feedback auth-error">{error}</div>}<button type="submit" className="btn auth-submit" disabled={loading}>{loading?'Sending request…':'Send reset link'} <span aria-hidden="true">→</span></button></form>
  </AuthLayout>;
}
