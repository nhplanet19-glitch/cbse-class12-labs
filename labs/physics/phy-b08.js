/* ============================================================================
   PHY-B8 — Refractive Index of a Liquid Using Concave Mirror
   CBSE Class 12 Virtual Practical Labs Suite | Zero-bundler classic script
   ============================================================================ */
(function () {
  'use strict';

  var LIQUIDS = {
    water:     { name: 'Water',        mu: 1.33, tint: 'rgba(56, 189, 248, 0.36)' },
    ethanol:   { name: 'Ethanol',      mu: 1.36, tint: 'rgba(147, 197, 253, 0.34)' },
    salt:      { name: 'Salt Soln.',   mu: 1.38, tint: 'rgba(103, 232, 249, 0.34)' },
    glycerine: { name: 'Glycerine',    mu: 1.47, tint: 'rgba(196, 181, 253, 0.32)' },
    random:    { name: 'Exam Unknown', mu: 1.41, tint: 'rgba(45, 212, 191, 0.32)' }
  };

  var VIVA_QUESTIONS = [
    {
      tag: 'Refraction',
      q: 'Why does the needle need to be lowered when liquid is poured into the concave mirror?',
      a: 'Refraction at the air-liquid surface bends rays away from the normal on exit, making the center of curvature appear closer (R′ < R).',
      qHi: 'Mirror me liquid daalne par needle ko neeche kyun laate hain?',
      aHi: 'Refraction ke karan rays exit hote waqt normal se door mudti hain, isliye center of curvature paas dikhta hai (R′ < R).'
    },
    {
      tag: 'Formula',
      q: 'Write the simple formula for liquid refractive index in this experiment.',
      a: 'μ = R / R′ (for a thin liquid layer). With depth correction d: μ = (R − d) / (R′ − d).',
      qHi: 'Is experiment me refractive index ka simple formula kya hai?',
      aHi: 'μ = R / R′ (depth correction ke saath: μ = (R − d)/(R′ − d)).'
    },
    {
      tag: 'Constant',
      q: 'What value of μ do you expect for water?',
      a: 'Approximately 1.33.',
      qHi: 'Water ka refractive index kitna hota hai?',
      aHi: 'Lagbhag 1.33.'
    },
    {
      tag: 'Accuracy',
      q: 'Does μ = R / R′ hold accurately if the liquid layer is very deep?',
      a: 'Accuracy decreases when layer depth d is appreciable compared to R; applying depth correction μ = (R−d)/(R′−d) fixes this.',
      qHi: 'Kya bahut gehra liquid daalne par simple formula accurate rehta hai?',
      aHi: 'Nahi, tab depth correction μ = (R−d)/(R′−d) lagana padta hai.'
    },
    {
      tag: 'Mirror',
      q: 'At what position does a concave mirror form an inverted image coinciding with the object?',
      a: 'At its center of curvature C (distance R = 2f from the pole).',
      qHi: 'Concave mirror inverted image object par kab banata hai?',
      aHi: 'Center of curvature C (distance R = 2f) par.'
    },
    {
      tag: 'Precaution',
      q: 'Why is the liquid poured gently down the side of the mirror?',
      a: 'To prevent trapping air bubbles which scatter light and distort the image.',
      qHi: 'Liquid ko mirror ke kinare se dheere kyun daalte hain?',
      aHi: 'Taaki air bubbles na banein jo image ko kharab kar sakte hain.'
    }
  ];

  var PRECAUTIONS_EN = [
    'Keep the concave mirror face-up, clean, and strictly horizontal.',
    'Pour only a thin layer of clear liquid gently to avoid air bubbles.',
    'Check zero parallax carefully keeping the eye vertically above the tip.'
  ];
  var PRECAUTIONS_HI = [
    'Concave mirror ko seedha upar (face-up) aur horizontal rakhein.',
    'Bubbles se bachne ke liye patli layer dheere-dheere daalein.',
    'Parallax check karte waqt eye ko seedha upar rakhein.'
  ];

  var state = {
    R: 30,
    RSelect: '30',
    liquidKey: 'water',
    liquidPoured: false,
    depthCm: 0.8,
    depthCorr: false,
    noiseEnabled: false,
    hNeedle: 30.0,
    lockedR: 30.0,
    hasLockedR: false,
    eyeShift: 0
  };

  var el = {
    radiusSelect: document.getElementById('radiusSelect'),
    liquidSelect: document.getElementById('liquidSelect'),
    btnDepthCorr: document.getElementById('btnDepthCorr'),
    btnNoise: document.getElementById('btnNoise'),
    btnPourLiquid: document.getElementById('btnPourLiquid'),
    stageBadge: document.getElementById('stageBadge'),
    mirrorCanvas: document.getElementById('mirrorCanvas'),
    valH: document.getElementById('valH'),
    btnAutoAlign: document.getElementById('btnAutoAlign'),
    depthSlider: document.getElementById('depthSlider'),
    depthVal: document.getElementById('depthVal'),
    parallaxCanvas: document.getElementById('parallaxCanvas'),
    parallaxBadge: document.getElementById('parallaxBadge'),
    eyeSlider: document.getElementById('eyeSlider'),
    formulaModeBadge: document.getElementById('formulaModeBadge'),
    statR: document.getElementById('statR'),
    statRp: document.getElementById('statRp'),
    statMuSimple: document.getElementById('statMuSimple'),
    statMuExact: document.getElementById('statMuExact'),
    btnLockR: document.getElementById('btnLockR'),
    btnLogTrial: document.getElementById('btnLogTrial'),
    readingCountBadge: document.getElementById('readingCountBadge'),
    meanMuBadge: document.getElementById('meanMuBadge'),
    guideList: document.getElementById('guideList'),
    guideProgressBadge: document.getElementById('guideProgressBadge'),
    btnOpenViva: document.getElementById('btnOpenViva'),
    btnOpenRecord: document.getElementById('btnOpenRecord'),
    precautionsList: document.getElementById('precautionsList'),
    schematicWrap: document.getElementById('schematicWrap')
  };

  function getActiveLiquid() { return LIQUIDS[state.liquidKey] || LIQUIDS.water; }

  function getTargetH() {
    var mu = getActiveLiquid().mu;
    var h = state.liquidPoured
      ? ((state.R - state.depthCm) / mu + state.depthCm)
      : state.R;
    if (state.noiseEnabled) {
      var s = Math.sin(h * 11.3 + state.R) * 43758.5453;
      h *= 1 + (((s - Math.floor(s)) * 2 - 1) * 0.015);
    }
    return h;
  }

  var vivaDrawer = window.VivaDrawer.create({
    title: 'PHY-B8 Viva Voce — Concave Mirror Liquid μ',
    questions: VIVA_QUESTIONS,
    onViewed: function (c) {
      if (c >= 3 && obsTable.getRows().length >= 2) window.LabShell.markMastered('phy-b08');
    }
  });

  var obsTable = window.ObsTable.create('#obsTableMount', {
    caption: 'Concave Mirror Liquid Trials',
    exportFilename: 'phy-b08-concave-mirror-liquid.csv',
    emptyMessage: 'Lock empty R, pour liquid, align zero parallax (R′), and log trial.',
    columns: [
      { key: 'liquid', label: 'Liquid', mono: false },
      { key: 'R', label: 'R', unit: 'cm', format: function (v) { return Number(v).toFixed(2); } },
      { key: 'Rp', label: 'R′', unit: 'cm', format: function (v) { return Number(v).toFixed(2); } },
      { key: 'd', label: 'd', unit: 'cm', format: function (v) { return Number(v).toFixed(1); } },
      { key: 'mu', label: 'μ', format: function (v) { return Number(v).toFixed(3); } }
    ],
    summaryFn: function (rows) {
      if (!rows.length) return [];
      var meanMu = rows.reduce(function (a, r) { return a + r.mu; }, 0) / rows.length;
      return [{ label: 'Mean μ', value: meanMu.toFixed(3), highlight: true }];
    },
    onChange: function (rows) {
      el.readingCountBadge.textContent = rows.length + (rows.length === 1 ? ' trial' : ' trials');
      updatePlot(rows);
      updateGuide();
      if (rows.length >= 1) window.LabShell.markPracticed('phy-b08');
      if (rows.length >= 3) window.LabShell.markMastered('phy-b08');
    }
  });

  var plotEngine = window.PlotEngine.create('#plotMount', {
    title: 'Measured μ vs Trial',
    xLabel: 'Trial #',
    yLabel: 'μ',
    height: 250,
    showGrid: true,
    showLegend: false,
    series: []
  });

  window.LabShell.init({
    practicalId: 'phy-b08',
    code: 'PHY-B8',
    title: 'Liquid μ (Concave Mirror)',
    subject: 'physics',
    onViva: function () { vivaDrawer.open(); },
    onRecord: openRecordModal,
    onStateChange: function () { applyLanguage(); drawAll(); updateGuide(); }
  });

  function updatePlot(rows) {
    if (!rows.length) {
      el.meanMuBadge.textContent = 'Mean μ = —';
      plotEngine.setData([]);
      return;
    }
    var meanMu = rows.reduce(function (a, r) { return a + r.mu; }, 0) / rows.length;
    el.meanMuBadge.textContent = 'Mean μ = ' + meanMu.toFixed(3);
    plotEngine.setData(
      [{ name: 'μ', type: 'line-scatter', color: '#1d4ed8', pointRadius: 5, data: rows.map(function (r, i) { return { x: i + 1, y: r.mu }; }) }],
      [{ axis: 'y', value: getActiveLiquid().mu, color: '#15803d', dashed: true, label: 'Ref ' + getActiveLiquid().mu.toFixed(2) }]
    );
  }

  function isDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function hToY(h) { return 388 - (h / (state.R * 1.18)) * 320; }
  function yToH(y) { return Math.max(5, Math.min(state.R * 1.18, ((388 - y) / 320) * (state.R * 1.18))); }

  function drawMirror() {
    var canvas = el.mirrorCanvas;
    var W = 900, H = 460;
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

    // Retort stand
    ctx.fillStyle = '#475569';
    ctx.fillRect(210, 40, 14, 380);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(150, 405, 480, 26);

    // Face-up concave mirror bowl
    var cx = 450, mirrorPoleY = 394;
    ctx.strokeStyle = '#6d28d9';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 115, mirrorPoleY - 34);
    ctx.quadraticCurveTo(cx, mirrorPoleY + 18, cx + 115, mirrorPoleY - 34);
    ctx.stroke();

    // Liquid layer inside bowl when poured
    if (state.liquidPoured) {
      var dPx = Math.min(28, 12 + state.depthCm * 8);
      ctx.fillStyle = getActiveLiquid().tint;
      ctx.beginPath();
      ctx.moveTo(cx - 95, mirrorPoleY - dPx);
      ctx.lineTo(cx + 95, mirrorPoleY - dPx);
      ctx.quadraticCurveTo(cx, mirrorPoleY + 16, cx - 95, mirrorPoleY - dPx);
      ctx.closePath();
      ctx.fill();
    }

    // Horizontal needle clamp
    var ny = hToY(state.hNeedle);
    ctx.fillStyle = '#c9a23f';
    ctx.fillRect(204, ny - 10, 46, 20);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(250, ny); ctx.lineTo(cx, ny); ctx.stroke();
    ctx.fillStyle = dark ? '#fca5a5' : '#991b1b';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('h = ' + state.hNeedle.toFixed(1) + ' cm', cx + 16, ny + 4);

    // Rays
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, ny); ctx.lineTo(cx - 52, mirrorPoleY - 12);
    ctx.moveTo(cx, ny); ctx.lineTo(cx + 52, mirrorPoleY - 12);
    ctx.stroke();

    // Bracket
    var bx = 660;
    ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx, ny); ctx.lineTo(bx, mirrorPoleY);
    ctx.moveTo(bx - 8, ny); ctx.lineTo(bx + 8, ny);
    ctx.moveTo(bx - 8, mirrorPoleY); ctx.lineTo(bx + 8, mirrorPoleY); ctx.stroke();
    ctx.fillStyle = dark ? '#60a5fa' : '#1d4ed8';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(state.liquidPoured ? "R' = " + state.hNeedle.toFixed(1) + ' cm' : 'R = ' + state.hNeedle.toFixed(1) + ' cm', bx + 14, (ny + mirrorPoleY) / 2);
  }

  function drawParallax() {
    var delta = state.hNeedle - getTargetH();
    if (window.OpticsCore && typeof window.OpticsCore.drawParallaxView === 'function') {
      window.OpticsCore.drawParallaxView(el.parallaxCanvas, {
        eyeOffset: state.eyeShift, deltaCm: delta, toleranceCm: 0.4, width: 320, height: 115
      });
    }
    el.parallaxBadge.textContent = 'Δh = ' + delta.toFixed(1) + ' cm';
  }

  function updateUI() {
    var R = state.hasLockedR ? state.lockedR : state.R;
    el.valH.textContent = state.hNeedle.toFixed(1) + ' cm';
    el.depthVal.textContent = state.depthCm.toFixed(1) + ' cm';
    el.statR.textContent = R.toFixed(2);
    el.stageBadge.textContent = state.liquidPoured ? "Liquid Mirror (R')" : 'Empty Mirror (R)';
    el.btnPourLiquid.textContent = state.liquidPoured ? '🧹 Empty Mirror' : '💧 Pour Liquid';
    el.formulaModeBadge.textContent = state.depthCorr ? 'μ = (R−d)/(R′−d)' : 'μ = R / R′';

    if (state.liquidPoured) {
      var Rp = state.hNeedle;
      var muSimple = R / Rp;
      var muExact = (R - state.depthCm) / Math.max(0.5, Rp - state.depthCm);
      el.statRp.textContent = Rp.toFixed(2);
      el.statMuSimple.textContent = muSimple.toFixed(3);
      el.statMuExact.textContent = muExact.toFixed(3);
    } else {
      el.statRp.textContent = '—';
      el.statMuSimple.textContent = '—';
      el.statMuExact.textContent = '—';
    }
    el.schematicWrap.innerHTML = renderSVG();
  }

  function drawAll() { drawMirror(); drawParallax(); }

  function updateGuide() {
    var isHi = window.LabShell.getState().lang === 'hi';
    var rows = obsTable.getRows();
    var steps = [
      { done: state.hasLockedR, text: isHi ? 'Empty mirror ka radius R lock karein.' : 'Align zero parallax on empty mirror and Lock R.' },
      { done: state.liquidPoured, text: isHi ? 'Mirror me liquid daalein.' : 'Click "Pour Liquid" to add thin liquid layer.' },
      { done: state.liquidPoured && Math.abs(state.hNeedle - getTargetH()) < 0.5, text: isHi ? "Needle neeche laakar R' par zero parallax lagayein." : "Lower needle to R' until zero parallax." },
      { done: rows.length >= 1, text: isHi ? 'Trial log karke μ calculate karein.' : 'Log trial to compute μ.' }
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
    return '<svg viewBox="0 0 360 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Concave mirror liquid diagram">' +
      '<path d="M110,82 Q180,112 250,82" fill="none" stroke="#6d28d9" stroke-width="3"/>' +
      '<path d="M124,80 L236,80 Q180,108 124,80 Z" fill="rgba(56,189,248,0.35)"/>' +
      '<line x1="120" y1="24" x2="180" y2="24" stroke="#dc2626" stroke-width="2.5"/>' +
      '<line x1="180" y1="24" x2="148" y2="82" stroke="#f59e0b" stroke-width="1.6"/>' +
      '<line x1="180" y1="24" x2="212" y2="82" stroke="#f59e0b" stroke-width="1.6"/>' +
      '<text x="180" y="16" text-anchor="middle" font-size="10">Needle (R / R′)</text>' +
      '</svg>';
  }

  function openRecordModal() {
    window.RecordExporter.open({
      practicalId: 'PHY-B8',
      title: 'Refractive Index of a Liquid Using Concave Mirror',
      aim: 'To find the refractive index of a liquid using a face-up concave mirror.',
      apparatus: ['Concave mirror', 'Vertical stand & needle', 'Clear liquid sample', 'Metre scale'],
      formula: 'Simple: μ = R / R′  |  Exact: μ = (R − d) / (R′ − d)',
      circuitSvg: renderSVG(),
      observationTableHtml: obsTable.toHTMLTable(),
      graphDataUrl: plotEngine.toDataURL('image/png'),
      resultHtml: '<p>Refractive index of ' + getActiveLiquid().name + ' measured using face-up concave mirror method.</p>',
      precautions: PRECAUTIONS_EN
    });
  }

  var dragging = false;
  el.mirrorCanvas.addEventListener('pointerdown', function (e) { dragging = true; el.mirrorCanvas.setPointerCapture(e.pointerId); dragNeedle(e); });
  el.mirrorCanvas.addEventListener('pointermove', function (e) { if (dragging) dragNeedle(e); });
  el.mirrorCanvas.addEventListener('pointerup', function () { dragging = false; });
  el.mirrorCanvas.addEventListener('pointercancel', function () { dragging = false; });
  function dragNeedle(e) {
    var rect = el.mirrorCanvas.getBoundingClientRect();
    state.hNeedle = Number(yToH(((e.clientY - rect.top) / rect.height) * 460).toFixed(1));
    updateUI(); drawAll(); updateGuide();
  }

  el.radiusSelect.addEventListener('change', function () {
    state.RSelect = el.radiusSelect.value;
    state.R = state.RSelect === 'random' ? Number((18 + Math.random() * 24).toFixed(1)) : parseFloat(state.RSelect);
    state.hNeedle = Number(getTargetH().toFixed(1));
    updateUI(); drawAll();
  });
  el.liquidSelect.addEventListener('change', function () {
    state.liquidKey = el.liquidSelect.value;
    if (state.liquidKey === 'random') LIQUIDS.random.mu = Number((1.25 + Math.random() * 0.27).toFixed(2));
    state.hNeedle = Number(getTargetH().toFixed(1));
    updateUI(); drawAll();
  });
  el.btnDepthCorr.addEventListener('click', function () { state.depthCorr = !state.depthCorr; el.btnDepthCorr.setAttribute('aria-pressed', String(state.depthCorr)); updateUI(); });
  el.btnNoise.addEventListener('click', function () { state.noiseEnabled = !state.noiseEnabled; el.btnNoise.setAttribute('aria-pressed', String(state.noiseEnabled)); updateUI(); drawAll(); });
  el.btnPourLiquid.addEventListener('click', function () {
    state.liquidPoured = !state.liquidPoured;
    state.hNeedle = Number(getTargetH().toFixed(1));
    updateUI(); drawAll(); updateGuide();
    window.LabShell.playSound(state.liquidPoured ? 'plug' : 'unplug');
  });
  el.btnAutoAlign.addEventListener('click', function () {
    state.hNeedle = Number(getTargetH().toFixed(1));
    updateUI(); drawAll(); updateGuide();
    window.LabShell.playSound('null');
  });
  el.btnLockR.addEventListener('click', function () {
    state.lockedR = state.liquidPoured ? state.R : state.hNeedle;
    state.hasLockedR = true;
    updateUI(); updateGuide();
    window.LabShell.toast('Locked empty R = ' + state.lockedR.toFixed(2) + ' cm', 'success');
  });
  el.depthSlider.addEventListener('input', function () { state.depthCm = parseFloat(el.depthSlider.value); updateUI(); drawAll(); });
  el.eyeSlider.addEventListener('input', function () { state.eyeShift = parseFloat(el.eyeSlider.value); drawParallax(); });
  document.querySelectorAll('[data-h]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.hNeedle = Math.max(5, Math.min(state.R * 1.18, Number((state.hNeedle + parseFloat(b.getAttribute('data-h'))).toFixed(1))));
      updateUI(); drawAll(); updateGuide();
    });
  });
  el.btnLogTrial.addEventListener('click', function () {
    if (!state.liquidPoured) { window.LabShell.toast('Pour liquid first!', 'error'); return; }
    var R = state.hasLockedR ? state.lockedR : state.R;
    var Rp = state.hNeedle;
    var mu = state.depthCorr
      ? (R - state.depthCm) / Math.max(0.5, Rp - state.depthCm)
      : R / Rp;
    obsTable.addRow({ liquid: getActiveLiquid().name, R: R, Rp: Rp, d: state.depthCm, mu: mu });
    window.LabShell.playSound('log');
    window.LabShell.toast('Logged μ = ' + mu.toFixed(3), 'success');
  });
  el.btnOpenViva.addEventListener('click', function () { vivaDrawer.open(); });
  el.btnOpenRecord.addEventListener('click', openRecordModal);

  applyLanguage();
  updateUI();
  drawAll();
  updateGuide();
})();
