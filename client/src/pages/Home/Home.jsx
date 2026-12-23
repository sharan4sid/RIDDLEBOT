import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../../components/Header';
import './Home.css';

const features = [
  { number: '01', title: 'Classic collection', label: 'CURATED RIDDLES', description: 'Discover wordplay, logic and timeless puzzles from a curated collection.', icon: 'classic', to: '/game?mode=classic', action: 'Start solving' },
  { number: '02', title: 'AI challenges', label: 'YOUR OWN THEME', description: 'Choose a topic and difficulty. Sign in to explore personalised, generated riddles.', icon: 'spark', to: '/game?mode=ai', action: 'Explore challenges' },
  { number: '03', title: 'Climb the ranks', label: 'COMPETE & IMPROVE', description: 'Build streaks, earn points and see where you stand among other solvers.', icon: 'trophy', to: '/leaderboard', action: 'View leaderboard' },
];
function FeatureIcon({ type }) {
  return <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {type === 'classic' && <><path d="m12 3 9 9-9 9-9-9 9-9Z"/><path d="m12 8 4 4-4 4-4-4 4-4Z"/></>}
    {type === 'spark' && <><path d="M12 3 14.6 9.4 21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6L12 3Z"/><path d="M19 3v4M17 5h4"/></>}
    {type === 'trophy' && <><path d="M8 4h8v7a4 4 0 0 1-8 0V4ZM8 6H4v2a4 4 0 0 0 4 4M16 6h4v2a4 4 0 0 1-4 4M12 15v5M8 20h8"/></>}
  </svg>;
}
export function Home() {
  const [revealed, setRevealed] = useState(false);
  return (
    <div className="home-shell">
      <section className="landing-hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <div className="landing-kicker"><span className="kicker-pip" /> THE ART OF THINKING</div>
          <h1 id="home-title">Think deeper.<br /><em>Solve smarter.</em></h1>
          <p className="hero-lead">Welcome to Prahelikā, an arena for curious minds. Test your wit with classic riddles, explore AI-powered challenges, and turn every answer into a new discovery.</p>
          <div className="hero-actions">
            <Link className="btn hero-primary" to="/game">Play now <span aria-hidden="true">→</span></Link>
            <Link className="hero-secondary" to="/leaderboard">View leaderboard <span aria-hidden="true">↗</span></Link>
          </div>
          <p className="hero-note"><span aria-hidden="true">✦</span> Start as a guest. Sign in to keep your progress.</p>
        </div>
        <div className="hero-demo">
          <div className="demo-orbit orbit-one" aria-hidden="true" />
          <div className="demo-orbit orbit-two" aria-hidden="true" />
          <div className="demo-card">
            <div className="demo-top"><span><span className="demo-dot" /> QUICK WARM-UP</span><span className="demo-level">EASY</span></div>
            <div className="demo-medallion" aria-hidden="true">
              <div className="medallion-inner"><span>?</span></div>
            </div>
            <p className="demo-question">I have keys, but no locks. I have space, but no room. What am I?</p>
            <button type="button" className="reveal-btn" aria-expanded={revealed} aria-controls="demo-answer" onClick={() => setRevealed(!revealed)}>
              {revealed ? 'Hide answer' : 'Reveal answer'} <span aria-hidden="true">{revealed ? '−' : '+'}</span>
            </button>
            <div id="demo-answer" className="demo-answer" hidden={!revealed}><strong>A keyboard.</strong> Look for the double meaning of “keys” and “space”.</div>
          </div>
          <div className="demo-caption">A little curiosity goes a long way.</div>
        </div>
      </section>
      <section className="landing-section" aria-labelledby="challenge-title">
        <div className="section-intro">
          <div><p className="landing-kicker">CHOOSE YOUR CHALLENGE</p><h2 id="challenge-title">A new way to think.</h2></div>
          <p>Pick a path and make your next move.</p>
        </div>
        <div className="feature-grid">
          {features.map((feature) => (
            <Link to={feature.to} className="feature-card" key={feature.number}>
              <div className="feature-top"><span className="feature-icon"><FeatureIcon type={feature.icon} /></span><span className="feature-number">{feature.number}</span></div>
              <p className="feature-label">{feature.label}</p>
              <h3>{feature.title}</h3><p>{feature.description}</p>
              <span className="feature-action">{feature.action} <span aria-hidden="true">↗</span></span>
            </Link>
          ))}
        </div>
      </section>
      <section className="heritage-panel" aria-labelledby="heritage-title">
        <div className="heritage-mark" aria-hidden="true">प्र</div>
        <div><p className="landing-kicker">ROOTED IN CURIOSITY</p><h2 id="heritage-title">An old tradition. A new playground.</h2><p>Prahelikā is a Sanskrit word for a riddle. From the Yaksha Prashna to the stories of Vikram and Betal, puzzles have long invited us to think beyond the obvious. This platform brings that spirit into a modern experience.</p></div>
      </section>
      <section className="landing-section tips-section" aria-labelledby="tips-title">
        <div className="section-intro"><div><p className="landing-kicker">THE SOLVER'S TOOLKIT</p><h2 id="tips-title">Think like a solver.</h2></div></div>
        <div className="tips-grid">
          <article><b>01</b><h3>Read closely</h3><p>Every word counts. Look for double meanings.</p></article>
          <article><b>02</b><h3>Think differently</h3><p>Try metaphor, logic and a new perspective.</p></article>
          <article><b>03</b><h3>Keep exploring</h3><p>Use progressive hints when you need a nudge.</p></article>
        </div>
      </section>
      <footer className="home-footer">
        <Link className="footer-brand" to="/"><BrandMark size={29} /><strong>prahelikā.</strong></Link>
        <p>Built for curious minds.</p>
        <nav aria-label="Footer navigation"><Link to="/game">Play</Link><Link to="/leaderboard">Leaderboard</Link><a href="https://github.com/sharan4sid/RIDDLEBOT" target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a></nav>
      </footer>
    </div>
  );
}
