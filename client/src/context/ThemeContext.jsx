import React,{createContext,useContext,useEffect,useState} from 'react';
const ThemeContext=createContext(null);
const key='prahelika_theme';
function initial(){try{const value=localStorage.getItem(key);return ['light','dark','system'].includes(value)?value:'light'}catch{return 'light'}}
export function ThemeProvider({children}){
  const [theme,setTheme]=useState(initial);
  useEffect(()=>{
    const media=window.matchMedia('(prefers-color-scheme: dark)');
    function apply(){const dark=theme==='dark'||(theme==='system'&&media.matches);document.documentElement.dataset.theme=dark?'dark':'light';document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#191c19':'#f7f5ee')}
    apply();try{localStorage.setItem(key,theme)}catch{}
    media.addEventListener('change',apply);return()=>media.removeEventListener('change',apply);
  },[theme]);
  return <ThemeContext.Provider value={{theme,setTheme}}>{children}</ThemeContext.Provider>
}
export function ThemeSelect({id='site-theme'}){
 const {theme,setTheme}=useContext(ThemeContext);
 return <div className="theme-control"><label htmlFor={id}>Theme</label><select id={id} value={theme} onChange={e=>setTheme(e.target.value)}><option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option></select></div>
}