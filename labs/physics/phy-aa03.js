/* ============================================================================
   PHY-AA3 — Assemble a Household Circuit (3 Bulbs, 3 Switches, Fuse)
   CBSE Class 12 Virtual Practical Labs Suite | Zero-bundler classic script
   ============================================================================ */
(function () {
  'use strict';

  var VIVA_QUESTIONS = [
    {
      tag: 'Safety',
      q: 'Why is a fuse always connected in the live wire?',
      a: 'When the fuse blows due to overload or short circuit, it disconnects the appliance from high live potential, preventing electric shock.',
      qHi: 'Fuse hamesha live wire me hi kyun lagate hain?',
      aHi: 'Taaki fuse udne par appliance high-voltage live line se alag ho jaye aur shock ka khatra na rahe.'
    },
    {
      tag: 'Parallel',
      q: 'Why are household bulbs connected in parallel?',
      a: 'Every bulb receives full supply voltage (220 V) and operates independently; if one bulb fails, the others keep glowing.',
      qHi: 'Ghar ke bulbs ko parallel me kyun jodte hain?',
      aHi: 'Taaki har bulb ko poori 220 V supply mile aur sab alag-alag switch se control ho sakein.'
    },
    {
      tag: 'Fuse Wire',
      q: 'What material is commonly used for a fuse wire?',
      a: 'An alloy of tin and lead (or thin copper/silver) with a low melting point and suitable resistivity so it melts quickly on excess current.',
      qHi: 'Fuse wire kis material ka bana hota hai?',
      aHi: 'Tin-lead alloy ka, jiska melting point kam hota hai taaki zyada current aane par turant pighal jaye.'
    },
    {
      tag: 'Faults',
      q: 'What is overloading versus short-circuiting?',
      a: 'Overloading happens when too many appliances draw excess total current together; short-circuiting happens when live and neutral wires touch directly with very low resistance.',
      qHi: 'Overloading aur short-circuit me kya farq hai?',
      aHi: 'Overloading me ek saath zyada appliances chalne se current badhta hai; short-circuit me live aur neutral seedhe chhu jaate hain.'
    },
    {
      tag: 'Earthing',
      q: 'What is the role of the earth (green) wire?',
      a: 'It provides a low-resistance path to ground if a metallic appliance body accidentally becomes live, tripping the fuse/MCB safely.',
      qHi: 'Earth (green) wire ka kya kaam hota hai?',
      aHi: 'Metallic body me current leak hone par use seedhe zameen (ground) me bhejkar shock se bachata hai.'
    },
    {
      tag: 'Kirchhoff',
      q: 'What happens to total current if a fourth parallel bulb is switched on?',
      a: 'Total current increases by the current drawn by the fourth bulb because I_total = I₁ + I₂ + I₃ + I₄.',
      qHi: 'Agar ek chautha bulb parallel me on kar dein to total current ka kya hoga?',
      aHi: 'Total current badh jayega kyunki parallel me I_total sabhi branch currents ka sum hota hai.'
    }
  ];

  var PRECAUTIONS_EN = [
    'Always connect the main fuse and all switches in the LIVE (red/brown) wire.',
    'Connect all bulbs in parallel across Live and Neutral for independent operation.',
    'Select a fuse rating slightly above normal full-load current.',
    'Never touch or experiment with real 220 V / 230 V mains wiring at home.'
  ];
  var PRECAUTIONS_HI = [
    'Main fuse aur sabhi switches hamesha LIVE (red) wire me lagayein.',
    'Teeno bulbs ko parallel me jodein taaki alag-alag chal sakein.',
    'Fuse rating normal load current se thodi zyada rakhein.',
    'Ghar ki asli 220 V / 230 V wiring ko bilkul mat chhuo — sirf simulation me practice karo.'
  ];

  var state = {
    supplyV: 220,
    fuseRating: 2,
    fuseBlown: false,
    shortActive: false,

    fuseLine: 'live',     // live | neutral
    swLine: 'live',       // live | neutral
    topo: 'parallel',     // parallel | series

    bulbs: [
      { on: true, watts: 40, i: 0 },
      { on: true, watts: 60, i: 0 },
      { on: true, watts: 100, i: 0 }
    ],
    iTotal: 0,
    pTotal: 0,
    testedShort: false
  };

  var el = {
    supplySelect: document.getElementById('supplySelect'),
    fuseSelect: document.getElementById('fuseSelect'),
    btnShortCircuit: document.getElementById('btnShortCircuit'),
    btnReplaceFuse: document.getElementById('btnReplaceFuse'),
    faultAlert: document.getElementById('faultAlert'),
    fuseStatusBadge: document.getElementById('fuseStatusBadge'),
    wiringStatusBadge: document.getElementById('wiringStatusBadge'),
    boardCanvas: document.getElementById('boardCanvas'),

    pSelects: [document.getElementById('p1Select'), document.getElementById('p2Select'), document.getElementById('p3Select')],
    swBtns: [document.getElementById('sw1'), document.getElementById('sw2'), document.getElementById('sw3')],
    iVals: [document.getElementById('i1Val'), document.getElementById('i2Val'), document.getElementById('i3Val')],

    statItot: document.getElementById('statItot'),
    statPtot: document.getElementById('statPtot'),
    statMargin: document.getElementById('statMargin'),

    fuseLive: document.getElementById('fuseLive'),
    fuseNeutral: document.getElementById('fuseNeutral'),
    swLive: document.getElementById('swLive'),
    swNeutral: document.getElementById('swNeutral'),
    topoParallel: document.getElementById('topoParallel'),
    topoSeries: document.getElementById('topoSeries'),

    btnLogReading: document.getElementById('btnLogReading'),
    btnOpenViva: document.getElementById('btnOpenViva'),
    btnOpenRecord: document.getElementById('btnOpenRecord'),
    readingCountBadge: document.getElementById('readingCountBadge'),
    guideList: document.getElementById('guideList'),
    guideProgressBadge: document.getElementById('guideProgressBadge'),
    precautionsList: document.getElementById('precautionsList'),
    circuitMiniWrap: document.getElementById('circuitMiniWrap')
  };

  /* --------------------------------------------------------------------------
     Shared Components
     -------------------------------------------------------------------------- */
  var vivaDrawer = window.VivaDrawer.create({
    title: 'PHY-AA3 Viva Voce — Household Circuit',
    questions: VIVA_QUESTIONS,
    onViewed: function (c) {
      if (c >= 3 && obsTable.getRows().length >= 2) window.LabShell.markMastered('phy-aa03');
    }
  });

  var obsTable = window.ObsTable.create('#obsTableMount', {
    caption: 'Household Load & Current Log',
    exportFilename: 'phy-aa03-household-circuit.csv',
    emptyMessage: 'Toggle switches S₁–S₃ and tap "+ Log Load State".',
    columns: [
      { key: 'stateLabel', label: 'Switches', mono: false },
      { key: 'i1', label: 'I₁', unit: 'A', format: function (v) { return Number(v).toFixed(2); } },
      { key: 'i2', label: 'I₂', unit: 'A', format: function (v) { return Number(v).toFixed(2); } },
      { key: 'i3', label: 'I₃', unit: 'A', format: function (v) { return Number(v).toFixed(2); } },
      { key: 'iTot', label: 'I_tot', unit: 'A', format: function (v) { return Number(v).toFixed(2); } },
      { key: 'fuse', label: 'Fuse', mono: false }
    ],
    onChange: function (rows) {
      el.readingCountBadge.textContent = rows.length + (rows.length === 1 ? ' reading' : ' readings');
      updateGuide();
      if (rows.length >= 2) window.LabShell.markPracticed('phy-aa03');
      if (rows.length >= 4) window.LabShell.markMastered('phy-aa03');
    }
  });

  var plotEngine = window.PlotEngine.create('#plotMount', {
    title: 'Branch & Total Current (A)',
    xLabel: '1:I₁  2:I₂  3:I₃  4:I_tot  5:Fuse',
    yLabel: 'Current',
    yUnit: 'A',
    height: 260,
    showGrid: true,
    showLegend: false,
    series: []
  });

  window.LabShell.init({
    practicalId: 'phy-aa03',
    code: 'PHY-AA3',
    title: 'Household Circuit (3 Bulbs, Switches & Fuse)',
    subject: 'physics',
    onViva: function () { vivaDrawer.open(); },
    onRecord: openRecordModal,
    onStateChange: function () {
      applyLanguage();
      drawBoard();
      updateGuide();
    }
  });

  /* --------------------------------------------------------------------------
     Kirchhoff Parallel / Series Circuit Solver
     -------------------------------------------------------------------------- */
  function solveCircuit() {
    if (state.fuseBlown) {
      state.bulbs.forEach(function (b) { b.i = 0; });
      state.iTotal = 0;
      state.pTotal = 0;
      return;
    }

    if (state.topo === 'parallel') {
      var sumI = 0, sumP = 0;
      state.bulbs.forEach(function (b) {
        b.i = b.on ? (b.watts / state.supplyV) : 0;
        sumI += b.i;
        sumP += b.on ? b.watts : 0;
      });
      state.iTotal = sumI;
      state.pTotal = sumP;
    } else {
      // Series topology: all 3 switches must be ON; voltage divides by resistance R = V²/P
      var allOn = state.bulbs.every(function (b) { return b.on; });
      if (!allOn) {
        state.bulbs.forEach(function (b) { b.i = 0; });
        state.iTotal = 0;
        state.pTotal = 0;
      } else {
        var rSum = state.bulbs.reduce(function (acc, b) {
          return acc + (state.supplyV * state.supplyV) / b.watts;
        }, 0);
        var iSeries = state.supplyV / rSum;
        state.bulbs.forEach(function (b) { b.i = iSeries; });
        state.iTotal = iSeries;
        state.pTotal = state.supplyV * iSeries;
      }
    }

    // Overload check trips fuse automatically
    if (state.iTotal > state.fuseRating) {
      state.fuseBlown = true;
      state.bulbs.forEach(function (b) { b.i = 0; });
      state.iTotal = 0;
      state.pTotal = 0;
      window.LabShell.playSound('error');
      window.LabShell.toast('Overload! Fuse (' + state.fuseRating + ' A) blew!', 'error');
    }
  }

  function getSafetyWarnings() {
    var msgs = [];
    if (state.fuseBlown) {
      msgs.push(state.shortActive
        ? '⚡ SHORT CIRCUIT! Glass fuse blew safely to disconnect the circuit. Click "Replace Fuse" to reset.'
        : '⚠ OVERLOAD! Total current exceeded the ' + state.fuseRating + ' A fuse rating and blew the fuse.');
    }
    if (state.fuseLine === 'neutral') msgs.push('⚠ UNSAFE WIRING: Fuse is on the Neutral wire! Live stays energized even after fuse blows.');
    if (state.swLine === 'neutral') msgs.push('⚠ UNSAFE WIRING: Switches are on the Neutral wire! Bulb holder remains LIVE when switched OFF.');
    if (state.topo === 'series') msgs.push('⚠ WRONG TOPOLOGY: Bulbs are in SERIES (dimmer glow, turning one off kills all). Switch to PARALLEL.');
    return msgs;
  }

  function updateUI() {
    var warnings = getSafetyWarnings();
    if (warnings.length) {
      el.faultAlert.classList.remove('hidden');
      el.faultAlert.textContent = warnings[0];
    } else {
      el.faultAlert.classList.add('hidden');
    }

    el.fuseStatusBadge.textContent = state.fuseBlown
      ? 'Fuse: BLOWN!'
      : 'Fuse: INTACT (' + state.fuseRating + ' A)';

    var validWiring = state.fuseLine === 'live' && state.swLine === 'live' && state.topo === 'parallel';
    el.wiringStatusBadge.textContent = validWiring ? '✓ Valid Parallel' : '⚠ Check Wiring';

    state.bulbs.forEach(function (b, idx) {
      el.swBtns[idx].textContent = 'S' + (idx + 1) + ': ' + (b.on ? 'ON' : 'OFF');
      el.swBtns[idx].classList.toggle('is-on', b.on);
      el.swBtns[idx].setAttribute('aria-pressed', String(b.on));
      el.iVals[idx].textContent = b.i.toFixed(2) + ' A';
    });

    el.statItot.textContent = state.iTotal.toFixed(2) + ' A';
    el.statPtot.textContent = Math.round(state.pTotal) + ' W';
    var pct = Math.round((state.iTotal / state.fuseRating) * 100);
    el.statMargin.textContent = state.fuseBlown ? 'BLOWN' : pct + '% load';

    el.fuseLive.classList.toggle('is-active', state.fuseLine === 'live');
    el.fuseNeutral.classList.toggle('is-active', state.fuseLine === 'neutral');
    el.swLive.classList.toggle('is-active', state.swLine === 'live');
    el.swNeutral.classList.toggle('is-active', state.swLine === 'neutral');
    el.topoParallel.classList.toggle('is-active', state.topo === 'parallel');
    el.topoSeries.classList.toggle('is-active', state.topo === 'series');

    updatePlot();
    el.circuitMiniWrap.innerHTML = renderSVG();
  }

  function updatePlot() {
    var data = [
      { x: 1, y: Number(state.bulbs[0].i.toFixed(2)) },
      { x: 2, y: Number(state.bulbs[1].i.toFixed(2)) },
      { x: 3, y: Number(state.bulbs[2].i.toFixed(2)) },
      { x: 4, y: Number(state.iTotal.toFixed(2)) },
      { x: 5, y: state.fuseRating }
    ];
    plotEngine.setConfig({
      yRange: [0, Math.max(state.fuseRating * 1.15, state.iTotal * 1.2, 1.5)]
    });
    plotEngine.setData([{
      name: 'Current (A)',
      type: 'bar',
      color: state.fuseBlown ? '#dc2626' : '#1d4ed8',
      data: data
    }], [{
      axis: 'y',
      value: state.fuseRating,
      color: '#dc2626',
      dashed: true,
      label: 'Fuse ' + state.fuseRating + ' A'
    }]);
  }

  /* --------------------------------------------------------------------------
     High-DPI Wooden Distribution Board Canvas (960 × 500)
     -------------------------------------------------------------------------- */
  function isDark() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function drawBoard() {
    var canvas = el.boardCanvas;
    var W = 960, H = 500;
    var dpr = Math.min(2.5, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var dark = isDark();

    // Wooden board frame
    ctx.fillStyle = dark ? '#241c16' : '#8b5e34';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = dark ? '#131a26' : '#f8f5ee';
    ctx.strokeStyle = dark ? '#475569' : '#5c3c1e';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(22, 22, W - 44, H - 44, 12); ctx.fill(); ctx.stroke();

    // Supply Box (Left)
    ctx.fillStyle = dark ? '#1e293b' : '#334155';
    ctx.beginPath(); ctx.roundRect(46, 175, 110, 140, 10); ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(state.supplyV + ' V', 101, 232);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('AC MAINS', 101, 256);
    ctx.fillText('50 Hz', 101, 274);

    var liveY = 120, neutralY = 400;
    var liveColor = '#dc2626';
    var neutralColor = '#2563eb';

    // Main Live bus (Red)
    ctx.strokeStyle = state.fuseBlown ? '#94a3b8' : liveColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(156, 200);
    ctx.lineTo(190, 200);
    ctx.lineTo(190, liveY);
    ctx.lineTo(870, liveY);
    ctx.stroke();

    // Main Neutral bus (Blue)
    ctx.strokeStyle = neutralColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(156, 290);
    ctx.lineTo(190, 290);
    ctx.lineTo(190, neutralY);
    ctx.lineTo(870, neutralY);
    ctx.stroke();

    // Bus Labels
    ctx.fillStyle = liveColor;
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('LIVE (L) — Red', 200, liveY - 12);
    ctx.fillStyle = neutralColor;
    ctx.fillText('NEUTRAL (N) — Blue', 200, neutralY + 22);

    // Main Glass Fuse drawn on selected line (Live or Neutral)
    var fuseX = 275, fuseY = state.fuseLine === 'live' ? liveY : neutralY;
    ctx.fillStyle = state.fuseBlown ? '#fee2e2' : '#f1f5f9';
    ctx.strokeStyle = state.fuseBlown ? '#dc2626' : '#64748b';
    ctx.lineWidth = 2.5;
    ctx.fillRect(fuseX - 42, fuseY - 18, 84, 36);
    ctx.strokeRect(fuseX - 42, fuseY - 18, 84, 36);
    ctx.strokeStyle = state.fuseBlown ? '#dc2626' : '#1e293b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (!state.fuseBlown) {
      ctx.moveTo(fuseX - 30, fuseY); ctx.lineTo(fuseX + 30, fuseY);
    } else {
      ctx.moveTo(fuseX - 30, fuseY); ctx.lineTo(fuseX - 8, fuseY - 7);
      ctx.moveTo(fuseX + 8, fuseY + 7); ctx.lineTo(fuseX + 30, fuseY);
    }
    ctx.stroke();
    ctx.fillStyle = state.fuseBlown ? '#dc2626' : (dark ? '#f8fafc' : '#1e293b');
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.fuseBlown ? 'FUSE BLOWN' : 'FUSE ' + state.fuseRating + 'A', fuseX, fuseY - 26);

    // 3 Branches: Switches & Bulbs
    var xs = [445, 625, 805];
    xs.forEach(function (bx, idx) {
      var b = state.bulbs[idx];
      var lit = !state.fuseBlown && b.on && (state.topo === 'parallel' || state.bulbs.every(function (x) { return x.on; }));

      // Vertical branch wires
      ctx.strokeStyle = dark ? '#94a3b8' : '#475569';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(bx, liveY); ctx.lineTo(bx, neutralY);
      ctx.stroke();

      // Switch box (on Live side if correct, Neutral side if unsafe)
      var swY = state.swLine === 'live' ? 185 : 335;
      ctx.fillStyle = dark ? '#1e293b' : '#ffffff';
      ctx.strokeStyle = b.on ? '#15803d' : '#64748b';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(bx - 30, swY - 18, 60, 36, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = b.on ? '#15803d' : '#64748b';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('S' + (idx + 1) + (b.on ? ' ON' : ' OFF'), bx, swY + 4);

      // Glowing Bulb
      var bulbY = 262;
      if (lit) {
        var rGlow = state.topo === 'series' ? 38 : Math.min(72, 42 + b.watts * 0.14);
        var grad = ctx.createRadialGradient(bx, bulbY, 8, bx, bulbY, rGlow);
        grad.addColorStop(0, state.topo === 'series' ? 'rgba(251, 191, 36, 0.55)' : 'rgba(253, 224, 71, 0.92)');
        grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(bx, bulbY, rGlow, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = lit ? (state.topo === 'series' ? '#fde68a' : '#fef08a') : (dark ? '#334155' : '#e2e8f0');
      ctx.strokeStyle = dark ? '#94a3b8' : '#475569';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(bx, bulbY, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(b.watts + 'W', bx, bulbY - 2);
      ctx.font = 'bold 10px monospace';
      ctx.fillText('B' + (idx + 1), bx, bulbY + 13);
    });
  }

  function updateGuide() {
    var isHi = window.LabShell.getState().lang === 'hi';
    var rows = obsTable.getRows();
    var valid = state.fuseLine === 'live' && state.swLine === 'live' && state.topo === 'parallel';
    var steps = [
      { done: valid, text: isHi ? 'Fuse & switches LIVE wire me aur bulbs PARALLEL me set karein.' : 'Keep fuse & switches on LIVE wire, and bulbs in PARALLEL.' },
      { done: state.bulbs.some(function (b) { return !b.on; }), text: isHi ? 'Ek switch OFF karke independent control verify karein.' : 'Toggle any switch OFF to verify independent branch control.' },
      { done: state.testedShort, text: isHi ? 'Short Circuit trigger karke fuse blow aur Replace Fuse test karein.' : 'Test Short Circuit to watch the fuse blow, then replace it.' },
      { done: rows.length >= 2, text: isHi ? 'Kam se kam 2 load states log karein (' + rows.length + '/2).' : 'Log at least 2 load states to verify I_total = I₁ + I₂ + I₃ (' + rows.length + '/2).' },
      { done: rows.length >= 3, text: isHi ? 'Practical Record (A4) ya Viva check karein.' : 'Open Viva Q&As or Print Record to finish.' }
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

  function renderSVG() {
    return '<svg viewBox="0 0 400 135" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Household parallel circuit">' +
      '<line x1="20" y1="25" x2="380" y2="25" stroke="#dc2626" stroke-width="2.5"/>' +
      '<line x1="20" y1="115" x2="380" y2="115" stroke="#2563eb" stroke-width="2.5"/>' +
      '<rect x="65" y="16" width="44" height="18" fill="#fef3c7" stroke="#b45309" stroke-width="1.8"/>' +
      '<text x="87" y="28" text-anchor="middle" font-size="9" font-weight="bold" fill="#78350f">FUSE</text>' +
      '<line x1="170" y1="25" x2="170" y2="115" stroke="#475569" stroke-width="2"/>' +
      '<circle cx="170" cy="70" r="14" fill="#fef08a" stroke="#475569" stroke-width="1.8"/>' +
      '<text x="170" y="74" text-anchor="middle" font-size="10" font-weight="bold">B1</text>' +
      '<line x1="245" y1="25" x2="245" y2="115" stroke="#475569" stroke-width="2"/>' +
      '<circle cx="245" cy="70" r="14" fill="#fef08a" stroke="#475569" stroke-width="1.8"/>' +
      '<text x="245" y="74" text-anchor="middle" font-size="10" font-weight="bold">B2</text>' +
      '<line x1="320" y1="25" x2="320" y2="115" stroke="#475569" stroke-width="2"/>' +
      '<circle cx="320" cy="70" r="14" fill="#fef08a" stroke="#475569" stroke-width="1.8"/>' +
      '<text x="320" y="74" text-anchor="middle" font-size="10" font-weight="bold">B3</text>' +
      '<text x="22" y="16" font-size="10" font-weight="bold" fill="#dc2626">LIVE</text>' +
      '<text x="22" y="130" font-size="10" font-weight="bold" fill="#2563eb">NEUTRAL</text>' +
      '</svg>';
  }

  function openRecordModal() {
    window.RecordExporter.open({
      practicalId: 'PHY-AA3',
      title: 'Assemble a Household Circuit (3 Bulbs, 3 Switches, Fuse, Power Source)',
      aim: 'To assemble a household parallel circuit comprising three bulbs, three switches, a fuse, and a power source, and verify independent control and fuse protection.',
      apparatus: [
        'Three bulbs (40 W, 60 W, 100 W) with holders',
        'Three SPST switches (S₁, S₂, S₃)',
        'Main glass cartridge fuse (1–10 A), Live (Red) & Neutral (Blue) wires',
        '220 V / 50 Hz educational AC model supply'
      ],
      formula: 'I_i = P_i / V  |  I_total = I₁ + I₂ + I₃  |  P_total = P₁ + P₂ + P₃',
      circuitSvg: renderSVG(),
      observationTableHtml: obsTable.toHTMLTable(),
      graphDataUrl: plotEngine.toDataURL('image/png'),
      graphCaption: 'Branch and total currents compared against the main fuse rating.',
      resultHtml: '<p>Verified independent control of 3 parallel bulbs with Live-side switches and fuse protection. Total current equals the sum of active branch currents.</p>',
      precautions: PRECAUTIONS_EN
    });
  }

  /* --------------------------------------------------------------------------
     Event Listeners
     -------------------------------------------------------------------------- */
  el.supplySelect.addEventListener('change', function () {
    state.supplyV = parseInt(el.supplySelect.value, 10);
    solveCircuit(); updateUI(); drawBoard();
  });
  el.fuseSelect.addEventListener('change', function () {
    state.fuseRating = parseInt(el.fuseSelect.value, 10);
    solveCircuit(); updateUI(); drawBoard();
  });

  el.swBtns.forEach(function (btn, idx) {
    btn.addEventListener('click', function () {
      state.bulbs[idx].on = !state.bulbs[idx].on;
      solveCircuit(); updateUI(); drawBoard(); updateGuide();
      window.LabShell.playSound('tap');
    });
  });
  el.pSelects.forEach(function (sel, idx) {
    sel.addEventListener('change', function () {
      state.bulbs[idx].watts = parseInt(sel.value, 10);
      solveCircuit(); updateUI(); drawBoard();
    });
  });

  el.btnShortCircuit.addEventListener('click', function () {
    state.shortActive = true;
    state.fuseBlown = true;
    state.testedShort = true;
    solveCircuit(); updateUI(); drawBoard(); updateGuide();
    window.LabShell.playSound('error');
    window.LabShell.toast('Short circuit! Fuse blew immediately.', 'error');
  });

  el.btnReplaceFuse.addEventListener('click', function () {
    state.shortActive = false;
    state.fuseBlown = false;
    solveCircuit(); updateUI(); drawBoard(); updateGuide();
    window.LabShell.playSound('plug');
    window.LabShell.toast('New fuse installed — circuit restored.', 'success');
  });

  el.fuseLive.addEventListener('click', function () { state.fuseLine = 'live'; solveCircuit(); updateUI(); drawBoard(); updateGuide(); });
  el.fuseNeutral.addEventListener('click', function () { state.fuseLine = 'neutral'; solveCircuit(); updateUI(); drawBoard(); updateGuide(); });
  el.swLive.addEventListener('click', function () { state.swLine = 'live'; solveCircuit(); updateUI(); drawBoard(); updateGuide(); });
  el.swNeutral.addEventListener('click', function () { state.swLine = 'neutral'; solveCircuit(); updateUI(); drawBoard(); updateGuide(); });
  el.topoParallel.addEventListener('click', function () { state.topo = 'parallel'; solveCircuit(); updateUI(); drawBoard(); updateGuide(); });
  el.topoSeries.addEventListener('click', function () { state.topo = 'series'; solveCircuit(); updateUI(); drawBoard(); updateGuide(); });

  el.btnLogReading.addEventListener('click', function () {
    var stLabel = state.bulbs.map(function (b, i) { return 'S' + (i + 1) + (b.on ? '✓' : '×'); }).join(' ');
    obsTable.addRow({
      stateLabel: stLabel,
      i1: state.bulbs[0].i,
      i2: state.bulbs[1].i,
      i3: state.bulbs[2].i,
      iTot: state.iTotal,
      fuse: state.fuseBlown ? 'BLOWN' : 'OK (' + state.fuseRating + 'A)'
    });
    window.LabShell.playSound('log');
    window.LabShell.toast('Logged I_tot = ' + state.iTotal.toFixed(2) + ' A', 'success');
  });

  el.btnOpenViva.addEventListener('click', function () { vivaDrawer.open(); });
  el.btnOpenRecord.addEventListener('click', openRecordModal);

  /* Boot */
  solveCircuit();
  applyLanguage();
  updateUI();
  drawBoard();
  updateGuide();
})();
