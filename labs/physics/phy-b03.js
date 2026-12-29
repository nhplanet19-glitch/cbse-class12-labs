/* ============================================================================
   PHY-B3 — Convex Lens: Find Focal Length by Plotting u–v or 1/u–1/v Graph
   Wave 3 Virtual Practical Lab | Powered by window.OpticsCore
   ============================================================================ */
(function () {
  'use strict';

  var PRACTICAL_ID = 'phy-b03';
  var OC = window.OpticsCore;

  var VIVA_QUESTIONS = [
    {
      tag: 'Sign Convention',
      q: 'What are the signs of u, v, and f for a real image formed by a convex lens?',
      qHi: 'Convex lens ke real image ke liye u, v aur f ke signs kya hote hain?',
      a: 'Under New Cartesian convention, object distance u < 0, real image distance v > 0, and focal length f > 0.',
      aHi: 'New Cartesian convention ke mutabik real image ke liye u < 0, v > 0 aur convex lens ke liye f > 0 hota hai.'
    },
    {
      tag: 'Graph Intercepts',
      q: 'What is the shape of the 1/v vs 1/u graph for a convex lens, and what do its intercepts give?',
      qHi: 'Convex lens ke 1/v vs 1/u graph ka shape kaisa hota hai aur intercepts se kya milta hai?',
      a: 'It is a straight line with slope +1 (y = x + 1/f). The y-intercept is +1/f and the x-intercept is −1/f, giving focal length f directly.',
      aHi: 'Yeh slope +1 wali straight line (y = x + 1/f) hoti hai. y-intercept +1/f aur x-intercept −1/f se focal length f milta hai.'
    },
    {
      tag: '2F Point',
      q: 'What happens when the object pin is placed at 2F on the optical bench?',
      qHi: 'Object pin ko 2F par rakhne par image kahan aur kaisi banti hai?',
      a: 'A real, inverted image of the exact same size (m = −1) forms at 2F on the opposite side of the lens (|u| = |v| = 2f).',
      aHi: 'Same size (m = −1) ki real aur inverted image doosri taraf 2F par hi banti hai (|u| = |v| = 2f).'
    },
    {
      tag: 'Virtual Image',
      q: 'Why does the experiment fail to give a real image when |u| ≤ f?',
      qHi: '|u| ≤ f par real image kyun nahi milti?',
      a: 'For |u| < f, the lens forms a virtual, erect, magnified image on the same side as the object; at |u| = f, rays emerge parallel to infinity.',
      aHi: '|u| < f par same side virtual aur erect image banti hai; |u| = f par rays parallel nikalti hain.'
    },
    {
      tag: 'Minimum Distance',
      q: 'What is the minimum distance between a real object and its real image formed by a convex lens?',
      qHi: 'Convex lens dwara real object aur uski real image ke beech minimum distance kitna hota hai?',
      a: 'The minimum distance is 4f, occurring when the object is at 2F and the image is at 2F on the other side.',
      aHi: 'Minimum distance 4f hota hai, jab object aur image dono 2F par hote hain.'
    },
    {
      tag: 'Precaution',
      q: 'Why should we avoid taking readings with the object very close to the focus F?',
      qHi: 'Object ko focus F ke bahut paas rakh kar reading kyun nahi leni chahiye?',
      a: 'Near F, the image distance v becomes very large (goes beyond the 100 cm bench) and becomes hard to locate accurately without parallax error.',
      aHi: 'F ke bahut paas rakhne par v bahut bada ho jaata hai aur 100 cm bench ke baahar chala jaata hai.'
    }
  ];

  var PRECAUTIONS = {
    en: [
      'Place the thin convex lens vertically at the optical center mark.',
      'Avoid readings too close to f where v goes beyond the 100 cm optical bench.',
      'Apply index correction e between needle tips and the lens optical center.'
    ],
    hi: [
      'Convex lens ko bilkul vertical optical center mark par set karein.',
      'Object ko F ke bahut paas na rakhein warna image bench se baahar chali jayegi.',
      'Needle tips aur optical center ke beech index correction e zaroor lagayein.'
    ]
  };

  var state = {
    fTrue: 15.0,
    lensCm: 50.0,
    objCm: 15.0,      // u = 15 - 50 = -35 cm
    imgNeedleCm: 76.3,
    activeUpright: 'object',
    roughMode: false,
    noiseEnabled: false,
    activeNoise: 1.0,
    indexErr: 0.0,
    eyeOffset: 0.0,
    plotMode: 'uv',   // 'uv' | 'inv' | 'magInv'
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
    var uRaw = state.objCm - state.lensCm; // negative for real object
    var u = OC.applyIndexCorr(uRaw, state.indexErr);
    var fEff = state.fTrue * state.activeNoise;
    var sol = OC.solveLens(u, fEff);
    var imgCm = sol.isAtFocus ? NaN : (state.lensCm + sol.v);
    var deltaCm = isFinite(imgCm) ? (state.imgNeedleCm - imgCm) : NaN;
    return { uRaw: uRaw, u: u, sol: sol, imgCm: imgCm, deltaCm: deltaCm, fEff: fEff };
  }

  function cacheDom() {
    el.lensPreset = document.getElementById('lensPreset');
    el.btnRoughMode = document.getElementById('btnRoughMode');
    el.btnNoise = document.getElementById('btnNoise');
    el.zoneBadge = document.getElementById('zoneBadge');
    el.lblObjPos = document.getElementById('lblObjPos');
    el.lblLensPos = document.getElementById('lblLensPos');
    el.lblImgPos = document.getElementById('lblImgPos');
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
    el.tabPlotMagInv = document.getElementById('tabPlotMagInv');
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
      code: 'PHY-B3',
      title: 'Convex Lens: Focal Length (u–v & 1/u–1/v)',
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
      title: 'PHY-B3 Viva Voce Examiner',
      subtitle: '6 CBSE External Examiner Q&As — Convex Lens',
      practicalId: PRACTICAL_ID,
      questions: VIVA_QUESTIONS,
      onOpen: function () { state.hasOpenedViva = true; checkMastery(); },
      onViewed: checkMastery
    });

    obsTable = window.ObsTable.create(el.obsTableMount, {
      caption: 'Convex Lens Observations (New Cartesian)',
      exportFilename: 'phy-b03-convex-lens.csv',
      allowDelete: true,
      allowClear: true,
      emptyMessage: 'Remove parallax for O beyond F and tap "+ Log Reading".',
      columns: [
        { key: 'O', label: 'O', unit: 'cm' },
        { key: 'L', label: 'L', unit: 'cm' },
        { key: 'I', label: 'I', unit: 'cm' },
        { key: 'u', label: 'u', unit: 'cm' },
        { key: 'v', label: 'v', unit: 'cm' },
        { key: 'invU', label: '1/u' },
        { key: 'invV', label: '1/v' },
        { key: 'f', label: 'f', unit: 'cm' }
      ],
      summaryFn: function (rows) {
        var valid = rows.filter(function (r) { return isFinite(Number(r.f)) && Number(r.f) > 0; });
        if (!valid.length) return [];
        var meanF = valid.reduce(function (a, r) { return a + Number(r.f); }, 0) / valid.length;
        var out = [{ label: 'Mean f', value: '+' + meanF.toFixed(2), unit: 'cm', highlight: true }];
        if (window.LabShell.getState().mode === 'guided' || rows.length >= 3) {
          var errPct = Math.abs(meanF - state.fTrue) / state.fTrue * 100;
          out.push({ label: 'True f', value: '+' + state.fTrue.toFixed(1), unit: 'cm' });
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
    if (id === 'object') state.objCm = Math.min(val, state.lensCm - 2);
    else if (id === 'lens') state.lensCm = OC.clamp(val, state.objCm + 2, 86);
    else if (id === 'image') state.imgNeedleCm = Math.max(val, state.lensCm + 2);
  }

  function getActiveValue() {
    if (state.activeUpright === 'object') return state.objCm;
    if (state.activeUpright === 'lens') return state.lensCm;
    return state.imgNeedleCm;
  }

  function updateAll() {
    var info = getOptics();
    el.lblObjPos.textContent = state.objCm.toFixed(1) + ' cm';
    el.lblLensPos.textContent = state.lensCm.toFixed(1) + ' cm';
    el.lblImgPos.textContent = state.imgNeedleCm.toFixed(1) + ' cm';
    el.activeUprightLbl.textContent = state.activeUpright === 'object' ? 'O =' : (state.activeUpright === 'lens' ? 'L =' : 'I =');
    el.activeUprightVal.textContent = getActiveValue().toFixed(1) + ' cm';

    document.querySelectorAll('.upright-btn[data-upright]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.upright === state.activeUpright ? 'true' : 'false');
    });

    el.zoneBadge.textContent = state.roughMode ? 'Distant Object (≈F)' : info.sol.zone;
    el.natureBadge.textContent = state.roughMode ? 'Real at F₂' : info.sol.nature;
    el.virtualBanner.classList.toggle('hidden', state.roughMode || !info.sol.isVirtual);

    el.statU.textContent = state.roughMode ? '−∞' : info.u.toFixed(1);
    if (state.roughMode) {
      el.statV.textContent = '+' + state.fTrue.toFixed(1);
      el.statF.textContent = '+' + state.fTrue.toFixed(1);
      el.statM.textContent = '≈0';
      el.statInvU.textContent = '0.000';
      el.statInvV.textContent = (1 / state.fTrue).toFixed(3);
      el.parallaxBadge.textContent = 'Rough f ≈ +' + state.fTrue.toFixed(1) + ' cm';
    } else if (info.sol.isAtFocus) {
      el.statV.textContent = '∞'; el.statF.textContent = '—'; el.statM.textContent = '∞';
      el.statInvU.textContent = (1 / info.u).toFixed(3); el.statInvV.textContent = '0.000';
      el.parallaxBadge.textContent = 'At Focus';
    } else {
      el.statV.textContent = (info.sol.v >= 0 ? '+' : '') + info.sol.v.toFixed(1);
      el.statF.textContent = (info.sol.fCheck >= 0 ? '+' : '') + info.sol.fCheck.toFixed(1);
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
    var lX = layout.cmToX(state.lensCm);
    var axisY = layout.axisY;

    // F1, 2F1, F2, 2F2 marks
    [[state.lensCm - state.fTrue, 'F₁'], [state.lensCm - 2 * state.fTrue, '2F₁'], [state.lensCm + state.fTrue, 'F₂'], [state.lensCm + 2 * state.fTrue, '2F₂']].forEach(function (pt) {
      if (pt[0] >= 0 && pt[0] <= 100) {
        var px = layout.cmToX(pt[0]);
        ctx.fillStyle = '#b45309';
        ctx.beginPath(); ctx.arc(px, axisY, 3.8, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 10px JetBrains Mono, monospace'; ctx.textAlign = 'center';
        ctx.fillText(pt[1], px, axisY + 18);
      }
    });

    if (state.roughMode) {
      var f2X = layout.cmToX(state.lensCm + state.fTrue);
      [-46, 46].forEach(function (dy) {
        OC.drawArrowRay(ctx, layout.benchLeft, axisY + dy, lX, axisY + dy, { color: '#ef4444', lineWidth: 2.2 });
        OC.drawArrowRay(ctx, lX, axisY + dy, f2X, axisY, { color: '#2563eb', lineWidth: 2.2 });
      });
      OC.drawLensElement(ctx, layout, state.lensCm, state.fTrue, { halfHeight: 82, label: 'L' });
      OC.drawPinUpright(ctx, layout, state.lensCm + state.fTrue, { height: 48, inverted: true, color: '#15803d', label: 'Screen (F₂)' });
      return;
    }

    var oX = layout.cmToX(state.objCm);
    var objH = 56;
    var oTipY = axisY - objH;

    if (!info.sol.isVirtual && isFinite(info.imgCm) && info.imgCm >= 0 && info.imgCm <= 100) {
      var iX = layout.cmToX(info.imgCm);
      var iH = OC.clamp(Math.abs(info.sol.m) * objH, 20, 90);
      var iTipY = axisY + iH;

      // Ray 1: Parallel -> through F2 -> image tip
      OC.drawArrowRay(ctx, oX, oTipY, lX, oTipY, { color: '#dc2626', lineWidth: 2 });
      OC.drawArrowRay(ctx, lX, oTipY, iX, iTipY, { color: '#dc2626', lineWidth: 2 });
      // Ray 2: Straight through optical center O
      OC.drawArrowRay(ctx, oX, oTipY, iX, iTipY, { color: '#2563eb', lineWidth: 1.8 });

      ctx.save();
      ctx.globalAlpha = 0.65;
      OC.drawPinUpright(ctx, layout, info.imgCm, { height: iH, inverted: true, color: '#059669', label: 'I (img)' });
      ctx.restore();
    } else if (info.sol.isVirtual) {
      OC.drawArrowRay(ctx, oX, oTipY, lX, oTipY, { color: '#dc2626', lineWidth: 2 });
      OC.drawArrowRay(ctx, lX, oTipY, layout.benchRight, oTipY + 46, { color: '#dc2626', lineWidth: 1.8 });
      OC.drawArrowRay(ctx, lX, oTipY, Math.max(layout.benchLeft, oX - 80), oTipY - 40, { color: '#dc2626', lineWidth: 1.5, dashed: true, arrow: false });
    }

    OC.drawLensElement(ctx, layout, state.lensCm, state.fTrue, { halfHeight: 82, label: 'L' });
    OC.drawPinUpright(ctx, layout, state.objCm, { height: objH, inverted: false, color: '#dc2626', label: 'O' });
    OC.drawPinUpright(ctx, layout, state.imgNeedleCm, { height: 58, inverted: false, color: '#1d4ed8', label: 'I (pin)' });
  }

  function renderPlot() {
    if (!plot) return;
    var rows = obsTable ? obsTable.getRows() : [];
    var isDark = window.LabShell.getState().theme === 'dark';
    var f = state.fTrue;

    if (state.plotMode === 'uv') {
      var curve = [];
      for (var um = f + 3; um <= 75; um += 2) {
        var vm = (um * f) / (um - f);
        if (vm > 0 && vm <= 85) curve.push({ x: um, y: vm });
      }
      var pts = rows.map(function (r) {
        return { x: Math.abs(Number(r.u)), y: Math.abs(Number(r.v)) };
      }).filter(function (p) { return isFinite(p.x) && isFinite(p.y); });

      plot.setConfig({
        title: '|u| vs |v| (2f = ' + (2 * f).toFixed(1) + ' cm)',
        xLabel: '|u|', yLabel: '|v|', xUnit: 'cm', yUnit: 'cm',
        xRange: [0, 80], yRange: [0, 80]
      });
      plot.setData([
        { name: 'Lens Curve', color: '#b45309', type: 'dashed', data: curve, lineWidth: 2 },
        { name: '45° Line', color: '#64748b', type: 'dashed', data: [{ x: 0, y: 0 }, { x: 80, y: 80 }], lineWidth: 1.5 },
        { name: 'Logged', color: isDark ? '#60a5fa' : '#1d4ed8', type: 'scatter', data: pts, pointRadius: 6 }
      ], []);
    } else if (state.plotMode === 'inv') {
      var line = [{ x: -1 / f, y: 0 }, { x: 0, y: 1 / f }];
      var iPts = rows.map(function (r) {
        return { x: Number(r.invU), y: Number(r.invV) };
      }).filter(function (p) { return isFinite(p.x) && isFinite(p.y); });
      var lim = (1 / f) * 1.25;
      plot.setConfig({
        title: '1/v vs 1/u (y = x + 1/f)',
        xLabel: '1/u', yLabel: '1/v', xUnit: 'cm⁻¹', yUnit: 'cm⁻¹',
        xRange: [-lim, 0.005], yRange: [-0.005, lim]
      });
      plot.setData([
        { name: 'Theory Line', color: '#b45309', type: 'dashed', data: line, lineWidth: 2 },
        { name: 'Logged', color: isDark ? '#60a5fa' : '#1d4ed8', type: 'scatter', data: iPts, pointRadius: 6 }
      ], []);
    } else {
      var mLine = [{ x: 0, y: 1 / f }, { x: 1 / f, y: 0 }];
      var mPts = rows.map(function (r) {
        return { x: Math.abs(Number(r.invU)), y: Math.abs(Number(r.invV)) };
      }).filter(function (p) { return isFinite(p.x) && isFinite(p.y); });
      var mLim = (1 / f) * 1.25;
      plot.setConfig({
        title: '1/|v| vs 1/|u| (Intercept = 1/f)',
        xLabel: '1/|u|', yLabel: '1/|v|', xUnit: 'cm⁻¹', yUnit: 'cm⁻¹',
        xRange: [0, mLim], yRange: [0, mLim]
      });
      plot.setData([
        { name: 'Theory Line', color: '#b45309', type: 'dashed', data: mLine, lineWidth: 2 },
        { name: 'Logged', color: isDark ? '#60a5fa' : '#1d4ed8', type: 'scatter', data: mPts, pointRadius: 6 }
      ], []);
    }
  }

  function updateGuidedChecklist() {
    var lang = window.LabShell.getState().lang;
    var rows = obsTable ? obsTable.getRows() : [];
    var info = getOptics();
    var aligned = !info.sol.isVirtual && isFinite(info.deltaCm) && Math.abs(info.deltaCm) <= 0.5;
    var steps = [
      { done: !info.sol.isVirtual, en: 'Place Object Pin O beyond F₁ (try O = 15 cm, L = 50 cm).', hi: 'Object Pin O ko F₁ ke baahar rakhein (O = 15, L = 50 cm).' },
      { done: aligned || rows.length >= 1, en: 'Align Image Needle I to remove parallax (Δx ≈ 0).', hi: 'Parallax hatane ke liye Image Needle I ko set karein.' },
      { done: rows.length >= 1, en: 'Tap "+ Log Reading" to capture (u, v, f).', hi: '"+ Log Reading" dabayein aur (u, v, f) darj karein.' },
      { done: rows.length >= 3, en: 'Log ≥ 3 positions and compare |u|–|v| & 1/u–1/v graphs.', hi: '≥ 3 positions log karein aur graphs compare karein.' }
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
      ? 'Thin convex lens ke liye New Cartesian lens formula 1/f = 1/v − 1/u hota hai. Real image ke liye u < 0, v > 0 aur f > 0 hota hai.'
      : 'For a thin convex lens, focal length follows the New Cartesian lens formula 1/f = 1/v − 1/u. For real inverted images formed on the opposite side, u < 0, v > 0, and f > 0.';
    el.precautionsList.innerHTML = (PRECAUTIONS[lang] || PRECAUTIONS.en).map(function (t) { return '<li>' + t + '</li>'; }).join('');
  }

  function getCircuitSvgMarkup() {
    return (
      '<svg viewBox="0 0 440 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Convex Lens Ray Diagram">' +
      '  <rect x="2" y="2" width="436" height="146" rx="8" fill="#faf8f3" stroke="#d9d4c7" stroke-width="1.5"/>' +
      '  <line x1="25" y1="75" x2="415" y2="75" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5 4"/>' +
      '  <path d="M220 20 Q238 75 220 130 Q202 75 220 20 Z" fill="rgba(59,130,246,0.18)" stroke="#1d4ed8" stroke-width="2"/>' +
      '  <line x1="78" y1="75" x2="78" y2="38" stroke="#dc2626" stroke-width="2.5"/>' +
      '  <line x1="78" y1="38" x2="220" y2="38" stroke="#dc2626" stroke-width="1.6"/>' +
      '  <line x1="220" y1="38" x2="360" y2="112" stroke="#dc2626" stroke-width="1.6"/>' +
      '  <line x1="78" y1="38" x2="360" y2="112" stroke="#2563eb" stroke-width="1.5"/>' +
      '  <line x1="360" y1="75" x2="360" y2="112" stroke="#059669" stroke-width="2.5"/>' +
      '  <text x="78" y="32" text-anchor="middle" fill="#dc2626" font-size="10" font-weight="bold">O</text>' +
      '  <text x="220" y="14" text-anchor="middle" fill="#1d4ed8" font-size="10" font-weight="bold">L</text>' +
      '  <text x="360" y="126" text-anchor="middle" fill="#059669" font-size="10" font-weight="bold">I</text>' +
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
      title: 'PHY-B3: Find Focal Length of a Convex Lens by Plotting u–v and 1/u–1/v Graphs',
      aim: 'To find the focal length of a convex lens by plotting graphs between u and v or between 1/u and 1/v.',
      apparatus: ['Optical bench (0–100 cm scale)', 'Convex lens with holder', 'Two optical needles (object O & image I)', 'Index needle'],
      theoryHtml: '<p>From the thin-lens formula <code>1/f = 1/v − 1/u</code>, focal length is <code>f = (u × v) / (u − v)</code>. Under New Cartesian convention, real objects have <code>u &lt; 0</code>, real images have <code>v &gt; 0</code>, and convex lens focal length is positive (<code>f &gt; 0</code>).</p>',
      formula: '1/f = 1/v − 1/u   |   f = (u × v) / (u − v)   |   m = v / u',
      circuitSvg: getCircuitSvgMarkup(),
      observationTableHtml: obsTable ? obsTable.toHTMLTable() : '',
      graphDataUrl: plot ? plot.toDataURL('image/png') : '',
      graphCaption: state.plotMode === 'uv' ? 'Figure: |u| vs |v| Curve' : 'Figure: 1/v vs 1/u Straight Line',
      calculationHtml: meanF !== null ? '<p>Mean Focal Length: <strong>f = +' + meanF.toFixed(2) + ' cm</strong></p>' : '<p>Log readings to populate calculations.</p>',
      resultHtml: meanF !== null ? '<p>The focal length of the convex lens is <strong>f = +' + meanF.toFixed(2) + ' cm</strong>.</p>' : '<p>Pending observations.</p>',
      precautions: PRECAUTIONS.en,
      sourcesOfError: ['Index error between needle tips and lens optical center.', 'Residual parallax error.', 'Lens tilt relative to principal axis.'],
      filename: 'PHY-B3-Convex-Lens-Record.html'
    });
    checkMastery();
  }

  function bindEvents() {
    el.lensPreset.addEventListener('change', function () {
      state.fTrue = el.lensPreset.value === 'random'
        ? Math.round((10 + Math.random() * 14) * 2) / 2
        : Number(el.lensPreset.value);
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
        window.LabShell.toast('Move Object Pin O beyond F₁ first.', 'warn');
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
        window.LabShell.toast('Exit rough mode and place O beyond F₁.', 'warn');
        return;
      }
      var vMeas = OC.applyIndexCorr(state.imgNeedleCm - state.lensCm, state.indexErr);
      var fCalc = (info.u * vMeas) / (info.u - vMeas);
      obsTable.addRow({
        O: state.objCm.toFixed(1),
        L: state.lensCm.toFixed(1),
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

    function setPlotTab(mode) {
      state.plotMode = mode;
      el.tabPlotUV.classList.toggle('is-active', mode === 'uv');
      el.tabPlotInv.classList.toggle('is-active', mode === 'inv');
      el.tabPlotMagInv.classList.toggle('is-active', mode === 'magInv');
      renderPlot();
    }
    el.tabPlotUV.addEventListener('click', function () { setPlotTab('uv'); });
    el.tabPlotInv.addEventListener('click', function () { setPlotTab('inv'); });
    el.tabPlotMagInv.addEventListener('click', function () { setPlotTab('magInv'); });

    benchCanvas.addEventListener('pointerdown', function (e) {
      if (!state.layout) return;
      e.preventDefault();
      var rect = benchCanvas.getBoundingClientRect();
      var px = ((e.clientX - rect.left) / rect.width) * 960;
      var py = ((e.clientY - rect.top) / rect.height) * 400;
      var hit = OC.hitTestUpright(px, py, state.layout, [
        { id: 'object', cm: state.objCm },
        { id: 'lens', cm: state.lensCm },
        { id: 'image', cm: state.imgNeedleCm }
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
