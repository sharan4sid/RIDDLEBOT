import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import {BrandMark} from '../../components/Header';
import './Home.css';
const options=[{number:'01',name:'Classic riddles',desc:'Wordplay, logic and timeless brain teasers.',to:'/game?mode=classic',note:'No account needed'},{number:'02',name:'Make it your own',desc:'Choose a subject and get AI-powered riddles.',to:'/game?mode=ai',note:'Sign in to play'},{number:'03',name:'Leaderboard',desc:'See how other solvers are doing.',to:'/leaderboard',note:'Compare scores'}];
export function Home(){
 const [revealed,setRevealed]=useState(false);
 return <div className="home-shell">
  <section className="landing-hero" aria-labelledby="home-title">
   <div className="hero-copy"><p className="edition-label"><span>प्रहेलिका</span> / The riddle room</p><h1 id="home-title">What’s the<br/> <em>answer?</em></h1><p className="hero-lead">A little space to puzzle things out. Play a classic riddle or create a challenge around something you love.</p><Link to="/game" className="btn hero-primary">Play a riddle <span aria-hidden="true">→</span></Link><p className="hero-note">Play as a guest. Keep your progress with an account.</p></div>
   <article className="riddle-sheet" aria-label="Sample riddle">
    <header className="sheet-header"><span>Warm-up / 01</span><span>Wordplay</span></header>
    <div className="sheet-body"><span className="sheet-glyph" aria-hidden="true">?</span><p className="demo-question">I have keys, but no locks.<br/>I have space, but no room.<br/>What am I?</p></div>
    <button type="button" className="reveal-btn" aria-expanded={revealed} aria-controls="demo-answer" onClick={()=>setRevealed(v=>!v)}>{revealed?'Hide answer':'Show answer'} <span aria-hidden="true">{revealed?'−':'+'}</span></button>
    <div id="demo-answer" className="demo-answer" hidden={!revealed}><strong>A keyboard.</strong> Think of the two meanings of “keys” and “space”.</div>
   </article>
  </section>
  <section className="mode-index" aria-labelledby="challenge-title"><div className="mode-index-heading"><p className="edition-label">The collection</p><h2 id="challenge-title">Pick your way to play.</h2></div><div>{options.map(item=><Link className="mode-row" key={item.number} to={item.to}><span className="row-number">{item.number}</span><div><h3>{item.name}</h3><p>{item.desc}</p></div><small>{item.note}</small><span className="row-arrow" aria-hidden="true">→</span></Link>)}</div></section>
  <section className="heritage-strip"><span lang="sa" className="heritage-type">प्रहेलिका</span><div><h2>A name with a story.</h2><p>Prahelikā means riddle in Sanskrit. It comes from a tradition of asking clever questions, sharing stories and thinking beyond the obvious.</p></div></section>
  <footer className="home-footer"><Link className="footer-brand" to="/"><BrandMark size={23}/> prahelikā.</Link><p>A place for curious people.</p><nav aria-label="Footer navigation"><Link to="/game">Play</Link><Link to="/leaderboard">Leaderboard</Link><a href="https://github.com/sharan4sid/RIDDLEBOT" target="_blank" rel="noreferrer">GitHub ↗</a></nav></footer>
 </div>
}