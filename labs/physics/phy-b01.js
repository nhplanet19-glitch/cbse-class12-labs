/* ============================================================================
   PHY-B1 — Concave Mirror: Find v for Different u and Determine Focal Length
   Wave 3 Virtual Practical Lab | Powered by window.OpticsCore
   ============================================================================ */
(function () {
  'use strict';

  var PRACTICAL_ID = 'phy-b01';
  var OC = window.OpticsCore;

  var VIVA_QUESTIONS = [
    {
      tag: 'Sign Convention',
      q: 'What are the signs of u, v, and f for a real image formed by a concave mirror under New Cartesian convention?',
      qHi: 'New Cartesian convention ke according concave mirror ke real image ke liye u, v aur f ke signs kya hote hain?',
      a: 'All three are negative (u < 0, v < 0, f < 0) because the object, real image, and focus all lie in front of the mirror against the direction of incident light.',
      aHi: 'Teeno negative (u < 0, v < 0, f < 0) hote hain kyunki object, real image aur focus teeno mirror ke saamne hote hain.'
    },
    {
      tag: 'Parallax',
      q: 'What is parallax, and how do you know it has been completely removed?',
      qHi: 'Parallax kya hota hai aur kaise pata chalta hai ki parallax khatam ho gaya hai?',
      a: 'Parallax is the apparent relative shift between the tip of the inverted real image and the image needle when the eye moves sideways. When both tips stay together regardless of eye motion, parallax is removed.',
      aHi: 'Aankh ko daayein-baayein hilane par real image aur image needle ki nok ke beech apparent shift ko parallax kehte hain. Dono nok saath hilein to parallax khatam hai.'
    },
    {
      tag: 'Index Correction',
      q: 'Why is index correction applied in optical bench experiments?',
      qHi: 'Optical bench experiments mein index correction kyun lagaya jaata hai?',
      a: 'The scale reading on the upright base often differs from the actual horizontal distance between the needle tip and mirror pole; index correction e = d_actual − d_scale removes this offset.',
      aHi: 'Scale reading aur needle tip se mirror pole ki asli doori mein thoda antar ho sakta hai; e = d_actual − d_scale se yeh error hat jaata hai.'
    },
    {
      tag: 'Virtual Image',
      q: 'Why does no real image form when the object pin is placed between pole P and focus F?',
      qHi: 'Object pin ko pole P aur focus F ke beech rakhne par real image kyun nahi banti?',
      a: 'When |u| < |f|, reflected rays diverge after striking the concave mirror and appear to meet behind the mirror, forming a virtual, erect, and magnified image.',
      aHi: '|u| < |f| hone par reflected rays diverge karti hain aur mirror ke peeche virtual, erect aur badi image banti hai.'
    },
    {
      tag: 'Rough f',
      q: 'How is the approximate (rough) focal length of a concave mirror found quickly?',
      qHi: 'Concave mirror ki rough focal length jaldi se kaise nikalte hain?',
      a: 'By focusing rays from a distant object (like a tree or window) onto a screen. The distance from the mirror pole to the sharp inverted image gives the rough focal length.',
      aHi: 'Door ki kisi cheez (jaise ped/khidki) ki sharp image screen par bana kar mirror se screen ki doori rough focal length hoti hai.'
    },
    {
      tag: 'Graph',
      q: 'How do you find focal length f from the |u| vs |v| curve?',
      qHi: '|u| vs |v| graph se focal length f kaise nikalte hain?',
      a: 'Draw a 45° line (|u| = |v|) from the origin to intersect the hyperbola at point (2|f|, 2|f|). Half of either coordinate gives the magnitude of focal length |f|.',
      aHi: 'Origin se 45° ki line kheench kar curve ke intersection point (2|f|, 2|f|) ka aadha karne par |f| milta hai.'
    }
  ];

  var PRECAUTIONS = {
    en: [
      'Tips of object needle O, image needle I, and pole of mirror M must lie at the same horizontal height.',
      'Apply index correction e between needle tips and the optical bench scale.',
      'Remove parallax strictly at eye-level (~25 cm distance) before logging v.'
    ],
    hi: [
      'Object pin O, image needle I aur mirror M ka pole ek hi horizontal level par rakhein.',
      'Scale reading mein index correction e zaroor apply karein.',
      'Parallax ko ~25 cm ki doori par eye-level se completely remove karein.'
    ]
  };

  var state = {
    fTrue: -15.0,
    mirrorCm: 80.0,
    objCm: 45.0,      // u = 45 - 80 = -35 cm
    imgNeedleCm: 53.8,
    activeUpright: 'object', // 'object' | 'image' | 'mirror'
    roughMode: false,
    noiseEnabled: false,
    activeNoise: 1.0,
    indexErr: 0.0,
    eyeOffset: 0.0,
    plotMode: 'uv',   // 'uv' | 'inv'
    draggingId: null,
    hasOpenedViva: false,
    hasOpenedRecord: false,
    layout: null
  };

  var el = {};
  var benchCanvas, benchCtx, parallaxCanvas, obsTable = null, plot = null, vivaDrawer = null;

  function rerollNoise() {
    state.activeNoise = state.noiseEnabled ? (1 + (Math.random() * 2 - 1) * 0.015) : 1.0;
  }

  function getOptics() {
    // New Cartesian: origin at mirror pole, incident light travels +x
    var uRaw = state.objCm - state.mirrorCm; // negative for real object
    var u = OC.applyIndexCorr(uRaw, state.indexErr);
    var fEff = state.fTrue * state.activeNoise;
    var sol = OC.solveMirror(u, fEff);
    var imgCm = sol.isAtFocus ? NaN : (state.mirrorCm + sol.v);
    var deltaCm = isFinite(imgCm) ? (state.imgNeedleCm - imgCm) : NaN;
    return { uRaw: uRaw, u: u, sol: sol, imgCm: imgCm, deltaCm: deltaCm, fEff: fEff };
  }

  function cacheDom() {
    el.mirrorPreset = document.getElementById('mirrorPreset');
    el.btnRoughMode = document.getElementById('btnRoughMode');
    el.btnNoise = document.getElementById('btnNoise');
    el.zoneBadge = document.getElementById('zoneBadge');
    el.lblObjPos = document.getElementById('lblObjPos');
    el.lblImgPos = document.getElementById('lblImgPos');
    el.lblMirPos = document.getElementById('lblMirPos');
    el.activeUprightLbl = document.getElementById('activeUprightLbl');
    el.activeUprightVal = document.getElementById('activeUprightVal');
    el.virtualBanner = document.getElementById('virtualBanner');
    el.parallaxBadge = document.getElementById('parallaxBadge');
    el.eyeSlider = document.getElementById('eyeSlider');
    el.natureBadge = document.getElementById('natureBadge');
    el.indexErrSelect = document.getElementById('indexErrSelect');
    el.btnSnapNull = document.getElementById('btnSnapNull');
    el.statU = document.getElementById('statU');
    el.statV = document.getElementById('statV');
    el.statF = document.getElementById('statF');
    el.statM = document.getElementById('statM');
    el.statInvU = document.getElementById('statInvU');
    el.statInvV = document.getElementById('statInvV');
    el.btnLogReading = document.getElementById('btnLogReading');
    el.btnOpenViva = document.getElementById('btnOpenViva');
    el.btnOpenRecord = document.getElementById('btnOpenRecord');
    el.obsTableMount = document.getElementById('obsTableMount');
    el.readingCountBadge = document.getElementById('readingCountBadge');
    el.guideList = document.getElementById('guideList');
    el.guideProgressBadge = document.getElementById('guideProgressBadge');
    el.tabPlotUV = document.getElementById('tabPlotUV');
    el.tabPlotInv = document.getElementById('tabPlotInv');
    el.plotMount = document.getElementById('plotMount');
    el.theorySummary = document.getElementById('theorySummary');
    el.circuitMiniWrap = document.getElementById('circuitMiniWrap');
    el.precautionsList = document.getElementById('precautionsList');

    benchCanvas = document.getElementById('benchCanvas');
    benchCtx = benchCanvas.getContext('2d');
    parallaxCanvas = document.getElementById('parallaxCanvas');
  }

  function initSharedModules() {
    window.LabShell.init({
      practicalId: PRACTICAL_ID,
      code: 'PHY-B1',
      title: 'Concave Mirror: Focal Length (u–v)',
      subject: 'Physics',
      backHref: '../../index.html',
      defaultMode: 'guided',
      defaultLang: 'en',
      onViva: openViva,
      onRecord: openRecord,
      onStateChange: function (s) {
        applyLanguage(s.lang);
        if (vivaDrawer && typeof vivaDrawer.setLang === 'function') vivaDrawer.setLang(s.lang);
        updateAll();
        renderPlot();
      }
    });

    vivaDrawer = window.VivaDrawer.create({
      title: 'PHY-B1 Viva Voce Examiner',
      subtitle: '6 CBSE External Examiner Q&As — Concave Mirror',
      practicalId: PRACTICAL_ID,
      questions: VIVA_QUESTIONS,
      onOpen: function () { state.hasOpenedViva = true; checkMastery(); },
      onViewed: checkMastery
    });

    obsTable = window.ObsTable.create(el.obsTableMount, {
      caption: 'Concave Mirror Observations (New Cartesian)',
      exportFilename: 'phy-b01-concave-mirror.csv',
      allowDelete: true,
      allowClear: true,
      emptyMessage: 'Remove parallax for O beyond F and tap "+ Log Reading".',
      columns: [
        { key: 'O', label: 'O', unit: 'cm' },
        { key: 'M', label: 'M', unit: 'cm' },
        { key: 'I', label: 'I', unit: 'cm' },
        { key: 'u', label: 'u', unit: 'cm' },
        { key: 'v', label: 'v', unit: 'cm' },
        { key: 'invU', label: '1/u' },
        { key: 'invV', label: '1/v' },
        { key: 'f', label: 'f', unit: 'cm' }
      ],
      summaryFn: function (rows) {
        var valid = rows.filter(function (r) { return isFinite(Number(r.f)) && Number(r.f) < 0; });
        if (!valid.length) return [];
        var meanF = valid.reduce(function (a, r) { return a + Number(r.f); }, 0) / valid.length;
        var out = [{ label: 'Mean f', value: meanF.toFixed(2), unit: 'cm', highlight: true }];
        if (window.LabShell.getState().mode === 'guided' || rows.length >= 3) {
          var errPct = Math.abs(meanF - state.fTrue) / Math.abs(state.fTrue) * 100;
          out.push({ label: 'True f', value: state.fTrue.toFixed(1), unit: 'cm' });
          out.push({ label: '% Error', value: errPct.toFixed(2), unit: '%' });
        }
        return out;
      },
      onChange: function (rows) {
        el.readingCountBadge.textContent = rows.length + (rows.length === 1 ? ' reading' : ' readings');
        updateGuidedChecklist();
        renderPlot();
        checkMastery();
      }
    });

    plot = window.PlotEngine.create(el.plotMount, {
      title: '|u| vs |v| Curve',
      xLabel: '|u|', yLabel: '|v|', xUnit: 'cm', yUnit: 'cm',
      showGrid: true, showLegend: true, series: [], refLines: []
    });
  }

  function checkMastery() {
    var rows = obsTable ? obsTable.getRows() : [];
    if (rows.length >= 1) window.LabShell.markPracticed(PRACTICAL_ID);
    if (rows.length >= 3 && (state.hasOpenedViva || state.hasOpenedRecord || rows.length >= 4)) {
      window.LabShell.markMastered(PRACTICAL_ID);
    }
  }

  function setUprightValue(id, val) {
    val = OC.round(OC.clamp(val, 2, 98), 1);
    if (id === 'object') state.objCm = Math.min(val, state.mirrorCm - 2);
    else if (id === 'image') state.imgNeedleCm = val;
    else if (id === 'mirror') state.mirrorCm = Math.max(val, state.objCm + 2);
  }

  function getActiveValue() {
    if (state.activeUpright === 'object') return state.objCm;
    if (state.activeUpright === 'image') return state.imgNeedleCm;
    return state.mirrorCm;
  }

  function updateAll() {
    var info = getOptics();
    el.lblObjPos.textContent = state.objCm.toFixed(1) + ' cm';
    el.lblImgPos.textContent = state.imgNeedleCm.toFixed(1) + ' cm';
    el.lblMirPos.textContent = state.mirrorCm.toFixed(1) + ' cm';
    el.activeUprightLbl.textContent = state.activeUpright === 'object' ? 'O =' : (state.activeUpright === 'image' ? 'I =' : 'M =');
    el.activeUprightVal.textContent = getActiveValue().toFixed(1) + ' cm';

    document.querySelectorAll('.upright-btn[data-upright]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.upright === state.activeUpright ? 'true' : 'false');
    });

    el.zoneBadge.textContent = state.roughMode ? 'Distant Object (≈F)' : info.sol.zone;
    el.natureBadge.textContent = state.roughMode ? 'Real at F' : info.sol.nature;
    el.virtualBanner.classList.toggle('hidden', state.roughMode || !info.sol.isVirtual);

    el.statU.textContent = state.roughMode ? '−∞' : info.u.toFixed(1);
    if (state.roughMode) {
      el.statV.textContent = state.fTrue.toFixed(1);
      el.statF.textContent = state.fTrue.toFixed(1);
      el.statM.textContent = '≈0';
      el.statInvU.textContent = '0.000';
      el.statInvV.textContent = (1 / state.fTrue).toFixed(3);
      el.parallaxBadge.textContent = 'Rough f ≈ ' + Math.abs(state.fTrue).toFixed(1) + ' cm';
    } else if (info.sol.isAtFocus) {
      el.statV.textContent = '∞'; el.statF.textContent = '—'; el.statM.textContent = '∞';
      el.statInvU.textContent = (1 / info.u).toFixed(3); el.statInvV.textContent = '0.000';
      el.parallaxBadge.textContent = 'At Focus';
    } else {
      el.statV.textContent = info.sol.v.toFixed(1);
      el.statF.textContent = info.sol.fCheck.toFixed(1);
      el.statM.textContent = info.sol.m.toFixed(2);
      el.statInvU.textContent = (1 / info.u).toFixed(3);
      el.statInvV.textContent = (1 / info.sol.v).toFixed(3);
      el.parallaxBadge.textContent = info.sol.isVirtual
        ? 'Virtual Image'
        : ('Δx = ' + (info.deltaCm >= 0 ? '+' : '') + info.deltaCm.toFixed(1) + ' cm');
    }

    renderBench();
    OC.drawParallaxView(parallaxCanvas, {
      eyeOffset: state.eyeOffset,
      deltaCm: (state.roughMode || info.sol.isVirtual || !isFinite(info.deltaCm)) ? 0 : info.deltaCm,
      toleranceCm: 0.4,
      width: 320,
      height: 160,
      showEyeLabel: true
    });
    updateGuidedChecklist();
  }

  function renderBench() {
    var W = 960, H = 400;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (benchCanvas.width !== Math.round(W * dpr) || benchCanvas.height !== Math.round(H * dpr)) {
      benchCanvas.width = Math.round(W * dpr);
      benchCanvas.height = Math.round(H * dpr);
    }
    benchCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var layout = OC.createBenchLayout(W, H, { minCm: 0, maxCm: 100 });
    state.layout = layout;
    OC.drawBench(benchCtx, layout, { showGrid: true });

    var ctx = benchCtx;
    var info = getOptics();
    var mX = layout.cmToX(state.mirrorCm);
    var axisY = layout.axisY;

    // Focus F and Center of Curvature C ticks
    var fCm = state.mirrorCm + state.fTrue;
    var cCm = state.mirrorCm + 2 * state.fTrue;
    [[fCm, 'F'], [cCm, 'C']].forEach(function (pt) {
      if (pt[0] >= 0 && pt[0] <= 100) {
        var px = layout.cmToX(pt[0]);
        ctx.fillStyle = '#b45309';
        ctx.beginPath(); ctx.arc(px, axisY, 4, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 11px JetBrains Mono, monospace'; ctx.textAlign = 'center';
        ctx.fillText(pt[1], px, axisY + 18);
      }
    });

    if (state.roughMode) {
      // Parallel rays from distant object focusing at F
      var fX = layout.cmToX(fCm);
      [-46, 46].forEach(function (dy) {
        OC.drawArrowRay(ctx, layout.benchLeft, axisY + dy, mX, axisY + dy, { color: '#ef4444', lineWidth: 2.2 });
        OC.drawArrowRay(ctx, mX, axisY + dy, fX, axisY, { color: '#2563eb', lineWidth: 2.2 });
      });
      OC.drawMirrorElement(ctx, layout, state.mirrorCm, state.fTrue, { halfHeight: 82, facingLeft: true, label: 'M' });
      OC.drawPinUpright(ctx, layout, fCm, { height: 48, inverted: true, color: '#15803d', label: 'Screen (F)' });
      return;
    }

    // Standard 3-ray concave mirror diagram
    var oX = layout.cmToX(state.objCm);
    var objH = 56;
    var oTipY = axisY - objH;

    if (!info.sol.isVirtual && isFinite(info.imgCm) && info.imgCm >= 0 && info.imgCm <= 100) {
      var iX = layout.cmToX(info.imgCm);
      var iH = OC.clamp(Math.abs(info.sol.m) * objH, 20, 90);
      var iTipY = axisY + iH;
      var fX2 = layout.cmToX(fCm);

      // Ray 1: Parallel to axis -> through F
      OC.drawArrowRay(ctx, oX, oTipY, mX, oTipY, { color: '#dc2626', lineWidth: 2 });
      OC.drawArrowRay(ctx, mX, oTipY, iX, iTipY, { color: '#dc2626', lineWidth: 2 });
      // Ray 2: To pole P -> symmetric reflection
      OC.drawArrowRay(ctx, oX, oTipY, mX, axisY, { color: '#2563eb', lineWidth: 1.8 });
      OC.drawArrowRay(ctx, mX, axisY, iX, iTipY, { color: '#2563eb', lineWidth: 1.8 });
      // Ray 3: Through F -> parallel (subtle)
      if (fX2 > layout.benchLeft && fX2 < mX) {
        OC.drawArrowRay(ctx, oX, oTipY, mX, iTipY, { color: '#059669', lineWidth: 1.5, dashed: true });
      }
      // Real inverted image ghost
      ctx.save();
      ctx.globalAlpha = 0.65;
      OC.drawPinUpright(ctx, layout, info.imgCm, { height: iH, inverted: true, color: '#059669', label: 'I (img)' });
      ctx.restore();
    } else if (info.sol.isVirtual) {
      // Diverging reflected rays with virtual extension behind mirror
      OC.drawArrowRay(ctx, oX, oTipY, mX, oTipY, { color: '#dc2626', lineWidth: 2 });
      OC.drawArrowRay(ctx, mX, oTipY, layout.benchLeft, oTipY + 60, { color: '#dc2626', lineWidth: 1.8 });
      OC.drawArrowRay(ctx, mX, oTipY, Math.min(layout.benchRight, mX + 90), oTipY - 38, { color: '#dc2626', lineWidth: 1.5, dashed: true, arrow: false });
    }

    OC.drawMirrorElement(ctx, layout, state.mirrorCm, state.fTrue, { halfHeight: 82, facingLeft: true, label: 'M' });
    OC.drawPinUpright(ctx, layout, state.objCm, { height: objH, inverted: false, color: '#dc2626', label: 'O' });
    OC.drawPinUpright(ctx, layout, state.imgNeedleCm, { height: 58, inverted: false, color: '#1d4ed8', label: 'I (pin)' });
  }

  function renderPlot() {
    if (!plot) return;
    var rows = obsTable ? obsTable.getRows() : [];
    var isDark = window.LabShell.getState().theme === 'dark';
    var fMag = Math.abs(state.fTrue);

    if (state.plotMode === 'uv') {
      var curve = [];
      for (var um = fMag + 3; um <= 75; um += 2) {
        var vm = (um * fMag) / (um - fMag);
        if (vm > 0 && vm <= 85) curve.push({ x: um, y: vm });
      }
      var pts = rows.map(function (r) {
        return { x: Math.abs(Number(r.u)), y: Math.abs(Number(r.v)) };
      }).filter(function (p) { return isFinite(p.x) && isFinite(p.y); });

      plot.setConfig({
        title: '|u| vs |v| (2|f| = ' + (2 * fMag).toFixed(1) + ' cm)',
        xLabel: '|u|', yLabel: '|v|', xUnit: 'cm', yUnit: 'cm',
        xRange: [0, 80], yRange: [0, 80]
      });
      plot.setData([
        { name: 'Mirror Curve', color: '#b45309', type: 'dashed', data: curve, lineWidth: 2 },
        { name: '45° Line', color: '#64748b', type: 'dashed', data: [{ x: 0, y: 0 }, { x: 80, y: 80 }], lineWidth: 1.5 },
        { name: 'Logged', color: isDark ? '#60a5fa' : '#1d4ed8', type: 'scatter', data: pts, pointRadius: 6 }
      ], []);
    } else {
      var line = [{ x: -1 / fMag, y: 0 }, { x: 0, y: -1 / fMag }];
      var iPts = rows.map(function (r) {
        return { x: Number(r.invU), y: Number(r.invV) };
      }).filter(function (p) { return isFinite(p.x) && isFinite(p.y); });
      var lim = (1 / fMag) * 1.25;
      plot.setConfig({
        title: '1/v vs 1/u (Intercept = 1/f)',
        xLabel: '1/u', yLabel: '1/v', xUnit: 'cm⁻¹', yUnit: 'cm⁻¹',
        xRange: [-lim, 0.005], yRange: [-lim, 0.005]
      });
      plot.setData([
        { name: 'Theory Line', color: '#b45309', type: 'dashed', data: line, lineWidth: 2 },
        { name: 'Logged', color: isDark ? '#60a5fa' : '#1d4ed8', type: 'scatter', data: iPts, pointRadius: 6 }
      ], []);
    }
  }

  function updateGuidedChecklist() {
    var lang = window.LabShell.getState().lang;
    var rows = obsTable ? obsTable.getRows() : [];
    var info = getOptics();
    var aligned = !info.sol.isVirtual && isFinite(info.deltaCm) && Math.abs(info.deltaCm) <= 0.5;
    var steps = [
      { done: !info.sol.isVirtual, en: 'Place Object Pin O beyond F (try O = 45 cm, M = 80 cm).', hi: 'Object Pin O ko F ke baahar rakhein (O = 45, M = 80 cm).' },
      { done: aligned || rows.length >= 1, en: 'Slide Image Needle I (or tap "Align I") to remove parallax (Δx ≈ 0).', hi: 'Parallax hatane ke liye Image Needle I ko image par set karein.' },
      { done: rows.length >= 1, en: 'Tap "+ Log Reading" to capture (u, v, f).', hi: '"+ Log Reading" dabayein aur (u, v, f) darj karein.' },
      { done: rows.length >= 3, en: 'Log ≥ 3 positions of O and inspect |u| vs |v| & 1/v vs 1/u graphs.', hi: 'O ki ≥ 3 positions log karein aur graphs dekhein.' }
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
      ? 'Concave mirror ke liye New Cartesian mirror formula 1/f = 1/v + 1/u hota hai. Real image ke liye u, v aur f teeno negative hote hain.'
      : 'For a spherical concave mirror, the focal length obeys the New Cartesian mirror formula 1/f = 1/v + 1/u. For real images formed in front of the mirror, u, v, and f are all negative.';
    el.precautionsList.innerHTML = (PRECAUTIONS[lang] || PRECAUTIONS.en).map(function (t) { return '<li>' + t + '</li>'; }).join('');
  }

  function getCircuitSvgMarkup() {
    return (
      '<svg viewBox="0 0 440 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Concave Mirror Ray Diagram">' +
      '  <rect x="2" y="2" width="436" height="146" rx="8" fill="#faf8f3" stroke="#d9d4c7" stroke-width="1.5"/>' +
      '  <line x1="25" y1="75" x2="395" y2="75" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5 4"/>' +
      '  <path d="M360 22 Q390 75 360 128" fill="none" stroke="#1d4ed8" stroke-width="4"/>' +
      '  <line x1="120" y1="75" x2="120" y2="38" stroke="#dc2626" stroke-width="2.5"/>' +
      '  <line x1="120" y1="38" x2="375" y2="38" stroke="#dc2626" stroke-width="1.6"/>' +
      '  <line x1="375" y1="38" x2="210" y2="108" stroke="#dc2626" stroke-width="1.6"/>' +
      '  <line x1="120" y1="38" x2="375" y2="75" stroke="#2563eb" stroke-width="1.5"/>' +
      '  <line x1="375" y1="75" x2="210" y2="108" stroke="#2563eb" stroke-width="1.5"/>' +
      '  <line x1="210" y1="75" x2="210" y2="108" stroke="#059669" stroke-width="2.5"/>' +
      '  <text x="120" y="32" text-anchor="middle" fill="#dc2626" font-size="10" font-weight="bold">O</text>' +
      '  <text x="210" y="122" text-anchor="middle" fill="#059669" font-size="10" font-weight="bold">I</text>' +
      '  <text x="382" y="79" fill="#1d4ed8" font-size="10" font-weight="bold">P</text>' +
      '</svg>'
    );
  }

  function openViva() { state.hasOpenedViva = true; vivaDrawer.open(); checkMastery(); }

  function openRecord() {
    state.hasOpenedRecord = true;
    var rows = obsTable ? obsTable.getRows() : [];
    var meanF = rows.length ? rows.reduce(function (a, r) { return a + Number(r.f); }, 0) / rows.length : null;
    window.RecordExporter.open({
      practicalId: PRACTICAL_ID,
      title: 'PHY-B1: Find Value of v for Different u for a Concave Mirror and Determine Focal Length',
      aim: 'To find the value of v for different values of u in case of a concave mirror and to find the focal length.',
      apparatus: ['Optical bench (0–100 cm scale)', 'Concave mirror with holder', 'Two optical needles (object O & image I)', 'Metre scale / index needle'],
      theoryHtml: '<p>From the mirror formula <code>1/f = 1/v + 1/u</code>, the focal length is <code>f = (u × v) / (u + v)</code>. Under New Cartesian convention, real objects and real images in front of the concave mirror have negative signs (<code>u &lt; 0, v &lt; 0, f &lt; 0</code>).</p>',
      formula: '1/f = 1/v + 1/u   |   f = (u × v) / (u + v)   |   m = −v / u',
      circuitSvg: getCircuitSvgMarkup(),
      observationTableHtml: obsTable ? obsTable.toHTMLTable() : '',
      graphDataUrl: plot ? plot.toDataURL('image/png') : '',
      graphCaption: state.plotMode === 'uv' ? 'Figure: |u| vs |v| Curve' : 'Figure: 1/v vs 1/u Straight Line',
      calculationHtml: meanF !== null ? '<p>Mean Focal Length: <strong>f = ' + meanF.toFixed(2) + ' cm</strong></p>' : '<p>Log readings to populate calculations.</p>',
      resultHtml: meanF !== null ? '<p>The focal length of the concave mirror is <strong>f = ' + meanF.toFixed(2) + ' cm</strong>.</p>' : '<p>Pending observations.</p>',
      precautions: PRECAUTIONS.en,
      sourcesOfError: ['Index error between needle tips and mirror pole.', 'Residual parallax while setting image needle.', 'Non-coaxial alignment of uprights.'],
      filename: 'PHY-B1-Concave-Mirror-Record.html'
    });
    checkMastery();
  }

  function bindEvents() {
    el.mirrorPreset.addEventListener('change', function () {
      state.fTrue = el.mirrorPreset.value === 'random'
        ? -Math.round((10 + Math.random() * 15) * 2) / 2
        : Number(el.mirrorPreset.value);
      if (obsTable && obsTable.getRows().length) obsTable.clear();
      var info = getOptics();
      if (!info.sol.isVirtual && isFinite(info.imgCm)) state.imgNeedleCm = OC.round(OC.clamp(info.imgCm, 2, 98), 1);
      updateAll();
      renderPlot();
    });

    el.btnRoughMode.addEventListener('click', function () {
      state.roughMode = !state.roughMode;
      el.btnRoughMode.setAttribute('aria-pressed', state.roughMode ? 'true' : 'false');
      window.LabShell.playSound('click');
      updateAll();
    });

    el.btnNoise.addEventListener('click', function () {
      state.noiseEnabled = !state.noiseEnabled;
      el.btnNoise.setAttribute('aria-pressed', state.noiseEnabled ? 'true' : 'false');
      rerollNoise();
      updateAll();
    });

    el.indexErrSelect.addEventListener('change', function () { state.indexErr = Number(this.value); updateAll(); });
    el.eyeSlider.addEventListener('input', function () { state.eyeOffset = Number(this.value); updateAll(); });

    document.querySelectorAll('.upright-btn[data-upright]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.activeUpright = this.dataset.upright;
        window.LabShell.playSound('click');
        updateAll();
      });
    });

    document.querySelectorAll('.step-btn[data-step]').forEach(function (b) {
      b.addEventListener('click', function () {
        setUprightValue(state.activeUpright, getActiveValue() + Number(this.dataset.step));
        window.LabShell.playSound('tap');
        updateAll();
      });
    });

    el.btnSnapNull.addEventListener('click', function () {
      var info = getOptics();
      if (info.sol.isVirtual || !isFinite(info.imgCm)) {
        window.LabShell.playSound('error');
        window.LabShell.toast('Move Object Pin O beyond F first.', 'warn');
        return;
      }
      state.imgNeedleCm = OC.round(OC.clamp(info.imgCm, 2, 98), 1);
      window.LabShell.playSound('null');
      window.LabShell.toast('Image needle I aligned (Δx = 0.0 cm)', 'success');
      updateAll();
    });

    el.btnLogReading.addEventListener('click', function () {
      var info = getOptics();
      if (state.roughMode || info.sol.isVirtual || !isFinite(info.imgCm)) {
        window.LabShell.playSound('error');
        window.LabShell.toast('Exit rough mode and place O beyond F.', 'warn');
        return;
      }
      var vMeas = OC.applyIndexCorr(state.imgNeedleCm - state.mirrorCm, state.indexErr);
      var fCalc = (info.u * vMeas) / (info.u + vMeas);
      obsTable.addRow({
        O: state.objCm.toFixed(1),
        M: state.mirrorCm.toFixed(1),
        I: state.imgNeedleCm.toFixed(1),
        u: info.u.toFixed(1),
        v: vMeas.toFixed(1),
        invU: (1 / info.u).toFixed(3),
        invV: (1 / vMeas).toFixed(3),
        f: fCalc.toFixed(2)
      });
      window.LabShell.playSound('log');
      rerollNoise();
      updateAll();
      renderPlot();
      checkMastery();
    });

    el.btnOpenViva.addEventListener('click', openViva);
    el.btnOpenRecord.addEventListener('click', openRecord);

    el.tabPlotUV.addEventListener('click', function () {
      state.plotMode = 'uv';
      el.tabPlotUV.classList.add('is-active'); el.tabPlotInv.classList.remove('is-active');
      renderPlot();
    });
    el.tabPlotInv.addEventListener('click', function () {
      state.plotMode = 'inv';
      el.tabPlotInv.classList.add('is-active'); el.tabPlotUV.classList.remove('is-active');
      renderPlot();
    });

    benchCanvas.addEventListener('pointerdown', function (e) {
      if (!state.layout) return;
      e.preventDefault();
      var rect = benchCanvas.getBoundingClientRect();
      var px = ((e.clientX - rect.left) / rect.width) * 960;
      var py = ((e.clientY - rect.top) / rect.height) * 400;
      var hit = OC.hitTestUpright(px, py, state.layout, [
        { id: 'object', cm: state.objCm },
        { id: 'image', cm: state.imgNeedleCm },
        { id: 'mirror', cm: state.mirrorCm }
      ], 34);
      state.draggingId = hit ? hit.id : state.activeUpright;
      state.activeUpright = state.draggingId;
      try { benchCanvas.setPointerCapture(e.pointerId); } catch (_) {}
      setUprightValue(state.draggingId, state.layout.xToCm(px));
      updateAll();
    });
    benchCanvas.addEventListener('pointermove', function (e) {
      if (!state.draggingId || !state.layout) return;
      e.preventDefault();
      var rect = benchCanvas.getBoundingClientRect();
      var px = ((e.clientX - rect.left) / rect.width) * 960;
      setUprightValue(state.draggingId, state.layout.xToCm(px));
      updateAll();
    });
    function endDrag(e) {
      if (!state.draggingId) return;
      state.draggingId = null;
      try { benchCanvas.releasePointerCapture(e.pointerId); } catch (_) {}
    }
    benchCanvas.addEventListener('pointerup', endDrag);
    benchCanvas.addEventListener('pointercancel', endDrag);

    window.addEventListener('resize', function () {
      renderBench();
      if (plot && typeof plot.render === 'function') plot.render();
    });
  }

  function boot() {
    cacheDom();
    initSharedModules();
    el.circuitMiniWrap.innerHTML = getCircuitSvgMarkup();
    applyLanguage(window.LabShell.getState().lang);
    bindEvents();
    var info = getOptics();
    if (isFinite(info.imgCm)) state.imgNeedleCm = OC.round(OC.clamp(info.imgCm, 2, 98), 1);
    updateAll();
    renderPlot();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
