/* ============================================================================
   PHY-B7 — Refractive Index of a Liquid Using Convex Lens and Plane Mirror
   CBSE Class 12 Virtual Practical Labs Suite | Zero-bundler classic script
   ============================================================================ */
(function () {
  'use strict';

  var LIQUIDS = {
    water:      { name: 'Water',       mu: 1.33, tint: 'rgba(56, 189, 248, 0.35)' },
    ethanol:    { name: 'Ethanol',     mu: 1.36, tint: 'rgba(147, 197, 253, 0.32)' },
    oil:        { name: 'Coconut Oil', mu: 1.45, tint: 'rgba(250, 204, 21, 0.30)' },
    glycerine:  { name: 'Glycerine',   mu: 1.47, tint: 'rgba(196, 181, 253, 0.30)' },
    turpentine: { name: 'Turpentine',  mu: 1.47, tint: 'rgba(253, 224, 71, 0.25)' },
    random:     { name: 'Exam Unknown',mu: 1.39, tint: 'rgba(45, 212, 191, 0.30)' }
  };

  var VIVA_QUESTIONS = [
    {
      tag: 'Shape',
      q: 'What shape does the trapped liquid layer take between the convex lens and plane mirror?',
      a: 'A plano-concave lens (flat on the bottom against the plane mirror, concave on the top matching the convex lens surface).',
      qHi: 'Convex lens aur plane mirror ke beech liquid kis shape ka lens banata hai?',
      aHi: 'Plano-concave lens (neeche flat aur upar concave).'
    },
    {
      tag: 'Physics',
      q: 'Why is the combined focal length F greater than f_g?',
      a: 'Because the plano-concave liquid lens is diverging (f_l < 0), reducing the net converging power P = P_g + P_l.',
      qHi: 'Liquid daalne par combined focal length F, f_g se zyada kyun ho jati hai?',
      aHi: 'Kyunki plano-concave liquid lens diverging hota hai (f_l < 0), jo net power kam kar deta hai.'
    },
    {
      tag: 'Instrument',
      q: 'Which instrument measures the radius of curvature R of the convex lens?',
      a: 'A spherometer, using R = l²/(6h) + h/2.',
      qHi: 'Convex lens ki radius of curvature R kis instrument se naapte hain?',
      aHi: 'Spherometer se (R = l²/(6h) + h/2).'
    },
    {
      tag: 'Constant',
      q: 'What is the refractive index of pure water?',
      a: 'Approximately 1.33.',
      qHi: 'Shuddh paani (pure water) ka refractive index kitna hota hai?',
      aHi: 'Lagbhag 1.33.'
    },
    {
      tag: 'Retracing',
      q: 'What happens when the needle tip is exactly at the focus of the lens-mirror combination?',
      a: 'Rays emerge parallel from the lens, strike the plane mirror normally, and retrace to form an inverted image coinciding with the needle tip.',
      qHi: 'Needle focus par hone par rays ka kya hota hai?',
      aHi: 'Rays parallel hokar mirror par 90° girti hain aur wapas chalkar needle ke tip par inverted image banati hain.'
    },
    {
      tag: 'Error',
      q: 'Why is a convex lens of relatively large focal length preferred here?',
      a: 'It gives a larger measurable difference between F and f_g, reducing percentage error.',
      qHi: 'Yahan badi focal length wala convex lens kyun pasand karte hain?',
      aHi: 'Taaki F aur f_g ka difference bada mile aur % error kam ho.'
    }
  ];

  var PRECAUTIONS_EN = [
    'Keep the plane mirror clean and strictly horizontal.',
    'Use only a few drops of clear liquid free from air bubbles.',
    'Remove parallax carefully by shifting the eye horizontally.'
  ];
  var PRECAUTIONS_HI = [
    'Plane mirror saaf aur bilkul horizontal rakhein.',
    'Bina air bubbles ke sirf kuch boondein saaf liquid daalein.',
    'Eye ko horizontally hila kar zero parallax check karein.'
  ];

  var state = {
    muG: 1.50,
    R: 20,              // cm
    liquidKey: 'water',
    liquidAdded: false,
    hNeedle: 20.0,      // cm above mirror
    lockedFg: 20.0,
    hasLockedFg: false,
    noiseEnabled: false,
    eyeShift: 0,
    sagittaMm: 1.33,
    spheroL_cm: 4.0
  };

  var el = {
    radiusSelect: document.getElementById('radiusSelect'),
    liquidSelect: document.getElementById('liquidSelect'),
    btnNoise: document.getElementById('btnNoise'),
    btnAddLiquid: document.getElementById('btnAddLiquid'),
    stageBadge: document.getElementById('stageBadge'),
    standCanvas: document.getElementById('standCanvas'),
    valH: document.getElementById('valH'),
    btnAutoFocus: document.getElementById('btnAutoFocus'),
    parallaxCanvas: document.getElementById('parallaxCanvas'),
    parallaxBadge: document.getElementById('parallaxBadge'),
    eyeSlider: document.getElementById('eyeSlider'),
    liquidBadge: document.getElementById('liquidBadge'),
    statFg: document.getElementById('statFg'),
    statF: document.getElementById('statF'),
    statFl: document.getElementById('statFl'),
    statMu: document.getElementById('statMu'),
    btnLockFg: document.getElementById('btnLockFg'),
    btnLogTrial: document.getElementById('btnLogTrial'),
    sagittaSlider: document.getElementById('sagittaSlider'),
    sagittaVal: document.getElementById('sagittaVal'),
    spheroRVal: document.getElementById('spheroRVal'),
    btnApplySpheroR: document.getElementById('btnApplySpheroR'),
    readingCountBadge: document.getElementById('readingCountBadge'),
    meanMuBadge: document.getElementById('meanMuBadge'),
    guideList: document.getElementById('guideList'),
    guideProgressBadge: document.getElementById('guideProgressBadge'),
    btnOpenViva: document.getElementById('btnOpenViva'),
    btnOpenRecord: document.getElementById('btnOpenRecord'),
    precautionsList: document.getElementById('precautionsList'),
    schematicWrap: document.getElementById('schematicWrap')
  };

  function getDryFg() {
    return state.R / (2 * (state.muG - 1));
  }

  function getActiveLiquid() {
    return LIQUIDS[state.liquidKey] || LIQUIDS.water;
  }

  function getExactCombinedF() {
    var fg = getDryFg();
    var muL = getActiveLiquid().mu;
    var invFl = (1 - muL) / state.R; // < 0
    return 1 / ((1 / fg) + invFl);   // > fg
  }

  function getTargetH() {
    var target = state.liquidAdded ? getExactCombinedF() : getDryFg();
    if (state.noiseEnabled) {
      var s = Math.sin(target * 12.7 + state.R) * 43758.5453;
      target *= 1 + (((s - Math.floor(s)) * 2 - 1) * 0.015);
    }
    return target;
  }

  function computeSpheroR() {
    var h_cm = state.sagittaMm / 10;
    return (state.spheroL_cm * state.spheroL_cm) / (6 * h_cm) + h_cm / 2;
  }

  var vivaDrawer = window.VivaDrawer.create({
    title: 'PHY-B7 Viva Voce — Liquid Refractive Index',
    questions: VIVA_QUESTIONS,
    onViewed: function (c) {
      if (c >= 3 && obsTable.getRows().length >= 2) window.LabShell.markMastered('phy-b07');
    }
  });

  var obsTable = window.ObsTable.create('#obsTableMount', {
    caption: 'Liquid Refractive Index Trials',
    exportFilename: 'phy-b07-liquid-convex-lens.csv',
    emptyMessage: 'Lock dry f_g, add liquid drops, align zero parallax, and log trial.',
    columns: [
      { key: 'liquid', label: 'Liquid', mono: false },
      { key: 'fg', label: 'f_g', unit: 'cm', format: function (v) { return Number(v).toFixed(2); } },
      { key: 'F', label: 'F', unit: 'cm', format: function (v) { return Number(v).toFixed(2); } },
      { key: 'fl', label: 'f_l', unit: 'cm', format: function (v) { return Number(v).toFixed(1); } },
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
      if (rows.length >= 1) window.LabShell.markPracticed('phy-b07');
      if (rows.length >= 3) window.LabShell.markMastered('phy-b07');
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
    practicalId: 'phy-b07',
    code: 'PHY-B7',
    title: 'Liquid μ (Convex Lens + Mirror)',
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

  function hToY(h) {
    var maxH = Math.max(48, getExactCombinedF() * 1.15);
    return 378 - (h / maxH) * 310;
  }
  function yToH(y) {
    var maxH = Math.max(48, getExactCombinedF() * 1.15);
    return Math.max(5, Math.min(maxH, ((378 - y) / 310) * maxH));
  }

  function drawStand() {
    var canvas = el.standCanvas;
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

    // Vertical retort stand rod
    ctx.fillStyle = '#475569';
    ctx.fillRect(210, 40, 14, 380);
    // Heavy base
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(150, 405, 480, 26);

    // Plane Mirror on base
    var mirrorX = 330, mirrorW = 240, mirrorY = 392;
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(mirrorX, mirrorY, mirrorW, 13);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(mirrorX, mirrorY); ctx.lineTo(mirrorX + mirrorW, mirrorY); ctx.stroke();

    // Liquid film (plano-concave) when liquidAdded
    var liq = getActiveLiquid();
    if (state.liquidAdded) {
      ctx.fillStyle = liq.tint;
      ctx.beginPath();
      ctx.moveTo(mirrorX + 32, mirrorY);
      ctx.lineTo(mirrorX + mirrorW - 32, mirrorY);
      ctx.lineTo(mirrorX + mirrorW - 32, mirrorY - 22);
      ctx.quadraticCurveTo(mirrorX + mirrorW / 2, mirrorY - 2, mirrorX + 32, mirrorY - 22);
      ctx.closePath();
      ctx.fill();
    }

    // Convex Lens resting on mirror / liquid
    ctx.fillStyle = 'rgba(56, 189, 248, 0.30)';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(mirrorX + mirrorW / 2, mirrorY - 20, 88, 16, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Horizontal needle clamp
    var ny = hToY(state.hNeedle);
    ctx.fillStyle = '#c9a23f';
    ctx.fillRect(204, ny - 10, 46, 20);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(250, ny); ctx.lineTo(mirrorX + mirrorW / 2, ny); ctx.stroke();
    ctx.fillStyle = dark ? '#fca5a5' : '#991b1b';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('h = ' + state.hNeedle.toFixed(1) + ' cm', mirrorX + mirrorW / 2 + 16, ny + 4);

    // Rays going down & retracing
    var cx = mirrorX + mirrorW / 2;
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, ny); ctx.lineTo(cx - 58, mirrorY - 20); ctx.lineTo(cx - 58, mirrorY);
    ctx.moveTo(cx, ny); ctx.lineTo(cx + 58, mirrorY - 20); ctx.lineTo(cx + 58, mirrorY);
    ctx.stroke();

    // Height dimension bracket on right
    var bx = 660;
    ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx, ny); ctx.lineTo(bx, mirrorY);
    ctx.moveTo(bx - 8, ny); ctx.lineTo(bx + 8, ny);
    ctx.moveTo(bx - 8, mirrorY); ctx.lineTo(bx + 8, mirrorY); ctx.stroke();
    ctx.fillStyle = dark ? '#60a5fa' : '#1d4ed8';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(state.liquidAdded ? 'F = ' + state.hNeedle.toFixed(1) + ' cm' : 'f_g = ' + state.hNeedle.toFixed(1) + ' cm', bx + 14, (ny + mirrorY) / 2);

    // Label
    ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.liquidAdded ? ('Plane Mirror + ' + liq.name + ' Film + Convex Lens') : 'Plane Mirror + Dry Convex Lens', cx, 444);
  }

  function drawParallax() {
    var delta = state.hNeedle - getTargetH();
    if (window.OpticsCore && typeof window.OpticsCore.drawParallaxView === 'function') {
      window.OpticsCore.drawParallaxView(el.parallaxCanvas, {
        eyeOffset: state.eyeShift,
        deltaCm: delta,
        toleranceCm: 0.4,
        width: 320,
        height: 115
      });
    } else {
      var ctx = el.parallaxCanvas.getContext('2d');
      ctx.fillStyle = isDark() ? '#111827' : '#fff';
      ctx.fillRect(0, 0, 320, 115);
      ctx.fillStyle = Math.abs(delta) < 0.4 ? '#15803d' : '#b45309';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(Math.abs(delta) < 0.4 ? '✓ ZERO PARALLAX' : 'Δh = ' + delta.toFixed(1) + ' cm', 160, 60);
    }
    el.parallaxBadge.textContent = 'Δh = ' + delta.toFixed(1) + ' cm';
  }

  function updateUI() {
    var fg = state.hasLockedFg ? state.lockedFg : getDryFg();
    el.valH.textContent = state.hNeedle.toFixed(1) + ' cm';
    el.statFg.textContent = fg.toFixed(2);
    el.stageBadge.textContent = state.liquidAdded ? 'Stage 2: Liquid F' : 'Stage 1: Dry f_g';
    el.liquidBadge.textContent = state.liquidAdded ? getActiveLiquid().name : 'Dry';
    el.btnAddLiquid.textContent = state.liquidAdded ? '🧹 Dry Lens (Remove Liquid)' : '💧 Add Liquid Drops';
    el.btnAddLiquid.setAttribute('aria-pressed', String(state.liquidAdded));

    if (state.liquidAdded) {
      var F = state.hNeedle;
      var fl = F > fg + 0.1 ? (fg * F) / (fg - F) : NaN;
      var mu = isFinite(fl) ? 1 - (state.R / fl) : NaN;
      el.statF.textContent = F.toFixed(2);
      el.statFl.textContent = isFinite(fl) ? fl.toFixed(1) : '—';
      el.statMu.textContent = isFinite(mu) ? mu.toFixed(3) : '—';
    } else {
      el.statF.textContent = '—';
      el.statFl.textContent = '—';
      el.statMu.textContent = '—';
    }

    el.sagittaVal.textContent = state.sagittaMm.toFixed(2) + ' mm (' + (state.sagittaMm / 10).toFixed(3) + ' cm)';
    el.spheroRVal.textContent = computeSpheroR().toFixed(1) + ' cm';
    el.schematicWrap.innerHTML = renderSVG();
  }

  function drawAll() { drawStand(); drawParallax(); }

  function updateGuide() {
    var isHi = window.LabShell.getState().lang === 'hi';
    var rows = obsTable.getRows();
    var steps = [
      { done: state.hasLockedFg, text: isHi ? 'Stage 1: Dry lens ka f_g lock karein.' : 'Stage 1: Align zero parallax and Lock Dry f_g.' },
      { done: state.liquidAdded, text: isHi ? 'Lens ke neeche liquid drops daalein.' : 'Click "Add Liquid Drops" to form the plano-concave liquid lens.' },
      { done: state.liquidAdded && Math.abs(state.hNeedle - getTargetH()) < 0.5, text: isHi ? 'Needle upar karke combined F par zero parallax lagayein.' : 'Raise needle to combined F until zero parallax.' },
      { done: rows.length >= 1, text: isHi ? 'Trial log karke μ = 1 + R/|f_l| verify karein.' : 'Log trial to compute μ = 1 + R/|f_l|.' }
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
    return '<svg viewBox="0 0 360 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Liquid lens on plane mirror">' +
      '<rect x="80" y="96" width="200" height="10" fill="#94a3b8"/>' +
      '<ellipse cx="180" cy="78" rx="64" ry="12" fill="rgba(56,189,248,0.3)" stroke="#0284c7" stroke-width="2"/>' +
      '<line x1="115" y1="22" x2="180" y2="22" stroke="#dc2626" stroke-width="2.5"/>' +
      '<line x1="180" y1="22" x2="138" y2="78" stroke="#f59e0b" stroke-width="1.6"/>' +
      '<line x1="180" y1="22" x2="222" y2="78" stroke="#f59e0b" stroke-width="1.6"/>' +
      '<text x="180" y="16" text-anchor="middle" font-size="10">Needle (F)</text>' +
      '<text x="290" y="104" font-size="10">Mirror</text>' +
      '</svg>';
  }

  function openRecordModal() {
    window.RecordExporter.open({
      practicalId: 'PHY-B7',
      title: 'Refractive Index of a Liquid Using Convex Lens and Plane Mirror',
      aim: 'To find the refractive index of a liquid using a convex lens and a plane mirror.',
      apparatus: ['Convex lens', 'Plane mirror', 'Vertical stand & needle', 'Spherometer', 'Liquid sample'],
      formula: '1/f_l = 1/F − 1/f_g  |  μ = 1 + R / |f_l|  |  R = l²/(6h) + h/2',
      circuitSvg: renderSVG(),
      observationTableHtml: obsTable.toHTMLTable(),
      graphDataUrl: plotEngine.toDataURL('image/png'),
      resultHtml: '<p>Refractive index of ' + getActiveLiquid().name + ' determined via plano-concave liquid lens method.</p>',
      precautions: PRECAUTIONS_EN
    });
  }

  /* Pointer dragging */
  var dragging = false;
  el.standCanvas.addEventListener('pointerdown', function (e) { dragging = true; el.standCanvas.setPointerCapture(e.pointerId); dragNeedle(e); });
  el.standCanvas.addEventListener('pointermove', function (e) { if (dragging) dragNeedle(e); });
  el.standCanvas.addEventListener('pointerup', function () { dragging = false; });
  el.standCanvas.addEventListener('pointercancel', function () { dragging = false; });
  function dragNeedle(e) {
    var rect = el.standCanvas.getBoundingClientRect();
    state.hNeedle = Number(yToH(((e.clientY - rect.top) / rect.height) * 460).toFixed(1));
    updateUI(); drawAll(); updateGuide();
  }

  el.radiusSelect.addEventListener('change', function () { state.R = parseFloat(el.radiusSelect.value); state.hNeedle = Number(getTargetH().toFixed(1)); updateUI(); drawAll(); });
  el.liquidSelect.addEventListener('change', function () {
    state.liquidKey = el.liquidSelect.value;
    if (state.liquidKey === 'random') LIQUIDS.random.mu = Number((1.28 + Math.random() * 0.27).toFixed(2));
    updateUI(); drawAll();
  });
  el.btnNoise.addEventListener('click', function () { state.noiseEnabled = !state.noiseEnabled; el.btnNoise.setAttribute('aria-pressed', String(state.noiseEnabled)); updateUI(); drawAll(); });
  el.btnAddLiquid.addEventListener('click', function () {
    state.liquidAdded = !state.liquidAdded;
    state.hNeedle = Number(getTargetH().toFixed(1));
    updateUI(); drawAll(); updateGuide();
    window.LabShell.playSound(state.liquidAdded ? 'plug' : 'unplug');
  });
  el.btnAutoFocus.addEventListener('click', function () {
    state.hNeedle = Number(getTargetH().toFixed(1));
    updateUI(); drawAll(); updateGuide();
    window.LabShell.playSound('null');
  });
  el.btnLockFg.addEventListener('click', function () {
    state.lockedFg = state.liquidAdded ? getDryFg() : state.hNeedle;
    state.hasLockedFg = true;
    updateUI(); updateGuide();
    window.LabShell.toast('Locked dry f_g = ' + state.lockedFg.toFixed(2) + ' cm', 'success');
  });
  el.eyeSlider.addEventListener('input', function () { state.eyeShift = parseFloat(el.eyeSlider.value); drawParallax(); });
  el.sagittaSlider.addEventListener('input', function () { state.sagittaMm = parseFloat(el.sagittaSlider.value); updateUI(); });
  el.btnApplySpheroR.addEventListener('click', function () {
    state.R = Number(computeSpheroR().toFixed(1));
    window.LabShell.toast('Applied spherometer R = ' + state.R.toFixed(1) + ' cm', 'success');
    updateUI(); drawAll();
  });
  document.querySelectorAll('[data-h]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.hNeedle = Math.max(5, Math.min(80, Number((state.hNeedle + parseFloat(b.getAttribute('data-h'))).toFixed(1))));
      updateUI(); drawAll(); updateGuide();
    });
  });
  el.btnLogTrial.addEventListener('click', function () {
    if (!state.liquidAdded) { window.LabShell.toast('Add liquid drops first!', 'error'); return; }
    var fg = state.hasLockedFg ? state.lockedFg : getDryFg();
    var F = state.hNeedle;
    if (F <= fg + 0.2) { window.LabShell.toast('Combined F must be greater than f_g!', 'error'); return; }
    var fl = (fg * F) / (fg - F);
    var mu = 1 - (state.R / fl);
    obsTable.addRow({ liquid: getActiveLiquid().name, fg: fg, F: F, fl: fl, mu: mu });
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
