// client/src/pages/Game/Game.jsx
// Version 3: AI-Powered Riddle Platform with Complete V1 & V2 Preservation

import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import './Game.css';

// Fallback riddles dataset if offline or unauthenticated
const FALLBACK_RIDDLES = [
  { id: 'fb1', question: "What has to be broken before you can use it?", answer: "egg", category: "General Knowledge", difficulty: "Easy", hint: "It has a shell and a yolk.", hints: ["Think about morning breakfast.", "It has a fragile shell.", "Break it open to cook the yolk and white."], explanation: "An egg must have its shell cracked/broken open before cooking or eating." },
  { id: 'fb2', question: "I have cities, but no houses. I have mountains, but no trees. What am I?", answer: "map", category: "General Knowledge", difficulty: "Medium", hint: "You use it to navigate.", hints: ["It represents geography on a flat surface.", "Cartographers draw them.", "You fold it up to fit in your pocket."], explanation: "A map depicts cities, rivers, and mountains symbolically without physical objects." },
  { id: 'fb3', question: "What disappears as soon as you say its name?", answer: "silence", category: "General Knowledge", difficulty: "Hard", hint: "It's the absence of sound.", hints: ["Speaking directly ends it.", "It is golden in an old proverb.", "Any sound destroys it."], explanation: "Speaking breaks silence; uttering the word itself creates sound." },
  { id: 'fb4', question: "What can fill a room but takes up no space?", answer: "light", category: "Science", difficulty: "Easy", hint: "It comes from the sun or a bulb.", hints: ["It enters through windows.", "It travels at 300,000 km/s.", "Photons illuminate darkness."], explanation: "Light fills the entire volume of a room without displacing physical matter." },
  { id: 'fb5', question: "What has a bank but no money?", answer: "river", category: "Nature", difficulty: "Easy", hint: "Water flows through it.", hints: ["It flows towards the sea.", "It has a current and a bed.", "Its edges are called riverbanks."], explanation: "A river has riverbanks on either side, which are physical land borders, not financial vaults." }
];

const CATEGORY_OPTIONS = [
  ['General Knowledge','Mixed knowledge'], ['Logic','Reasoning'], ['Programming','Code puzzles'],
  ['Cybersecurity','Digital clues'], ['Science','Discoveries'], ['Nature','Natural world'],
  ['History','Across time'], ['Animals','Wild world'], ['Technology','Innovation'],
  ['Mathematics','Numbers'], ['Wordplay','Language']
];
const DIFFICULTIES = [['Easy',10,'Warm-up'],['Medium',20,'Think twice'],['Hard',30,'Deep focus'],['Expert',40,'Master level']];
const HINT_NAMES = ['Gentle nudge', 'Narrowing down', 'Direct clue'];
const formatTime = (seconds) => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');

export function Game() {
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();

  // Step: 'setup' | 'play' | 'completion'
  const [step, setStep] = useState('setup');

  // Game Mode: 'classic' | 'ai'
  const [gameMode, setGameMode] = useState(() => searchParams.get('mode') === 'ai' ? 'ai' : searchParams.get('mode') === 'classic' ? 'classic' : isAuthenticated ? 'ai' : 'classic');
  const [category, setCategory] = useState('General Knowledge');
  const [difficulty, setDifficulty] = useState('Easy');
  const [topic, setTopic] = useState('');
  const [recommendation, setRecommendation] = useState(null);
  const [setupError, setSetupError] = useState('');
  const [loading, setLoading] = useState(false);

  // Active game session state
  const [riddles, setRiddles] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [attempts, setAttempts] = useState(3);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState({ text: '', type: '' });
  const [isAnswered, setIsAnswered] = useState(false);

  // Progressive Hints State (Levels 1, 2, 3)
  const [unlockedHints, setUnlockedHints] = useState([]);
  const [hintLevel, setHintLevel] = useState(0);
  const [hintLoading, setHintLoading] = useState(false);

  // Explanation State
  const [explanation, setExplanation] = useState('');

  // AI Chat Assistant State
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // V2 & V3 Scoring & Mechanics
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [riddlesSolved, setRiddlesSolved] = useState(0);
  const [hintsUsedTotal, setHintsUsedTotal] = useState(0);

  // Timers
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [riddleSeconds, setRiddleSeconds] = useState(0);
  const timerRef = useRef(null);

  // Results & Achievements
  const [newAchievements, setNewAchievements] = useState([]);
  const [sessionSource, setSessionSource] = useState('Classic');
  const [roundResults, setRoundResults] = useState([]);
  const [answering, setAnswering] = useState(false);
  const answerLock = useRef(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [resultSaveStatus, setResultSaveStatus] = useState('idle');

  useEffect(() => {
    if (step !== 'play') return;
    const warn = (event) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [step]);

  useEffect(() => {
    if (!showChat) return;
    const close = (event) => { if (event.key === 'Escape') setShowChat(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [showChat]);

  // Fetch AI Recommendation on mount if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      api.getAIPersonalizedRecommendation()
        .then(rec => {
          if (rec && rec.recommendedCategory) {
            setRecommendation(rec);
          }
        })
        .catch(() => {});
    }
  }, [isAuthenticated]);

  // Start session timer when playing
  useEffect(() => {
    if (step === 'play') {
      timerRef.current = setInterval(() => {
        setSessionSeconds(prev => prev + 1);
        setRiddleSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [step]);

  function applyRecommendation() {
    if (recommendation) {
      if (recommendation.recommendedCategory) setCategory(recommendation.recommendedCategory);
      if (recommendation.recommendedDifficulty) setDifficulty(recommendation.recommendedDifficulty);
      if (recommendation.recommendedTopic) setTopic(recommendation.recommendedTopic);
    }
  }

  // Handle game setup & riddle loading
  async function handleStartGame() {
    setLoading(true);
    setSetupError('');

    try {
      let loadedRiddles = [];
      let actualSource = 'Classic';

      if (gameMode === 'ai' && isAuthenticated) {
        // Version 3: AI Riddle Generation
        try {
          const aiData = await api.generateAIRiddles({
            category,
            difficulty,
            count: 5,
            topic: topic.trim()
          });
          loadedRiddles = aiData.riddles || [];
          if (loadedRiddles.length) actualSource = loadedRiddles.some(r => r.source === 'ai') ? 'AI-generated' : 'AI challenge';
        } catch (aiErr) {
          console.warn('AI riddle generation failed, falling back to database:', aiErr);
        }
      }

      // If classic mode OR if AI generation fell back, fetch from DB
      if (loadedRiddles.length === 0 && isAuthenticated) {
        const catParam = category === 'General Knowledge' ? '' : category;
        const dbData = await api.getRiddles(catParam, difficulty, 5);
        loadedRiddles = dbData.riddles || [];
        if (loadedRiddles.length) actualSource = gameMode === 'ai' ? 'Classic fallback' : 'Classic';
      }

      // Fallback filtering if still empty or guest mode
      if (loadedRiddles.length === 0) {
        actualSource = 'Sample practice';
        loadedRiddles = FALLBACK_RIDDLES.filter(r =>
          (category === 'General Knowledge' || r.category === category) && r.difficulty === difficulty
        );
      }

      if (loadedRiddles.length === 0) {
        loadedRiddles = FALLBACK_RIDDLES;
      }

      setSessionSource(actualSource);
      setRoundResults([]);
      setResultSaveStatus('idle');
      setShowExitConfirm(false);
      setRiddles(loadedRiddles);
      setCurrentIndex(0);
      setScore(0);
      setStreak(0);
      setMaxStreak(0);
      setRiddlesSolved(0);
      setHintsUsedTotal(0);
      setSessionSeconds(0);
      setNewAchievements([]);

      resetRiddleTurn(loadedRiddles[0]);
      setStep('play');
    } catch (error) {
      console.error('Start game error:', error);
      setSetupError('Failed to load riddles. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function resetRiddleTurn(riddleObj) {
    setAttempts(3);
    setUserAnswer('');
    setFeedback({ text: '', type: '' });
    setIsAnswered(false);
    setRiddleSeconds(0);
    setExplanation('');
    setShowChat(false);
    setChatMessages([]);
    setChatInput('');

    // Progressive hints
    setUnlockedHints([]);
    setHintLevel(0);
  }

  // Request Progressive Hint (Level 1, 2, or 3)
  async function handleRequestProgressiveHint() {
    const nextLevel = hintLevel + 1;
    if (nextLevel > 3 || isAnswered || hintLoading) return;

    setHintLoading(true);
    const currentRiddle = riddles[currentIndex];
    const riddleId = currentRiddle._id || currentRiddle.id;

    try {
      let hintText = '';

      if (isAuthenticated && riddleId) {
        const data = await api.getAIProgressiveHint(riddleId, nextLevel, currentRiddle);
        hintText = data.hint;
      } else if (currentRiddle.hints && currentRiddle.hints[nextLevel - 1]) {
        hintText = currentRiddle.hints[nextLevel - 1];
      } else {
        hintText = currentRiddle.hint || 'Think carefully about each clue.';
      }

      setUnlockedHints(prev => [...prev, { level: nextLevel, text: hintText }]);
      setHintLevel(nextLevel);
      setHintsUsedTotal(prev => prev + 1);
    } catch (err) {
      console.error('Hint retrieval error:', err);
      // Fallback local hint
      const fallbackHint = currentRiddle.hint || 'Consider alternative meanings.';
      setUnlockedHints(prev => [...prev, { level: nextLevel, text: fallbackHint }]);
      setHintLevel(nextLevel);
    } finally {
      setHintLoading(false);
    }
  }

  // Handle answer submission
  async function handleSubmitAnswer() {
    if (answerLock.current || isAnswered) return;
    answerLock.current = true;
    setAnswering(true);
    try { await submitAnswerCore(); }
    finally { answerLock.current = false; setAnswering(false); }
  }

  async function submitAnswerCore() {
    if (!userAnswer.trim()) {
      setFeedback({ text: 'Please enter an answer.', type: 'feedback-warning' });
      return;
    }

    const currentRiddle = riddles[currentIndex];
    const riddleId = currentRiddle._id || currentRiddle.id;
    const isFinal = attempts - 1 <= 0;

    let isCorrect = false;
    let feedbackText = '';
    let revealedAnswer = '';
    let revealedExplanation = '';

    if (isAuthenticated && riddleId) {
      try {
        const res = await api.evaluateAIAnswer(riddleId, userAnswer, isFinal, currentRiddle);
        isCorrect = res.isCorrect;
        feedbackText = res.feedback;
        if (res.correctAnswer) revealedAnswer = res.correctAnswer;
        if (res.explanation) revealedExplanation = res.explanation;
      } catch (err) {
        // Local evaluation fallback
        const cleanUser = userAnswer.toLowerCase().trim().replace(/^(a|an|the)\s+/, '');
        const cleanAns = (currentRiddle.answer || '').toLowerCase().trim().replace(/^(a|an|the)\s+/, '');
        isCorrect = cleanUser === cleanAns;
        feedbackText = isCorrect ? 'Correct! 🎉' : 'Incorrect. Try again!';
      }
    } else {
      const cleanUser = userAnswer.toLowerCase().trim().replace(/^(a|an|the)\s+/, '');
      const cleanAns = (currentRiddle.answer || '').toLowerCase().trim().replace(/^(a|an|the)\s+/, '');
      isCorrect = cleanUser === cleanAns;
      feedbackText = isCorrect ? 'Correct! 🎉' : 'Incorrect. Try again!';
    }

    if (isCorrect) {
      // Version 2/3 Scoring: Base * Streak Multiplier + Time Bonus - Progressive Hint Deduction
      const basePoints = { Easy: 10, Medium: 20, Hard: 30, Expert: 40 }[difficulty] || 10;
      const streakMultiplier = Math.min(1 + streak * 0.5, 3);

      let timeBonus = 0;
      if (riddleSeconds <= 10) timeBonus = 5;
      else if (riddleSeconds <= 20) timeBonus = 3;
      else if (riddleSeconds <= 30) timeBonus = 1;

      let earned = Math.floor(basePoints * streakMultiplier) + timeBonus;

      // Deduct points proportionally if hints were used (10% per hint level)
      if (hintLevel > 0) {
        const deductionFactor = Math.max(0.5, 1 - (hintLevel * 0.15));
        earned = Math.floor(earned * deductionFactor);
      }

      const newScore = score + earned;
      const newStreak = streak + 1;
      const newMaxStreak = Math.max(maxStreak, newStreak);

      setScore(newScore);
      setStreak(newStreak);
      setMaxStreak(newMaxStreak);
      setRiddlesSolved(prev => prev + 1);
      setRoundResults(prev => [...prev, { question: currentRiddle.question, correct: true, points: earned, answer: revealedAnswer || currentRiddle.answer || userAnswer, explanation: revealedExplanation || currentRiddle.explanation || '' }]);
      setIsAnswered(true);
      setFeedback({ text: feedbackText || `Correct! +${earned} points earned! 🎉`, type: 'feedback-correct' });

      // Fetch or set explanation
      fetchExplanation(currentRiddle, revealedExplanation);
    } else {
      const remaining = attempts - 1;
      setAttempts(remaining);

      if (remaining > 0) {
        setStreak(0); // Reset streak on incorrect answer
        setUserAnswer('');
        setFeedback({ text: feedbackText || `Incorrect. ${remaining} attempt(s) remaining!`, type: 'feedback-incorrect' });
      } else {
        setStreak(0);
        setIsAnswered(true);
        const displayAns = revealedAnswer || currentRiddle.answer || 'Unrevealed';
        setRoundResults(prev => [...prev, { question: currentRiddle.question, correct: false, points: 0, answer: displayAns, explanation: revealedExplanation || currentRiddle.explanation || '' }]);
        setFeedback({ text: `Out of attempts! The answer was: "${displayAns}"`, type: 'feedback-incorrect' });

        // Reveal explanation
        fetchExplanation(currentRiddle, revealedExplanation);
      }
    }
  }

  async function fetchExplanation(riddleObj, cachedExpl) {
    if (cachedExpl) {
      setExplanation(cachedExpl);
      return;
    }
    if (riddleObj.explanation) {
      setExplanation(riddleObj.explanation);
      return;
    }

    const riddleId = riddleObj._id || riddleObj.id;
    if (isAuthenticated && riddleId) {
      try {
        const data = await api.getAIRiddleExplanation(riddleId, riddleObj);
        setExplanation(data.explanation || '');
      } catch (err) {
        setExplanation(`The answer "${riddleObj.answer}" fits the clues.`);
      }
    } else {
      setExplanation(`The answer "${riddleObj.answer}" fits the riddle clues.`);
    }
  }

  // Send Grounded Chat Message to AI Companion
  async function handleSendChatMessage(e) {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userMsg = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatLoading(true);

    const currentRiddle = riddles[currentIndex];
    const riddleId = currentRiddle._id || currentRiddle.id;

    try {
      const res = await api.sendAIRiddleChat(
        riddleId,
        userMsg,
        chatMessages,
        isAnswered,
        currentRiddle
      );
      setChatMessages(prev => [...prev, { role: 'model', text: res.reply }]);
    } catch (err) {
      setChatMessages(prev => [...prev, {
        role: 'model',
        text: "I am having trouble answering right now. Re-read the clues and compare them with the hints!"
      }]);
    } finally {
      setChatLoading(false);
    }
  }

  function handleNextRiddle() {
    if (currentIndex + 1 >= riddles.length) {
      finishGame();
    } else {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      resetRiddleTurn(riddles[nextIdx]);
    }
  }

  async function finishGame() {
    clearInterval(timerRef.current);
    setStep('completion');

    if (isAuthenticated) {
      setResultSaveStatus('saving');
      try {
        const resultData = {
          score,
          category,
          difficulty,
          riddlesSolved,
          totalRiddles: riddles.length,
          timeTaken: sessionSeconds,
          maxStreak,
          hintsUsed: hintsUsedTotal,
          gameMode,
          topic: topic.trim()
        };

        const res = await api.saveGameResult(resultData);
        setResultSaveStatus('saved');
        if (res.newAchievements && res.newAchievements.length > 0) {
          setNewAchievements(res.newAchievements);
        }
      } catch (err) {
        console.error('Failed to save game result:', err);
        setResultSaveStatus('error');
      }
    }
  }

  const currentRiddle = riddles[currentIndex] || {};
  const accuracy = riddles.length ? Math.round(riddlesSolved / riddles.length * 100) : 0;
  const selectedDifficulty = DIFFICULTIES.find(([level]) => level === difficulty) || DIFFICULTIES[0];
  const guestAI = gameMode === 'ai' && !isAuthenticated;
  const busy = answering || hintLoading || chatLoading;

  return (
    <div className="container game-shell">
      {step === 'setup' && (
        <>
          <div className="game-page-heading">
            <div><p className="game-kicker">01 / YOUR CHALLENGE</p><h1>Choose your challenge<span>.</span></h1><p>Every great answer begins with a question. Make this one yours.</p></div>
            <span className="game-mode-note">{isAuthenticated ? 'PLAYER MODE' : 'GUEST PRACTICE'}</span>
          </div>
          <div className="setup-layout">
            <div className="setup-main">
              <section className="setup-section" aria-labelledby="mode-title">
                <div className="section-step"><span>01</span><h2 id="mode-title">Pick a mode</h2></div>
                <div className="mode-cards">
                  <button type="button" aria-pressed={gameMode === 'classic'} className={'mode-card ' + (gameMode === 'classic' ? 'selected' : '')} onClick={() => setGameMode('classic')}>
                    <span className="mode-symbol" aria-hidden="true">◇</span><strong>Classic riddles</strong><span>Curated puzzles for the timeless solver.</span><span className="select-marker" aria-hidden="true">{gameMode === 'classic' ? '✓' : ''}</span>
                  </button>
                  <button type="button" aria-pressed={gameMode === 'ai'} className={'mode-card ' + (gameMode === 'ai' ? 'selected' : '')} onClick={() => setGameMode('ai')}>
                    <span className="mode-symbol gold-symbol" aria-hidden="true">✦</span><strong>AI-generated riddles</strong><span>Fresh questions on a theme of your choice.</span><span className="select-marker" aria-hidden="true">{gameMode === 'ai' ? '✓' : ''}</span>
                  </button>
                </div>
                {guestAI && <p className="setup-notice">AI generation requires an account. <Link to="/login">Sign in</Link> or choose Classic to practise as a guest.</p>}
                {recommendation && gameMode === 'ai' && <button type="button" className="recommend-badge" onClick={applyRecommendation}>Suggested for you: {recommendation.recommendedCategory} · {recommendation.recommendedDifficulty} <span aria-hidden="true">↗</span></button>}
              </section>
              <section className="setup-section" aria-labelledby="category-title">
                <div className="section-step"><span>02</span><h2 id="category-title">Select a category</h2></div>
                <p className="section-helper">Explore different kinds of thinking.</p>
                <div className="category-grid">
                  {CATEGORY_OPTIONS.map(([name,description]) => <button type="button" key={name} aria-pressed={category === name} onClick={() => setCategory(name)} className={'category-chip ' + (category === name ? 'selected' : '')}><strong>{name}</strong><span>{description}</span></button>)}
                </div>
                {!isAuthenticated && <p className="section-helper guest-note">Guest practice uses a limited sample collection. If an exact match is unavailable, a mixed set is used.</p>}
              </section>
              <section className="setup-section" aria-labelledby="difficulty-title">
                <div className="section-step"><span>03</span><h2 id="difficulty-title">Set your difficulty</h2></div>
                <div className="difficulty-grid">
                  {DIFFICULTIES.map(([name,points,label],i) => <button key={name} type="button" aria-pressed={difficulty === name} onClick={() => setDifficulty(name)} className={'difficulty-card diff-' + name.toLowerCase() + (difficulty === name ? ' selected' : '')}><span className="difficulty-bars" aria-hidden="true">{Array.from({length:4},(_,j)=><i key={j} className={j<=i?'filled':''} />)}</span><strong>{name}</strong><span>{points} base pts</span><small>{label}</small></button>)}
                </div>
                {gameMode === 'ai' && <div className="topic-field"><label htmlFor="topic-input">Theme <span>OPTIONAL</span></label><input id="topic-input" type="text" value={topic} onChange={e=>setTopic(e.target.value)} maxLength={60} placeholder="e.g. Space exploration, Algorithms, Ancient Rome" disabled={guestAI} /></div>}
              </section>
            </div>
            <aside className="setup-summary" aria-label="Challenge summary">
              <div className="summary-emblem" aria-hidden="true">◇</div><p className="game-kicker">YOUR NEXT QUEST</p><h2>Ready to think?</h2>
              <dl><div><dt>Mode</dt><dd>{gameMode === 'ai' ? 'AI-generated' : 'Classic'}</dd></div><div><dt>Category</dt><dd>{category}</dd></div><div><dt>Difficulty</dt><dd>{difficulty}</dd></div><div><dt>Base points</dt><dd>{selectedDifficulty[1]} / solve</dd></div><div><dt>Attempts</dt><dd>3 / riddle</dd></div></dl>
              <p className="summary-help">Solve riddles, build a streak and use hints wisely.</p>
              {guestAI ? <><Link to="/login" className="btn game-primary">Sign in to use AI <span aria-hidden="true">→</span></Link><button className="plain-game-btn" type="button" onClick={()=>setGameMode('classic')}>Play classic as a guest</button></> : <button type="button" onClick={handleStartGame} className="btn game-primary" disabled={loading}>{loading ? 'Preparing your challenge…' : 'Start challenge'}<span aria-hidden="true">→</span></button>}
              {loading && <p className="game-status" role="status">Preparing riddles. This can take a few seconds.</p>}
              {setupError && <p role="alert" className="game-feedback feedback-incorrect">{setupError}</p>}
              {!isAuthenticated && <p className="summary-help">Sign in to save scores and achievements.</p>}
            </aside>
          </div>
        </>
      )}

      {step === 'play' && (
        <>
          <div className="arena-heading">
            <div><p className="game-kicker">THE PUZZLE ARENA</p><h1>Riddle {currentIndex + 1}<span> / {riddles.length}</span></h1><p>{sessionSource} · {currentRiddle.difficulty || difficulty}</p></div>
            <button className="plain-game-btn" type="button" disabled={busy} onClick={()=>setShowExitConfirm(!showExitConfirm)} aria-expanded={showExitConfirm}>Exit challenge</button>
          </div>
          {showExitConfirm && <div className="exit-warning" role="alert"><div><strong>Leave this challenge?</strong><p>Your unfinished game will not be saved.</p></div><div><button type="button" className="btn btn-secondary" onClick={()=>setShowExitConfirm(false)}>Keep playing</button><button type="button" className="btn" onClick={()=>{setStep('setup');setShowExitConfirm(false);setShowChat(false);}}>Exit</button></div></div>}
          <div className="arena-progress" role="progressbar" aria-label="Challenge progress" aria-valuemin={0} aria-valuemax={riddles.length} aria-valuenow={currentIndex+(isAnswered?1:0)}><span style={{width:((currentIndex+(isAnswered?1:0))/riddles.length*100)+'%'}} /></div>
          <div className="arena-stats">
            <div><span>SCORE</span><strong>{score}<small> pts</small></strong></div><div><span>STREAK</span><strong>×{streak}</strong></div><div><span>TIME</span><strong>{formatTime(sessionSeconds)}</strong></div>
            <div><span>ATTEMPTS</span><div className="attempt-dots" aria-label={attempts+' of 3 attempts remaining'}>{[0,1,2].map(i=><i key={i} className={i<attempts?'available':''} aria-hidden="true"/>)}</div></div>
          </div>
          <div className="arena-grid">
            <section className="puzzle-card" aria-labelledby="riddle-title">
              <div className="puzzle-meta"><span className="puzzle-tag">{currentRiddle.category || category}</span><span className={'puzzle-tag difficulty-tag diff-'+(currentRiddle.difficulty || difficulty).toLowerCase()}>{currentRiddle.difficulty || difficulty}</span>{currentRiddle.source==='ai'&&<span className="puzzle-tag">AI RIDDLE</span>}{currentRiddle.topic&&<span className="puzzle-tag">{currentRiddle.topic}</span>}</div>
              <div className="puzzle-question"><span className="puzzle-diamond" aria-hidden="true">?</span><h2 id="riddle-title">{currentRiddle.question}</h2></div>
              <div className="answer-area">
                {!isAnswered ? <form onSubmit={e=>{e.preventDefault();handleSubmitAnswer();}}><label htmlFor="riddle-answer">Your answer</label><div className="answer-row"><input id="riddle-answer" type="text" autoComplete="off" value={userAnswer} disabled={answering} onChange={e=>setUserAnswer(e.target.value)} placeholder="Type your guess…" autoFocus/><button type="submit" className="btn" disabled={answering || !userAnswer.trim()}>{answering?'Checking…':'Submit guess'} <span aria-hidden="true">→</span></button></div></form> : <button type="button" className="btn game-primary" onClick={handleNextRiddle} disabled={busy}>{currentIndex+1>=riddles.length?'See results':'Next riddle'} <span aria-hidden="true">→</span></button>}
                {feedback.text&&<div className={'game-feedback '+feedback.type} role="status">{feedback.text}</div>}
                {isAnswered&&explanation&&<div className="answer-explanation"><strong>Why it fits</strong><p>{explanation}</p></div>}
              </div>
            </section>
            <aside className="help-panel" aria-label="Riddle help">
              <div className="panel-heading"><span aria-hidden="true">✦</span><div><p className="game-kicker">NEED A NUDGE?</p><h2>Hints</h2></div></div>
              <p className="section-helper">Unlock progressively clearer clues. Each hint level reduces earned points by 15%.</p>
              <div className="hint-steps">{HINT_NAMES.map((name,i)=><div key={name} className={'hint-step '+(hintLevel>i?'unlocked':'')}><span className="hint-number">{hintLevel>i?'✓':i+1}</span><div><strong>{name}</strong><small>{(i+1)*15}% total deduction</small></div></div>)}</div>
              <button className="btn btn-secondary hint-action" type="button" disabled={hintLevel>=3 || isAnswered || hintLoading || answering} onClick={handleRequestProgressiveHint}>{hintLoading?'Loading hint…':hintLevel>=3?'All hints unlocked':'Unlock hint '+(hintLevel+1)}</button>
              {unlockedHints.length>0&&<div className="hint-list">{unlockedHints.map(h=><div className="hint-box" key={h.level}><strong>Hint {h.level}</strong><p>{h.text}</p></div>)}</div>}
              <div className="companion-launch"><p className="game-kicker">AI COMPANION</p><p>Explore clues without revealing the answer.</p>{isAuthenticated?<button type="button" className="btn btn-secondary" onClick={()=>setShowChat(!showChat)} aria-expanded={showChat} aria-controls="companion-panel">{showChat?'Hide companion':'Ask AI companion'}</button>:<Link className="plain-game-btn" to="/login">Sign in to unlock →</Link>}</div>
            </aside>
            {showChat&&isAuthenticated&&<section id="companion-panel" className="companion-panel" aria-label="AI riddle companion"><div className="companion-header"><div><p className="game-kicker">AI COMPANION</p><h2>Let's think together.</h2></div><button type="button" className="plain-game-btn" aria-label="Close companion" onClick={()=>setShowChat(false)}>Close ×</button></div><div className="chat-messages" role="log" aria-live="polite"><div className="chat-bubble chat-ai">Ask about a clue, a tricky word or the context. I won't spoil the solution.</div>{chatMessages.map((msg,idx)=><div key={idx} className={'chat-bubble '+(msg.role==='user'?'chat-user':'chat-ai')}>{msg.text}</div>)}{chatLoading&&<div className="chat-bubble chat-ai">Thinking…</div>}</div><form onSubmit={handleSendChatMessage} className="chat-input-bar"><label className="sr-only" htmlFor="companion-message">Ask about a clue</label><input id="companion-message" type="text" value={chatInput} onChange={e=>setChatInput(e.target.value)} placeholder="Ask about a clue…" disabled={chatLoading} maxLength={200}/><button type="submit" className="btn" disabled={chatLoading||!chatInput.trim()}>Send</button></form></section>}
          </div>
        </>
      )}

      {step === 'completion' && (
        <div className="completion-wrap">
          <section className="completion-hero"><p className="game-kicker">CHALLENGE COMPLETE</p><h1>Curiosity rewarded<span>.</span></h1><p>{riddlesSolved===riddles.length?'Excellent work. You solved every riddle.':'Every riddle is a chance to learn something new.'}</p><div className="result-score"><span>YOUR SCORE</span><strong>{score}</strong><small>POINTS</small></div><p className="result-mode">{sessionSource} · {category} · {difficulty}</p><div className="result-stats"><div><span>ACCURACY</span><strong>{accuracy}%</strong></div><div><span>SOLVED</span><strong>{riddlesSolved}/{riddles.length}</strong></div><div><span>MAX STREAK</span><strong>×{maxStreak}</strong></div><div><span>TIME</span><strong>{formatTime(sessionSeconds)}</strong></div><div><span>HINTS</span><strong>{hintsUsedTotal}</strong></div></div>
          {!isAuthenticated&&<p className="result-notice">This guest score isn't saved. <Link to="/register">Create an account</Link> to keep future progress.</p>}{isAuthenticated&&resultSaveStatus==='saving'&&<p role="status" className="result-notice">Saving your result…</p>}{isAuthenticated&&resultSaveStatus==='saved'&&<p role="status" className="result-notice">Your result has been saved.</p>}{isAuthenticated&&resultSaveStatus==='error'&&<p role="alert" className="result-notice">Your result couldn't be saved. Your score is still shown here.</p>}
          <div className="result-actions"><button type="button" className="btn" disabled={resultSaveStatus==='saving'} onClick={()=>setStep('setup')}>Play again →</button><Link to="/leaderboard" className="btn btn-secondary">Leaderboard</Link></div></section>
          {newAchievements.length>0&&<section className="result-panel"><p className="game-kicker">MILESTONE REACHED</p><h2>Achievements unlocked</h2><div className="achievement-badge-list">{newAchievements.map((ach,idx)=><div className="achievement-chip" key={ach.id||idx}><span aria-hidden="true">{ach.icon}</span><div><strong>{ach.name}</strong><p>{ach.description}</p></div></div>)}</div></section>}
          {roundResults.length>0&&<section className="result-panel"><p className="game-kicker">YOUR RIDDLE RECAP</p><h2>What you learned</h2><div className="recap-list">{roundResults.map((round,i)=><article key={i}><div className="recap-meta"><span className={round.correct?'recap-solved':'recap-missed'}>{round.correct?'Solved':'Not solved'}</span><span>+{round.points} pts</span></div><h3>{i+1}. {round.question}</h3>{round.answer&&<p><strong>Answer:</strong> {round.answer}</p>}{round.explanation&&<p>{round.explanation}</p>}</article>)}</div></section>}
        </div>
      )}
    </div>
  );
}
