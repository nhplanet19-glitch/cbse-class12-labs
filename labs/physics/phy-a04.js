/* ============================================================================
   PHY-A4 — Galvanometer Resistance by Half-Deflection Method & Figure of Merit
   Exact two-key analytical solver | Dual Brass Plug Boxes (R & S)
   Damped Analog Galvanometer (±30 div) with Pegging Guard & θ/2 Target Marker
   ============================================================================ */
(function () {
  'use strict';

  var PRACTICAL_ID = 'phy-a04';
  var EMF = 2.0;        // Constant DC battery eliminator (V)
  var MAX_DIV = 30;     // Half-scale deflection limit (±30 div)

  var PRESETS = {
    g80: { name: 'Standard G = 80 Ω', G: 80, k: 20e-6 },
    g60: { name: 'Standard G = 60 Ω', G: 60, k: 25e-6 },
    g100: { name: 'Standard G = 100 Ω', G: 100, k: 18e-6 }
  };

  var R_PLUGS = [
    { id: 'r100', ohm: 100 },
    { id: 'r200', ohm: 200 },
    { id: 'r500', ohm: 500 },
    { id: 'r1000', ohm: 1000 },
    { id: 'r2000a', ohm: 2000 },
    { id: 'r2000b', ohm: 2000 },
    { id: 'r5000', ohm: 5000 },
    { id: 'r10000', ohm: 10000 }
  ];

  var S_PLUGS = [
    { id: 's1', ohm: 1 },
    { id: 's2', ohm: 2 },
    { id: 's5', ohm: 5 },
    { id: 's10', ohm: 10 },
    { id: 's20', ohm: 20 },
    { id: 's50', ohm: 50 },
    { id: 's100', ohm: 100 },
    { id: 's200', ohm: 200 }
  ];

  var VIVA_QUESTIONS = [
    {
      tag: 'Condition',
      q: 'What is the essential condition for the half-deflection formula G = RS/(R−S) ≈ S to be valid?',
      qHi: 'Half-deflection formula G = RS/(R−S) ≈ S kab valid hota hai?',
      a: 'The series resistance R must be very large compared to the galvanometer resistance G (R ≫ G) and the shunt S, so that closing K₂ does not appreciably change the total circuit current.',
      aHi: 'Series resistance R, galvanometer resistance G aur shunt S ke mukable bahut bada (R ≫ G) hona chahiye, taaki K₂ band karne par total current almost constant rahe.'
    },
    {
      tag: 'Safety',
      q: 'Why should we initially keep the maximum resistance in high resistance box R before closing key K₁?',
      qHi: 'Key K₁ close karne se pehle high resistance box R mein maximum resistance kyun lagate hain?',
      a: 'A galvanometer is very sensitive and can burn out or bend its pointer if excessive current flows. Starting with high R limits the current safely within full-scale deflection (±30 div).',
      aHi: 'Galvanometer bahut sensitive hota hai; zyada current se coil jal sakti hai ya needle bend ho sakti hai. High R safe current limit karta hai.'
    },
    {
      tag: 'Figure of Merit',
      q: 'Define the figure of merit (k) of a galvanometer and state its SI unit.',
      qHi: 'Galvanometer ka figure of merit (k) kya hota hai aur iski SI unit kya hai?',
      a: 'Figure of merit (k) is the current required to produce a deflection of 1 division on the galvanometer scale: k = I / θ = E / [(R + G)θ]. Its SI unit is Ampere per division (A/div).',
      aHi: 'Scale par 1 division ka deflection paida karne ke liye zaroori current ko figure of merit (k) kehte hain. Iski unit A/div hoti hai.'
    },
    {
      tag: 'Observation',
      q: 'Why is an even number of divisions chosen for the initial deflection θ?',
      qHi: 'Initial deflection θ ke liye even number (jaise 20, 24, 28) kyun chunte hain?',
      a: 'An even value of θ makes θ/2 an exact whole-division mark on the scale, reducing parallax and fractional estimation error while adjusting shunt S.',
      aHi: 'Even number lene se θ/2 ek exact division mark par aata hai, jisse reading error kam hota hai.'
    },
    {
      tag: 'Theory',
      q: 'Why cannot we use an ordinary ohmmeter or metre bridge directly to measure a galvanometer’s resistance G?',
      qHi: 'Galvanometer ka resistance G naapne ke liye normal metre bridge kyun nahi use karte?',
      a: 'A metre bridge passes relatively large current through the unknown arm, which would peg and damage the delicate moving coil of the galvanometer.',
      aHi: 'Metre bridge ka current moving-coil galvanometer ke liye zyada hota hai aur uski coil ya pointer ko damage kar sakta hai.'
    },
    {
      tag: 'Sensitivity',
      q: 'How is current sensitivity related to the figure of merit k?',
      qHi: 'Current sensitivity aur figure of merit (k) mein kya relation hota hai?',
      a: 'Current sensitivity is the reciprocal of the figure of merit: I_s = θ / I = 1 / k (div/A). A smaller k means a more sensitive galvanometer.',
      aHi: 'Current sensitivity, figure of merit ka reciprocal hoti hai (I_s = 1/k). Jitna kam k hoga, galvanometer utna hi sensitive hoga.'
    }
  ];

  var PRECAUTIONS = {
    en: [
      'Introduce a large resistance in R (e.g. ≥ 3000 Ω) before closing main key K₁ to protect the galvanometer.',
      'Ensure all plug keys in both R and S boxes are clean and tightly fitted.',
      'Choose an even initial deflection θ (with K₂ open) so θ/2 can be read accurately on the scale.',
      'Use a constant EMF source (E = 2.0 V) and keep K₁ open when not taking readings.',
      'Keep key K₂ open while recording θ, and close K₂ only to adjust S for θ/2.'
    ],
    hi: [
      'Key K₁ band karne se pehle R box mein bada resistance (≥ 3000 Ω) zaroor lagayein.',
      'R aur S dono boxes ke sabhi plug keys saaf aur tight rakhein.',
      'Initial deflection θ (K₂ open) even number par rakhein taaki θ/2 exact padha ja sake.',
      'Constant EMF source (E = 2.0 V) use karein aur reading ke baad K₁ open kar dein.',
      'θ note karte waqt K₂ open rakhein, phir θ/2 ke liye K₂ close karke S adjust karein.'
    ]
  };

  var state = {
    presetKey: 'g80',
    G_true: 80,
    k_true: 20e-6,
    noiseEnabled: false,
    activeNoise: 1.0,
    k1Closed: true,
    k2Closed: false,
    rOut: { r2000a: true, r2000b: true }, // default R = 4000 Ω (~24.5 div)
    sOut: { s50: true, s20: true, s10: true }, // default S = 80 Ω
    lockedTheta: null,
    lockedR: null,
    // Galvanometer spring animation
    galvTheta: 0,
    galvVel: 0,
    galvTarget: 0,
    galvRawDiv: 0,
    galvIgUa: 0,
    isPegged: false,
    lastRafTime: 0,
    hasClosedK2: false,
    hasOpenedViva: false,
    hasOpenedRecord: false
  };

  var el = {};
  var circuitCanvas, circuitCtx, galvCanvas, galvCtx;
  var obsTable = null, plot = null, vivaDrawer = null;

  function loadPreset(key) {
    state.presetKey = key;
    if (key === 'random') {
      state.G_true = 55 + Math.floor(Math.random() * 65); // 55–119 Ω
      state.k_true = (16 + Math.floor(Math.random() * 12)) * 1e-6; // 16–27 μA/div
    } else {
      var p = PRESETS[key] || PRESETS.g80;
      state.G_true = p.G;
      state.k_true = p.k;
    }
    state.lockedTheta = null;
    state.lockedR = null;
    rerollNoise();
  }

  function rerollNoise() {
    state.activeNoise = state.noiseEnabled ? (1 + (Math.random() * 2 - 1) * 0.015) : 1.0;
  }

  function sumPlugs(defs, map) {
    var total = 0;
    for (var i = 0; i < defs.length; i++) if (map[defs[i].id]) total += defs[i].ohm;
    return total;
  }

  function getR() { return sumPlugs(R_PLUGS, state.rOut); }
  function getS() { return sumPlugs(S_PLUGS, state.sOut); }

  function setBoxExact(defs, mapTarget, targetOhm) {
    var sorted = defs.slice().sort(function (a, b) { return b.ohm - a.ohm; });
    var rem = Math.max(0, Math.round(targetOhm));
    var next = {};
    for (var i = 0; i < sorted.length; i++) {
      if (rem >= sorted[i].ohm) {
        next[sorted[i].id] = true;
        rem -= sorted[i].ohm;
      }
    }
    Object.keys(mapTarget).forEach(function (k) { delete mapTarget[k]; });
    Object.keys(next).forEach(function (k) { mapTarget[k] = true; });
  }

  // Exact two-key analytical solver
  function solveCircuit() {
    var R = getR();
    var S = getS();
    var G = state.G_true * state.activeNoise;
    var k = state.k_true;

    if (!state.k1Closed) {
      return { Ig: 0, Itot: 0, rawDiv: 0, displayDiv: 0, pegged: false };
    }

    var Itot, Ig;
    if (!state.k2Closed) {
      // K1 closed, K2 open: Ig = E / (R + G)
      Itot = EMF / Math.max(1e-3, R + G);
      Ig = Itot;
    } else {
      // K1 closed, K2 closed: Itot = E / [R + GS/(G+S)], Ig' = Itot * S/(G+S)
      var rPar = (G + S) < 1e-6 ? 0 : (G * S) / (G + S);
      Itot = EMF / Math.max(1e-3, R + rPar);
      Ig = (G + S) < 1e-6 ? 0 : Itot * (S / (G + S));
    }

    var rawDiv = Ig / k;
    var pegged = rawDiv > MAX_DIV;
    var displayDiv = pegged ? (MAX_DIV + 1.5) : rawDiv;
    return { Ig: Ig, Itot: Itot, rawDiv: rawDiv, displayDiv: displayDiv, pegged: pegged };
  }

  function cacheDom() {
    el.galvPreset = document.getElementById('galvPreset');
    el.btnNoise = document.getElementById('btnNoise');
    el.btnKey1 = document.getElementById('btnKey1');
    el.key1Label = document.getElementById('key1Label');
    el.btnKey2 = document.getElementById('btnKey2');
    el.key2Label = document.getElementById('key2Label');
    el.circuitModeBadge = document.getElementById('circuitModeBadge');
    el.galvStatusBadge = document.getElementById('galvStatusBadge');
    el.galvDeflection = document.getElementById('galvDeflection');
    el.targetHalf = document.getElementById('targetHalf');
    el.galvCurrent = document.getElementById('galvCurrent');
    el.peggedBanner = document.getElementById('peggedBanner');
    el.guideList = document.getElementById('guideList');
    el.guideProgressBadge = document.getElementById('guideProgressBadge');
    el.rPlugGrid = document.getElementById('rPlugGrid');
    el.sPlugGrid = document.getElementById('sPlugGrid');
    el.rBoxTotal = document.getElementById('rBoxTotal');
    el.sBoxTotal = document.getElementById('sBoxTotal');
    el.btnRReset = document.getElementById('btnRReset');
    el.btnRSuggest = document.getElementById('btnRSuggest');
    el.btnSReset = document.getElementById('btnSReset');
    el.btnSaveTheta = document.getElementById('btnSaveTheta');
    el.statTheta = document.getElementById('statTheta');
    el.statThetaPrime = document.getElementById('statThetaPrime');
    el.statCalcG = document.getElementById('statCalcG');
    el.statCalcK = document.getElementById('statCalcK');
    el.btnLogReading = document.getElementById('btnLogReading');
    el.btnOpenViva = document.getElementById('btnOpenViva');
    el.btnOpenRecord = document.getElementById('btnOpenRecord');
    el.obsTableMount = document.getElementById('obsTableMount');
    el.readingCountBadge = document.getElementById('readingCountBadge');
    el.plotMount = document.getElementById('plotMount');
    el.theorySummary = document.getElementById('theorySummary');
    el.circuitMiniWrap = document.getElementById('circuitMiniWrap');
    el.precautionsList = document.getElementById('precautionsList');

    circuitCanvas = document.getElementById('circuitCanvas');
    circuitCtx = circuitCanvas.getContext('2d');
    galvCanvas = document.getElementById('galvCanvas');
    galvCtx = galvCanvas.getContext('2d');
  }

  function initSharedModules() {
    window.LabShell.init({
      practicalId: PRACTICAL_ID,
      code: 'PHY-A4',
      title: 'Galvanometer Resistance (Half-Deflection) & Figure of Merit',
      subject: 'Physics',
      backHref: '../../index.html',
      defaultMode: 'guided',
      defaultLang: 'en',
      onViva: openViva,
      onRecord: openRecord,
      onStateChange: function (s) {
        applyLanguage(s.lang);
        if (vivaDrawer && typeof vivaDrawer.setLang === 'function') vivaDrawer.setLang(s.lang);
        updateGuidedChecklist();
        updateAllReadouts();
        renderPlot();
      }
    });

    vivaDrawer = window.VivaDrawer.create({
      title: 'PHY-A4 Viva Voce Examiner',
      subtitle: '6 CBSE External Examiner Q&As — Half-Deflection Method',
      practicalId: PRACTICAL_ID,
      questions: VIVA_QUESTIONS,
      onOpen: function () { state.hasOpenedViva = true; checkMastery(); },
      onViewed: checkMastery
    });

    obsTable = window.ObsTable.create(el.obsTableMount, {
      caption: 'Half-Deflection Method Observations',
      exportFilename: 'phy-a04-half-deflection-observations.csv',
      allowDelete: true,
      allowClear: true,
      emptyMessage: 'Lock θ (K₂ open), close K₂ to reach θ/2, then log reading.',
      columns: [
        { key: 'R', label: 'R', unit: 'Ω', editable: true, type: 'number' },
        { key: 'theta', label: 'θ', unit: 'div', editable: true, type: 'number' },
        { key: 'S', label: 'S', unit: 'Ω', editable: true, type: 'number' },
        {
          key: 'halfTheta',
          label: 'θ/2',
          unit: 'div',
          format: function (v, row) {
            var tv = Number(row.theta);
            return isFinite(tv) ? (tv / 2).toFixed(1) : '—';
          }
        },
        {
          key: 'G',
          label: 'G',
          unit: 'Ω',
          format: function (v, row) {
            var gv = Number(row.G);
            return isFinite(gv) ? gv.toFixed(1) : '—';
          }
        },
        {
          key: 'kUa',
          label: 'k',
          unit: 'μA/div',
          format: function (v, row) {
            var kv = Number(row.kUa);
            return isFinite(kv) ? kv.toFixed(2) : '—';
          }
        }
      ],
      summaryFn: function (rows) {
        if (!rows.length) return [];
        var validG = rows.filter(function (r) { return isFinite(Number(r.G)) && Number(r.G) > 0; });
        var validK = rows.filter(function (r) { return isFinite(Number(r.kUa)) && Number(r.kUa) > 0; });
        if (!validG.length) return [];
        var meanG = validG.reduce(function (a, r) { return a + Number(r.G); }, 0) / validG.length;
        var meanK = validK.reduce(function (a, r) { return a + Number(r.kUa); }, 0) / validK.length;
        var out = [
          { label: 'Mean G', value: meanG.toFixed(1), unit: 'Ω', highlight: true },
          { label: 'Mean k', value: meanK.toFixed(2), unit: 'μA/div', highlight: true }
        ];
        if (window.LabShell.getState().mode === 'guided' || rows.length >= 3) {
          var errG = Math.abs(meanG - state.G_true) / state.G_true * 100;
          out.push({ label: '% Err G', value: errG.toFixed(1), unit: '%' });
        }
        return out;
      },
      onChange: function (rows) {
        rows.forEach(function (row) {
          var rv = Number(row.R), sv = Number(row.S), tv = Number(row.theta);
          if (isFinite(rv) && isFinite(sv) && rv > sv) {
            var gv = (rv * sv) / (rv - sv);
            row.G = Number(gv.toFixed(2));
            if (isFinite(tv) && tv > 0) {
              row.kUa = Number(((EMF / ((rv + gv) * tv)) * 1e6).toFixed(2));
            }
          }
        });
        el.readingCountBadge.textContent = rows.length + (rows.length === 1 ? ' reading' : ' readings');
        updateGuidedChecklist();
        renderPlot();
        checkMastery();
      }
    });

    plot = window.PlotEngine.create(el.plotMount, {
      title: 'Linear Plot: 1/θ vs High Resistance R',
      xLabel: 'High Resistance R',
      yLabel: '1 / θ',
      xUnit: 'Ω',
      yUnit: 'div⁻¹',
      showGrid: true,
      showLegend: true,
      series: [],
      refLines: []
    });
  }

  function checkMastery() {
    var rows = obsTable ? obsTable.getRows() : [];
    if (rows.length >= 1) window.LabShell.markPracticed(PRACTICAL_ID);
    if (rows.length >= 3 && (state.hasOpenedViva || state.hasOpenedRecord || state.hasClosedK2)) {
      window.LabShell.markMastered(PRACTICAL_ID);
    }
  }

  function buildPlugGrid(container, defs, map, soundOn) {
    container.innerHTML = '';
    defs.forEach(function (p) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'plug-key';
      btn.dataset.plugId = p.id;
      btn.setAttribute('aria-pressed', map[p.id] ? 'true' : 'false');
      btn.setAttribute('aria-label', p.ohm + ' ohm plug key');
      btn.innerHTML =
        '<span class="plug-hole" aria-hidden="true"></span>' +
        '<span class="plug-ohm">' + p.ohm + ' Ω</span>' +
        '<span class="plug-state">' + (map[p.id] ? 'OUT' : 'IN') + '</span>';
      btn.addEventListener('click', function () {
        map[p.id] = !map[p.id];
        window.LabShell.playSound(map[p.id] ? 'unplug' : 'plug');
        void soundOn;
        syncPlugGrid(container, map);
        updatePhysics();
        updateAllReadouts();
        updateGuidedChecklist();
      });
      container.appendChild(btn);
    });
  }

  function syncPlugGrid(container, map) {
    container.querySelectorAll('.plug-key').forEach(function (b) {
      var out = !!map[b.dataset.plugId];
      b.setAttribute('aria-pressed', out ? 'true' : 'false');
      b.querySelector('.plug-state').textContent = out ? 'OUT' : 'IN';
    });
  }

  function updatePhysics() {
    var sol = solveCircuit();
    state.galvTarget = sol.displayDiv;
    state.galvRawDiv = sol.rawDiv;
    state.galvIgUa = sol.Ig * 1e6;
    state.isPegged = sol.pegged;
    el.peggedBanner.classList.toggle('hidden', !sol.pegged);

    if (!state.k1Closed) {
      el.galvStatusBadge.textContent = 'K₁ OPEN';
      el.galvStatusBadge.className = 'status-badge is-warn';
    } else if (sol.pegged) {
      el.galvStatusBadge.textContent = 'PEGGED!';
      el.galvStatusBadge.className = 'status-badge is-danger';
    } else if (state.k2Closed && state.lockedTheta !== null && Math.abs(sol.rawDiv - state.lockedTheta / 2) <= 0.45) {
      el.galvStatusBadge.textContent = 'HALF θ/2 ✓';
      el.galvStatusBadge.className = 'status-badge is-ok';
    } else if (state.k2Closed) {
      el.galvStatusBadge.textContent = 'SHUNT ON';
      el.galvStatusBadge.className = 'status-badge';
    } else {
      el.galvStatusBadge.textContent = 'K₂ OPEN';
      el.galvStatusBadge.className = 'status-badge is-ok';
    }
  }

  function updateAllReadouts() {
    var R = getR(), S = getS();
    el.rBoxTotal.textContent = 'R = ' + R + ' Ω';
    el.sBoxTotal.textContent = 'S = ' + S + ' Ω';
    el.key1Label.textContent = state.k1Closed ? 'Key K₁ (Main): Closed' : 'Key K₁ (Main): Open';
    el.btnKey1.setAttribute('aria-pressed', state.k1Closed ? 'true' : 'false');
    el.key2Label.textContent = state.k2Closed ? 'Key K₂ (Shunt): Closed' : 'Key K₂ (Shunt): Open';
    el.btnKey2.setAttribute('aria-pressed', state.k2Closed ? 'true' : 'false');
    el.circuitModeBadge.textContent = 'K₁ ' + (state.k1Closed ? 'ON' : 'OFF') + ' · K₂ ' + (state.k2Closed ? 'ON' : 'OFF');

    el.statTheta.textContent = state.lockedTheta !== null ? state.lockedTheta.toFixed(1) : '—';
    el.targetHalf.textContent = state.lockedTheta !== null ? (state.lockedTheta / 2).toFixed(1) + ' div' : '—';
    el.statThetaPrime.textContent = state.galvRawDiv.toFixed(1);

    if (R > S && S > 0 && state.lockedTheta !== null && state.lockedTheta > 0) {
      var gCalc = (R * S) / (R - S);
      var kCalc = (EMF / ((R + gCalc) * state.lockedTheta)) * 1e6;
      el.statCalcG.textContent = gCalc.toFixed(1) + ' Ω';
      el.statCalcK.textContent = kCalc.toFixed(2);
    } else {
      el.statCalcG.textContent = '—';
      el.statCalcK.textContent = '—';
    }
  }

  function sizeCanvasDPR(canvas, ctx, w, h) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var tw = Math.round(w * dpr), th = Math.round(h * dpr);
    if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

  function renderCircuitCanvas() {
    var W = 960, H = 540;
    sizeCanvasDPR(circuitCanvas, circuitCtx, W, H);
    var ctx = circuitCtx;
    var isDark = window.LabShell.getState().theme === 'dark';

    ctx.fillStyle = isDark ? '#141b26' : '#f4f1ea';
    ctx.fillRect(0, 0, W, H);

    var mainActive = state.k1Closed;
    var shuntActive = state.k1Closed && state.k2Closed;

    // Main outer loop: Battery E -> K1 -> R -> G -> back to Battery
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = mainActive ? '#dc2626' : (isDark ? '#475569' : '#94a3b8');
    ctx.beginPath();
    ctx.moveTo(180, 120);
    ctx.lineTo(780, 120);
    ctx.lineTo(780, 390);
    ctx.stroke();

    ctx.strokeStyle = mainActive ? '#2563eb' : (isDark ? '#475569' : '#94a3b8');
    ctx.beginPath();
    ctx.moveTo(780, 390);
    ctx.lineTo(180, 390);
    ctx.lineTo(180, 120);
    ctx.stroke();

    // Shunt parallel branch: left/right of G down to S & K2
    ctx.strokeStyle = shuntActive ? '#059669' : (isDark ? '#334155' : '#cbd5e1');
    ctx.lineWidth = 3.5;
    ctx.setLineDash(shuntActive ? [] : [8, 6]);
    ctx.beginPath();
    ctx.moveTo(480, 120);
    ctx.lineTo(480, 265);
    ctx.lineTo(780, 265);
    ctx.stroke();
    ctx.setLineDash([]);

    // Junction nodes
    [[480, 120], [780, 265]].forEach(function (pt) {
      ctx.fillStyle = '#eab308'; ctx.strokeStyle = '#713f12'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(pt[0], pt[1], 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    // Battery E (left vertical edge)
    ctx.fillStyle = isDark ? '#1e2838' : '#ffffff';
    ctx.strokeStyle = isDark ? '#394861' : '#cbd5e1'; ctx.lineWidth = 2;
    roundRect(ctx, 120, 200, 120, 110, 10); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = isDark ? '#e2e8f0' : '#0f172a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(154, 245); ctx.lineTo(206, 245); ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(164, 265); ctx.lineTo(196, 265); ctx.stroke();
    ctx.fillStyle = isDark ? '#e2e8f0' : '#0f172a';
    ctx.font = 'bold 14px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Battery E', 180, 226);
    ctx.font = 'bold 13px JetBrains Mono, monospace';
    ctx.fillText('2.0 V DC', 180, 294);

    // High Resistance Box R (top left)
    ctx.fillStyle = '#292524'; ctx.strokeStyle = '#c9a23f'; ctx.lineWidth = 3;
    roundRect(ctx, 270, 82, 165, 76, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde68a'; ctx.font = 'bold 12px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('HIGH RES. BOX (R)', 352, 112);
    ctx.font = 'bold 17px JetBrains Mono, monospace';
    ctx.fillText(getR() + ' Ω', 352, 138);

    // Galvanometer G (top right)
    ctx.fillStyle = isDark ? '#1e2838' : '#ffffff';
    ctx.strokeStyle = state.isPegged ? '#dc2626' : (isDark ? '#60a5fa' : '#1d4ed8');
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(630, 120, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isDark ? '#e2e8f0' : '#17202e';
    ctx.font = 'bold 26px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('G', 630, 112);
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText(state.galvTheta.toFixed(1) + ' div', 630, 144);
    ctx.textBaseline = 'alphabetic';

    // Key K1 (bottom loop)
    ctx.fillStyle = isDark ? '#1e2838' : '#ffffff';
    ctx.strokeStyle = state.k1Closed ? '#15803d' : '#b45309'; ctx.lineWidth = 2.5;
    roundRect(ctx, 415, 358, 130, 64, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = state.k1Closed ? '#15803d' : '#b45309';
    ctx.font = 'bold 14px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(state.k1Closed ? 'Key K₁ (CLOSED)' : 'Key K₁ (OPEN)', 480, 395);

    // Shunt Box S (middle parallel branch)
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 3;
    roundRect(ctx, 515, 228, 132, 72, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#93c5fd'; ctx.font = 'bold 11px Inter, sans-serif';
    ctx.fillText('SHUNT BOX (S)', 581, 256);
    ctx.fillStyle = '#dbeafe'; ctx.font = 'bold 16px JetBrains Mono, monospace';
    ctx.fillText(getS() + ' Ω', 581, 282);

    // Key K2 (shunt branch)
    ctx.fillStyle = isDark ? '#1e2838' : '#ffffff';
    ctx.strokeStyle = state.k2Closed ? '#059669' : '#64748b'; ctx.lineWidth = 2.5;
    roundRect(ctx, 668, 236, 94, 56, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = state.k2Closed ? '#059669' : (isDark ? '#cbd5e1' : '#475569');
    ctx.font = 'bold 12px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(state.k2Closed ? 'K₂ (IN)' : 'K₂ (OUT)', 715, 268);

    // Current telemetry tag
    ctx.fillStyle = isDark ? '#0f172a' : '#17202e';
    roundRect(ctx, 290, 462, 380, 38, 8); ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px JetBrains Mono, monospace';
    ctx.fillText('I_g = ' + state.galvIgUa.toFixed(1) + ' μA   |   θ = ' + state.galvRawDiv.toFixed(1) + ' div', 480, 486);
  }

  function renderGalvanometer() {
    var W = 420, H = 200;
    sizeCanvasDPR(galvCanvas, galvCtx, W, H);
    var ctx = galvCtx;
    var isDark = window.LabShell.getState().theme === 'dark';

    ctx.fillStyle = isDark ? '#141b26' : '#fdfbf5';
    roundRect(ctx, 2, 2, W - 4, H - 4, 10); ctx.fill();
    ctx.strokeStyle = state.isPegged ? '#dc2626' : (isDark ? '#394861' : '#cbd5e1');
    ctx.lineWidth = 2.5; ctx.stroke();

    var cx = W / 2, cy = 176, rad = 136, maxAng = Math.PI * 0.36;

    // Guided mode θ/2 target band
    if (window.LabShell.getState().mode === 'guided' && state.lockedTheta !== null && state.lockedTheta > 0) {
      var halfAng = -Math.PI / 2 + ((state.lockedTheta / 2) / MAX_DIV) * maxAng;
      ctx.strokeStyle = 'rgba(22, 163, 74, 0.35)';
      ctx.lineWidth = 16;
      ctx.beginPath(); ctx.arc(cx, cy, rad - 8, halfAng - 0.04, halfAng + 0.04); ctx.stroke();
    }

    ctx.strokeStyle = isDark ? '#64748b' : '#475569'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, rad, -Math.PI / 2 - maxAng, -Math.PI / 2 + maxAng); ctx.stroke();

    ctx.font = 'bold 11px JetBrains Mono, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (var d = -30; d <= 30; d += 2) {
      var ang = -Math.PI / 2 + (d / MAX_DIV) * maxAng;
      var isMaj = d % 10 === 0;
      ctx.strokeStyle = d === 0 ? '#15803d' : (isDark ? '#cbd5e1' : '#1e293b');
      ctx.lineWidth = isMaj ? 2.2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
      ctx.lineTo(cx + Math.cos(ang) * (rad - (isMaj ? 18 : 9)), cy + Math.sin(ang) * (rad - (isMaj ? 18 : 9)));
      ctx.stroke();
      if (isMaj) {
        ctx.fillStyle = d === 0 ? '#15803d' : (isDark ? '#e2e8f0' : '#334155');
        ctx.fillText(d === 0 ? '0' : String(Math.abs(d)), cx + Math.cos(ang) * (rad - 32), cy + Math.sin(ang) * (rad - 32));
      }
    }

    var clamped = Math.max(-MAX_DIV - 1.5, Math.min(MAX_DIV + 1.5, state.galvTheta));
    var nAng = -Math.PI / 2 + (clamped / MAX_DIV) * maxAng;
    var atHalf = state.k2Closed && state.lockedTheta !== null && Math.abs(state.galvRawDiv - state.lockedTheta / 2) <= 0.45;
    ctx.strokeStyle = state.isPegged ? '#b91c1c' : (atHalf ? '#16a34a' : '#dc2626');
    ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(nAng) * (rad - 8), cy + Math.sin(nAng) * (rad - 8)); ctx.stroke();

    ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e6c675'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  }

  function stepAnimationLoop(ts) {
    if (!state.lastRafTime) state.lastRafTime = ts;
    var dt = Math.min(0.05, (ts - state.lastRafTime) / 1000);
    state.lastRafTime = ts;

    var omega0 = 14.0, zeta = 0.65;
    var acc = omega0 * omega0 * (state.galvTarget - state.galvTheta) - 2 * zeta * omega0 * state.galvVel;
    state.galvVel += acc * dt;
    state.galvTheta += state.galvVel * dt;
    if (Math.abs(state.galvTarget - state.galvTheta) < 0.01 && Math.abs(state.galvVel) < 0.01) {
      state.galvTheta = state.galvTarget; state.galvVel = 0;
    }

    el.galvDeflection.textContent = state.galvRawDiv.toFixed(1) + ' div';
    el.galvCurrent.textContent = state.galvIgUa.toFixed(1) + ' μA';

    renderGalvanometer();
    renderCircuitCanvas();
    window.requestAnimationFrame(stepAnimationLoop);
  }

  function renderPlot() {
    if (!plot) return;
    var rows = obsTable ? obsTable.getRows() : [];
    var pts = rows.map(function (r) {
      return { x: Number(r.R), y: 1 / Number(r.theta) };
    }).filter(function (p) { return isFinite(p.x) && isFinite(p.y); })
      .sort(function (a, b) { return a.x - b.x; });

    var theoLine = [];
    for (var rv = 2000; rv <= 10000; rv += 1000) {
      var ig = EMF / (rv + state.G_true);
      var th = ig / state.k_true;
      theoLine.push({ x: rv, y: 1 / th });
    }

    plot.setConfig({
      title: '1/θ vs High Resistance R (Slope = k/E)',
      xLabel: 'High Resistance R',
      yLabel: '1 / θ',
      xUnit: 'Ω',
      yUnit: 'div⁻¹',
      xRange: [1500, 10500]
    });
    plot.setData([
      { name: 'Theory Line', color: '#b45309', type: 'dashed', data: theoLine, lineWidth: 2 },
      { name: 'Logged Points', color: window.LabShell.getState().theme === 'dark' ? '#60a5fa' : '#1d4ed8', type: 'line-scatter', data: pts, pointRadius: 6, lineWidth: 2 }
    ], []);
  }

  function updateGuidedChecklist() {
    var lang = window.LabShell.getState().lang;
    var rows = obsTable ? obsTable.getRows() : [];
    var atHalf = state.k2Closed && state.lockedTheta !== null && Math.abs(state.galvRawDiv - state.lockedTheta / 2) <= 0.45;
    var steps = [
      { done: getR() >= 2000 && !state.isPegged, en: 'Set safe High Resistance R (≥ 2000 Ω) with K₁ closed & K₂ open.', hi: 'K₁ band aur K₂ open rakh kar safe R (≥ 2000 Ω) set karein.' },
      { done: state.lockedTheta !== null, en: 'Tap "Lock θ (K₂ Open)" to record initial even deflection θ.', hi: 'Initial deflection θ save karne ke liye "Lock θ (K₂ Open)" dabayein.' },
      { done: state.hasClosedK2, en: 'Close Shunt Key K₂ to connect S in parallel with G.', hi: 'S ko G ke parallel jodne ke liye Shunt Key K₂ close karein.' },
      { done: atHalf || rows.length >= 1, en: 'Adjust Shunt Box S until needle drops to exact θ/2.', hi: 'Shunt S adjust karein jab tak needle θ/2 par na aa jaaye.' },
      { done: rows.length >= 3, en: 'Log ≥ 3 readings for different R values to compute mean G & k.', hi: 'Mean G aur k ke liye alag-alag R par ≥ 3 readings log karein.' }
    ];
    var doneCount = 0, activeSet = false;
    el.guideList.innerHTML = '';
    steps.forEach(function (st, idx) {
      if (st.done) doneCount++;
      var li = document.createElement('li');
      li.className = 'guide-step' + (st.done ? ' is-done' : (!activeSet ? (activeSet = true, ' is-active') : ''));
      li.innerHTML = '<span class="step-check">' + (st.done ? '✓' : (idx + 1)) + '</span><span>' + (lang === 'hi' ? st.hi : st.en) + '</span>';
      el.guideList.appendChild(li);
    });
    el.guideProgressBadge.textContent = doneCount + ' / ' + steps.length + ' done';
  }

  function applyLanguage(lang) {
    document.querySelectorAll('[data-en][data-hi]').forEach(function (n) {
      n.textContent = lang === 'hi' ? n.getAttribute('data-hi') : n.getAttribute('data-en');
    });
    el.theorySummary.textContent = lang === 'hi'
      ? 'K₂ open rakh kar high resistance R se deflection θ note karein. Phir K₂ close karke shunt S is tarah adjust karein ki deflection aadha (θ/2) ho jaaye: G = RS/(R−S) aur k = E/[(R+G)θ].'
      : 'With key K₂ open, adjust high resistance R to obtain a convenient even deflection θ. Then close K₂ and adjust shunt S until deflection drops to θ/2. Compute G = RS/(R−S) and figure of merit k = E/[(R+G)θ].';
    el.precautionsList.innerHTML = (PRECAUTIONS[lang] || PRECAUTIONS.en).map(function (t) { return '<li>' + t + '</li>'; }).join('');
  }

  function getCircuitSvgMarkup() {
    return (
      '<svg viewBox="0 0 460 175" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Half-Deflection Galvanometer Circuit Schematic">' +
      '  <rect x="2" y="2" width="456" height="171" rx="8" fill="#faf8f3" stroke="#d9d4c7" stroke-width="1.5"/>' +
      '  <polyline points="60,40 390,40 390,145 60,145 60,40" fill="none" stroke="#1e293b" stroke-width="2"/>' +
      '  <rect x="115" y="26" width="66" height="28" rx="4" fill="#292524" stroke="#b45309" stroke-width="1.5"/>' +
      '  <text x="148" y="44" text-anchor="middle" fill="#fde68a" font-family="monospace" font-size="11" font-weight="bold">R</text>' +
      '  <circle cx="305" cy="40" r="18" fill="#fff" stroke="#1d4ed8" stroke-width="2"/>' +
      '  <text x="305" y="44" text-anchor="middle" fill="#1d4ed8" font-family="Georgia,serif" font-size="13" font-weight="bold">G</text>' +
      '  <polyline points="235,40 235,96 390,96" fill="none" stroke="#059669" stroke-width="2"/>' +
      '  <rect x="260" y="83" width="52" height="26" rx="4" fill="#1e293b" stroke="#60a5fa" stroke-width="1.5"/>' +
      '  <text x="286" y="100" text-anchor="middle" fill="#dbeafe" font-family="monospace" font-size="11" font-weight="bold">S</text>' +
      '  <rect x="330" y="84" width="38" height="24" rx="3" fill="#fff" stroke="#059669" stroke-width="1.5"/>' +
      '  <text x="349" y="100" text-anchor="middle" fill="#059669" font-size="10" font-weight="bold">K₂</text>' +
      '  <rect x="205" y="133" width="44" height="24" rx="3" fill="#fff" stroke="#15803d" stroke-width="1.5"/>' +
      '  <text x="227" y="149" text-anchor="middle" fill="#15803d" font-size="10" font-weight="bold">K₁</text>' +
      '  <rect x="36" y="75" width="48" height="36" rx="4" fill="#fff" stroke="#475569" stroke-width="1.5"/>' +
      '  <text x="60" y="97" text-anchor="middle" fill="#1e293b" font-family="monospace" font-size="10" font-weight="bold">E 2V</text>' +
      '</svg>'
    );
  }

  function openViva() { state.hasOpenedViva = true; vivaDrawer.open(); checkMastery(); }

  function openRecord() {
    state.hasOpenedRecord = true;
    var rows = obsTable ? obsTable.getRows() : [];
    var meanG = rows.length ? rows.reduce(function (a, r) { return a + Number(r.G); }, 0) / rows.length : null;
    var meanK = rows.length ? rows.reduce(function (a, r) { return a + Number(r.kUa); }, 0) / rows.length : null;

    window.RecordExporter.open({
      practicalId: PRACTICAL_ID,
      title: 'PHY-A4: Galvanometer Resistance by Half-Deflection Method & Figure of Merit',
      aim: 'To determine resistance of a galvanometer by half-deflection method and to find its figure of merit.',
      apparatus: [
        'Weston type moving-coil galvanometer (G)',
        'Constant DC battery eliminator (E = 2.0 V)',
        'High Resistance Box R (100–10,000 Ω) & Low Shunt Box S (1–200 Ω)',
        'Two one-way plug keys K₁, K₂ and connecting wires'
      ],
      theoryHtml: '<p>When high resistance R ≫ G is connected in series with key K₁ closed and K₂ open, current <code>I_g = E/(R+G) = kθ</code>. Closing K₂ connects shunt S in parallel; adjusting S until deflection falls to <code>θ/2</code> gives <code>G = RS/(R−S)</code> and figure of merit <code>k = E/[(R+G)θ]</code>.</p>',
      formula: 'G = (R × S) / (R − S)  ≈ S   |   k = E / [(R + G) × θ]  (A/div)',
      circuitSvg: getCircuitSvgMarkup(),
      observationTableHtml: obsTable ? obsTable.toHTMLTable() : '',
      graphDataUrl: plot ? plot.toDataURL('image/png') : '',
      graphCaption: 'Figure: 1/θ vs High Resistance R (Linear Plot)',
      calculationHtml: meanG !== null
        ? '<p>Mean Galvanometer Resistance: <strong>G = ' + meanG.toFixed(1) + ' Ω</strong></p><p>Mean Figure of Merit: <strong>k = ' + meanK.toFixed(2) + ' μA/div</strong></p>'
        : '<p>Log at least 3 half-deflection readings to populate calculations.</p>',
      resultHtml: meanG !== null
        ? '<p>The resistance of the given galvanometer is <strong>' + meanG.toFixed(1) + ' Ω</strong> and its figure of merit is <strong>' + meanK.toFixed(2) + ' μA/div</strong>.</p>'
        : '<p>Pending experimental observations.</p>',
      precautions: PRECAUTIONS.en,
      sourcesOfError: ['Plug keys may have loose contact resistance.', 'Battery EMF may drift slightly under load.', 'Scale parallax when reading θ and θ/2.'],
      filename: 'PHY-A4-Half-Deflection-Record.html'
    });
    checkMastery();
  }

  function bindEvents() {
    el.galvPreset.addEventListener('change', function () {
      loadPreset(el.galvPreset.value);
      if (obsTable && obsTable.getRows().length) obsTable.clear();
      window.LabShell.toast('Loaded new galvanometer preset', 'info');
      updatePhysics();
      updateAllReadouts();
      renderPlot();
    });

    el.btnNoise.addEventListener('click', function () {
      state.noiseEnabled = !state.noiseEnabled;
      el.btnNoise.setAttribute('aria-pressed', state.noiseEnabled ? 'true' : 'false');
      rerollNoise();
      updatePhysics();
      updateAllReadouts();
    });

    el.btnKey1.addEventListener('click', function () {
      state.k1Closed = !state.k1Closed;
      window.LabShell.playSound(state.k1Closed ? 'plug' : 'unplug');
      updatePhysics();
      updateAllReadouts();
    });

    el.btnKey2.addEventListener('click', function () {
      state.k2Closed = !state.k2Closed;
      if (state.k2Closed) state.hasClosedK2 = true;
      window.LabShell.playSound(state.k2Closed ? 'plug' : 'unplug');
      updatePhysics();
      updateAllReadouts();
      updateGuidedChecklist();
    });

    el.btnRReset.addEventListener('click', function () {
      setBoxExact(R_PLUGS, state.rOut, 0);
      syncPlugGrid(el.rPlugGrid, state.rOut);
      window.LabShell.playSound('plug');
      updatePhysics();
      updateAllReadouts();
    });

    el.btnRSuggest.addEventListener('click', function () {
      var targetR = Math.round((EMF / (state.k_true * 24) - state.G_true) / 100) * 100;
      targetR = Math.max(1000, Math.min(10000, targetR));
      setBoxExact(R_PLUGS, state.rOut, targetR);
      syncPlugGrid(el.rPlugGrid, state.rOut);
      window.LabShell.playSound('unplug');
      window.LabShell.toast('Set safe R = ' + targetR + ' Ω (θ ≈ 24 div)', 'info');
      updatePhysics();
      updateAllReadouts();
    });

    el.btnSReset.addEventListener('click', function () {
      setBoxExact(S_PLUGS, state.sOut, 0);
      syncPlugGrid(el.sPlugGrid, state.sOut);
      window.LabShell.playSound('plug');
      updatePhysics();
      updateAllReadouts();
    });

    el.btnSaveTheta.addEventListener('click', function () {
      if (!state.k1Closed || state.k2Closed) {
        window.LabShell.playSound('error');
        window.LabShell.toast('Close K₁ and keep K₂ OPEN to lock initial θ.', 'warn');
        return;
      }
      if (state.isPegged || state.galvRawDiv < 2) {
        window.LabShell.playSound('error');
        window.LabShell.toast('Adjust R so θ is safely within 6–28 div.', 'warn');
        return;
      }
      state.lockedTheta = Number(state.galvRawDiv.toFixed(1));
      state.lockedR = getR();
      window.LabShell.playSound('click');
      window.LabShell.toast('Locked θ = ' + state.lockedTheta.toFixed(1) + ' div (target θ/2 = ' + (state.lockedTheta / 2).toFixed(1) + ')', 'success');
      updatePhysics();
      updateAllReadouts();
      updateGuidedChecklist();
    });

    el.btnLogReading.addEventListener('click', function () {
      var R = getR(), S = getS();
      var theta = state.lockedTheta !== null ? state.lockedTheta : (!state.k2Closed ? Number(state.galvRawDiv.toFixed(1)) : null);
      if (theta === null || theta <= 0) {
        window.LabShell.playSound('error');
        window.LabShell.toast('Lock θ (with K₂ open) before logging.', 'warn');
        return;
      }
      if (R <= S || S <= 0) {
        window.LabShell.playSound('error');
        window.LabShell.toast('Ensure R > S > 0 Ω.', 'warn');
        return;
      }
      var Gcalc = (R * S) / (R - S);
      var kUa = (EMF / ((R + Gcalc) * theta)) * 1e6;
      obsTable.addRow({
        R: R,
        theta: theta,
        S: S,
        halfTheta: Number((theta / 2).toFixed(1)),
        G: Number(Gcalc.toFixed(2)),
        kUa: Number(kUa.toFixed(2))
      });
      window.LabShell.playSound('log');
      window.LabShell.toast('Logged: G = ' + Gcalc.toFixed(1) + ' Ω, k = ' + kUa.toFixed(2) + ' μA/div', 'success');
      rerollNoise();
      updatePhysics();
      updateAllReadouts();
      updateGuidedChecklist();
      renderPlot();
      checkMastery();
    });

    el.btnOpenViva.addEventListener('click', openViva);
    el.btnOpenRecord.addEventListener('click', openRecord);

    window.addEventListener('resize', function () {
      renderCircuitCanvas();
      renderGalvanometer();
      if (plot && typeof plot.render === 'function') plot.render();
    });
  }

  function boot() {
    cacheDom();
    loadPreset('g80');
    initSharedModules();
    buildPlugGrid(el.rPlugGrid, R_PLUGS, state.rOut, true);
    buildPlugGrid(el.sPlugGrid, S_PLUGS, state.sOut, false);
    el.circuitMiniWrap.innerHTML = getCircuitSvgMarkup();
    applyLanguage(window.LabShell.getState().lang);
    bindEvents();
    updatePhysics();
    updateAllReadouts();
    updateGuidedChecklist();
    renderPlot();
    window.requestAnimationFrame(stepAnimationLoop);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
