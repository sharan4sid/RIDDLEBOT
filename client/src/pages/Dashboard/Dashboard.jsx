import React,{useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {api} from '../../api/api';
import {useAuth} from '../../context/AuthContext';
import './Dashboard.css';

export function Dashboard(){
  const {user}=useAuth();
  const [stats,setStats]=useState(null),[recentGames,setRecentGames]=useState([]),[achievements,setAchievements]=useState([]),[aiRecommendation,setAiRecommendation]=useState(null);
  const [loading,setLoading]=useState(true),[failures,setFailures]=useState([]),[retry,setRetry]=useState(0);
  useEffect(()=>{
    let active=true;
    setLoading(true);setFailures([]);
    async function load(){
      const results=await Promise.allSettled([api.getUserStats(),api.getRecentGames(),api.getAchievements(),api.getAIPersonalizedRecommendation()]);
      if(!active)return;
      const [s,g,a,r]=results;
      setStats(s.status==='fulfilled'?s.value:null);
      setRecentGames(g.status==='fulfilled'?(g.value.results||[]):[]);
      setAchievements(a.status==='fulfilled'?(a.value.achievements||[]):[]);
      setAiRecommendation(r.status==='fulfilled'?r.value:null);
      setFailures(results.slice(0,3).map((value,i)=>value.status==='rejected'?['statistics','recent games','achievements'][i]:null).filter(Boolean));
      setLoading(false);
    }
    load();return()=>{active=false;};
  },[retry]);
  const metrics=[['01','Games played',stats?.gamesPlayed],['02','Best score',stats?.bestScore],['03','Average score',stats?.averageScore],['04','Riddles solved',stats?.riddlesSolved],['05','Current streak',stats?.currentStreak]];
  const unlocked=achievements.filter(a=>a.unlocked).length;
  if(loading)return <div className="container player-shell"><p className="player-kicker">YOUR PLAYER HUB</p><h1>Loading your dashboard…</h1><div className="stats-grid" role="status">{Array.from({length:5},(_,i)=><div key={i} className="stat-card stat-skeleton"/>)}</div></div>;
  return <div className="container player-shell">
    <header className="dashboard-header"><div><p className="player-kicker">YOUR PLAYER HUB</p><h1>Welcome back, {user?.name?.split(' ')[0]||'solver'}<span>.</span></h1><p>Every challenge is a chance to become a sharper thinker.</p></div><Link to="/game" className="btn">Play a challenge →</Link></header>
    {failures.length>0&&<div className="player-warning" role="alert"><p>Some data could not load: {failures.join(', ')}.</p><button type="button" className="btn btn-secondary" onClick={()=>setRetry(v=>v+1)}>Retry</button></div>}
    <section className="featured-challenge"><div><p className="player-kicker">{aiRecommendation?'PERSONALISED CHALLENGE':'YOUR NEXT QUEST'}</p><h2>{aiRecommendation?aiRecommendation.recommendedCategory+' · '+aiRecommendation.recommendedDifficulty:'A new challenge awaits.'}</h2><p>{aiRecommendation?aiRecommendation.reason:'Choose your mode, category and difficulty to keep building your streak.'}</p><Link to={aiRecommendation?'/game?mode=ai':'/game'} className="btn">Enter the arena →</Link></div><span className="feature-diamond" aria-hidden="true">✦</span></section>
    <section aria-label="Your statistics"><div className="player-section-heading"><div><p className="player-kicker">YOUR PROGRESS</p><h2>At a glance</h2></div></div><div className="stats-grid">{metrics.map(([n,label,value])=><div className="stat-card" key={label}><span className="stat-index">{n}</span><div className="stat-value">{value??'—'}</div><div className="stat-label">{label}</div></div>)}</div></section>
    <div className="player-details">
      <section className="dashboard-section"><div className="player-section-heading"><div><p className="player-kicker">YOUR HISTORY</p><h2>Recent games</h2></div></div>{recentGames.length===0?<div className="player-empty"><p>{failures.includes('recent games')?'Recent games are unavailable.':'No games played yet. Start your first challenge.'}</p>{!failures.includes('recent games')&&<Link to="/game" className="player-link">Play now →</Link>}</div>:<div className="table-scroll"><table className="data-table game-history"><thead><tr><th scope="col">Date</th><th scope="col">Category</th><th scope="col">Difficulty</th><th scope="col">Solved</th><th scope="col">Score</th><th scope="col">Mode</th></tr></thead><tbody>{recentGames.map((game,idx)=><tr key={game._id||idx}><td data-label="Date">{new Date(game.createdAt).toLocaleDateString()}</td><td data-label="Category">{game.category}</td><td data-label="Difficulty"><span className={'badge badge-'+(game.difficulty||'easy').toLowerCase()}>{game.difficulty}</span></td><td data-label="Solved">{game.riddlesSolved}/{game.totalRiddles}</td><td data-label="Score"><strong>{game.score} pts</strong></td><td data-label="Mode">{game.gameMode==='ai'?'AI':'Classic'}</td></tr>)}</tbody></table></div>}</section>
      <section className="dashboard-section"><div className="player-section-heading"><div><p className="player-kicker">MILESTONES</p><h2>Achievements</h2></div><span>{unlocked} / {achievements.length} unlocked</span></div>{achievements.length>0&&<div className="achievement-progress" role="progressbar" aria-label="Achievements unlocked" aria-valuemin={0} aria-valuemax={achievements.length} aria-valuenow={unlocked}><span style={{width:(unlocked/achievements.length*100)+'%'}}/></div>}{achievements.length===0?<p className="player-empty">{failures.includes('achievements')?'Achievements are unavailable.':'Your achievements will appear here.'}</p>:<div className="achievements-grid">{achievements.map(ach=><article key={ach.id||ach._id} className={'achievement-card '+(ach.unlocked?'unlocked':'')}><span className="achievement-icon" aria-hidden="true">{ach.icon||'◇'}</span><div><span className="achievement-state">{ach.unlocked?'UNLOCKED':'LOCKED'}</span><h3 className="achievement-title">{ach.name}</h3><p className="achievement-desc">{ach.description}</p>{ach.unlockedAt&&<small>Unlocked {new Date(ach.unlockedAt).toLocaleDateString()}</small>}</div></article>)}</div>}</section>
    </div>
  </div>;
}
