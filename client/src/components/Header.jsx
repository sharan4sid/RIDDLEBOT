import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Header.css';

export function BrandMark({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="11" fill="#1C1931" stroke="#534477" strokeWidth="1.5" />
      <path d="M20 5.5 34.5 20 20 34.5 5.5 20Z" stroke="#A78BFA" strokeWidth="1.4" />
      <path d="M20 11 29 20 20 29 11 20Z" stroke="#E6C98E" strokeWidth="1.3" />
      <path d="M20 16 24 20 20 24 16 20Z" fill="#A78BFA" />
    </svg>
  );
}

export function Header() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const menuToggleRef = useRef(null);
  useEffect(() => { setOpen(false); }, [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event) => { if (event.key === 'Escape') { setOpen(false); menuToggleRef.current?.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  function handleLogout() {
    logout();
    setOpen(false);
    navigate('/');
  }
  const linkClass = ({ isActive }) => 'nav-link' + (isActive ? ' active' : '');

  return (
    <header className="site-header">
      <div className="header-container">
        <Link to="/" className="logo" aria-label="Prahelikā home">
          <BrandMark />
          <span className="brand-name">prahelikā<span className="brand-dot">.</span></span>
        </Link>
        <button className="mobile-nav-toggle" ref={menuToggleRef} type="button" aria-expanded={open} aria-controls="site-navigation"
          onClick={() => setOpen(!open)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
          <span>{open ? 'Close' : 'Menu'}</span>
        </button>
        <nav id="site-navigation" aria-label="Main navigation" className={open ? 'site-nav is-open' : 'site-nav'}>
          <ul className="nav-links">
            <li><NavLink to="/" className={linkClass} end>Home</NavLink></li>
            <li><NavLink to="/game" className={linkClass}>Play</NavLink></li>
            <li><NavLink to="/leaderboard" className={linkClass}>Leaderboard</NavLink></li>
            {isAuthenticated ? (
              <>
                <li><NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink></li>
                {isAdmin && <li><NavLink to="/admin" className={linkClass}>Admin</NavLink></li>}
                <li><NavLink to="/profile" className={linkClass}>Profile</NavLink></li>
                <li><button type="button" onClick={handleLogout} className="logout-btn">Sign out{user?.name ? ' · ' + user.name.split(' ')[0] : ''}</button></li>
              </>
            ) : (
              <>
                <li className="nav-divider"><NavLink to="/login" className={linkClass}>Sign in</NavLink></li>
                <li><Link to="/register" className="btn nav-register">Join free <span aria-hidden="true">↗</span></Link></li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
