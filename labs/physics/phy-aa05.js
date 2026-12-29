/* ============================================================================
   PHY-AA5 — Variation in Potential Drop with Length of Wire for Steady Current
   Wave 2 Virtual Practical Lab | Potentiometer Principle V = k × l
   ============================================================================ */
(function () {
  'use strict';

  var PRACTICAL_ID = 'phy-aa05';
  var R_INT = 0.5;   // Battery internal resistance (Ω)
  var R_VOLT = 10000; // Finite voltmeter resistance when loading enabled (Ω)

  var WIRES = {
    w4: { name: 'Constantan Wire', Rw: 4.0 },
    w5: { name: 'Nichrome Wire', Rw: 5.0 },
    w8: { name: 'Manganin Wire', Rw: 8.0 }
  };

  var VIVA_QUESTIONS = [
    {
      tag: 'Principle',
      q: 'State the relationship between potential drop V and length l of a uniform wire carrying steady current.',
      qHi: 'Steady current wale uniform wire mein potential drop V aur length l ke beech kya relation hota hai?',
      a: 'For a uniform wire carrying a steady current I, the potential drop is directly proportional to the length: V ∝ l, or V = k·l, where k = I·ρ/A is the potential gradient.',
      aHi: 'Steady current I aur uniform cross-section hone par V ∝ l hota hai (V = k·l), jahan k = I·ρ/A potential gradient hai.'
    },
    {
      tag: 'Gradient',
      q: 'Define potential gradient (k) and state its SI unit.',
      qHi: 'Potential gradient (k) kya hota hai aur iski SI unit kya hai?',
      a: 'Potential gradient is the fall of potential per unit length of the wire: k = V/l. Its SI unit is volt per metre (V/m), commonly measured as V/cm in the lab.',
      aHi: 'Wire ki unit length mein hone wale potential drop ko potential gradient (k = V/l) kehte hain. Iski SI unit V/m hoti hai.'
    },
    {
      tag: 'Steady Current',
      q: 'Why must the ammeter reading (I) remain strictly constant throughout this activity?',
      qHi: 'Poore experiment mein ammeter reading (I) ko constant rakhna kyun zaroori hai?',
      a: 'Since k = I·(ρ/A), any change in current I changes the slope k and destroys the straight-line proportionality V ∝ l across the logged readings.',
      aHi: 'Kyunki k = I·(ρ/A), agar current I badlega to slope k badal jayega aur V vs l graph straight line nahi rahega.'
    },
    {
      tag: 'Wire Choice',
      q: 'Why should the wire have a uniform cross-sectional area?',
      qHi: 'Wire ka cross-sectional area uniform hona kyun zaroori hai?',
      a: 'If area A varies along the wire, resistance per unit length (ρ/A) becomes non-uniform, making potential drop per cm uneven.',
      aHi: 'Agar area A alag-alag hoga to ρ/A constant nahi rahega aur V/l har jagah alag milega.'
    },
    {
      tag: 'Voltmeter',
      q: 'How does connecting a finite-resistance voltmeter affect the measured potential drop?',
      qHi: 'Finite resistance wale voltmeter ko parallel mein jodne se reading par kya asar padta hai?',
      a: 'A real voltmeter draws a tiny current, slightly lowering the effective resistance across segment l and giving a slightly lower reading than the true open-circuit potential.',
      aHi: 'Real voltmeter thoda current khinchta hai, jisse segment l ka effective resistance aur measured voltage halka sa kam ho jaata hai.'
    },
    {
      tag: 'Graph',
      q: 'What does the slope of the V vs l graph represent?',
      qHi: 'V vs l graph ka slope kya batata hai?',
      a: 'The slope ΔV/Δl equals the potential gradient k (in V/cm or V/m). A straight line passing through the origin verifies V ∝ l.',
      aHi: 'V vs l graph ka slope ΔV/Δl potential gradient k (V/cm ya V/m) ke barabar hota hai.'
    }
  ];

  var PRECAUTIONS = {
    en: [
      'Keep the ammeter reading strictly constant throughout all observations.',
      'Use a wire of uniform cross-sectional area and zero parallax on the metre scale.',
      'Tap or slide the jockey clip gently without scraping the wire.'
    ],
    hi: [
      'Sabhi observations mein ammeter reading (I) ko bilkul constant rakhein.',
      'Uniform cross-sectional area wala wire use karein aur parallax error se bachein.',
      'Jockey clip ko wire par halke se rakhein, zor se ragdein nahi.'
    ]
  };

  var state = {
    wireKey: 'w4',
    wire: null,
    emf: 4.0,
    meterRange: 3.0,
    rheo: 11.5,
    keyClosed: true,
    noiseEnabled: false,
    loadingEnabled: false,
    activeNoise: 1.0,
    jockeyPos: 40.0,
    lockedI: null,
    dragging: false,
    hasOpenedViva: false,
    hasOpenedRecord: false,
    wireGeo: null
  };

  var el = {};
  var wireCanvas, wireCtx, loupe = null, obsTable = null, plot = null, vivaDrawer = null;

  function loadWire(key) {
    state.wireKey = key;
    if (key === 'random') {
      state.wire = { name: 'Exam Unknown Wire', Rw: Number((3.5 + Math.random() * 5.5).toFixed(1)) };
    } else {
      state.wire = Object.assign({}, WIRES[key] || WIRES.w4);
    }
    state.lockedI = null;
    rerollNoise();
  }

  function rerollNoise() {
    state.activeNoise = state.noiseEnabled ? (1 + (Math.random() * 2 - 1) * 0.015) : 1.0;
  }

  function solveCircuit() {
    var Rw = state.wire.Rw;
    var l = state.jockeyPos;
    var Rseg = Rw * (l / 100);
    var Rrem = Rw - Rseg;
    var ReffSeg = state.loadingEnabled && Rseg > 0 ? (Rseg * R_VOLT) / (Rseg + R_VOLT) : Rseg;
    var Rtot = state.rheo + R_INT + ReffSeg + Rrem;
    var I = state.keyClosed ? (state.emf / Rtot) : 0;
    var V = state.keyClosed ? (I * ReffSeg * state.activeNoise) : 0;
    var Vac = state.keyClosed ? (I * Rw) : 0;
    var kCm = l > 0.05 ? (V / l) : (I * Rw / 100);
    return { I: I, V: V, Vac: Vac, kCm: kCm, kM: kCm * 100 };
  }

  function cacheDom() {
    el.wireSelect = document.getElementById('wireSelect');
    el.btnNoise = document.getElementById('btnNoise');
    el.btnLoading = document.getElementById('btnLoading');
    el.btnKeyK = document.getElementById('btnKeyK');
    el.keyKLabel = document.getElementById('keyKLabel');
    el.steadyBadge = document.getElementById('steadyBadge');
    el.liveLength = document.getElementById('liveLength');
    el.loupeMount = document.getElementById('loupeMount');
    el.statKcm = document.getElementById('statKcm');
    el.statKm = document.getElementById('statKm');
    el.statVac = document.getElementById('statVac');
    el.statRw = document.getElementById('statRw');
    el.emfSelect = document.getElementById('emfSelect');
    el.meterRangeSelect = document.getElementById('meterRangeSelect');
    el.rheoSlider = document.getElementById('rheoSlider');
    el.rheoVal = document.getElementById('rheoVal');
    el.driftWarn = document.getElementById('driftWarn');
    el.meterI = document.getElementById('meterI');
    el.meterV = document.getElementById('meterV');
    el.meterRatio = document.getElementById('meterRatio');
    el.btnLogReading = document.getElementById('btnLogReading');
    el.btnOpenViva = document.getElementById('btnOpenViva');
    el.btnOpenRecord = document.getElementById('btnOpenRecord');
    el.obsTableMount = document.getElementById('obsTableMount');
    el.readingCountBadge = document.getElementById('readingCountBadge');
    el.guideList = document.getElementById('guideList');
    el.guideProgressBadge = document.getElementById('guideProgressBadge');
    el.plotMount = document.getElementById('plotMount');
    el.theorySummary = document.getElementById('theorySummary');
    el.circuitMiniWrap = document.getElementById('circuitMiniWrap');
    el.precautionsList = document.getElementById('precautionsList');

    wireCanvas = document.getElementById('wireCanvas');
    wireCtx = wireCanvas.getContext('2d');
  }

  function initSharedModules() {
    window.LabShell.init({
      practicalId: PRACTICAL_ID,
      code: 'PHY-AA5',
      title: 'Potential Drop vs Length of Wire',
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
        updateAllReadouts();
        renderWireCanvas();
        renderPlot();
      }
    });

    loupe = window.VernierLoupe.create(el.loupeMount, {
      width: 220, height: 108, mode: 'ruler',
      min: 0, max: 100, step: 0.5, majorTick: 5, minorTick: 1,
      label: 'Wire Scale', unit: 'cm'
    });

    vivaDrawer = window.VivaDrawer.create({
      title: 'PHY-AA5 Viva Voce Examiner',
      subtitle: '6 CBSE External Examiner Q&As — Potential Gradient',
      practicalId: PRACTICAL_ID,
      questions: VIVA_QUESTIONS,
      onOpen: function () { state.hasOpenedViva = true; checkMastery(); },
      onViewed: checkMastery
    });

    obsTable = window.ObsTable.create(el.obsTableMount, {
      caption: 'Potential Drop vs Length Observations',
      exportFilename: 'phy-aa05-potential-gradient.csv',
      allowDelete: true,
      allowClear: true,
      emptyMessage: 'Step jockey across 20–100 cm and tap "+ Log (l, V)".',
      columns: [
        { key: 'l', label: 'l', unit: 'cm', editable: true, type: 'number' },
        { key: 'V', label: 'V', unit: 'V', editable: true, type: 'number' },
        { key: 'I', label: 'I', unit: 'A' },
        {
          key: 'kCm',
          label: 'k = V/l',
          unit: 'V/cm',
          format: function (v, row) {
            var lv = Number(row.l), vv = Number(row.V);
            return (isFinite(lv) && lv > 0 && isFinite(vv)) ? (vv / lv).toFixed(4) : '—';
          }
        }
      ],
      summaryFn: function (rows) {
        var valid = rows.filter(function (r) { return Number(r.l) > 0 && isFinite(Number(r.V)); });
        if (!valid.length) return [];
        var avgK = valid.reduce(function (a, r) { return a + (Number(r.V) / Number(r.l)); }, 0) / valid.length;
        return [
          { label: 'Mean k', value: avgK.toFixed(4), unit: 'V/cm', highlight: true },
          { label: 'Mean k (SI)', value: (avgK * 100).toFixed(3), unit: 'V/m', highlight: true }
        ];
      },
      onChange: function (rows) {
        if (!rows.length) state.lockedI = null;
        el.readingCountBadge.textContent = rows.length + (rows.length === 1 ? ' reading' : ' readings');
        updateGuidedChecklist();
        updateAllReadouts();
        renderPlot();
        checkMastery();
      }
    });

    plot = window.PlotEngine.create(el.plotMount, {
      title: 'Potential Drop V vs Length l',
      xLabel: 'Wire Length l',
      yLabel: 'Potential Drop V',
      xUnit: 'cm',
      yUnit: 'V',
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
    if (rows.length >= 3 && (state.hasOpenedViva || state.hasOpenedRecord || rows.length >= 4)) {
      window.LabShell.markMastered(PRACTICAL_ID);
    }
  }

  function updateAllReadouts() {
    var sol = solveCircuit();
    el.liveLength.textContent = state.jockeyPos.toFixed(1) + ' cm';
    el.keyKLabel.textContent = state.keyClosed ? 'Key K: Closed' : 'Key K: Open';
    el.btnKeyK.setAttribute('aria-pressed', state.keyClosed ? 'true' : 'false');
    el.rheoVal.textContent = state.rheo.toFixed(1) + ' Ω';
    el.steadyBadge.textContent = 'I = ' + sol.I.toFixed(3) + ' A';
    el.meterI.textContent = sol.I.toFixed(3) + ' A';
    el.meterV.textContent = sol.V > state.meterRange ? 'OVER RANGE' : (sol.V.toFixed(3) + ' V');
    el.meterRatio.textContent = sol.kCm.toFixed(4);
    el.statKcm.textContent = sol.kCm.toFixed(4);
    el.statKm.textContent = sol.kM.toFixed(3);
    el.statVac.textContent = sol.Vac.toFixed(2) + ' V';
    el.statRw.textContent = state.wire.Rw.toFixed(1) + ' Ω';

    var drifted = state.lockedI !== null && state.keyClosed && Math.abs(sol.I - state.lockedI) > 0.004;
    el.driftWarn.classList.toggle('hidden', !drifted);

    if (loupe) {
      loupe.updateRuler(state.jockeyPos, {
        label: 'Jockey Clip',
        subLabel: 'V = ' + sol.V.toFixed(3) + ' V',
        highlightColor: '#1d4ed8'
      });
    }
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

  function renderWireCanvas() {
    var W = 960, H = 540;
    sizeCanvasDPR(wireCanvas, wireCtx, W, H);
    var ctx = wireCtx;
    var isDark = window.LabShell.getState().theme === 'dark';
    var sol = solveCircuit();

    ctx.fillStyle = isDark ? '#141b26' : '#efece4';
    ctx.fillRect(0, 0, W, H);

    // Wooden potentiometer board
    var bx = 64, by = 190, bw = 832, bh = 160;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.2)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    var wg = ctx.createLinearGradient(0, by, 0, by + bh);
    wg.addColorStop(0, '#b9834d'); wg.addColorStop(1, '#7c4d24');
    ctx.fillStyle = wg;
    roundRect(ctx, bx, by, bw, bh, 10); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#5a3517'; ctx.lineWidth = 2.5;
    roundRect(ctx, bx, by, bw, bh, 10); ctx.stroke();

    var wx0 = 110, wx1 = 850, wLen = wx1 - wx0, wy = 292;
    state.wireGeo = { wx0: wx0, wx1: wx1, logicalW: W };

    // Ivory Metre Scale
    ctx.fillStyle = '#faf5e8'; ctx.strokeStyle = '#785a32'; ctx.lineWidth = 1.5;
    roundRect(ctx, wx0 - 10, 224, wLen + 20, 46, 3); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#261e14'; ctx.fillStyle = '#261e14';
    ctx.font = 'bold 11px JetBrains Mono, monospace'; ctx.textAlign = 'center';
    for (var cm = 0; cm <= 100; cm++) {
      var tx = wx0 + (cm / 100) * wLen;
      var maj = cm % 10 === 0, mid = cm % 5 === 0;
      ctx.lineWidth = maj ? 1.5 : 0.9;
      ctx.beginPath(); ctx.moveTo(tx, 270); ctx.lineTo(tx, 270 - (maj ? 16 : (mid ? 10 : 6))); ctx.stroke();
      if (maj) ctx.fillText(String(cm), tx, 242);
    }

    // Wire A-C with subtle voltage gradient tint
    ctx.strokeStyle = '#3d352e'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(wx0, wy); ctx.lineTo(wx1, wy); ctx.stroke();
    var vg = ctx.createLinearGradient(wx0, 0, wx1, 0);
    vg.addColorStop(0, '#ef4444'); vg.addColorStop(1, '#3b82f6');
    ctx.strokeStyle = vg; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(wx0, wy); ctx.lineTo(wx1, wy); ctx.stroke();

    // Active segment highlight [0 .. jockeyPos]
    var jx = wx0 + (state.jockeyPos / 100) * wLen;
    ctx.strokeStyle = 'rgba(22,163,74,0.45)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(wx0, wy); ctx.lineTo(jx, wy); ctx.stroke();

    // Terminals A & C
    [[wx0, wy, 'A (0 V)'], [wx1, wy, 'C (' + sol.Vac.toFixed(2) + ' V)']].forEach(function (t) {
      ctx.fillStyle = '#eab308'; ctx.strokeStyle = '#713f12'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(t[0], t[1], 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7'; ctx.font = 'bold 12px Inter, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(t[2], t[0], t[1] + 28);
    });

    // Voltmeter above connected between A and Jockey
    ctx.strokeStyle = '#059669'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx0, wy); ctx.lineTo(wx0, 92); ctx.lineTo(480, 92);
    ctx.moveTo(480, 92); ctx.lineTo(jx, 92); ctx.lineTo(jx, wy - 44);
    ctx.stroke();

    ctx.fillStyle = isDark ? '#1e2838' : '#ffffff';
    ctx.strokeStyle = '#059669'; ctx.lineWidth = 2.5;
    roundRect(ctx, 390, 56, 180, 68, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#059669'; ctx.font = 'bold 12px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('VOLTMETER (V)', 480, 79);
    ctx.font = 'bold 18px JetBrains Mono, monospace';
    ctx.fillText(sol.V.toFixed(3) + ' V', 480, 106);

    // Draggable Brass Jockey Clip
    ctx.fillStyle = '#eab308'; ctx.strokeStyle = '#713f12'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(jx, wy); ctx.lineTo(jx - 11, wy - 28); ctx.lineTo(jx + 11, wy - 28); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = state.dragging ? '#1d4ed8' : '#1f2937';
    roundRect(ctx, jx - 13, wy - 70, 26, 42, 6); ctx.fill();

    // Readout pill cleanly below wire
    var pillY = wy + 18;
    ctx.fillStyle = isDark ? '#0f172a' : '#17202e';
    roundRect(ctx, jx - 42, pillY, 84, 24, 6); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px JetBrains Mono, monospace';
    ctx.fillText(state.jockeyPos.toFixed(1) + ' cm', jx, pillY + 16);

    // Bottom supply loop (Battery + Key K + Ammeter + Rheostat)
    var botY = 446;
    ctx.strokeStyle = state.keyClosed ? '#dc2626' : '#94a3b8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(wx0, wy); ctx.lineTo(wx0, botY); ctx.lineTo(wx1, botY); ctx.lineTo(wx1, wy); ctx.stroke();

    [[220, 'E = ' + state.emf.toFixed(1) + ' V'], [400, state.keyClosed ? 'Key K (IN)' : 'Key K (OUT)'], [580, 'A: ' + sol.I.toFixed(3) + ' A'], [760, 'R_rh: ' + state.rheo.toFixed(1) + ' Ω']].forEach(function (box) {
      ctx.fillStyle = isDark ? '#1e2838' : '#ffffff';
      ctx.strokeStyle = isDark ? '#394861' : '#cbd5e1'; ctx.lineWidth = 2;
      roundRect(ctx, box[0] - 74, botY - 24, 148, 48, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isDark ? '#e2e8f0' : '#17202e';
      ctx.font = 'bold 12px JetBrains Mono, monospace'; ctx.textAlign = 'center';
      ctx.fillText(box[1], box[0], botY + 5);
    });
  }

  function clientXToCm(clientX) {
    var rect = wireCanvas.getBoundingClientRect();
    var geo = state.wireGeo || { wx0: 110, wx1: 850, logicalW: 960 };
    var lx = ((clientX - rect.left) / rect.width) * geo.logicalW;
    var frac = (lx - geo.wx0) / (geo.wx1 - geo.wx0);
    return Math.round(Math.max(0, Math.min(100, frac * 100)) * 2) / 2;
  }

  function renderPlot() {
    if (!plot) return;
    var rows = obsTable ? obsTable.getRows() : [];
    var isDark = window.LabShell.getState().theme === 'dark';
    var solNow = solveCircuit();
    var theoLine = [
      { x: 0, y: 0 },
      { x: 100, y: solNow.Vac }
    ];
    var pts = rows.map(function (r) {
      return { x: Number(r.l), y: Number(r.V) };
    }).filter(function (p) { return isFinite(p.x) && isFinite(p.y); })
      .sort(function (a, b) { return a.x - b.x; });

    plot.setConfig({
      title: 'Potential Drop V vs Length l',
      xLabel: 'Length l',
      yLabel: 'Potential V',
      xUnit: 'cm',
      yUnit: 'V',
      xRange: [0, 100]
    });
    plot.setData([
      { name: 'Theory V = k·l', color: '#b45309', type: 'dashed', data: theoLine, lineWidth: 2 },
      { name: 'Logged (l, V)', color: isDark ? '#60a5fa' : '#1d4ed8', type: 'line-scatter', data: pts, pointRadius: 6, lineWidth: 2 }
    ], []);
  }

  function updateGuidedChecklist() {
    var lang = window.LabShell.getState().lang;
    var rows = obsTable ? obsTable.getRows() : [];
    var steps = [
      { done: state.keyClosed, en: 'Keep Key K closed so steady current I flows through the wire.', hi: 'Key K band rakhein taaki steady current I flow ho.' },
      { done: rows.length >= 1, en: 'Move jockey to 20 cm and tap "+ Log (l, V)".', hi: 'Jockey ko 20 cm par rakhein aur "+ Log (l, V)" dabayein.' },
      { done: rows.length >= 3, en: 'Log readings across 40, 60, 80 cm WITHOUT changing R_rh.', hi: 'R_rh badle bina 40, 60, 80 cm par readings lein.' },
      { done: rows.length >= 4, en: 'Check the straight line V vs l graph & slope k = ΔV/Δl.', hi: 'V vs l straight line graph aur slope k verify karein.' }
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
      ? 'Uniform cross-section wale wire mein steady current I flow hone par potential drop V length l ke directly proportional hota hai: V = k·l.'
      : 'When a steady current I flows through a uniform wire, the potential drop across any segment is directly proportional to its length: V = k·l, where k is the potential gradient.';
    el.precautionsList.innerHTML = (PRECAUTIONS[lang] || PRECAUTIONS.en).map(function (t) { return '<li>' + t + '</li>'; }).join('');
  }

  function getCircuitSvgMarkup() {
    return (
      '<svg viewBox="0 0 440 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Potential Gradient Circuit Diagram">' +
      '  <rect x="2" y="2" width="436" height="156" rx="8" fill="#faf8f3" stroke="#d9d4c7" stroke-width="1.5"/>' +
      '  <line x1="60" y1="80" x2="380" y2="80" stroke="#475569" stroke-width="4"/>' +
      '  <text x="50" y="84" text-anchor="end" fill="#1e293b" font-size="11" font-weight="bold">A</text>' +
      '  <text x="390" y="84" text-anchor="start" fill="#1e293b" font-size="11" font-weight="bold">C</text>' +
      '  <polyline points="60,80 60,32 230,32 230,78" fill="none" stroke="#059669" stroke-width="2"/>' +
      '  <circle cx="145" cy="32" r="14" fill="#fff" stroke="#059669" stroke-width="2"/>' +
      '  <text x="145" y="36" text-anchor="middle" fill="#059669" font-size="11" font-weight="bold">V</text>' +
      '  <polyline points="60,80 60,130 380,130 380,80" fill="none" stroke="#1e293b" stroke-width="2"/>' +
      '  <circle cx="290" cy="130" r="13" fill="#fff" stroke="#1d4ed8" stroke-width="2"/>' +
      '  <text x="290" y="134" text-anchor="middle" fill="#1d4ed8" font-size="11" font-weight="bold">A</text>' +
      '  <rect x="135" y="118" width="60" height="24" rx="4" fill="#fff" stroke="#b45309" stroke-width="1.6"/>' +
      '  <text x="165" y="134" text-anchor="middle" fill="#b45309" font-family="monospace" font-size="10" font-weight="bold">E / K</text>' +
      '</svg>'
    );
  }

  function openViva() { state.hasOpenedViva = true; vivaDrawer.open(); checkMastery(); }

  function openRecord() {
    state.hasOpenedRecord = true;
    var sol = solveCircuit();
    window.RecordExporter.open({
      practicalId: PRACTICAL_ID,
      title: 'PHY-AA5: Study Variation in Potential Drop with Length of Wire for Steady Current',
      aim: 'To study the variation in potential drop with length of a uniform wire for a steady current and determine the potential gradient.',
      apparatus: ['100 cm uniform constantan/nichrome wire on wooden board', 'DC battery eliminator (2 V / 4 V), Rheostat, Plug Key K', 'Ammeter, Voltmeter, Jockey clip, Connecting wires'],
      theoryHtml: '<p>By Ohm’s law, for a uniform wire carrying steady current <code>I</code>, <code>V = I·R = I·(ρl/A) = k·l</code>, where <code>k = V/l</code> is the potential gradient.</p>',
      formula: 'V = k × l   |   k = V / l = I × (ρ / A)   (V/cm or V/m)',
      circuitSvg: getCircuitSvgMarkup(),
      observationTableHtml: obsTable ? obsTable.toHTMLTable() : '',
      graphDataUrl: plot ? plot.toDataURL('image/png') : '',
      graphCaption: 'Figure: Potential Drop V (V) vs Wire Length l (cm)',
      calculationHtml: '<p>Steady Current: <strong>I = ' + sol.I.toFixed(3) + ' A</strong> | Potential Gradient: <strong>k = ' + sol.kCm.toFixed(4) + ' V/cm = ' + sol.kM.toFixed(3) + ' V/m</strong></p>',
      resultHtml: '<p>The V vs l graph is a straight line passing through the origin, verifying <strong>V ∝ l</strong> with potential gradient <strong>k = ' + sol.kCm.toFixed(4) + ' V/cm</strong>.</p>',
      precautions: PRECAUTIONS.en,
      sourcesOfError: ['Slight fluctuation in battery EMF or rheostat contact.', 'Finite voltmeter resistance loading effect.', 'Heating of wire during long runs.'],
      filename: 'PHY-AA5-Potential-Gradient-Record.html'
    });
    checkMastery();
  }

  function bindEvents() {
    el.wireSelect.addEventListener('change', function () {
      loadWire(el.wireSelect.value);
      if (obsTable && obsTable.getRows().length) obsTable.clear();
      updateAllReadouts();
      renderWireCanvas();
      renderPlot();
    });
    el.btnNoise.addEventListener('click', function () {
      state.noiseEnabled = !state.noiseEnabled;
      el.btnNoise.setAttribute('aria-pressed', state.noiseEnabled ? 'true' : 'false');
      rerollNoise();
      updateAllReadouts();
      renderWireCanvas();
    });
    el.btnLoading.addEventListener('click', function () {
      state.loadingEnabled = !state.loadingEnabled;
      el.btnLoading.setAttribute('aria-pressed', state.loadingEnabled ? 'true' : 'false');
      updateAllReadouts();
      renderWireCanvas();
    });
    el.btnKeyK.addEventListener('click', function () {
      state.keyClosed = !state.keyClosed;
      window.LabShell.playSound(state.keyClosed ? 'plug' : 'unplug');
      updateAllReadouts();
      renderWireCanvas();
      updateGuidedChecklist();
    });
    el.emfSelect.addEventListener('change', function () { state.emf = Number(this.value); updateAllReadouts(); renderWireCanvas(); renderPlot(); });
    el.meterRangeSelect.addEventListener('change', function () { state.meterRange = Number(this.value); updateAllReadouts(); });
    el.rheoSlider.addEventListener('input', function () { state.rheo = Number(this.value); updateAllReadouts(); renderWireCanvas(); renderPlot(); });

    document.querySelectorAll('.step-btn[data-step]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.jockeyPos = Math.max(0, Math.min(100, state.jockeyPos + Number(this.dataset.step)));
        window.LabShell.playSound('tap');
        updateAllReadouts();
        renderWireCanvas();
      });
    });

    el.btnLogReading.addEventListener('click', function () {
      if (!state.keyClosed) { window.LabShell.playSound('error'); window.LabShell.toast('Close Key K first.', 'warn'); return; }
      var sol = solveCircuit();
      if (state.lockedI === null) state.lockedI = sol.I;
      obsTable.addRow({
        l: state.jockeyPos.toFixed(1),
        V: sol.V.toFixed(3),
        I: sol.I.toFixed(3),
        kCm: state.jockeyPos > 0 ? (sol.V / state.jockeyPos).toFixed(4) : '0.0000'
      });
      window.LabShell.playSound('log');
      rerollNoise();
      updateAllReadouts();
      renderWireCanvas();
      renderPlot();
      checkMastery();
    });

    el.btnOpenViva.addEventListener('click', openViva);
    el.btnOpenRecord.addEventListener('click', openRecord);

    wireCanvas.addEventListener('pointerdown', function (e) {
      e.preventDefault(); state.dragging = true;
      try { wireCanvas.setPointerCapture(e.pointerId); } catch (_) {}
      state.jockeyPos = clientXToCm(e.clientX);
      window.LabShell.playSound('tap');
      updateAllReadouts();
      renderWireCanvas();
    });
    wireCanvas.addEventListener('pointermove', function (e) {
      if (!state.dragging) return;
      e.preventDefault();
      var next = clientXToCm(e.clientX);
      if (next !== state.jockeyPos) {
        state.jockeyPos = next;
        updateAllReadouts();
        renderWireCanvas();
      }
    });
    function endDrag(e) {
      if (!state.dragging) return;
      state.dragging = false;
      try { wireCanvas.releasePointerCapture(e.pointerId); } catch (_) {}
    }
    wireCanvas.addEventListener('pointerup', endDrag);
    wireCanvas.addEventListener('pointercancel', endDrag);

    window.addEventListener('resize', function () {
      renderWireCanvas();
      if (plot && typeof plot.render === 'function') plot.render();
    });
  }

  function boot() {
    cacheDom();
    loadWire('w4');
    initSharedModules();
    el.circuitMiniWrap.innerHTML = getCircuitSvgMarkup();
    applyLanguage(window.LabShell.getState().lang);
    bindEvents();
    updateAllReadouts();
    renderWireCanvas();
    updateGuidedChecklist();
    renderPlot();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
