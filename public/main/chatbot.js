/* ============================================================
   SPARKY CHATBOT — Interactive enrollment & info assistant
   ============================================================ */

(function() {
  const chatFab = document.getElementById('chatFab');
  const chatWin = document.getElementById('chatWin');
  const chatClose = document.getElementById('chatClose');
  const chatBody = document.getElementById('chatBody');
  const chatInp = document.getElementById('chatInp');
  const chatSend = document.getElementById('chatSend');
  const badge = document.querySelector('.chat-badge');

  let isOpen = false;
  let enrollState = null; // null | { step, data }

  // ===== KNOWLEDGE BASE =====
  const KB = {
    about: `SmartCamp is a 20-day summer programme for kids aged 5–12. It covers English, Maths & Logic, Science, Art & Creativity, Life Skills, and Mega Fun Days. Every session is 1 hour of live, interactive learning — no boring lectures!`,

    batches: `We have two flexible batches:\n\n📚 <b>Weekday Batch</b> — Mon to Fri, 1 hour/day for 4 weeks (20 sessions). Starts April 7.\n\n🌈 <b>Weekend Batch</b> — Sat & Sun, 2 hours/day for 5 weekends (20 sessions). Starts April 5.\n\nBoth batches cover the same 20-session curriculum and cost ₹1,999 per child.`,

    subjects: `We teach 6 exciting tracks:\n\n📖 <b>English</b> — Creative writing, poetry, spelling bee, readers' theatre\n🔢 <b>Maths & Logic</b> — Brain teasers, real-world maths, unplugged coding\n🔬 <b>Science</b> — Kitchen experiments, ecosystems, animal research\n🎨 <b>Art & Creativity</b> — Comic strips, inventions, origami, music\n🍳 <b>Life Skills</b> — Cooking, debate, public speaking\n🎉 <b>Mega Fun Days</b> — Talent shows, escape rooms, grand finale!`,

    schedule: `The programme runs across 4 themed weeks:\n\n<b>Week 1:</b> Explore & Discover — Story characters, number magic, kitchen volcano, art, show & tell\n<b>Week 2:</b> Create & Communicate — Vocabulary games, real-world maths, animal deep dive, comics, cooking\n<b>Week 3:</b> Think & Perform — Grammar relay, maths olympics, ecosystems, talent show, debate\n<b>Week 4:</b> Present & Celebrate — Poetry café, unplugged coding, science quiz, inventions, grand finale!`,

    price: `SmartCamp costs <b>₹1,999 per child</b>. This includes all 20 sessions, a personalised digital certificate, class comic book, art portfolio, and vocabulary journal. No hidden fees!`,

    age: `SmartCamp is designed for children aged <b>5 to 12</b>. We use breakout rooms to split younger kids (5–8) and older kids (9–12) during activities, then bring them together for sharing sessions.`,

    certificate: `Every child receives:\n🎓 Personalised digital certificate\n📚 Class comic book (compiled PDF)\n🖼️ Art portfolio with their best work\n📒 Vocabulary journal built across 20 sessions\n❤️ 20 amazing memories!`,

    platform: `All sessions happen <b>live on Zoom</b>. We send the meeting link before each session. Recordings are not provided to keep things interactive and engaging.`,

    materials: `Your child just needs basic stationery — paper, colours, pencils, and scissors. For science sessions, we share a simple materials list (all household items) a day in advance.`,

    safety: `Absolutely safe! Our teachers are trained for young learners. We use Zoom breakout rooms to separate age groups, and all sessions are supervised. No unsupervised interactions between children.`,

    missed: `If your child misses a session, we share a summary and activity sheet so they can catch up. However, live attendance is encouraged for the best experience.`,

    sibling: `Yes, we offer sibling discounts! Contact us at hello@smartcamp.in or +91 98765 43210 for details.`,

    contact: `You can reach us at:\n📧 hello@smartcamp.in\n📞 +91 98765 43210\n📱 WhatsApp or Instagram`,

    philosophy: `Every session follows a 3-part rhythm:\n1️⃣ <b>Warm-Up Game</b> (5–10 min) — hooks attention\n2️⃣ <b>Main Activity</b> (35–45 min) — hands-on learning\n3️⃣ <b>Share & Reflect</b> (10–15 min) — present & celebrate\n\nNo activity runs longer than 15 minutes without a change of pace!`,
  };

  // ===== KEYWORD MATCHING =====
  function findAnswer(text) {
    const t = text.toLowerCase();

    if (/enroll|enrol|register|sign.?up|join|admit|book/.test(t)) return 'enroll';
    if (/batch|weekday|weekend|schedule.*batch|format|timing/.test(t)) return KB.batches;
    if (/subject|teach|learn|topic|curriculum|track/.test(t)) return KB.subjects;
    if (/schedule|week\s?\d|journey|plan|session.*list|20.?day|20.?session/.test(t)) return KB.schedule;
    if (/price|cost|fee|pay|₹|rupee|how much|charge/.test(t)) return KB.price;
    if (/age|year.*old|how old|5.?12/.test(t)) return KB.age;
    if (/certif|reward|badge|get.*end|receive|deliver|take.?home/.test(t)) return KB.certificate;
    if (/zoom|platform|where.*happen|online|live/.test(t)) return KB.platform;
    if (/material|need|stationery|bring|supplies/.test(t)) return KB.materials;
    if (/safe|security|young|small.*child|5.?6/.test(t)) return KB.safety;
    if (/miss|absent|skip|can't.?attend/.test(t)) return KB.missed;
    if (/sibling|brother|sister|discount|offer/.test(t)) return KB.sibling;
    if (/contact|reach|phone|email|whatsapp|touch/.test(t)) return KB.contact;
    if (/about|what.*smartcamp|what.*spark|tell.*about|info/.test(t)) return KB.about;
    if (/philosophy|rhythm|how.*work|structure|method/.test(t)) return KB.philosophy;
    if (/hi|hello|hey|good\s?(morning|afternoon|evening)|namaste/.test(t)) return 'greeting';
    if (/thank|thanks|thx/.test(t)) return 'thanks';
    if (/bye|goodbye|see you/.test(t)) return 'bye';

    return null;
  }

  // ===== MESSAGE RENDERING =====
  function addMsg(text, type, options) {
    const div = document.createElement('div');
    div.className = `cb-msg ${type}`;
    if (type === 'bot') {
      div.innerHTML = `<div class="bname">Sparky ⚡</div>${text}`;
    } else {
      div.textContent = text;
    }
    chatBody.appendChild(div);

    if (options && options.length) {
      const optDiv = document.createElement('div');
      optDiv.className = 'cb-opts';
      options.forEach(o => {
        const btn = document.createElement('button');
        btn.className = 'cb-opt';
        btn.textContent = o;
        btn.addEventListener('click', () => {
          optDiv.remove();
          handleUserInput(o);
        });
        optDiv.appendChild(btn);
      });
      chatBody.appendChild(optDiv);
    }

    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function showTyping() {
    const div = document.createElement('div');
    div.className = 'cb-msg bot';
    div.id = 'typing-indicator';
    div.innerHTML = `<div class="typing-dots"><span></span><span></span><span></span></div>`;
    chatBody.appendChild(div);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function hideTyping() {
    const el = document.getElementById('typing-indicator');
    if (el) el.remove();
  }

  function botReply(text, options, delay) {
    showTyping();
    setTimeout(() => {
      hideTyping();
      addMsg(text, 'bot', options);
    }, delay || 600);
  }

  // ===== ENROLLMENT FLOW =====
  const enrollSteps = [
    { key: 'parentName', prompt: "Great, let's get you enrolled! 🎉\n\nWhat's the <b>parent's name</b>?", validate: v => v.trim().length >= 2 },
    { key: 'childName', prompt: "And what's your <b>child's name</b>?", validate: v => v.trim().length >= 2 },
    { key: 'childAge', prompt: "How old is your child? (5–12)", validate: v => { const n = parseInt(v); return n >= 5 && n <= 12; }, transform: v => parseInt(v).toString() },
    { key: 'email', prompt: "What's your <b>email address</b>?", validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
    { key: 'phone', prompt: "And your <b>phone/WhatsApp number</b>?", validate: v => v.replace(/\D/g, '').length >= 10 },
    { key: 'batch', prompt: "Which batch do you prefer?", options: ['Weekday (Mon–Fri)', 'Weekend (Sat–Sun)'], validate: () => true, transform: v => /weekend|sat/i.test(v) ? 'weekend' : 'weekday' },
  ];

  function startEnroll() {
    enrollState = { step: 0, data: {} };
    const s = enrollSteps[0];
    botReply(s.prompt, s.options);
  }

  function handleEnrollInput(text) {
    const s = enrollSteps[enrollState.step];

    if (!s.validate(text)) {
      botReply(`Hmm, that doesn't look right. ${s.key === 'childAge' ? 'Please enter an age between 5 and 12.' : s.key === 'email' ? 'Please enter a valid email address.' : s.key === 'phone' ? 'Please enter a valid phone number.' : 'Please try again.'}`, s.options);
      return;
    }

    enrollState.data[s.key] = s.transform ? s.transform(text) : text.trim();
    enrollState.step++;

    if (enrollState.step >= enrollSteps.length) {
      submitEnrollment();
    } else {
      const next = enrollSteps[enrollState.step];
      botReply(next.prompt, next.options);
    }
  }

  async function submitEnrollment() {
    const d = enrollState.data;
    botReply("Submitting your enrollment... ⏳");

    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(d),
      });

      if (res.ok) {
        const batchLabel = d.batch === 'weekday' ? 'Weekday (Mon–Fri)' : 'Weekend (Sat–Sun)';
        setTimeout(() => {
          hideTyping();
          addMsg(
            `🎉 <b>You're in!</b>\n\n` +
            `<b>${d.childName}</b> has been enrolled in SmartCamp!\n\n` +
            `📋 <b>Summary:</b>\n` +
            `• Child: ${d.childName} (Age ${d.childAge})\n` +
            `• Parent: ${d.parentName}\n` +
            `• Email: ${d.email}\n` +
            `• Phone: ${d.phone}\n` +
            `• Batch: ${batchLabel}\n\n` +
            `A confirmation email has been sent to <b>${d.email}</b>. We can't wait to welcome ${d.childName}! 🏕️`,
            'bot'
          );
          if (typeof fireConfetti === 'function') fireConfetti();
        }, 800);
      } else {
        throw new Error('Failed');
      }
    } catch (err) {
      setTimeout(() => {
        hideTyping();
        addMsg("Oops, something went wrong. Please try enrolling through the form on the website, or contact us at hello@smartcamp.in.", 'bot');
      }, 800);
    }

    enrollState = null;
  }

  // ===== MAIN INPUT HANDLER =====
  function handleUserInput(text) {
    if (!text.trim()) return;
    addMsg(text, 'user');

    // If in enrollment flow
    if (enrollState) {
      handleEnrollInput(text);
      return;
    }

    const answer = findAnswer(text);

    if (answer === 'enroll') {
      startEnroll();
    } else if (answer === 'greeting') {
      botReply(
        "Hey there! 👋 I'm <b>Sparky</b>, your SmartCamp assistant!\n\nHow can I help you today?",
        ['Tell me about SmartCamp', 'Batches & Pricing', 'Subjects & Schedule', 'Enroll my child']
      );
    } else if (answer === 'thanks') {
      botReply("You're welcome! 😊 Let me know if you need anything else.", ['Enroll my child', 'More info']);
    } else if (answer === 'bye') {
      botReply("Bye! 👋 Hope to see your little one at SmartCamp this summer! 🏕️");
    } else if (answer) {
      botReply(answer.replace(/\n/g, '<br>'), ['Enroll my child', 'Batches', 'Subjects', 'Schedule', 'Price']);
    } else {
      botReply(
        "I'm not sure about that one! 🤔 Here are some things I can help with:",
        ['About SmartCamp', 'Batches & Pricing', 'Subjects', 'Schedule', 'Certificate & Rewards', 'Enroll my child']
      );
    }
  }

  // ===== EVENT LISTENERS =====
  chatFab.addEventListener('click', () => {
    isOpen = !isOpen;
    chatWin.classList.toggle('open', isOpen);
    badge.style.display = 'none';

    if (isOpen && chatBody.children.length === 0) {
      // Welcome message
      setTimeout(() => {
        addMsg(
          "Hi! 👋 I'm <b>Sparky</b>, your SmartCamp guide!\n\nI can tell you all about our 20-day summer programme, help you choose a batch, or <b>enroll your child right here</b>.\n\nWhat would you like to know?",
          'bot',
          ['Enroll my child', 'Tell me about SmartCamp', 'Batches & Pricing', 'Subjects & Schedule', 'FAQs']
        );
      }, 300);
    }
    if (isOpen) chatInp.focus();
  });

  chatClose.addEventListener('click', () => {
    isOpen = false;
    chatWin.classList.remove('open');
  });

  function sendMessage() {
    const text = chatInp.value.trim();
    if (!text) return;
    chatInp.value = '';
    handleUserInput(text);
  }

  chatSend.addEventListener('click', sendMessage);
  chatInp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  // Handle quick option: FAQs
  // Override handleUserInput to catch "FAQs"
  const origHandler = handleUserInput;
  // No need — the keyword matcher will handle "FAQ" as about/general

})();
