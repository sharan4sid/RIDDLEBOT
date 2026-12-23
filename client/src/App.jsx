import React, { Component, Suspense, lazy, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Header } from './components/Header';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Home } from './pages/Home/Home';

const Game=lazy(()=>import('./pages/Game/Game').then(m=>({default:m.Game})));
const Login=lazy(()=>import('./pages/Auth/Login').then(m=>({default:m.Login})));
const Register=lazy(()=>import('./pages/Auth/Register').then(m=>({default:m.Register})));
const ForgotPassword=lazy(()=>import('./pages/Auth/ForgotPassword').then(m=>({default:m.ForgotPassword})));
const Dashboard=lazy(()=>import('./pages/Dashboard/Dashboard').then(m=>({default:m.Dashboard})));
const Leaderboard=lazy(()=>import('./pages/Leaderboard/Leaderboard').then(m=>({default:m.Leaderboard})));
const Profile=lazy(()=>import('./pages/Profile/Profile').then(m=>({default:m.Profile})));
const AdminDashboard=lazy(()=>import('./pages/Admin/AdminDashboard').then(m=>({default:m.AdminDashboard})));

const pageTitles={
  '/':'Prahelikā – Riddle Platform','/game':'Play · Prahelikā','/leaderboard':'Leaderboard · Prahelikā',
  '/login':'Sign in · Prahelikā','/register':'Create account · Prahelikā','/forgot-password':'Reset password · Prahelikā',
  '/dashboard':'Player dashboard · Prahelikā','/profile':'Profile · Prahelikā','/admin':'Admin · Prahelikā'
};
const privatePages=new Set(['/dashboard','/profile','/admin','/login','/register','/forgot-password']);

function LoadingPage(){
  return <div className="container route-status" role="status"><div className="route-loading-mark" aria-hidden="true">◇</div><h1>Preparing your next page…</h1><p>One moment.</p><div className="route-skeleton" aria-hidden="true"/></div>;
}
function NotFound(){
  return <div className="container route-status"><div className="route-empty-mark" aria-hidden="true">?</div><p className="route-kicker">404 · A LITTLE LOST</p><h1>This riddle has no answer.</h1><p>That page doesn't exist. Let's get you back to the arena.</p><Link className="btn" to="/">Back to home →</Link></div>;
}
class RouteErrorBoundary extends Component {
  constructor(props){super(props);this.state={failed:false};}
  static getDerivedStateFromError(){return {failed:true};}
  render(){
    if(this.state.failed)return <div className="container route-status" role="alert"><p className="route-kicker">PAGE UNAVAILABLE</p><h1>Something interrupted this page.</h1><p>Try reloading to reconnect with the latest version.</p><button className="btn" onClick={()=>window.location.reload()}>Reload page</button><Link className="route-link" to="/">Return home</Link></div>;
    return this.props.children;
  }
}
function RoutedApp(){
  const {pathname}=useLocation(),mainRef=useRef(null),previous=useRef(pathname);
  useEffect(()=>{
    const path=pathname.replace(/\/+$/,'')||'/';
    document.title=pageTitles[path]||'Page not found · Prahelikā';
    const robots=document.querySelector('meta[name="robots"]');
    if(robots)robots.setAttribute('content',privatePages.has(path)||!pageTitles[path]?'noindex, nofollow':'index, follow');
    if(previous.current!==pathname){
      previous.current=pathname;window.scrollTo({top:0,left:0,behavior:'auto'});
      mainRef.current?.focus({preventScroll:true});
    }
  },[pathname]);
  return <>
    <a className="skip-link" href="#main-content">Skip to main content</a>
    <Header/>
    <main id="main-content" tabIndex={-1} ref={mainRef}>
      <RouteErrorBoundary key={pathname}>
        <Suspense fallback={<LoadingPage/>}><Routes>
          <Route path="/" element={<Home/>}/>
          <Route path="/game" element={<Game/>}/>
          <Route path="/login" element={<Login/>}/>
          <Route path="/register" element={<Register/>}/>
          <Route path="/forgot-password" element={<ForgotPassword/>}/>
          <Route path="/leaderboard" element={<Leaderboard/>}/>
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard/></ProtectedRoute>}/>
          <Route path="/profile" element={<ProtectedRoute><Profile/></ProtectedRoute>}/>
          <Route path="/admin" element={<ProtectedRoute requireAdmin={true}><AdminDashboard/></ProtectedRoute>}/>
          <Route path="*" element={<NotFound/>}/>
        </Routes></Suspense>
      </RouteErrorBoundary>
    </main>
  </>;
}
export function App(){return <AuthProvider><BrowserRouter><RoutedApp/></BrowserRouter></AuthProvider>;}
export default App;
