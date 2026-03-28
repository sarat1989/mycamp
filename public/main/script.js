/* ============================================================
   SMALL WONDERS — INTERACTIVE SCRIPT
   ============================================================ */

// ===== CURSOR TRAIL =====
const trail = document.getElementById('cursorTrail');
if (window.matchMedia('(hover: hover)').matches) {
    document.addEventListener('mousemove', e => {
        trail.style.left = e.clientX - 10 + 'px';
        trail.style.top = e.clientY - 10 + 'px';
    });
}

// ===== NAVBAR =====
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
});
navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

// ===== HERO PARTICLES =====
const pCanvas = document.getElementById('heroParticles');
const pCtx = pCanvas.getContext('2d');
const heroSection = pCanvas.parentElement;
let particles = [];

function resizeParticles() {
    pCanvas.width = heroSection.clientWidth;
    pCanvas.height = heroSection.clientHeight;
}
resizeParticles();
window.addEventListener('resize', resizeParticles);

const pColors = ['#FFD93D','#FF6B6B','#6EC6FF','#4ECDC4','#A78BFA','#FF9FF3'];
for (let i = 0; i < 60; i++) {
    particles.push({
        x: Math.random() * pCanvas.width,
        y: Math.random() * pCanvas.height,
        r: Math.random() * 3 + 1,
        color: pColors[Math.floor(Math.random() * pColors.length)],
        vx: (Math.random() - .5) * .5,
        vy: (Math.random() - .5) * .5,
        alpha: Math.random() * .5 + .2,
    });
}

function drawParticles() {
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
    // Draw connections
    pCtx.globalAlpha = .06;
    pCtx.strokeStyle = '#fff';
    pCtx.lineWidth = 1;
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            if (dx * dx + dy * dy < 12000) {
                pCtx.beginPath();
                pCtx.moveTo(particles[i].x, particles[i].y);
                pCtx.lineTo(particles[j].x, particles[j].y);
                pCtx.stroke();
            }
        }
    }
    pCtx.globalAlpha = 1;
    requestAnimationFrame(drawParticles);
}
drawParticles();

// ===== COUNTER ANIMATION =====
const counters = document.querySelectorAll('[data-count]');
const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            const el = e.target;
            const target = +el.dataset.count;
            let current = 0;
            const step = Math.max(1, Math.floor(target / 30));
            const timer = setInterval(() => {
                current += step;
                if (current >= target) { current = target; clearInterval(timer); }
                el.textContent = current;
            }, 40);
            countObserver.unobserve(el);
        }
    });
}, { threshold: .5 });
counters.forEach(c => countObserver.observe(c));

// ===== SCROLL REVEAL =====
const revealEls = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); }
    });
}, { threshold: .12 });
revealEls.forEach(el => revealObs.observe(el));

// ===== TILT EFFECT (desktop) =====
if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - .5;
            const y = (e.clientY - rect.top) / rect.height - .5;
            card.style.transform = `perspective(600px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
}

// ===== ACTIVITY CAROUSEL =====
const track = document.getElementById('activityTrack');
const cards = track.querySelectorAll('.act-card');
const dotsContainer = document.getElementById('carouselDots');
let carouselIdx = 0;
let cardsVisible = 3;

function getCardsVisible() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
}

function buildDots() {
    cardsVisible = getCardsVisible();
    const totalSlides = Math.max(1, cards.length - cardsVisible + 1);
    dotsContainer.innerHTML = '';
    for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('button');
        dot.classList.add('dot');
        if (i === carouselIdx) dot.classList.add('active');
        dot.addEventListener('click', () => slideTo(i));
        dotsContainer.appendChild(dot);
    }
}

function slideTo(idx) {
    cardsVisible = getCardsVisible();
    const maxIdx = cards.length - cardsVisible;
    carouselIdx = Math.max(0, Math.min(idx, maxIdx));
    const cardWidth = cards[0].offsetWidth + 24; // gap
    track.style.transform = `translateX(-${carouselIdx * cardWidth}px)`;
    dotsContainer.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === carouselIdx));
}

document.getElementById('carouselPrev').addEventListener('click', () => slideTo(carouselIdx - 1));
document.getElementById('carouselNext').addEventListener('click', () => slideTo(carouselIdx + 1));
buildDots();
window.addEventListener('resize', () => { buildDots(); slideTo(carouselIdx); });

// Touch swipe for carousel
let touchStartX = 0;
track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) slideTo(carouselIdx + (diff > 0 ? 1 : -1));
});

// ===== BATCH TABS =====
document.querySelectorAll('.batch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.batch-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
});

// ===== TESTIMONIAL SLIDER =====
const slides = document.querySelectorAll('.testimonial-slide');
const testiDots = document.querySelectorAll('.testi-dot');
let currentSlide = 0;
let slideTimer;

function showSlide(idx) {
    slides.forEach((s, i) => {
        s.classList.toggle('active', i === idx);
    });
    testiDots.forEach((d, i) => d.classList.toggle('active', i === idx));
    currentSlide = idx;
}

testiDots.forEach(d => {
    d.addEventListener('click', () => {
        showSlide(+d.dataset.slide);
        clearInterval(slideTimer);
        startAutoSlide();
    });
});

function startAutoSlide() {
    slideTimer = setInterval(() => {
        showSlide((currentSlide + 1) % slides.length);
    }, 5000);
}
startAutoSlide();

// ===== GAME MODALS =====
function openGame(name) {
    document.getElementById('modal-' + name).classList.add('open');
    document.body.style.overflow = 'hidden';
    if (name === 'memory') initMemory();
    if (name === 'quiz') initQuiz();
    if (name === 'doodle') initDoodle();
}

function closeGame(name) {
    document.getElementById('modal-' + name).classList.remove('open');
    document.body.style.overflow = '';
}

document.querySelectorAll('.modal').forEach(m => {
    m.addEventListener('click', e => {
        if (e.target === m) { m.classList.remove('open'); document.body.style.overflow = ''; }
    });
});

// ===== MEMORY MATCH =====
const memoryEmojis = ['🦁','🐸','🌻','🚀','🎸','🧁','🐙','🦋'];
let memoryFlipped = [], memoryMatched = 0, memoryLock = false, memoryMoves = 0;

function initMemory() {
    memoryFlipped = []; memoryMatched = 0; memoryLock = false; memoryMoves = 0;
    document.getElementById('memoryMsg').textContent = '';
    const grid = document.getElementById('memoryGrid');
    const pairs = [...memoryEmojis, ...memoryEmojis].sort(() => Math.random() - .5);
    grid.innerHTML = pairs.map((e, i) =>
        `<div class="memory-card" data-idx="${i}" data-emoji="${e}"></div>`
    ).join('');
    grid.querySelectorAll('.memory-card').forEach(c => c.addEventListener('click', flipCard));
}

function flipCard() {
    if (memoryLock || this.classList.contains('flipped') || this.classList.contains('matched')) return;
    this.classList.add('flipped');
    this.textContent = this.dataset.emoji;
    memoryFlipped.push(this);
    if (memoryFlipped.length === 2) {
        memoryLock = true;
        memoryMoves++;
        const [a, b] = memoryFlipped;
        if (a.dataset.emoji === b.dataset.emoji) {
            a.classList.add('matched'); b.classList.add('matched');
            memoryMatched++;
            memoryFlipped = []; memoryLock = false;
            if (memoryMatched === memoryEmojis.length) {
                document.getElementById('memoryMsg').textContent = `🎉 All found in ${memoryMoves} moves!`;
                fireConfetti();
            }
        } else {
            setTimeout(() => {
                a.classList.remove('flipped'); a.textContent = '';
                b.classList.remove('flipped'); b.textContent = '';
                memoryFlipped = []; memoryLock = false;
            }, 600);
        }
    }
}

// ===== QUICK QUIZ =====
const quizData = [
    { q: 'Which gas do plants absorb from the air?', opts: ['Oxygen','Carbon Dioxide','Nitrogen','Helium'], ans: 1 },
    { q: 'How many sides does a hexagon have?', opts: ['5','6','7','8'], ans: 1 },
    { q: 'Which planet is known as the Red Planet?', opts: ['Venus','Jupiter','Mars','Saturn'], ans: 2 },
    { q: 'What is the largest ocean on Earth?', opts: ['Atlantic','Indian','Arctic','Pacific'], ans: 3 },
    { q: 'How many continents are there?', opts: ['5','6','7','8'], ans: 2 },
];
let quizScore = 0, quizAnswered = 0;

function initQuiz() {
    quizScore = 0; quizAnswered = 0;
    document.getElementById('quizMsg').textContent = '';
    document.getElementById('quizBar').style.width = '0%';
    const container = document.getElementById('quizContainer');
    container.innerHTML = quizData.map((item, qi) => `
        <div class="quiz-question">${qi + 1}. ${item.q}</div>
        <div class="quiz-options" data-qi="${qi}">
            ${item.opts.map((o, oi) => `<div class="quiz-opt" data-qi="${qi}" data-oi="${oi}">${o}</div>`).join('')}
        </div>
    `).join('');
    container.querySelectorAll('.quiz-opt').forEach(o => o.addEventListener('click', handleQuizAnswer));
}

function handleQuizAnswer() {
    const qi = +this.dataset.qi, oi = +this.dataset.oi;
    const optGroup = document.querySelector(`.quiz-options[data-qi="${qi}"]`);
    if (optGroup.classList.contains('answered')) return;
    optGroup.classList.add('answered');
    quizAnswered++;
    const correct = quizData[qi].ans;
    optGroup.querySelectorAll('.quiz-opt').forEach(o => {
        o.classList.add('disabled');
        if (+o.dataset.oi === correct) o.classList.add('correct');
    });
    if (oi !== correct) this.classList.add('wrong');
    else quizScore++;
    // Progress bar
    document.getElementById('quizBar').style.width = (quizAnswered / quizData.length * 100) + '%';
    if (quizAnswered === quizData.length) {
        const msg = quizScore === 5 ? '🎉 Perfect score!' : quizScore >= 4 ? '🎉 Amazing!' : quizScore >= 3 ? '👏 Great job!' : '💪 Nice try!';
        document.getElementById('quizMsg').textContent = `Score: ${quizScore}/${quizData.length} — ${msg}`;
        if (quizScore >= 4) fireConfetti();
    }
}

// ===== DOODLE =====
const doodlePrompts = [
    'Draw a flying cat! 🐱✈️',
    'Draw your dream treehouse! 🌳🏠',
    'Draw an alien having lunch! 👽🍕',
    'Draw a robot dancing! 🤖💃',
    'Draw an underwater city! 🏙️🐠',
    'Draw a dragon at school! 🐉📚',
];
const doodleColors = ['#1a1a2e','#FF6B6B','#6EC6FF','#26DE81','#A78BFA','#FF9FF3','#FECA57','#FF8E53'];
let currentColor = doodleColors[0], brushSize = 3, drawing = false;

function initDoodle() {
    newPrompt();
    const picker = document.getElementById('colorPicker');
    picker.innerHTML = doodleColors.map((c, i) =>
        `<div class="color-dot ${i === 0 ? 'active' : ''}" style="background:${c}" data-color="${c}"></div>`
    ).join('');
    picker.querySelectorAll('.color-dot').forEach(d => {
        d.addEventListener('click', () => {
            currentColor = d.dataset.color;
            picker.querySelectorAll('.color-dot').forEach(x => x.classList.remove('active'));
            d.classList.add('active');
        });
    });

    document.querySelectorAll('.brush-size').forEach(b => {
        b.addEventListener('click', () => {
            brushSize = +b.dataset.size;
            document.querySelectorAll('.brush-size').forEach(x => x.classList.remove('active'));
            b.classList.add('active');
        });
    });

    const canvas = document.getElementById('doodleCanvas');
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    function getPos(e) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
    }

    canvas.onmousedown = canvas.ontouchstart = (e) => {
        e.preventDefault(); drawing = true;
        const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y);
    };
    canvas.onmousemove = canvas.ontouchmove = (e) => {
        if (!drawing) return; e.preventDefault();
        const p = getPos(e);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = currentColor;
        ctx.lineWidth = brushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
    };
    canvas.onmouseup = canvas.ontouchend = canvas.onmouseleave = () => { drawing = false; };
}

function clearCanvas() {
    const canvas = document.getElementById('doodleCanvas');
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function newPrompt() {
    document.getElementById('doodlePrompt').textContent =
        doodlePrompts[Math.floor(Math.random() * doodlePrompts.length)];
    clearCanvas();
}

// ===== ENROLLMENT =====
document.getElementById('enrollForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const enrolment = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        childName: document.getElementById('childName').value,
        childAge: document.getElementById('childAge').value,
        parentName: document.getElementById('parentName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        batch: document.querySelector('input[name="batch"]:checked').value,
        date: new Date().toISOString(),
    };
    // Save to localStorage
    const stored = JSON.parse(localStorage.getItem('smartcamp_enrolments') || '[]');
    stored.push(enrolment);
    localStorage.setItem('smartcamp_enrolments', JSON.stringify(stored));

    document.getElementById('successMsg').textContent =
        `We can't wait to welcome ${enrolment.childName} to SmartCamp!`;
    document.getElementById('modal-success').classList.add('open');
    document.body.style.overflow = 'hidden';
    fireConfetti();
    this.reset();
});

// ===== CONFETTI =====
function fireConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');
    const colors = ['#FFD93D','#FF6B6B','#6EC6FF','#4ECDC4','#A78BFA','#FF9FF3','#26DE81','#FF8E53'];
    const pieces = Array.from({ length: 150 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        r: Math.random() * 6 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - .5) * 6,
        vy: Math.random() * 5 + 3,
        rot: Math.random() * 360,
        rotV: (Math.random() - .5) * 10,
        shape: Math.random() > .5 ? 'rect' : 'circle',
    }));
    let frame = 0;
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pieces.forEach(p => {
            p.x += p.vx; p.y += p.vy; p.vy += .05; p.rot += p.rotV;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot * Math.PI / 180);
            ctx.fillStyle = p.color;
            if (p.shape === 'circle') {
                ctx.beginPath(); ctx.arc(0, 0, p.r / 2, 0, Math.PI * 2); ctx.fill();
            } else {
                ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.8);
            }
            ctx.restore();
        });
        frame++;
        if (frame < 180) requestAnimationFrame(draw);
        else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    draw();
}

// ===== KEYBOARD: ESC closes modals =====
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.open').forEach(m => m.classList.remove('open'));
        document.body.style.overflow = '';
    }
});
