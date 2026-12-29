/* ============================================================================
   PHY-B2 — Convex Mirror: Find Focal Length Using a Convex Lens
   CBSE Class 12 Virtual Practical Labs Suite | Zero-bundler classic script
   ============================================================================ */
(function () {
  'use strict';

  var VIVA_QUESTIONS = [
    {
      tag: 'Concept',
      q: "Why can't we find the focal length of a convex mirror directly on an optical bench?",
      a: 'A convex mirror always forms a virtual, erect, diminished image behind the mirror for any real object, so it cannot be caught on a screen or matched with a parallax needle directly.',
      qHi: 'Convex mirror ki focal length seedhe optical bench par kyun nahi nikal sakte?',
      aHi: 'Convex mirror hamesha virtual, seedhi aur chhoti image peeche banata hai, jise screen par nahi liya ja sakta.'
    },
    {
      tag: 'Retracing',
      q: 'Why do rays retrace their path when the image coincides with object O?',
      a: 'Because rays leaving lens L converge toward the center of curvature C of the convex mirror, striking the mirror normally (i = 0°).',
      qHi: 'Image object O par wapas kab banti hai?',
      aHi: 'Jab lens se nikli rays convex mirror ke center of curvature C ki taraf jati hui mirror par 90° (normally) girti hain.'
    },
    {
      tag: 'Sign',
      q: 'What is the sign of focal length of a convex mirror?',
      a: 'Positive (+f) under the New Cartesian sign convention.',
      qHi: 'Convex mirror ki focal length ka sign kya hota hai?',
      aHi: 'Positive (+f).'
    },
    {
      tag: 'Numerical',
      q: 'What is the focal length of a convex mirror of radius of curvature 30 cm?',
      a: 'f = R / 2 = +30 / 2 = +15 cm.',
      qHi: 'Agar radius of curvature 30 cm ho to focal length kitni hogi?',
      aHi: 'f = R / 2 = +15 cm.'
    },
    {
      tag: 'Application',
      q: 'Where are convex mirrors commonly used in daily life?',
      a: 'As rear-view mirrors in vehicles because they always produce an erect image with a wider field of view.',
      qHi: 'Convex mirror ka aam jeevan me kya upyog hai?',
      aHi: 'Vehicles me rear-view mirror ke roop me, kyunki ye wide field of view aur seedhi image deta hai.'
    },
    {
      tag: 'Apparatus',
      q: 'Why must the convex lens have a relatively short focal length?',
      a: 'So that the real image I lies well within the 100 cm optical bench, leaving space to insert mirror M between L and I.',
      qHi: 'Is experiment me chhoti focal length wala convex lens kyun lete hain?',
      aHi: 'Taaki real image I 100 cm bench ke andar bane aur L aur I ke beech mirror M rakhne ki jagah mile.'
    }
  ];

  var PRECAUTIONS_EN = [
    'Ensure convex lens L, convex mirror M, and needles are coaxial and vertical.',
    'Do not move object pin O or lens L after recording the position of image I.',
    'Apply index correction e to the measured distance MI.',
    'Verify zero parallax carefully by shifting the eye laterally.'
  ];
  var PRECAUTIONS_HI = [
    'Lens L, mirror M aur needles ko seedhi line (coaxial) me rakhein.',
    'Image I lock karne ke baad O aur L ko bilkul mat hilayein.',
    'Distance MI me index correction e zaroor lagayein.',
    'Eye left-right hila kar zero parallax check karein.'
  ];

  var state = {
    stage: 1,          // 1: Lens only, 2: Insert Mirror M
    fL: 15,            // Convex lens focal length (+15 / +20 cm)
    fM: 15,            // True convex mirror focal length (+10 / +15 / +20 / random)
    fMSelect: '15',
    xO: 12,            // cm
    xL: 42,            // cm
    xI: 72,            // cm (real image from L alone)
    xM: 42,            // cm (inserted between L and I)
    lockedI: false,
    indexCorr: 0,      // cm
    noiseEnabled: false,
    eyeShift: 0        // -1..+1
  };

  var el = {
    lensFSelect: document.getElementById('lensFSelect'),
    mirrorFSelect: document.getElementById('mirrorFSelect'),
    btnNoise: document.getElementById('btnNoise'),
    stage1Btn: document.getElementById('stage1Btn'),
    stage2Btn: document.getElementById('stage2Btn'),
    stageBadge: document.getElementById('stageBadge'),
    canvasHint: document.getElementById('canvasHint'),
    benchCanvas: document.getElementById('benchCanvas'),
    stage1Ctrls: document.getElementById('stage1Ctrls'),
    stage2Ctrls: document.getElementById('stage2Ctrls'),
    valO: document.getElementById('valO'),
    valM: document.getElementById('valM'),
    btnLockI: document.getElementById('btnLockI'),
    btnAutoAlignM: document.getElementById('btnAutoAlignM'),
    parallaxCanvas: document.getElementById('parallaxCanvas'),
    parallaxBadge: document.getElementById('parallaxBadge'),
    parallaxHint: document.getElementById('parallaxHint'),
    eyeSlider: document.getElementById('eyeSlider'),
    retraceBadge: document.getElementById('retraceBadge'),
    statO: document.getElementById('statO'),
    statL: document.getElementById('statL'),
    statI: document.getElementById('statI'),
    statM: document.getElementById('statM'),
    statR: document.getElementById('statR'),
    statF: document.getElementById('statF'),
    indexCorrSelect: document.getElementById('indexCorrSelect'),
    btnLogReading: document.getElementById('btnLogReading'),
    btnOpenViva: document.getElementById('btnOpenViva'),
    btnOpenRecord: document.getElementById('btnOpenRecord'),
    readingCountBadge: document.getElementById('readingCountBadge'),
    meanFBadge: document.getElementById('meanFBadge'),
    guideList: document.getElementById('guideList'),
    guideProgressBadge: document.getElementById('guideProgressBadge'),
    precautionsList: document.getElementById('precautionsList'),
    schematicWrap: document.getElementById('schematicWrap')
  };

  /* --------------------------------------------------------------------------
     Exact Sequential Optics Solver
     -------------------------------------------------------------------------- */
  function solveLensOnly() {
    var u = state.xO - state.xL; // < 0
    if (window.OpticsCore && typeof window.OpticsCore.solveLens === 'function') {
      var res = window.OpticsCore.solveLens(u, state.fL);
      if (res && isFinite(res.v) && res.v > 0) {
        state.xI = Math.min(99.5, state.xL + res.v);
        return;
      }
    }
    if (Math.abs(u) <= state.fL + 0.5) {
      state.xI = 99.5;
      return;
    }
    var v = (u * state.fL) / (u + state.fL);
    state.xI = Math.min(99.5, state.xL + v);
  }

  function getMeasuredR() {
    var raw = state.xI - state.xM;
    var rCorr = (window.OpticsCore && typeof window.OpticsCore.applyIndexCorr === 'function')
      ? window.OpticsCore.applyIndexCorr(raw, state.indexCorr)
      : (raw + state.indexCorr);
    if (state.noiseEnabled) {
      var s = Math.sin(state.xM * 19.3 + state.xI * 7.1) * 43758.5453;
      rCorr *= 1 + (((s - Math.floor(s)) * 2 - 1) * 0.015);
    }
    return Math.max(0.1, rCorr);
  }

  function getParallaxErrorCm() {
    // Zero parallax when xI - xM == 2 * fM (normal incidence onto M)
    if (state.stage === 1) return 0;
    return (state.xI - state.xM) - (2 * state.fM);
  }

  /* --------------------------------------------------------------------------
     Shared Components
     -------------------------------------------------------------------------- */
  var vivaDrawer = window.VivaDrawer.create({
    title: 'PHY-B2 Viva Voce — Convex Mirror',
    questions: VIVA_QUESTIONS,
    onViewed: function (c) {
      if (c >= 3 && obsTable.getRows().length >= 2) window.LabShell.markMastered('phy-b02');
    }
  });

  var obsTable = window.ObsTable.create('#obsTableMount', {
    caption: 'Convex Mirror Focal Length Trials',
    exportFilename: 'phy-b02-convex-mirror.csv',
    emptyMessage: 'Align M until parallax vanishes, then tap "+ Log Trial (MI, f)".',
    columns: [
      { key: 'o', label: 'O', unit: 'cm', format: function (v) { return Number(v).toFixed(1); } },
      { key: 'l', label: 'L', unit: 'cm', format: function (v) { return Number(v).toFixed(1); } },
      { key: 'i', label: 'I', unit: 'cm', format: function (v) { return Number(v).toFixed(1); } },
      { key: 'm', label: 'M', unit: 'cm', format: function (v) { return Number(v).toFixed(1); } },
      { key: 'r', label: 'R=MI', unit: 'cm', format: function (v) { return Number(v).toFixed(2); } },
      { key: 'f', label: 'f=R/2', unit: 'cm', format: function (v) { return '+' + Number(v).toFixed(2); } }
    ],
    summaryFn: function (rows) {
      if (!rows.length) return [];
      var meanF = rows.reduce(function (a, r) { return a + r.f; }, 0) / rows.length;
      var errPct = Math.abs(meanF - state.fM) / state.fM * 100;
      var items = [
        { label: 'Mean f_M', value: '+' + meanF.toFixed(2), unit: 'cm', highlight: true }
      ];
      if (state.fMSelect !== 'random' || window.LabShell.getState().mode === 'guided') {
        items.push({ label: '% Error', value: errPct.toFixed(1), unit: '%' });
      }
      return items;
    },
    onChange: function (rows) {
      el.readingCountBadge.textContent = rows.length + (rows.length === 1 ? ' trial' : ' trials');
      updatePlot(rows);
      updateGuide();
      if (rows.length >= 1) window.LabShell.markPracticed('phy-b02');
      if (rows.length >= 3) window.LabShell.markMastered('phy-b02');
    }
  });

  var plotEngine = window.PlotEngine.create('#plotMount', {
    title: 'Convex Mirror f_M (cm)',
    xLabel: 'Trial #',
    yLabel: 'f_M',
    yUnit: 'cm',
    height: 260,
    showGrid: true,
    showLegend: false,
    series: []
  });

  window.LabShell.init({
    practicalId: 'phy-b02',
    code: 'PHY-B2',
    title: 'Convex Mirror Focal Length',
    subject: 'physics',
    onViva: function () { vivaDrawer.open(); },
    onRecord: openRecordModal,
    onStateChange: function () { applyLanguage(); drawAll(); updateGuide(); }
  });

  function updatePlot(rows) {
    if (!rows.length) {
      el.meanFBadge.textContent = 'Mean f = —';
      plotEngine.setData([]);
      return;
    }
    var meanF = rows.reduce(function (a, r) { return a + r.f; }, 0) / rows.length;
    el.meanFBadge.textContent = 'Mean f = +' + meanF.toFixed(2) + ' cm';
    plotEngine.setData(
      [{ name: 'f_M', type: 'line-scatter', color: '#1d4ed8', pointRadius: 5, data: rows.map(function (r, idx) { return { x: idx + 1, y: r.f }; }) }],
      [{ axis: 'y', value: state.fM, color: '#15803d', dashed: true, label: 'True +' + state.fM.toFixed(1) }]
    );
  }

  /* --------------------------------------------------------------------------
     High-DPI Optical Bench & Parallax Canvas
     -------------------------------------------------------------------------- */
  function isDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }

  function cmToX(cm) { return 55 + (cm / 100) * 850; }
  function xToCm(px) { return Math.max(2, Math.min(98, ((px - 55) / 850) * 100)); }

  function drawBench() {
    var canvas = el.benchCanvas;
    var W = 960, H = 440;
    var dpr = Math.min(2.5, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var dark = isDark();

    ctx.fillStyle = dark ? '#0f172a' : '#f8f6f1';
    ctx.fillRect(0, 0, W, H);

    // Optical axis
    var axisY = 200;
    ctx.strokeStyle = dark ? '#475569' : '#94a3b8';
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(40, axisY); ctx.lineTo(920, axisY); ctx.stroke();
    ctx.setLineDash([]);

    // Wooden optical bench rail
    var railY = 315;
    ctx.fillStyle = dark ? '#3e2c1c' : '#9e6b3b';
    ctx.fillRect(35, railY, 890, 44);
    ctx.strokeStyle = dark ? '#6f451f' : '#5c3a1a';
    ctx.lineWidth = 2;
    ctx.strokeRect(35, railY, 890, 44);

    // Engraved 0–100 cm scale
    ctx.strokeStyle = '#f8f5ee';
    ctx.fillStyle = '#f8f5ee';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    for (var cm = 0; cm <= 100; cm += 5) {
      var sx = cmToX(cm);
      var major = cm % 10 === 0;
      ctx.lineWidth = major ? 1.8 : 1;
      ctx.beginPath(); ctx.moveTo(sx, railY); ctx.lineTo(sx, railY + (major ? 16 : 9)); ctx.stroke();
      if (major) ctx.fillText(String(cm), sx, railY + 30);
    }

    var xO = cmToX(state.xO), xL = cmToX(state.xL), xI = cmToX(state.xI), xM = cmToX(state.xM);

    // Object Pin O
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(xO, axisY); ctx.lineTo(xO, axisY - 56); ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.moveTo(xO, axisY - 62); ctx.lineTo(xO - 6, axisY - 48); ctx.lineTo(xO + 6, axisY - 48); ctx.closePath(); ctx.fill();
    ctx.fillStyle = dark ? '#fca5a5' : '#991b1b';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('O (' + state.xO.toFixed(1) + ')', xO, 386);

    // Convex Lens L
    ctx.strokeStyle = '#0284c7';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(xL, axisY, 10, 74, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark ? '#7dd3fc' : '#0369a1';
    ctx.fillText('L (' + state.xL.toFixed(1) + ')', xL, 386);

    // Image I (dashed when Stage 2 hides it behind M)
    ctx.save();
    if (state.stage === 2) ctx.setLineDash([4, 3]);
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(xI, axisY); ctx.lineTo(xI, axisY + 52); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = dark ? '#4ade80' : '#15803d';
    ctx.fillText((state.stage === 2 ? 'I/C (' : 'I (') + state.xI.toFixed(1) + ')', xI, 404);

    // Rays
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(xO, axisY - 56); ctx.lineTo(xL, axisY - 56);
    if (state.stage === 1) {
      ctx.lineTo(xI, axisY + 52);
      ctx.moveTo(xO, axisY - 56); ctx.lineTo(xL, axisY); ctx.lineTo(xI, axisY + 52);
    } else {
      ctx.lineTo(xM, axisY - (56 * (1 - (xM - xL) / Math.max(10, xI - xL))));
      ctx.moveTo(xO, axisY - 56); ctx.lineTo(xL, axisY);
      ctx.lineTo(xM, axisY + (52 * ((xM - xL) / Math.max(10, xI - xL))));
    }
    ctx.stroke();

    // Stage 2: Convex Mirror M + Dashed Extensions to C
    if (state.stage === 2) {
      ctx.strokeStyle = '#6d28d9';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(xM + 26, axisY, 72, Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();
      ctx.fillStyle = dark ? '#c4b5fd' : '#5b21b6';
      ctx.fillText('M (' + state.xM.toFixed(1) + ')', xM, 386);

      // Dashed rays behind M toward I (center C)
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = 'rgba(109, 40, 217, 0.7)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(xM, axisY - 38); ctx.lineTo(xI, axisY);
      ctx.moveTo(xM, axisY + 38); ctx.lineTo(xI, axisY);
      ctx.stroke();
      ctx.restore();

      // Dimension bracket R = MI
      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(xM, 92); ctx.lineTo(xI, 92);
      ctx.moveTo(xM, 84); ctx.lineTo(xM, 100);
      ctx.moveTo(xI, 84); ctx.lineTo(xI, 100);
      ctx.stroke();
      ctx.fillStyle = dark ? '#60a5fa' : '#1d4ed8';
      ctx.font = 'bold 13px monospace';
      ctx.fillText('R = MI = ' + (state.xI - state.xM).toFixed(1) + ' cm', (xM + xI) / 2, 78);
    }
  }

  function drawParallax() {
    var canvas = el.parallaxCanvas;
    var W = 320, H = 120;
    var dpr = Math.min(2.5, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var dark = isDark();

    ctx.fillStyle = dark ? '#111827' : '#ffffff';
    ctx.fillRect(0, 0, W, H);

    var errCm = getParallaxErrorCm();
    var sepPx = Math.max(-75, Math.min(75, state.eyeShift * errCm * 4.5));
    var cx = W / 2;

    // Upright pin O
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx, H - 10); ctx.lineTo(cx, 56); ctx.stroke();
    // Inverted retraced image tip (shifts laterally if err != 0)
    ctx.strokeStyle = '#15803d'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx + sepPx, 10); ctx.lineTo(cx + sepPx, 58); ctx.stroke();

    var aligned = Math.abs(errCm) <= 0.6;
    ctx.fillStyle = aligned ? '#15803d' : '#b45309';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(aligned ? '✓ ZERO PARALLAX (TIP-TO-TIP)' : 'Parallax Shift: ' + errCm.toFixed(1) + ' cm', cx, H - 18);
  }

  function updateUI() {
    el.valO.textContent = state.xO.toFixed(1) + ' cm';
    el.valM.textContent = state.xM.toFixed(1) + ' cm';
    el.statO.textContent = state.xO.toFixed(1);
    el.statL.textContent = state.xL.toFixed(1);
    el.statI.textContent = state.xI.toFixed(1);

    el.stage1Btn.classList.toggle('is-active', state.stage === 1);
    el.stage2Btn.classList.toggle('is-active', state.stage === 2);
    el.stage1Ctrls.classList.toggle('hidden', state.stage !== 1);
    el.stage2Ctrls.classList.toggle('hidden', state.stage !== 2);
    el.stageBadge.textContent = state.stage === 1 ? 'Stage 1: Find I' : 'Stage 2: Align M';

    if (state.stage === 2) {
      var R = getMeasuredR();
      var err = getParallaxErrorCm();
      el.statM.textContent = state.xM.toFixed(1);
      el.statR.textContent = R.toFixed(2);
      el.statF.textContent = '+' + (R / 2).toFixed(2);
      el.parallaxBadge.textContent = 'Δx = ' + err.toFixed(1) + ' cm';
      el.retraceBadge.textContent = Math.abs(err) <= 0.6 ? '✓ Retracing!' : 'Off by ' + Math.abs(err).toFixed(1) + ' cm';
      el.canvasHint.textContent = 'Stage 2: Slide M until image retraces onto O (Δx = 0)';
    } else {
      el.statM.textContent = '—';
      el.statR.textContent = '—';
      el.statF.textContent = '—';
      el.parallaxBadge.textContent = 'Stage 1';
      el.retraceBadge.textContent = 'Lock I first';
      el.canvasHint.textContent = 'Stage 1: Adjust O to position real image I, then Lock I';
    }
    el.schematicWrap.innerHTML = renderSVG();
  }

  function drawAll() {
    drawBench();
    drawParallax();
  }

  function updateGuide() {
    var isHi = window.LabShell.getState().lang === 'hi';
    var rows = obsTable.getRows();
    var steps = [
      { done: state.lockedI, text: isHi ? 'Stage 1: Lens L se image I bana kar Lock karein.' : 'Stage 1: Form real image I with lens L alone and Lock I.' },
      { done: state.stage === 2, text: isHi ? 'Stage 2: Convex mirror M ko L aur I ke beech lagayein.' : 'Stage 2: Insert convex mirror M between L and I.' },
      { done: state.stage === 2 && Math.abs(getParallaxErrorCm()) <= 0.6, text: isHi ? 'Zero parallax tak M ko align karein (rays retrace onto O).' : 'Align M until zero parallax (rays retrace onto O).' },
      { done: rows.length >= 2, text: isHi ? 'Kam se kam 2 trials log karein (' + rows.length + '/2).' : 'Log at least 2 trials to compute mean f_M (' + rows.length + '/2).' }
    ];
    var d = 0;
    el.guideList.innerHTML = '';
    steps.forEach(function (st) {
      if (st.done) d++;
      var li = document.createElement('li');
      li.className = 'guide-step' + (st.done ? ' is-done' : '');
      li.innerHTML = '<span class="step-check">' + (st.done ? '✓' : '') + '</span><span>' + st.text + '</span>';
      el.guideList.appendChild(li);
    });
    el.guideProgressBadge.textContent = d + ' / ' + steps.length + ' done';
  }

  function applyLanguage() {
    var lang = window.LabShell.getState().lang;
    var attr = lang === 'hi' ? 'data-hi' : 'data-en';
    document.querySelectorAll('[' + attr + ']').forEach(function (n) { n.textContent = n.getAttribute(attr); });
    var list = lang === 'hi' ? PRECAUTIONS_HI : PRECAUTIONS_EN;
    el.precautionsList.innerHTML = '';
    list.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; el.precautionsList.appendChild(li); });
  }

  function renderSVG() {
    return '<svg viewBox="0 0 400 125" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Convex mirror retracing diagram">' +
      '<line x1="20" y1="65" x2="380" y2="65" stroke="#94a3b8" stroke-dasharray="4 3"/>' +
      '<line x1="50" y1="65" x2="50" y2="28" stroke="#dc2626" stroke-width="2.5"/>' +
      '<ellipse cx="165" cy="65" rx="6" ry="38" fill="rgba(56,189,248,0.25)" stroke="#0284c7" stroke-width="2"/>' +
      '<path d="M245,35 Q232,65 245,95" fill="none" stroke="#6d28d9" stroke-width="3"/>' +
      '<line x1="50" y1="28" x2="165" y2="28" stroke="#f59e0b" stroke-width="1.8"/>' +
      '<line x1="165" y1="28" x2="239" y2="48" stroke="#f59e0b" stroke-width="1.8"/>' +
      '<line x1="239" y1="48" x2="345" y2="65" stroke="#6d28d9" stroke-dasharray="4 3" stroke-width="1.6"/>' +
      '<text x="50" y="108" text-anchor="middle" font-size="10">O</text>' +
      '<text x="165" y="114" text-anchor="middle" font-size="10">L</text>' +
      '<text x="242" y="114" text-anchor="middle" font-size="10">M</text>' +
      '<text x="345" y="108" text-anchor="middle" font-size="10">I / C</text>' +
      '<text x="294" y="54" text-anchor="middle" font-size="10" fill="#1d4ed8">R = 2f</text>' +
      '</svg>';
  }

  function openRecordModal() {
    window.RecordExporter.open({
      practicalId: 'PHY-B2',
      title: 'Convex Mirror: Find Focal Length Using a Convex Lens',
      aim: 'To find the focal length of a convex mirror using a convex lens on an optical bench.',
      apparatus: ['Optical bench (100 cm)', 'Convex lens L', 'Convex mirror M', 'Object & image needles'],
      formula: 'R = x_I − x_M + e  |  f_M = +R / 2',
      circuitSvg: renderSVG(),
      observationTableHtml: obsTable.toHTMLTable(),
      graphDataUrl: plotEngine.toDataURL('image/png'),
      resultHtml: '<p>Focal length of convex mirror determined from normal-incidence ray retracing: <strong>f = +' + state.fM.toFixed(2) + ' cm</strong> (nominal).</p>',
      precautions: PRECAUTIONS_EN
    });
  }

  /* --------------------------------------------------------------------------
     Pointer Dragging on Optical Bench
     -------------------------------------------------------------------------- */
  var dragging = false;
  el.benchCanvas.addEventListener('pointerdown', function (e) {
    dragging = true;
    el.benchCanvas.setPointerCapture(e.pointerId);
    handleBenchDrag(e);
  });
  el.benchCanvas.addEventListener('pointermove', function (e) { if (dragging) handleBenchDrag(e); });
  el.benchCanvas.addEventListener('pointerup', function () { dragging = false; });
  el.benchCanvas.addEventListener('pointercancel', function () { dragging = false; });

  function handleBenchDrag(e) {
    var rect = el.benchCanvas.getBoundingClientRect();
    var cm = xToCm(((e.clientX - rect.left) / rect.width) * 960);
    if (state.stage === 1) {
      state.xO = Math.max(2, Math.min(state.xL - state.fL - 2, Number(cm.toFixed(1))));
      solveLensOnly();
    } else {
      state.xM = Math.max(state.xL + 3, Math.min(state.xI - 4, Number(cm.toFixed(1))));
    }
    updateUI(); drawAll(); updateGuide();
  }

  /* Event Wiring */
  el.lensFSelect.addEventListener('change', function () {
    state.fL = parseFloat(el.lensFSelect.value);
    solveLensOnly(); updateUI(); drawAll();
  });
  el.mirrorFSelect.addEventListener('change', function () {
    state.fMSelect = el.mirrorFSelect.value;
    state.fM = state.fMSelect === 'random' ? Number((8 + Math.random() * 14).toFixed(1)) : parseFloat(state.fMSelect);
    updateUI(); drawAll();
  });
  el.btnNoise.addEventListener('click', function () {
    state.noiseEnabled = !state.noiseEnabled;
    el.btnNoise.setAttribute('aria-pressed', String(state.noiseEnabled));
    updateUI();
  });
  el.indexCorrSelect.addEventListener('change', function () { state.indexCorr = parseFloat(el.indexCorrSelect.value); updateUI(); });
  el.eyeSlider.addEventListener('input', function () { state.eyeShift = parseFloat(el.eyeSlider.value); drawParallax(); });

  el.stage1Btn.addEventListener('click', function () { state.stage = 1; updateUI(); drawAll(); });
  el.stage2Btn.addEventListener('click', function () {
    state.stage = 2; state.lockedI = true;
    state.xM = Math.max(state.xL + 3, Math.min(state.xI - 4, state.xI - 2 * state.fM * 0.8));
    updateUI(); drawAll(); updateGuide();
  });
  el.btnLockI.addEventListener('click', function () {
    state.lockedI = true; state.stage = 2;
    state.xM = Math.max(state.xL + 3, Math.min(state.xI - 4, state.xI - 2 * state.fM));
    updateUI(); drawAll(); updateGuide();
    window.LabShell.playSound('plug');
    window.LabShell.toast('Image I locked at ' + state.xI.toFixed(1) + ' cm. Adjust M!', 'success');
  });
  el.btnAutoAlignM.addEventListener('click', function () {
    state.xM = Math.max(state.xL + 3, Math.min(state.xI - 4, state.xI - 2 * state.fM));
    updateUI(); drawAll(); updateGuide();
    window.LabShell.playSound('null');
  });

  document.querySelectorAll('[data-obj]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.xO = Math.max(2, Math.min(state.xL - state.fL - 2, Number((state.xO + parseFloat(b.getAttribute('data-obj'))).toFixed(1))));
      solveLensOnly(); updateUI(); drawAll();
    });
  });
  document.querySelectorAll('[data-mir]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.xM = Math.max(state.xL + 3, Math.min(state.xI - 4, Number((state.xM + parseFloat(b.getAttribute('data-mir'))).toFixed(1))));
      updateUI(); drawAll(); updateGuide();
    });
  });

  el.btnLogReading.addEventListener('click', function () {
    if (state.stage !== 2) {
      window.LabShell.toast('Lock I and switch to Stage 2 first!', 'error');
      return;
    }
    var R = getMeasuredR();
    obsTable.addRow({ o: state.xO, l: state.xL, i: state.xI, m: state.xM, r: R, f: R / 2 });
    window.LabShell.playSound('log');
    window.LabShell.toast('Logged f_M = +' + (R / 2).toFixed(2) + ' cm', 'success');
  });

  el.btnOpenViva.addEventListener('click', function () { vivaDrawer.open(); });
  el.btnOpenRecord.addEventListener('click', openRecordModal);

  solveLensOnly();
  applyLanguage();
  updateUI();
  drawAll();
  updateGuide();
})();
