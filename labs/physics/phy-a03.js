/* ============================================================================
   PHY-A3 — Verify Laws of Combination (Series & Parallel) Using Metre Bridge
   Wave 1 Virtual Practical Lab | Real Wheatstone/Thevenin Physics
   4 Physical Wiring Modes: r₁ Only | r₂ Only | Series (r₁+r₂) | Parallel (r₁∥r₂)
   ============================================================================ */
(function () {
  'use strict';

  var PRACTICAL_ID = 'phy-a03';

  var PAIRS = {
    pairA: { name: 'Pair A', r1: 3.0, r2: 6.0, e1: 0.40, e2: 0.32 },
    pairB: { name: 'Pair B', r1: 4.0, r2: 4.0, e1: 0.36, e2: 0.30 },
    pairC: { name: 'Pair C', r1: 2.5, r2: 5.0, e1: 0.44, e2: 0.28 }
  };

  var WIRE_MODES = {
    r1: { tag: 'r₁', label: 'r₁ Only', color: '#2563eb', xIdx: 1 },
    r2: { tag: 'r₂', label: 'r₂ Only', color: '#7c3aed', xIdx: 2 },
    series: { tag: 'Rₛ', label: 'Series (r₁+r₂)', color: '#d97706', xIdx: 3 },
    parallel: { tag: 'Rₚ', label: 'Parallel (r₁∥r₂)', color: '#059669', xIdx: 4 }
  };

  var PLUG_DEFS = [
    { id: 'p1', ohm: 1 },
    { id: 'p2a', ohm: 2 },
    { id: 'p2b', ohm: 2 },
    { id: 'p5', ohm: 5 },
    { id: 'p10', ohm: 10 },
    { id: 'p20', ohm: 20 },
    { id: 'p50', ohm: 50 },
    { id: 'p100', ohm: 100 }
  ];

  var EMF = 1.5;
  var R_WIRE = 3.2;
  var LAMBDA = R_WIRE / 100;
  var G_RES = 60;
  var MAX_DIV = 30;
  var NULL_THRESH_DIV = 0.45;

  var VIVA_QUESTIONS = [
    {
      tag: 'Series Law',
      q: 'Why does the equivalent resistance increase when two resistors are connected in series?',
      qHi: 'Do resistors ko series mein jodne par equivalent resistance kyun badh jaata hai?',
      a: 'In series, the same current flows through both resistors and the effective length of the conducting path increases (Rₛ = r₁ + r₂), so total voltage drop is the sum of individual drops.',
      aHi: 'Series mein dono resistors se same current flow hota hai aur total effective length badh jaati hai (Rₛ = r₁ + r₂), isliye total resistance add ho jaata hai.'
    },
    {
      tag: 'Parallel Law',
      q: 'Why is the equivalent resistance in parallel smaller than the smallest individual resistor?',
      qHi: 'Parallel combination ka resistance sabse chhote resistor se bhi kam kyun hota hai?',
      a: 'Parallel branches provide multiple paths for current, effectively increasing the cross-sectional area (1/Rₚ = 1/r₁ + 1/r₂), so Rₚ is always smaller than min(r₁, r₂).',
      aHi: 'Parallel mein current ko multiple paths milte hain, jisse effective cross-sectional area badh jaata hai (1/Rₚ = 1/r₁ + 1/r₂).'
    },
    {
      tag: 'Apparatus',
      q: 'Why should we take readings near 40–60 cm on the metre bridge for every combination?',
      qHi: 'Har combination (r₁, r₂, Rₛ, Rₚ) ke liye null point 40–60 cm ke beech kyun lena chahiye?',
      a: 'The fractional error in resistance Δr/r = Δl[1/l + 1/(100−l)] is minimum when l = 50 cm, giving the most accurate verification of series and parallel laws.',
      aHi: 'Scale error ki wajah se resistance mein % error 50 cm par minimum hota hai, isliye law verification zyada accurate milta hai.'
    },
    {
      tag: 'Error Analysis',
      q: 'What is end error in a metre bridge, and how does swapping gaps reduce it?',
      qHi: 'End error kya hota hai aur gaps swap karne se yeh kaise kam hota hai?',
      a: 'End error is due to contact/soldering resistance at the 0 cm and 100 cm copper strips. Interchanging R and the unknown combination and averaging cancels out the asymmetry between e₁ and e₂.',
      aHi: '0 cm aur 100 cm ends par soldering/contact resistance ki wajah se end error aata hai. R aur combination ko swap karke mean lene se yeh minimize hota hai.'
    },
    {
      tag: 'Connections',
      q: 'Why must joints between r₁ and r₂ be tight and twist-free in series/parallel setups?',
      qHi: 'Series ya parallel mein r₁ aur r₂ ke joints tight aur twist-free kyun hone chahiye?',
      a: 'Loose or oxidized joints add extra contact resistance, which biases the measured Rₛ higher and Rₚ away from the true theoretical value.',
      aHi: 'Loose joints extra contact resistance jod dete hain, jisse measured Rₛ aur Rₚ theoretical value se deviate kar sakte hain.'
    },
    {
      tag: 'Principle',
      q: 'What happens to the balancing length l when you switch from r₁ to Series (r₁ + r₂) with the same R?',
      qHi: 'Same R par r₁ se Series (r₁ + r₂) mein switch karne par null point l kis taraf shift hota hai?',
      a: 'In Normal mode (R left, X right), R/X = l/(100−l). Since X increases from r₁ to r₁+r₂, the ratio R/X decreases, so balancing length l shifts left (closer to 0 cm).',
      aHi: 'Normal mode mein R/X = l/(100−l). Series mein X badhne se R/X kam hota hai, isliye null point l left (0 cm ki taraf) shift ho jaata hai.'
    }
  ];

  var PRECAUTIONS = {
    en: [
      'Adjust Resistance Box R so the null point lies in the middle (40–60 cm) for every wiring mode.',
      'Ensure clean, tight, twist-free joints when connecting r₁ and r₂ in series or parallel.',
      'Tap the jockey gently along the bridge wire; never drag it roughly.',
      'Interchange the left and right gaps (Normal ↔ Swapped) to minimize end errors.',
      'Close battery key K only while taking readings to avoid heating the coils.'
    ],
    hi: [
      'Har mode (r₁, r₂, Rₛ, Rₚ) ke liye R aise set karein ki null point 40–60 cm ke beech aaye.',
      'Series aur parallel banate samay r₁ aur r₂ ke joints tight aur saaf rakhein.',
      'Jockey ko wire par halke se tap karein; drag/ragad kar na chalayein.',
      'End error kam karne ke liye Normal aur Swapped dono modes mein readings lein.',
      'Sirf reading lete samay key K close karein taaki coils garam na hon.'
    ]
  };

  var state = {
    pairKey: 'pairA',
    pair: null,
    wireMode: 'r1',       // 'r1' | 'r2' | 'series' | 'parallel'
    noiseEnabled: false,
    keyClosed: true,
    swapped: false,
    jockeyTouching: true,
    jockeyPos: 50.0,
    unplugged: { p1: true, p2a: true }, // default R = 3 Ω
    dragging: false,
    activeNoiseFactor: 1.0,
    galvTheta: 0,
    galvVel: 0,
    galvTarget: 0,
    galvIgMa: 0,
    lastRafTime: 0,
    lastNullSoundAt: 0,
    wasNull: false,
    hasMovedJockey: false,
    hasOpenedViva: false,
    hasOpenedRecord: false,
    bridgeGeo: null
  };

  var el = {};
  var bridgeCanvas, bridgeCtx, galvCanvas, galvCtx;
  var loupe = null, obsTable = null, plot = null, vivaDrawer = null;

  function loadPair(key) {
    state.pairKey = key;
    if (key === 'random') {
      var r1 = Number((2.2 + Math.random() * 3.8).toFixed(1));
      var r2 = Number((2.8 + Math.random() * 4.5).toFixed(1));
      state.pair = {
        name: 'Exam Unknown',
        r1: r1,
        r2: r2,
        e1: Number((0.25 + Math.random() * 0.30).toFixed(2)),
        e2: Number((0.20 + Math.random() * 0.30).toFixed(2))
      };
    } else {
      state.pair = Object.assign({}, PAIRS[key] || PAIRS.pairA);
    }
    rerollNoise();
  }

  function rerollNoise() {
    state.activeNoiseFactor = state.noiseEnabled
      ? (1 + (Math.random() * 2 - 1) * 0.015)
      : 1.0;
  }

  function getTrueModeResistance(mode) {
    var r1 = state.pair.r1;
    var r2 = state.pair.r2;
    if (mode === 'r1') return r1;
    if (mode === 'r2') return r2;
    if (mode === 'series') return r1 + r2;
    return (r1 * r2) / (r1 + r2);
  }

  function getKnownR() {
    var sum = 0;
    for (var i = 0; i < PLUG_DEFS.length; i++) {
      if (state.unplugged[PLUG_DEFS[i].id]) sum += PLUG_DEFS[i].ohm;
    }
    return sum;
  }

  function solveBridge(lCm, R, X, swapped) {
    var e1 = state.pair.e1;
    var e2 = state.pair.e2;
    var P = LAMBDA * (lCm + e1);
    var Q = LAMBDA * (100 - lCm + e2);
    var zL = swapped ? X : R;
    var zR = swapped ? R : X;
    if (zL + zR < 1e-6) return { IgMa: 0, theta: 0 };
    var Vth = EMF * (zR / (zL + zR) - Q / (P + Q));
    var Rth = (zL * zR) / (zL + zR) + (P * Q) / (P + Q);
    var IgMa = (Vth / (Rth + G_RES)) * 1000;
    var theta = MAX_DIV * Math.tanh((IgMa * 24) / 26);
    return { IgMa: IgMa, theta: theta };
  }

  function computeNullLength(R, X, swapped) {
    var e1 = state.pair.e1;
    var e2 = state.pair.e2;
    var zL = swapped ? X : R;
    var zR = swapped ? R : X;
    if (zL + zR < 1e-9) return 0;
    return (zL / (zL + zR)) * (100 + e1 + e2) - e1;
  }

  function computeFormulaX(R, lCm, swapped) {
    if (R <= 0) return NaN;
    if (!swapped) return lCm <= 0.05 ? NaN : R * (100 - lCm) / lCm;
    return (100 - lCm) <= 0.05 ? NaN : R * lCm / (100 - lCm);
  }

  function cacheDom() {
    el.pairSelect = document.getElementById('pairSelect');
    el.btnNoise = document.getElementById('btnNoise');
    el.btnKeyK = document.getElementById('btnKeyK');
    el.keyKLabel = document.getElementById('keyKLabel');
    el.btnSwapGaps = document.getElementById('btnSwapGaps');
    el.swapLabel = document.getElementById('swapLabel');
    el.gapBadge = document.getElementById('gapBadge');
    el.liveLength = document.getElementById('liveLength');
    el.btnJockeyTouch = document.getElementById('btnJockeyTouch');
    el.jockeyTouchLabel = document.getElementById('jockeyTouchLabel');
    el.nullBadge = document.getElementById('nullBadge');
    el.galvDeflection = document.getElementById('galvDeflection');
    el.galvCurrent = document.getElementById('galvCurrent');
    el.loupeMount = document.getElementById('loupeMount');
    el.guideList = document.getElementById('guideList');
    el.guideProgressBadge = document.getElementById('guideProgressBadge');
    el.plugGrid = document.getElementById('plugGrid');
    el.rboxTotal = document.getElementById('rboxTotal');
    el.btnAllPlugsIn = document.getElementById('btnAllPlugsIn');
    el.btnQuickBalance = document.getElementById('btnQuickBalance');
    el.statL = document.getElementById('statL');
    el.stat100L = document.getElementById('stat100L');
    el.liveXLabel = document.getElementById('liveXLabel');
    el.statLiveX = document.getElementById('statLiveX');
    el.btnLogReading = document.getElementById('btnLogReading');
    el.btnOpenViva = document.getElementById('btnOpenViva');
    el.btnOpenRecord = document.getElementById('btnOpenRecord');
    el.tagCounts = document.getElementById('tagCounts');
    el.verifyStatusBadge = document.getElementById('verifyStatusBadge');
    el.verifySeriesCard = document.getElementById('verifySeriesCard');
    el.seriesDiffBadge = document.getElementById('seriesDiffBadge');
    el.seriesTheory = document.getElementById('seriesTheory');
    el.seriesExp = document.getElementById('seriesExp');
    el.verifyParallelCard = document.getElementById('verifyParallelCard');
    el.parallelDiffBadge = document.getElementById('parallelDiffBadge');
    el.parallelTheory = document.getElementById('parallelTheory');
    el.parallelExp = document.getElementById('parallelExp');
    el.obsTableMount = document.getElementById('obsTableMount');
    el.readingCountBadge = document.getElementById('readingCountBadge');
    el.plotMount = document.getElementById('plotMount');
    el.theorySummary = document.getElementById('theorySummary');
    el.circuitMiniWrap = document.getElementById('circuitMiniWrap');
    el.precautionsList = document.getElementById('precautionsList');

    bridgeCanvas = document.getElementById('bridgeCanvas');
    bridgeCtx = bridgeCanvas.getContext('2d');
    galvCanvas = document.getElementById('galvCanvas');
    galvCtx = galvCanvas.getContext('2d');
  }

  function initSharedModules() {
    window.LabShell.init({
      practicalId: PRACTICAL_ID,
      code: 'PHY-A3',
      title: 'Laws of Combination (Series & Parallel) — Metre Bridge',
      subject: 'Physics',
      backHref: '../../index.html',
      defaultMode: 'guided',
      defaultLang: 'en',
      onViva: openViva,
      onRecord: openRecord,
      onStateChange: function (s) {
        applyLanguage(s.lang);
        if (loupe && typeof loupe.setTheme === 'function') loupe.setTheme(s.theme === 'dark');
        if (vivaDrawer && typeof vivaDrawer.setLang === 'function') vivaDrawer.setLang(s.lang);
        updateGuidedChecklist();
        updateAllReadouts();
        renderPlot();
        renderBridgeCanvas();
      }
    });

    loupe = window.VernierLoupe.create(el.loupeMount, {
      width: 240,
      height: 112,
      mode: 'ruler',
      min: 0,
      max: 100,
      step: 0.1,
      majorTick: 1,
      minorTick: 0.5,
      label: 'Metre Scale',
      unit: 'cm'
    });

    vivaDrawer = window.VivaDrawer.create({
      title: 'PHY-A3 Viva Voce Examiner',
      subtitle: '6 CBSE External Examiner Q&As — Series & Parallel Laws',
      practicalId: PRACTICAL_ID,
      questions: VIVA_QUESTIONS,
      onOpen: function () { state.hasOpenedViva = true; checkMastery(); },
      onViewed: checkMastery
    });

    obsTable = window.ObsTable.create(el.obsTableMount, {
      caption: 'Series & Parallel Observations',
      exportFilename: 'phy-a03-series-parallel-observations.csv',
      allowDelete: true,
      allowClear: true,
      emptyMessage: 'Log readings for r₁, r₂, Series (Rₛ), and Parallel (Rₚ).',
      columns: [
        { key: 'modeTag', label: 'Mode' },
        { key: 'gap', label: 'Gap Config' },
        { key: 'R', label: 'R', unit: 'Ω', editable: true, type: 'number' },
        { key: 'l', label: 'l', unit: 'cm', editable: true, type: 'number' },
        {
          key: 'lComp',
          label: '100−l',
          unit: 'cm',
          format: function (v, row) {
            var lv = Number(row.l);
            return isFinite(lv) ? (100 - lv).toFixed(1) : '—';
          }
        },
        {
          key: 'X',
          label: 'X',
          unit: 'Ω',
          format: function (v, row) {
            var xv = Number(row.X);
            return isFinite(xv) ? xv.toFixed(2) : '—';
          }
        }
      ],
      summaryFn: function (rows) {
        var m = computeMeansByMode(rows);
        var out = [];
        if (m.r1 !== null) out.push({ label: 'Mean r₁', value: m.r1.toFixed(2), unit: 'Ω' });
        if (m.r2 !== null) out.push({ label: 'Mean r₂', value: m.r2.toFixed(2), unit: 'Ω' });
        if (m.series !== null) out.push({ label: 'Mean Rₛ', value: m.series.toFixed(2), unit: 'Ω', highlight: true });
        if (m.parallel !== null) out.push({ label: 'Mean Rₚ', value: m.parallel.toFixed(2), unit: 'Ω', highlight: true });
        return out;
      },
      onChange: function (rows) {
        rows.forEach(function (row) {
          var isSwapped = String(row.gap || '').toLowerCase().indexOf('swap') !== -1;
          var rv = Number(row.R), lv = Number(row.l);
          if (isFinite(rv) && isFinite(lv)) {
            row.lComp = Number((100 - lv).toFixed(1));
            var c = computeFormulaX(rv, lv, isSwapped);
            if (isFinite(c)) row.X = Number(c.toFixed(2));
          }
        });
        el.readingCountBadge.textContent = rows.length + (rows.length === 1 ? ' reading' : ' readings');
        updateVerificationCard(rows);
        updateGuidedChecklist();
        renderPlot();
        checkMastery();
      }
    });

    plot = window.PlotEngine.create(el.plotMount, {
      title: 'Measured vs Theory (Ω)',
      xLabel: '1:r₁  2:r₂  3:Rₛ  4:Rₚ',
      yLabel: 'Resistance',
      yUnit: 'Ω',
      xRange: [0.5, 4.5],
      showGrid: true,
      showLegend: true,
      series: [],
      refLines: []
    });
  }

  function computeMeansByMode(rows) {
    var buckets = { r1: [], r2: [], series: [], parallel: [] };
    (rows || []).forEach(function (r) {
      var k = r.modeKey;
      if (!k) {
        var tag = String(r.modeTag || '');
        if (tag.indexOf('₁') !== -1 || tag === 'r1') k = 'r1';
        else if (tag.indexOf('₂') !== -1 || tag === 'r2') k = 'r2';
        else if (tag.indexOf('ₛ') !== -1 || tag.toLowerCase().indexOf('s') !== -1) k = 'series';
        else if (tag.indexOf('ₚ') !== -1 || tag.toLowerCase().indexOf('p') !== -1) k = 'parallel';
      }
      var xv = Number(r.X);
      if (k && buckets[k] && isFinite(xv) && xv > 0) buckets[k].push(xv);
    });
    var avg = function (arr) {
      return arr.length ? arr.reduce(function (a, b) { return a + b; }, 0) / arr.length : null;
    };
    return {
      r1: avg(buckets.r1),
      r2: avg(buckets.r2),
      series: avg(buckets.series),
      parallel: avg(buckets.parallel),
      counts: {
        r1: buckets.r1.length,
        r2: buckets.r2.length,
        series: buckets.series.length,
        parallel: buckets.parallel.length
      }
    };
  }

  function updateVerificationCard(rows) {
    var m = computeMeansByMode(rows);
    el.tagCounts.innerHTML = ['r1', 'r2', 'series', 'parallel'].map(function (k) {
      var c = m.counts[k];
      return '<span class="mode-chip ' + (c > 0 ? 'has-data' : '') + '">' +
        WIRE_MODES[k].tag + ': ' + c + '</span>';
    }).join('');

    var tSeries = (m.r1 !== null && m.r2 !== null) ? (m.r1 + m.r2) : (state.pair.r1 + state.pair.r2);
    var tParallel = (m.r1 !== null && m.r2 !== null)
      ? (m.r1 * m.r2) / (m.r1 + m.r2)
      : (state.pair.r1 * state.pair.r2) / (state.pair.r1 + state.pair.r2);

    var showTheory = window.LabShell.getState().mode === 'guided' || (m.r1 !== null && m.r2 !== null);
    el.seriesTheory.textContent = showTheory ? tSeries.toFixed(2) + ' Ω' : 'Measure r₁ & r₂';
    el.parallelTheory.textContent = showTheory ? tParallel.toFixed(2) + ' Ω' : 'Measure r₁ & r₂';

    var sPass = false, pPass = false;
    if (m.series !== null) {
      el.seriesExp.textContent = m.series.toFixed(2) + ' Ω';
      var sDiff = Math.abs(m.series - tSeries) / tSeries * 100;
      sPass = sDiff <= 5;
      el.seriesDiffBadge.textContent = sDiff.toFixed(1) + '% ' + (sPass ? '✓' : '');
      el.verifySeriesCard.classList.toggle('is-pass', sPass);
    } else {
      el.seriesExp.textContent = '—';
      el.seriesDiffBadge.textContent = '—';
      el.verifySeriesCard.classList.remove('is-pass');
    }

    if (m.parallel !== null) {
      el.parallelExp.textContent = m.parallel.toFixed(2) + ' Ω';
      var pDiff = Math.abs(m.parallel - tParallel) / tParallel * 100;
      pPass = pDiff <= 5;
      el.parallelDiffBadge.textContent = pDiff.toFixed(1) + '% ' + (pPass ? '✓' : '');
      el.verifyParallelCard.classList.toggle('is-pass', pPass);
    } else {
      el.parallelExp.textContent = '—';
      el.parallelDiffBadge.textContent = '—';
      el.verifyParallelCard.classList.remove('is-pass');
    }

    if (sPass && pPass) {
      el.verifyStatusBadge.textContent = 'Laws Verified ✓';
    } else if (rows.length > 0) {
      el.verifyStatusBadge.textContent = rows.length + ' logged';
    } else {
      el.verifyStatusBadge.textContent = 'Pending data';
    }
  }

  function checkMastery() {
    var rows = obsTable ? obsTable.getRows() : [];
    if (rows.length >= 1) window.LabShell.markPracticed(PRACTICAL_ID);
    var m = computeMeansByMode(rows);
    var modesDone = (m.counts.r1 > 0) + (m.counts.r2 > 0) + (m.counts.series > 0) + (m.counts.parallel > 0);
    if (modesDone >= 3 && (state.hasOpenedViva || state.hasOpenedRecord || modesDone === 4)) {
      window.LabShell.markMastered(PRACTICAL_ID);
    }
  }

  function buildPlugGrid() {
    el.plugGrid.innerHTML = '';
    PLUG_DEFS.forEach(function (p) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'plug-key';
      btn.dataset.plugId = p.id;
      btn.setAttribute('aria-pressed', state.unplugged[p.id] ? 'true' : 'false');
      btn.setAttribute('aria-label', p.ohm + ' ohm plug key');
      btn.innerHTML =
        '<span class="plug-hole" aria-hidden="true"></span>' +
        '<span class="plug-ohm">' + p.ohm + ' Ω</span>' +
        '<span class="plug-state">' + (state.unplugged[p.id] ? 'OUT' : 'IN') + '</span>';
      btn.addEventListener('click', function () {
        state.unplugged[p.id] = !state.unplugged[p.id];
        window.LabShell.playSound(state.unplugged[p.id] ? 'unplug' : 'plug');
        updatePlugGridUI();
        updatePhysicsTarget();
        updateAllReadouts();
        updateGuidedChecklist();
      });
      el.plugGrid.appendChild(btn);
    });
  }

  function updatePlugGridUI() {
    var btns = el.plugGrid.querySelectorAll('.plug-key');
    for (var i = 0; i < btns.length; i++) {
      var id = btns[i].dataset.plugId;
      var out = !!state.unplugged[id];
      btns[i].setAttribute('aria-pressed', out ? 'true' : 'false');
      btns[i].querySelector('.plug-state').textContent = out ? 'OUT' : 'IN';
    }
    el.rboxTotal.textContent = 'R = ' + getKnownR() + ' Ω';
  }

  function setResistanceExact(targetOhm) {
    var sorted = PLUG_DEFS.slice().sort(function (a, b) { return b.ohm - a.ohm; });
    var rem = Math.max(0, Math.round(targetOhm));
    var next = {};
    for (var i = 0; i < sorted.length; i++) {
      if (rem >= sorted[i].ohm) {
        next[sorted[i].id] = true;
        rem -= sorted[i].ohm;
      }
    }
    state.unplugged = next;
    updatePlugGridUI();
    updatePhysicsTarget();
    updateAllReadouts();
  }

  function updatePhysicsTarget() {
    var R = getKnownR();
    var X = getTrueModeResistance(state.wireMode) * state.activeNoiseFactor;
    var sol = solveBridge(state.jockeyPos, R, X, state.swapped);

    if (!state.keyClosed || !state.jockeyTouching || R <= 0) {
      state.galvTarget = 0;
      state.galvIgMa = 0;
    } else {
      state.galvTarget = sol.theta;
      state.galvIgMa = sol.IgMa;
    }

    var isNull = state.keyClosed && state.jockeyTouching && R > 0 && Math.abs(state.galvTarget) < NULL_THRESH_DIV;
    if (isNull && !state.wasNull && Date.now() - state.lastNullSoundAt > 900) {
      window.LabShell.playSound('null');
      state.lastNullSoundAt = Date.now();
    }
    state.wasNull = isNull;

    if (!state.keyClosed) {
      el.nullBadge.textContent = 'KEY K OPEN';
      el.nullBadge.className = 'null-badge is-open';
    } else if (!state.jockeyTouching) {
      el.nullBadge.textContent = 'LIFTED';
      el.nullBadge.className = 'null-badge is-open';
    } else if (R <= 0) {
      el.nullBadge.textContent = 'SET R > 0';
      el.nullBadge.className = 'null-badge is-open';
    } else if (isNull) {
      el.nullBadge.textContent = 'NULL ✓';
      el.nullBadge.className = 'null-badge is-null';
    } else {
      el.nullBadge.textContent = state.galvTarget > 0 ? 'RIGHT →' : '← LEFT';
      el.nullBadge.className = 'null-badge';
    }
  }

  function updateAllReadouts() {
    var R = getKnownR();
    var l = state.jockeyPos;
    var liveX = computeFormulaX(R, l, state.swapped);
    var wm = WIRE_MODES[state.wireMode];

    el.liveLength.textContent = l.toFixed(1) + ' cm';
    el.statL.textContent = l.toFixed(1);
    el.stat100L.textContent = (100 - l).toFixed(1);
    el.liveXLabel.textContent = 'Live ' + wm.tag + ' (Ω)';
    el.statLiveX.textContent = (R > 0 && isFinite(liveX)) ? liveX.toFixed(2) + ' Ω' : '—';

    el.keyKLabel.textContent = state.keyClosed ? 'Key K: Closed' : 'Key K: Open';
    el.btnKeyK.setAttribute('aria-pressed', state.keyClosed ? 'true' : 'false');
    el.swapLabel.textContent = state.swapped ? 'Gaps: Swapped (X | R)' : 'Gaps: Normal (R | X)';
    el.gapBadge.textContent = state.swapped ? ('Left: ' + wm.tag + ' | Right: R') : ('Left: R | Right: ' + wm.tag);
    el.btnSwapGaps.setAttribute('aria-pressed', state.swapped ? 'true' : 'false');
    el.jockeyTouchLabel.textContent = state.jockeyTouching ? 'Jockey: Touching' : 'Jockey: Lifted';
    el.btnJockeyTouch.setAttribute('aria-pressed', state.jockeyTouching ? 'true' : 'false');

    var modeBtns = document.querySelectorAll('.wiring-btn[data-wire-mode]');
    for (var i = 0; i < modeBtns.length; i++) {
      modeBtns[i].setAttribute('aria-pressed', modeBtns[i].dataset.wireMode === state.wireMode ? 'true' : 'false');
    }

    if (loupe) {
      var isNull = state.keyClosed && state.jockeyTouching && R > 0 && Math.abs(state.galvTarget) < NULL_THRESH_DIV;
      loupe.updateRuler(l, {
        label: 'Jockey Position',
        subLabel: isNull ? 'NULL BALANCE' : 'LC = 0.1 cm',
        highlightColor: isNull ? '#15803d' : '#1d4ed8'
      });
    }
    updateVerificationCard(obsTable ? obsTable.getRows() : []);
  }

  function sizeCanvasDPR(canvas, ctx, logicalW, logicalH) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var tw = Math.round(logicalW * dpr), th = Math.round(logicalH * dpr);
    if (canvas.width !== tw || canvas.height !== th) {
      canvas.width = tw;
      canvas.height = th;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawBrassTerminal(ctx, x, y) {
    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(x, y, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCoil(ctx, x1, x2, y, color, label, labelYOffset) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    var loops = 5;
    var step = (x2 - x1) / loops;
    ctx.moveTo(x1, y);
    for (var i = 0; i < loops; i++) {
      var lx = x1 + i * step;
      ctx.bezierCurveTo(lx + step * 0.25, y - 12, lx + step * 0.75, y + 12, lx + step, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, (x1 + x2) / 2, y + labelYOffset);
  }

  function drawGapComponent(ctx, x1, x2, y, isRBox, R, isDark) {
    var cx = (x1 + x2) / 2;
    var w = x2 - x1;
    if (isRBox) {
      ctx.strokeStyle = isDark ? '#cbd5e1' : '#334155';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x1, y); ctx.lineTo(x1 + 14, y);
      ctx.moveTo(x2 - 14, y); ctx.lineTo(x2, y);
      ctx.stroke();
      ctx.fillStyle = '#292524';
      ctx.strokeStyle = '#c9a23f';
      ctx.lineWidth = 2;
      roundRect(ctx, cx - (w / 2 - 14), y - 24, w - 28, 46, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 13px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('R = ' + R + ' Ω', cx, y + 4);
      ctx.fillStyle = '#e6c675';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.fillText('RES. BOX', cx, y - 30);
    } else {
      var wm = state.wireMode;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.6;
      if (wm === 'r1' || wm === 'r2') {
        ctx.beginPath();
        ctx.moveTo(x1, y); ctx.lineTo(x1 + 18, y);
        ctx.moveTo(x2 - 18, y); ctx.lineTo(x2, y);
        ctx.stroke();
        drawCoil(ctx, x1 + 18, x2 - 18, y, WIRE_MODES[wm].color, WIRE_MODES[wm].tag, -18);
      } else if (wm === 'series') {
        // Two coils chained end-to-end with brass junction node
        ctx.beginPath();
        ctx.moveTo(x1, y); ctx.lineTo(x1 + 8, y);
        ctx.moveTo(x2 - 8, y); ctx.lineTo(x2, y);
        ctx.stroke();
        drawCoil(ctx, x1 + 8, cx - 4, y, WIRE_MODES.r1.color, 'r₁', -17);
        drawCoil(ctx, cx + 4, x2 - 8, y, WIRE_MODES.r2.color, 'r₂', -17);
        drawBrassTerminal(ctx, cx, y);
        ctx.fillStyle = '#fde68a';
        ctx.font = 'bold 10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SERIES (r₁+r₂)', cx, y + 23);
      } else {
        // Parallel: two branches between left & right nodes
        var topY = y - 14, botY = y + 14;
        ctx.beginPath();
        ctx.moveTo(x1, y); ctx.lineTo(x1 + 14, y);
        ctx.moveTo(x1 + 14, topY); ctx.lineTo(x1 + 14, botY);
        ctx.moveTo(x2 - 14, topY); ctx.lineTo(x2 - 14, botY);
        ctx.moveTo(x2 - 14, y); ctx.lineTo(x2, y);
        ctx.stroke();
        drawCoil(ctx, x1 + 14, x2 - 14, topY, WIRE_MODES.r1.color, 'r₁', -12);
        drawCoil(ctx, x1 + 14, x2 - 14, botY, WIRE_MODES.r2.color, 'r₂', 21);
      }
    }
  }

  function renderBridgeCanvas() {
    var W = 960, H = 540;
    sizeCanvasDPR(bridgeCanvas, bridgeCtx, W, H);
    var ctx = bridgeCtx;
    var isDark = window.LabShell.getState().theme === 'dark';

    ctx.fillStyle = isDark ? '#141b26' : '#efece4';
    ctx.fillRect(0, 0, W, H);

    var boardX = 56, boardY = 176, boardW = 848, boardH = 212;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    var woodGrad = ctx.createLinearGradient(0, boardY, 0, boardY + boardH);
    woodGrad.addColorStop(0, '#b9834d');
    woodGrad.addColorStop(0.5, '#9d6836');
    woodGrad.addColorStop(1, '#7c4d24');
    ctx.fillStyle = woodGrad;
    roundRect(ctx, boardX, boardY, boardW, boardH, 10);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#5a3517';
    ctx.lineWidth = 2.5;
    roundRect(ctx, boardX, boardY, boardW, boardH, 10);
    ctx.stroke();

    var wireX0 = 110, wireX1 = 850, wireLenPx = wireX1 - wireX0;
    var wireY = 336;
    state.bridgeGeo = { wireX0: wireX0, wireX1: wireX1, wireY: wireY, logicalW: W, logicalH: H };

    var stripTopY = 204;
    var copperGrad = ctx.createLinearGradient(0, stripTopY, 0, wireY);
    copperGrad.addColorStop(0, '#e39956');
    copperGrad.addColorStop(0.5, '#c87533');
    copperGrad.addColorStop(1, '#9e531c');
    ctx.fillStyle = copperGrad;
    ctx.strokeStyle = '#6c3710';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(86, stripTopY); ctx.lineTo(240, stripTopY); ctx.lineTo(240, stripTopY + 34);
    ctx.lineTo(122, stripTopY + 34); ctx.lineTo(122, wireY + 12); ctx.lineTo(86, wireY + 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(874, stripTopY); ctx.lineTo(720, stripTopY); ctx.lineTo(720, stripTopY + 34);
    ctx.lineTo(838, stripTopY + 34); ctx.lineTo(838, wireY + 12); ctx.lineTo(874, wireY + 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    roundRect(ctx, 355, stripTopY, 250, 34, 4);
    ctx.fill(); ctx.stroke();

    var R = getKnownR();
    drawGapComponent(ctx, 240, 355, stripTopY + 17, !state.swapped, R, isDark);
    drawGapComponent(ctx, 605, 720, stripTopY + 17, state.swapped, R, isDark);

    [104, 226, 370, 480, 590, 734, 856].forEach(function (tx) { drawBrassTerminal(ctx, tx, 221); });
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('A (0 cm)', 104, 198);
    ctx.textAlign = 'right';
    ctx.fillText('B (G)', 464, 198);
    ctx.textAlign = 'center';
    ctx.fillText('C (100 cm)', 856, 198);

    // Metre Scale
    var scaleY = 276, scaleH = 44;
    ctx.fillStyle = '#faf5e8';
    ctx.strokeStyle = '#785a32';
    ctx.lineWidth = 1.5;
    roundRect(ctx, wireX0 - 10, scaleY, wireLenPx + 20, scaleH, 3);
    ctx.fill(); ctx.stroke();

    ctx.strokeStyle = '#261e14';
    ctx.fillStyle = '#261e14';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    for (var cm = 0; cm <= 100; cm++) {
      var tx = wireX0 + (cm / 100) * wireLenPx;
      var isMajor = cm % 10 === 0, isMid = cm % 5 === 0;
      var th = isMajor ? 16 : (isMid ? 11 : 6);
      ctx.lineWidth = isMajor ? 1.5 : 0.9;
      ctx.beginPath();
      ctx.moveTo(tx, scaleY + scaleH); ctx.lineTo(tx, scaleY + scaleH - th);
      ctx.stroke();
      if (isMajor) ctx.fillText(String(cm), tx, scaleY + 18);
    }

    // Wire
    ctx.strokeStyle = '#3d352e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(wireX0, wireY); ctx.lineTo(wireX1, wireY); ctx.stroke();
    ctx.strokeStyle = '#b4b0a8'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(wireX0, wireY - 0.5); ctx.lineTo(wireX1, wireY - 0.5); ctx.stroke();
    drawBrassTerminal(ctx, wireX0, wireY);
    drawBrassTerminal(ctx, wireX1, wireY);

    // Cell + Key K
    var cellY = 468;
    ctx.strokeStyle = state.keyClosed ? '#dc2626' : '#9ca3af'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(104, 221); ctx.lineTo(70, 221); ctx.lineTo(70, cellY); ctx.lineTo(360, cellY); ctx.stroke();
    ctx.strokeStyle = state.keyClosed ? '#2563eb' : '#9ca3af';
    ctx.beginPath(); ctx.moveTo(856, 221); ctx.lineTo(890, 221); ctx.lineTo(890, cellY); ctx.lineTo(615, cellY); ctx.stroke();

    ctx.fillStyle = isDark ? '#1e2838' : '#ffffff';
    ctx.strokeStyle = isDark ? '#394861' : '#cbd5e1'; ctx.lineWidth = 1.5;
    roundRect(ctx, 360, cellY - 30, 128, 60, 8); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = isDark ? '#e2e8f0' : '#0f172a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(404, cellY - 16); ctx.lineTo(404, cellY + 16); ctx.moveTo(418, cellY - 9); ctx.lineTo(418, cellY + 9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(360, cellY); ctx.lineTo(404, cellY); ctx.moveTo(418, cellY); ctx.lineTo(488, cellY); ctx.stroke();
    ctx.fillStyle = isDark ? '#e2e8f0' : '#17202e'; ctx.font = 'bold 12px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('E = 1.5 V', 424, cellY - 36);

    ctx.fillStyle = isDark ? '#1e2838' : '#ffffff';
    ctx.strokeStyle = state.keyClosed ? '#15803d' : '#b45309'; ctx.lineWidth = 2;
    roundRect(ctx, 515, cellY - 24, 100, 48, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(488, cellY); ctx.lineTo(542, cellY); ctx.moveTo(588, cellY); ctx.lineTo(615, cellY); ctx.stroke();
    ctx.fillStyle = state.keyClosed ? '#eab308' : (isDark ? '#0f172a' : '#f1f5f9');
    ctx.beginPath(); ctx.arc(565, cellY, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = state.keyClosed ? '#854d0e' : '#b45309'; ctx.stroke();
    ctx.fillStyle = isDark ? '#e2e8f0' : '#17202e';
    ctx.fillText(state.keyClosed ? 'Key K (IN)' : 'Key K (OUT)', 565, cellY - 31);

    // Overhead Galvanometer + Wire
    var jockeyX = wireX0 + (state.jockeyPos / 100) * wireLenPx;
    var jockeyLift = state.jockeyTouching ? 0 : -20;

    ctx.fillStyle = isDark ? '#1e2838' : '#ffffff';
    ctx.strokeStyle = isDark ? '#60a5fa' : '#1d4ed8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(480, 74, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isDark ? '#e2e8f0' : '#17202e';
    ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('G', 480, 74); ctx.textBaseline = 'alphabetic';

    var miniAngle = (state.galvTheta / MAX_DIV) * 0.9;
    var isNull = state.keyClosed && state.jockeyTouching && R > 0 && Math.abs(state.galvTarget) < NULL_THRESH_DIV;
    ctx.strokeStyle = isNull ? '#16a34a' : '#dc2626'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(480, 96); ctx.lineTo(480 + Math.sin(miniAngle) * 28, 96 - Math.cos(miniAngle) * 28); ctx.stroke();

    ctx.strokeStyle = '#0d9488'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(480, 221); ctx.lineTo(480, 108); ctx.stroke();

    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3;
    ctx.beginPath();
    var gExitX = 504, gExitY = 98;
    ctx.moveTo(gExitX, gExitY);
    ctx.bezierCurveTo(gExitX + (jockeyX - gExitX) * 0.45, 134, jockeyX, 168, jockeyX, wireY - 82 + jockeyLift);
    ctx.stroke();

    if (window.LabShell.getState().mode === 'guided' && R > 0) {
      var ideal = computeNullLength(R, getTrueModeResistance(state.wireMode) * state.activeNoiseFactor, state.swapped);
      if (ideal >= 0 && ideal <= 100) {
        var nx = wireX0 + (ideal / 100) * wireLenPx;
        ctx.fillStyle = 'rgba(21,128,61,0.16)';
        ctx.fillRect(nx - 14, wireY - 12, 28, 24);
      }
    }

    var jyTip = wireY + jockeyLift;
    if (isNull) {
      ctx.fillStyle = 'rgba(22, 163, 74, 0.25)';
      ctx.beginPath(); ctx.arc(jockeyX, wireY, 20, 0, Math.PI * 2); ctx.fill();
    }

    var jGrad = ctx.createLinearGradient(jockeyX - 10, jyTip, jockeyX + 10, jyTip);
    jGrad.addColorStop(0, '#92400e'); jGrad.addColorStop(0.5, '#facc15'); jGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = jGrad;
    ctx.beginPath(); ctx.moveTo(jockeyX, jyTip); ctx.lineTo(jockeyX - 11, jyTip - 26); ctx.lineTo(jockeyX + 11, jyTip - 26); ctx.closePath(); ctx.fill();

    ctx.fillStyle = state.dragging ? '#1d4ed8' : '#1f2937';
    roundRect(ctx, jockeyX - 13, jyTip - 82, 26, 56, 8); ctx.fill();
    ctx.strokeStyle = state.dragging ? '#93c5fd' : '#4b5563'; ctx.lineWidth = 2; ctx.stroke();

    var pillY = wireY + 14;
    ctx.fillStyle = isNull ? '#15803d' : (isDark ? '#0f172a' : '#17202e');
    roundRect(ctx, jockeyX - 38, pillY, 76, 24, 6); ctx.fill();
    ctx.strokeStyle = isNull ? '#4ade80' : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px JetBrains Mono, monospace'; ctx.textAlign = 'center';
    ctx.fillText(state.jockeyPos.toFixed(1) + ' cm', jockeyX, pillY + 16);
  }

  function renderGalvanometer() {
    var W = 320, H = 160;
    sizeCanvasDPR(galvCanvas, galvCtx, W, H);
    var ctx = galvCtx;
    var isDark = window.LabShell.getState().theme === 'dark';

    ctx.fillStyle = isDark ? '#141b26' : '#fdfbf5';
    roundRect(ctx, 2, 2, W - 4, H - 4, 8); ctx.fill();
    ctx.strokeStyle = isDark ? '#394861' : '#cbd5e1'; ctx.lineWidth = 2; ctx.stroke();

    var cx = W / 2, cy = 138, rad = 104, minAng = -Math.PI * 0.36, maxAng = Math.PI * 0.36;
    ctx.strokeStyle = 'rgba(22, 163, 74, 0.25)'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(cx, cy, rad - 8, -Math.PI / 2 - 0.04, -Math.PI / 2 + 0.04); ctx.stroke();
    ctx.strokeStyle = isDark ? '#64748b' : '#475569'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, rad, -Math.PI / 2 + minAng, -Math.PI / 2 + maxAng); ctx.stroke();

    ctx.font = 'bold 10px JetBrains Mono, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (var d = -30; d <= 30; d += 2) {
      var ang = -Math.PI / 2 + (d / MAX_DIV) * maxAng;
      var isMaj = d % 10 === 0;
      ctx.strokeStyle = d === 0 ? '#15803d' : (isDark ? '#cbd5e1' : '#1e293b');
      ctx.lineWidth = isMaj ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
      ctx.lineTo(cx + Math.cos(ang) * (rad - (isMaj ? 14 : 7)), cy + Math.sin(ang) * (rad - (isMaj ? 14 : 7)));
      ctx.stroke();
      if (isMaj) {
        ctx.fillStyle = d === 0 ? '#15803d' : (isDark ? '#cbd5e1' : '#334155');
        ctx.fillText(d === 0 ? '0' : String(Math.abs(d)), cx + Math.cos(ang) * (rad - 26), cy + Math.sin(ang) * (rad - 26));
      }
    }

    var isNull = state.keyClosed && state.jockeyTouching && getKnownR() > 0 && Math.abs(state.galvTheta) < NULL_THRESH_DIV;
    var nAng = -Math.PI / 2 + (state.galvTheta / MAX_DIV) * maxAng;
    ctx.strokeStyle = isNull ? '#16a34a' : '#dc2626'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(nAng) * (rad - 6), cy + Math.sin(nAng) * (rad - 6)); ctx.stroke();

    ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e6c675'; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
  }

  function stepAnimationLoop(ts) {
    if (!state.lastRafTime) state.lastRafTime = ts;
    var dt = Math.min(0.05, (ts - state.lastRafTime) / 1000);
    state.lastRafTime = ts;

    var omega0 = 15.0, zeta = 0.62;
    var acc = omega0 * omega0 * (state.galvTarget - state.galvTheta) - 2 * zeta * omega0 * state.galvVel;
    state.galvVel += acc * dt;
    state.galvTheta += state.galvVel * dt;
    if (Math.abs(state.galvTarget - state.galvTheta) < 0.01 && Math.abs(state.galvVel) < 0.01) {
      state.galvTheta = state.galvTarget; state.galvVel = 0;
    }

    el.galvDeflection.textContent = (state.galvTheta >= 0 ? '+' : '') + state.galvTheta.toFixed(1) + ' div';
    el.galvCurrent.textContent = (state.galvIgMa >= 0 ? '+' : '') + state.galvIgMa.toFixed(2) + ' mA';

    renderGalvanometer();
    renderBridgeCanvas();
    window.requestAnimationFrame(stepAnimationLoop);
  }

  function clientXToCm(clientX) {
    var rect = bridgeCanvas.getBoundingClientRect();
    var geo = state.bridgeGeo || { wireX0: 110, wireX1: 850, logicalW: 960 };
    var logicalX = ((clientX - rect.left) / rect.width) * geo.logicalW;
    var frac = (logicalX - geo.wireX0) / (geo.wireX1 - geo.wireX0);
    return Math.round(Math.max(0, Math.min(100, frac * 100)) * 10) / 10;
  }

  function renderPlot() {
    if (!plot) return;
    var rows = obsTable ? obsTable.getRows() : [];
    var m = computeMeansByMode(rows);
    var r1T = state.pair.r1, r2T = state.pair.r2;
    var theoryData = [
      { x: 1, y: r1T },
      { x: 2, y: r2T },
      { x: 3, y: r1T + r2T },
      { x: 4, y: (r1T * r2T) / (r1T + r2T) }
    ];
    var expData = [];
    if (m.r1 !== null) expData.push({ x: 1, y: m.r1 });
    if (m.r2 !== null) expData.push({ x: 2, y: m.r2 });
    if (m.series !== null) expData.push({ x: 3, y: m.series });
    if (m.parallel !== null) expData.push({ x: 4, y: m.parallel });

    var maxY = Math.max(r1T + r2T, 10) * 1.15;
    plot.setConfig({
      title: 'Measured vs Theory (Ω)',
      xLabel: '1:r₁  2:r₂  3:Rₛ  4:Rₚ',
      yLabel: 'Resistance',
      yUnit: 'Ω',
      xRange: [0.5, 4.5],
      yRange: [0, Math.ceil(maxY)]
    });
    plot.setData([
      { name: 'Theory', color: '#b45309', type: 'dashed', data: theoryData, pointRadius: 4, lineWidth: 2 },
      { name: 'Measured Mean', color: window.LabShell.getState().theme === 'dark' ? '#60a5fa' : '#1d4ed8', type: 'line-scatter', data: expData, pointRadius: 6, lineWidth: 2 }
    ], []);
  }

  function updateGuidedChecklist() {
    var lang = window.LabShell.getState().lang;
    var m = computeMeansByMode(obsTable ? obsTable.getRows() : []);
    var steps = [
      { done: m.counts.r1 > 0, en: 'Select "r₁ Only", find null near 50 cm, and log r₁.', hi: '"r₁ Only" chunein, null point dhoondhein aur r₁ log karein.' },
      { done: m.counts.r2 > 0, en: 'Switch to "r₂ Only", adjust R, and log r₂.', hi: '"r₂ Only" par switch karke R adjust karein aur r₂ log karein.' },
      { done: m.counts.series > 0, en: 'Switch to "Series (Rₛ)", adjust R, and log Rₛ.', hi: '"Series (Rₛ)" mode mein reading log karein.' },
      { done: m.counts.parallel > 0, en: 'Switch to "Parallel (Rₚ)", adjust R, and log Rₚ.', hi: '"Parallel (Rₚ)" mode mein reading log karein.' },
      { done: m.counts.r1 > 0 && m.counts.r2 > 0 && m.counts.series > 0 && m.counts.parallel > 0, en: 'Verify Rₛ ≈ r₁+r₂ and Rₚ ≈ r₁r₂/(r₁+r₂) in the Summary Card.', hi: 'Summary Card mein Rₛ ≈ r₁+r₂ aur Rₚ ≈ r₁r₂/(r₁+r₂) verify karein.' }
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
      ? 'Metre bridge se r₁, r₂, unka Series combination (Rₛ = r₁+r₂) aur Parallel combination (Rₚ = r₁r₂/(r₁+r₂)) measure karke laws of combination verify karein.'
      : 'Measure two individual resistance coils r₁ and r₂, then connect them in series and parallel across the metre bridge gap to experimentally verify Rₛ = r₁ + r₂ and Rₚ = r₁r₂ / (r₁ + r₂).';
    el.precautionsList.innerHTML = (PRECAUTIONS[lang] || PRECAUTIONS.en).map(function (t) { return '<li>' + t + '</li>'; }).join('');
  }

  function getCircuitSvgMarkup() {
    return (
      '<svg viewBox="0 0 460 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Series and Parallel Resistance Combinations">' +
      '  <rect x="2" y="2" width="456" height="166" rx="8" fill="#faf8f3" stroke="#d9d4c7" stroke-width="1.5"/>' +
      '  <text x="115" y="28" text-anchor="middle" fill="#1e293b" font-size="12" font-weight="bold">Series: Rₛ = r₁ + r₂</text>' +
      '  <line x1="28" y1="68" x2="60" y2="68" stroke="#334155" stroke-width="2"/>' +
      '  <rect x="60" y="54" width="48" height="28" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.6"/>' +
      '  <text x="84" y="72" text-anchor="middle" fill="#1e40af" font-family="monospace" font-size="11" font-weight="bold">r₁</text>' +
      '  <line x1="108" y1="68" x2="128" y2="68" stroke="#334155" stroke-width="2"/>' +
      '  <rect x="128" y="54" width="48" height="28" rx="4" fill="#ede9fe" stroke="#7c3aed" stroke-width="1.6"/>' +
      '  <text x="152" y="72" text-anchor="middle" fill="#5b21b6" font-family="monospace" font-size="11" font-weight="bold">r₂</text>' +
      '  <line x1="176" y1="68" x2="205" y2="68" stroke="#334155" stroke-width="2"/>' +
      '  <line x1="230" y1="20" x2="230" y2="150" stroke="#cbd5e1" stroke-dasharray="4 4"/>' +
      '  <text x="345" y="28" text-anchor="middle" fill="#1e293b" font-size="12" font-weight="bold">Parallel: 1/Rₚ = 1/r₁ + 1/r₂</text>' +
      '  <line x1="262" y1="90" x2="288" y2="90" stroke="#334155" stroke-width="2"/>' +
      '  <line x1="288" y1="62" x2="288" y2="118" stroke="#334155" stroke-width="2"/>' +
      '  <line x1="288" y1="62" x2="318" y2="62" stroke="#334155" stroke-width="2"/>' +
      '  <rect x="318" y="48" width="52" height="28" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.6"/>' +
      '  <text x="344" y="66" text-anchor="middle" fill="#1e40af" font-family="monospace" font-size="11" font-weight="bold">r₁</text>' +
      '  <line x1="370" y1="62" x2="400" y2="62" stroke="#334155" stroke-width="2"/>' +
      '  <line x1="288" y1="118" x2="318" y2="118" stroke="#334155" stroke-width="2"/>' +
      '  <rect x="318" y="104" width="52" height="28" rx="4" fill="#ede9fe" stroke="#7c3aed" stroke-width="1.6"/>' +
      '  <text x="344" y="122" text-anchor="middle" fill="#5b21b6" font-family="monospace" font-size="11" font-weight="bold">r₂</text>' +
      '  <line x1="370" y1="118" x2="400" y2="118" stroke="#334155" stroke-width="2"/>' +
      '  <line x1="400" y1="62" x2="400" y2="118" stroke="#334155" stroke-width="2"/>' +
      '  <line x1="400" y1="90" x2="428" y2="90" stroke="#334155" stroke-width="2"/>' +
      '</svg>'
    );
  }

  function openViva() { state.hasOpenedViva = true; vivaDrawer.open(); checkMastery(); }

  function openRecord() {
    state.hasOpenedRecord = true;
    var rows = obsTable ? obsTable.getRows() : [];
    var m = computeMeansByMode(rows);
    var tS = state.pair.r1 + state.pair.r2;
    var tP = (state.pair.r1 * state.pair.r2) / (state.pair.r1 + state.pair.r2);

    window.RecordExporter.open({
      practicalId: PRACTICAL_ID,
      title: 'PHY-A3: Verify Laws of Combination (Series & Parallel) Using Metre Bridge',
      aim: 'To verify the laws of combination (series and parallel) of resistances using a metre bridge.',
      apparatus: [
        'Metre bridge (100 cm uniform wire on wooden board)',
        'Two resistance coils r₁ and r₂',
        'Standard Resistance Box (1–100 Ω plug keys)',
        'Zero-center Galvanometer, Leclanché cell (1.5 V), Plug Key K, Jockey, Connecting wires'
      ],
      theoryHtml: '<p>Using a balanced Wheatstone metre bridge, each coil and combination is measured individually: <code>r = R × (100 − l) / l</code>. For series combination <code>Rₛ = r₁ + r₂</code> and for parallel combination <code>Rₚ = r₁r₂ / (r₁ + r₂)</code>.</p>',
      formula: 'r = R(100−l)/l  |  Series: Rₛ = r₁ + r₂  |  Parallel: Rₚ = r₁r₂/(r₁ + r₂)',
      circuitSvg: getCircuitSvgMarkup(),
      observationTableHtml: obsTable ? obsTable.toHTMLTable() : '',
      graphDataUrl: plot ? plot.toDataURL('image/png') : '',
      graphCaption: 'Figure: Experimental vs Theoretical Resistance Comparison',
      calculationHtml:
        '<p>Theoretical Series: <strong>Rₛ = ' + tS.toFixed(2) + ' Ω</strong> | Measured Mean Rₛ: <strong>' + (m.series !== null ? m.series.toFixed(2) + ' Ω' : '—') + '</strong></p>' +
        '<p>Theoretical Parallel: <strong>Rₚ = ' + tP.toFixed(2) + ' Ω</strong> | Measured Mean Rₚ: <strong>' + (m.parallel !== null ? m.parallel.toFixed(2) + ' Ω' : '—') + '</strong></p>',
      resultHtml: '<p>Within experimental error, the measured values of series and parallel combinations agree with theoretical laws <strong>Rₛ = r₁ + r₂</strong> and <strong>Rₚ = r₁r₂ / (r₁ + r₂)</strong>.</p>',
      precautions: PRECAUTIONS.en,
      sourcesOfError: ['End resistances at soldered copper strips.', 'Contact resistance at coil joints.', 'Non-uniformity or heating of bridge wire.'],
      filename: 'PHY-A3-Series-Parallel-Record.html'
    });
    checkMastery();
  }

  function bindEvents() {
    el.pairSelect.addEventListener('change', function () {
      loadPair(el.pairSelect.value);
      if (obsTable && obsTable.getRows().length) obsTable.clear();
      setResistanceExact(Math.max(1, Math.round(getTrueModeResistance(state.wireMode))));
      window.LabShell.toast('Loaded ' + state.pair.name, 'info');
      renderPlot();
    });

    document.querySelectorAll('.wiring-btn[data-wire-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.wireMode = this.dataset.wireMode;
        window.LabShell.playSound('click');
        updatePhysicsTarget();
        updateAllReadouts();
        renderPlot();
      });
    });

    el.btnNoise.addEventListener('click', function () {
      state.noiseEnabled = !state.noiseEnabled;
      el.btnNoise.setAttribute('aria-pressed', state.noiseEnabled ? 'true' : 'false');
      rerollNoise();
      window.LabShell.playSound('click');
      updatePhysicsTarget();
      updateAllReadouts();
    });

    el.btnKeyK.addEventListener('click', function () {
      state.keyClosed = !state.keyClosed;
      window.LabShell.playSound(state.keyClosed ? 'plug' : 'unplug');
      updatePhysicsTarget();
      updateAllReadouts();
    });

    el.btnSwapGaps.addEventListener('click', function () {
      state.swapped = !state.swapped;
      window.LabShell.playSound('click');
      updatePhysicsTarget();
      updateAllReadouts();
    });

    el.btnJockeyTouch.addEventListener('click', function () {
      state.jockeyTouching = !state.jockeyTouching;
      window.LabShell.playSound('tap');
      updatePhysicsTarget();
      updateAllReadouts();
    });

    document.querySelectorAll('.jockey-btn[data-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.jockeyTouching = true;
        state.hasMovedJockey = true;
        state.jockeyPos = Math.max(0, Math.min(100, Math.round((state.jockeyPos + Number(this.dataset.step)) * 10) / 10));
        window.LabShell.playSound('tap');
        updatePhysicsTarget();
        updateAllReadouts();
      });
    });

    el.btnAllPlugsIn.addEventListener('click', function () { setResistanceExact(0); window.LabShell.playSound('plug'); });
    el.btnQuickBalance.addEventListener('click', function () {
      var sug = Math.max(1, Math.round(getTrueModeResistance(state.wireMode)));
      setResistanceExact(sug);
      window.LabShell.playSound('unplug');
      window.LabShell.toast('Set R = ' + sug + ' Ω for ' + WIRE_MODES[state.wireMode].tag, 'info');
    });

    el.btnLogReading.addEventListener('click', function () {
      var R = getKnownR();
      if (R <= 0 || !state.keyClosed || !state.jockeyTouching) {
        window.LabShell.playSound('error');
        window.LabShell.toast('Close Key K, set R > 0 Ω, and touch jockey first.', 'warn');
        return;
      }
      var l = state.jockeyPos;
      var computedX = computeFormulaX(R, l, state.swapped);
      if (!isFinite(computedX)) return;
      obsTable.addRow({
        modeKey: state.wireMode,
        modeTag: WIRE_MODES[state.wireMode].tag,
        gap: state.swapped ? 'Swapped (X|R)' : 'Normal (R|X)',
        R: R,
        l: Number(l.toFixed(1)),
        lComp: Number((100 - l).toFixed(1)),
        X: Number(computedX.toFixed(2))
      });
      window.LabShell.playSound('log');
      rerollNoise();
      updatePhysicsTarget();
      updateAllReadouts();
      updateGuidedChecklist();
      renderPlot();
      checkMastery();
    });

    el.btnOpenViva.addEventListener('click', openViva);
    el.btnOpenRecord.addEventListener('click', openRecord);

    bridgeCanvas.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      state.dragging = true;
      state.jockeyTouching = true;
      state.hasMovedJockey = true;
      try { bridgeCanvas.setPointerCapture(e.pointerId); } catch (_) {}
      state.jockeyPos = clientXToCm(e.clientX);
      window.LabShell.playSound('tap');
      updatePhysicsTarget();
      updateAllReadouts();
    });
    bridgeCanvas.addEventListener('pointermove', function (e) {
      if (!state.dragging) return;
      e.preventDefault();
      var next = clientXToCm(e.clientX);
      if (next !== state.jockeyPos) {
        state.jockeyPos = next;
        updatePhysicsTarget();
        updateAllReadouts();
      }
    });
    function endDrag(e) {
      if (!state.dragging) return;
      state.dragging = false;
      try { bridgeCanvas.releasePointerCapture(e.pointerId); } catch (_) {}
    }
    bridgeCanvas.addEventListener('pointerup', endDrag);
    bridgeCanvas.addEventListener('pointercancel', endDrag);

    window.addEventListener('resize', function () {
      renderBridgeCanvas();
      renderGalvanometer();
      if (plot && typeof plot.render === 'function') plot.render();
    });
  }

  function boot() {
    cacheDom();
    loadPair('pairA');
    initSharedModules();
    buildPlugGrid();
    el.circuitMiniWrap.innerHTML = getCircuitSvgMarkup();
    applyLanguage(window.LabShell.getState().lang);
    bindEvents();
    updatePhysicsTarget();
    updateAllReadouts();
    updateGuidedChecklist();
    renderPlot();
    window.requestAnimationFrame(stepAnimationLoop);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
