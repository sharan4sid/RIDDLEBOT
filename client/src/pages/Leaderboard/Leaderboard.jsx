import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/api';
import './Leaderboard.css';

const PERIODS = [['daily','Daily'],['weekly','Weekly'],['monthly','Monthly'],['all','All time']];
const initials = name => (name || 'Player').trim().split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase();
export function Leaderboard() {
  const [period,setPeriod]=useState('all');
  const [leaderboard,setLeaderboard]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [retry,setRetry]=useState(0);
  useEffect(()=>{
    let active=true;
    async function load(){
      setLoading(true);setError('');
      try{const data=await api.getLeaderboard(period);if(active)setLeaderboard(data.leaderboard || []);}
      catch(err){if(active){setLeaderboard([]);setError('We couldn’t load the rankings. Please try again.');}}
      finally{if(active)setLoading(false);}
    }
    load();return()=>{active=false;};
  },[period,retry]);
  const podium=leaderboard.slice(0,3);
  return <div className="container leaderboard-shell">
    <header className="rank-heading"><div><p className="rank-kicker">THE SOLVERS' HALL</p><h1>Climb the ranks<span>.</span></h1><p>See the sharpest minds, one riddle at a time.</p></div><Link className="btn" to="/game">Play a challenge →</Link></header>
    <div className="ranking-filter"><div><strong>Player leaderboard</strong><span>Ranked by total points</span></div><div className="tab-group" aria-label="Ranking period">{PERIODS.map(([value,label])=><button key={value} type="button" className={'tab-btn '+(period===value?'active':'')} aria-pressed={period===value} onClick={()=>setPeriod(value)}>{label}</button>)}</div></div>
    {loading?<div className="rank-empty" role="status"><div className="rank-skeleton"/><div className="rank-skeleton"/><div className="rank-skeleton"/>Loading rankings…</div>:error?<div className="rank-empty" role="alert"><h2>Rankings unavailable</h2><p>{error}</p><button className="btn" onClick={()=>setRetry(v=>v+1)}>Retry</button></div>:leaderboard.length===0?<div className="rank-empty"><span className="rank-empty-mark" aria-hidden="true">◇</span><h2>No scores yet</h2><p>Be the first to make your mark for this period.</p><Link to="/game" className="btn">Play now →</Link></div>:<>
        <section className={'podium-grid '+(podium.length===1?'single-leader':'')} aria-label="Top players">
          {podium.map(entry=><article key={entry.rank} className={'podium-card place-'+entry.rank}><div className="podium-top"><span className="rank-kicker">{entry.rank===1?'TOP SOLVER':'RANK '+entry.rank}</span><span className="podium-rank">#{entry.rank}</span></div><span className="rank-avatar" aria-hidden="true">{initials(entry.name)}</span><h2>{entry.name}</h2><strong className="podium-score">{entry.totalScore}<small> pts</small></strong><span className="podium-detail">Best {entry.bestScore} · {entry.gamesPlayed} games</span></article>)}
          {podium.length===1&&<div className="podium-invite"><p className="rank-kicker">YOUR MOVE</p><h2>There’s room at the top.</h2><p>Play a challenge, earn points and claim your place among the solvers.</p><Link to="/game" className="rank-link">Enter the arena →</Link></div>}
        </section>
        <section className="rank-list" aria-labelledby="rank-list-title"><div className="rank-list-heading"><h2 id="rank-list-title">All rankings</h2><span>{leaderboard.length} {leaderboard.length===1?'player':'players'}</span></div>
        <div className="table-scroll"><table className="data-table ranking-table"><thead><tr><th scope="col">Rank</th><th scope="col">Player</th><th scope="col">Total score</th><th scope="col">Best score</th><th scope="col">Games</th></tr></thead><tbody>{leaderboard.map(entry=><tr key={entry.rank}><td data-label="Rank"><span className={'rank-pill rank-'+entry.rank}>{entry.rank}</span></td><td data-label="Player"><span className="rank-player"><span className="mini-avatar" aria-hidden="true">{initials(entry.name)}</span><strong>{entry.name}</strong></span></td><td data-label="Total score"><strong className="ranking-points">{entry.totalScore} pts</strong></td><td data-label="Best score">{entry.bestScore} pts</td><td data-label="Games">{entry.gamesPlayed}</td></tr>)}</tbody></table></div>
        </section>
    </>}
  </div>;
}
