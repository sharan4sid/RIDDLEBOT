import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import {BrandMark} from '../../components/Header';
import './Auth.css';
export function AuthLayout({eyebrow,title,subtitle,children,footer}){
  return <div className="container auth-shell"><div className="auth-layout"><aside className="auth-story">
    <Link to="/" className="auth-brand"><BrandMark size={44}/><strong>prahelikā.</strong></Link><div className="auth-story-body"><p className="auth-kicker">FOR CURIOUS MINDS</p><h2>Every riddle begins with <em>a question.</em></h2><p>Find your edge through classic puzzles, AI-generated challenges and the joy of figuring things out.</p><div className="auth-orbit" aria-hidden="true"><span>?</span></div></div><span className="auth-story-caption">Think deeper. Solve smarter.</span></aside>
    <section className="auth-container"><div className="auth-header"><p className="auth-kicker">{eyebrow}</p><h1>{title}</h1><p>{subtitle}</p></div>{children}<div className="auth-footer">{footer}</div></section></div></div>;
}
export function PasswordField({id,label,value,onChange,autoComplete,placeholder,minLength,describedBy,invalid=false}){
  const [visible,setVisible]=useState(false);
  return <div className="form-group"><label htmlFor={id}>{label}</label><div className="password-field"><input id={id} type={visible?'text':'password'} value={value} onChange={onChange} autoComplete={autoComplete} minLength={minLength} aria-describedby={describedBy} aria-invalid={invalid||undefined} placeholder={placeholder} required/><button type="button" className="password-toggle" aria-pressed={visible} onClick={()=>setVisible(v=>!v)} aria-label={(visible?'Hide ':'Show ')+label.toLowerCase()}>{visible?'Hide':'Show'}</button></div></div>;
}
