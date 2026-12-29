/* ============================================================================
   PHY-AA1 — Resistance and Impedance of an Inductor (With & Without Iron Core)
   Wave 2 Virtual Practical Lab | Real DC/AC RL Solver & Draggable Iron Core
   ============================================================================ */
(function () {
  'use strict';

  var PRACTICAL_ID = 'phy-aa01';

  var COILS = {
    small: { name: 'Small Lab Coil', R: 12.0, L0: 0.025, muEff: 5.0 },
    heavy: { name: 'Heavy Solenoid', R: 18.0, L0: 0.045, muEff: 6.5 }
  };

  var VIVA_QUESTIONS = [
    {
      tag: 'Core Physics',
      q: 'What is the difference between DC resistance (R) and AC impedance (Z) of an inductor?',
      qHi: 'Inductor ke DC resistance (R) aur AC impedance (Z) mein kya farak hota hai?',
      a: 'With DC (f = 0), inductive reactance X_L = 2πfL = 0, so only ohmic resistance R opposes current. With AC, both R and X_L oppose current: Z = √(R² + X_L²).',
      aHi: 'DC (f = 0) par X_L = 2πfL = 0 hota hai, isliye sirf resistance R lagta hai. AC par R aur X_L dono milkar current rokte hain: Z = √(R² + X_L²).'
    },
    {
      tag: 'Iron Core',
      q: 'Why does inserting a soft iron core inside the solenoid sharply reduce AC current?',
      qHi: 'Solenoid mein soft iron core daalne par AC current tezi se kam kyun ho jaata hai?',
      a: 'Soft iron has high magnetic permeability (μ_r), greatly increasing inductance L, inductive reactance X_L = 2πfL, and impedance Z = √(R² + X_L²), so I_AC = V_AC / Z drops.',
      aHi: 'Soft iron ki permeability high hoti hai, jisse L aur X_L bahut badh jaate hain. Impedance Z badhne se AC current kam ho jaata hai.'
    },
    {
      tag: 'Lamination',
      q: 'Why is the soft iron core laminated instead of being a single solid block?',
      qHi: 'Soft iron core solid ke bajaye laminated (patli sheets ka) kyun banaya jaata hai?',
      a: 'Laminations insulated from each other reduce eddy currents and minimise core heating (energy loss) under alternating magnetic flux.',
      aHi: 'Laminated core eddy currents aur heating energy loss ko kaafi kam kar deta hai.'
    },
    {
      tag: 'Phase Lag',
      q: 'What is the phase relationship between voltage and current in an RL inductor coil?',
      qHi: 'Inductor (RL coil) mein voltage aur current ke beech phase relation kya hota hai?',
      a: 'In a real RL coil, current lags behind the applied AC voltage by phase angle φ = tan⁻¹(X_L / R), which lies between 0° and 90°.',
      aHi: 'RL coil mein current voltage se φ = tan⁻¹(X_L / R) angle peeche (lag) karta hai, jo 0° se 90° ke beech hota hai.'
    },
    {
      tag: 'DC Behavior',
      q: 'Does inserting the iron core change the steady DC current through the inductor?',
      qHi: 'Kya soft iron core daalne se steady DC current badalta hai?',
      a: 'No. In steady DC (f = 0), dI/dt = 0 and X_L = 0, so the core does not affect steady ohmic current I_DC = V_DC / R.',
      aHi: 'Nahi! Steady DC (f = 0) par X_L = 0 hota hai, isliye iron core se DC current par koi asar nahi padta.'
    },
    {
      tag: 'Safety',
      q: 'Why must we use only a low-voltage AC supply (6–12 V) from a step-down transformer?',
      qHi: 'Is activity mein sirf low-voltage AC (6–12 V) step-down transformer kyun use karte hain?',
      a: 'A low-voltage step-down transformer prevents electric shock hazards and avoids overheating/burning out the fine copper windings of the solenoid.',
      aHi: 'Low-voltage AC shock ke khatre se bachata hai aur coil ko overheat ya jalne se rokta hai.'
    }
  ];

  var PRECAUTIONS = {
    en: [
      'Use appropriate DC or AC range meters for each supply mode.',
      'Use only low-voltage AC from a step-down transformer (6–12 V RMS).',
      'Keep all connections tight and switch off power key K when not recording readings to prevent coil heating.'
    ],
    hi: [
      'Har supply ke liye sahi DC ya AC range ke meters hi use karein.',
      'Sirf step-down transformer se low-voltage AC (6–12 V RMS) use karein.',
      'Connections tight rakhein aur reading ke baad power key K band kar dein taaki coil garam na ho.'
    ]
  };

  var state = {
    coilKey: 'small',
    coil: null,
    supply: 'ac',       // 'dc' | 'ac'
    voltage: 12.0,
    freq: 50,
    keyClosed: true,
    noiseEnabled: false,
    activeNoise: 1.0,
    corePct: 0,         // 0 to 100
    dragging: false,
    plotMode: 'z',      // 'z' | 'i'
    animPhase: 0,
    lastRafTime: 0,
    hasSwitchedSupply: false,
    hasDraggedCore: false,
    hasOpenedViva: false,
    hasOpenedRecord: false,
    coreGeo: null
  };

  var el = {};
  var coilCanvas, coilCtx, phasorCanvas, phasorCtx;
  var obsTable = null, plot = null, vivaDrawer = null;

  function loadCoil(key) {
    state.coilKey = key;
    if (key === 'random') {
      state.coil = {
        name: 'Exam Unknown Coil',
        R: Number((9 + Math.random() * 14).toFixed(1)),
        L0: Number((0.018 + Math.random() * 0.036).toFixed(3)),
        muEff: Number((4.0 + Math.random() * 3.0).toFixed(1))
      };
    } else {
      state.coil = Object.assign({}, COILS[key] || COILS.small);
    }
    rerollNoise();
  }

  function rerollNoise() {
    state.activeNoise = state.noiseEnabled ? (1 + (Math.random() * 2 - 1) * 0.015) : 1.0;
  }

  function solveRL(corePctOverride, supplyOverride) {
    var pct = corePctOverride !== undefined ? corePctOverride : state.corePct;
    var sup = supplyOverride !== undefined ? supplyOverride : state.supply;
    var x = Math.max(0, Math.min(1, pct / 100));
    var fCoupling = Math.pow(x, 1.15);
    var L = state.coil.L0 * (1 + (state.coil.muEff - 1) * fCoupling);
    var R = state.coil.R;
    var f = sup === 'ac' ? state.freq : 0;
    var XL = 2 * Math.PI * f * L;
    var Z = Math.sqrt(R * R + XL * XL);
    var V = state.keyClosed ? state.voltage : 0;
    var I = state.keyClosed ? (V / Z) * state.activeNoise : 0;
    var phiDeg = (Math.atan2(XL, R) * 180) / Math.PI;
    var pf = Z > 0 ? R / Z : 1;
    return { L: L, R: R, XL: XL, Z: Z, V: V, I: I, phiDeg: phiDeg, pf: pf, f: f };
  }

  function cacheDom() {
    el.coilSelect = document.getElementById('coilSelect');
    el.btnNoise = document.getElementById('btnNoise');
    el.btnKeyK = document.getElementById('btnKeyK');
    el.keyKLabel = document.getElementById('keyKLabel');
    el.supplyBadge = document.getElementById('supplyBadge');
    el.modeTagBadge = document.getElementById('modeTagBadge');
    el.liveCorePct = document.getElementById('liveCorePct');
    el.phaseBadge = document.getElementById('phaseBadge');
    el.pfBadge = document.getElementById('pfBadge');
    el.statL = document.getElementById('statL');
    el.statXL = document.getElementById('statXL');
    el.statR = document.getElementById('statR');
    el.statZ = document.getElementById('statZ');
    el.voltSelect = document.getElementById('voltSelect');
    el.freqSelect = document.getElementById('freqSelect');
    el.meterV = document.getElementById('meterV');
    el.meterI = document.getElementById('meterI');
    el.ratioLabel = document.getElementById('ratioLabel');
    el.meterRatio = document.getElementById('meterRatio');
    el.btnLogReading = document.getElementById('btnLogReading');
    el.btnOpenViva = document.getElementById('btnOpenViva');
    el.btnOpenRecord = document.getElementById('btnOpenRecord');
    el.obsTableMount = document.getElementById('obsTableMount');
    el.readingCountBadge = document.getElementById('readingCountBadge');
    el.guideList = document.getElementById('guideList');
    el.guideProgressBadge = document.getElementById('guideProgressBadge');
    el.tabPlotZ = document.getElementById('tabPlotZ');
    el.tabPlotI = document.getElementById('tabPlotI');
    el.plotMount = document.getElementById('plotMount');
    el.theorySummary = document.getElementById('theorySummary');
    el.circuitMiniWrap = document.getElementById('circuitMiniWrap');
    el.precautionsList = document.getElementById('precautionsList');

    coilCanvas = document.getElementById('coilCanvas');
    coilCtx = coilCanvas.getContext('2d');
    phasorCanvas = document.getElementById('phasorCanvas');
    phasorCtx = phasorCanvas.getContext('2d');
  }

  function initSharedModules() {
    window.LabShell.init({
      practicalId: PRACTICAL_ID,
      code: 'PHY-AA1',
      title: 'Resistance & Impedance of an Inductor',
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
      title: 'PHY-AA1 Viva Voce Examiner',
      subtitle: '6 CBSE External Examiner Q&As — Inductor Impedance',
      practicalId: PRACTICAL_ID,
      questions: VIVA_QUESTIONS,
      onOpen: function () { state.hasOpenedViva = true; checkMastery(); },
      onViewed: checkMastery
    });

    obsTable = window.ObsTable.create(el.obsTableMount, {
      caption: 'Inductor DC/AC Observations',
      exportFilename: 'phy-aa01-inductor-impedance.csv',
      allowDelete: true,
      allowClear: true,
      emptyMessage: 'Measure DC resistance (R), then AC impedance (Z) at various Core % values.',
      columns: [
        { key: 'supply', label: 'Supply' },
        { key: 'corePct', label: 'Core', unit: '%' },
        { key: 'V', label: 'V', unit: 'V' },
        { key: 'I', label: 'I', unit: 'A' },
        { key: 'Z', label: 'V/I', unit: 'Ω' },
        { key: 'XL', label: 'X_L', unit: 'Ω' },
        { key: 'phi', label: 'φ', unit: '°' }
      ],
      summaryFn: function (rows) {
        if (!rows.length) return [];
        var acRows = rows.filter(function (r) { return String(r.supply).indexOf('AC') !== -1; });
        var dcRows = rows.filter(function (r) { return String(r.supply).indexOf('DC') !== -1; });
        var out = [];
        if (dcRows.length) {
          var avgR = dcRows.reduce(function (a, r) { return a + Number(r.Z); }, 0) / dcRows.length;
          out.push({ label: 'Mean R (DC)', value: avgR.toFixed(2), unit: 'Ω' });
        }
        if (acRows.length) {
          var maxZ = Math.max.apply(null, acRows.map(function (r) { return Number(r.Z); }));
          out.push({ label: 'Max Z (AC)', value: maxZ.toFixed(2), unit: 'Ω', highlight: true });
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
      title: 'Impedance Z vs Core %',
      xLabel: 'Iron Core Insertion',
      yLabel: 'Impedance Z',
      xUnit: '%',
      yUnit: 'Ω',
      xRange: [0, 100],
      showGrid: true,
      showLegend: true,
      series: [],
      refLines: []
    });
  }

  function checkMastery() {
    var rows = obsTable ? obsTable.getRows() : [];
    if (rows.length >= 1) window.LabShell.markPracticed(PRACTICAL_ID);
    if (rows.length >= 3 && (state.hasOpenedViva || state.hasOpenedRecord || state.hasSwitchedSupply)) {
      window.LabShell.markMastered(PRACTICAL_ID);
    }
  }

  function updateAllReadouts() {
    var sol = solveRL();
    el.liveCorePct.textContent = state.corePct + '%';
    el.keyKLabel.textContent = state.keyClosed ? 'Power Key K: Closed' : 'Power Key K: Open';
    el.btnKeyK.setAttribute('aria-pressed', state.keyClosed ? 'true' : 'false');
    el.supplyBadge.textContent = state.supply === 'ac'
      ? ('AC · ' + state.freq + ' Hz · ' + state.voltage + ' V')
      : ('DC · 0 Hz · ' + state.voltage + ' V');
    el.modeTagBadge.textContent = state.supply === 'ac' ? 'AC Mode' : 'DC Mode';
    el.freqSelect.disabled = state.supply === 'dc';

    document.querySelectorAll('.supply-btn[data-supply]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.supply === state.supply ? 'true' : 'false');
    });

    el.statL.textContent = (sol.L * 1000).toFixed(1) + ' mH';
    el.statXL.textContent = sol.XL.toFixed(2) + ' Ω';
    el.statR.textContent = sol.R.toFixed(2) + ' Ω';
    el.statZ.textContent = sol.Z.toFixed(2) + ' Ω';
    el.phaseBadge.textContent = 'φ = ' + sol.phiDeg.toFixed(1) + '°';
    el.pfBadge.textContent = 'cos φ = ' + sol.pf.toFixed(2);

    el.meterV.textContent = sol.V.toFixed(2) + ' V';
    el.meterI.textContent = sol.I.toFixed(2) + ' A';
    el.ratioLabel.textContent = state.supply === 'ac' ? 'V / I (Z)' : 'V / I (R)';
    el.meterRatio.textContent = state.keyClosed && sol.I > 0 ? (sol.V / sol.I).toFixed(2) + ' Ω' : '—';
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

  function renderCoilCanvas() {
    var W = 960, H = 540;
    sizeCanvasDPR(coilCanvas, coilCtx, W, H);
    var ctx = coilCtx;
    var isDark = window.LabShell.getState().theme === 'dark';
    var sol = solveRL();

    ctx.fillStyle = isDark ? '#141b26' : '#f4f1ea';
    ctx.fillRect(0, 0, W, H);

    // Solenoid coordinates
    var coilX = 240, coilY = 175, coilW = 360, coilH = 128;
    var coreW = 320, coreH = 66;
    var coreMinX = 590, coreMaxX = coilX + 20; // 0% -> outside right, 100% -> fully inside
    var coreX = coreMinX + (state.corePct / 100) * (coreMaxX - coreMinX);
    state.coreGeo = { coreMinX: coreMinX, coreMaxX: coreMaxX, coreW: coreW, logicalW: W };

    // Circuit loop wires
    ctx.lineWidth = 4;
    ctx.strokeStyle = state.keyClosed ? (state.supply === 'ac' ? '#d97706' : '#dc2626') : '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(150, 410);
    ctx.lineTo(150, coilY + coilH / 2);
    ctx.lineTo(coilX, coilY + coilH / 2);
    ctx.moveTo(coilX + coilW, coilY + coilH / 2);
    ctx.lineTo(coilX + coilW + 40, coilY + coilH / 2);
    ctx.lineTo(coilX + coilW + 40, 410);
    ctx.lineTo(150, 410);
    ctx.stroke();

    // Animated current arrows (steady for DC, oscillating for AC)
    if (state.keyClosed && sol.I > 0.02) {
      var flow = state.supply === 'ac'
        ? Math.sin(state.animPhase * 4) * 18
        : ((state.animPhase * 45) % 40);
      ctx.fillStyle = state.supply === 'ac' ? '#f59e0b' : '#ef4444';
      for (var i = 0; i < 4; i++) {
        var ax = 210 + i * 115 + (state.supply === 'ac' ? flow : (flow - 20));
        ctx.beginPath();
        ctx.arc(ax, 410, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Back half of copper bobbin
    ctx.fillStyle = '#5a3517';
    roundRect(ctx, coilX - 18, coilY - 12, 22, coilH + 24, 5); ctx.fill();
    roundRect(ctx, coilX + coilW - 4, coilY - 12, 22, coilH + 24, 5); ctx.fill();

    // Solenoid hollow cavity
    ctx.fillStyle = isDark ? '#0f172a' : '#d6d0c4';
    ctx.fillRect(coilX, coilY + 14, coilW, coilH - 28);

    // Laminated Soft Iron Core (draggable!)
    var coreY = coilY + (coilH - coreH) / 2;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
    var coreGrad = ctx.createLinearGradient(0, coreY, 0, coreY + coreH);
    coreGrad.addColorStop(0, '#94a3b8');
    coreGrad.addColorStop(0.5, '#64748b');
    coreGrad.addColorStop(1, '#334155');
    ctx.fillStyle = coreGrad;
    roundRect(ctx, coreX, coreY, coreW, coreH, 6); ctx.fill();
    ctx.restore();

    // Lamination stripes on iron core
    ctx.strokeStyle = 'rgba(15,23,42,0.45)'; ctx.lineWidth = 1.5;
    for (var ly = coreY + 10; ly < coreY + coreH - 4; ly += 10) {
      ctx.beginPath(); ctx.moveTo(coreX + 6, ly); ctx.lineTo(coreX + coreW - 6, ly); ctx.stroke();
    }
    ctx.strokeStyle = state.dragging ? '#60a5fa' : '#1e293b'; ctx.lineWidth = 2.5;
    roundRect(ctx, coreX, coreY, coreW, coreH, 6); ctx.stroke();

    // Brass handle knob on right end of core
    ctx.fillStyle = '#eab308'; ctx.strokeStyle = '#713f12'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(coreX + coreW - 18, coreY + coreH / 2, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 12px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('IRON CORE (' + state.corePct + '%)', coreX + coreW / 2 - 10, coreY + coreH / 2 + 4);

    // Front copper windings drawn over the core so it looks physically INSIDE!
    var turns = 18;
    for (var t = 0; t < turns; t++) {
      var tx = coilX + 12 + t * ((coilW - 24) / (turns - 1));
      ctx.strokeStyle = '#9e531c';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(tx - 3, coilY + 2);
      ctx.lineTo(tx + 3, coilY + coilH - 2);
      ctx.stroke();

      ctx.strokeStyle = '#e0914c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(tx - 3, coilY + 2);
      ctx.lineTo(tx + 3, coilY + coilH - 2);
      ctx.stroke();
    }

    // Labels & meters on bench
    ctx.fillStyle = isDark ? '#e2e8f0' : '#17202e';
    ctx.font = 'bold 14px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(state.coil.name + '  (L = ' + (sol.L * 1000).toFixed(1) + ' mH)', coilX + coilW / 2, coilY - 26);

    // Source badge
    ctx.fillStyle = isDark ? '#1e2838' : '#ffffff';
    ctx.strokeStyle = state.supply === 'ac' ? '#d97706' : '#dc2626'; ctx.lineWidth = 2.5;
    roundRect(ctx, 210, 380, 170, 60, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isDark ? '#e2e8f0' : '#17202e';
    ctx.font = 'bold 14px JetBrains Mono, monospace';
    ctx.fillText(state.supply === 'ac' ? ('AC ' + state.voltage + 'V ' + state.freq + 'Hz') : ('DC ' + state.voltage + 'V'), 295, 415);

    // Ammeter badge
    ctx.fillStyle = isDark ? '#1e2838' : '#ffffff';
    ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 2.5;
    roundRect(ctx, 430, 380, 160, 60, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1d4ed8';
    ctx.fillText('A: ' + sol.I.toFixed(2) + ' A', 510, 415);

    // Voltmeter parallel indicator above coil
    ctx.strokeStyle = '#059669'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(coilX, coilY + 64); ctx.lineTo(coilX, 76); ctx.lineTo(coilX + coilW, 76); ctx.lineTo(coilX + coilW, coilY + 64);
    ctx.stroke();
    ctx.fillStyle = isDark ? '#1e2838' : '#ffffff';
    roundRect(ctx, coilX + coilW / 2 - 75, 50, 150, 52, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#059669'; ctx.font = 'bold 14px JetBrains Mono, monospace';
    ctx.fillText('V: ' + sol.V.toFixed(2) + ' V', coilX + coilW / 2, 81);

    // Magnetic flux hint inside guided mode
    if (window.LabShell.getState().mode === 'guided' && state.supply === 'ac' && state.keyClosed) {
      ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
      ctx.font = '12px Inter, sans-serif';
      ctx.fillText('More iron core → higher L → higher X_L → lower I_AC', 480, 495);
    }
  }

  function renderPhasor() {
    var W = 300, H = 200;
    sizeCanvasDPR(phasorCanvas, phasorCtx, W, H);
    var ctx = phasorCtx;
    var isDark = window.LabShell.getState().theme === 'dark';
    var sol = solveRL();

    ctx.fillStyle = isDark ? '#141b26' : '#fdfbf5';
    roundRect(ctx, 2, 2, W - 4, H - 4, 8); ctx.fill();
    ctx.strokeStyle = isDark ? '#394861' : '#cbd5e1'; ctx.lineWidth = 1.5; ctx.stroke();

    var ox = 56, oy = 158;
    var maxDim = Math.max(sol.R, sol.XL, sol.Z, 20);
    var scale = Math.min(180 / maxDim, 115 / maxDim);
    var rx = ox + sol.R * scale;
    var xly = oy - sol.XL * scale;

    // R vector (horizontal)
    ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(rx, oy); ctx.stroke();
    ctx.fillStyle = '#1d4ed8'; ctx.font = 'bold 11px JetBrains Mono, monospace'; ctx.textAlign = 'center';
    ctx.fillText('R=' + sol.R.toFixed(1), (ox + rx) / 2, oy + 16);

    // X_L vector (vertical)
    ctx.strokeStyle = '#b45309'; ctx.lineWidth = 3; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(rx, oy); ctx.lineTo(rx, xly); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#b45309'; ctx.textAlign = 'left';
    ctx.fillText('X_L=' + sol.XL.toFixed(1), rx + 6, (oy + xly) / 2 + 4);

    // Z hypotenuse
    ctx.strokeStyle = '#15803d'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(rx, xly); ctx.stroke();
    ctx.fillStyle = '#15803d'; ctx.textAlign = 'right';
    ctx.fillText('Z=' + sol.Z.toFixed(1), (ox + rx) / 2 - 6, (oy + xly) / 2 - 6);

    // Angle arc
    if (sol.phiDeg > 1) {
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(ox, oy, 26, -Math.atan2(sol.XL, sol.R), 0); ctx.stroke();
      ctx.fillStyle = '#dc2626'; ctx.textAlign = 'left';
      ctx.fillText('φ', ox + 30, oy - 6);
    }
  }

  function stepAnimationLoop(ts) {
    if (!state.lastRafTime) state.lastRafTime = ts;
    var dt = Math.min(0.05, (ts - state.lastRafTime) / 1000);
    state.lastRafTime = ts;
    state.animPhase += dt;
    renderCoilCanvas();
    renderPhasor();
    window.requestAnimationFrame(stepAnimationLoop);
  }

  function clientXToCorePct(clientX) {
    var rect = coilCanvas.getBoundingClientRect();
    var geo = state.coreGeo || { coreMinX: 590, coreMaxX: 260, coreW: 320, logicalW: 960 };
    var lx = ((clientX - rect.left) / rect.width) * geo.logicalW;
    // Target core center under finger
    var targetCoreX = lx - geo.coreW / 2;
    var frac = (targetCoreX - geo.coreMinX) / (geo.coreMaxX - geo.coreMinX);
    return Math.round(Math.max(0, Math.min(100, frac * 100)) / 5) * 5;
  }

  function renderPlot() {
    if (!plot) return;
    var rows = obsTable ? obsTable.getRows() : [];
    var isDark = window.LabShell.getState().theme === 'dark';

    var theoryCurve = [];
    for (var p = 0; p <= 100; p += 10) {
      var s = solveRL(p, 'ac');
      theoryCurve.push({ x: p, y: state.plotMode === 'z' ? s.Z : s.I });
    }
    var loggedPts = rows.filter(function (r) { return String(r.supply).indexOf('AC') !== -1; }).map(function (r) {
      return { x: Number(r.corePct), y: state.plotMode === 'z' ? Number(r.Z) : Number(r.I) };
    }).sort(function (a, b) { return a.x - b.x; });

    plot.setConfig({
      title: state.plotMode === 'z' ? 'Impedance Z vs Core %' : 'AC Current I vs Core %',
      xLabel: 'Core Insertion',
      yLabel: state.plotMode === 'z' ? 'Impedance Z' : 'AC Current I',
      xUnit: '%',
      yUnit: state.plotMode === 'z' ? 'Ω' : 'A',
      xRange: [0, 100]
    });
    plot.setData([
      { name: 'AC Theory', color: '#b45309', type: 'dashed', data: theoryCurve, lineWidth: 2 },
      { name: 'Logged AC', color: isDark ? '#60a5fa' : '#1d4ed8', type: 'line-scatter', data: loggedPts, pointRadius: 6, lineWidth: 2 }
    ], []);
  }

  function updateGuidedChecklist() {
    var lang = window.LabShell.getState().lang;
    var rows = obsTable ? obsTable.getRows() : [];
    var hasDC = rows.some(function (r) { return String(r.supply).indexOf('DC') !== -1; });
    var hasAC0 = rows.some(function (r) { return String(r.supply).indexOf('AC') !== -1 && Number(r.corePct) <= 10; });
    var hasAC100 = rows.some(function (r) { return String(r.supply).indexOf('AC') !== -1 && Number(r.corePct) >= 80; });
    var steps = [
      { done: hasDC, en: 'Select DC Supply and log R = V_DC / I_DC.', hi: 'DC Supply chunein aur R = V_DC / I_DC log karein.' },
      { done: state.supply === 'ac' || hasAC0, en: 'Switch to AC Supply (50 Hz step-down).', hi: 'AC Supply (50 Hz) par switch karein.' },
      { done: hasAC0, en: 'Log AC impedance Z at 0% Core (Air Core).', hi: '0% Core (Air Core) par AC impedance Z log karein.' },
      { done: state.hasDraggedCore || hasAC100, en: 'Drag the laminated soft iron core inside the solenoid.', hi: 'Soft iron core ko coil ke andar drag karein.' },
      { done: hasAC100, en: 'Log AC impedance Z at ≥80% Core and compare Z & φ.', hi: '≥80% Core par Z log karein aur phasor φ compare karein.' }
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
      ? 'Inductor coil ke DC resistance R = V_DC/I_DC aur AC impedance Z = V_AC/I_AC ko measure karein. Soft iron core andar daalne par inductance L aur reactance X_L = 2πfL badh jaate hain.'
      : 'Measure the ohmic resistance R using DC supply, then switch to low-voltage AC supply to measure impedance Z = V_AC / I_AC as a laminated soft iron core is inserted into the solenoid.';
    el.precautionsList.innerHTML = (PRECAUTIONS[lang] || PRECAUTIONS.en).map(function (t) { return '<li>' + t + '</li>'; }).join('');
  }

  function getCircuitSvgMarkup() {
    return (
      '<svg viewBox="0 0 440 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="RL Inductor Circuit Diagram">' +
      '  <rect x="2" y="2" width="436" height="156" rx="8" fill="#faf8f3" stroke="#d9d4c7" stroke-width="1.5"/>' +
      '  <polyline points="55,65 130,65" stroke="#1e293b" stroke-width="2" fill="none"/>' +
      '  <path d="M130 65 Q142 35 154 65 T178 65 T202 65 T226 65" fill="none" stroke="#c87533" stroke-width="3"/>' +
      '  <line x1="130" y1="44" x2="226" y2="44" stroke="#475569" stroke-width="3"/>' +
      '  <line x1="226" y1="65" x2="385" y2="65" stroke="#1e293b" stroke-width="2"/>' +
      '  <polyline points="385,65 385,128 55,128 55,65" stroke="#1e293b" stroke-width="2" fill="none"/>' +
      '  <circle cx="305" cy="65" r="16" fill="#fff" stroke="#1d4ed8" stroke-width="2"/>' +
      '  <text x="305" y="70" text-anchor="middle" fill="#1d4ed8" font-size="12" font-weight="bold">A</text>' +
      '  <polyline points="118,65 118,24 238,24 238,65" stroke="#059669" stroke-width="1.8" fill="none"/>' +
      '  <circle cx="178" cy="24" r="13" fill="#fff" stroke="#059669" stroke-width="2"/>' +
      '  <text x="178" y="28" text-anchor="middle" fill="#059669" font-size="11" font-weight="bold">V</text>' +
      '  <rect x="175" y="114" width="90" height="28" rx="5" fill="#fff" stroke="#d97706" stroke-width="1.8"/>' +
      '  <text x="220" y="132" text-anchor="middle" fill="#1e293b" font-family="monospace" font-size="10" font-weight="bold">DC / AC 12V</text>' +
      '</svg>'
    );
  }

  function openViva() { state.hasOpenedViva = true; vivaDrawer.open(); checkMastery(); }

  function openRecord() {
    state.hasOpenedRecord = true;
    var sol0 = solveRL(0, 'ac');
    var sol100 = solveRL(100, 'ac');
    window.RecordExporter.open({
      practicalId: PRACTICAL_ID,
      title: 'PHY-AA1: Measure Resistance and Impedance of an Inductor (With & Without Iron Core)',
      aim: 'To measure resistance and impedance of an inductor with or without iron core using DC and AC supplies.',
      apparatus: ['Copper solenoid coil with laminated soft iron core', 'DC battery eliminator & low-voltage AC step-down transformer (50 Hz)', 'Voltmeter (AC/DC), Ammeter (AC/DC), Plug key K, Connecting wires'],
      theoryHtml: '<p>With DC (f=0), <code>R = V_DC / I_DC</code>. With AC, inductive reactance <code>X_L = 2πfL</code> combines with R to give impedance <code>Z = V_AC / I_AC = √(R² + X_L²)</code>.</p>',
      formula: 'R = V_DC / I_DC   |   Z = V_AC / I_AC = √(R² + X_L²)   |   X_L = 2πfL = √(Z² − R²)',
      circuitSvg: getCircuitSvgMarkup(),
      observationTableHtml: obsTable ? obsTable.toHTMLTable() : '',
      graphDataUrl: plot ? plot.toDataURL('image/png') : '',
      graphCaption: state.plotMode === 'z' ? 'Figure: Impedance Z vs Iron Core Insertion %' : 'Figure: AC Current I vs Iron Core Insertion %',
      calculationHtml: '<p>Air Core (0%): <strong>Z = ' + sol0.Z.toFixed(2) + ' Ω</strong> | Full Iron Core (100%): <strong>Z = ' + sol100.Z.toFixed(2) + ' Ω</strong></p>',
      resultHtml: '<p>The impedance of the inductor increases sharply from <strong>' + sol0.Z.toFixed(2) + ' Ω</strong> (air core) to <strong>' + sol100.Z.toFixed(2) + ' Ω</strong> (full iron core), verifying that soft iron increases inductance L and reactance X_L.</p>',
      precautions: PRECAUTIONS.en,
      sourcesOfError: ['Eddy current and hysteresis losses in the iron core.', 'Heating of coil windings slightly changes R.', 'AC waveform distortion.'],
      filename: 'PHY-AA1-Inductor-Impedance-Record.html'
    });
    checkMastery();
  }

  function bindEvents() {
    el.coilSelect.addEventListener('change', function () {
      loadCoil(el.coilSelect.value);
      if (obsTable && obsTable.getRows().length) obsTable.clear();
      updateAllReadouts();
      renderPlot();
    });
    el.btnNoise.addEventListener('click', function () {
      state.noiseEnabled = !state.noiseEnabled;
      el.btnNoise.setAttribute('aria-pressed', state.noiseEnabled ? 'true' : 'false');
      rerollNoise();
      updateAllReadouts();
    });
    el.btnKeyK.addEventListener('click', function () {
      state.keyClosed = !state.keyClosed;
      window.LabShell.playSound(state.keyClosed ? 'plug' : 'unplug');
      updateAllReadouts();
    });
    el.voltSelect.addEventListener('change', function () { state.voltage = Number(this.value); updateAllReadouts(); renderPlot(); });
    el.freqSelect.addEventListener('change', function () { state.freq = Number(this.value); updateAllReadouts(); renderPlot(); });

    document.querySelectorAll('.supply-btn[data-supply]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.supply = this.dataset.supply;
        state.hasSwitchedSupply = true;
        window.LabShell.playSound('click');
        updateAllReadouts();
        updateGuidedChecklist();
        renderPlot();
      });
    });

    document.querySelectorAll('.step-btn[data-step]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.corePct = Math.max(0, Math.min(100, state.corePct + Number(this.dataset.step)));
        state.hasDraggedCore = true;
        window.LabShell.playSound('tap');
        updateAllReadouts();
        updateGuidedChecklist();
      });
    });

    el.btnLogReading.addEventListener('click', function () {
      if (!state.keyClosed) { window.LabShell.playSound('error'); window.LabShell.toast('Close Power Key K first.', 'warn'); return; }
      var sol = solveRL();
      var measuredZ = sol.I > 0 ? sol.V / sol.I : sol.Z;
      obsTable.addRow({
        supply: state.supply === 'ac' ? ('AC ' + state.freq + 'Hz') : 'DC',
        corePct: state.corePct,
        V: sol.V.toFixed(2),
        I: sol.I.toFixed(2),
        Z: measuredZ.toFixed(2),
        XL: sol.XL.toFixed(2),
        phi: sol.phiDeg.toFixed(1)
      });
      window.LabShell.playSound('log');
      rerollNoise();
      updateAllReadouts();
      renderPlot();
      checkMastery();
    });

    el.btnOpenViva.addEventListener('click', openViva);
    el.btnOpenRecord.addEventListener('click', openRecord);

    el.tabPlotZ.addEventListener('click', function () {
      state.plotMode = 'z';
      el.tabPlotZ.classList.add('is-active'); el.tabPlotI.classList.remove('is-active');
      renderPlot();
    });
    el.tabPlotI.addEventListener('click', function () {
      state.plotMode = 'i';
      el.tabPlotI.classList.add('is-active'); el.tabPlotZ.classList.remove('is-active');
      renderPlot();
    });

    coilCanvas.addEventListener('pointerdown', function (e) {
      e.preventDefault(); state.dragging = true; state.hasDraggedCore = true;
      try { coilCanvas.setPointerCapture(e.pointerId); } catch (_) {}
      state.corePct = clientXToCorePct(e.clientX);
      window.LabShell.playSound('tap');
      updateAllReadouts();
    });
    coilCanvas.addEventListener('pointermove', function (e) {
      if (!state.dragging) return;
      e.preventDefault();
      var next = clientXToCorePct(e.clientX);
      if (next !== state.corePct) { state.corePct = next; updateAllReadouts(); }
    });
    function endDrag(e) {
      if (!state.dragging) return;
      state.dragging = false;
      try { coilCanvas.releasePointerCapture(e.pointerId); } catch (_) {}
      updateGuidedChecklist();
    }
    coilCanvas.addEventListener('pointerup', endDrag);
    coilCanvas.addEventListener('pointercancel', endDrag);

    window.addEventListener('resize', function () {
      renderCoilCanvas();
      renderPhasor();
      if (plot && typeof plot.render === 'function') plot.render();
    });
  }

  function boot() {
    cacheDom();
    loadCoil('small');
    initSharedModules();
    el.circuitMiniWrap.innerHTML = getCircuitSvgMarkup();
    applyLanguage(window.LabShell.getState().lang);
    bindEvents();
    updateAllReadouts();
    updateGuidedChecklist();
    renderPlot();
    window.requestAnimationFrame(stepAnimationLoop);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
