'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

/* ===== 20-DAY SCHEDULE DATA ===== */
const weeks = [
  { id: 1, label: '🔍 Week 1 — Explore & Discover', desc: 'Building curiosity, first impressions, and excitement for what\'s ahead.', days: [
    { n: 1, day: 'MON', subj: 'eng', subject: 'English', emoji: '📖', title: 'Story Time — Build a Character!', hook: 'Every child creates their own hero and shares their story.' },
    { n: 2, day: 'TUE', subj: 'math', subject: 'Maths & Logic', emoji: '🔢', title: 'Number Magic & Brain Teasers', hook: 'Puzzles, patterns and a math magic show.' },
    { n: 3, day: 'WED', subj: 'sci', subject: 'Science', emoji: '🌋', title: 'Kitchen Volcano Experiment!', hook: 'Hands-on fizzing volcano with baking soda & vinegar.' },
    { n: 4, day: 'THU', subj: 'art', subject: 'Art & Creativity', emoji: '🎨', title: 'Draw What You Hear', hook: 'Listening + imagination = surprise artwork!' },
    { n: 5, day: 'FRI', subj: 'fun', subject: 'Mega Fun Friday', emoji: '🎤', title: 'Show & Tell — My Special Object!', hook: 'Public speaking practice with their favourite thing.' },
  ]},
  { id: 2, label: '🎨 Week 2 — Create & Communicate', desc: 'Hands-on making, real-world connections, and finding your voice.', days: [
    { n: 6, day: 'MON', subj: 'eng', subject: 'English', emoji: '🔍', title: 'Word Detective — Vocabulary Pictionary', hook: 'Draw clues, guess words, build vocabulary.' },
    { n: 7, day: 'TUE', subj: 'math', subject: 'Maths & Logic', emoji: '🛒', title: 'Maths in the Real World', hook: 'Budgeting, measuring, and everyday number skills.' },
    { n: 8, day: 'WED', subj: 'sci', subject: 'Science', emoji: '🦁', title: 'Animal Kingdom Deep Dive', hook: 'Research an animal, present like David Attenborough!' },
    { n: 9, day: 'THU', subj: 'art', subject: 'Art & Creativity', emoji: '💬', title: 'Make a Comic Strip!', hook: 'Characters, speech bubbles, storyline — full comic.' },
    { n: 10, day: 'FRI', subj: 'life', subject: 'Life Skills Friday', emoji: '🍳', title: 'Mini Live Cooking Challenge', hook: 'No-fire recipes kids can make independently.' },
  ]},
  { id: 3, label: '🏆 Week 3 — Think & Perform', desc: 'Competitions, debate, performance, and deeper thinking across all subjects.', days: [
    { n: 11, day: 'MON', subj: 'eng', subject: 'English', emoji: '🏅', title: 'Grammar Relay & Spelling Bee', hook: 'Team-based spelling and grammar showdown.' },
    { n: 12, day: 'TUE', subj: 'math', subject: 'Maths & Logic', emoji: '🧮', title: 'Maths Olympics', hook: 'Timed challenges, logic puzzles, mental maths.' },
    { n: 13, day: 'WED', subj: 'sci', subject: 'Science', emoji: '🌱', title: 'Build a Mini Ecosystem', hook: 'Design a balanced ecosystem in a jar.' },
    { n: 14, day: 'THU', subj: 'fun', subject: 'Mega Fun', emoji: '🎵', title: 'Music, Movement & Talent Show', hook: 'Dance, sing, perform — pure energy!' },
    { n: 15, day: 'FRI', subj: 'life', subject: 'Life Skills', emoji: '⚖️', title: 'Debate Club — For or Against?', hook: 'Critical thinking, empathy, and persuasion.' },
  ]},
  { id: 4, label: '🎭 Week 4 — Present & Celebrate', desc: 'Showcasing learning, building pride, and the Grand Finale celebration.', days: [
    { n: 16, day: 'MON', subj: 'eng', subject: 'English', emoji: '☕', title: 'Poetry Café', hook: 'Write and perform original poems.' },
    { n: 17, day: 'TUE', subj: 'math', subject: 'Maths & Logic', emoji: '💻', title: 'Unplugged Coding — Logic Without a Screen', hook: 'Algorithms, sequences, and computational thinking.' },
    { n: 18, day: 'WED', subj: 'sci', subject: 'Science', emoji: '🏆', title: 'Science Quiz Championship', hook: 'Everything they\'ve learned — quiz bowl style.' },
    { n: 19, day: 'THU', subj: 'art', subject: 'Art & Creativity', emoji: '💡', title: 'Design Your Dream Invention', hook: 'Sketch, name, and pitch an invention.' },
    { n: 20, day: 'FRI', subj: 'fun', subject: 'Grand Finale', emoji: '🎓', title: 'Talent Showcase & Certificate Ceremony', hook: 'The big celebration — parents invited!' },
  ]},
];

/* ===== QUIZ DATA ===== */
const quizData = [
  { q: 'What gas makes the volcano fizz?', emoji: '🌋', opts: ['O₂','CO₂','H₂','N₂'], ans: 1 },
  { q: 'Which word is a verb?', emoji: '📖', opts: ['Happy','Run','Blue','Table'], ans: 1 },
  { q: 'What is 15 × 4?', emoji: '🔢', opts: ['50','55','60','65'], ans: 2 },
  { q: 'Which planet is closest to the Sun?', emoji: '🪐', opts: ['Venus','Earth','Mercury','Mars'], ans: 2 },
  { q: 'What do plants need to make food?', emoji: '🌱', opts: ['Moonlight','Sunlight','Starlight','Lamplight'], ans: 1 },
  { q: 'How many sides does a hexagon have?', emoji: '📐', opts: ['5','6','7','8'], ans: 1 },
  { q: 'Which sense do your ears help with?', emoji: '👂', opts: ['Sight','Taste','Hearing','Touch'], ans: 2 },
];

export default function HomePage() {
  const [activeWeek, setActiveWeek] = useState(0);
  const [stars, setStars] = useState(0);
  const [badgeMsg, setBadgeMsg] = useState('');
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [quizFeedback, setQuizFeedback] = useState('');
  const [quizSelected, setQuizSelected] = useState(-1);
  const [quizDone, setQuizDone] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formName, setFormName] = useState('');
  const formRef = useRef();

  useEffect(() => {
    // Scroll reveal
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
    }, { threshold: .12 });
    document.querySelectorAll('.fade-in').forEach(el => obs.observe(el));

    // Navbar scroll
    const navbar = document.getElementById('navbar');
    const onScroll = () => { if (navbar) navbar.style.boxShadow = window.scrollY > 50 ? '0 4px 20px rgba(0,0,0,.08)' : 'none'; };
    window.addEventListener('scroll', onScroll);

    // Mobile menu
    const ham = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    if (ham && navLinks) {
      ham.addEventListener('click', () => navLinks.classList.toggle('open'));
      navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));
    }

    // FAQ accordion
    document.querySelectorAll('.faq-q').forEach(q => {
      q.addEventListener('click', () => {
        const item = q.parentElement;
        document.querySelectorAll('.faq-item').forEach(i => { if (i !== item) i.classList.remove('open'); });
        item.classList.toggle('open');
      });
    });

    return () => { window.removeEventListener('scroll', onScroll); obs.disconnect(); };
  }, []);

  // Tap Sparky
  function collectStar() {
    if (stars >= 10) return;
    const next = stars + 1;
    setStars(next);
    if (next === 3) setBadgeMsg('⭐ Nice start!');
    else if (next === 5) setBadgeMsg('🌟 Halfway there!');
    else if (next === 8) setBadgeMsg('🔥 Almost done!');
    else if (next === 10) { setBadgeMsg('🏆 ULTIMATE EXPLORER!'); triggerConfetti(); }
  }

  // Quiz
  function handleQuizAnswer(idx) {
    if (quizAnswered) return;
    setQuizAnswered(true);
    setQuizSelected(idx);
    const correct = idx === quizData[quizIdx].ans;
    if (correct) { setQuizScore(s => s + 1); setQuizFeedback('✅ Correct!'); }
    else setQuizFeedback('❌ Oops! Wrong answer.');
  }
  function nextQuestion() {
    if (quizIdx + 1 >= quizData.length) { setQuizDone(true); return; }
    setQuizIdx(i => i + 1);
    setQuizAnswered(false);
    setQuizFeedback('');
    setQuizSelected(-1);
  }
  function resetQuiz() {
    setQuizIdx(0); setQuizScore(0); setQuizAnswered(false); setQuizFeedback(''); setQuizSelected(-1); setQuizDone(false);
  }

  // Enrollment
  async function handleEnroll(e) {
    e.preventDefault();
    const fd = new FormData(formRef.current);
    const body = { childName: fd.get('childName'), childAge: fd.get('childAge'), parentName: fd.get('parentName'), email: fd.get('email'), phone: fd.get('phone'), batch: fd.get('batch') };
    await fetch('/api/enrollments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    setFormName(body.childName);
    setFormSuccess(true);
    triggerConfetti();
  }

  function triggerConfetti() {
    const colors = ['#FF6B6B','#FFD93D','#6BCB77','#4ECDC4','#A855F7','#FF9A3C'];
    for (let i = 0; i < 60; i++) {
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.left = Math.random() * 100 + 'vw';
      el.style.top = '-10px';
      el.style.width = (Math.random() * 8 + 4) + 'px';
      el.style.height = (Math.random() * 8 + 4) + 'px';
      el.style.background = colors[Math.floor(Math.random() * colors.length)];
      el.style.borderRadius = Math.random() > .5 ? '50%' : '2px';
      el.style.animationDuration = (Math.random() * 1.5 + 1.5) + 's';
      el.style.animationDelay = (Math.random() * .8) + 's';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 4000);
    }
  }

  const currentWeek = weeks[activeWeek];

  return (
    <>
      {/* BG SHAPES */}
      <div className="bg-shapes">
        <div className="shape" style={{width:220,height:220,background:'var(--coral)',top:'10%',left:'5%',animationDelay:'0s'}}/>
        <div className="shape" style={{width:160,height:160,background:'var(--mint)',top:'60%',left:'80%',animationDelay:'-2s'}}/>
        <div className="shape" style={{width:320,height:320,background:'var(--sun)',top:'30%',left:'50%',animationDelay:'-4s'}}/>
        <div className="shape" style={{width:110,height:110,background:'var(--sky)',top:'80%',left:'20%',animationDelay:'-6s'}}/>
        <div className="shape" style={{width:190,height:190,background:'var(--grape)',top:'5%',left:'70%',animationDelay:'-3s'}}/>
      </div>

      {/* NAVBAR */}
      <nav className="navbar" id="navbar">
        <a href="#" className="nav-logo"><span className="spark">Spark</span><span className="bolt">⚡</span><span className="camp">Camp</span></a>
        <button className="hamburger" id="hamburger" aria-label="Toggle menu"><span/><span/><span/></button>
        <ul className="nav-links" id="navLinks">
          <li><a href="#batches">Batches</a></li>
          <li><a href="#subjects">Subjects</a></li>
          <li><a href="#journey">20-Day Plan</a></li>
          <li><a href="#games">Games</a></li>
          <li><a href="#faq">FAQ</a></li>
          <li><Link href="/programmes">Programmes</Link></li>
          <li><a href="#enroll" className="nav-cta">Enroll Now</a></li>
        </ul>
      </nav>

      {/* HERO */}
      <section className="hero" id="hero">
        <div className="hero-inner">
          <div className="hero-badge">⚡ SPARK CAMP 2026 · AGES 5–12 · 20 SESSIONS</div>
          <h1>
            <span>Welcome to</span><br/>
            <span className="gradient-text">Spark Camp! ⚡</span>
          </h1>
          <p className="hero-sub">Where Summer Gets Brilliant! 20 days of live, interactive learning across English, Maths, Science, Art &amp; Life Skills.</p>
          <div className="hero-pills">
            <span className="pill c-coral">📖 English</span>
            <span className="pill c-mint">🔢 Maths</span>
            <span className="pill c-sky">🌋 Science</span>
            <span className="pill c-grape">🎨 Art</span>
            <span className="pill c-peach">🍳 Life Skills</span>
          </div>
          <div className="hero-btns">
            <a href="#enroll" className="btn-3d">Claim Your Seat!</a>
            <a href="#journey" className="btn-outline">See 20-Day Plan</a>
          </div>
          <div className="emoji-row">
            {['🦁','🚀','🌋','🎨','🔭','📖','🏆'].map((e, i) => (
              <span key={i} style={{animationDelay: `${i * 0.2}s`}}>{e}</span>
            ))}
          </div>
        </div>
        <div className="scroll-hint">▼</div>
      </section>

      {/* STATS */}
      <div className="stats-strip">
        <div className="stats-grid">
          <div className="stat-item fade-in"><div className="num">20</div><div className="label">Fun Days</div></div>
          <div className="stat-item fade-in"><div className="num">5–12</div><div className="label">Age Group</div></div>
          <div className="stat-item fade-in"><div className="num">6</div><div className="label">Subjects</div></div>
          <div className="stat-item fade-in"><div className="num">2</div><div className="label">Batches</div></div>
        </div>
      </div>

      {/* BATCHES */}
      <section className="batches-bg section-pad" id="batches">
        <div className="container">
          <h2 className="section-title fade-in">Choose Your Batch</h2>
          <p className="section-sub fade-in">Two flexible formats — same amazing experience</p>
          <div className="batch-cards">
            {/* Weekday */}
            <div className="batch-card fade-in">
              <div className="batch-card-header bg-coral">
                <span className="batch-icon">🏫</span>
                <h3>Weekday Warriors</h3>
                <p>Monday to Friday — 1 Hour Daily</p>
                <span className="batch-status">⏳ Filling Fast!</span>
              </div>
              <div className="batch-card-body">
                <div className="batch-schedule">
                  <div className="sched-row"><span className="sched-icon">📅</span><div className="sched-info"><strong>Monday – Friday</strong><span>5 days/week · 20 sessions total</span></div></div>
                  <div className="sched-row"><span className="sched-icon">⏰</span><div className="sched-info"><strong>1 Hour Per Day</strong><span>Morning or afternoon slot</span></div></div>
                  <div className="sched-row"><span className="sched-icon">📆</span><div className="sched-info"><strong>4 Weeks Total</strong><span>Starts April 7, 2026</span></div></div>
                  <div className="sched-row"><span className="sched-icon">🎓</span><div className="sched-info"><strong>FREE Digital Certificate!</strong><span>Personalised for every child</span></div></div>
                </div>
                <div className="batch-price"><div className="price">₹1,999 <span>/ child</span></div></div>
                <a href="#enroll" className="enroll-btn coral">Enroll Now →</a>
              </div>
            </div>
            {/* Weekend */}
            <div className="batch-card fade-in">
              <div className="batch-card-header bg-grape">
                <span className="batch-icon">🎉</span>
                <h3>Weekend Explorers</h3>
                <p>Saturday &amp; Sunday — 2 Hours Each</p>
                <span className="batch-status">🚨 Only 5 Seats Left!</span>
              </div>
              <div className="batch-card-body">
                <div className="batch-schedule">
                  <div className="sched-row"><span className="sched-icon">📅</span><div className="sched-info"><strong>Saturday + Sunday</strong><span>2 days/week · 20 sessions total</span></div></div>
                  <div className="sched-row"><span className="sched-icon">⏰</span><div className="sched-info"><strong>2 Hours Per Day</strong><span>With 10-min movement break</span></div></div>
                  <div className="sched-row"><span className="sched-icon">📆</span><div className="sched-info"><strong>5 Weekends</strong><span>Starts April 5, 2026</span></div></div>
                  <div className="sched-row"><span className="sched-icon">🎓</span><div className="sched-info"><strong>FREE Digital Certificate!</strong><span>Personalised for every child</span></div></div>
                </div>
                <div className="batch-price"><div className="price">₹1,999 <span>/ child</span></div></div>
                <a href="#enroll" className="enroll-btn grape">Enroll Now →</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SUBJECTS */}
      <section className="subjects-bg section-pad" id="subjects">
        <div className="container">
          <h2 className="section-title fade-in">What We Teach</h2>
          <p className="section-sub fade-in">Six exciting tracks, one unforgettable summer</p>
          <div className="subjects-grid">
            {[
              { cls: 'bg-eng', icon: '📖', name: 'English', desc: 'Creative writing, readers\' theatre, poetry slams and vocabulary games.', tags: ['Creative Writing','Spelling Bee','Poetry Café'] },
              { cls: 'bg-math', icon: '🔢', name: 'Maths & Logic', desc: 'Brain teasers, real-world budgeting, puzzles and unplugged coding.', tags: ['Olympics','Brain Teasers','Coding Logic'] },
              { cls: 'bg-sci', icon: '🌋', name: 'Science', desc: 'Kitchen volcanoes, ecosystem builders, animal deep-dives and quiz bowls.', tags: ['Experiments','Ecosystems','Quiz Champ'] },
              { cls: 'bg-art', icon: '🎨', name: 'Art & Creativity', desc: 'Comic strips, dream inventions, origami and music & movement.', tags: ['Comic Strips','Origami','Inventions'] },
              { cls: 'bg-life', icon: '🍳', name: 'Life Skills', desc: 'Debate club, cooking challenges, show & tell and public speaking.', tags: ['Debate Club','Cooking','Show & Tell'] },
              { cls: 'bg-fun', icon: '🎉', name: 'Mega Fun Days', desc: 'Talent shows, escape rooms, music sessions and the grand finale!', tags: ['Talent Shows','Escape Rooms','Certificates'] },
            ].map((s, i) => (
              <div key={i} className={`subject-card ${s.cls} fade-in`}>
                <span className="subj-icon">{s.icon}</span>
                <h3>{s.name}</h3>
                <p>{s.desc}</p>
                <div className="subj-tags">{s.tags.map((t, j) => <span key={j} className="subj-tag">{t}</span>)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 20-DAY JOURNEY */}
      <section className="journey-bg section-pad" id="journey">
        <div className="container">
          <h2 className="section-title fade-in">The 20-Day Journey</h2>
          <p className="section-sub fade-in">Four themed weeks, five sessions each</p>
          <div className="week-tabs fade-in">
            {weeks.map((w, i) => (
              <button key={i} className={`week-tab${activeWeek === i ? ' active' : ''}`} onClick={() => setActiveWeek(i)}>{w.label}</button>
            ))}
          </div>
          <div className="week-grid">
            {currentWeek.days.map(d => (
              <div key={d.n} className={`day-card ${d.subj}`}>
                <div className="day-num-badge">{d.n}</div>
                <div className="day-name">{d.day}</div>
                <span className="day-emoji">{d.emoji}</span>
                <div className="day-subject">{d.subject}</div>
                <div className="day-title">{d.title}</div>
                <div className="day-hook">{d.hook}</div>
                <div className="day-time">⏱️ 1 hr · Live on Zoom</div>
              </div>
            ))}
          </div>
          <div className="week-desc-box">
            <p>{currentWeek.desc}</p>
          </div>
        </div>
      </section>

      {/* GAMES */}
      <section className="sparky-section" id="games">
        <div className="container">
          <h2 className="section-title" style={{color:'white'}}>Play & Earn! 🎮</h2>
          <p className="section-sub" style={{color:'rgba(255,255,255,.85)'}}>Try these mini-games right here</p>
          <div className="sparky-outer">
            {/* Tap Sparky */}
            <div className="sparky-box" style={{textAlign:'center'}}>
              <h3>⚡ Tap Sparky!</h3>
              <p className="mg-sub">Collect 10 stars to unlock a badge</p>
              <div className="stars-tally">⭐ Stars: {stars} / 10</div>
              <div className="level-bar"><div className="level-fill" style={{width: `${stars * 10}%`}}/></div>
              <button className="spark-button" onClick={collectStar} disabled={stars >= 10}>
                <span style={{fontSize:'.8rem'}}>TAP!</span>
                <span>⚡</span>
              </button>
              <div id="badge-msg">{badgeMsg}</div>
            </div>

            {/* Quiz */}
            <div className="sparky-box">
              <h3>🧠 Camp Quiz!</h3>
              <p className="mg-sub">7 questions about camp topics</p>
              {!quizDone ? (
                <>
                  <div className="quiz-score-badge">Score: {quizScore}/{quizData.length}</div>
                  <div className="progress-bar"><div className="progress-fill" style={{width: `${((quizIdx) / quizData.length) * 100}%`}}/></div>
                  <div className="quiz-question">
                    <span className="q-emoji">{quizData[quizIdx].emoji}</span>
                    {quizData[quizIdx].q}
                  </div>
                  <div className="quiz-options">
                    {quizData[quizIdx].opts.map((o, i) => {
                      let cls = 'quiz-opt';
                      if (quizAnswered) {
                        if (i === quizData[quizIdx].ans) cls += ' correct';
                        else if (i === quizSelected) cls += ' wrong';
                        else cls += ' disabled';
                      }
                      return <button key={i} className={cls} onClick={() => handleQuizAnswer(i)}>{o}</button>;
                    })}
                  </div>
                  <div className="quiz-feedback">{quizFeedback}</div>
                  {quizAnswered && <button className="next-btn" onClick={nextQuestion}>{quizIdx + 1 < quizData.length ? 'Next →' : 'See Results'}</button>}
                </>
              ) : (
                <div className="quiz-done-inner">
                  <div className="big-check">✅</div>
                  <h4>{quizScore >= 6 ? "You're a Spark Star! ⚡" : quizScore >= 4 ? 'Great effort!' : 'Keep learning!'}</h4>
                  <p>You scored {quizScore} out of {quizData.length}</p>
                  <button className="next-btn" onClick={resetQuiz} style={{marginTop:'1rem'}}>Play Again</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="testi-bg section-pad" id="reviews">
        <div className="container">
          <h2 className="section-title fade-in">What Parents Say</h2>
          <p className="section-sub fade-in">Real feedback from our community</p>
          <div className="testi-grid">
            {[
              { text: '"My daughter Kavya absolutely loved the storytelling sessions. She\'s now writing her own little books at home! The teachers were so patient and encouraging."', name: 'Priya Menon', role: 'Parent of Kavya, 7', avatar: '👩', cls: 'a' },
              { text: '"Both my kids attended — the age-split strategy worked brilliantly. Arjun (10) loved the science experiments while Meera (6) enjoyed the art sessions. Worth every rupee!"', name: 'Suresh Nair', role: 'Parent of Arjun & Meera', avatar: '👨', cls: 'b' },
              { text: '"Diya was shy before camp. After the show & tell and debate sessions, she\'s so much more confident speaking up. The certificate ceremony was the cherry on top!"', name: 'Anitha Krishnan', role: 'Parent of Diya, 9', avatar: '👩‍🦱', cls: 'c' },
            ].map((t, i) => (
              <div key={i} className="testi-card fade-in">
                <div className="stars">★★★★★</div>
                <p className="testi-text">{t.text}</p>
                <div className="testi-author">
                  <div className={`testi-avatar ${t.cls}`}>{t.avatar}</div>
                  <div><div className="testi-name">{t.name}</div><div className="testi-role">{t.role}</div></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-pad" id="faq" style={{background:'white'}}>
        <div className="container">
          <h2 className="section-title fade-in">Frequently Asked Questions</h2>
          <p className="section-sub fade-in">Everything you need to know</p>
          <div className="faq-list fade-in">
            {[
              { q: 'What platform do sessions happen on?', a: 'All sessions are conducted live on Zoom. We send the link before each session. Recordings are not provided to keep things interactive.' },
              { q: 'What materials does my child need?', a: 'Basic stationery — paper, colors, pencils, and scissors. For science sessions, we share a simple materials list (all household items) a day in advance.' },
              { q: 'Is it safe for young children (ages 5–6)?', a: 'Absolutely. Our teachers are trained to work with young learners. Sessions are designed with age-appropriate activities, and we use breakout rooms to separate age groups.' },
              { q: 'What if my child misses a session?', a: 'We share a summary and activity sheet after each session so your child can catch up. However, live attendance is encouraged for the best experience.' },
              { q: 'What does my child receive at the end?', a: 'A personalised digital certificate, a compiled comic book PDF, a creations portfolio, and a vocabulary journal — plus 20 amazing memories!' },
              { q: 'Is there a sibling discount?', a: 'Yes! Contact us for sibling pricing. We love having brothers and sisters join together.' },
            ].map((f, i) => (
              <div key={i} className="faq-item">
                <div className="faq-q"><span>{f.q}</span><span className="arr">▼</span></div>
                <div className="faq-a">{f.a}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ENROLLMENT */}
      <section className="enroll-section" id="enroll">
        <h2>Ready to Join the Adventure?</h2>
        <p>20 sessions. 6 subjects. 1 unforgettable summer.</p>
        <div className="enroll-form">
          {!formSuccess ? (
            <>
              <h3>Enroll Your Child</h3>
              <p className="form-sub">Fill in the details below to secure your spot</p>
              <form ref={formRef} onSubmit={handleEnroll}>
                <div className="form-row">
                  <div className="form-group">
                    <label>👤 Parent&apos;s Name</label>
                    <input name="parentName" required placeholder="Your full name" />
                  </div>
                  <div className="form-group">
                    <label>👧 Child&apos;s Name</label>
                    <input name="childName" required placeholder="Child's name" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>🎂 Child&apos;s Age</label>
                    <select name="childAge" required defaultValue="">
                      <option value="" disabled>Select age</option>
                      {[5,6,7,8,9,10,11,12].map(a => <option key={a} value={a}>{a} years</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>📞 WhatsApp Number</label>
                    <input name="phone" type="tel" required placeholder="+91 98765 43210" />
                  </div>
                </div>
                <div className="form-group">
                  <label>✉️ Email Address</label>
                  <input name="email" type="email" required placeholder="parent@email.com" />
                </div>
                <div className="form-group">
                  <label>📋 Preferred Batch</label>
                  <select name="batch" required defaultValue="">
                    <option value="" disabled>Select batch</option>
                    <option value="weekday">Weekday Warriors (Mon–Fri)</option>
                    <option value="weekend">Weekend Explorers (Sat–Sun)</option>
                  </select>
                </div>
                <button type="submit" className="submit-btn">Claim Your Seat! 🚀</button>
                <p className="form-note">🔒 Your details are safe with us. No spam, ever.</p>
              </form>
            </>
          ) : (
            <div className="success-msg" style={{display:'block'}}>
              <div className="big-check">✅</div>
              <h3>You&apos;re In!</h3>
              <p>We can&apos;t wait to welcome <strong>{formName}</strong> to Spark Camp! Check your email for confirmation.</p>
            </div>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="footer-logo"><span>Spark</span> <span className="bolt">⚡</span> <span>Camp</span></div>
        <p className="footer-tagline">Where Summer Gets Brilliant!</p>
        <div className="footer-links">
          <a href="#batches">Batches</a>
          <a href="#subjects">Subjects</a>
          <a href="#journey">20-Day Plan</a>
          <a href="#games">Games</a>
          <a href="#faq">FAQ</a>
          <a href="#enroll">Enroll</a>
          <Link href="/programmes">Programmes</Link>
          <Link href="/admin">Admin</Link>
        </div>
        <div className="footer-contact">
          <a href="mailto:sparkcamp123@gmail.com">sparkcamp123@gmail.com</a> · +91 81520 62432
        </div>
        <div className="footer-copy">© 2026 Spark Camp · Made with ❤️ for curious kids everywhere.</div>
      </footer>

      {/* WHATSAPP FLOAT */}
      <a href="https://wa.me/918152062432" target="_blank" rel="noopener noreferrer" className="wa-float" aria-label="WhatsApp">📱</a>
    </>
  );
}
