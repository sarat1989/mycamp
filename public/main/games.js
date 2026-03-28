/* ============================================================
   GAME ZONE & CREATIVE CORNER — Interactive games & tools
   ============================================================ */

// ===== WORD SCRAMBLE =====
const wsWords = [
  { word: 'SCIENCE', hint: '🔬 Experiments & discovery' },
  { word: 'PAINTING', hint: '🎨 Art with colors' },
  { word: 'STORIES', hint: '📖 Tales & adventures' },
  { word: 'CAMPING', hint: '🏕️ Outdoor fun' },
  { word: 'PUZZLES', hint: '🧩 Brain teasers' },
  { word: 'FRIENDS', hint: '👫 People you play with' },
  { word: 'VOLCANO', hint: '🌋 It erupts!' },
  { word: 'ORIGAMI', hint: '📄 Paper folding art' },
  { word: 'COOKING', hint: '🍳 Making food' },
  { word: 'MUSIC', hint: '🎵 Melodies & rhythm' },
];
let wsIdx = 0, wsScore = 0, wsAnswer = [], wsTimer = null, wsTime = 30;

function startWordScramble() {
  wsIdx = 0; wsScore = 0; wsAnswer = [];
  const card = document.getElementById('wordScrambleGame');
  card.style.display = 'block';
  card.closest('.gz-card').querySelector('.gz-play').style.display = 'none';
  loadWsWord();
}

function loadWsWord() {
  if (wsIdx >= wsWords.length) {
    document.getElementById('wsMsg').innerHTML = `🎉 Game Over! Score: <b>${wsScore}/10</b>`;
    document.getElementById('wsLetters').innerHTML = '';
    document.getElementById('wsScrambled').textContent = '';
    document.getElementById('wsHint').textContent = '';
    document.getElementById('wsAnswer').innerHTML = '';
    clearInterval(wsTimer);
    if (wsScore >= 7 && typeof fireConfetti === 'function') fireConfetti();
    return;
  }
  wsAnswer = [];
  wsTime = 30;
  document.getElementById('wsScore').textContent = wsScore;
  document.getElementById('wsTimer').textContent = wsTime;
  document.getElementById('wsMsg').textContent = '';
  document.getElementById('wsAnswer').innerHTML = '';

  const item = wsWords[wsIdx];
  document.getElementById('wsHint').textContent = item.hint;

  const letters = item.word.split('');
  const scrambled = [...letters].sort(() => Math.random() - 0.5);
  // Make sure it's actually scrambled
  if (scrambled.join('') === item.word) scrambled.reverse();
  document.getElementById('wsScrambled').textContent = scrambled.join(' ');

  const lettersDiv = document.getElementById('wsLetters');
  lettersDiv.innerHTML = scrambled.map((l, i) =>
    `<div class="ws-letter" data-idx="${i}" data-letter="${l}" onclick="wsPickLetter(this)">${l}</div>`
  ).join('');

  clearInterval(wsTimer);
  wsTimer = setInterval(() => {
    wsTime--;
    document.getElementById('wsTimer').textContent = wsTime;
    if (wsTime <= 0) {
      clearInterval(wsTimer);
      document.getElementById('wsMsg').innerHTML = `⏰ Time's up! The word was <b>${item.word}</b>`;
      setTimeout(() => { wsIdx++; loadWsWord(); }, 1500);
    }
  }, 1000);
}

function wsPickLetter(el) {
  if (el.classList.contains('used')) return;
  el.classList.add('used');
  wsAnswer.push({ letter: el.dataset.letter, idx: el.dataset.idx });
  renderWsAnswer();
  if (typeof playSound === 'function') playSound('click');
}

function wsRemoveLetter(idx) {
  const removed = wsAnswer.splice(idx, 1)[0];
  const letters = document.querySelectorAll('.ws-letter');
  letters.forEach(l => { if (l.dataset.idx === removed.idx) l.classList.remove('used'); });
  renderWsAnswer();
}

function renderWsAnswer() {
  const div = document.getElementById('wsAnswer');
  div.innerHTML = wsAnswer.map((a, i) =>
    `<div class="ws-answer-letter" onclick="wsRemoveLetter(${i})">${a.letter}</div>`
  ).join('');
}

function wsCheckAnswer() {
  const guess = wsAnswer.map(a => a.letter).join('');
  const correct = wsWords[wsIdx].word;
  if (guess === correct) {
    wsScore++;
    document.getElementById('wsScore').textContent = wsScore;
    document.getElementById('wsMsg').innerHTML = '✅ Correct! Great job!';
    if (typeof playSound === 'function') playSound('win');
    clearInterval(wsTimer);
    setTimeout(() => { wsIdx++; loadWsWord(); }, 1200);
  } else if (guess.length === correct.length) {
    document.getElementById('wsMsg').innerHTML = '❌ Not quite! Try again.';
    if (typeof playSound === 'function') playSound('wrong');
  } else {
    document.getElementById('wsMsg').textContent = `Keep going! ${correct.length - guess.length} letters left.`;
  }
}

function wsClearAnswer() {
  wsAnswer = [];
  document.getElementById('wsAnswer').innerHTML = '';
  document.querySelectorAll('.ws-letter').forEach(l => l.classList.remove('used'));
}

// ===== EMOJI PUZZLE =====
const epPuzzles = [
  { emojis: '⭐🐟', answer: 'Starfish', options: ['Starfish', 'Goldfish', 'Starlight', 'Jellyfish'] },
  { emojis: '🌻🌞', answer: 'Sunflower', options: ['Daisy', 'Sunflower', 'Rose', 'Tulip'] },
  { emojis: '🦋🔥', answer: 'Firefly', options: ['Butterfly', 'Firefly', 'Dragonfly', 'Ladybug'] },
  { emojis: '📚🐛', answer: 'Bookworm', options: ['Bookworm', 'Caterpillar', 'Library', 'Reader'] },
  { emojis: '🌈🦄', answer: 'Unicorn', options: ['Rainbow', 'Unicorn', 'Pegasus', 'Fairy'] },
  { emojis: '🏠🔨', answer: 'Treehouse', options: ['Carpenter', 'Treehouse', 'Builder', 'Workshop'] },
  { emojis: '🧊🍦', answer: 'Ice cream', options: ['Popsicle', 'Frozen', 'Ice cream', 'Snowcone'] },
  { emojis: '🎸⭐', answer: 'Rockstar', options: ['Musician', 'Rockstar', 'Singer', 'Band'] },
];
let epIdx = 0, epScore = 0;

function startEmojiPuzzle() {
  epIdx = 0; epScore = 0;
  const card = document.getElementById('emojiPuzzleGame');
  card.style.display = 'block';
  card.closest('.gz-card').querySelector('.gz-play').style.display = 'none';
  loadEpPuzzle();
}

function loadEpPuzzle() {
  if (epIdx >= epPuzzles.length) {
    document.getElementById('epMsg').innerHTML = `🎉 Done! Score: <b>${epScore}/8</b>`;
    document.getElementById('epEmojis').textContent = '';
    document.getElementById('epOptions').innerHTML = '';
    if (epScore >= 6 && typeof fireConfetti === 'function') fireConfetti();
    return;
  }
  document.getElementById('epScore').textContent = epScore;
  document.getElementById('epMsg').textContent = '';
  const p = epPuzzles[epIdx];
  document.getElementById('epEmojis').textContent = p.emojis;
  const shuffled = [...p.options].sort(() => Math.random() - 0.5);
  document.getElementById('epOptions').innerHTML = shuffled.map(o =>
    `<div class="ep-opt" onclick="epAnswer(this, '${o}', '${p.answer}')">${o}</div>`
  ).join('');
}

function epAnswer(el, chosen, correct) {
  const opts = document.querySelectorAll('.ep-opt');
  opts.forEach(o => {
    o.classList.add('disabled');
    if (o.textContent === correct) o.classList.add('correct');
  });
  if (chosen === correct) {
    epScore++;
    document.getElementById('epScore').textContent = epScore;
    document.getElementById('epMsg').textContent = '✅ Correct!';
    if (typeof playSound === 'function') playSound('win');
  } else {
    el.classList.add('wrong');
    document.getElementById('epMsg').textContent = `❌ It was "${correct}"`;
    if (typeof playSound === 'function') playSound('wrong');
  }
  setTimeout(() => { epIdx++; loadEpPuzzle(); }, 1500);
}

// ===== MATHS BUBBLE POP =====
let mbScore = 0, mbRound = 0, mbTotal = 10;

function startMathBubble() {
  mbScore = 0; mbRound = 0;
  const card = document.getElementById('mathBubbleGame');
  card.style.display = 'block';
  card.closest('.gz-card').querySelector('.gz-play').style.display = 'none';
  loadMbRound();
}

function loadMbRound() {
  if (mbRound >= mbTotal) {
    document.getElementById('mbMsg').innerHTML = `🎉 Done! Score: <b>${mbScore}/10</b>`;
    document.getElementById('mbQuestion').textContent = '';
    document.getElementById('mbArena').innerHTML = '';
    if (mbScore >= 7 && typeof fireConfetti === 'function') fireConfetti();
    return;
  }
  document.getElementById('mbScore').textContent = mbScore;
  document.getElementById('mbMsg').textContent = '';

  // Generate question based on difficulty
  let a, b, op, answer;
  if (mbRound < 4) {
    a = Math.floor(Math.random() * 10) + 1;
    b = Math.floor(Math.random() * 10) + 1;
    op = '+';
    answer = a + b;
  } else if (mbRound < 7) {
    a = Math.floor(Math.random() * 12) + 3;
    b = Math.floor(Math.random() * a);
    op = '−';
    answer = a - b;
  } else {
    a = Math.floor(Math.random() * 8) + 2;
    b = Math.floor(Math.random() * 8) + 2;
    op = '×';
    answer = a * b;
  }

  document.getElementById('mbQuestion').textContent = `What is ${a} ${op} ${b}?`;

  // Generate wrong answers
  const wrongs = new Set();
  while (wrongs.size < 4) {
    const w = answer + Math.floor(Math.random() * 11) - 5;
    if (w !== answer && w >= 0) wrongs.add(w);
  }
  const allAnswers = [answer, ...Array.from(wrongs).slice(0, 4)].sort(() => Math.random() - 0.5);

  const arena = document.getElementById('mbArena');
  const colors = ['#FF6B6B', '#A78BFA', '#26DE81', '#FECA57', '#6EC6FF'];
  arena.innerHTML = allAnswers.map((n, i) => {
    const size = 50 + Math.random() * 20;
    const left = 10 + (i * 18) + Math.random() * 5;
    const top = 15 + Math.random() * 50;
    const color = colors[i % colors.length];
    const delay = Math.random() * 2;
    return `<div class="mb-bubble" style="width:${size}px;height:${size}px;left:${left}%;top:${top}%;--gc:${color};animation-delay:${delay}s" onclick="mbPopBubble(this,${n},${answer})">${n}</div>`;
  }).join('');
}

function mbPopBubble(el, chosen, correct) {
  if (el.classList.contains('pop') || el.classList.contains('wrong-pop')) return;
  if (chosen === correct) {
    el.classList.add('pop');
    mbScore++;
    document.getElementById('mbScore').textContent = mbScore;
    document.getElementById('mbMsg').textContent = '✅ Pop! Correct!';
    if (typeof playSound === 'function') playSound('win');
    setTimeout(() => { mbRound++; loadMbRound(); }, 800);
  } else {
    el.classList.add('wrong-pop');
    document.getElementById('mbMsg').textContent = '❌ Try another bubble!';
    if (typeof playSound === 'function') playSound('wrong');
  }
}

// ===== DRAG & DROP SORTING =====
const sortRounds = [
  {
    title: 'Animals vs Plants',
    binA: '🐾 Animals', binB: '🌿 Plants',
    items: [
      { text: '🦁 Lion', bin: 'A' }, { text: '🌻 Sunflower', bin: 'B' },
      { text: '🐸 Frog', bin: 'A' }, { text: '🌲 Pine Tree', bin: 'B' },
      { text: '🦋 Butterfly', bin: 'A' }, { text: '🌹 Rose', bin: 'B' },
      { text: '🐙 Octopus', bin: 'A' }, { text: '🍄 Mushroom', bin: 'B' },
    ]
  },
  {
    title: 'Odd vs Even',
    binA: '🔷 Even', binB: '🔶 Odd',
    items: [
      { text: '4', bin: 'A' }, { text: '7', bin: 'B' },
      { text: '12', bin: 'A' }, { text: '9', bin: 'B' },
      { text: '6', bin: 'A' }, { text: '15', bin: 'B' },
      { text: '20', bin: 'A' }, { text: '3', bin: 'B' },
    ]
  },
  {
    title: 'Hot vs Cold',
    binA: '🔥 Hot', binB: '❄️ Cold',
    items: [
      { text: '☀️ Desert', bin: 'A' }, { text: '🧊 Ice cube', bin: 'B' },
      { text: '🌋 Lava', bin: 'A' }, { text: '⛄ Snowman', bin: 'B' },
      { text: '🍳 Frying pan', bin: 'A' }, { text: '🐧 Penguin', bin: 'B' },
      { text: '🌶️ Chili', bin: 'A' }, { text: '🏔️ Mountain', bin: 'B' },
    ]
  }
];
let sortRound = 0, sortScore = 0, sortCorrect = 0, sortTotal = 0;

function startSortGame() {
  sortRound = 0; sortScore = 0;
  const card = document.getElementById('sortGame');
  card.style.display = 'block';
  card.closest('.gz-card').querySelector('.gz-play').style.display = 'none';
  loadSortRound();
}

function loadSortRound() {
  if (sortRound >= sortRounds.length) {
    document.getElementById('sortMsg').innerHTML = `🎉 All rounds done! Score: <b>${sortScore}</b>`;
    document.getElementById('sortItems').innerHTML = '';
    document.getElementById('sortDropA').innerHTML = '';
    document.getElementById('sortDropB').innerHTML = '';
    if (sortScore >= 18 && typeof fireConfetti === 'function') fireConfetti();
    return;
  }
  const round = sortRounds[sortRound];
  sortCorrect = 0;
  sortTotal = round.items.length;
  document.getElementById('sortRound').textContent = sortRound + 1;
  document.getElementById('sortScore').textContent = sortScore;
  document.getElementById('sortMsg').textContent = '';
  document.getElementById('sortLabelA').textContent = round.binA;
  document.getElementById('sortLabelB').textContent = round.binB;
  document.getElementById('sortDropA').innerHTML = '';
  document.getElementById('sortDropB').innerHTML = '';

  const shuffled = [...round.items].sort(() => Math.random() - 0.5);
  const itemsDiv = document.getElementById('sortItems');
  itemsDiv.innerHTML = shuffled.map((item, i) =>
    `<div class="sort-item" draggable="true" data-bin="${item.bin}" data-idx="${i}"
          ontouchstart="sortTouchStart(event)" ontouchmove="sortTouchMove(event)" ontouchend="sortTouchEnd(event)">${item.text}</div>`
  ).join('');

  // Drag events
  itemsDiv.querySelectorAll('.sort-item').forEach(item => {
    item.addEventListener('dragstart', e => {
      e.dataTransfer.setData('text/plain', JSON.stringify({ text: item.textContent, bin: item.dataset.bin, idx: item.dataset.idx }));
      item.classList.add('dragging');
    });
    item.addEventListener('dragend', () => item.classList.remove('dragging'));
  });

  // Drop zones
  ['sortDropA', 'sortDropB'].forEach(id => {
    const drop = document.getElementById(id);
    const binId = id === 'sortDropA' ? 'A' : 'B';
    drop.parentElement.addEventListener('dragover', e => { e.preventDefault(); drop.parentElement.classList.add('drag-over'); });
    drop.parentElement.addEventListener('dragleave', () => drop.parentElement.classList.remove('drag-over'));
    drop.parentElement.addEventListener('drop', e => {
      e.preventDefault();
      drop.parentElement.classList.remove('drag-over');
      try {
        const data = JSON.parse(e.dataTransfer.getData('text/plain'));
        handleSortDrop(data, binId, drop);
      } catch(err) {}
    });
  });
}

function handleSortDrop(data, binId, dropZone) {
  const isCorrect = data.bin === binId;
  if (isCorrect) {
    sortScore++;
    sortCorrect++;
    document.getElementById('sortScore').textContent = sortScore;
    const placed = document.createElement('div');
    placed.className = 'sort-item sorted';
    placed.textContent = data.text;
    dropZone.appendChild(placed);
    // Remove from source
    const src = document.querySelector(`.sort-item[data-idx="${data.idx}"]:not(.sorted)`);
    if (src) src.remove();
    if (typeof playSound === 'function') playSound('click');
    if (sortCorrect >= sortTotal) {
      document.getElementById('sortMsg').textContent = '✅ Round complete!';
      if (typeof playSound === 'function') playSound('win');
      setTimeout(() => { sortRound++; loadSortRound(); }, 1200);
    }
  } else {
    document.getElementById('sortMsg').textContent = '❌ That doesn\'t belong there!';
    if (typeof playSound === 'function') playSound('wrong');
    const src = document.querySelector(`.sort-item[data-idx="${data.idx}"]:not(.sorted)`);
    if (src) { src.classList.remove('dragging'); }
  }
}

// Touch support for sorting
let sortTouchItem = null, sortTouchClone = null;
function sortTouchStart(e) {
  sortTouchItem = e.target;
  sortTouchClone = sortTouchItem.cloneNode(true);
  sortTouchClone.style.position = 'fixed';
  sortTouchClone.style.zIndex = '9999';
  sortTouchClone.style.opacity = '0.8';
  sortTouchClone.style.pointerEvents = 'none';
  document.body.appendChild(sortTouchClone);
  sortTouchItem.classList.add('dragging');
}
function sortTouchMove(e) {
  if (!sortTouchClone) return;
  e.preventDefault();
  const t = e.touches[0];
  sortTouchClone.style.left = (t.clientX - 40) + 'px';
  sortTouchClone.style.top = (t.clientY - 20) + 'px';
}
function sortTouchEnd(e) {
  if (!sortTouchClone || !sortTouchItem) return;
  sortTouchClone.remove();
  sortTouchItem.classList.remove('dragging');
  const t = e.changedTouches[0];
  const dropA = document.getElementById('sortBinA');
  const dropB = document.getElementById('sortBinB');
  const rectA = dropA.getBoundingClientRect();
  const rectB = dropB.getBoundingClientRect();
  const data = { text: sortTouchItem.textContent, bin: sortTouchItem.dataset.bin, idx: sortTouchItem.dataset.idx };
  if (t.clientX >= rectA.left && t.clientX <= rectA.right && t.clientY >= rectA.top && t.clientY <= rectA.bottom) {
    handleSortDrop(data, 'A', document.getElementById('sortDropA'));
  } else if (t.clientX >= rectB.left && t.clientX <= rectB.right && t.clientY >= rectB.top && t.clientY <= rectB.bottom) {
    handleSortDrop(data, 'B', document.getElementById('sortDropB'));
  }
  sortTouchItem = null; sortTouchClone = null;
}


// ===== CREATIVE CORNER: Tab Switching =====
function showCreativeTool(name) {
  document.querySelectorAll('.cc-panel').forEach(p => p.style.display = 'none');
  document.querySelectorAll('.cc-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('cc-' + name).style.display = 'block';
  event.target.classList.add('active');
  if (name === 'sticker' && !stickerInited) initStickerBuilder();
  if (name === 'avatar') initAvatarBuilder();
  if (name === 'story') {} // ready by default
}

// ===== STICKER SCENE BUILDER =====
const stickerEmojis = [
  '🌳','🌲','🌴','🌻','🌹','🍄','🏠','⛺','🏔️','🌈',
  '☀️','⭐','🌙','☁️','🦁','🐸','🦋','🐦','🐰','🐶',
  '🎈','🎉','🎸','⚽','🚀','🎨','💎','🔥','💧','🍎',
  '🐱','🦄','🐠','🌊','🎪'
];
let stickerInited = false, selectedSticker = null, placedStickers = [];

function initStickerBuilder() {
  if (stickerInited) return;
  stickerInited = true;
  const palette = document.getElementById('stickerPalette');
  palette.innerHTML = stickerEmojis.map(e =>
    `<div class="sticker-item" onclick="selectSticker(this, '${e}')">${e}</div>`
  ).join('');
  const canvas = document.getElementById('stickerCanvas');
  drawStickerCanvas();
  canvas.addEventListener('click', placeStickerOnCanvas);
  canvas.addEventListener('touchend', e => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const t = e.changedTouches[0];
    const x = (t.clientX - rect.left) * (canvas.width / rect.width);
    const y = (t.clientY - rect.top) * (canvas.height / rect.height);
    if (selectedSticker) {
      placedStickers.push({ emoji: selectedSticker, x, y });
      drawStickerCanvas();
      if (typeof playSound === 'function') playSound('click');
    }
  });
}

function selectSticker(el, emoji) {
  document.querySelectorAll('.sticker-item').forEach(s => s.classList.remove('selected'));
  el.classList.add('selected');
  selectedSticker = emoji;
}

function placeStickerOnCanvas(e) {
  if (!selectedSticker) return;
  const canvas = document.getElementById('stickerCanvas');
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);
  placedStickers.push({ emoji: selectedSticker, x, y });
  drawStickerCanvas();
  if (typeof playSound === 'function') playSound('click');
}

function drawStickerCanvas() {
  const canvas = document.getElementById('stickerCanvas');
  const ctx = canvas.getContext('2d');
  // Background
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, '#87CEEB');
  grad.addColorStop(0.5, '#98FB98');
  grad.addColorStop(1, '#FFFACD');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Ground
  ctx.fillStyle = '#7CCD7C';
  ctx.fillRect(0, canvas.height * 0.7, canvas.width, canvas.height * 0.3);
  // Draw stickers
  ctx.font = '40px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  placedStickers.forEach(s => {
    ctx.fillText(s.emoji, s.x, s.y);
  });
}

function clearStickerCanvas() {
  placedStickers = [];
  drawStickerCanvas();
}

function saveStickerScene() {
  const canvas = document.getElementById('stickerCanvas');
  const link = document.createElement('a');
  link.download = 'my-smartcamp-scene.png';
  link.href = canvas.toDataURL();
  link.click();
}

// ===== AVATAR BUILDER =====
const avatarSteps = [
  { title: 'Pick a Face', key: 'face', options: ['😊','😃','😎','🤩','😇','🥳'] },
  { title: 'Choose Hair', key: 'hair', options: ['👱','👩‍🦱','👨‍🦰','👩‍🦳','🧑‍🦲','👱‍♀️'] },
  { title: 'Pick Eyes', key: 'eyes', options: ['👀','🤓','😍','🥺','😏','🧐'] },
  { title: 'Choose Accessory', key: 'accessory', options: ['🎩','👑','🎀','🧢','🎭','🕶️'] },
  { title: 'Background Color', key: 'bg', options: ['🟡','🔴','🟣','🔵','🟢','🟠'] },
];
const bgColorMap = { '🟡': '#FFD93D', '🔴': '#FF6B6B', '🟣': '#A78BFA', '🔵': '#6EC6FF', '🟢': '#26DE81', '🟠': '#FECA57' };
let avatarState = { face: '😊', hair: '👱', eyes: '👀', accessory: '🎩', bg: '🟡' };
let avatarStepIdx = 0;

function initAvatarBuilder() {
  avatarStepIdx = 0;
  renderAvatarStep();
  updateAvatarPreview();
}

function renderAvatarStep() {
  const step = avatarSteps[avatarStepIdx];
  document.getElementById('avatarStepTitle').textContent = step.title;
  const optsDiv = document.getElementById('avatarOptions');
  optsDiv.innerHTML = step.options.map(o =>
    `<div class="avatar-opt ${avatarState[step.key] === o ? 'selected' : ''}" onclick="pickAvatarOpt('${step.key}','${o}',this)">${o}</div>`
  ).join('');
  document.getElementById('avatarPrev').style.display = avatarStepIdx > 0 ? 'inline-flex' : 'none';
  const nextBtn = document.getElementById('avatarNext');
  nextBtn.textContent = avatarStepIdx >= avatarSteps.length - 1 ? '✨ Done!' : 'Next →';
}

function pickAvatarOpt(key, val, el) {
  avatarState[key] = val;
  document.querySelectorAll('.avatar-opt').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  updateAvatarPreview();
  if (typeof playSound === 'function') playSound('click');
}

function updateAvatarPreview() {
  const preview = document.getElementById('avatarPreview');
  const bgColor = bgColorMap[avatarState.bg] || '#FFD93D';
  preview.style.background = `linear-gradient(135deg, ${bgColor}, ${bgColor}88)`;
  document.getElementById('avatarDisplay').innerHTML =
    `<div>${avatarState.hair}</div><div>${avatarState.face}</div><div>${avatarState.eyes}</div><div style="font-size:2rem">${avatarState.accessory}</div>`;
}

function avatarNextStep() {
  if (avatarStepIdx >= avatarSteps.length - 1) {
    // Done - offer download
    if (typeof playSound === 'function') playSound('win');
    if (typeof fireConfetti === 'function') fireConfetti();
    return;
  }
  avatarStepIdx++;
  renderAvatarStep();
}

function avatarPrevStep() {
  if (avatarStepIdx > 0) { avatarStepIdx--; renderAvatarStep(); }
}

// ===== STORY SPINNER =====
const storyChars = [
  { emoji: '🧑‍🚀', text: 'A brave astronaut' },
  { emoji: '🧙', text: 'A wise wizard' },
  { emoji: '🦸', text: 'A young superhero' },
  { emoji: '🧑‍🔬', text: 'A curious scientist' },
  { emoji: '🏴‍☠️', text: 'A friendly pirate' },
  { emoji: '🐉', text: 'A baby dragon' },
  { emoji: '🤖', text: 'A helpful robot' },
  { emoji: '🧚', text: 'A tiny fairy' },
];
const storyPlaces = [
  { emoji: '🌲', text: 'in an enchanted forest' },
  { emoji: '🏰', text: 'in a magical castle' },
  { emoji: '🌊', text: 'under the deep ocean' },
  { emoji: '🚀', text: 'on a distant planet' },
  { emoji: '🏔️', text: 'on top of a snowy mountain' },
  { emoji: '🎪', text: 'in a mysterious circus' },
  { emoji: '🏝️', text: 'on a hidden island' },
  { emoji: '☁️', text: 'in a city above the clouds' },
];
const storyProblems = [
  { emoji: '🗺️', text: 'who lost their magic map' },
  { emoji: '🔑', text: 'who needs to find a golden key' },
  { emoji: '🐾', text: 'who must rescue a lost animal' },
  { emoji: '⏰', text: 'who is running out of time' },
  { emoji: '🧩', text: 'who must solve an ancient puzzle' },
  { emoji: '🌟', text: 'who is searching for a fallen star' },
  { emoji: '📖', text: 'who must finish a magic spell' },
  { emoji: '🎭', text: 'who has to put on the show of a lifetime' },
];

let storySpinning = false;

function spinStory() {
  if (storySpinning) return;
  storySpinning = true;
  document.getElementById('storyResult').textContent = '';
  document.getElementById('storyTextarea').style.display = 'none';

  const charWheel = document.getElementById('storyChar');
  const placeWheel = document.getElementById('storyPlace');
  const problemWheel = document.getElementById('storyProblem');

  // Spinning animation
  [charWheel, placeWheel, problemWheel].forEach(w => w.parentElement.classList.add('spinning'));

  let spins = 0;
  const spinInterval = setInterval(() => {
    charWheel.textContent = storyChars[Math.floor(Math.random() * storyChars.length)].emoji;
    placeWheel.textContent = storyPlaces[Math.floor(Math.random() * storyPlaces.length)].emoji;
    problemWheel.textContent = storyProblems[Math.floor(Math.random() * storyProblems.length)].emoji;
    spins++;
    if (spins > 15) {
      clearInterval(spinInterval);
      const char = storyChars[Math.floor(Math.random() * storyChars.length)];
      const place = storyPlaces[Math.floor(Math.random() * storyPlaces.length)];
      const problem = storyProblems[Math.floor(Math.random() * storyProblems.length)];

      charWheel.textContent = char.emoji;
      placeWheel.textContent = place.emoji;
      problemWheel.textContent = problem.emoji;

      [charWheel, placeWheel, problemWheel].forEach(w => w.parentElement.classList.remove('spinning'));

      document.getElementById('storyResult').innerHTML =
        `<b>${char.text}</b> ${place.text} ${problem.text}...`;
      document.getElementById('storyTextarea').style.display = 'block';
      document.getElementById('storyTextarea').value = '';
      document.getElementById('storyTextarea').placeholder = `${char.text} ${place.text} ${problem.text}... What happens next? Write your story!`;

      if (typeof playSound === 'function') playSound('win');
      storySpinning = false;
    }
  }, 80);
}

// Init sticker builder on first load
document.addEventListener('DOMContentLoaded', () => {
  initStickerBuilder();
});
