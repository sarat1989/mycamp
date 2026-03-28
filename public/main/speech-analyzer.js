/* ============================================================
   ENGLISH SPEECH LAB — Record, Transcribe, Analyze & Rank
   Uses Web Speech API (SpeechRecognition)
   ============================================================ */

// ===== AGE-APPROPRIATE PROMPTS =====
const slPrompts = {
  // Ages 5-6: Simple, familiar topics
  young: [
    "Tell me about your favourite animal. What does it look like? What does it eat?",
    "What do you like to do when you go outside to play?",
    "Can you describe what your room looks like?",
    "Tell me about your best friend. What do you like to do together?",
    "What is your favourite food? Why do you like it?",
    "Describe your favourite toy. What colour is it?",
    "What did you do today? Tell me everything!",
    "If you could be any animal, what would you be and why?",
  ],
  // Ages 7-9: More detail expected
  middle: [
    "Describe your favourite holiday or trip. What did you see and do?",
    "If you could have any superpower, what would it be? How would you use it?",
    "Tell me about a book or movie you really enjoyed. What happened in it?",
    "Describe your school day from morning to afternoon.",
    "If you could invent something new, what would it be and why?",
    "Tell me about something you learned recently that surprised you.",
    "What would you do if you were invisible for a day?",
    "Describe your dream treehouse. What rooms would it have?",
  ],
  // Ages 10-12: Complex topics
  older: [
    "What do you think makes a good leader? Can you give an example?",
    "If you could travel back in time, which period would you visit and why?",
    "Describe a challenge you faced and how you overcame it.",
    "What do you think life will be like 50 years from now?",
    "Explain a topic you know a lot about to someone who knows nothing about it.",
    "If you could change one rule at school, what would it be and why?",
    "Tell me about someone you admire. What qualities do they have?",
    "If you could solve one problem in the world, what would it be?",
  ],
};

// ===== VOCABULARY BENCHMARKS BY AGE =====
// Average unique words per minute and word complexity expectations
const ageBenchmarks = {
  5:  { wordsPerMin: 25, avgWordLen: 3.2, uniqueRatio: 0.50, sentenceLen: 4,  complexWords: 0  },
  6:  { wordsPerMin: 35, avgWordLen: 3.5, uniqueRatio: 0.52, sentenceLen: 5,  complexWords: 1  },
  7:  { wordsPerMin: 45, avgWordLen: 3.7, uniqueRatio: 0.54, sentenceLen: 6,  complexWords: 2  },
  8:  { wordsPerMin: 55, avgWordLen: 3.9, uniqueRatio: 0.56, sentenceLen: 7,  complexWords: 3  },
  9:  { wordsPerMin: 65, avgWordLen: 4.0, uniqueRatio: 0.58, sentenceLen: 8,  complexWords: 4  },
  10: { wordsPerMin: 75, avgWordLen: 4.2, uniqueRatio: 0.60, sentenceLen: 9,  complexWords: 5  },
  11: { wordsPerMin: 85, avgWordLen: 4.3, uniqueRatio: 0.62, sentenceLen: 10, complexWords: 6  },
  12: { wordsPerMin: 95, avgWordLen: 4.4, uniqueRatio: 0.64, sentenceLen: 11, complexWords: 7  },
};

// Words that show vocabulary sophistication (age-weighted)
const advancedWords = {
  basic: ['because', 'before', 'after', 'between', 'different', 'important', 'together', 'another', 'always', 'never', 'sometimes', 'usually', 'probably', 'already', 'enough'],
  intermediate: ['although', 'however', 'therefore', 'example', 'especially', 'favourite', 'describe', 'imagine', 'adventure', 'discover', 'actually', 'definitely', 'experience', 'interesting', 'beautiful'],
  advanced: ['furthermore', 'consequently', 'particularly', 'environment', 'technology', 'opportunity', 'responsibility', 'extraordinary', 'essentially', 'significant', 'demonstrate', 'perspective', 'fascinating', 'characteristics', 'communicate'],
};

// Transition/linking words
const linkingWords = ['and', 'but', 'so', 'then', 'also', 'because', 'first', 'next', 'finally', 'however', 'although', 'therefore', 'meanwhile', 'for example', 'in addition', 'on the other hand'];

// ===== STATE =====
let slAge = null;
let slRecognition = null;
let slIsRecording = false;
let slTranscript = '';
let slConfidence = 0;
let slConfidenceCount = 0;
let slRecordStart = 0;
let slRecordDuration = 0;
let slTimerInterval = null;

// ===== CHECK BROWSER SUPPORT =====
(function checkSpeechSupport() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    const warning = document.getElementById('slWarning');
    const step1 = document.getElementById('slStep1');
    if (warning) warning.style.display = 'block';
    if (step1) step1.style.display = 'none';
  }
})();

// ===== STEP 1: AGE SELECTION =====
function slSelectAge(age) {
  slAge = age;
  document.querySelectorAll('.sl-age-btn').forEach(b => b.classList.remove('selected'));
  event.target.classList.add('selected');
  document.getElementById('slAgeTag').textContent = `Age ${age}`;

  setTimeout(() => {
    document.getElementById('slStep1').style.display = 'none';
    document.getElementById('slStep2').style.display = 'block';
    slNewPrompt();
  }, 400);

  if (typeof playSound === 'function') playSound('click');
}

function slGetPromptSet() {
  if (slAge <= 6) return slPrompts.young;
  if (slAge <= 9) return slPrompts.middle;
  return slPrompts.older;
}

function slNewPrompt() {
  const prompts = slGetPromptSet();
  document.getElementById('slPromptText').textContent = prompts[Math.floor(Math.random() * prompts.length)];
}

// ===== STEP 2: RECORDING =====
function slToggleRecord() {
  if (slIsRecording) {
    slStopRecording();
  } else {
    slStartRecording();
  }
}

function slStartRecording() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;

  slTranscript = '';
  slConfidence = 0;
  slConfidenceCount = 0;
  slIsRecording = true;

  slRecognition = new SR();
  slRecognition.continuous = true;
  slRecognition.interimResults = true;
  slRecognition.lang = 'en-IN'; // Indian English

  slRecognition.onresult = (e) => {
    let interim = '';
    let final = '';
    for (let i = 0; i < e.results.length; i++) {
      const result = e.results[i];
      if (result.isFinal) {
        final += result[0].transcript + ' ';
        slConfidence += result[0].confidence;
        slConfidenceCount++;
      } else {
        interim += result[0].transcript;
      }
    }
    slTranscript = final;
    document.getElementById('slTranscript').textContent = (final + interim).trim() || 'Listening...';
  };

  slRecognition.onerror = (e) => {
    if (e.error === 'no-speech') {
      document.getElementById('slRecStatus').textContent = 'No speech detected. Try again!';
    }
  };

  slRecognition.onend = () => {
    if (slIsRecording) {
      // Auto-restart if still recording (browser may stop after silence)
      try { slRecognition.start(); } catch(err) {}
    }
  };

  try {
    slRecognition.start();
  } catch(err) {
    document.getElementById('slRecStatus').textContent = 'Could not start recording. Check microphone permissions.';
    return;
  }

  slRecordStart = Date.now();

  // UI updates
  document.getElementById('slMicBtn').classList.add('recording');
  document.getElementById('slMicRing').classList.add('recording');
  document.getElementById('slMicIcon').textContent = '⏹️';
  document.getElementById('slRecStatus').textContent = 'Recording... Speak clearly!';
  document.getElementById('slRecTimer').style.display = 'flex';
  document.getElementById('slTranscriptBox').style.display = 'block';
  document.getElementById('slTranscript').textContent = 'Listening...';
  document.getElementById('slAnalyzeBtn').style.display = 'none';

  slTimerInterval = setInterval(() => {
    const elapsed = Math.floor((Date.now() - slRecordStart) / 1000);
    const mins = Math.floor(elapsed / 60);
    const secs = elapsed % 60;
    document.getElementById('slRecTime').textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
  }, 1000);
}

function slStopRecording() {
  slIsRecording = false;
  slRecordDuration = (Date.now() - slRecordStart) / 1000;
  clearInterval(slTimerInterval);

  if (slRecognition) {
    slRecognition.onend = null; // prevent auto-restart
    slRecognition.stop();
  }

  // UI updates
  document.getElementById('slMicBtn').classList.remove('recording');
  document.getElementById('slMicRing').classList.remove('recording');
  document.getElementById('slMicIcon').textContent = '🎙️';
  document.getElementById('slRecStatus').textContent = 'Recording complete!';

  const transcript = slTranscript.trim();
  if (transcript.length > 0) {
    document.getElementById('slTranscript').textContent = transcript;
    document.getElementById('slAnalyzeBtn').style.display = 'inline-flex';
  } else {
    document.getElementById('slRecStatus').textContent = 'No speech was detected. Tap the mic to try again.';
    document.getElementById('slTranscript').textContent = '';
  }
}

// ===== STEP 3: ANALYSIS =====
function slAnalyze() {
  const text = slTranscript.trim();
  if (!text) return;

  const benchmark = ageBenchmarks[slAge] || ageBenchmarks[8];

  // --- Tokenize ---
  const words = text.toLowerCase().replace(/[^a-z'\s-]/g, '').split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  const uniqueWords = new Set(words);
  const uniqueCount = uniqueWords.size;
  const durationMin = Math.max(slRecordDuration / 60, 0.1); // at least 6 seconds

  // --- Sentence analysis ---
  // Split by common sentence boundaries
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const sentenceCount = Math.max(sentences.length, 1);
  const avgSentenceLen = wordCount / sentenceCount;

  // --- VOCABULARY SCORE (0–100) ---
  const uniqueRatio = wordCount > 0 ? uniqueCount / wordCount : 0;
  const avgWordLength = wordCount > 0 ? words.reduce((sum, w) => sum + w.length, 0) / wordCount : 0;

  // Count advanced words found
  let basicFound = 0, intFound = 0, advFound = 0;
  uniqueWords.forEach(w => {
    if (advancedWords.basic.includes(w)) basicFound++;
    if (advancedWords.intermediate.includes(w)) intFound++;
    if (advancedWords.advanced.includes(w)) advFound++;
  });
  const complexWordScore = basicFound + intFound * 2 + advFound * 4;

  // Vocab score components
  const uniqueRatioScore = Math.min((uniqueRatio / benchmark.uniqueRatio) * 30, 30);
  const wordLenScore = Math.min((avgWordLength / benchmark.avgWordLen) * 25, 25);
  const complexScore = Math.min((complexWordScore / Math.max(benchmark.complexWords, 1)) * 25, 25);
  const wordCountScore = Math.min((wordCount / (benchmark.wordsPerMin * durationMin)) * 20, 20);
  const vocabScore = Math.round(Math.min(uniqueRatioScore + wordLenScore + complexScore + wordCountScore, 100));

  // --- FLUENCY SCORE (0–100) ---
  const wordsPerMin = wordCount / durationMin;
  const wpmScore = Math.min((wordsPerMin / benchmark.wordsPerMin) * 50, 50);

  // Check for linking/transition words
  let linkCount = 0;
  linkingWords.forEach(lw => { if (text.toLowerCase().includes(lw)) linkCount++; });
  const linkScore = Math.min((linkCount / 3) * 25, 25);

  // Duration bonus (spoke for a reasonable time)
  const durationScore = Math.min((slRecordDuration / 30) * 25, 25);
  const fluencyScore = Math.round(Math.min(wpmScore + linkScore + durationScore, 100));

  // --- SENTENCE STRUCTURE SCORE (0–100) ---
  const sentLenScore = Math.min((avgSentenceLen / benchmark.sentenceLen) * 40, 40);
  const sentCountScore = Math.min((sentenceCount / 3) * 30, 30);

  // Check for varied sentence starters
  const starters = sentences.map(s => s.trim().split(/\s+/)[0]?.toLowerCase()).filter(Boolean);
  const uniqueStarters = new Set(starters);
  const starterVariety = starters.length > 0 ? uniqueStarters.size / starters.length : 0;
  const varietyScore = starterVariety * 30;
  const sentenceScore = Math.round(Math.min(sentLenScore + sentCountScore + varietyScore, 100));

  // --- CONFIDENCE SCORE (0–100) ---
  // Based on speech recognition confidence + speaking duration + word count
  const avgConfidence = slConfidenceCount > 0 ? slConfidence / slConfidenceCount : 0.5;
  const speechConfScore = avgConfidence * 50;
  const durationConfScore = Math.min((slRecordDuration / 20) * 25, 25);
  const volumeScore = Math.min((wordCount / 10) * 25, 25);
  const confidenceScore = Math.round(Math.min(speechConfScore + durationConfScore + volumeScore, 100));

  // --- OVERALL SCORE ---
  const overall = Math.round(vocabScore * 0.3 + fluencyScore * 0.25 + sentenceScore * 0.25 + confidenceScore * 0.2);

  // --- RANK ---
  let rank, rankEmoji, rankTitle, rankDesc;
  if (overall >= 85) {
    rankEmoji = '🏆'; rankTitle = 'Superstar Speaker!';
    rankDesc = `Incredible! Your English is outstanding for age ${slAge}!`;
  } else if (overall >= 70) {
    rankEmoji = '🌟'; rankTitle = 'Brilliant Speaker!';
    rankDesc = `Wow! Your English is really impressive for age ${slAge}!`;
  } else if (overall >= 55) {
    rankEmoji = '⭐'; rankTitle = 'Great Speaker!';
    rankDesc = `Well done! Your English is right on track for age ${slAge}!`;
  } else if (overall >= 40) {
    rankEmoji = '👍'; rankTitle = 'Good Effort!';
    rankDesc = `Nice try! Keep practising and you'll be amazing!`;
  } else {
    rankEmoji = '💪'; rankTitle = 'Keep Going!';
    rankDesc = `Great start! The more you speak, the better you'll get!`;
  }

  // --- FEEDBACK ---
  const tips = [];
  if (vocabScore < 50) tips.push('Try using more descriptive words like colours, feelings, and sizes.');
  if (vocabScore >= 50 && vocabScore < 80) tips.push('Good vocabulary! Try adding words like "because", "however", or "for example".');
  if (fluencyScore < 50) tips.push('Speak a bit more — try to talk for at least 30 seconds.');
  if (fluencyScore >= 50 && fluencyScore < 80) tips.push('Nice flow! Use linking words like "first", "then", "finally" to connect ideas.');
  if (sentenceScore < 50) tips.push('Try making longer sentences by adding details — who, what, where, when, why.');
  if (sentenceScore >= 50 && sentenceScore < 80) tips.push('Good sentences! Try starting them in different ways instead of repeating the same word.');
  if (confidenceScore < 50) tips.push('Speak clearly and loudly — confidence makes a big difference!');
  if (overall >= 70) tips.push('Amazing work! Try explaining something complex to challenge yourself even more.');

  const strengths = [];
  if (vocabScore >= 70) strengths.push('Rich vocabulary');
  if (fluencyScore >= 70) strengths.push('Smooth flow');
  if (sentenceScore >= 70) strengths.push('Well-structured sentences');
  if (confidenceScore >= 70) strengths.push('Confident delivery');

  // --- RENDER RESULTS ---
  document.getElementById('slStep2').style.display = 'none';
  document.getElementById('slStep3').style.display = 'block';

  document.getElementById('slRankBadge').textContent = rankEmoji;
  document.getElementById('slRankTitle').textContent = rankTitle;
  document.getElementById('slRankDesc').textContent = rankDesc;

  // Animate score rings
  const ringData = [
    { id: 'Vocab', score: vocabScore, tip: `${uniqueCount} unique words used` },
    { id: 'Fluency', score: fluencyScore, tip: `${Math.round(wordsPerMin)} words/min` },
    { id: 'Sentence', score: sentenceScore, tip: `${sentenceCount} sentences, avg ${Math.round(avgSentenceLen)} words` },
    { id: 'Confidence', score: confidenceScore, tip: `${Math.round(avgConfidence * 100)}% recognition clarity` },
  ];

  ringData.forEach(d => {
    const fill = document.getElementById('slFill' + d.id);
    const val = document.getElementById('slVal' + d.id);
    const tip = document.getElementById('slTip' + d.id);
    const offset = 283 - (283 * d.score / 100);
    setTimeout(() => {
      fill.style.strokeDashoffset = offset;
      val.textContent = d.score;
      tip.textContent = d.tip;
    }, 300);
  });

  // Overall bar
  setTimeout(() => {
    document.getElementById('slOverallBar').style.width = overall + '%';
    document.getElementById('slOverallScore').textContent = overall;
    document.getElementById('slOverallAge').textContent = slAge;
  }, 500);

  // Feedback
  let feedbackHTML = '';
  if (strengths.length > 0) {
    feedbackHTML += `<h4>💪 Your Strengths</h4><ul>${strengths.map(s => `<li>${s}</li>`).join('')}</ul>`;
  }
  feedbackHTML += `<h4>📝 Tips to Improve</h4><ul>${tips.map(t => `<li>${t}</li>`).join('')}</ul>`;
  feedbackHTML += `<h4>📊 Details</h4><ul>
    <li>Total words spoken: <b>${wordCount}</b></li>
    <li>Unique words: <b>${uniqueCount}</b></li>
    <li>Recording time: <b>${Math.round(slRecordDuration)}s</b></li>
    <li>Sentences formed: <b>${sentenceCount}</b></li>
    <li>Advanced words found: <b>${basicFound + intFound + advFound}</b></li>
  </ul>`;
  document.getElementById('slFeedback').innerHTML = feedbackHTML;

  if (overall >= 70 && typeof fireConfetti === 'function') fireConfetti();
  if (typeof playSound === 'function') playSound('win');
}

// ===== RESET =====
function slReset() {
  slTranscript = '';
  slConfidence = 0;
  slConfidenceCount = 0;
  slRecordDuration = 0;

  document.getElementById('slStep3').style.display = 'none';
  document.getElementById('slStep1').style.display = 'block';

  // Reset UI
  document.getElementById('slTranscript').textContent = '';
  document.getElementById('slTranscriptBox').style.display = 'none';
  document.getElementById('slRecTimer').style.display = 'none';
  document.getElementById('slAnalyzeBtn').style.display = 'none';
  document.getElementById('slRecStatus').textContent = 'Tap the mic to start recording';

  // Reset score rings
  ['Vocab', 'Fluency', 'Sentence', 'Confidence'].forEach(id => {
    document.getElementById('slFill' + id).style.strokeDashoffset = 283;
    document.getElementById('slVal' + id).textContent = '0';
  });
  document.getElementById('slOverallBar').style.width = '0';

  document.querySelectorAll('.sl-age-btn').forEach(b => b.classList.remove('selected'));
}
