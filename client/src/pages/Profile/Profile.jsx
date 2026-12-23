import React,{useState} from 'react';
import {Link,useNavigate,useSearchParams} from 'react-router-dom';
import {useAuth} from '../../context/AuthContext';
import {ThemeSelect} from '../../context/ThemeContext';
import {api} from '../../api/api';
import {Dashboard} from '../Dashboard/Dashboard';
import './Profile.css';
export function Profile(){
 const {user,updateUserState,logout}=useAuth();const navigate=useNavigate();const [params]=useSearchParams();
 const settings=params.get('view')==='settings';
 const [name,setName]=useState(user?.name||'');const [message,setMessage]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(false);
 async function update(e){e.preventDefault();setMessage('');setError('');setLoading(true);try{const data=await api.updateProfile({name:name.trim()});updateUserState(data.user);setName(data.user.name);setMessage('Profile saved.')}catch(err){setError(err.message||'Could not save your profile.')}finally{setLoading(false)}}
 const initials=user?.name?.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()||'U';
 const memberSince=user?.createdAt?new Date(user.createdAt).toLocaleDateString():null;
 return <div className="container profile-shell">
  <header className="profile-heading"><div className="profile-avatar" aria-hidden="true">{initials}</div><div><h1>{user?.name||'Your profile'}</h1><p>{memberSince?'Member since '+memberSince:'Your profile and riddle progress'}</p></div><Link to="/game" className="btn profile-play">Play →</Link></header>
  <nav className="profile-tabs" aria-label="Profile sections"><Link to="/profile" aria-current={!settings?'page':undefined}>Progress</Link><Link to="/profile?view=settings" aria-current={settings?'page':undefined}>Settings</Link></nav>
  {settings?<div className="profile-settings"><section className="profile-card"><h2>Personal details</h2><p>Change the name that appears on the leaderboard.</p><form onSubmit={update}><div className="form-group"><label htmlFor="name">Full name</label><input id="name" value={name} type="text" onChange={e=>setName(e.target.value)} autoComplete="name" required/></div><div className="form-group"><label htmlFor="profile-email">Email</label><input id="profile-email" value={user?.email||''} readOnly type="email" aria-describedby="email-note"/><small id="email-note">Your account email cannot be changed here.</small></div>{message&&<p className="auth-feedback auth-success" role="status">{message}</p>}{error&&<p className="auth-feedback auth-error" role="alert">{error}</p>}<button type="submit" disabled={loading||!name.trim()||name.trim()===user?.name} className="btn">{loading?'Saving…':'Save changes'}</button></form></section><section className="profile-card"><h2>Appearance</h2><p>Choose how Prahelikā looks on this device.</p><ThemeSelect id="profile-theme"/></section><section className="profile-card"><h2>Session</h2><p>Sign out of your account on this device.</p><button className="btn btn-secondary" type="button" onClick={()=>{logout();navigate('/',{replace:true})}}>Sign out</button></section></div>:<Dashboard embedded/>}
 </div>
}