/* ============================================================
   MONISHKA — case study page
   ============================================================ */
(() => {
  'use strict';

  const boot = () => {
  const { smooth, reduced } = window.MONISHKA;

  const vis = (inner) => `
    <svg viewBox="0 0 1200 520" role="img">
      <rect width="1200" height="520" fill="#F3EBDD"/>
      ${inner}
    </svg>`;

  const PROJECTS = {
    reminiscence: {
      num: '01', year: '2025', world: 'THE LAPTOP',
      title: 'REMINISCE',
      tagline: 'A memory is not a file. It is a story that keeps editing itself.',
      role: 'Concept · UX design · Front-end',
      tools: 'Figma · React · TensorFlow.js',
      timeline: '6 weeks · solo',
      problem: [
        'Your photos live in one app, your notes in another, your conversations in a third. Memory apps organize by date — but nobody remembers by date. You remember by <span class="em">what it meant</span>.',
        'Reminisce started with a question: what if a memory system organized itself the way your brain actually does — by person, by feeling, by the shape of the day?'
      ],
      process: [
        'I interviewed fifteen people about how they remember. Nobody said “by timestamp”. They said “the summer I moved”, “that café”, “right before it all changed”.',
        'I built a taxonomy of memory anchors, then a clustering layer that groups photos, notes and messages by detected people, places and emotional tone.',
        'The interface was designed around the <span class=\"em\">revisit</span> — scrolling a story-thread of a memory instead of a grid of files.',
        'Prototyped in Figma, validated with users, then shipped a working front-end with the clustering API behind it.'
      ],
      outcome: [
        'A working prototype that turns scattered media into revisitable stories. Testers reported “finding things I forgot I had” — which is the entire point.',
        'The project taught me that AI is best used quietly: the model decides what belongs together, the design decides how it feels to come back.'
      ],
      quote: 'Nobody needs another folder called “miscellaneous.”',
      quoteSrc: '— FIELD NOTES, INTERVIEW 03',
      visual: `
        <rect x="80" y="90" width="360" height="230" fill="#EAE0CD" stroke="#101827" stroke-width="3"/>
        <rect x="110" y="120" width="140" height="170" fill="#F3EBDD" stroke="#101827" stroke-width="2"/>
        <circle cx="180" cy="160" r="20" fill="none" stroke="#101827" stroke-width="2.5"/>
        <path d="M 130 260 l 30 -34 l 24 18 l 36 -50 l 30 66 Z" fill="none" stroke="#FF5A5F" stroke-width="3" stroke-linejoin="round"/>
        <rect x="270" y="120" width="140" height="170" fill="#F3EBDD" stroke="#101827" stroke-width="2"/>
        <path d="M 290 150 q 14 -16 30 0 q 14 -16 30 0" fill="none" stroke="#101827" stroke-width="2.4"/>
        <path d="M 295 178 h 88 M 295 196 h 60 M 295 214 h 74" stroke="#101827" stroke-width="2" opacity="0.4"/>
        <rect x="470" y="90" width="360" height="230" fill="#EAE0CD" stroke="#101827" stroke-width="3"/>
        <circle cx="650" cy="180" r="52" fill="none" stroke="#101827" stroke-width="2.5"/>
        <circle cx="650" cy="180" r="30" fill="none" stroke="#101827" stroke-width="2" stroke-dasharray="3 6"/>
        <circle cx="650" cy="180" r="8" fill="#FF5A5F"/>
        <path d="M 596 236 q 12 -18 26 -14 M 704 236 q -12 -18 -26 -14" fill="none" stroke="#101827" stroke-width="2"/>
        <rect x="860" y="90" width="260" height="230" fill="#101827"/>
        <text x="880" y="140" font-family="Georgia" font-style="italic" font-size="30" fill="#F3EBDD">“the summer</text>
        <text x="880" y="176" font-family="Georgia" font-style="italic" font-size="30" fill="#F3EBDD">I moved —”</text>
        <circle cx="950" cy="240" r="22" fill="none" stroke="#FF5A5F" stroke-width="2.5"/>
        <path d="M 942 240 l 6 6 l 12 -14" stroke="#FF5A5F" stroke-width="3" fill="none"/>
        <text x="80" y="70" font-family="monospace" font-size="16" fill="#101827">reminisce — story view</text>
        <text x="880" y="360" font-family="monospace" font-size="15" fill="#101827" opacity="0.6">clusters: 4 · confidence 0.91</text>
        <path d="M 80 380 q 200 40 420 10 q 220 -30 620 20" fill="none" stroke="#101827" stroke-width="1.5" stroke-dasharray="2 8" opacity="0.4"/>`
    },
    hackathon: {
      num: '02', year: '2024', world: 'THE BRUSH',
      title: 'HACKATHON PROJECT',
      tagline: '48 hours, four strangers, one campus that refused to be navigated.',
      role: 'Product design · Full-stack · Pitch',
      tools: 'React · Node · Mapbox · Figma',
      timeline: '48 hours · team of 4',
      problem: [
        'A campus where building names changed every semester and maps lied. New students averaged eleven minutes lost per trip — an eternity at 8 a.m.',
        'Everyone had tried a map. Nobody had tried <span class="em">a guide</span>.'
      ],
      process: [
        'Hour 1–6: interviewed students in the rain (they were already outside, lost, it was easy).',
        'Hour 6–18: designed a wayfinding flow around landmarks instead of coordinates — “turn at the big red door”, not “head 47° north-east”.',
        'Hour 18–40: built it. Real-time routing, accessibility layers, and a panic button that just said: walk with me.',
        'Hour 40–48: rehearsed the pitch until the demo worked twice in a row. It worked three times.'
      ],
      outcome: [
        'Top-3 finish and a queue of people trying the demo after judging ended. The verdict from a tired professor: “I would still get lost, but I would enjoy it.”',
        'Lesson learned: constraints are not the enemy. Forty-eight hours forces you to decide what matters — and defend it.'
      ],
      quote: 'A map is a promise. A guide is a conversation.',
      quoteSrc: '— PITCH DECK, SLIDE 9',
      visual: `
        <rect x="60" y="70" width="1080" height="360" fill="#EAE0CD" stroke="#101827" stroke-width="3"/>
        <path d="M 60 250 C 260 150 420 330 620 230 C 780 150 900 280 1140 180" fill="none" stroke="#101827" stroke-width="3"/>
        <path d="M 60 320 C 300 240 460 380 640 300 C 820 220 940 340 1140 270" fill="none" stroke="#101827" stroke-width="3"/>
        <rect x="150" y="120" width="80" height="80" fill="#F3EBDD" stroke="#101827" stroke-width="2.5"/>
        <rect x="520" y="180" width="80" height="80" fill="#F3EBDD" stroke="#101827" stroke-width="2.5"/>
        <rect x="860" y="120" width="80" height="80" fill="#F3EBDD" stroke="#101827" stroke-width="2.5"/>
        <circle cx="150" cy="200" r="26" fill="#FF5A5F"/>
        <path d="M 560 220 q 9 -7 18 0 M 600 240 q 6 8 14 0" fill="none" stroke="#101827" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M 560 220 q 9 -7 18 0" fill="none" stroke="#101827" stroke-width="2.4"/>
        <circle cx="860" cy="160" r="30" fill="none" stroke="#101827" stroke-width="2.5"/>
        <path d="M 848 160 l 8 8 l 16 -20" stroke="#FF5A5F" stroke-width="3.5" fill="none"/>
        <text x="60" y="50" font-family="monospace" font-size="16" fill="#101827">wayfinder — 48h build</text>
        <text x="600" y="420" font-family="monospace" font-size="15" fill="#101827" opacity="0.6">“turn at the big red door” — beta voice pack</text>`
    },
    research: {
      num: '03', year: '2024', world: 'THE LAPTOP',
      title: 'RESEARCH PROJECT',
      tagline: 'Teaching a CNN to read the handwriting of dead people is humbling. They do not care about your accuracy.',
      role: 'Research · Model training · Paper',
      tools: 'Python · PyTorch · OpenCV',
      timeline: '3 months · solo',
      problem: [
        'Libraries hold centuries of handwritten marginalia — the thoughts scribbled in book margins. Almost none of it is machine-readable, and it is disappearing as books are digitized as images.',
        'I wanted to know if a convolutional network could transcribe margin notes well enough to make them searchable.'
      ],
      process: [
        'Collected and cleaned a dataset of margin annotations spanning three centuries — cursive, cramped, coffee-stained.',
        'Augmented heavily: rotation, bleed-through, the wrath of a 1912 ink blot.',
        'Trained a CNN on word-level patches with a custom handwriting recognition head. Iterated from 54% to 91% accuracy over three months.',
        'Wrote up the approach, the failures, and the one epoch that mysteriously fixed everything (I still do not know why).'
      ],
      outcome: [
        'A model that reads margin notes with 91% accuracy — enough to make a century of quiet opinions searchable for the first time.',
        'The paper draft is sitting in a drawer next to a very polite rejection email. The model, meanwhile, is still working.'
      ],
      quote: 'The margins were never empty. They were just waiting for someone to read them.',
      quoteSrc: '— PAPER DRAFT, ABSTRACT',
      visual: `
        <rect x="60" y="60" width="1080" height="400" fill="#EAE0CD" stroke="#101827" stroke-width="3"/>
        <g opacity="0.9">
          <path d="M 120 120 q 40 -8 70 4 q 30 10 52 -2 M 130 152 q 34 -6 58 4 M 124 184 q 44 -10 76 2" fill="none" stroke="#101827" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M 280 116 q 26 8 40 -6 q 16 -14 30 0 M 290 148 q 22 6 36 -4 M 284 180 q 30 8 52 -4" fill="none" stroke="#101827" stroke-width="2.4" stroke-linecap="round"/>
        </g>
        <rect x="420" y="90" width="300" height="200" fill="#101827" stroke="#101827" stroke-width="2"/>
        <g stroke="#F3EBDD" stroke-width="1.4" opacity="0.85">
          <path d="M 450 120 q 20 -4 34 2 M 456 142 q 16 -2 28 2 M 452 164 q 22 -4 36 0"/>
          <path d="M 520 120 q 18 4 28 -4 M 526 142 q 16 4 26 -2 M 522 164 q 20 6 34 -2"/>
          <path d="M 590 120 q 16 -4 26 2 M 596 142 q 14 0 24 2 M 592 164 q 18 6 30 0"/>
        </g>
        <rect x="470" y="230" width="200" height="30" fill="none" stroke="#FF5A5F" stroke-width="2"/>
        <text x="480" y="250" font-family="monospace" font-size="14" fill="#F3EBDD">“the truth is —”</text>
        <rect x="420" y="310" width="300" height="14" fill="#FF5A5F" opacity="0.9"/>
        <text x="120" y="420" font-family="monospace" font-size="15" fill="#101827">epoch 47 · acc 0.9127 · val loss 0.038</text>
        <path d="M 780 90 h 240 v 200 h -240 Z" fill="none" stroke="#101827" stroke-width="2" stroke-dasharray="5 6"/>
        <path d="M 830 140 l 60 60 M 920 110 l -40 90" stroke="#FF5A5F" stroke-width="1.6"/>
        <text x="790" y="330" font-family="Georgia" font-style="italic" font-size="24" fill="#101827">“if the model is confused,</text>
        <text x="790" y="362" font-family="Georgia" font-style="italic" font-size="24" fill="#101827">the data is telling you something.”</text>`
    },
    gamejam: {
      num: '04', year: '2023', world: 'THE BRUSH',
      title: 'GAME JAM PROJECT',
      tagline: 'A magic brush that keeps painting without permission. It does not want to stop.',
      role: 'Game design · Art · Development',
      tools: 'Godot · Aseprite · Audacity',
      timeline: '72 hours · team of 2',
      problem: [
        'Game jam theme: “resistance”. Everyone made a shooter. I wanted to make a game about <span class="em">refusing</span>.',
        'So: a brush that paints without permission. The player is the paper. The game is letting the brush finish its idea.'
      ],
      process: [
        'Day 1: the idea survived contact with the theme. The brush became a character with moods, opinions, and a deep need to be used.',
        'Day 2: puzzles became conversations. You advance by trusting the brush’s strokes — not by controlling them.',
        'Day 3: sound design from a microphone, a blanket fort, and total commitment to the bit. Shipped at hour 71.'
      ],
      outcome: [
        'Jam favourite with a line of people asking “can you actually stop it?” — no. That is the point.',
        'It taught me that mechanics are arguments. The most memorable games are the ones with a thesis.'
      ],
      quote: 'The best ideas are the ones that refuse to wait for permission.',
      quoteSrc: '— THE BRUSH, PROBABLY',
      visual: `
        <rect x="60" y="60" width="1080" height="400" fill="#EAE0CD" stroke="#101827" stroke-width="3"/>
        <path d="M 240 180 L 240 320" stroke="#101827" stroke-width="14" stroke-linecap="round"/>
        <path d="M 230 322 h 20 l 4 18 h -28 Z" fill="#b8b2a4" stroke="#101827" stroke-width="2"/>
        <path d="M 212 342 Q 196 396 240 420 Q 284 396 268 342 Z" fill="#8a8272" stroke="#101827" stroke-width="2.5"/>
        <path d="M 224 380 Q 220 404 240 416" fill="none" stroke="#FF5A5F" stroke-width="8" stroke-linecap="round"/>
        <circle cx="252" cy="432" r="10" fill="#FF5A5F" opacity="0.85"/>
        <circle cx="298" cy="416" r="7" fill="#FF5A5F" opacity="0.6"/>
        <circle cx="326" cy="382" r="5" fill="#101827" opacity="0.5"/>
        <path d="M 340 306 C 480 244 640 366 820 284 C 900 246 980 262 1060 230" fill="none" stroke="#FF5A5F" stroke-width="10" stroke-linecap="round"/>
        <path d="M 350 320 C 490 258 650 378 830 296" fill="none" stroke="#FF5A5F" stroke-width="3" opacity="0.5" stroke-linecap="round"/>
        <text x="120" y="140" font-family="Georgia" font-style="italic" font-size="34" fill="#101827">“please stop.”</text>
        <text x="120" y="180" font-family="Georgia" font-style="italic" font-size="34" fill="#101827">“it’s not finished.”</text>
        <path d="M 116 190 q 200 6 340 -34" stroke="#FF5A5F" stroke-width="2" fill="none"/>
        <circle cx="900" cy="160" r="44" fill="none" stroke="#101827" stroke-width="2.5" stroke-dasharray="3 7"/>
        <path d="M 900 116 v 12 M 900 192 v 12 M 856 160 h 12 M 932 160 h 12" stroke="#101827" stroke-width="2"/>
        <path d="M 920 182 q 8 -8 18 -4" fill="none" stroke="#101827" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
        <text x="140" y="470" font-family="monospace" font-size="15" fill="#101827">jam: “resistance” · paint bar: 100%</text>`
    },
    experiment: {
      num: '05', year: '2023', world: 'THE PEN',
      title: 'CREATIVE EXPERIMENT',
      tagline: 'A website that argues with you. It loses every argument. It still asks for a second date.',
      role: 'Concept · Design · Code',
      tools: 'Vanilla JS · CSS · Bad attitude',
      timeline: '1 week · solo',
      problem: [
        'Most websites agree with you. They were designed to. I wanted to make one that <span class="em">disagreed</span> — gently, relentlessly, in good faith.',
        'The experiment: an interactive essay that rebuts your scroll. Every section is a counter-argument to what you just read.'
      ],
      process: [
        'Wrote the essay first — on something I genuinely believed. Then wrote the rebuttals. Then rebutted the rebuttals.',
        'The argument engine listens to scroll position, dwell time, and how fast you leave. It calls you out. Politely.',
        'Designed it to feel like a debate with a very patient, very annoying friend: typography as tone of voice.',
        'No libraries. Just CSS, a scroll engine, and a text file full of comebacks.'
      ],
      outcome: [
        'The site argues, you leave angry, and then you come back to check if it changed its mind. It has not.',
        'It became my favourite proof that interaction design is rhetoric — every animation is an argument.'
      ],
      quote: 'I disagreed with this conclusion. That’s the point of the whole website.',
      quoteSrc: '— THE WEBSITE, ON ITSELF',
      visual: `
        <rect x="60" y="60" width="1080" height="400" fill="#EAE0CD" stroke="#101827" stroke-width="3"/>
        <text x="100" y="140" font-family="Georgia" font-size="38" fill="#101827">Scroll = agreement.</text>
        <path d="M 100 156 q 240 6 480 -10" stroke="#FF5A5F" stroke-width="2.4" fill="none"/>
        <text x="100" y="230" font-family="Georgia" font-style="italic" font-size="30" fill="#101827">Actually — that’s the problem.</text>
        <path d="M 700 200 q 60 30 90 0 M 706 222 q 40 22 68 4" fill="none" stroke="#101827" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>
        <rect x="660" y="260" width="220" height="90" fill="#F3EBDD" stroke="#101827" stroke-width="2.5"/>
        <text x="680" y="296" font-family="monospace" font-size="15" fill="#101827">counter-argument</text>
        <text x="680" y="324" font-family="monospace" font-size="15" fill="#FF5A5F">no. (respectfully)</text>
        <text x="100" y="360" font-family="monospace" font-size="15" fill="#101827" opacity="0.7">dwell time: 4.2s — “they’re reading the rebuttal”</text>`
    }
  };

  const ORDER = ['reminiscence', 'hackathon', 'research', 'gamejam', 'experiment'];

  const qs = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  const key = params.get('p') && PROJECTS[params.get('p')] ? params.get('p') : 'reminiscence';
  const project = PROJECTS[key];
  const idx = ORDER.indexOf(key);
  const next = PROJECTS[ORDER[(idx + 1) % ORDER.length]];

  document.title = `MONISHKA — ${project.title}`;

  /* render */
  qs('#case-kicker').textContent = `${project.num} — ${project.world} · ${project.year}`;
  qs('#case-title').innerHTML = project.title.replace(/^(\w+)/, '<span class="accent">$1</span>');
  qs('#case-tagline').textContent = project.tagline;

  const visual = qs('#case-visual');
  visual.innerHTML = `
    <div class="cv-bar"><i></i><i></i><i></i><span>${project.title.toLowerCase()} — case study</span></div>
    ${vis(project.visual)}`;

  const grid = qs('#case-grid');
  [
    ['ROLE', project.role],
    ['TOOLS', project.tools],
    ['TIMELINE', project.timeline],
    ['WORLD', project.world]
  ].forEach(([label, value]) => {
    const cell = document.createElement('div');
    cell.className = 'case-cell reveal';
    cell.innerHTML = `<span class="case-cell-label">${label}</span><span class="case-cell-value">${value}</span>`;
    grid.appendChild(cell);
  });

  const paras = (arr) => arr.map((p) => `<p>${p}</p>`).join('');
  qs('#case-problem').innerHTML = paras(project.problem);
  qs('#case-process').innerHTML = paras(project.process);
  qs('#case-outcome').innerHTML = paras(project.outcome);
  qs('#case-quote').innerHTML = `${project.quote}<span class="src">${project.quoteSrc}</span>`;

  const nl = qs('#case-next-link');
  nl.href = `project.html?p=${ORDER[(idx + 1) % ORDER.length]}`;
  qs('#case-next-num').textContent = next.num;
  qs('#case-next-title').textContent = next.title;

  /* entrance: veil lifts */
  const veil = qs('.page-veil');
  requestAnimationFrame(() => {
    setTimeout(() => {
      veil.classList.remove('is-up');
      if (smooth) smooth.start();
      if (reduced) { /* scroll natively */ }
    }, 250);
  });

  /* init animations */
  window.MONISHKA.initReveals(document);
  window.MONISHKA.initSplits(document);

  if (smooth && !reduced) {
    smooth.scrollTo(0, { instant: true });
    const title = qs('.case-title');
    const visualEl = qs('.case-visual');
    const meta = qs('.case-meta');
    smooth.addFx({
      el: qs('.case-hero'),
      from: () => 0,
      to: () => window.innerHeight * 1.1,
      update: (p, cur) => {
        if (title) {
          title.style.transform = `translate3d(0, ${cur * 0.24}px, 0) scale(${1 + p * 0.05})`;
          title.style.opacity = 1 - p * 0.4;
        }
        if (visualEl) visualEl.style.transform = `translate3d(0, ${cur * 0.1}px, 0)`;
        if (meta) meta.style.opacity = 1 - p * 0.5;
      }
    });
  }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
