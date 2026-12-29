/* ============================================================================
   PHY-B4 — Concave Lens: Find Focal Length Using a Convex Lens
   CBSE Class 12 Virtual Practical Labs Suite | Zero-bundler classic script
   ============================================================================ */
(function () {
  'use strict';

  var VIVA_QUESTIONS = [
    {
      tag: 'Virtual Object',
      q: 'What is a virtual object in this experiment?',
      a: 'I₁ acts as a virtual object for the concave lens L₂ because rays converging toward I₁ are intercepted by L₂ before they actually meet.',
      qHi: 'Is experiment me virtual object kya hota hai?',
      aHi: 'I₁ concave lens L₂ ke liye virtual object ka kaam karti hai kyunki converging rays L₂ se pehle mil nahi paati.'
    },
    {
      tag: 'Sign',
      q: 'Why is the focal length of a concave lens negative?',
      a: 'Its principal focus lies on the side opposite to the direction of transmitted light (where diverging rays appear to meet when extended backward).',
      qHi: 'Concave lens ki focal length negative kyun hoti hai?',
      aHi: 'Kyunki iska principal focus incident light ki opposite direction (left side) me hota hai.'
    },
    {
      tag: 'Image',
      q: 'What type of image does a concave lens form for any real object?',
      a: 'Always virtual, erect, and diminished.',
      qHi: 'Real object ke liye concave lens hamesha kaisi image banata hai?',
      aHi: 'Hamesha virtual, erect (seedhi) aur diminished (chhoti).'
    },
    {
      tag: 'Guard',
      q: 'Why must L₂ be placed between L₁ and I₁ at distance u < |f₂|?',
      a: 'If u ≥ |f₂|, the diverging concave lens bends rays too far outward so they remain parallel or diverge and cannot form a real image I₂ on the bench.',
      qHi: 'L₂ ko I₁ ke itne kareeb (u < |f₂|) kyun rakhte hain?',
      aHi: 'Agar u ≥ |f₂| hoga to rays parallel ya diverge ho jayengi aur real image I₂ nahi banegi.'
    },
    {
      tag: 'Shift',
      q: 'What happens to image I₂ if the concave lens is moved closer to I₁?',
      a: 'u decreases, so the divergence is smaller and image I₂ shifts closer to I₁.',
      qHi: 'Agar concave lens ko I₁ ke aur paas laayein to I₂ kahan jayegi?',
      aHi: 'I₂ bhi I₁ ke paas khisak jayegi.'
    },
    {
      tag: 'Application',
      q: 'Which lens is used to correct myopia (nearsightedness)?',
      a: 'A concave (diverging) lens of negative power.',
      qHi: 'Myopia (nikat drishti dosh) ke liye kaun sa lens use hota hai?',
      aHi: 'Concave (diverging) lens.'
    }
  ];

  var PRECAUTIONS_EN = [
    'Keep u = x_I₁ − x_L₂ strictly less than |f₂| so real image I₂ forms on the bench.',
    'Do not disturb object O or convex lens L₁ after locking I₁.',
    'Ensure both lenses L₁ and L₂ are coaxial and vertical.'
  ];
  var PRECAUTIONS_HI = [
    'u = x_I₁ − x_L₂ ko |f₂| se kam rakhein taaki real image I₂ bane.',
    'I₁ lock karne ke baad O aur L₁ ko bilkul mat hilayein.',
    'Dono lenses ko ek hi horizontal axis (coaxial) par rakhein.'
  ];

  var state = {
    stage: 1,
    f1: 15,
    f2: -20,
    f2Select: '-20',
    xO: 10,
    xL1: 35,
    xI1: 72.5,
    xL2: 62,
    xI2: 83.2,
    diverging: false,
    lockedI1: false,
    noiseEnabled: false,
    eyeShift: 0
  };

  var el = {
    f1Select: document.getElementById('f1Select'),
    f2Select: document.getElementById('f2Select'),
    btnNoise: document.getElementById('btnNoise'),
    stage1Btn: document.getElementById('stage1Btn'),
    stage2Btn: document.getElementById('stage2Btn'),
    divergeAlert: document.getElementById('divergeAlert'),
    stageBadge: document.getElementById('stageBadge'),
    canvasHint: document.getElementById('canvasHint'),
    benchCanvas: document.getElementById('benchCanvas'),
    stage1Ctrls: document.getElementById('stage1Ctrls'),
    stage2Ctrls: document.getElementById('stage2Ctrls'),
    valO: document.getElementById('valO'),
    valL2: document.getElementById('valL2'),
    btnLockI1: document.getElementById('btnLockI1'),
    btnSafeU: document.getElementById('btnSafeU'),
    parallaxCanvas: document.getElementById('parallaxCanvas'),
    parallaxBadge: document.getElementById('parallaxBadge'),
    eyeSlider: document.getElementById('eyeSlider'),
    statusBadge: document.getElementById('statusBadge'),
    statL2: document.getElementById('statL2'),
    statI1: document.getElementById('statI1'),
    statI2: document.getElementById('statI2'),
    statU: document.getElementById('statU'),
    statV: document.getElementById('statV'),
    statF2: document.getElementById('statF2'),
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
     Two-Stage Optics Solver
     -------------------------------------------------------------------------- */
  function solveStage1() {
    var u1 = state.xO - state.xL1; // < 0
    if (Math.abs(u1) <= state.f1 + 0.5) {
      state.xI1 = 98;
      return;
    }
    var v1 = (u1 * state.f1) / (u1 + state.f1);
    state.xI1 = Math.min(95, state.xL1 + v1);
  }

  function solveStage2() {
    var u = state.xI1 - state.xL2; // virtual object > 0
    if (u <= 0.5 || u >= Math.abs(state.f2) - 0.1) {
      state.diverging = u >= Math.abs(state.f2) - 0.1;
      state.xI2 = Infinity;
      return;
    }
    state.diverging = false;
    var v = (u * state.f2) / (u + state.f2); // > u > 0
    if (state.noiseEnabled) {
      var s = Math.sin(state.xL2 * 13.7 + state.xI1 * 5.3) * 43758.5453;
      v *= 1 + (((s - Math.floor(s)) * 2 - 1) * 0.015);
    }
    state.xI2 = state.xL2 + v;
  }

  /* --------------------------------------------------------------------------
     Shared Components
     -------------------------------------------------------------------------- */
  var vivaDrawer = window.VivaDrawer.create({
    title: 'PHY-B4 Viva Voce — Concave Lens',
    questions: VIVA_QUESTIONS,
    onViewed: function (c) {
      if (c >= 3 && obsTable.getRows().length >= 2) window.LabShell.markMastered('phy-b04');
    }
  });

  var obsTable = window.ObsTable.create('#obsTableMount', {
    caption: 'Concave Lens Focal Length Trials',
    exportFilename: 'phy-b04-concave-lens.csv',
    emptyMessage: 'Place L₂ with u < |f₂| and tap "+ Log Trial (u, v, f₂)".',
    columns: [
      { key: 'l2', label: 'L₂', unit: 'cm', format: function (v) { return Number(v).toFixed(1); } },
      { key: 'i1', label: 'I₁', unit: 'cm', format: function (v) { return Number(v).toFixed(1); } },
      { key: 'i2', label: 'I₂', unit: 'cm', format: function (v) { return Number(v).toFixed(1); } },
      { key: 'u', label: 'u', unit: 'cm', format: function (v) { return '+' + Number(v).toFixed(1); } },
      { key: 'v', label: 'v', unit: 'cm', format: function (v) { return '+' + Number(v).toFixed(1); } },
      { key: 'f2', label: 'f₂', unit: 'cm', format: function (v) { return Number(v).toFixed(2); } }
    ],
    summaryFn: function (rows) {
      if (!rows.length) return [];
      var meanF = rows.reduce(function (a, r) { return a + r.f2; }, 0) / rows.length;
      return [{ label: 'Mean f₂', value: meanF.toFixed(2), unit: 'cm', highlight: true }];
    },
    onChange: function (rows) {
      el.readingCountBadge.textContent = rows.length + (rows.length === 1 ? ' trial' : ' trials');
      updatePlot(rows);
      updateGuide();
      if (rows.length >= 1) window.LabShell.markPracticed('phy-b04');
      if (rows.length >= 3) window.LabShell.markMastered('phy-b04');
    }
  });

  var plotEngine = window.PlotEngine.create('#plotMount', {
    title: '1/v vs 1/u (Concave Lens)',
    xLabel: '1/u',
    yLabel: '1/v',
    xUnit: 'cm⁻¹',
    yUnit: 'cm⁻¹',
    height: 260,
    showGrid: true,
    showLegend: false,
    series: []
  });

  window.LabShell.init({
    practicalId: 'phy-b04',
    code: 'PHY-B4',
    title: 'Concave Lens Focal Length',
    subject: 'physics',
    onViva: function () { vivaDrawer.open(); },
    onRecord: openRecordModal,
    onStateChange: function () { applyLanguage(); drawAll(); updateGuide(); }
  });

  function updatePlot(rows) {
    if (!rows.length) {
      el.meanFBadge.textContent = 'Mean f₂ = —';
      plotEngine.setData([]);
      return;
    }
    var meanF = rows.reduce(function (a, r) { return a + r.f2; }, 0) / rows.length;
    el.meanFBadge.textContent = 'Mean f₂ = ' + meanF.toFixed(2) + ' cm';
    var pts = rows.map(function (r) { return { x: 1 / r.u, y: 1 / r.v }; }).sort(function (a, b) { return a.x - b.x; });
    plotEngine.setData([{ name: 'Data', type: 'line-scatter', color: '#1d4ed8', pointRadius: 5, data: pts }]);
  }

  /* --------------------------------------------------------------------------
     Canvas Rendering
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

    var axisY = 200;
    ctx.strokeStyle = dark ? '#475569' : '#94a3b8';
    ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.moveTo(40, axisY); ctx.lineTo(920, axisY); ctx.stroke();
    ctx.setLineDash([]);

    // Wooden bench
    var railY = 315;
    ctx.fillStyle = dark ? '#3e2c1c' : '#9e6b3b';
    ctx.fillRect(35, railY, 890, 44);
    ctx.fillStyle = '#f8f5ee';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    for (var cm = 0; cm <= 100; cm += 5) {
      var sx = cmToX(cm);
      var m = cm % 10 === 0;
      ctx.strokeStyle = '#f8f5ee';
      ctx.lineWidth = m ? 1.8 : 1;
      ctx.beginPath(); ctx.moveTo(sx, railY); ctx.lineTo(sx, railY + (m ? 16 : 9)); ctx.stroke();
      if (m) ctx.fillText(String(cm), sx, railY + 30);
    }

    var xO = cmToX(state.xO), xL1 = cmToX(state.xL1), xI1 = cmToX(state.xI1), xL2 = cmToX(state.xL2);

    // O pin
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(xO, axisY); ctx.lineTo(xO, axisY - 52); ctx.stroke();
    ctx.fillStyle = dark ? '#fca5a5' : '#991b1b';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('O', xO, 386);

    // Convex Lens L1
    ctx.fillStyle = 'rgba(56,189,248,0.25)'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(xL1, axisY, 9, 72, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark ? '#7dd3fc' : '#0369a1';
    ctx.fillText('L₁', xL1, 386);

    // Virtual Object / Stage 1 Image I1
    ctx.save();
    if (state.stage === 2) ctx.setLineDash([4, 3]);
    ctx.strokeStyle = '#15803d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(xI1, axisY); ctx.lineTo(xI1, axisY + 46); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = dark ? '#4ade80' : '#15803d';
    ctx.fillText('I₁ (' + state.xI1.toFixed(0) + ')', xI1, 404);

    if (state.stage === 1) {
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(xO, axisY - 52); ctx.lineTo(xL1, axisY - 52); ctx.lineTo(xI1, axisY + 46);
      ctx.moveTo(xO, axisY - 52); ctx.lineTo(xL1, axisY); ctx.lineTo(xI1, axisY + 46);
      ctx.stroke();
    } else {
      // Concave Lens L2
      ctx.strokeStyle = '#6d28d9'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(xL2 - 8, axisY - 68); ctx.quadraticCurveTo(xL2 + 2, axisY, xL2 - 8, axisY + 68);
      ctx.lineTo(xL2 + 8, axisY + 68); ctx.quadraticCurveTo(xL2 - 2, axisY, xL2 + 8, axisY - 68);
      ctx.closePath(); ctx.stroke();
      ctx.fillStyle = dark ? '#c4b5fd' : '#5b21b6';
      ctx.fillText('L₂ (' + state.xL2.toFixed(0) + ')', xL2, 386);

      // Rays through L1 -> L2
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(xO, axisY - 52); ctx.lineTo(xL1, axisY - 52); ctx.lineTo(xL2, axisY - 26);
      ctx.stroke();

      if (state.diverging) {
        // Diverging rays!
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(xL2, axisY - 26); ctx.lineTo(910, axisY - 66);
        ctx.moveTo(xL2, axisY + 26); ctx.lineTo(910, axisY + 66);
        ctx.stroke();
      } else {
        var xI2 = cmToX(Math.min(98, state.xI2));
        ctx.strokeStyle = '#15803d'; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(xL2, axisY - 26); ctx.lineTo(xI2, axisY + 54);
        ctx.moveTo(xL2, axisY + 26); ctx.lineTo(xI2, axisY + 54);
        ctx.stroke();
        ctx.fillStyle = dark ? '#60a5fa' : '#1d4ed8';
        ctx.fillText('I₂ (' + state.xI2.toFixed(1) + ')', xI2, 386);
      }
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
    ctx.fillStyle = isDark() ? '#111827' : '#ffffff';
    ctx.fillRect(0, 0, W, H);

    var cx = W / 2;
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx, H - 10); ctx.lineTo(cx, 56); ctx.stroke();
    if (state.stage === 1) {
      ctx.strokeStyle = '#15803d'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(cx, 10); ctx.lineTo(cx, 58); ctx.stroke();
      ctx.fillStyle = '#15803d';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✓ STAGE 1: REAL IMAGE I₁ AT ' + state.xI1.toFixed(1) + ' cm', cx, H - 18);
    } else if (!state.diverging) {
      ctx.strokeStyle = '#15803d'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(cx, 10); ctx.lineTo(cx, 58); ctx.stroke();
      ctx.fillStyle = '#15803d';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✓ SHARP REAL IMAGE I₂', cx, H - 18);
    } else {
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NO REAL IMAGE (u ≥ |f₂|)', cx, H - 18);
    }
  }

  function updateUI() {
    el.valO.textContent = state.xO.toFixed(1) + ' cm';
    el.valL2.textContent = state.xL2.toFixed(1) + ' cm';
    el.statI1.textContent = state.xI1.toFixed(1);

    el.stage1Btn.classList.toggle('is-active', state.stage === 1);
    el.stage2Btn.classList.toggle('is-active', state.stage === 2);
    el.stage1Ctrls.classList.toggle('hidden', state.stage !== 1);
    el.stage2Ctrls.classList.toggle('hidden', state.stage !== 2);
    el.stageBadge.textContent = state.stage === 1 ? 'Stage 1: Lock I₁' : 'Stage 2: Measure I₂';

    if (state.stage === 2) {
      var u = state.xI1 - state.xL2;
      el.statL2.textContent = state.xL2.toFixed(1);
      el.statU.textContent = '+' + u.toFixed(1);
      if (state.diverging) {
        el.divergeAlert.classList.remove('hidden');
        el.divergeAlert.textContent = '⚠ Rays diverge / stay parallel (u ≥ |f₂|)! Move L₂ closer to I₁ to form a real image I₂.';
        el.statI2.textContent = '∞';
        el.statV.textContent = '∞';
        el.statF2.textContent = '—';
        el.statusBadge.textContent = 'DIVERGING';
      } else {
        el.divergeAlert.classList.add('hidden');
        var v = state.xI2 - state.xL2;
        var fCalc = (u * v) / (u - v);
        el.statI2.textContent = state.xI2.toFixed(1);
        el.statV.textContent = '+' + v.toFixed(1);
        el.statF2.textContent = fCalc.toFixed(2);
        el.statusBadge.textContent = 'Real I₂';
      }
    } else {
      el.divergeAlert.classList.add('hidden');
      el.statL2.textContent = '—';
      el.statI2.textContent = '—';
      el.statU.textContent = '—';
      el.statV.textContent = '—';
      el.statF2.textContent = '—';
    }
    el.schematicWrap.innerHTML = renderSVG();
  }

  function drawAll() { drawBench(); drawParallax(); }

  function updateGuide() {
    var isHi = window.LabShell.getState().lang === 'hi';
    var rows = obsTable.getRows();
    var steps = [
      { done: state.lockedI1, text: isHi ? 'Stage 1: Convex lens L₁ se I₁ banakar Lock karein.' : 'Stage 1: Form real image I₁ with L₁ and Lock I₁.' },
      { done: state.stage === 2, text: isHi ? 'Stage 2: Concave lens L₂ ko L₁ aur I₁ ke beech rakhein.' : 'Stage 2: Place concave lens L₂ between L₁ and I₁.' },
      { done: state.stage === 2 && !state.diverging, text: isHi ? 'u < |f₂| rakhein taaki real image I₂ bane.' : 'Keep u < |f₂| so rays converge to real image I₂.' },
      { done: rows.length >= 2, text: isHi ? 'Kam se kam 2 trials log karein (' + rows.length + '/2).' : 'Log at least 2 trials to verify negative f₂ (' + rows.length + '/2).' }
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
    return '<svg viewBox="0 0 400 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Concave lens virtual object diagram">' +
      '<line x1="20" y1="60" x2="380" y2="60" stroke="#94a3b8" stroke-dasharray="4 3"/>' +
      '<ellipse cx="110" cy="60" rx="6" ry="38" fill="rgba(56,189,248,0.25)" stroke="#0284c7" stroke-width="2"/>' +
      '<path d="M195,28 Q202,60 195,92 L207,92 Q200,60 207,28 Z" fill="rgba(109,40,217,0.2)" stroke="#6d28d9" stroke-width="2"/>' +
      '<line x1="265" y1="60" x2="265" y2="92" stroke="#15803d" stroke-dasharray="3 2" stroke-width="2"/>' +
      '<line x1="345" y1="60" x2="345" y2="96" stroke="#1d4ed8" stroke-width="2.5"/>' +
      '<text x="110" y="112" text-anchor="middle" font-size="10">L₁</text>' +
      '<text x="201" y="112" text-anchor="middle" font-size="10">L₂</text>' +
      '<text x="265" y="112" text-anchor="middle" font-size="10">I₁</text>' +
      '<text x="345" y="112" text-anchor="middle" font-size="10">I₂</text>' +
      '</svg>';
  }

  function openRecordModal() {
    window.RecordExporter.open({
      practicalId: 'PHY-B4',
      title: 'Concave Lens: Find Focal Length Using a Convex Lens',
      aim: 'To find the focal length of a concave lens using a convex lens on an optical bench.',
      apparatus: ['Optical bench (100 cm)', 'Convex lens L₁', 'Concave lens L₂', 'Object & image needles'],
      formula: '1/f₂ = 1/v − 1/u  |  f₂ = (u × v) / (u − v)  (< 0)',
      circuitSvg: renderSVG(),
      observationTableHtml: obsTable.toHTMLTable(),
      graphDataUrl: plotEngine.toDataURL('image/png'),
      resultHtml: '<p>Focal length of concave lens (negative): <strong>f₂ = ' + state.f2.toFixed(2) + ' cm</strong> (nominal).</p>',
      precautions: PRECAUTIONS_EN
    });
  }

  /* Pointer Dragging */
  var dragging = false;
  el.benchCanvas.addEventListener('pointerdown', function (e) { dragging = true; el.benchCanvas.setPointerCapture(e.pointerId); handleDrag(e); });
  el.benchCanvas.addEventListener('pointermove', function (e) { if (dragging) handleDrag(e); });
  el.benchCanvas.addEventListener('pointerup', function () { dragging = false; });
  el.benchCanvas.addEventListener('pointercancel', function () { dragging = false; });

  function handleDrag(e) {
    var rect = el.benchCanvas.getBoundingClientRect();
    var cm = xToCm(((e.clientX - rect.left) / rect.width) * 960);
    if (state.stage === 1) {
      state.xO = Math.max(2, Math.min(state.xL1 - state.f1 - 2, Number(cm.toFixed(1))));
      solveStage1();
    } else {
      state.xL2 = Math.max(state.xL1 + 3, Math.min(state.xI1 - 2, Number(cm.toFixed(1))));
      solveStage2();
    }
    updateUI(); drawAll(); updateGuide();
  }

  el.f1Select.addEventListener('change', function () { state.f1 = parseFloat(el.f1Select.value); solveStage1(); solveStage2(); updateUI(); drawAll(); });
  el.f2Select.addEventListener('change', function () {
    state.f2Select = el.f2Select.value;
    state.f2 = state.f2Select === 'random' ? -Number((10 + Math.random() * 20).toFixed(1)) : parseFloat(state.f2Select);
    solveStage2(); updateUI(); drawAll();
  });
  el.btnNoise.addEventListener('click', function () { state.noiseEnabled = !state.noiseEnabled; el.btnNoise.setAttribute('aria-pressed', String(state.noiseEnabled)); solveStage2(); updateUI(); });
  el.eyeSlider.addEventListener('input', function () { state.eyeShift = parseFloat(el.eyeSlider.value); drawParallax(); });

  el.stage1Btn.addEventListener('click', function () { state.stage = 1; updateUI(); drawAll(); });
  el.stage2Btn.addEventListener('click', function () {
    state.stage = 2; state.lockedI1 = true;
    var uNow = state.xI1 - state.xL2;
    if (uNow <= 0.5 || uNow >= Math.abs(state.f2) - 0.5) {
      state.xL2 = Math.max(state.xL1 + 3, state.xI1 - Math.abs(state.f2) * 0.5);
    }
    solveStage2(); updateUI(); drawAll(); updateGuide();
  });
  el.btnLockI1.addEventListener('click', function () {
    state.lockedI1 = true; state.stage = 2;
    state.xL2 = Math.max(state.xL1 + 3, state.xI1 - Math.abs(state.f2) * 0.5);
    solveStage2(); updateUI(); drawAll(); updateGuide();
    window.LabShell.playSound('plug');
  });
  el.btnSafeU.addEventListener('click', function () {
    state.xL2 = Math.max(state.xL1 + 3, state.xI1 - Math.abs(state.f2) * 0.5);
    solveStage2(); updateUI(); drawAll(); updateGuide();
    window.LabShell.playSound('null');
  });

  document.querySelectorAll('[data-obj]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.xO = Math.max(2, Math.min(state.xL1 - state.f1 - 2, Number((state.xO + parseFloat(b.getAttribute('data-obj'))).toFixed(1))));
      solveStage1(); updateUI(); drawAll();
    });
  });
  document.querySelectorAll('[data-l2]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.xL2 = Math.max(state.xL1 + 3, Math.min(state.xI1 - 2, Number((state.xL2 + parseFloat(b.getAttribute('data-l2'))).toFixed(1))));
      solveStage2(); updateUI(); drawAll(); updateGuide();
    });
  });

  el.btnLogReading.addEventListener('click', function () {
    if (state.stage !== 2) { window.LabShell.toast('Lock I₁ and switch to Stage 2 first!', 'error'); return; }
    if (state.diverging) { window.LabShell.toast('Cannot log — rays diverge (u ≥ |f₂|)!', 'error'); return; }
    var u = state.xI1 - state.xL2;
    var v = state.xI2 - state.xL2;
    var f2 = (u * v) / (u - v);
    obsTable.addRow({ l2: state.xL2, i1: state.xI1, i2: state.xI2, u: u, v: v, f2: f2 });
    window.LabShell.playSound('log');
    window.LabShell.toast('Logged f₂ = ' + f2.toFixed(2) + ' cm', 'success');
  });

  el.btnOpenViva.addEventListener('click', function () { vivaDrawer.open(); });
  el.btnOpenRecord.addEventListener('click', openRecordModal);

  solveStage1();
  solveStage2();
  applyLanguage();
  updateUI();
  drawAll();
  updateGuide();
})();
