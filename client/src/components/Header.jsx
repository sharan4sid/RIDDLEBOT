import React,{useEffect,useRef,useState} from 'react';
import {Link,NavLink,useLocation} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {ThemeSelect} from '../context/ThemeContext';
import './Header.css';
export function BrandMark({size=34}){
 return <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M4 4h15v15H4zM21 4h15v15H21zM4 21h15v15H4z" fill="currentColor"/><path d="M21 21h15v15H21z" stroke="currentColor" strokeWidth="1.5"/><circle cx="28.5" cy="28.5" r="2.4" fill="currentColor"/></svg>;
}
export function Header(){
 const {user,isAuthenticated,isAdmin}=useAuth();const location=useLocation();const [open,setOpen]=useState(false);const menuToggleRef=useRef(null);
 useEffect(()=>setOpen(false),[location.pathname,location.search]);
 useEffect(()=>{if(!open)return;const key=e=>{if(e.key==='Escape'){setOpen(false);menuToggleRef.current?.focus()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[open]);
 const linkClass=({isActive})=>'nav-link'+(isActive?' active':'');
 const initial=user?.name?.trim()?.charAt(0)?.toUpperCase()||'U';
 return <header className="site-header"><div className="header-container">
  <Link to="/" className="logo" aria-label="Prahelikā home"><BrandMark size={26}/><span className="brand-name">prahelikā<span className="brand-dot">.</span></span></Link>
  <button ref={menuToggleRef} type="button" className="mobile-nav-toggle" aria-expanded={open} aria-controls="site-navigation" onClick={()=>setOpen(v=>!v)}>{open?'Close':'Menu'} <span aria-hidden="true">{open?'×':'≡'}</span></button>
  <nav id="site-navigation" aria-label="Main navigation" className={open?'site-nav is-open':'site-nav'}><ul className="nav-links">
    <li><NavLink to="/game" className={linkClass}>Play</NavLink></li><li><NavLink to="/leaderboard" className={linkClass}>Leaderboard</NavLink></li>
    {isAuthenticated?<>{isAdmin&&<li><NavLink to="/admin" className={linkClass}>Admin</NavLink></li>}<li><NavLink to="/profile" className={linkClass}><span className="nav-avatar" aria-hidden="true">{initial}</span> Profile</NavLink></li></>:<li><NavLink to="/login" className={linkClass}>Sign in</NavLink></li>}
    <li className="nav-theme"><ThemeSelect/></li>
  </ul></nav>
 </div></header>;
}