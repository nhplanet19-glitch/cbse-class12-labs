/* ============================================================================
   PHY-A1 — Resistivity of Two / Three Wires by Plotting V vs I Graph
   CBSE Class 12 Virtual Practical Labs Suite | Zero-bundler classic script
   ============================================================================ */
(function () {
  'use strict';

  /* --------------------------------------------------------------------------
     Wire Materials Database (NIST / NCERT Standard Values at 20 °C)
     -------------------------------------------------------------------------- */
  var WIRES = {
    nichrome: {
      key: 'nichrome',
      name: 'Nichrome',
      nameHi: 'Nichrome',
      rho: 1.10e-6,        // Ω·m
      diameterMm: 0.42,    // mm (SWG ~27)
      color: '#cbd5e1',
      stroke: '#64748b'
    },
    constantan: {
      key: 'constantan',
      name: 'Constantan',
      nameHi: 'Constantan',
      rho: 4.90e-7,        // Ω·m
      diameterMm: 0.34,    // mm
      color: '#d99b66',
      stroke: '#9a5b2b'
    },
    manganin: {
      key: 'manganin',
      name: 'Manganin',
      nameHi: 'Manganin',
      rho: 4.40e-7,        // Ω·m
      diameterMm: 0.36,    // mm
      color: '#c9a23f',
      stroke: '#8a6919'
    },
    random: {
      key: 'random',
      name: 'Exam Unknown',
      nameHi: 'Exam Unknown',
      rho: 7.80e-7,
      diameterMm: 0.40,
      color: '#94a3b8',
      stroke: '#475569'
    }
  };

  function generateRandomWire() {
    var rho = (4.2 + Math.random() * 8.0) * 1e-7; // 4.2e-7 to 12.2e-7 Ω·m
    var d = Number((0.30 + Math.random() * 0.22).toFixed(2)); // 0.30 to 0.52 mm
    WIRES.random.rho = rho;
    WIRES.random.diameterMm = d;
  }

  /* --------------------------------------------------------------------------
     Viva Voce Q&As (EN + Hinglish)
     -------------------------------------------------------------------------- */
  var VIVA_QUESTIONS = [
    {
      tag: 'Ohm\'s Law',
      q: "State Ohm's law and its main limitation.",
      a: 'At constant temperature and physical conditions, the current I through a conductor is directly proportional to the potential difference V across it (V = IR). It fails for non-ohmic devices like diodes and when temperature changes significantly.',
      qHi: "Ohm's law aur uski main limitation batao.",
      aHi: 'Constant temperature par conductor se behne wala current I, uske across potential difference V ke directly proportional hota hai (V = IR). Diode jaise non-ohmic devices ya temperature badalne par ye fail ho jata hai.'
    },
    {
      tag: 'Precaution',
      q: 'Why should current be passed only for a short duration while taking readings?',
      a: "Continuous current causes Joule heating (I²Rt), raising the wire's temperature and increasing its resistance, which bends the V–I graph.",
      qHi: 'Reading lete waqt key ko sirf thodi der ke liye kyun band karte hain?',
      aHi: 'Lagatar current se Joule heating (I²Rt) hoti hai, jisse wire garam hokar resistance badh jata hai aur V–I graph seedha nahi rehta.'
    },
    {
      tag: 'Screw Gauge',
      q: 'Why is the diameter of the wire measured in two mutually perpendicular directions?',
      a: 'To check for non-circularity (ovality) and obtain a more accurate mean diameter since cross-sectional area A = πd²/4 depends on d².',
      qHi: 'Wire ka diameter do perpendicular directions me kyun naapte hain?',
      aHi: 'Taaki wire ki ovality/non-uniformity check ho sake aur accurate mean d mile, kyunki area A = πd²/4 me d square hota hai.'
    },
    {
      tag: 'Resistivity',
      q: 'What is the SI unit of resistivity, and does it depend on the length of the wire?',
      a: 'The SI unit is ohm-metre (Ω·m). Resistivity is a material property and does NOT depend on length or area; it depends only on the nature of the material and temperature.',
      qHi: 'Resistivity ki SI unit kya hai, aur kya ye wire ki length par depend karti hai?',
      aHi: 'SI unit ohm-metre (Ω·m) hai. Resistivity material ki property hai — ye length ya area par depend NAHI karti, sirf material aur temperature par depend karti hai.'
    },
    {
      tag: 'Circuit',
      q: 'Why is an ammeter connected in series and a voltmeter in parallel?',
      a: 'An ammeter has very low resistance to measure full current without dropping voltage; a voltmeter has very high resistance so it draws negligible current from the circuit.',
      qHi: 'Ammeter ko series me aur voltmeter ko parallel me kyun lagate hain?',
      aHi: 'Ammeter ka resistance bahut kam hota hai taaki poora current flow ho bina voltage drop ke; voltmeter ka resistance bahut zyada hota hai taaki woh circuit se negligible current le.'
    },
    {
      tag: 'Material',
      q: 'Why do we prefer manganin or constantan wires for standard resistance coils?',
      a: 'They have high resistivity and a very low temperature coefficient of resistance (α), so their resistance remains nearly constant with heating.',
      qHi: 'Standard resistance coils ke liye manganin ya constantan kyun use karte hain?',
      aHi: 'Inki resistivity high hoti hai aur temperature coefficient (α) bahut kam hota hai, isliye heat hone par bhi resistance lagbhag constant rehta hai.'
    }
  ];

  var PRECAUTIONS_EN = [
    'Keep all electrical connections clean, tight, and free from oxide layers.',
    'Close the plug key K only while taking readings to prevent Joule heating of the wire.',
    'Check and apply zero error correction (d_corr = d_obs − e) for the screw gauge.',
    'Read ammeter and voltmeter needles vertically to avoid parallax error.',
    'Record at least 5–6 readings spanning low to high rheostat positions.'
  ];
  var PRECAUTIONS_HI = [
    'Sabhi connections saaf aur tight rakhein taaki contact resistance kam rahe.',
    'Joule heating se bachne ke liye plug key K sirf reading lete waqt hi close karein.',
    'Screw gauge ka zero error zaroor check karein aur d_corr = d_obs − e lagayein.',
    'Parallax error se bachne ke liye meter needle ko seedha upar se padhein.',
    'Rheostat ko alag-alag jagah rakh kar kam se kam 5–6 V–I readings lein.'
  ];

  /* --------------------------------------------------------------------------
     Simulation State
     -------------------------------------------------------------------------- */
  var state = {
    wireKey: 'nichrome',
    lengthCm: 60,        // 20–100 cm
    emf: 4.5,            // V
    rInt: 0.6,           // Ω
    rA: 0.05,            // Ω (low ammeter resistance)
    rheostatMax: 25,     // Ω
    rheostatR: 10.0,     // Ω
    keyClosed: true,
    noiseEnabled: false,
    fineMeters: false,   // false: 0.05A/0.1V, true: 0.02A/0.05V

    // Smoothed meter needle targets & current rendered values
    iTarget: 0,
    iDisplay: 0,
    vTarget: 0,
    vDisplay: 0,
    iMeasured: 0,
    vMeasured: 0,

    // Screw gauge state
    sgPitch: 0.5,        // 0.5 or 1.0 mm
    sgDivs: 50,          // 50 or 100
    sgLC: 0.01,          // mm
    sgZeroError: 0,      // mm
    sgThimbleTotalDiv: 40, // total divisions rotated from 0 (each = 0.01 mm)
    diamReadings: [],    // [{ dir: '∥'|'⊥', obs: number, corr: number }]

    // Saved wire summaries
    summaries: [],       // [{ wireKey, name, R, L_m, d_mm, A_m2, rho, rhoStd, errPct }]

    // Guide milestone flags
    hasAdjustedRheo: false,
    hasClampedGauge: false,

    // Animation phase
    chargePhase: 0
  };

  /* --------------------------------------------------------------------------
     DOM References
     -------------------------------------------------------------------------- */
  var el = {
    wireSelect: document.getElementById('wireSelect'),
    btnLenDec: document.getElementById('btnLenDec'),
    btnLenInc: document.getElementById('btnLenInc'),
    wireLengthVal: document.getElementById('wireLengthVal'),
    btnNoise: document.getElementById('btnNoise'),
    btnMeterLC: document.getElementById('btnMeterLC'),
    meterLCLabel: document.getElementById('meterLCLabel'),
    btnKeyK: document.getElementById('btnKeyK'),
    keyKLabel: document.getElementById('keyKLabel'),

    circuitCanvas: document.getElementById('circuitCanvas'),
    ammeterCanvas: document.getElementById('ammeterCanvas'),
    voltmeterCanvas: document.getElementById('voltmeterCanvas'),
    screwGaugeCanvas: document.getElementById('screwGaugeCanvas'),

    liveRheo: document.getElementById('liveRheo'),
    ammeterVal: document.getElementById('ammeterVal'),
    voltmeterVal: document.getElementById('voltmeterVal'),
    ammeterLCInfo: document.getElementById('ammeterLCInfo'),
    voltmeterLCInfo: document.getElementById('voltmeterLCInfo'),

    sgPitchSelect: document.getElementById('sgPitchSelect'),
    sgZeroSelect: document.getElementById('sgZeroSelect'),
    sgLCBadge: document.getElementById('sgLCBadge'),
    sgPSR: document.getElementById('sgPSR'),
    sgCSR: document.getElementById('sgCSR'),
    sgObs: document.getElementById('sgObs'),
    sgCorr: document.getElementById('sgCorr'),
    btnClampWire: document.getElementById('btnClampWire'),
    btnLogDiam: document.getElementById('btnLogDiam'),
    btnClearDiam: document.getElementById('btnClearDiam'),
    diamChips: document.getElementById('diamChips'),

    btnLogReading: document.getElementById('btnLogReading'),
    btnSaveWireSummary: document.getElementById('btnSaveWireSummary'),
    btnOpenViva: document.getElementById('btnOpenViva'),
    btnOpenRecord: document.getElementById('btnOpenRecord'),

    readingCountBadge: document.getElementById('readingCountBadge'),
    liveSlopeBadge: document.getElementById('liveSlopeBadge'),
    graphSlopeBadge: document.getElementById('graphSlopeBadge'),
    summaryTableBody: document.getElementById('summaryTableBody'),
    guideList: document.getElementById('guideList'),
    guideProgressBadge: document.getElementById('guideProgressBadge'),
    precautionsList: document.getElementById('precautionsList'),
    circuitMiniWrap: document.getElementById('circuitMiniWrap')
  };

  /* --------------------------------------------------------------------------
     Physics Engine
     -------------------------------------------------------------------------- */
  function getActiveWire() {
    return WIRES[state.wireKey] || WIRES.nichrome;
  }

  function getWireResistance() {
    var w = getActiveWire();
    var L_m = state.lengthCm / 100;
    var d_m = w.diameterMm / 1000;
    var A_m2 = Math.PI * d_m * d_m / 4;
    return (w.rho * L_m) / A_m2;
  }

  function getMeterLC() {
    return state.fineMeters
      ? { iLC: 0.02, vLC: 0.05 }
      : { iLC: 0.05, vLC: 0.10 };
  }

  function snapToLC(val, lc) {
    return Math.round(val / lc) * lc;
  }

  function deterministicNoise(seed) {
    var s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    var r = s - Math.floor(s);
    return (r * 2 - 1) * 0.015; // ±1.5%
  }

  function solveCircuit() {
    var Rwire = getWireResistance();
    if (!state.keyClosed) {
      state.iTarget = 0;
      state.vTarget = 0;
      state.iMeasured = 0;
      state.vMeasured = 0;
      return;
    }

    var Rtotal = state.rInt + state.rA + Rwire + state.rheostatR;
    var I_exact = state.emf / Rtotal;
    var V_exact = I_exact * Rwire;

    var iRead = I_exact;
    var vRead = V_exact;
    if (state.noiseEnabled) {
      var seed = Math.round(state.rheostatR * 10) + state.lengthCm;
      iRead = I_exact * (1 + deterministicNoise(seed));
      vRead = V_exact * (1 + deterministicNoise(seed + 17));
    }

    // Clamp to meter ranges (0–3 A, 0–5 V)
    iRead = Math.max(0, Math.min(3.0, iRead));
    vRead = Math.max(0, Math.min(5.0, vRead));

    var lc = getMeterLC();
    state.iTarget = iRead;
    state.vTarget = vRead;
    state.iMeasured = Number(snapToLC(iRead, lc.iLC).toFixed(2));
    state.vMeasured = Number(snapToLC(vRead, lc.vLC).toFixed(2));
  }

  function getScrewGaugeReadings() {
    var totalMm = state.sgThimbleTotalDiv * state.sgLC;
    var fullTurns = Math.floor((state.sgThimbleTotalDiv + 1e-9) / state.sgDivs);
    var csr = Math.round(state.sgThimbleTotalDiv - fullTurns * state.sgDivs);
    if (csr === state.sgDivs) csr = 0;
    var psr = fullTurns * state.sgPitch;
    var obs = psr + csr * state.sgLC;
    var corr = Math.max(0, obs - state.sgZeroError);
    return {
      totalMm: totalMm,
      psr: psr,
      csr: csr,
      obs: obs,
      corr: corr
    };
  }

  function getMeanDiameterMm() {
    if (!state.diamReadings.length) return null;
    var sum = 0;
    state.diamReadings.forEach(function (r) { sum += r.corr; });
    return sum / state.diamReadings.length;
  }

  function computeSlopeOLS(rows) {
    var pts = rows.filter(function (r) {
      return r.wireKey === state.wireKey && isFinite(r.i) && isFinite(r.v) && r.i > 0;
    });
    if (pts.length === 0) return null;
    if (pts.length === 1) {
      var rSingle = pts[0].v / pts[0].i;
      return { slope: rSingle, intercept: 0, pts: pts, x1: 0, y1: 0, x2: pts[0].i, y2: pts[0].v };
    }
    var n = pts.length;
    var sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
    pts.forEach(function (p) {
      sumX += p.i; sumY += p.v;
      sumXY += p.i * p.v;
      sumXX += p.i * p.i;
    });
    var denom = n * sumXX - sumX * sumX;
    var slope = Math.abs(denom) > 1e-10 ? (n * sumXY - sumX * sumY) / denom : (sumY / sumX);
    var intercept = (sumY - slope * sumX) / n;
    var minX = Math.min.apply(null, pts.map(function (p) { return p.i; }));
    var maxX = Math.max.apply(null, pts.map(function (p) { return p.i; }));
    var span = maxX - minX;
    var x1 = Math.max(0, minX);
    var x2 = maxX + (span < 0.05 ? 0.1 : 0);
    return {
      slope: slope,
      intercept: intercept,
      pts: pts,
      x1: x1,
      y1: slope * x1 + intercept,
      x2: x2,
      y2: slope * x2 + intercept
    };
  }

  function formatSci(val) {
    if (!isFinite(val)) return '—';
    var exp = Math.floor(Math.log10(Math.abs(val) || 1));
    var mant = val / Math.pow(10, exp);
    return mant.toFixed(2) + '×10^' + exp;
  }

  /* --------------------------------------------------------------------------
     Shared Components Init
     -------------------------------------------------------------------------- */
  var vivaDrawer = window.VivaDrawer.create({
    title: 'PHY-A1 Viva Voce — Ohm\'s Law & Resistivity',
    questions: VIVA_QUESTIONS,
    onViewed: function (count) {
      if (count >= 3 && obsTable.getRows().length >= 3) {
        window.LabShell.markMastered('phy-a01');
      }
    }
  });

  var obsTable = window.ObsTable.create('#obsTableMount', {
    caption: 'V–I Readings (Current Wire Highlighted)',
    exportFilename: 'phy-a01-resistivity-observations.csv',
    emptyMessage: 'Drag the rheostat wiper and tap "+ Log (V, I)" to record 5–6 readings.',
    columns: [
      { key: 'wireName', label: 'Wire', mono: false },
      { key: 'lengthCm', label: 'L', unit: 'cm', format: function (v) { return String(v); } },
      { key: 'v', label: 'V', unit: 'V', format: function (v) { return Number(v).toFixed(2); } },
      { key: 'i', label: 'I', unit: 'A', format: function (v) { return Number(v).toFixed(2); } },
      { key: 'r', label: 'V/I', unit: 'Ω', format: function (v) { return isFinite(v) ? Number(v).toFixed(2) : '—'; } }
    ],
    summaryFn: function (rows) {
      var fit = computeSlopeOLS(rows);
      var meanD = getMeanDiameterMm();
      var L_m = state.lengthCm / 100;
      var items = [
        { label: 'Active Wire', value: getActiveWire().name },
        { label: 'Graph Slope R', value: fit ? fit.slope.toFixed(2) : '—', unit: 'Ω', highlight: true },
        { label: 'Mean d (corr)', value: meanD !== null ? meanD.toFixed(3) : '—', unit: 'mm' }
      ];
      if (fit && meanD !== null) {
        var d_m = meanD / 1000;
        var A = Math.PI * d_m * d_m / 4;
        var rho = fit.slope * A / L_m;
        items.push({ label: 'Resistivity ρ', value: formatSci(rho), unit: 'Ω·m', highlight: true });
      }
      return items;
    },
    onChange: function (rows) {
      el.readingCountBadge.textContent = rows.length + (rows.length === 1 ? ' reading' : ' readings');
      updatePlot();
      updateGuide();
      if (rows.length >= 2) window.LabShell.markPracticed('phy-a01');
      if (rows.length >= 5 && (state.diamReadings.length >= 2 || state.summaries.length >= 1)) {
        window.LabShell.markMastered('phy-a01');
      }
    }
  });

  var plotEngine = window.PlotEngine.create('#plotMount', {
    title: 'Potential Difference (V) vs Current (I)',
    xLabel: 'Current I',
    yLabel: 'Voltage V',
    xUnit: 'A',
    yUnit: 'V',
    height: 290,
    showGrid: true,
    showLegend: true,
    series: []
  });

  window.LabShell.init({
    practicalId: 'phy-a01',
    code: 'PHY-A1',
    title: 'Resistivity of Wires by V–I Graph',
    subject: 'physics',
    onViva: function () { vivaDrawer.open(); },
    onRecord: openRecordModal,
    onStateChange: function () {
      applyLanguage();
      drawAll();
      updateGuide();
    }
  });

  /* --------------------------------------------------------------------------
     Update Plot with Best-Fit Line + Slope Triangle
     -------------------------------------------------------------------------- */
  function updatePlot() {
    var rows = obsTable.getRows();
    var fit = computeSlopeOLS(rows);
    var activePts = rows
      .filter(function (r) { return r.wireKey === state.wireKey; })
      .map(function (r) { return { x: r.i, y: r.v }; })
      .sort(function (a, b) { return a.x - b.x; });

    var series = [];
    if (activePts.length) {
      series.push({
        name: getActiveWire().name + ' Readings',
        type: 'scatter',
        color: '#1d4ed8',
        pointRadius: 5,
        data: activePts
      });
    }

    if (fit && fit.pts.length >= 2) {
      var xStart = 0;
      var xEnd = fit.x2 * 1.08;
      series.push({
        name: 'Best-Fit Line',
        type: 'line',
        color: '#dc2626',
        lineWidth: 2,
        data: [
          { x: xStart, y: Math.max(0, fit.slope * xStart + fit.intercept) },
          { x: xEnd, y: fit.slope * xEnd + fit.intercept }
        ]
      });

      // Slope triangle (horizontal run + vertical rise)
      var tx1 = fit.x1 + (fit.x2 - fit.x1) * 0.15;
      var tx2 = fit.x1 + (fit.x2 - fit.x1) * 0.85;
      var ty1 = fit.slope * tx1 + fit.intercept;
      var ty2 = fit.slope * tx2 + fit.intercept;
      if (tx2 > tx1 + 0.01) {
        series.push({
          name: 'Slope ΔV/ΔI',
          type: 'dashed',
          color: '#15803d',
          lineWidth: 1.8,
          data: [
            { x: tx1, y: ty1 },
            { x: tx2, y: ty1 },
            { x: tx2, y: ty2 }
          ]
        });
      }

      el.liveSlopeBadge.textContent = 'R = ' + fit.slope.toFixed(2) + ' Ω';
      el.graphSlopeBadge.textContent = 'ΔV/ΔI = ' + fit.slope.toFixed(2) + ' Ω';
    } else if (fit) {
      el.liveSlopeBadge.textContent = 'R ≈ ' + fit.slope.toFixed(2) + ' Ω';
      el.graphSlopeBadge.textContent = 'Need ≥2 pts';
    } else {
      el.liveSlopeBadge.textContent = 'R = — Ω';
      el.graphSlopeBadge.textContent = 'ΔV/ΔI = — Ω';
    }

    var xMax = activePts.length ? Math.max(0.4, Math.max.apply(null, activePts.map(function (p) { return p.x; })) * 1.18) : 1.0;
    var yMax = activePts.length ? Math.max(1.0, Math.max.apply(null, activePts.map(function (p) { return p.y; })) * 1.2) : 5.0;

    plotEngine.setConfig({
      title: getActiveWire().name + ' — V vs I Graph',
      xRange: [0, Number(xMax.toFixed(2))],
      yRange: [0, Number(yMax.toFixed(2))]
    });
    plotEngine.setData(series);
  }

  /* --------------------------------------------------------------------------
     Theme Helper & High-DPI Canvas Setup
     -------------------------------------------------------------------------- */
  function isDark() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function prepCanvas(canvas, logicalW, logicalH) {
    var dpr = Math.min(2.5, window.devicePixelRatio || 1);
    var targetW = Math.round(logicalW * dpr);
    var targetH = Math.round(logicalH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  /* --------------------------------------------------------------------------
     Circuit Bench Canvas (960 × 540) with Draggable Rheostat Wiper
     -------------------------------------------------------------------------- */
  var RHEO_X1 = 560;
  var RHEO_X2 = 860;
  var RHEO_Y = 176;

  function drawCircuitBench() {
    var canvas = el.circuitCanvas;
    var W = 960, H = 540;
    var ctx = prepCanvas(canvas, W, H);
    var dark = isDark();

    // Lab bench backdrop
    ctx.fillStyle = dark ? '#111827' : '#f4efe6';
    ctx.fillRect(0, 0, W, H);

    // Subtle bench wood strip at bottom
    var benchGrad = ctx.createLinearGradient(0, 465, 0, H);
    benchGrad.addColorStop(0, dark ? '#2a221c' : '#8b5e34');
    benchGrad.addColorStop(1, dark ? '#1d1713' : '#6f451f');
    ctx.fillStyle = benchGrad;
    ctx.fillRect(0, 465, W, H - 465);

    // Connecting copper wires
    var wireColor = state.keyClosed ? (dark ? '#f59e0b' : '#b45309') : (dark ? '#64748b' : '#94a3b8');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = wireColor;

    // Main loop path: Battery(140,175) -> Key(315,175) -> Ammeter(450,175) -> Rheostat(560..860,175) -> down to (860,365) -> Wire(790..260,365) -> up to Battery(140,365)
    ctx.beginPath();
    ctx.moveTo(140, 175);
    ctx.lineTo(270, 175);
    ctx.moveTo(355, 175);
    ctx.lineTo(410, 175);
    ctx.moveTo(495, 175);
    ctx.lineTo(RHEO_X1, 175);
    // Wiper connects out to right terminal
    var frac = state.rheostatR / state.rheostatMax;
    var wiperX = RHEO_X1 + 20 + frac * (RHEO_X2 - RHEO_X1 - 40);
    ctx.moveTo(wiperX, 134);
    ctx.lineTo(895, 134);
    ctx.lineTo(895, 365);
    ctx.lineTo(790, 365);
    // Left side of wire back to battery
    ctx.moveTo(260, 365);
    ctx.lineTo(140, 365);
    ctx.lineTo(140, 240);
    ctx.stroke();

    // Animated conventional current dots when Key K closed
    if (state.keyClosed && state.iTarget > 0.01) {
      var speed = Math.min(2.8, Math.max(0.25, state.iTarget * 1.1));
      var phase = state.chargePhase * speed;
      ctx.fillStyle = dark ? '#38bdf8' : '#1d4ed8';
      var segments = [
        [140, 175, 270, 175],
        [355, 175, 410, 175],
        [495, 175, RHEO_X1, 175],
        [wiperX, 134, 895, 134],
        [895, 134, 895, 365],
        [895, 365, 790, 365],
        [260, 365, 140, 365],
        [140, 365, 140, 240]
      ];
      segments.forEach(function (seg) {
        var dx = seg[2] - seg[0], dy = seg[3] - seg[1];
        var len = Math.hypot(dx, dy);
        var spacing = 42;
        var offset = (phase * 38) % spacing;
        for (var d = offset; d < len; d += spacing) {
          var px = seg[0] + (dx / len) * d;
          var py = seg[1] + (dy / len) * d;
          ctx.beginPath();
          ctx.arc(px, py, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    // 1. Battery Eliminator
    ctx.fillStyle = dark ? '#1e293b' : '#334155';
    ctx.strokeStyle = dark ? '#475569' : '#1e293b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(72, 165, 108, 92, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(88, 180, 76, 30);
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.emf.toFixed(1) + ' V DC', 126, 195);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('BATTERY (E)', 126, 232);
    // Terminals
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(140, 175, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.arc(140, 240, 6, 0, Math.PI * 2); ctx.fill();

    // 2. Plug Key K
    ctx.fillStyle = dark ? '#1f2937' : '#26211e';
    ctx.beginPath(); ctx.roundRect(262, 152, 102, 46, 6); ctx.fill();
    ctx.strokeStyle = '#c9a23f';
    ctx.lineWidth = 2;
    ctx.strokeRect(262, 152, 102, 46);
    // Brass blocks
    ctx.fillStyle = '#c9a23f';
    ctx.fillRect(272, 164, 28, 22);
    ctx.fillRect(326, 164, 28, 22);
    // Key plug
    if (state.keyClosed) {
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(313, 175, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(305, 155, 16, 12);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(313, 175, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.fillStyle = dark ? '#e2e8f0' : '#1e293b';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(state.keyClosed ? 'Key K (Closed)' : 'Key K (Open)', 313, 218);

    // 3. Inline Ammeter Symbol Badge
    ctx.fillStyle = dark ? '#1e293b' : '#ffffff';
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(452, 175, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1d4ed8';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('A', 452, 169);
    ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(state.iMeasured.toFixed(2) + 'A', 452, 190);

    // 4. Wire-Wound Rheostat (DRAGGABLE)
    // Ceramic cylinder
    var cylGrad = ctx.createLinearGradient(0, RHEO_Y - 22, 0, RHEO_Y + 26);
    cylGrad.addColorStop(0, dark ? '#475569' : '#94a3b8');
    cylGrad.addColorStop(0.5, dark ? '#334155' : '#cbd5e1');
    cylGrad.addColorStop(1, dark ? '#1e293b' : '#64748b');
    ctx.fillStyle = cylGrad;
    ctx.beginPath(); ctx.roundRect(RHEO_X1, RHEO_Y - 22, RHEO_X2 - RHEO_X1, 48, 8); ctx.fill();

    // Coils
    ctx.strokeStyle = dark ? '#cbd5e1' : '#475569';
    ctx.lineWidth = 1.6;
    for (var cx = RHEO_X1 + 12; cx < RHEO_X2 - 10; cx += 6.5) {
      ctx.beginPath();
      ctx.moveTo(cx, RHEO_Y - 21);
      ctx.lineTo(cx + 3, RHEO_Y + 25);
      ctx.stroke();
    }

    // Active coil highlight
    ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
    ctx.fillRect(RHEO_X1 + 6, RHEO_Y - 21, Math.max(0, wiperX - (RHEO_X1 + 6)), 46);

    // Top metal guide rod
    ctx.fillStyle = dark ? '#94a3b8' : '#64748b';
    ctx.fillRect(RHEO_X1 - 8, 128, (RHEO_X2 - RHEO_X1) + 16, 12);

    // Legs
    ctx.fillStyle = dark ? '#1e293b' : '#334155';
    ctx.fillRect(RHEO_X1 - 6, RHEO_Y - 26, 16, 62);
    ctx.fillRect(RHEO_X2 - 10, RHEO_Y - 26, 16, 62);

    // Draggable Brass Wiper Knob
    ctx.fillStyle = '#c9a23f';
    ctx.strokeStyle = '#785a14';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(wiperX - 18, 110, 36, 48, 8); ctx.fill(); ctx.stroke();
    // Grip ridges
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.4;
    for (var gx = wiperX - 8; gx <= wiperX + 8; gx += 4) {
      ctx.beginPath(); ctx.moveTo(gx, 118); ctx.lineTo(gx, 146); ctx.stroke();
    }
    // Pointer arrow down to coil
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(wiperX, RHEO_Y - 12);
    ctx.lineTo(wiperX - 6, RHEO_Y - 26);
    ctx.lineTo(wiperX + 6, RHEO_Y - 26);
    ctx.closePath();
    ctx.fill();

    // Rheostat label
    ctx.fillStyle = dark ? '#f8fafc' : '#1e293b';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Rheostat (R_rh = ' + state.rheostatR.toFixed(1) + ' Ω)', (RHEO_X1 + RHEO_X2) / 2, 224);

    // 5. Wooden Metre Scale + Test Wire Sample
    var activeWire = getActiveWire();
    var scaleLeft = 240, scaleRight = 810, scaleY = 392;
    ctx.fillStyle = dark ? '#4a3520' : '#deb887';
    ctx.strokeStyle = dark ? '#7c5a37' : '#8b5e34';
    ctx.lineWidth = 2;
    ctx.fillRect(scaleLeft, scaleY, scaleRight - scaleLeft, 44);
    ctx.strokeRect(scaleLeft, scaleY, scaleRight - scaleLeft, 44);

    // Graduations 0–100 cm
    ctx.strokeStyle = dark ? '#f3e8d2' : '#3b2412';
    ctx.fillStyle = dark ? '#f3e8d2' : '#3b2412';
    ctx.font = '10px monospace';
    for (var cm = 0; cm <= 100; cm += 5) {
      var sx = scaleLeft + 15 + (cm / 100) * (scaleRight - scaleLeft - 30);
      var major = cm % 10 === 0;
      ctx.lineWidth = major ? 1.5 : 1;
      ctx.beginPath(); ctx.moveTo(sx, scaleY); ctx.lineTo(sx, scaleY + (major ? 14 : 8)); ctx.stroke();
      if (major) ctx.fillText(String(cm), sx, scaleY + 26);
    }

    // Test Wire Sample scaled visually to state.lengthCm
    var wireFrac = state.lengthCm / 100;
    var wSpan = (scaleRight - scaleLeft - 40) * Math.max(0.25, wireFrac);
    var wx1 = 525 - wSpan / 2;
    var wx2 = 525 + wSpan / 2;

    // Leads from fixed posts (260,365) and (790,365) to active wire clips
    ctx.strokeStyle = wireColor;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(260, 365); ctx.lineTo(wx1, 365);
    ctx.moveTo(790, 365); ctx.lineTo(wx2, 365);
    ctx.stroke();

    // Actual resistance wire
    ctx.strokeStyle = activeWire.color;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(wx1, 365); ctx.lineTo(wx2, 365); ctx.stroke();
    ctx.strokeStyle = activeWire.stroke;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(wx1, 367.5); ctx.lineTo(wx2, 367.5); ctx.stroke();

    // Crocodile clips
    ctx.fillStyle = '#c9a23f';
    ctx.beginPath(); ctx.arc(wx1, 365, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(wx2, 365, 7, 0, Math.PI * 2); ctx.fill();

    // Wire label
    ctx.fillStyle = dark ? '#f8fafc' : '#1e293b';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(activeWire.name + ' Wire  ·  L = ' + state.lengthCm + ' cm  ·  d = ' + activeWire.diameterMm.toFixed(2) + ' mm', 525, 344);

    // 6. Parallel Voltmeter across wire clips
    ctx.strokeStyle = dark ? '#38bdf8' : '#0f766e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx1, 365);
    ctx.lineTo(wx1, 290);
    ctx.lineTo(488, 290);
    ctx.moveTo(562, 290);
    ctx.lineTo(wx2, 290);
    ctx.lineTo(wx2, 365);
    ctx.stroke();

    ctx.fillStyle = dark ? '#1e293b' : '#ffffff';
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(525, 290, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f766e';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText('V', 525, 284);
    ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(state.vMeasured.toFixed(2) + 'V', 525, 304);
  }

  /* --------------------------------------------------------------------------
     Analog Meter Dial Renderer (Ammeter & Voltmeter)
     -------------------------------------------------------------------------- */
  function drawAnalogMeter(canvas, value, maxVal, unit, accentColor, label) {
    var W = 320, H = 175;
    var ctx = prepCanvas(canvas, W, H);
    var dark = isDark();

    ctx.fillStyle = dark ? '#111827' : '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // Outer bezel
    ctx.strokeStyle = dark ? '#334155' : '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(4, 4, W - 8, H - 8, 10); ctx.stroke();

    var cx = W / 2, cy = H - 22, r = 122;
    var startAng = Math.PI * 1.15;
    var endAng = Math.PI * 1.85;

    // Arc band
    ctx.strokeStyle = dark ? '#334155' : '#e2e8f0';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, r, startAng, endAng); ctx.stroke();

    // Ticks
    var majorCount = maxVal === 3 ? 6 : 5;
    var subPerMajor = 5;
    var totalTicks = majorCount * subPerMajor;

    for (var i = 0; i <= totalTicks; i++) {
      var frac = i / totalTicks;
      var ang = startAng + frac * (endAng - startAng);
      var isMajor = i % subPerMajor === 0;
      var len = isMajor ? 14 : 7;
      ctx.strokeStyle = dark ? '#e2e8f0' : '#1e293b';
      ctx.lineWidth = isMajor ? 2.2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * (r - 2), cy + Math.sin(ang) * (r - 2));
      ctx.lineTo(cx + Math.cos(ang) * (r - 2 - len), cy + Math.sin(ang) * (r - 2 - len));
      ctx.stroke();

      if (isMajor) {
        var tickVal = frac * maxVal;
        ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tickVal.toFixed(maxVal === 3 ? 1 : 0), cx + Math.cos(ang) * (r - 28), cy + Math.sin(ang) * (r - 28));
      }
    }

    // Center label
    ctx.fillStyle = accentColor;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, cy - 48);
    ctx.fillStyle = dark ? '#94a3b8' : '#64748b';
    ctx.font = '10.5px sans-serif';
    ctx.fillText(unit + ' · DC', cx, cy - 30);

    // Needle
    var clamped = Math.max(0, Math.min(maxVal, value));
    var needleAng = startAng + (clamped / maxVal) * (endAng - startAng);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(needleAng) * (r - 10), cy + Math.sin(needleAng) * (r - 10));
    ctx.stroke();

    // Pivot cap
    ctx.fillStyle = '#c9a23f';
    ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  /* --------------------------------------------------------------------------
     Interactive Micrometer Screw Gauge Canvas (760 × 270)
     -------------------------------------------------------------------------- */
  function drawScrewGauge() {
    var canvas = el.screwGaugeCanvas;
    var W = 760, H = 270;
    var ctx = prepCanvas(canvas, W, H);
    var dark = isDark();

    ctx.fillStyle = dark ? '#111827' : '#f8f7f4';
    ctx.fillRect(0, 0, W, H);

    var sg = getScrewGaugeReadings();
    var wire = getActiveWire();

    // U-Frame
    ctx.fillStyle = dark ? '#334155' : '#475569';
    ctx.strokeStyle = dark ? '#64748b' : '#1e293b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(52, 85);
    ctx.lineTo(130, 85);
    ctx.lineTo(130, 148);
    ctx.quadraticCurveTo(130, 235, 225, 235);
    ctx.quadraticCurveTo(320, 235, 320, 148);
    ctx.lineTo(320, 85);
    ctx.lineTo(395, 85);
    ctx.lineTo(395, 165);
    ctx.quadraticCurveTo(395, 258, 225, 258);
    ctx.quadraticCurveTo(52, 258, 52, 165);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fixed Anvil (left jaw)
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(130, 102, 42, 34);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(130, 102, 42, 34);

    // Wire cross-section clamped between anvil & spindle
    var wireGapPx = Math.max(4, Math.min(80, wire.diameterMm * 60));
    var anvilFaceX = 172;
    var spindleGapPx = Math.max(wireGapPx, sg.corr * 60);
    var spindleFaceX = anvilFaceX + spindleGapPx;

    // Draw wire cross-section dot/rod
    var wr = wireGapPx / 2;
    ctx.fillStyle = wire.color;
    ctx.strokeStyle = wire.stroke;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(anvilFaceX + wr, 119, wr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Moving Spindle
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(spindleFaceX, 102, Math.max(20, 395 - spindleFaceX), 34);
    ctx.strokeStyle = '#64748b';
    ctx.strokeRect(spindleFaceX, 102, Math.max(20, 395 - spindleFaceX), 34);

    // Main Sleeve (Pitch Scale)
    var sleeveX = 395;
    var sleeveW = 148;
    var sleeveGrad = ctx.createLinearGradient(0, 86, 0, 152);
    sleeveGrad.addColorStop(0, '#94a3b8');
    sleeveGrad.addColorStop(0.5, '#f1f5f9');
    sleeveGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = sleeveGrad;
    ctx.fillRect(sleeveX, 86, sleeveW, 66);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sleeveX, 86, sleeveW, 66);

    // Reference Datum Line
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sleeveX, 119);
    ctx.lineTo(sleeveX + sleeveW + 2, 119);
    ctx.stroke();

    // Pitch scale graduations (0, 0.5, 1, 1.5, 2 mm)
    var pxPerMm = 56;
    ctx.strokeStyle = '#0f172a';
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    for (var m = 0; m <= 2.5; m += 0.5) {
      var mx = sleeveX + 10 + m * pxPerMm;
      var isWhole = Math.abs(m - Math.round(m)) < 1e-4;
      ctx.lineWidth = isWhole ? 1.8 : 1.1;
      ctx.beginPath();
      ctx.moveTo(mx, 119);
      ctx.lineTo(mx, isWhole ? 98 : 134);
      ctx.stroke();
      if (isWhole) {
        ctx.fillText(String(Math.round(m)), mx, 94);
      }
    }

    // Moving Thimble (Circular Scale) — position shifts with totalMm
    var thimbleX = sleeveX + 10 + Math.min(2.2, sg.totalMm) * pxPerMm;
    var thimbleGrad = ctx.createLinearGradient(0, 62, 0, 176);
    thimbleGrad.addColorStop(0, '#475569');
    thimbleGrad.addColorStop(0.5, '#cbd5e1');
    thimbleGrad.addColorStop(1, '#334155');
    ctx.fillStyle = thimbleGrad;
    ctx.beginPath();
    ctx.roundRect(thimbleX, 62, 110, 114, 6);
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Beveled edge on thimble showing circular scale divisions
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10.5px monospace';
    ctx.textAlign = 'left';
    for (var offset = -4; offset <= 4; offset++) {
      var divNum = (sg.csr + offset + state.sgDivs * 4) % state.sgDivs;
      var dy = 119 - offset * 12;
      if (dy < 68 || dy > 170) continue;
      var major = divNum % 5 === 0;
      ctx.strokeStyle = offset === 0 ? '#dc2626' : '#0f172a';
      ctx.lineWidth = offset === 0 ? 2 : (major ? 1.5 : 1);
      ctx.beginPath();
      ctx.moveTo(thimbleX, dy);
      ctx.lineTo(thimbleX + (major ? 18 : 10), dy);
      ctx.stroke();
      if (major || offset === 0) {
        ctx.fillStyle = offset === 0 ? '#dc2626' : '#0f172a';
        ctx.fillText(String(divNum), thimbleX + 22, dy + 3.5);
      }
    }

    // Knurled Ratchet Stop on right
    var ratchetX = thimbleX + 110;
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.roundRect(ratchetX, 92, 34, 54, 5); ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.stroke();

    // Crisp readout pill on canvas bottom-right
    ctx.fillStyle = dark ? '#1e293b' : '#ffffff';
    ctx.strokeStyle = dark ? '#475569' : '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(475, 200, 265, 52, 8); ctx.fill(); ctx.stroke();

    ctx.fillStyle = dark ? '#94a3b8' : '#64748b';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ZERO ERR: ' + (state.sgZeroError >= 0 ? '+' : '') + state.sgZeroError.toFixed(2) + ' mm', 490, 219);
    ctx.fillStyle = dark ? '#60a5fa' : '#1d4ed8';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('d_corr = ' + sg.corr.toFixed(2) + ' mm', 490, 240);

    // Clamp status label
    var diff = Math.abs(sg.corr - wire.diameterMm);
    if (diff < 0.015) {
      ctx.fillStyle = '#15803d';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✓ Wire Clamped Gently', 225, 42);
    } else if (sg.corr < wire.diameterMm) {
      ctx.fillStyle = '#b91c1c';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ Tight — Open slightly', 225, 42);
    } else {
      ctx.fillStyle = dark ? '#cbd5e1' : '#475569';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Gap open — Turn thimble to clamp', 225, 42);
    }
  }

  /* --------------------------------------------------------------------------
     UI Synchronization
     -------------------------------------------------------------------------- */
  function updateReadouts() {
    el.wireLengthVal.textContent = state.lengthCm + ' cm';
    el.liveRheo.textContent = state.rheostatR.toFixed(1) + ' Ω';
    el.ammeterVal.textContent = state.iMeasured.toFixed(2) + ' A';
    el.voltmeterVal.textContent = state.vMeasured.toFixed(2) + ' V';

    var lc = getMeterLC();
    el.ammeterLCInfo.textContent = 'LC ' + lc.iLC.toFixed(2) + ' A';
    el.voltmeterLCInfo.textContent = 'LC ' + lc.vLC.toFixed(2) + ' V';
    el.meterLCLabel.textContent = 'LC: ' + lc.iLC.toFixed(2) + 'A / ' + lc.vLC.toFixed(2) + 'V';

    el.keyKLabel.textContent = state.keyClosed ? 'Key K: Closed' : 'Key K: Open';
    el.btnKeyK.setAttribute('aria-pressed', String(state.keyClosed));

    var sg = getScrewGaugeReadings();
    el.sgPSR.textContent = sg.psr.toFixed(2);
    el.sgCSR.textContent = String(sg.csr);
    el.sgObs.textContent = sg.obs.toFixed(2);
    el.sgCorr.textContent = sg.corr.toFixed(2);
    el.sgLCBadge.textContent = 'LC = ' + state.sgLC.toFixed(2) + ' mm';
  }

  function renderDiamChips() {
    el.diamChips.innerHTML = '';
    if (!state.diamReadings.length) {
      var empty = document.createElement('span');
      empty.className = 'diam-empty';
      empty.textContent = 'No diameter readings yet — clamp wire and record 2 perpendicular pairs (∥, ⊥).';
      el.diamChips.appendChild(empty);
      return;
    }
    state.diamReadings.forEach(function (r, idx) {
      var chip = document.createElement('span');
      chip.className = 'diam-chip';
      chip.textContent = '#' + (idx + 1) + ' ' + r.dir + ' ' + r.corr.toFixed(2) + ' mm';
      el.diamChips.appendChild(chip);
    });
    var meanD = getMeanDiameterMm();
    if (meanD !== null) {
      var meanChip = document.createElement('span');
      meanChip.className = 'diam-chip is-mean';
      meanChip.textContent = 'Mean d = ' + meanD.toFixed(3) + ' mm';
      el.diamChips.appendChild(meanChip);
    }
  }

  function renderSummaryTable() {
    var body = el.summaryTableBody;
    body.innerHTML = '';
    if (!state.summaries.length) {
      body.innerHTML = '<tr><td colspan="6" class="obs-empty">Log V–I readings and diameter, then tap "Save Wire to ρ Summary".</td></tr>';
      return;
    }
    state.summaries.forEach(function (s) {
      var tr = document.createElement('tr');
      var errTxt = s.wireKey === 'random' && window.LabShell.getState().mode === 'exam'
        ? 'Hidden'
        : s.errPct.toFixed(1) + '%';
      tr.innerHTML =
        '<td><strong>' + s.name + '</strong></td>' +
        '<td class="obs-cell-mono">' + s.R.toFixed(2) + '</td>' +
        '<td class="obs-cell-mono">' + s.L_m.toFixed(2) + '</td>' +
        '<td class="obs-cell-mono">' + s.d_mm.toFixed(3) + '</td>' +
        '<td class="obs-cell-mono">' + formatSci(s.rho) + '</td>' +
        '<td class="obs-cell-mono">' + errTxt + '</td>';
      body.appendChild(tr);
    });
  }

  function updateGuide() {
    var isHi = window.LabShell.getState().lang === 'hi';
    var rows = obsTable.getRows();
    var steps = [
      {
        done: state.keyClosed,
        text: isHi ? 'Plug Key K close karein circuit on karne ke liye.' : 'Close plug key K to energize the circuit.'
      },
      {
        done: state.hasAdjustedRheo,
        text: isHi ? 'Brass rheostat wiper drag karke I aur V badlein.' : 'Drag the brass rheostat wiper to vary current I & voltage V.'
      },
      {
        done: rows.length >= 5,
        text: isHi ? 'Kam se kam 5 alag-alag (V, I) readings log karein (' + rows.length + '/5).' : 'Log at least 5 distinct (V, I) readings (' + rows.length + '/5).'
      },
      {
        done: state.diamReadings.length >= 2,
        text: isHi ? 'Screw Gauge se wire ka diameter 2 perpendicular directions me naapein (' + state.diamReadings.length + '/2).' : 'Measure diameter d with the Screw Gauge in 2 perpendicular directions (' + state.diamReadings.length + '/2).'
      },
      {
        done: state.summaries.length >= 1,
        text: isHi ? 'Wire ko ρ Summary table me save karein aur doosre wire ke saath repeat karein.' : 'Save wire to the Resistivity (ρ) Summary table & repeat for a second wire.'
      }
    ];

    var doneCount = 0;
    el.guideList.innerHTML = '';
    steps.forEach(function (st) {
      if (st.done) doneCount++;
      var li = document.createElement('li');
      li.className = 'guide-step' + (st.done ? ' is-done' : '');
      li.innerHTML = '<span class="step-check">' + (st.done ? '✓' : '') + '</span><span>' + st.text + '</span>';
      el.guideList.appendChild(li);
    });
    el.guideProgressBadge.textContent = doneCount + ' / ' + steps.length + ' done';
  }

  function applyLanguage() {
    var lang = window.LabShell.getState().lang;
    var attr = lang === 'hi' ? 'data-hi' : 'data-en';
    document.querySelectorAll('[' + attr + ']').forEach(function (node) {
      node.textContent = node.getAttribute(attr);
    });
    var list = lang === 'hi' ? PRECAUTIONS_HI : PRECAUTIONS_EN;
    el.precautionsList.innerHTML = '';
    list.forEach(function (txt) {
      var li = document.createElement('li');
      li.textContent = txt;
      el.precautionsList.appendChild(li);
    });
    renderSummaryTable();
  }

  function renderCircuitSVG() {
    var dark = isDark();
    var ink = dark ? '#e2e8f0' : '#1e293b';
    var acc = '#1d4ed8';
    return '<svg viewBox="0 0 420 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ohm law circuit schematic">' +
      '<rect x="0" y="0" width="420" height="170" fill="none"/>' +
      '<polyline points="40,130 40,40 120,40" fill="none" stroke="' + ink + '" stroke-width="2"/>' +
      '<line x1="120" y1="26" x2="120" y2="54" stroke="' + ink + '" stroke-width="2.5"/>' +
      '<line x1="130" y1="33" x2="130" y2="47" stroke="' + ink + '" stroke-width="2.5"/>' +
      '<text x="125" y="20" text-anchor="middle" font-size="11" fill="' + ink + '" font-family="sans-serif">E, K</text>' +
      '<line x1="130" y1="40" x2="210" y2="40" stroke="' + ink + '" stroke-width="2"/>' +
      '<circle cx="228" cy="40" r="18" fill="none" stroke="' + acc + '" stroke-width="2"/>' +
      '<text x="228" y="44" text-anchor="middle" font-size="13" font-weight="bold" fill="' + acc + '" font-family="sans-serif">A</text>' +
      '<line x1="246" y1="40" x2="290" y2="40" stroke="' + ink + '" stroke-width="2"/>' +
      '<polyline points="290,40 296,32 304,48 312,32 320,48 328,32 336,48 344,40 380,40 380,130 290,130" fill="none" stroke="' + ink + '" stroke-width="2"/>' +
      '<text x="317" y="24" text-anchor="middle" font-size="11" fill="' + ink + '" font-family="sans-serif">Rheostat</text>' +
      '<polyline points="170,130 180,122 190,138 200,122 210,138 220,122 230,138 240,130" fill="none" stroke="#b45309" stroke-width="2.5"/>' +
      '<line x1="240" y1="130" x2="290" y2="130" stroke="' + ink + '" stroke-width="2"/>' +
      '<line x1="40" y1="130" x2="170" y2="130" stroke="' + ink + '" stroke-width="2"/>' +
      '<text x="205" y="156" text-anchor="middle" font-size="11" fill="' + ink + '" font-family="sans-serif">Unknown Wire (R)</text>' +
      '<polyline points="155,130 155,88 188,88" fill="none" stroke="#0f766e" stroke-width="1.8"/>' +
      '<polyline points="222,88 255,88 255,130" fill="none" stroke="#0f766e" stroke-width="1.8"/>' +
      '<circle cx="205" cy="88" r="16" fill="none" stroke="#0f766e" stroke-width="2"/>' +
      '<text x="205" y="92" text-anchor="middle" font-size="12" font-weight="bold" fill="#0f766e" font-family="sans-serif">V</text>' +
      '</svg>';
  }

  function openRecordModal() {
    var rows = obsTable.getRows();
    var fit = computeSlopeOLS(rows);
    var meanD = getMeanDiameterMm();
    var summaryHtml = '<table style="width:100%;border-collapse:collapse;font-family:monospace;font-size:.82rem;margin-top:8px;">' +
      '<thead><tr><th>Wire</th><th>R (Ω)</th><th>L (m)</th><th>d (mm)</th><th>ρ (Ω·m)</th><th>% Error</th></tr></thead><tbody>';
    if (state.summaries.length) {
      state.summaries.forEach(function (s) {
        summaryHtml += '<tr><td>' + s.name + '</td><td>' + s.R.toFixed(2) + '</td><td>' + s.L_m.toFixed(2) +
          '</td><td>' + s.d_mm.toFixed(3) + '</td><td>' + formatSci(s.rho) + '</td><td>' + s.errPct.toFixed(1) + '%</td></tr>';
      });
    } else {
      summaryHtml += '<tr><td colspan="6">No saved wire summaries yet.</td></tr>';
    }
    summaryHtml += '</tbody></table>';

    var resultText = fit && meanD !== null
      ? 'Resistance from V–I slope: <strong>R = ' + fit.slope.toFixed(2) + ' Ω</strong>, Mean corrected diameter: <strong>d = ' +
        meanD.toFixed(3) + ' mm</strong>, Resistivity: <strong>ρ = ' +
        formatSci(fit.slope * (Math.PI * Math.pow(meanD / 1000, 2) / 4) / (state.lengthCm / 100)) + ' Ω·m</strong>.'
      : 'Complete V–I readings and Screw Gauge diameter measurements to finalize result.';

    window.RecordExporter.open({
      practicalId: 'PHY-A1',
      title: 'Resistivity of Two / Three Wires by Plotting V vs I Graph',
      aim: 'To determine the resistivity of two or three given wires by plotting a graph between potential difference (V) and current (I).',
      apparatus: [
        'Resistance wires (Nichrome, Constantan, Manganin)',
        'Battery eliminator (0–6 V DC), plug key (K), wire-wound rheostat (0–25 Ω)',
        'DC Ammeter (0–3 A), DC Voltmeter (0–5 V)',
        'Micrometer screw gauge (LC = 0.01 mm), metre scale, connecting wires'
      ],
      formula: 'V = I·R  |  R = ΔV / ΔI (slope)  |  A = πd² / 4  |  ρ = (R · A) / L  (Ω·m)',
      circuitSvg: renderCircuitSVG(),
      observationTableHtml: obsTable.toHTMLTable() + '<h3>Resistivity Summary</h3>' + summaryHtml,
      graphDataUrl: plotEngine.toDataURL('image/png'),
      graphCaption: 'V (y-axis) vs I (x-axis) best-fit straight line graph.',
      resultHtml: '<p>' + resultText + '</p>',
      precautions: PRECAUTIONS_EN
    });
  }

  /* --------------------------------------------------------------------------
     Drawing & Animation Loop
     -------------------------------------------------------------------------- */
  function drawAll() {
    drawCircuitBench();
    drawAnalogMeter(el.ammeterCanvas, state.iDisplay, 3.0, 'A', '#1d4ed8', 'A');
    drawAnalogMeter(el.voltmeterCanvas, state.vDisplay, 5.0, 'V', '#0f766e', 'V');
    drawScrewGauge();
  }

  function animate() {
    var di = state.iTarget - state.iDisplay;
    var dv = state.vTarget - state.vDisplay;
    state.iDisplay += di * 0.22;
    state.vDisplay += dv * 0.22;
    if (Math.abs(di) < 0.001) state.iDisplay = state.iTarget;
    if (Math.abs(dv) < 0.001) state.vDisplay = state.vTarget;
    if (state.keyClosed && state.iTarget > 0.01) {
      state.chargePhase += 0.025;
    }
    drawCircuitBench();
    drawAnalogMeter(el.ammeterCanvas, state.iDisplay, 3.0, 'A', '#1d4ed8', 'A');
    drawAnalogMeter(el.voltmeterCanvas, state.vDisplay, 5.0, 'V', '#0f766e', 'V');
    requestAnimationFrame(animate);
  }

  /* --------------------------------------------------------------------------
     Pointer Events — Rheostat Wiper Drag
     -------------------------------------------------------------------------- */
  var draggingRheo = false;
  function updateRheoFromPointer(e) {
    var rect = el.circuitCanvas.getBoundingClientRect();
    var x = ((e.clientX - rect.left) / rect.width) * 960;
    var frac = (x - (RHEO_X1 + 20)) / (RHEO_X2 - RHEO_X1 - 40);
    frac = Math.max(0, Math.min(1, frac));
    state.rheostatR = Number((frac * state.rheostatMax).toFixed(1));
    state.hasAdjustedRheo = true;
    solveCircuit();
    updateReadouts();
    updateGuide();
  }

  el.circuitCanvas.addEventListener('pointerdown', function (e) {
    var rect = el.circuitCanvas.getBoundingClientRect();
    var x = ((e.clientX - rect.left) / rect.width) * 960;
    var y = ((e.clientY - rect.top) / rect.height) * 540;
    // Allow generous hit area around rheostat
    if (x >= RHEO_X1 - 30 && x <= RHEO_X2 + 30 && y >= 70 && y <= 240) {
      draggingRheo = true;
      el.circuitCanvas.setPointerCapture(e.pointerId);
      updateRheoFromPointer(e);
    }
  });
  el.circuitCanvas.addEventListener('pointermove', function (e) {
    if (!draggingRheo) return;
    updateRheoFromPointer(e);
  });
  function stopRheo() { draggingRheo = false; }
  el.circuitCanvas.addEventListener('pointerup', stopRheo);
  el.circuitCanvas.addEventListener('pointercancel', stopRheo);

  /* --------------------------------------------------------------------------
     Pointer Events — Screw Gauge Thimble Drag
     -------------------------------------------------------------------------- */
  var draggingSG = false;
  var sgStartX = 0;
  var sgStartDiv = 0;

  el.screwGaugeCanvas.addEventListener('pointerdown', function (e) {
    draggingSG = true;
    sgStartX = e.clientX;
    sgStartDiv = state.sgThimbleTotalDiv;
    el.screwGaugeCanvas.setPointerCapture(e.pointerId);
  });
  el.screwGaugeCanvas.addEventListener('pointermove', function (e) {
    if (!draggingSG) return;
    var dx = e.clientX - sgStartX;
    var nextDiv = Math.round(sgStartDiv + dx * 0.45);
    state.sgThimbleTotalDiv = Math.max(0, Math.min(250, nextDiv));
    updateReadouts();
    drawScrewGauge();
  });
  function stopSG() { draggingSG = false; }
  el.screwGaugeCanvas.addEventListener('pointerup', stopSG);
  el.screwGaugeCanvas.addEventListener('pointercancel', stopSG);

  /* --------------------------------------------------------------------------
     Event Wiring
     -------------------------------------------------------------------------- */
  el.wireSelect.addEventListener('change', function () {
    state.wireKey = el.wireSelect.value;
    if (state.wireKey === 'random') generateRandomWire();
    state.diamReadings = [];
    renderDiamChips();
    solveCircuit();
    updateReadouts();
    updatePlot();
    drawScrewGauge();
    updateGuide();
    window.LabShell.playSound('click');
  });

  el.btnLenDec.addEventListener('click', function () {
    state.lengthCm = Math.max(20, state.lengthCm - 10);
    solveCircuit(); updateReadouts(); window.LabShell.playSound('click');
  });
  el.btnLenInc.addEventListener('click', function () {
    state.lengthCm = Math.min(100, state.lengthCm + 10);
    solveCircuit(); updateReadouts(); window.LabShell.playSound('click');
  });

  el.btnNoise.addEventListener('click', function () {
    state.noiseEnabled = !state.noiseEnabled;
    el.btnNoise.setAttribute('aria-pressed', String(state.noiseEnabled));
    solveCircuit(); updateReadouts(); window.LabShell.playSound('click');
  });

  el.btnMeterLC.addEventListener('click', function () {
    state.fineMeters = !state.fineMeters;
    el.btnMeterLC.setAttribute('aria-pressed', String(state.fineMeters));
    solveCircuit(); updateReadouts(); window.LabShell.playSound('click');
  });

  el.btnKeyK.addEventListener('click', function () {
    state.keyClosed = !state.keyClosed;
    solveCircuit(); updateReadouts(); updateGuide();
    window.LabShell.playSound(state.keyClosed ? 'plug' : 'unplug');
  });

  document.querySelectorAll('[data-rh]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var delta = parseFloat(btn.getAttribute('data-rh'));
      state.rheostatR = Math.max(0, Math.min(state.rheostatMax, Number((state.rheostatR + delta).toFixed(1))));
      state.hasAdjustedRheo = true;
      solveCircuit(); updateReadouts(); updateGuide();
      window.LabShell.playSound('click');
    });
  });

  document.querySelectorAll('[data-sg]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var delta = parseInt(btn.getAttribute('data-sg'), 10);
      state.sgThimbleTotalDiv = Math.max(0, Math.min(250, state.sgThimbleTotalDiv + delta));
      updateReadouts(); drawScrewGauge();
      window.LabShell.playSound('tap');
    });
  });

  el.sgPitchSelect.addEventListener('change', function () {
    state.sgPitch = parseFloat(el.sgPitchSelect.value);
    state.sgDivs = state.sgPitch === 0.5 ? 50 : 100;
    state.sgLC = 0.01;
    updateReadouts(); drawScrewGauge();
  });

  el.sgZeroSelect.addEventListener('change', function () {
    state.sgZeroError = parseFloat(el.sgZeroSelect.value);
    updateReadouts(); drawScrewGauge();
  });

  el.btnClampWire.addEventListener('click', function () {
    var w = getActiveWire();
    var targetObs = w.diameterMm + state.sgZeroError;
    state.sgThimbleTotalDiv = Math.max(0, Math.min(250, Math.round(targetObs / state.sgLC)));
    state.hasClampedGauge = true;
    updateReadouts(); drawScrewGauge();
    window.LabShell.playSound('tap');
    window.LabShell.toast('Wire clamped gently — read PSR & CSR', 'success');
  });

  el.btnLogDiam.addEventListener('click', function () {
    var sg = getScrewGaugeReadings();
    var dir = state.diamReadings.length % 2 === 0 ? '∥' : '⊥';
    state.diamReadings.push({ dir: dir, obs: sg.obs, corr: sg.corr });
    renderDiamChips();
    updateGuide();
    window.LabShell.playSound('log');
    window.LabShell.toast('Recorded d(' + dir + ') = ' + sg.corr.toFixed(2) + ' mm', 'success');
  });

  el.btnClearDiam.addEventListener('click', function () {
    state.diamReadings = [];
    renderDiamChips();
    updateGuide();
  });

  el.btnLogReading.addEventListener('click', function () {
    if (!state.keyClosed) {
      window.LabShell.toast('Close Plug Key K before logging readings!', 'error');
      window.LabShell.playSound('error');
      return;
    }
    var ratio = state.iMeasured > 0 ? state.vMeasured / state.iMeasured : 0;
    obsTable.addRow({
      wireKey: state.wireKey,
      wireName: getActiveWire().name,
      lengthCm: state.lengthCm,
      v: state.vMeasured,
      i: state.iMeasured,
      r: ratio
    });
    window.LabShell.playSound('log');
    window.LabShell.toast('Logged V=' + state.vMeasured.toFixed(2) + ' V, I=' + state.iMeasured.toFixed(2) + ' A', 'success');
  });

  el.btnSaveWireSummary.addEventListener('click', function () {
    var rows = obsTable.getRows();
    var fit = computeSlopeOLS(rows);
    var meanD = getMeanDiameterMm();
    if (!fit || fit.pts.length < 2) {
      window.LabShell.toast('Log at least 2 V–I readings for this wire first.', 'error');
      return;
    }
    if (meanD === null) {
      window.LabShell.toast('Record wire diameter with the Screw Gauge first.', 'error');
      return;
    }
    var w = getActiveWire();
    var L_m = state.lengthCm / 100;
    var d_m = meanD / 1000;
    var A_m2 = Math.PI * d_m * d_m / 4;
    var rho = (fit.slope * A_m2) / L_m;
    var errPct = Math.abs(rho - w.rho) / w.rho * 100;

    state.summaries = state.summaries.filter(function (s) { return s.wireKey !== w.key; });
    state.summaries.push({
      wireKey: w.key,
      name: w.name,
      R: fit.slope,
      L_m: L_m,
      d_mm: meanD,
      A_m2: A_m2,
      rho: rho,
      rhoStd: w.rho,
      errPct: errPct
    });
    renderSummaryTable();
    updateGuide();
    window.LabShell.playSound('success');
    window.LabShell.toast('Saved ' + w.name + ' ρ = ' + formatSci(rho) + ' Ω·m', 'success');
    if (state.summaries.length >= 2) window.LabShell.markMastered('phy-a01');
  });

  el.btnOpenViva.addEventListener('click', function () { vivaDrawer.open(); });
  el.btnOpenRecord.addEventListener('click', openRecordModal);

  /* --------------------------------------------------------------------------
     Boot
     -------------------------------------------------------------------------- */
  el.circuitMiniWrap.innerHTML = renderCircuitSVG();
  solveCircuit();
  state.iDisplay = state.iTarget;
  state.vDisplay = state.vTarget;
  applyLanguage();
  updateReadouts();
  renderDiamChips();
  renderSummaryTable();
  updatePlot();
  updateGuide();
  drawScrewGauge();
  animate();
})();
