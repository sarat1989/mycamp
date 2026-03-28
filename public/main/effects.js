/* ============================================================
   EFFECTS — Sparky Mascot, Sound System, Easter Eggs
   ============================================================ */

// ===== SPARKY MASCOT =====
const sparkyFacts = [
  'Did you know? Octopuses have 3 hearts! 🐙',
  'Honey never spoils — ever! 🍯',
  'A group of flamingos is called a flamboyance! 🦩',
  'Bananas are berries, but strawberries are not! 🍌',
  'The Eiffel Tower grows 6 inches in summer! 🗼',
  'Dolphins sleep with one eye open! 🐬',
  'A cloud can weigh over a million pounds! ☁️',
  'Butterflies taste with their feet! 🦋',
  'Sharks have been around longer than trees! 🦈',
  'An astronaut\'s suit costs $12 million! 🧑‍🚀',
  'SmartCamp has 20 days of magic! ✨',
  'You can earn 5 badges at SmartCamp! 🏅',
  'Try the Word Scramble game! 🔤',
  'Build a scene with stickers! 🖼️',
  'Spin a story and write your own tale! 📖',
];

const sparkyAnimations = ['spin', 'grow', 'rainbow'];
let sparkyTimer = null;

(function initSparky() {
  const mascot = document.getElementById('sparkyMascot');
  const body = document.getElementById('sparkyBody');
  const speech = document.getElementById('sparkySpeech');

  if (!mascot) return;

  // Show random fact every 8 seconds
  function showFact() {
    const fact = sparkyFacts[Math.floor(Math.random() * sparkyFacts.length)];
    speech.textContent = fact;
    speech.classList.add('show');
    setTimeout(() => speech.classList.remove('show'), 5000);
  }

  // First fact after 3 seconds
  setTimeout(showFact, 3000);
  sparkyTimer = setInterval(showFact, 8000);

  // Click for random animation
  body.addEventListener('click', () => {
    const anim = sparkyAnimations[Math.floor(Math.random() * sparkyAnimations.length)];
    body.className = 'sparky-body ' + anim;
    setTimeout(() => { body.className = 'sparky-body'; }, 1000);
    if (typeof playSound === 'function') playSound('win');
  });
})();


// ===== SOUND SYSTEM (Web Audio API) =====
let audioCtx = null;
let soundEnabled = false;

function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}

function playSound(type) {
  if (!soundEnabled || !audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    gain.gain.value = 0.15;

    switch (type) {
      case 'click':
        osc.frequency.value = 800;
        osc.type = 'sine';
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
        osc.start(); osc.stop(audioCtx.currentTime + 0.1);
        break;
      case 'win':
        osc.frequency.value = 523;
        osc.type = 'sine';
        setTimeout(() => {
          if (!audioCtx) return;
          const o2 = audioCtx.createOscillator();
          const g2 = audioCtx.createGain();
          o2.connect(g2); g2.connect(audioCtx.destination);
          o2.frequency.value = 659; o2.type = 'sine';
          g2.gain.value = 0.15;
          g2.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
          o2.start(); o2.stop(audioCtx.currentTime + 0.2);
          setTimeout(() => {
            if (!audioCtx) return;
            const o3 = audioCtx.createOscillator();
            const g3 = audioCtx.createGain();
            o3.connect(g3); g3.connect(audioCtx.destination);
            o3.frequency.value = 784; o3.type = 'sine';
            g3.gain.value = 0.15;
            g3.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
            o3.start(); o3.stop(audioCtx.currentTime + 0.3);
          }, 120);
        }, 120);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
        osc.start(); osc.stop(audioCtx.currentTime + 0.2);
        break;
      case 'wrong':
        osc.frequency.value = 200;
        osc.type = 'sawtooth';
        gain.gain.value = 0.08;
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
        osc.start(); osc.stop(audioCtx.currentTime + 0.3);
        break;
    }
  } catch (e) {}
}

// Sound toggle
(function initSoundToggle() {
  const btn = document.getElementById('soundToggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    btn.textContent = soundEnabled ? '🔊' : '🔇';
    btn.classList.toggle('on', soundEnabled);
    if (soundEnabled) {
      initAudio();
      playSound('win');
    }
  });
})();


// ===== EASTER EGGS =====

// 1. Konami Code → confetti + message
(function konamiEgg() {
  const code = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let pos = 0;
  document.addEventListener('keydown', e => {
    if (e.key === code[pos]) {
      pos++;
      if (pos >= code.length) {
        pos = 0;
        if (typeof fireConfetti === 'function') fireConfetti();
        const msg = document.createElement('div');
        msg.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:9999;background:linear-gradient(135deg,#FFD93D,#FF6B6B);color:#fff;padding:24px 40px;border-radius:20px;font-family:"Baloo 2",cursive;font-size:1.5rem;font-weight:800;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.2);animation:slideUp .5s cubic-bezier(.175,.885,.32,1.275)';
        msg.textContent = '🎮 Konami Code Activated! You\'re a true gamer! 🏆';
        document.body.appendChild(msg);
        setTimeout(() => msg.remove(), 4000);
        if (typeof playSound === 'function') playSound('win');
      }
    } else {
      pos = 0;
    }
  });
})();

// 2. Click logo 5 times → Sparky dances
(function logoEgg() {
  const logo = document.querySelector('.logo');
  if (!logo) return;
  let clicks = 0, timer = null;
  logo.addEventListener('click', e => {
    clicks++;
    clearTimeout(timer);
    timer = setTimeout(() => clicks = 0, 2000);
    if (clicks >= 5) {
      clicks = 0;
      const sparky = document.getElementById('sparkyBody');
      if (sparky) {
        // Dance sequence
        const moves = ['spin', 'grow', 'rainbow', 'spin', 'grow'];
        let i = 0;
        const dance = setInterval(() => {
          sparky.className = 'sparky-body ' + moves[i];
          i++;
          if (i >= moves.length) {
            clearInterval(dance);
            setTimeout(() => sparky.className = 'sparky-body', 800);
          }
        }, 600);
      }
      if (typeof playSound === 'function') playSound('win');
    }
  });
})();

// 3. Type "sparkcamp" → rainbow mode
(function typingEgg() {
  const target = 'sparkcamp';
  let buffer = '';
  document.addEventListener('keypress', e => {
    // Don't trigger when typing in inputs
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    buffer += e.key.toLowerCase();
    if (buffer.length > target.length) buffer = buffer.slice(-target.length);
    if (buffer === target) {
      buffer = '';
      document.body.classList.add('rainbow-mode');
      setTimeout(() => document.body.classList.remove('rainbow-mode'), 5000);
      if (typeof playSound === 'function') playSound('win');
    }
  });
})();

// 4. Scroll to bottom → hidden badge
(function scrollEgg() {
  let found = false;
  const badge = document.createElement('div');
  badge.className = 'hidden-badge';
  badge.innerHTML = '🏆 You found a secret badge!<br><small>Explorer Extraordinaire!</small>';
  const footer = document.querySelector('.footer-bottom');
  if (footer) footer.parentElement.appendChild(badge);

  window.addEventListener('scroll', () => {
    if (found) return;
    const scrollBottom = window.innerHeight + window.scrollY;
    if (scrollBottom >= document.body.offsetHeight - 20) {
      found = true;
      badge.classList.add('found');
      if (typeof playSound === 'function') playSound('win');
    }
  });
})();

// 5. Rapid mouse movement / device shake → star trail
(function trailEgg() {
  let lastX = 0, lastY = 0, speed = 0, trailing = false;

  // Desktop: rapid mouse
  document.addEventListener('mousemove', e => {
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    speed = Math.sqrt(dx * dx + dy * dy);
    lastX = e.clientX;
    lastY = e.clientY;

    if (speed > 80 && !trailing) {
      trailing = true;
      startTrail();
      setTimeout(() => trailing = false, 3000);
    }

    if (trailing) {
      createStar(e.clientX, e.clientY);
    }
  });

  // Mobile: device shake
  let shakeThreshold = 25, lastShake = 0;
  window.addEventListener('devicemotion', e => {
    const acc = e.accelerationIncludingGravity;
    if (!acc) return;
    const total = Math.abs(acc.x) + Math.abs(acc.y) + Math.abs(acc.z);
    if (total > shakeThreshold && Date.now() - lastShake > 3000) {
      lastShake = Date.now();
      trailing = true;
      startTrail();
      setTimeout(() => trailing = false, 3000);
    }
  });

  function startTrail() {
    if (typeof playSound === 'function') playSound('click');
  }

  function createStar(x, y) {
    const star = document.createElement('div');
    star.className = 'star-trail';
    star.textContent = ['⭐','✨','💫','🌟'][Math.floor(Math.random() * 4)];
    star.style.left = x + 'px';
    star.style.top = y + 'px';
    document.body.appendChild(star);
    setTimeout(() => star.remove(), 1000);
  }
})();
