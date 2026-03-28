'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import '../../styles/globals.css';
import '../../styles/programmes.css';

export default function ProgrammesPage() {
  useEffect(() => {
    // ===== NAVBAR =====
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');

    const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 30);
    window.addEventListener('scroll', onScroll);
    onScroll();

    navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
    navLinks.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => navLinks.classList.remove('open'))
    );

    // ===== HERO PARTICLES =====
    const pCanvas = document.getElementById('heroParticles');
    let animId;
    if (pCanvas) {
      const pCtx = pCanvas.getContext('2d');
      let particles = [];

      const hero = pCanvas.parentElement;
      function resizeP() { pCanvas.width = hero.clientWidth; pCanvas.height = hero.clientHeight; }
      resizeP();
      window.addEventListener('resize', resizeP);

      const colors = ['#FFD93D','#FF6B6B','#6EC6FF','#4ECDC4','#A78BFA','#FF9FF3'];
      for (let i = 0; i < 40; i++) {
        particles.push({
          x: Math.random() * pCanvas.width, y: Math.random() * pCanvas.height,
          r: Math.random() * 2.5 + 1, color: colors[Math.floor(Math.random() * colors.length)],
          vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4,
          alpha: Math.random() * .4 + .2,
        });
      }

      function drawP() {
        pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
        particles.forEach(p => {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0) p.x = pCanvas.width;
          if (p.x > pCanvas.width) p.x = 0;
          if (p.y < 0) p.y = pCanvas.height;
          if (p.y > pCanvas.height) p.y = 0;
          pCtx.beginPath();
          pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          pCtx.fillStyle = p.color;
          pCtx.globalAlpha = p.alpha;
          pCtx.fill();
        });
        pCtx.globalAlpha = 1;
        animId = requestAnimationFrame(drawP);
      }
      drawP();
    }

    // ===== SCROLL REVEAL =====
    const revealEls = document.querySelectorAll('.reveal');
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); }
      });
    }, { threshold: .1 });
    revealEls.forEach(el => revealObs.observe(el));

    // ===== SESSION ROW HOVER =====
    document.querySelectorAll('.session-row').forEach(row => {
      row.addEventListener('mouseenter', () => { row.style.transform = 'translateX(6px)'; });
      row.addEventListener('mouseleave', () => { row.style.transform = ''; });
    });

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (animId) cancelAnimationFrame(animId);
      revealObs.disconnect();
    };
  }, []);

  return (
    <>
      {/* NAVBAR */}
      <nav className="navbar scrolled" id="navbar">
        <div className="container nav-container">
          <Link href="/" className="logo">
            <div className="logo-bounce">
              <img src="/logo.svg" alt="SmartCamp" className="logo-img" />
            </div>
            SmartCamp
          </Link>
          <button className="nav-toggle" id="navToggle" aria-label="Toggle menu">
            <span></span><span></span><span></span>
          </button>
          <ul className="nav-links" id="navLinks">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/programmes" className="active-link">Programmes</Link></li>
            <li><Link href="/#activities">Activities</Link></li>
            <li><Link href="/#reviews">Reviews</Link></li>
            <li><Link href="/#enroll" className="btn btn-nav">Enroll Now</Link></li>
          </ul>
        </div>
      </nav>

      {/* PAGE HERO */}
      <section className="page-hero">
        <canvas id="heroParticles"></canvas>
        <div className="container page-hero-content">
          <span className="section-tag">20 Sessions</span>
          <h1>The SmartCamp Programme</h1>
          <p>A complete 20-session master plan across English, Maths, Science, Art &amp; Life Skills — built for ages 5–12.</p>
        </div>
      </section>

      {/* PHILOSOPHY */}
      <section className="section" id="philosophy">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-tag">How it works</span>
            <h2 className="section-title">Programme Philosophy</h2>
            <p className="section-desc">Every session follows a consistent 3-part rhythm</p>
          </div>
          <div className="rhythm-cards">
            <div className="rhythm-card reveal" style={{'--rc':'#FF6B6B'}}>
              <div className="rhythm-num">1</div>
              <h3>Warm-Up Game</h3>
              <span className="rhythm-time">5–10 min</span>
              <p>An energiser that hooks attention and connects to the day&apos;s theme.</p>
            </div>
            <div className="rhythm-card reveal" style={{'--rc':'#A78BFA'}}>
              <div className="rhythm-num">2</div>
              <h3>Main Activity</h3>
              <span className="rhythm-time">35–45 min</span>
              <p>The core learning experience with hands-on making, solving, or performing.</p>
            </div>
            <div className="rhythm-card reveal" style={{'--rc':'#26DE81'}}>
              <div className="rhythm-num">3</div>
              <h3>Share &amp; Reflect</h3>
              <span className="rhythm-time">10–15 min</span>
              <p>Every child presents, the class celebrates, and takeaways are reinforced.</p>
            </div>
          </div>
          <div className="philosophy-notes reveal">
            <div className="note-card">
              <strong>&#9889; Attention Resets</strong>
              <p>No single activity runs longer than 15 minutes without a change of pace. Children&apos;s attention resets with every transition.</p>
            </div>
            <div className="note-card">
              <strong>&#128101; Age-Split Strategy</strong>
              <p>Breakout rooms separate ages 5–8 (visual, tactile, hands-on) from 9–12 (reasoning, writing, debate). They reunite for sharing — peer learning across ages is genuinely valuable.</p>
            </div>
            <div className="note-card">
              <strong>&#127793; Weekend Format</strong>
              <p>Two sessions run back-to-back with a 10-minute movement break — a quick stretch, dance, or silly game to reset energy.</p>
            </div>
          </div>
        </div>
      </section>

      {/* BATCH FORMATS */}
      <section className="section section-alt" id="formats">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-tag">Flexible</span>
            <h2 className="section-title">Two Flexible Formats</h2>
            <p className="section-desc">Choose the schedule that fits your family</p>
          </div>
          <div className="format-compare reveal">
            <div className="format-card">
              <div className="format-header" style={{'--fh':'#FF6B6B'}}>
                <span className="format-icon">&#128218;</span>
                <h3>Weekday Batch</h3>
              </div>
              <ul className="format-details">
                <li><strong>Schedule:</strong> Monday – Friday</li>
                <li><strong>Duration:</strong> 1 hour per day</li>
                <li><strong>Total Days:</strong> 20 weekdays (4 weeks)</li>
                <li><strong>Total Hours:</strong> 20 hours</li>
                <li><strong>Ideal For:</strong> Kids who thrive on daily routine and short bursts</li>
              </ul>
            </div>
            <div className="format-vs">OR</div>
            <div className="format-card">
              <div className="format-header" style={{'--fh':'#A78BFA'}}>
                <span className="format-icon">&#127752;</span>
                <h3>Weekend Batch</h3>
              </div>
              <ul className="format-details">
                <li><strong>Schedule:</strong> Saturday &amp; Sunday</li>
                <li><strong>Duration:</strong> 2 hours per day (back-to-back with 10-min break)</li>
                <li><strong>Total Days:</strong> 10 days over 5 weekends</li>
                <li><strong>Total Hours:</strong> 20 hours</li>
                <li><strong>Ideal For:</strong> Families who prefer longer weekend immersion</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 20-SESSION MASTER PLAN */}
      <section className="section" id="sessions">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-tag">Overview</span>
            <h2 className="section-title">20-Session Master Plan</h2>
            <p className="section-desc">Four themed weeks, five sessions each</p>
          </div>

          {/* WEEK 1 */}
          <div className="week-section reveal" id="week1">
            <div className="week-banner" style={{'--wb':'#FF6B6B'}}>
              <span className="week-num">Week 1 &bull; Sessions 1–5</span>
              <h3>Explore &amp; Discover</h3>
              <p>Building curiosity, first impressions, and excitement for what&apos;s ahead</p>
            </div>
            <div className="session-list">
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#FF6B6B'}}>1</span><span className="session-day-label">MON</span><span className="session-subject-tag" style={{'--sc':'#FF6B6B'}}>English</span><span className="session-title">Story Time — Build a Character!</span><span className="session-skill-tag">Creative Writing</span></div>
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#A78BFA'}}>2</span><span className="session-day-label">TUE</span><span className="session-subject-tag" style={{'--sc':'#A78BFA'}}>Maths &amp; Logic</span><span className="session-title">Number Magic &amp; Brain Teasers</span><span className="session-skill-tag">Puzzles &amp; Patterns</span></div>
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#26DE81'}}>3</span><span className="session-day-label">WED</span><span className="session-subject-tag" style={{'--sc':'#26DE81'}}>Science</span><span className="session-title">Kitchen Volcano Experiment!</span><span className="session-skill-tag">Hands-on Science</span></div>
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#FF9FF3'}}>4</span><span className="session-day-label">THU</span><span className="session-subject-tag" style={{'--sc':'#FF9FF3'}}>Art &amp; Creativity</span><span className="session-title">Draw What You Hear</span><span className="session-skill-tag">Imagination &amp; Listening</span></div>
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#FECA57'}}>5</span><span className="session-day-label">FRI</span><span className="session-subject-tag" style={{'--sc':'#FECA57'}}>Mega Fun Friday</span><span className="session-title">Show &amp; Tell — My Special Object!</span><span className="session-skill-tag">Public Speaking</span></div>
            </div>
          </div>

          {/* WEEK 2 */}
          <div className="week-section reveal" id="week2">
            <div className="week-banner" style={{'--wb':'#A78BFA'}}>
              <span className="week-num">Week 2 &bull; Sessions 6–10</span>
              <h3>Create &amp; Communicate</h3>
              <p>Hands-on making, real-world connections, and finding your voice</p>
            </div>
            <div className="session-list">
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#FF6B6B'}}>6</span><span className="session-day-label">MON</span><span className="session-subject-tag" style={{'--sc':'#FF6B6B'}}>English</span><span className="session-title">Word Detective — Vocabulary Pictionary</span><span className="session-skill-tag">Vocabulary Building</span></div>
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#A78BFA'}}>7</span><span className="session-day-label">TUE</span><span className="session-subject-tag" style={{'--sc':'#A78BFA'}}>Maths &amp; Logic</span><span className="session-title">Maths in the Real World</span><span className="session-skill-tag">Applied Maths</span></div>
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#26DE81'}}>8</span><span className="session-day-label">WED</span><span className="session-subject-tag" style={{'--sc':'#26DE81'}}>Science</span><span className="session-title">Animal Kingdom Deep Dive</span><span className="session-skill-tag">Research &amp; Performance</span></div>
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#FF9FF3'}}>9</span><span className="session-day-label">THU</span><span className="session-subject-tag" style={{'--sc':'#FF9FF3'}}>Art &amp; Creativity</span><span className="session-title">Make a Comic Strip!</span><span className="session-skill-tag">Storytelling Through Art</span></div>
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#FECA57'}}>10</span><span className="session-day-label">FRI</span><span className="session-subject-tag" style={{'--sc':'#FECA57'}}>Life Skills Friday</span><span className="session-title">Mini Live Cooking Challenge</span><span className="session-skill-tag">Independence &amp; Confidence</span></div>
            </div>
          </div>

          {/* WEEK 3 */}
          <div className="week-section reveal" id="week3">
            <div className="week-banner" style={{'--wb':'#26DE81'}}>
              <span className="week-num">Week 3 &bull; Sessions 11–15</span>
              <h3>Think &amp; Perform</h3>
              <p>Competitions, debate, performance, and deeper thinking across all subjects</p>
            </div>
            <div className="session-list">
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#FF6B6B'}}>11</span><span className="session-day-label">MON</span><span className="session-subject-tag" style={{'--sc':'#FF6B6B'}}>English</span><span className="session-title">Grammar Relay &amp; Spelling Bee</span><span className="session-skill-tag">Team Competition</span></div>
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#A78BFA'}}>12</span><span className="session-day-label">TUE</span><span className="session-subject-tag" style={{'--sc':'#A78BFA'}}>Maths &amp; Logic</span><span className="session-title">Maths Olympics</span><span className="session-skill-tag">Competition &amp; Logic</span></div>
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#26DE81'}}>13</span><span className="session-day-label">WED</span><span className="session-subject-tag" style={{'--sc':'#26DE81'}}>Science</span><span className="session-title">Build a Mini Ecosystem</span><span className="session-skill-tag">Systems Thinking</span></div>
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#FF9FF3'}}>14</span><span className="session-day-label">THU</span><span className="session-subject-tag" style={{'--sc':'#FF9FF3'}}>Mega Fun</span><span className="session-title">Music, Movement &amp; Talent Show</span><span className="session-skill-tag">Pure Energy &amp; Joy</span></div>
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#FECA57'}}>15</span><span className="session-day-label">FRI</span><span className="session-subject-tag" style={{'--sc':'#FECA57'}}>Life Skills</span><span className="session-title">Debate Club — For or Against?</span><span className="session-skill-tag">Critical Thinking &amp; Empathy</span></div>
            </div>
          </div>

          {/* WEEK 4 */}
          <div className="week-section reveal" id="week4">
            <div className="week-banner" style={{'--wb':'#FECA57'}}>
              <span className="week-num">Week 4 &bull; Sessions 16–20</span>
              <h3>Present &amp; Celebrate</h3>
              <p>Showcasing learning, building pride, and the Grand Finale celebration</p>
            </div>
            <div className="session-list">
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#FF6B6B'}}>16</span><span className="session-day-label">MON</span><span className="session-subject-tag" style={{'--sc':'#FF6B6B'}}>English</span><span className="session-title">Poetry Caf&eacute;</span><span className="session-skill-tag">Creative Expression</span></div>
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#A78BFA'}}>17</span><span className="session-day-label">TUE</span><span className="session-subject-tag" style={{'--sc':'#A78BFA'}}>Maths &amp; Logic</span><span className="session-title">Unplugged Coding — Logic Without a Screen</span><span className="session-skill-tag">Computational Thinking</span></div>
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#26DE81'}}>18</span><span className="session-day-label">WED</span><span className="session-subject-tag" style={{'--sc':'#26DE81'}}>Science</span><span className="session-title">Science Quiz Championship</span><span className="session-skill-tag">Revision &amp; Competition</span></div>
              <div className="session-row"><span className="session-day-badge" style={{'--db':'#FF9FF3'}}>19</span><span className="session-day-label">THU</span><span className="session-subject-tag" style={{'--sc':'#FF9FF3'}}>Art &amp; Creativity</span><span className="session-title">Design Your Dream Invention</span><span className="session-skill-tag">Innovation &amp; Heritage</span></div>
              <div className="session-row session-finale-row"><span className="session-day-badge" style={{'--db':'linear-gradient(135deg,#FF6B6B,#FECA57)'}}>20</span><span className="session-day-label">FRI</span><span className="session-subject-tag" style={{'--sc':'#FF6B6B'}}>Grand Finale</span><span className="session-title">Talent Showcase &amp; Certificate Ceremony</span><span className="session-skill-tag">Celebration &amp; Recognition</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* DELIVERABLES */}
      <section className="section section-alt" id="deliverables">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-tag">Take Home</span>
            <h2 className="section-title">What Every Child Gets</h2>
            <p className="section-desc">End-of-programme deliverables</p>
          </div>
          <div className="deliverables-grid">
            <div className="deliverable-card reveal"><span className="del-icon">&#128220;</span><h4>Personalised Certificate</h4><p>A digital certificate with specific praise from the teacher</p></div>
            <div className="deliverable-card reveal"><span className="del-icon">&#128218;</span><h4>Class Comic Book</h4><p>A compiled PDF featuring every child&apos;s comic strip</p></div>
            <div className="deliverable-card reveal"><span className="del-icon">&#128444;</span><h4>Creations Portfolio</h4><p>A portfolio slide with their best work from each week</p></div>
            <div className="deliverable-card reveal"><span className="del-icon">&#128211;</span><h4>Vocabulary Journal</h4><p>A physical word bank built across all 20 sessions</p></div>
            <div className="deliverable-card reveal"><span className="del-icon">&#10084;&#65039;</span><h4>20 Memories</h4><p>A memory from every single session they showed up to</p></div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section section-dark" id="cta">
        <div className="container" style={{textAlign:'center'}}>
          <div className="reveal">
            <h2 className="section-title light" style={{marginBottom:'16px'}}>Ready to Join the Adventure?</h2>
            <p className="section-desc light" style={{marginBottom:'32px'}}>20 sessions. 4 subjects. 1 unforgettable summer.</p>
            <Link href="/#enroll" className="btn btn-primary btn-glow" style={{fontSize:'1.2rem',padding:'18px 48px'}}>Enroll Now</Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-wave">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
            <path d="M0,60 C360,120 1080,0 1440,60 L1440,120 L0,120 Z" fill="currentColor"/>
          </svg>
        </div>
        <div className="container footer-grid">
          <div className="footer-brand">
            <div className="logo"><img src="/logo.svg" alt="SmartCamp" className="logo-img" /> SmartCamp</div>
            <p>Making summer unforgettable with creativity, curiosity and a whole lot of fun.</p>
          </div>
          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul>
              <li><Link href="/#about">About</Link></li>
              <li><Link href="/programmes">Programmes</Link></li>
              <li><Link href="/#schedule">Schedule</Link></li>
              <li><Link href="/#reviews">Reviews</Link></li>
              <li><Link href="/#enroll">Enroll</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Get in Touch</h4>
            <ul>
              <li>hello@smartcamp.in</li>
              <li>+91 98765 43210</li>
              <li>Instagram</li>
              <li>WhatsApp</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 SmartCamp. Made with &#10084;&#65039; for curious kids everywhere.</p>
        </div>
      </footer>
    </>
  );
}
