/* ============================================================================
   PHY-A5 — Convert Galvanometer into Voltmeter OR Ammeter & Verify
   CBSE Class 12 Virtual Practical Labs Suite | Zero-bundler classic script
   ============================================================================ */
(function () {
  'use strict';

  var AMMETER_RANGES = [0.1, 0.5, 1.0, 3.0];
  var VOLTMETER_RANGES = [1, 3, 5, 10];
  var WIRE_RHO = {
    manganin: 4.40e-7,
    constantan: 4.90e-7
  };

  var VIVA_QUESTIONS = [
    {
      tag: 'Ideal Meters',
      q: 'What is the resistance of an ideal ammeter and an ideal voltmeter?',
      a: 'An ideal ammeter has zero resistance (so it drops no voltage in series); an ideal voltmeter has infinite resistance (so it draws no current in parallel).',
      qHi: 'Ideal ammeter aur ideal voltmeter ka resistance kitna hota hai?',
      aHi: 'Ideal ammeter ka resistance zero (0 Ω) hota hai aur ideal voltmeter ka resistance infinite (∞) hota hai.'
    },
    {
      tag: 'Shunt',
      q: 'Why is a low resistance (shunt) connected in parallel to convert a galvanometer into an ammeter?',
      a: 'It safely bypasses most of the large current around the delicate galvanometer coil and lowers the overall meter resistance.',
      qHi: 'Galvanometer ko ammeter banane ke liye chhota shunt parallel me kyun lagate hain?',
      aHi: 'Taaki zyada current shunt se bypass ho jaye aur galvanometer coil kharab na ho, aur total resistance kam rahe.'
    },
    {
      tag: 'Multiplier',
      q: 'Why is a high resistance connected in series to convert a galvanometer into a voltmeter?',
      a: 'It limits the current to safe full-scale value I_g at high voltage V and raises overall resistance so the meter draws negligible current.',
      qHi: 'Voltmeter banane ke liye bada resistance series me kyun jodte hain?',
      aHi: 'High voltage par current ko safe I_g tak seemit rakhne aur meter ka total resistance badhane ke liye.'
    },
    {
      tag: 'Range',
      q: 'Which has higher resistance: a 0–5 V voltmeter or a 0–10 V voltmeter built from the same galvanometer?',
      a: 'The 0–10 V voltmeter has higher resistance because R_s = (V/I_g) − G increases linearly with range V.',
      qHi: '0–5 V aur 0–10 V voltmeter me se kiska resistance zyada hoga?',
      aHi: '0–10 V voltmeter ka resistance zyada hoga kyunki R_s = (V/I_g) − G range V ke saath badhta hai.'
    },
    {
      tag: 'Safety',
      q: 'What happens if an ammeter is accidentally connected in parallel across a battery?',
      a: 'Due to its very low resistance, a huge short-circuit current flows through it and damages or burns the coil.',
      qHi: 'Agar ammeter ko galti se battery ke parallel me laga diya jaye to kya hoga?',
      aHi: 'Bahut kam resistance ki wajah se huge current flow hoga aur coil jal/kharab ho sakti hai.'
    },
    {
      tag: 'Application',
      q: 'Can a converted ammeter be used directly as a voltmeter?',
      a: 'No, its resistance is far too low; connecting it in parallel would short-circuit the component.',
      qHi: 'Kya converted ammeter ko seedhe voltmeter ki tarah use kar sakte hain?',
      aHi: 'Nahi, iska resistance bahut kam hota hai; parallel me lagane par circuit short ho jayega.'
    }
  ];

  var PRECAUTIONS_EN = [
    'Use accurate shunt wire length calculated from l = S·A / ρ.',
    'Always connect a converted ammeter in series and a converted voltmeter in parallel.',
    'Verify zero error adjustment on both converted and standard reference meters.',
    'Close key K only while recording readings and do not exceed full-scale range.',
    'Take 5–6 readings evenly distributed across the meter scale.'
  ];
  var PRECAUTIONS_HI = [
    'Formula l = S·A / ρ se sahi shunt wire length kaat kar lagayein.',
    'Converted ammeter hamesha series me aur voltmeter hamesha parallel me jodein.',
    'Dono meters ka zero adjustment zaroor check karein.',
    'Reading lete waqt hi key K close karein aur full-scale range cross na karein.',
    'Scale ke alag-alag points par 5–6 comparison readings lein.'
  ];

  /* --------------------------------------------------------------------------
     State
     -------------------------------------------------------------------------- */
  var state = {
    mode: 'ammeter',         // 'ammeter' | 'voltmeter'
    range: 1.0,              // A or V
    G: 60,                   // Ω
    k_uA: 50,                // µA/div
    n: 30,                   // half-scale divisions
    shuntMat: 'manganin',
    shuntDiamMm: 0.32,
    appliedPct: 100,         // 50%..150% of exact S or Rs
    topology: 'parallel',    // 'parallel' | 'series'
    sweep: 0.42,             // 0..0.96 fraction of range
    keyClosed: true,
    noiseEnabled: false,

    // Rendered meter state (damped)
    stdVal: 0,
    convVal: 0,
    convDiv: 0,
    stdDisplay: 0,
    convDisplay: 0,
    chargePhase: 0,
    hasSwept: false
  };

  /* --------------------------------------------------------------------------
     DOM References
     -------------------------------------------------------------------------- */
  var el = {
    tabAmmeter: document.getElementById('tabAmmeter'),
    tabVoltmeter: document.getElementById('tabVoltmeter'),
    rangeSelect: document.getElementById('rangeSelect'),
    btnNoise: document.getElementById('btnNoise'),
    btnKeyK: document.getElementById('btnKeyK'),
    keyKLabel: document.getElementById('keyKLabel'),
    wiringAlert: document.getElementById('wiringAlert'),

    circuitCanvas: document.getElementById('circuitCanvas'),
    convDialCanvas: document.getElementById('convDialCanvas'),
    stdDialCanvas: document.getElementById('stdDialCanvas'),
    circuitModeBadge: document.getElementById('circuitModeBadge'),
    sweepPctVal: document.getElementById('sweepPctVal'),
    convDivVal: document.getElementById('convDivVal'),
    convReadVal: document.getElementById('convReadVal'),
    stdLabelText: document.getElementById('stdLabelText'),
    stdReadVal: document.getElementById('stdReadVal'),
    errReadVal: document.getElementById('errReadVal'),

    igBadge: document.getElementById('igBadge'),
    galvGSelect: document.getElementById('galvGSelect'),
    galvKSelect: document.getElementById('galvKSelect'),
    galvNSelect: document.getElementById('galvNSelect'),
    calcTag: document.getElementById('calcTag'),
    calcRequiredVal: document.getElementById('calcRequiredVal'),
    calcFormulaText: document.getElementById('calcFormulaText'),

    shuntWireBox: document.getElementById('shuntWireBox'),
    shuntMatSelect: document.getElementById('shuntMatSelect'),
    shuntDiamSelect: document.getElementById('shuntDiamSelect'),
    shuntLengthVal: document.getElementById('shuntLengthVal'),

    appliedLabel: document.getElementById('appliedLabel'),
    appliedValText: document.getElementById('appliedValText'),
    appliedSlider: document.getElementById('appliedSlider'),
    btnUseExact: document.getElementById('btnUseExact'),
    btnWireParallel: document.getElementById('btnWireParallel'),
    btnWireSeries: document.getElementById('btnWireSeries'),

    btnLogReading: document.getElementById('btnLogReading'),
    btnOpenViva: document.getElementById('btnOpenViva'),
    btnOpenRecord: document.getElementById('btnOpenRecord'),

    readingCountBadge: document.getElementById('readingCountBadge'),
    meanErrBadge: document.getElementById('meanErrBadge'),
    guideList: document.getElementById('guideList'),
    guideProgressBadge: document.getElementById('guideProgressBadge'),
    precautionsList: document.getElementById('precautionsList'),
    circuitMiniWrap: document.getElementById('circuitMiniWrap')
  };

  /* --------------------------------------------------------------------------
     Physics Engine
     -------------------------------------------------------------------------- */
  function getIg() {
    return state.n * state.k_uA * 1e-6; // Amperes
  }

  function getExactComponent() {
    var Ig = getIg();
    if (state.mode === 'ammeter') {
      return (Ig * state.G) / Math.max(1e-6, state.range - Ig); // S in Ω
    }
    return Math.max(0, (state.range / Ig) - state.G); // R_s in Ω
  }

  function getAppliedComponent() {
    return getExactComponent() * (state.appliedPct / 100);
  }

  function getShuntWireLengthCm(S_ohm) {
    var rho = WIRE_RHO[state.shuntMat] || WIRE_RHO.manganin;
    var d_m = state.shuntDiamMm / 1000;
    var A_m2 = Math.PI * d_m * d_m / 4;
    return ((S_ohm * A_m2) / rho) * 100; // cm
  }

  function isTopologyCorrect() {
    return state.mode === 'ammeter'
      ? state.topology === 'parallel'
      : state.topology === 'series';
  }

  function deterministicNoise(seed) {
    var s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return ((s - Math.floor(s)) * 2 - 1) * 0.015;
  }

  function getUnit() {
    return state.mode === 'ammeter' ? 'A' : 'V';
  }

  function fmtReading(v) {
    if (state.mode === 'ammeter') return state.range <= 0.5 ? v.toFixed(3) : v.toFixed(2);
    return state.range <= 3 ? v.toFixed(2) : v.toFixed(1);
  }

  function solveConversion() {
    var Ig = getIg();
    if (!state.keyClosed) {
      state.stdVal = 0;
      state.convVal = 0;
      state.convDiv = 0;
      return;
    }

    var std = state.sweep * state.range;
    if (!isTopologyCorrect()) {
      // Peg the needle dangerously on wrong topology
      state.stdVal = std;
      state.convDiv = state.n * 1.15;
      state.convVal = state.range * 1.15;
      return;
    }

    var compApp = getAppliedComponent();
    var I_coil = 0;
    if (state.mode === 'ammeter') {
      // Current divider: I_coil = I_std * S_app / (G + S_app)
      I_coil = std * (compApp / (state.G + compApp));
    } else {
      // Voltage divider / series ohm's law: I_coil = V_std / (G + R_s_app)
      I_coil = std / (state.G + compApp);
    }

    var divRaw = I_coil / (state.k_uA * 1e-6);
    var convRaw = (divRaw / state.n) * state.range;

    if (state.noiseEnabled) {
      var nFac = 1 + deterministicNoise(Math.round(state.sweep * 100) + state.range * 10);
      convRaw *= nFac;
      divRaw *= nFac;
    }

    state.stdVal = std;
    state.convDiv = Math.max(0, Math.min(state.n * 1.1, divRaw));
    state.convVal = Math.max(0, Math.min(state.range * 1.1, convRaw));
  }

  /* --------------------------------------------------------------------------
     Shared Components Init
     -------------------------------------------------------------------------- */
  var vivaDrawer = window.VivaDrawer.create({
    title: 'PHY-A5 Viva Voce — Galvanometer Conversion',
    questions: VIVA_QUESTIONS,
    onViewed: function (count) {
      if (count >= 3 && obsTable.getRows().length >= 3) {
        window.LabShell.markMastered('phy-a05');
      }
    }
  });

  var obsTable = window.ObsTable.create('#obsTableMount', {
    caption: 'Standard vs Converted Meter Verification',
    exportFilename: 'phy-a05-galvanometer-conversion.csv',
    emptyMessage: 'Verify wiring, sweep the rheostat, and tap "+ Log Comparison".',
    columns: [
      { key: 'modeLabel', label: 'Mode', mono: false },
      { key: 'div', label: 'θ', unit: 'div', format: function (v) { return Number(v).toFixed(1); } },
      { key: 'std', label: 'Std', format: function (v, r) { return Number(v).toFixed(r.dec) + ' ' + r.unit; } },
      { key: 'conv', label: 'Conv', format: function (v, r) { return Number(v).toFixed(r.dec) + ' ' + r.unit; } },
      { key: 'err', label: 'Error', format: function (v, r) { return (v >= 0 ? '+' : '') + Number(v).toFixed(r.dec); } },
      { key: 'errPct', label: '% Err', unit: '%', format: function (v) { return Number(v).toFixed(1); } }
    ],
    summaryFn: function (rows) {
      var filtered = rows.filter(function (r) { return r.mode === state.mode; });
      if (!filtered.length) return [];
      var meanAbsErr = filtered.reduce(function (acc, r) { return acc + Math.abs(r.errPct); }, 0) / filtered.length;
      return [
        { label: 'Active Mode', value: state.mode === 'ammeter' ? 'Ammeter' : 'Voltmeter' },
        { label: 'Readings', value: String(filtered.length) },
        { label: 'Mean |% Err|', value: meanAbsErr.toFixed(2), unit: '%', highlight: true }
      ];
    },
    onChange: function (rows) {
      el.readingCountBadge.textContent = rows.length + (rows.length === 1 ? ' reading' : ' readings');
      updatePlot();
      updateGuide();
      if (rows.length >= 2) window.LabShell.markPracticed('phy-a05');
      if (rows.length >= 5) window.LabShell.markMastered('phy-a05');
    }
  });

  var plotEngine = window.PlotEngine.create('#plotMount', {
    title: 'Calibration Curve (Converted vs Standard)',
    xLabel: 'Standard Meter',
    yLabel: 'Converted Meter',
    xUnit: 'A',
    yUnit: 'A',
    height: 290,
    showGrid: true,
    showLegend: true,
    series: []
  });

  window.LabShell.init({
    practicalId: 'phy-a05',
    code: 'PHY-A5',
    title: 'Galvanometer Conversion (Ammeter / Voltmeter)',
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
     Calibration Plot Update
     -------------------------------------------------------------------------- */
  function updatePlot() {
    var rows = obsTable.getRows().filter(function (r) { return r.mode === state.mode; });
    var unit = getUnit();
    var pts = rows.map(function (r) { return { x: r.std, y: r.conv }; }).sort(function (a, b) { return a.x - b.x; });

    var series = [
      {
        name: 'Ideal y = x',
        type: 'dashed',
        color: '#15803d',
        lineWidth: 2,
        data: [
          { x: 0, y: 0 },
          { x: state.range, y: state.range }
        ]
      }
    ];
    if (pts.length) {
      series.push({
        name: 'Converted Readings',
        type: 'line-scatter',
        color: '#1d4ed8',
        pointRadius: 5,
        lineWidth: 2,
        data: pts
      });
      var meanErr = rows.reduce(function (a, r) { return a + Math.abs(r.errPct); }, 0) / rows.length;
      el.meanErrBadge.textContent = 'Mean |Err| = ' + meanErr.toFixed(1) + '%';
    } else {
      el.meanErrBadge.textContent = 'Mean |Err| = —';
    }

    plotEngine.setConfig({
      title: (state.mode === 'ammeter' ? 'Ammeter' : 'Voltmeter') + ' Calibration (0–' + state.range + ' ' + unit + ')',
      xLabel: 'Standard ' + (state.mode === 'ammeter' ? 'Ammeter' : 'Voltmeter'),
      yLabel: 'Converted Meter',
      xUnit: unit,
      yUnit: unit,
      xRange: [0, state.range],
      yRange: [0, state.range]
    });
    plotEngine.setData(series);
  }

  /* --------------------------------------------------------------------------
     Canvas Helpers & Rendering
     -------------------------------------------------------------------------- */
  function isDark() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function prepCanvas(canvas, logicalW, logicalH) {
    var dpr = Math.min(2.5, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(logicalW * dpr) || canvas.height !== Math.round(logicalH * dpr)) {
      canvas.width = Math.round(logicalW * dpr);
      canvas.height = Math.round(logicalH * dpr);
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  var RHEO_X1 = 560, RHEO_X2 = 860, RHEO_Y = 148;

  function drawCircuitBench() {
    var canvas = el.circuitCanvas;
    var W = 960, H = 440;
    var ctx = prepCanvas(canvas, W, H);
    var dark = isDark();

    ctx.fillStyle = dark ? '#111827' : '#f4efe6';
    ctx.fillRect(0, 0, W, H);

    // Bench strip
    ctx.fillStyle = dark ? '#2a221c' : '#8b5e34';
    ctx.fillRect(0, 392, W, H - 392);

    var ok = isTopologyCorrect();
    var wireColor = !ok ? '#dc2626' : (state.keyClosed ? (dark ? '#f59e0b' : '#b45309') : (dark ? '#64748b' : '#94a3b8'));
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = wireColor;

    var wiperX = RHEO_X1 + 20 + state.sweep * (RHEO_X2 - RHEO_X1 - 40);

    // Main loop
    ctx.beginPath();
    ctx.moveTo(130, 148); ctx.lineTo(255, 148);
    ctx.moveTo(340, 148); ctx.lineTo(RHEO_X1, 148);
    ctx.moveTo(wiperX, 108); ctx.lineTo(890, 108);
    ctx.lineTo(890, 305); ctx.lineTo(740, 305);
    ctx.moveTo(220, 305); ctx.lineTo(130, 305); ctx.lineTo(130, 212);
    ctx.stroke();

    // Animated current dots when closed & valid
    if (state.keyClosed && state.sweep > 0.02) {
      ctx.fillStyle = !ok ? '#ef4444' : (dark ? '#38bdf8' : '#1d4ed8');
      var segs = [
        [130, 148, 255, 148],
        [340, 148, RHEO_X1, 148],
        [wiperX, 108, 890, 108],
        [890, 108, 890, 305],
        [220, 305, 130, 305]
      ];
      var offset = (state.chargePhase * 42) % 40;
      segs.forEach(function (s) {
        var dx = s[2] - s[0], dy = s[3] - s[1];
        var len = Math.hypot(dx, dy);
        for (var d = offset; d < len; d += 40) {
          ctx.beginPath();
          ctx.arc(s[0] + (dx / len) * d, s[1] + (dy / len) * d, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    // Battery
    ctx.fillStyle = dark ? '#1e293b' : '#334155';
    ctx.beginPath(); ctx.roundRect(70, 138, 96, 82, 8); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(84, 152, 68, 26);
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.mode === 'ammeter' ? 'DC SRC' : state.range + 'V DC', 118, 165);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('BATTERY', 118, 200);

    // Key K
    ctx.fillStyle = '#26211e';
    ctx.fillRect(255, 126, 88, 44);
    ctx.strokeStyle = '#c9a23f';
    ctx.lineWidth = 2;
    ctx.strokeRect(255, 126, 88, 44);
    ctx.fillStyle = state.keyClosed ? '#fde68a' : '#0f172a';
    ctx.beginPath(); ctx.arc(299, 148, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = dark ? '#e2e8f0' : '#1e293b';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(state.keyClosed ? 'Key K (Closed)' : 'Key K (Open)', 299, 188);

    // Rheostat
    ctx.fillStyle = dark ? '#475569' : '#cbd5e1';
    ctx.beginPath(); ctx.roundRect(RHEO_X1, RHEO_Y - 20, RHEO_X2 - RHEO_X1, 42, 7); ctx.fill();
    ctx.strokeStyle = dark ? '#cbd5e1' : '#475569';
    ctx.lineWidth = 1.4;
    for (var cx = RHEO_X1 + 10; cx < RHEO_X2 - 8; cx += 6.5) {
      ctx.beginPath(); ctx.moveTo(cx, RHEO_Y - 19); ctx.lineTo(cx + 3, RHEO_Y + 21); ctx.stroke();
    }
    ctx.fillStyle = dark ? '#94a3b8' : '#64748b';
    ctx.fillRect(RHEO_X1 - 6, 102, RHEO_X2 - RHEO_X1 + 12, 10);
    // Wiper
    ctx.fillStyle = '#c9a23f';
    ctx.strokeStyle = '#785a14';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(wiperX - 18, 86, 36, 44, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(wiperX, RHEO_Y - 12);
    ctx.lineTo(wiperX - 6, RHEO_Y - 24);
    ctx.lineTo(wiperX + 6, RHEO_Y - 24);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = dark ? '#f8fafc' : '#1e293b';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('Rheostat Control (' + Math.round(state.sweep * 100) + '%)', (RHEO_X1 + RHEO_X2) / 2, 192);

    // Bottom branch: Converted Galvanometer + Attached Shunt/Multiplier + Standard Reference Meter
    var midY = 305;
    ctx.strokeStyle = wireColor;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(220, midY); ctx.lineTo(740, midY); ctx.stroke();

    // Converted Galvanometer circle
    var gx = 385;
    ctx.fillStyle = dark ? '#1e293b' : '#ffffff';
    ctx.strokeStyle = ok ? '#1d4ed8' : '#dc2626';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(gx, midY, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ok ? '#1d4ed8' : '#dc2626';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('G', gx, midY - 6);
    ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(fmtReading(state.convDisplay) + getUnit(), gx, midY + 13);

    // Attached component (Parallel vs Series drawn accurately!)
    var compLbl = state.mode === 'ammeter' ? 'S=' + getAppliedComponent().toFixed(3) + 'Ω' : 'Rₛ=' + Math.round(getAppliedComponent()) + 'Ω';
    if (state.topology === 'parallel') {
      // Shunt/Component wired in PARALLEL below G
      ctx.strokeStyle = ok ? '#b45309' : '#dc2626';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(gx - 58, midY);
      ctx.lineTo(gx - 58, midY + 58);
      ctx.lineTo(gx - 28, midY + 58);
      ctx.moveTo(gx + 28, midY + 58);
      ctx.lineTo(gx + 58, midY + 58);
      ctx.lineTo(gx + 58, midY);
      ctx.stroke();
      ctx.fillStyle = ok ? '#fef3c7' : '#fee2e2';
      ctx.strokeStyle = ok ? '#b45309' : '#dc2626';
      ctx.fillRect(gx - 42, midY + 46, 84, 24);
      ctx.strokeRect(gx - 42, midY + 46, 84, 24);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 10.5px monospace';
      ctx.fillText(compLbl, gx, midY + 58);
    } else {
      // Component wired in SERIES right next to G
      ctx.fillStyle = ok ? '#dcfce7' : '#fee2e2';
      ctx.strokeStyle = ok ? '#15803d' : '#dc2626';
      ctx.lineWidth = 2.5;
      ctx.fillRect(gx - 118, midY - 14, 72, 28);
      ctx.strokeRect(gx - 118, midY - 14, 72, 28);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(compLbl, gx - 82, midY);
    }

    // Standard Reference Meter
    var sx = 595;
    var sSym = state.mode === 'ammeter' ? 'A' : 'V';
    ctx.fillStyle = dark ? '#1e293b' : '#ffffff';
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(sx, midY, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f766e';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(sSym, sx, midY - 6);
    ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(fmtReading(state.stdDisplay) + getUnit(), sx, midY + 13);
    ctx.fillStyle = dark ? '#94a3b8' : '#475569';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Standard ' + (state.mode === 'ammeter' ? 'Ammeter' : 'Voltmeter'), sx, midY + 52);
  }

  /* --------------------------------------------------------------------------
     Dual-Scale Converted Galvanometer Dial & Standard Reference Dial
     -------------------------------------------------------------------------- */
  function drawDualDial(canvas, value, maxVal, isDual) {
    var W = 360, H = 210;
    var ctx = prepCanvas(canvas, W, H);
    var dark = isDark();

    ctx.fillStyle = dark ? '#111827' : '#ffffff';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = dark ? '#334155' : '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(4, 4, W - 8, H - 8, 10); ctx.stroke();

    var cx = W / 2, cy = H - 22;
    var rOuter = 142, rInner = 104;
    var startAng = Math.PI * 1.15, endAng = Math.PI * 1.85;

    // Outer arc (divisions or primary scale)
    ctx.strokeStyle = dark ? '#475569' : '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, rOuter, startAng, endAng); ctx.stroke();

    if (isDual) {
      // Upper scale: 0 to n divisions
      for (var d = 0; d <= state.n; d++) {
        var frac = d / state.n;
        var ang = startAng + frac * (endAng - startAng);
        var major = d % 5 === 0 || d === state.n;
        ctx.strokeStyle = dark ? '#e2e8f0' : '#0f172a';
        ctx.lineWidth = major ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * rOuter, cy + Math.sin(ang) * rOuter);
        ctx.lineTo(cx + Math.cos(ang) * (rOuter - (major ? 12 : 6)), cy + Math.sin(ang) * (rOuter - (major ? 12 : 6)));
        ctx.stroke();
        if (major) {
          ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(d), cx + Math.cos(ang) * (rOuter - 22), cy + Math.sin(ang) * (rOuter - 22));
        }
      }
      // Inner converted arc: 0 to range (A/V)
      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cx, cy, rInner, startAng, endAng); ctx.stroke();
      for (var j = 0; j <= 5; j++) {
        var jf = j / 5;
        var ja = startAng + jf * (endAng - startAng);
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ja) * rInner, cy + Math.sin(ja) * rInner);
        ctx.lineTo(cx + Math.cos(ja) * (rInner - 9), cy + Math.sin(ja) * (rInner - 9));
        ctx.stroke();
        ctx.fillStyle = dark ? '#60a5fa' : '#1d4ed8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText((jf * maxVal).toFixed(maxVal <= 1 ? 1 : 0), cx + Math.cos(ja) * (rInner - 20), cy + Math.sin(ja) * (rInner - 20));
      }
      ctx.fillStyle = '#1d4ed8';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('G → ' + (state.mode === 'ammeter' ? 'A' : 'V') + ' (' + maxVal + getUnit() + ')', cx, cy - 42);
    } else {
      // Standard Reference Meter single crisp scale
      for (var s = 0; s <= 25; s++) {
        var sf = s / 25;
        var sa = startAng + sf * (endAng - startAng);
        var sm = s % 5 === 0;
        ctx.strokeStyle = dark ? '#e2e8f0' : '#0f172a';
        ctx.lineWidth = sm ? 2.2 : 1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(sa) * rOuter, cy + Math.sin(sa) * rOuter);
        ctx.lineTo(cx + Math.cos(sa) * (rOuter - (sm ? 14 : 7)), cy + Math.sin(sa) * (rOuter - (sm ? 14 : 7)));
        ctx.stroke();
        if (sm) {
          ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText((sf * maxVal).toFixed(maxVal <= 1 ? 1 : 0), cx + Math.cos(sa) * (rOuter - 28), cy + Math.sin(sa) * (rOuter - 28));
        }
      }
      ctx.fillStyle = '#0f766e';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('STD ' + (state.mode === 'ammeter' ? 'A' : 'V'), cx, cy - 50);
      ctx.fillStyle = dark ? '#94a3b8' : '#64748b';
      ctx.font = '10.5px sans-serif';
      ctx.fillText('0–' + maxVal + ' ' + getUnit() + ' Ref', cx, cy - 32);
    }

    // Needle
    var clamped = Math.max(0, Math.min(maxVal * 1.08, value));
    var nAng = startAng + (clamped / maxVal) * (endAng - startAng);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(nAng) * (rOuter - 8), cy + Math.sin(nAng) * (rOuter - 8));
    ctx.stroke();
    ctx.fillStyle = '#c9a23f';
    ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
  }

  /* --------------------------------------------------------------------------
     UI Synchronization
     -------------------------------------------------------------------------- */
  function populateRanges() {
    var list = state.mode === 'ammeter' ? AMMETER_RANGES : VOLTMETER_RANGES;
    var unit = getUnit();
    el.rangeSelect.innerHTML = '';
    list.forEach(function (val) {
      var opt = document.createElement('option');
      opt.value = String(val);
      opt.textContent = '0 – ' + val + ' ' + unit;
      if (val === state.range) opt.selected = true;
      el.rangeSelect.appendChild(opt);
    });
  }

  function updateUI() {
    var Ig = getIg();
    var exact = getExactComponent();
    var app = getAppliedComponent();
    var unit = getUnit();
    var ok = isTopologyCorrect();

    el.igBadge.textContent = 'I_g = ' + (Ig * 1000).toFixed(2) + ' mA';
    el.circuitModeBadge.textContent = state.mode === 'ammeter' ? 'Ammeter (Parallel Shunt)' : 'Voltmeter (Series R_s)';

    if (state.mode === 'ammeter') {
      el.calcTag.textContent = 'Required Parallel Shunt (S)';
      el.calcRequiredVal.textContent = exact.toFixed(4) + ' Ω';
      el.calcFormulaText.textContent = 'S = (I_g · G) / (I − I_g) = (' + (Ig * 1000).toFixed(2) + 'mA × ' + state.G + 'Ω) / (' + state.range + ' − ' + Ig.toFixed(4) + ')';
      el.shuntWireBox.classList.remove('hidden');
      el.shuntLengthVal.textContent = getShuntWireLengthCm(exact).toFixed(1) + ' cm';
      el.appliedLabel.innerHTML = 'Applied Shunt S<sub>app</sub> = <strong id="appliedValText">' + app.toFixed(4) + ' Ω</strong>';
    } else {
      el.calcTag.textContent = 'Required Series Multiplier (R_s)';
      el.calcRequiredVal.textContent = exact.toFixed(1) + ' Ω';
      el.calcFormulaText.textContent = 'R_s = (V / I_g) − G = (' + state.range + ' / ' + Ig.toFixed(4) + ') − ' + state.G;
      el.shuntWireBox.classList.add('hidden');
      el.appliedLabel.innerHTML = 'Applied Multiplier R<sub>app</sub> = <strong id="appliedValText">' + app.toFixed(1) + ' Ω</strong>';
    }

    el.btnWireParallel.classList.toggle('is-active', state.topology === 'parallel');
    el.btnWireParallel.setAttribute('aria-pressed', String(state.topology === 'parallel'));
    el.btnWireSeries.classList.toggle('is-active', state.topology === 'series');
    el.btnWireSeries.setAttribute('aria-pressed', String(state.topology === 'series'));

    if (!ok) {
      el.wiringAlert.classList.remove('hidden');
      el.wiringAlert.textContent = state.mode === 'ammeter'
        ? '⚠ WRONG WIRING! Low shunt S MUST be connected in PARALLEL across Galvanometer G to bypass large current safely.'
        : '⚠ WRONG WIRING! High multiplier R_s MUST be connected in SERIES with Galvanometer G to limit current to safe I_g.';
    } else {
      el.wiringAlert.classList.add('hidden');
    }

    el.sweepPctVal.textContent = Math.round(state.sweep * 100) + '%';
    el.convDivVal.textContent = state.convDiv.toFixed(1) + ' div';
    el.convReadVal.textContent = fmtReading(state.convVal) + ' ' + unit;
    el.stdLabelText.innerHTML = (state.mode === 'ammeter' ? 'I' : 'V') + '<sub>std</sub> = <strong>' + fmtReading(state.stdVal) + ' ' + unit + '</strong>';
    var errPct = state.stdVal > 0.001 ? ((state.convVal - state.stdVal) / state.stdVal) * 100 : 0;
    el.errReadVal.textContent = 'Err: ' + (errPct >= 0 ? '+' : '') + errPct.toFixed(1) + '%';

    el.keyKLabel.textContent = state.keyClosed ? 'Key K: Closed' : 'Key K: Open';
    el.btnKeyK.setAttribute('aria-pressed', String(state.keyClosed));
    el.circuitMiniWrap.innerHTML = renderSchematicSVG();
  }

  function renderSchematicSVG() {
    var dark = isDark();
    var ink = dark ? '#e2e8f0' : '#1e293b';
    if (state.mode === 'ammeter') {
      return '<svg viewBox="0 0 400 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ammeter conversion schematic">' +
        '<line x1="30" y1="45" x2="170" y2="45" stroke="' + ink + '" stroke-width="2.2"/>' +
        '<circle cx="200" cy="45" r="26" fill="none" stroke="#1d4ed8" stroke-width="2.5"/>' +
        '<text x="200" y="50" text-anchor="middle" font-size="16" font-weight="bold" fill="#1d4ed8" font-family="sans-serif">G</text>' +
        '<line x1="226" y1="45" x2="370" y2="45" stroke="' + ink + '" stroke-width="2.2"/>' +
        '<polyline points="110,45 110,98 160,98" fill="none" stroke="#b45309" stroke-width="2.2"/>' +
        '<rect x="160" y="86" width="80" height="24" fill="none" stroke="#b45309" stroke-width="2.2"/>' +
        '<text x="200" y="102" text-anchor="middle" font-size="11" font-weight="bold" fill="#b45309" font-family="sans-serif">Shunt (S)</text>' +
        '<polyline points="240,98 290,98 290,45" fill="none" stroke="#b45309" stroke-width="2.2"/>' +
        '<text x="70" y="34" font-size="11" fill="' + ink + '" font-family="sans-serif">I (Total)</text>' +
        '</svg>';
    }
    return '<svg viewBox="0 0 400 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Voltmeter conversion schematic">' +
      '<line x1="30" y1="65" x2="115" y2="65" stroke="' + ink + '" stroke-width="2.2"/>' +
      '<circle cx="145" cy="65" r="26" fill="none" stroke="#1d4ed8" stroke-width="2.5"/>' +
      '<text x="145" y="70" text-anchor="middle" font-size="16" font-weight="bold" fill="#1d4ed8" font-family="sans-serif">G</text>' +
      '<line x1="171" y1="65" x2="215" y2="65" stroke="' + ink + '" stroke-width="2.2"/>' +
      '<rect x="215" y="51" width="95" height="28" fill="none" stroke="#15803d" stroke-width="2.2"/>' +
      '<text x="262" y="69" text-anchor="middle" font-size="11" font-weight="bold" fill="#15803d" font-family="sans-serif">High R_s</text>' +
      '<line x1="310" y1="65" x2="370" y2="65" stroke="' + ink + '" stroke-width="2.2"/>' +
      '<text x="200" y="114" text-anchor="middle" font-size="11" fill="' + ink + '" font-family="sans-serif">V = I_g (G + R_s)</text>' +
      '</svg>';
  }

  function updateGuide() {
    var isHi = window.LabShell.getState().lang === 'hi';
    var rows = obsTable.getRows();
    var steps = [
      { done: true, text: isHi ? 'Mode chunein (Ammeter / Voltmeter) aur G, k, n set karein.' : 'Select conversion mode (Ammeter / Voltmeter) & desired range.' },
      { done: Math.abs(state.appliedPct - 100) <= 5, text: isHi ? 'Calculated exact value (S ya R_s) lagayein.' : 'Apply calculated exact Shunt (S) or Multiplier (R_s).' },
      { done: isTopologyCorrect(), text: isHi ? 'Sahi wiring topology chunein (Shunt Parallel / R_s Series).' : 'Select correct wiring (Shunt in Parallel / R_s in Series).' },
      { done: state.hasSwept, text: isHi ? 'Rheostat wiper drag karke readings sweep karein.' : 'Sweep rheostat wiper across 5–6 positions to compare meters.' },
      { done: rows.length >= 4, text: isHi ? 'Kam se kam 4 comparison readings log karein (' + rows.length + '/4).' : 'Log at least 4 comparison readings (' + rows.length + '/4).' }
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
  }

  function openRecordModal() {
    var Ig = getIg();
    var exact = getExactComponent();
    window.RecordExporter.open({
      practicalId: 'PHY-A5',
      title: 'Convert Galvanometer into ' + (state.mode === 'ammeter' ? 'Ammeter' : 'Voltmeter') + ' & Verify',
      aim: 'To convert the given galvanometer (G = ' + state.G + ' Ω, k = ' + state.k_uA + ' µA/div, n = ' + state.n + ' div) into a ' +
        (state.mode === 'ammeter' ? '0–' + state.range + ' A Ammeter' : '0–' + state.range + ' V Voltmeter') + ' and verify it against a standard meter.',
      apparatus: [
        'Weston-type moving coil galvanometer (G = ' + state.G + ' Ω)',
        state.mode === 'ammeter' ? 'Manganin/Constantan shunt wire' : 'High resistance box / multiplier resistor',
        'Standard reference ' + (state.mode === 'ammeter' ? 'Ammeter (0–' + state.range + ' A)' : 'Voltmeter (0–' + state.range + ' V)'),
        'Battery eliminator, plug key K, rheostat, connecting wires'
      ],
      formula: 'I_g = n×k = ' + (Ig * 1000).toFixed(2) + ' mA  |  ' +
        (state.mode === 'ammeter' ? 'S = (I_g·G)/(I − I_g) = ' + exact.toFixed(4) + ' Ω' : 'R_s = (V/I_g) − G = ' + exact.toFixed(1) + ' Ω'),
      circuitSvg: renderSchematicSVG(),
      observationTableHtml: obsTable.toHTMLTable(),
      graphDataUrl: plotEngine.toDataURL('image/png'),
      graphCaption: 'Converted vs Standard meter calibration curve with ideal y = x line.',
      resultHtml: '<p>The given galvanometer was successfully converted into a <strong>0–' + state.range + ' ' + getUnit() + ' ' +
        (state.mode === 'ammeter' ? 'Ammeter' : 'Voltmeter') + '</strong> using <strong>' +
        (state.mode === 'ammeter' ? 'S = ' + exact.toFixed(4) + ' Ω in parallel' : 'R_s = ' + exact.toFixed(1) + ' Ω in series') + '</strong>.</p>',
      precautions: PRECAUTIONS_EN
    });
  }

  /* --------------------------------------------------------------------------
     Animation & Draw Loop
     -------------------------------------------------------------------------- */
  function drawAll() {
    drawCircuitBench();
    drawDualDial(el.convDialCanvas, state.convDisplay, state.range, true);
    drawDualDial(el.stdDialCanvas, state.stdDisplay, state.range, false);
  }

  function animate() {
    state.stdDisplay += (state.stdVal - state.stdDisplay) * 0.22;
    state.convDisplay += (state.convVal - state.convDisplay) * 0.22;
    if (state.keyClosed && state.sweep > 0.02) {
      state.chargePhase += 0.028;
    }
    drawAll();
    requestAnimationFrame(animate);
  }

  /* --------------------------------------------------------------------------
     Pointer Events — Rheostat Wiper Drag
     -------------------------------------------------------------------------- */
  var dragging = false;
  function updateSweepFromPointer(e) {
    var rect = el.circuitCanvas.getBoundingClientRect();
    var x = ((e.clientX - rect.left) / rect.width) * 960;
    var frac = (x - (RHEO_X1 + 20)) / (RHEO_X2 - RHEO_X1 - 40);
    state.sweep = Math.max(0.05, Math.min(0.98, frac));
    state.hasSwept = true;
    solveConversion();
    updateUI();
    updateGuide();
  }

  el.circuitCanvas.addEventListener('pointerdown', function (e) {
    var rect = el.circuitCanvas.getBoundingClientRect();
    var x = ((e.clientX - rect.left) / rect.width) * 960;
    var y = ((e.clientY - rect.top) / rect.height) * 440;
    if (x >= RHEO_X1 - 30 && x <= RHEO_X2 + 30 && y >= 60 && y <= 215) {
      dragging = true;
      el.circuitCanvas.setPointerCapture(e.pointerId);
      updateSweepFromPointer(e);
    }
  });
  el.circuitCanvas.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    updateSweepFromPointer(e);
  });
  el.circuitCanvas.addEventListener('pointerup', function () { dragging = false; });
  el.circuitCanvas.addEventListener('pointercancel', function () { dragging = false; });

  /* --------------------------------------------------------------------------
     Event Wiring
     -------------------------------------------------------------------------- */
  function switchMode(nextMode) {
    state.mode = nextMode;
    state.range = nextMode === 'ammeter' ? 1.0 : 5;
    state.topology = nextMode === 'ammeter' ? 'parallel' : 'series';
    state.appliedPct = 100;
    el.appliedSlider.value = '100';
    el.tabAmmeter.classList.toggle('is-active', nextMode === 'ammeter');
    el.tabAmmeter.setAttribute('aria-selected', String(nextMode === 'ammeter'));
    el.tabVoltmeter.classList.toggle('is-active', nextMode === 'voltmeter');
    el.tabVoltmeter.setAttribute('aria-selected', String(nextMode === 'voltmeter'));
    populateRanges();
    solveConversion();
    updateUI();
    updatePlot();
    updateGuide();
    window.LabShell.playSound('click');
  }

  el.tabAmmeter.addEventListener('click', function () { switchMode('ammeter'); });
  el.tabVoltmeter.addEventListener('click', function () { switchMode('voltmeter'); });

  el.rangeSelect.addEventListener('change', function () {
    state.range = parseFloat(el.rangeSelect.value);
    solveConversion(); updateUI(); updatePlot();
  });

  el.galvGSelect.addEventListener('change', function () { state.G = parseFloat(el.galvGSelect.value); solveConversion(); updateUI(); });
  el.galvKSelect.addEventListener('change', function () { state.k_uA = parseFloat(el.galvKSelect.value); solveConversion(); updateUI(); });
  el.galvNSelect.addEventListener('change', function () { state.n = parseInt(el.galvNSelect.value, 10); solveConversion(); updateUI(); });

  el.shuntMatSelect.addEventListener('change', function () { state.shuntMat = el.shuntMatSelect.value; updateUI(); });
  el.shuntDiamSelect.addEventListener('change', function () { state.shuntDiamMm = parseFloat(el.shuntDiamSelect.value); updateUI(); });

  el.appliedSlider.addEventListener('input', function () {
    state.appliedPct = parseInt(el.appliedSlider.value, 10);
    solveConversion(); updateUI(); updateGuide();
  });

  el.btnUseExact.addEventListener('click', function () {
    state.appliedPct = 100;
    el.appliedSlider.value = '100';
    solveConversion(); updateUI(); updateGuide();
    window.LabShell.playSound('success');
    window.LabShell.toast('Applied exact calculated value!', 'success');
  });

  el.btnWireParallel.addEventListener('click', function () {
    state.topology = 'parallel';
    solveConversion(); updateUI(); updateGuide();
    window.LabShell.playSound(isTopologyCorrect() ? 'plug' : 'error');
  });
  el.btnWireSeries.addEventListener('click', function () {
    state.topology = 'series';
    solveConversion(); updateUI(); updateGuide();
    window.LabShell.playSound(isTopologyCorrect() ? 'plug' : 'error');
  });

  el.btnNoise.addEventListener('click', function () {
    state.noiseEnabled = !state.noiseEnabled;
    el.btnNoise.setAttribute('aria-pressed', String(state.noiseEnabled));
    solveConversion(); updateUI();
  });

  el.btnKeyK.addEventListener('click', function () {
    state.keyClosed = !state.keyClosed;
    solveConversion(); updateUI();
    window.LabShell.playSound(state.keyClosed ? 'plug' : 'unplug');
  });

  document.querySelectorAll('[data-sweep]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var d = parseFloat(btn.getAttribute('data-sweep'));
      state.sweep = Math.max(0.05, Math.min(0.98, Number((state.sweep + d).toFixed(2))));
      state.hasSwept = true;
      solveConversion(); updateUI(); updateGuide();
      window.LabShell.playSound('click');
    });
  });

  el.btnLogReading.addEventListener('click', function () {
    if (!state.keyClosed) {
      window.LabShell.toast('Close Plug Key K before logging!', 'error');
      return;
    }
    if (!isTopologyCorrect()) {
      window.LabShell.toast('Fix the wiring topology warning first!', 'error');
      window.LabShell.playSound('error');
      return;
    }
    var unit = getUnit();
    var dec = state.mode === 'ammeter' ? (state.range <= 0.5 ? 3 : 2) : (state.range <= 3 ? 2 : 1);
    var err = state.convVal - state.stdVal;
    var errPct = state.stdVal > 0.001 ? (err / state.stdVal) * 100 : 0;

    obsTable.addRow({
      mode: state.mode,
      modeLabel: state.mode === 'ammeter' ? 'Ammeter' : 'Voltmeter',
      unit: unit,
      dec: dec,
      div: state.convDiv,
      std: state.stdVal,
      conv: state.convVal,
      err: err,
      errPct: errPct
    });
    window.LabShell.playSound('log');
    window.LabShell.toast('Logged Std=' + state.stdVal.toFixed(dec) + unit + ' vs Conv=' + state.convVal.toFixed(dec) + unit, 'success');
  });

  el.btnOpenViva.addEventListener('click', function () { vivaDrawer.open(); });
  el.btnOpenRecord.addEventListener('click', openRecordModal);

  /* --------------------------------------------------------------------------
     Boot
     -------------------------------------------------------------------------- */
  populateRanges();
  solveConversion();
  state.stdDisplay = state.stdVal;
  state.convDisplay = state.convVal;
  applyLanguage();
  updateUI();
  updatePlot();
  updateGuide();
  animate();
})();
