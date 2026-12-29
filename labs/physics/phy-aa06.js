/* ============================================================================
   PHY-AA6 — Draw and Correct a Faulty Open Circuit Diagram
   6 Interactive Fault Challenges | Live Before/After NCERT SVGs & Nodal Solver
   Integrates: LabShell, ObsTable, VivaDrawer, RecordExporter
   ============================================================================ */
(function () {
  'use strict';

  var PRACTICAL_ID = 'phy-aa06';
  var SCORE_KEY = 'cbse12_aa06_solved_v1';

  // --------------------------------------------------------------------------
  // 1. 6 Faulty Circuit Challenges (4 single-trap + 2 multi-trap Board Exam)
  // --------------------------------------------------------------------------
  var CHALLENGES = [
    {
      id: 'c1',
      title: 'Challenge 1: Voltmeter in Series',
      faults: { ammeter: 'series', voltmeter: 'series', polarity: 'ok', rheostat: 'var', key: 'open' },
      summary: 'Voltmeter placed in series',
      hintEn: 'A voltmeter has very high internal resistance (~10 kΩ). Placing it in series blocks almost all current (I ≈ 0.00 A) and drops nearly the entire battery EMF across itself.',
      hintHi: 'Voltmeter ka resistance bahut zyada (~10 kΩ) hota hai. Ise series mein lagane se current lagbhag zero (I ≈ 0 A) ho jaata hai.'
    },
    {
      id: 'c2',
      title: 'Challenge 2: Ammeter in Parallel',
      faults: { ammeter: 'parallel', voltmeter: 'parallel', polarity: 'ok', rheostat: 'var', key: 'open' },
      summary: 'Ammeter placed in parallel',
      hintEn: 'An ammeter has very low resistance (~0.05 Ω). Putting it in parallel across resistor R shorts the load, drawing dangerously high current and risking meter burnout.',
      hintHi: 'Ammeter ka resistance bahut kam (~0.05 Ω) hota hai. Ise parallel mein lagane se resistor short ho jaata hai aur excessive current meter ko jala sakta hai.'
    },
    {
      id: 'c3',
      title: 'Challenge 3: Reversed (+/−) Polarity',
      faults: { ammeter: 'series', voltmeter: 'parallel', polarity: 'rev', rheostat: 'var', key: 'open' },
      summary: 'Reversed meter polarities',
      hintEn: 'When the (−) terminal of a DC ammeter or voltmeter faces battery (+), the pointer kicks backward below zero (negative deflection) and can bend.',
      hintHi: 'Jab DC meter ka (−) terminal battery ke (+) ki taraf juda ho, to needle zero ke neeche (negative) mud jaati hai.'
    },
    {
      id: 'c4',
      title: 'Challenge 4: Rheostat Fixed (A–B)',
      faults: { ammeter: 'series', voltmeter: 'parallel', polarity: 'ok', rheostat: 'fixed', key: 'open' },
      summary: 'Rheostat across both fixed ends',
      hintEn: 'Connecting both wires to the two lower fixed terminals (A & B) bypasses the sliding contact, turning the rheostat into a fixed maximum resistor.',
      hintHi: 'Rheostat ke dono neeche waale fixed terminals (A aur B) use karne se slider kaam nahi karta aur resistance fixed rehta hai.'
    },
    {
      id: 'c5',
      title: 'Challenge 5 (Hard): V in Series + Reversed A',
      faults: { ammeter: 'series', voltmeter: 'series', polarity: 'rev', rheostat: 'var', key: 'open' },
      summary: 'V in series + reversed polarity',
      hintEn: 'Two combined errors: the voltmeter in series chokes current to near zero, AND reversed polarity drives the needle negative!',
      hintHi: 'Do galtiyan: voltmeter series mein hone se current zero ke paas hai aur reversed polarity se needle ulta deflect hogi.'
    },
    {
      id: 'c6',
      title: 'Challenge 6 (Board Exam): All 4 Traps + Key',
      faults: { ammeter: 'parallel', voltmeter: 'series', polarity: 'rev', rheostat: 'fixed', key: 'missing' },
      summary: 'All 4 traps + missing open key',
      hintEn: 'Master board exam trap! Fix Ammeter→Series, Voltmeter→Parallel, Polarity→Correct (+→+), Rheostat→Fixed+Slider (A–S), and restore the Open Plug Key K symbol.',
      hintHi: 'Master board exam sawaal! Sabhi 5 cheezein theek karein: A→Series, V→Parallel, Polarity→+ to +, Rheostat→A–S, aur Open Key K lagayein.'
    }
  ];

  var VIVA_QUESTIONS = [
    {
      tag: 'Voltmeter',
      q: 'What is the most common fault with a voltmeter in exam diagrams?',
      qHi: 'Exam diagrams mein voltmeter ki sabse common galti kya hoti hai?',
      a: 'Placing the voltmeter in series with the resistor instead of parallel across it.',
      aHi: 'Voltmeter ko parallel ke bajaye resistor ke series mein draw kar dena.'
    },
    {
      tag: 'Rheostat',
      q: 'What happens if both connections of a rheostat are put on its two lower fixed ends?',
      qHi: 'Rheostat ke dono lower fixed ends par wire jodne se kya hota hai?',
      a: 'It behaves as a fixed maximum resistor instead of a variable resistor.',
      aHi: 'Yeh variable resistor ki jagah ek fixed maximum resistor ban jaata hai.'
    },
    {
      tag: 'Convention',
      q: 'Why is an open circuit diagram drawn with the key open?',
      qHi: 'Open circuit diagram mein plug key khuli (open) kyun banate hain?',
      a: 'Standard convention shows the circuit is unpowered until all connections and polarities are inspected and verified.',
      aHi: 'Standard rule ke hisaab se connections check hone se pehle circuit unpowered (open) dikhaya jaata hai.'
    },
    {
      tag: 'Ammeter',
      q: 'How do you identify a correctly connected ammeter?',
      qHi: 'Sahi connected ammeter ki pehchan kaise karein?',
      a: 'It sits in the main series path with its positive (+) terminal facing the battery positive (+) terminal.',
      aHi: 'Yeh main series loop mein hota hai aur iska (+) terminal battery ke (+) ki taraf hota hai.'
    },
    {
      tag: 'Polarity',
      q: 'What causes negative deflection on a DC ammeter?',
      qHi: 'DC ammeter mein negative deflection kyun aata hai?',
      a: 'Reversed polarity connection (+ terminal connected toward battery −).',
      aHi: 'Ulte polarity connection ki wajah se.'
    },
    {
      tag: 'Basics',
      q: 'What is an open circuit?',
      qHi: 'Open circuit kya hota hai?',
      a: 'A circuit containing a break or open switch/key so no continuous current can flow.',
      aHi: 'Aisa circuit jismein kahin break ya open key ho, jisse continuous current na beh sake.'
    }
  ];

  var PRECAUTIONS = {
    en: [
      'Always verify both polarity (+→+) and placement (A in series, V in parallel) for every meter.',
      'Mark conventional current arrows from (+) to (−) outside the battery.',
      'Always draw an open plug key symbol (with no dot inside) for an open-circuit diagram.',
      'Show one lower fixed terminal and the upper sliding arrow terminal for the rheostat.'
    ],
    hi: [
      'Har meter ke liye polarity (+→+) aur position (A series, V parallel) dono check karein.',
      'Battery ke bahar conventional current ka arrow (+) se (−) ki taraf lagayein.',
      'Open circuit diagram mein bina dot wali open plug key banayein.',
      'Rheostat ke liye ek fixed terminal aur upar slider arrow dikhayein.'
    ]
  };

  // --------------------------------------------------------------------------
  // 2. State
  // --------------------------------------------------------------------------
  function loadSolved() {
    try {
      var raw = localStorage.getItem(SCORE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) { return {}; }
  }
  function saveSolved(map) {
    try { localStorage.setItem(SCORE_KEY, JSON.stringify(map)); } catch (_) {}
  }

  var state = {
    idx: 0,
    user: { ammeter: 'series', voltmeter: 'series', polarity: 'ok', rheostat: 'var', key: 'open' },
    solved: loadSolved()
  };

  var obsTable = null;
  var vivaDrawer = null;
  var $ = function (id) { return document.getElementById(id); };

  function getChallenge() { return CHALLENGES[state.idx] || CHALLENGES[0]; }

  function loadChallenge(index) {
    state.idx = Math.max(0, Math.min(CHALLENGES.length - 1, index));
    var f = getChallenge().faults;
    state.user = {
      ammeter: f.ammeter,
      voltmeter: f.voltmeter,
      polarity: f.polarity,
      rheostat: f.rheostat,
      key: f.key
    };
    $('challengeSelect').value = String(state.idx);
    refresh();
  }

  function countFaults(cfg) {
    var n = 0;
    if (cfg.ammeter !== 'series') n++;
    if (cfg.voltmeter !== 'parallel') n++;
    if (cfg.polarity !== 'ok') n++;
    if (cfg.rheostat !== 'var') n++;
    if (cfg.key !== 'open') n++;
    return n;
  }

  function listFaultNames(cfg) {
    var arr = [];
    if (cfg.ammeter !== 'series') arr.push('A parallel');
    if (cfg.voltmeter !== 'parallel') arr.push('V series');
    if (cfg.polarity !== 'ok') arr.push('Rev ±');
    if (cfg.rheostat !== 'var') arr.push('Rh fixed');
    if (cfg.key !== 'open') arr.push('Key missing/closed');
    return arr.length ? arr.join(', ') : 'None';
  }

  // Realistic simulated readings for any config (EMF = 6 V, R = 5 Ω, R_rh = 7 Ω)
  function evalConfig(cfg) {
    var E = 6.0, R = 5.0, Rh = cfg.rheostat === 'fixed' ? 20.0 : 7.0;
    var sign = cfg.polarity === 'rev' ? -1 : 1;
    if (cfg.ammeter === 'parallel') {
      return { I: sign * 3.85, V: sign * 0.19, valid: false };
    }
    if (cfg.voltmeter === 'series') {
      return { I: sign * 0.00, V: sign * 5.99, valid: false };
    }
    var I = E / (R + Rh + 0.5);
    var V = I * R;
    var valid = (countFaults(cfg) === 0);
    return { I: sign * I, V: sign * V, valid: valid };
  }

  // Crisp NCERT Open-Circuit Schematic SVG Generator
  function renderCircuitSVG(cfg) {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var ink = dark ? '#e2e8f0' : '#0f172a';
    var bad = '#dc2626';
    var good = '#15803d';
    var wire = countFaults(cfg) === 0 ? good : (dark ? '#94a3b8' : '#334155');
    var aCol = cfg.ammeter === 'series' ? (cfg.polarity === 'ok' ? good : bad) : bad;
    var vCol = cfg.voltmeter === 'parallel' ? (cfg.polarity === 'ok' ? good : bad) : bad;
    var rCol = cfg.rheostat === 'var' ? good : bad;
    var kCol = cfg.key === 'open' ? good : bad;
    var polA = cfg.polarity === 'ok' ? '+  (A)  −' : '−  (A)  +';
    var polV = cfg.polarity === 'ok' ? '+  (V)  −' : '−  (V)  +';

    var svg = '<svg viewBox="0 0 380 215" xmlns="http://www.w3.org/2000/svg" role="img">';
    // Main outer loop
    svg += '<polyline points="42,165 42,58 338,58 338,165 42,165" fill="none" stroke="' + wire + '" stroke-width="2.4"/>';
    // Battery bottom-left
    svg += '<rect x="78" y="150" width="46" height="30" fill="' + (dark ? '#0f172a' : '#fff') + '"/>';
    svg += '<line x1="92" y1="147" x2="92" y2="183" stroke="' + ink + '" stroke-width="3.2"/>';
    svg += '<line x1="108" y1="156" x2="108" y2="174" stroke="' + ink + '" stroke-width="3.2"/>';
    svg += '<text x="82" y="145" font-size="11" font-weight="bold" fill="#dc2626">+</text>';
    svg += '<text x="115" y="145" font-size="11" font-weight="bold" fill="' + ink + '">−</text>';
    svg += '<text x="100" y="199" text-anchor="middle" font-size="10" font-family="monospace" fill="' + ink + '">6 V</text>';

    // Plug Key bottom-center
    svg += '<rect x="172" y="152" width="44" height="26" fill="' + (dark ? '#0f172a' : '#fff') + '"/>';
    if (cfg.key === 'open') {
      svg += '<text x="194" y="169" text-anchor="middle" font-size="12" font-weight="bold" fill="' + kCol + '">(   )</text>';
      svg += '<text x="194" y="197" text-anchor="middle" font-size="9" font-family="sans-serif" fill="' + kCol + '">Key Open ✓</text>';
    } else {
      svg += '<line x1="172" y1="165" x2="216" y2="165" stroke="' + bad + '" stroke-width="3" stroke-dasharray="4,3"/>';
      svg += '<text x="194" y="197" text-anchor="middle" font-size="9" font-family="sans-serif" fill="' + bad + '">Key Missing ✕</text>';
    }

    // Rheostat bottom-right
    svg += '<rect x="242" y="148" width="76" height="32" fill="' + (dark ? '#0f172a' : '#fff') + '"/>';
    svg += '<polyline points="246,165 256,156 266,174 276,156 286,174 296,156 306,174 314,165" fill="none" stroke="' + rCol + '" stroke-width="2.2"/>';
    if (cfg.rheostat === 'var') {
      svg += '<line x1="280" y1="138" x2="280" y2="158" stroke="' + rCol + '" stroke-width="2"/>';
      svg += '<polygon points="280,161 275,153 285,153" fill="' + rCol + '"/>';
      svg += '<text x="280" y="197" text-anchor="middle" font-size="9" font-family="sans-serif" fill="' + rCol + '">Rh (A–S ✓)</text>';
    } else {
      svg += '<text x="280" y="197" text-anchor="middle" font-size="9" font-family="sans-serif" fill="' + bad + '">Rh Fixed (A–B ✕)</text>';
    }

    // Top-right Fixed Resistor R
    svg += '<rect x="218" y="45" width="74" height="26" fill="' + (dark ? '#0f172a' : '#fff') + '"/>';
    svg += '<polyline points="222,58 232,49 242,67 252,49 262,67 272,49 282,67 290,58" fill="none" stroke="' + ink + '" stroke-width="2.3"/>';
    svg += '<text x="256" y="40" text-anchor="middle" font-size="10" font-weight="bold" fill="' + ink + '">R = 5 Ω</text>';

    // Top-left slot (shows Ammeter if series, OR Voltmeter if wrongly in series!)
    if (cfg.voltmeter === 'series') {
      svg += '<circle cx="118" cy="58" r="21" fill="' + (dark ? '#1e293b' : '#fff') + '" stroke="' + bad + '" stroke-width="2.5"/>';
      svg += '<text x="118" y="61" text-anchor="middle" font-size="9.5" font-weight="bold" fill="' + bad + '">' + polV + '</text>';
      svg += '<text x="118" y="29" text-anchor="middle" font-size="9" font-weight="bold" fill="' + bad + '">V in SERIES ✕</text>';
    } else {
      svg += '<circle cx="118" cy="58" r="21" fill="' + (dark ? '#1e293b' : '#fff') + '" stroke="' + aCol + '" stroke-width="2.5"/>';
      svg += '<text x="118" y="61" text-anchor="middle" font-size="9.5" font-weight="bold" fill="' + aCol + '">' + polA + '</text>';
      svg += '<text x="118" y="29" text-anchor="middle" font-size="9" font-weight="bold" fill="' + aCol + '">' + (cfg.polarity === 'ok' ? 'A (series ✓)' : 'A (Rev ± ✕)') + '</text>';
    }

    // Parallel branch across R (Voltmeter when parallel, OR Ammeter wrongly in parallel!)
    if (cfg.ammeter === 'parallel') {
      svg += '<polyline points="210,58 210,110 302,110 302,58" fill="none" stroke="' + bad + '" stroke-width="2.2"/>';
      svg += '<circle cx="256" cy="110" r="19" fill="' + (dark ? '#1e293b' : '#fff') + '" stroke="' + bad + '" stroke-width="2.4"/>';
      svg += '<text x="256" y="113" text-anchor="middle" font-size="9.5" font-weight="bold" fill="' + bad + '">' + polA + '</text>';
      svg += '<text x="256" y="138" text-anchor="middle" font-size="8.5" font-weight="bold" fill="' + bad + '">A in PARALLEL ✕</text>';
    } else if (cfg.voltmeter === 'parallel') {
      svg += '<polyline points="210,58 210,110 302,110 302,58" fill="none" stroke="' + vCol + '" stroke-width="2.2"/>';
      svg += '<circle cx="256" cy="110" r="19" fill="' + (dark ? '#1e293b' : '#fff') + '" stroke="' + vCol + '" stroke-width="2.4"/>';
      svg += '<text x="256" y="113" text-anchor="middle" font-size="9.5" font-weight="bold" fill="' + vCol + '">' + polV + '</text>';
      svg += '<text x="256" y="138" text-anchor="middle" font-size="8.5" font-weight="bold" fill="' + vCol + '">' + (cfg.polarity === 'ok' ? 'V (parallel ✓)' : 'V (Rev ± ✕)') + '</text>';
    }

    // Current arrow (only when polarity ok)
    svg += '<polygon points="42,102 37,114 47,114" fill="' + (cfg.polarity === 'ok' ? '#1d4ed8' : bad) + '"/>';
    svg += '<text x="24" y="112" font-size="9" font-weight="bold" fill="' + (cfg.polarity === 'ok' ? '#1d4ed8' : bad) + '">I</text>';

    svg += '</svg>';
    return svg;
  }

  function refresh() {
    var ch = getChallenge();
    var beforeEval = evalConfig(ch.faults);
    var afterEval = evalConfig(state.user);
    var remFaults = countFaults(state.user);
    var lang = (window.LabShell && window.LabShell.getState().lang) || 'en';

    $('challengeTitle').textContent = ch.title;
    $('faultCountBadge').textContent = remFaults === 0 ? 'All Fixed!' : remFaults + (remFaults === 1 ? ' fault left' : ' faults left');

    $('faultySvgWrap').innerHTML = renderCircuitSVG(ch.faults);
    $('correctedSvgWrap').innerHTML = renderCircuitSVG(state.user);

    $('correctedPanel').className = 'diagram-panel ' + (afterEval.valid ? 'is-valid' : 'is-faulty');
    $('afterChip').textContent = afterEval.valid ? 'VALID ✓' : 'STILL FAULTY';
    $('afterChip').className = 'diag-chip ' + (afterEval.valid ? 'is-good' : 'is-bad');

    var pill = $('solverPill');
    pill.textContent = afterEval.valid ? 'VALID — POSITIVE DEFLECTION' : 'FAULTY (ERROR)';
    pill.className = 'status-pill ' + (afterEval.valid ? 'is-valid' : 'is-error');

    $('beforeI').textContent = beforeEval.I.toFixed(2) + ' A';
    $('beforeV').textContent = beforeEval.V.toFixed(2) + ' V';
    $('afterI').textContent = afterEval.I.toFixed(2) + ' A';
    $('afterV').textContent = afterEval.V.toFixed(2) + ' V';

    $('hintText').textContent = lang === 'hi' ? ch.hintHi : ch.hintEn;

    // Update fix buttons
    function setBtn(id, ok, goodTxt, badTxt) {
      var b = $(id);
      b.textContent = ok ? goodTxt : badTxt;
      b.className = 'fix-btn ' + (ok ? 'is-good' : 'is-bad');
    }
    setBtn('fixAmmeter', state.user.ammeter === 'series', 'Series ✓', 'Parallel ✕ (Fix)');
    setBtn('fixVoltmeter', state.user.voltmeter === 'parallel', 'Parallel ✓', 'Series ✕ (Fix)');
    setBtn('fixPolarity', state.user.polarity === 'ok', 'Correct (+→+) ✓', 'Reversed −/+ ✕ (Fix)');
    setBtn('fixRheostat', state.user.rheostat === 'var', 'Fixed + Slider ✓', 'Both Fixed A–B ✕ (Fix)');
    setBtn('fixKey', state.user.key === 'open', 'Open Key K ✓', 'Missing/Closed ✕ (Fix)');

    // Score tracker
    var solvedCount = Object.keys(state.solved).filter(function (k) { return state.solved[k]; }).length;
    $('scorePill').textContent = 'Solved: ' + solvedCount + ' / ' + CHALLENGES.length;
    if (solvedCount >= 1 && window.LabShell) window.LabShell.markPracticed();
    if (solvedCount >= 3 && window.LabShell) window.LabShell.markMastered();
  }

  function applyLanguage() {
    var lang = (window.LabShell && window.LabShell.getState().lang) || 'en';
    var els = document.querySelectorAll('[data-en][data-hi]');
    for (var i = 0; i < els.length; i++) {
      els[i].textContent = lang === 'hi' ? els[i].getAttribute('data-hi') : els[i].getAttribute('data-en');
    }
    var ul = $('precautionsList');
    ul.innerHTML = '';
    (PRECAUTIONS[lang] || PRECAUTIONS.en).forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      ul.appendChild(li);
    });
    if (vivaDrawer && vivaDrawer.setLanguage) vivaDrawer.setLanguage(lang);
    refresh();
  }

  function initObsTable() {
    obsTable = window.ObsTable.create('#obsTableMount', {
      caption: 'Circuit Fault Audit Log',
      exportFilename: 'phy-aa06-fault-audit.csv',
      columns: [
        { key: 'challenge', label: 'Challenge' },
        { key: 'faults', label: 'Faults Found' },
        { key: 'fix', label: 'Fix Applied' },
        { key: 'status', label: 'Solver Status' }
      ],
      onChange: function (rows) {
        $('auditCountBadge').textContent = rows.length + (rows.length === 1 ? ' entry' : ' entries');
      }
    });
  }

  // Events
  $('challengeSelect').addEventListener('change', function (e) { loadChallenge(parseInt(e.target.value, 10)); });
  $('btnRandomChallenge').addEventListener('click', function () {
    var next = Math.floor(Math.random() * CHALLENGES.length);
    if (next === state.idx) next = (next + 1) % CHALLENGES.length;
    loadChallenge(next);
  });

  $('fixAmmeter').addEventListener('click', function () {
    state.user.ammeter = state.user.ammeter === 'series' ? 'parallel' : 'series';
    if (window.LabShell) window.LabShell.playSound('tap');
    refresh();
  });
  $('fixVoltmeter').addEventListener('click', function () {
    state.user.voltmeter = state.user.voltmeter === 'parallel' ? 'series' : 'parallel';
    if (window.LabShell) window.LabShell.playSound('tap');
    refresh();
  });
  $('fixPolarity').addEventListener('click', function () {
    state.user.polarity = state.user.polarity === 'ok' ? 'rev' : 'ok';
    if (window.LabShell) window.LabShell.playSound('tap');
    refresh();
  });
  $('fixRheostat').addEventListener('click', function () {
    state.user.rheostat = state.user.rheostat === 'var' ? 'fixed' : 'var';
    if (window.LabShell) window.LabShell.playSound('tap');
    refresh();
  });
  $('fixKey').addEventListener('click', function () {
    state.user.key = state.user.key === 'open' ? 'missing' : 'open';
    if (window.LabShell) window.LabShell.playSound('tap');
    refresh();
  });

  $('btnVerifyFix').addEventListener('click', function () {
    var ch = getChallenge();
    var ok = countFaults(state.user) === 0;
    if (ok) {
      state.solved[ch.id] = true;
      saveSolved(state.solved);
    }
    obsTable.addRow({
      challenge: 'C' + (state.idx + 1),
      faults: listFaultNames(ch.faults),
      fix: ok ? 'All corrected' : listFaultNames(state.user) + ' left',
      status: ok ? 'VALID' : 'FAULTY'
    });
    if (window.LabShell) {
      window.LabShell.playSound(ok ? 'success' : 'error');
      window.LabShell.toast(ok ? 'Challenge Solved! Circuit VALID.' : 'Still faulty — check remaining red traps.', ok ? 'success' : 'error');
    }
    refresh();
  });

  $('btnResetChallenge').addEventListener('click', function () { loadChallenge(state.idx); });
  $('btnOpenViva').addEventListener('click', function () { if (vivaDrawer) vivaDrawer.open(); });
  $('btnOpenRecord').addEventListener('click', function () {
    var ch = getChallenge();
    var bothSvg =
      '<div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;">' +
      '<div style="flex:1;min-width:240px;"><strong>Before (Faulty)</strong>' + renderCircuitSVG(ch.faults) + '</div>' +
      '<div style="flex:1;min-width:240px;"><strong>After (Corrected)</strong>' + renderCircuitSVG(state.user) + '</div>' +
      '</div>';
    window.RecordExporter.open({
      practicalId: PRACTICAL_ID,
      title: 'Draw and Correct a Faulty Open Circuit Diagram',
      aim: 'To draw the diagram of a given open circuit and mark components not connected in proper order, then draw the corrected circuit diagram.',
      apparatus: ['Pencil, ruler & NCERT circuit symbol template', 'Battery eliminator, open plug key K, rheostat, resistor R, ammeter & voltmeter'],
      formula: 'Ammeter: Series (+→+) | Voltmeter: Parallel (+→+) | Rheostat: 1 fixed + 1 variable',
      circuitSvg: bothSvg,
      observationTableHtml: obsTable.toHTMLTable(),
      resultHtml: '<p>All faulty connections were identified and redrawn using standard NCERT open-circuit symbols.</p>',
      precautions: PRECAUTIONS.en
    });
  });

  function boot() {
    window.LabShell.init({
      practicalId: PRACTICAL_ID,
      code: 'PHY-AA6',
      title: 'Draw and Correct a Faulty Open Circuit Diagram',
      subject: 'Physics',
      onStateChange: applyLanguage
    });
    vivaDrawer = window.VivaDrawer.create({
      title: 'PHY-AA6 Viva Voce — External Examiner',
      questions: VIVA_QUESTIONS
    });
    initObsTable();
    applyLanguage();
    loadChallenge(0);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
