/* ============================================================================
   PHY-AA2 — Digital Multimeter: Resistance, AC/DC Voltage, AC Current & Cont.
   CBSE Class 12 Virtual Practical Labs Suite | Zero-bundler classic script
   ============================================================================ */
(function () {
  'use strict';

  var TARGETS = {
    r47:       { key: 'r47',       label: '47 Ω Resistor',        kind: 'res',  val: 47,    live: false, bands: ['#eab308', '#7c3aed', '#111827', '#c9a23f'] },
    r220:      { key: 'r220',      label: '220 Ω Resistor',       kind: 'res',  val: 220,   live: false, bands: ['#dc2626', '#dc2626', '#92400e', '#c9a23f'] },
    r1k:       { key: 'r1k',       label: '1 kΩ Resistor',        kind: 'res',  val: 1000,  live: false, bands: ['#92400e', '#111827', '#dc2626', '#c9a23f'] },
    r4k7:      { key: 'r4k7',      label: '4.7 kΩ Resistor',      kind: 'res',  val: 4700,  live: false, bands: ['#eab308', '#7c3aed', '#dc2626', '#c9a23f'] },
    rUnk:      { key: 'rUnk',      label: 'Unknown 4-Band R',     kind: 'res',  val: 680,   live: false, bands: ['#2563eb', '#64748b', '#92400e', '#c9a23f'] },
    dc1v5:     { key: 'dc1v5',     label: '1.5 V DC Cell',        kind: 'dcv',  val: 1.5,   live: true },
    dc9v:      { key: 'dc9v',      label: '9.0 V DC Battery',     kind: 'dcv',  val: 9.0,   live: true },
    ac6v:      { key: 'ac6v',      label: '6 V AC / 50 Hz + Bulb',kind: 'ac',   val: 6.0,   rLoad: 12, live: true },
    wireOk:    { key: 'wireOk',    label: 'Intact Copper Wire',   kind: 'cont', val: 0.2,   live: false },
    wireBreak: { key: 'wireBreak', label: 'Broken Wire',          kind: 'cont', val: Infinity, live: false },
    fuseOk:    { key: 'fuseOk',    label: 'Good Glass Fuse',      kind: 'cont', val: 0.3,   live: false },
    fuseBlown: { key: 'fuseBlown', label: 'Blown Glass Fuse',     kind: 'cont', val: Infinity, live: false }
  };

  var VIVA_QUESTIONS = [
    {
      tag: 'Display',
      q: "What does 'OL' on a digital multimeter screen mean?",
      a: 'Over Limit / Open Loop — the measured value exceeds the selected range or the electrical path is open (infinite resistance).',
      qHi: "Digital multimeter screen par 'OL' ka kya matlab hota hai?",
      aHi: 'Over Limit / Open Loop — iska matlab hai rasta khula (broken/open) hai ya reading range se bahar hai.'
    },
    {
      tag: 'Safety',
      q: 'Why must power be OFF when measuring resistance or continuity?',
      a: 'External voltage interferes with the meter’s internal test current, causing false readings or damaging the multimeter.',
      qHi: 'Resistance ya continuity naapte waqt power OFF kyun rakhte hain?',
      aHi: 'Bahri voltage meter ke internal test current ko disturb karta hai, jisse galat reading aati hai ya meter kharab ho sakta hai.'
    },
    {
      tag: 'Ports',
      q: 'Which port holds the black probe during all measurements?',
      a: 'The COM (common) port always holds the black negative probe.',
      qHi: 'Sabhi measurements me black probe kaun se port me lagti hai?',
      aHi: 'Black probe hamesha COM (common) port me lagti hai.'
    },
    {
      tag: 'Connection',
      q: 'Why do we measure voltage in parallel and current in series?',
      a: 'Voltage mode has very high input impedance to avoid loading the circuit; current mode has very low shunt resistance so current flows freely.',
      qHi: 'Voltage parallel me aur current series me kyun naapte hain?',
      aHi: 'Voltage mode ka resistance bahut zyada hota hai aur current mode ka bahut kam, taaki circuit par asar na pade.'
    },
    {
      tag: 'Continuity',
      q: 'What is indicated by a continuous beep in continuity mode?',
      a: 'A low-resistance closed electrical path (typically under ~30–50 Ω), confirming the wire or fuse is intact.',
      qHi: 'Continuity mode me lagatar beep kya batati hai?',
      aHi: 'Beep ka matlab hai low-resistance closed path (wire ya fuse sahi/intact hai).'
    },
    {
      tag: 'Danger',
      q: 'What happens if you measure mains voltage while the red probe is in the 10A port?',
      a: 'It creates a short circuit through the meter’s internal low-resistance shunt, blowing the meter fuse or causing sparks.',
      qHi: 'Agar red probe 10A port me ho aur voltage source par laga dein to kya hoga?',
      aHi: 'Internal shunt ke through short circuit ho jayega aur multimeter ka fuse ud jayega.'
    }
  ];

  var PRECAUTIONS_EN = [
    'Never measure resistance (Ω) or continuity on a live powered circuit.',
    'Keep the black probe in COM and move the red probe to 10A for high AC current.',
    'Always switch off current mode before probing across a voltage source.',
    'Measure voltage in parallel and current in series by breaking the circuit.'
  ];
  var PRECAUTIONS_HI = [
    'Live powered circuit par kabhi bhi Ω ya Continuity mode mat lagayein.',
    'Black probe hamesha COM me aur high AC current ke liye red probe 10A jack me lagayein.',
    'Voltage naapte waqt meter ko current (A~) mode me mat chhodein.',
    'Voltage parallel me aur current series me naapein.'
  ];

  var state = {
    mode: 'OFF',          // OFF | DCV | ACV | ACA | OHM | CONT
    targetKey: 'r220',
    powerOn: false,       // auto-synced when selecting live vs passive target
    jack: 'VOhm',         // VOhm | 10A
    conn: 'parallel',     // parallel | series
    flipped: false,
    beepEnabled: true,

    // Probe positions in canvas coords (900x440)
    blackX: 250, blackY: 315,
    redX: 650, redY: 315,

    // Computed display
    lcdVal: '----',
    lcdUnit: '',
    status: 'OFF',        // OK | WARN | DANGER | OL | OFF
    alertMsg: '',
    beeping: false,
    triedModes: {}
  };

  var el = {
    targetSelect: document.getElementById('targetSelect'),
    btnPower: document.getElementById('btnPower'),
    powerLabel: document.getElementById('powerLabel'),
    btnBeepTest: document.getElementById('btnBeepTest'),
    beepLabel: document.getElementById('beepLabel'),
    safetyAlert: document.getElementById('safetyAlert'),
    dmmModeBadge: document.getElementById('dmmModeBadge'),
    lcdModeTag: document.getElementById('lcdModeTag'),
    lcdSubTag: document.getElementById('lcdSubTag'),
    lcdBeepIcon: document.getElementById('lcdBeepIcon'),
    lcdValue: document.getElementById('lcdValue'),
    lcdUnit: document.getElementById('lcdUnit'),
    jackVOhm: document.getElementById('jackVOhm'),
    jack10A: document.getElementById('jack10A'),
    connParallel: document.getElementById('connParallel'),
    connSeries: document.getElementById('connSeries'),
    btnLogReading: document.getElementById('btnLogReading'),
    btnFlipProbes: document.getElementById('btnFlipProbes'),
    polarityBadge: document.getElementById('polarityBadge'),
    benchCanvas: document.getElementById('benchCanvas'),
    readingCountBadge: document.getElementById('readingCountBadge'),
    guideList: document.getElementById('guideList'),
    guideProgressBadge: document.getElementById('guideProgressBadge'),
    btnOpenViva: document.getElementById('btnOpenViva'),
    btnOpenRecord: document.getElementById('btnOpenRecord'),
    precautionsList: document.getElementById('precautionsList'),
    circuitMiniWrap: document.getElementById('circuitMiniWrap')
  };

  /* --------------------------------------------------------------------------
     Shared Components
     -------------------------------------------------------------------------- */
  var vivaDrawer = window.VivaDrawer.create({
    title: 'PHY-AA2 Viva Voce — Digital Multimeter',
    questions: VIVA_QUESTIONS,
    onViewed: function (c) {
      if (c >= 3 && obsTable.getRows().length >= 3) window.LabShell.markMastered('phy-aa02');
    }
  });

  var obsTable = window.ObsTable.create('#obsTableMount', {
    caption: 'DMM Measurement Log',
    exportFilename: 'phy-aa02-multimeter-log.csv',
    emptyMessage: 'Select a mode and component, then tap "+ Log DMM Reading".',
    columns: [
      { key: 'mode', label: 'Mode', mono: false },
      { key: 'target', label: 'Component', mono: false },
      { key: 'conn', label: 'Conn.', mono: false },
      { key: 'reading', label: 'Reading' },
      { key: 'status', label: 'Status', mono: false }
    ],
    onChange: function (rows) {
      el.readingCountBadge.textContent = rows.length + (rows.length === 1 ? ' reading' : ' readings');
      updatePlot();
      updateGuide();
      if (rows.length >= 2) window.LabShell.markPracticed('phy-aa02');
      if (rows.length >= 5) window.LabShell.markMastered('phy-aa02');
    }
  });

  var plotEngine = window.PlotEngine.create('#plotMount', {
    title: 'Logged Resistance (Ω)',
    xLabel: 'Trial #',
    yLabel: 'R',
    yUnit: 'Ω',
    height: 260,
    showGrid: true,
    showLegend: false,
    series: []
  });

  window.LabShell.init({
    practicalId: 'phy-aa02',
    code: 'PHY-AA2',
    title: 'Digital Multimeter Activity',
    subject: 'physics',
    onViva: function () { vivaDrawer.open(); },
    onRecord: openRecordModal,
    onStateChange: function () {
      applyLanguage();
      drawBench();
      updateGuide();
    }
  });

  /* --------------------------------------------------------------------------
     Multimeter Solver
     -------------------------------------------------------------------------- */
  function evaluateDMM() {
    var t = TARGETS[state.targetKey];
    var isLive = t.live && state.powerOn;
    var sign = state.flipped ? '−' : '';

    state.alertMsg = '';
    state.status = 'OK';
    state.beeping = false;

    if (state.mode === 'OFF') {
      state.lcdVal = '----';
      state.lcdUnit = '';
      state.status = 'OFF';
      return;
    }

    // Wrong jack check
    if (state.mode === 'ACA' && state.jack !== '10A') {
      state.lcdVal = 'JACK!';
      state.lcdUnit = '';
      state.status = 'DANGER';
      state.alertMsg = '⚠ Move RED probe to the 10A jack before measuring AC current!';
      return;
    }
    if (state.mode !== 'ACA' && state.jack === '10A') {
      state.lcdVal = 'PORT!';
      state.lcdUnit = '';
      state.status = 'DANGER';
      state.alertMsg = '⚠ DANGEROUS! Red probe is in 10A port. Move it back to VΩmA for V / Ω / Continuity!';
      return;
    }

    // OHM or CONT on live circuit -> DANGER!
    if ((state.mode === 'OHM' || state.mode === 'CONT') && isLive) {
      state.lcdVal = 'ERR!';
      state.lcdUnit = '';
      state.status = 'DANGER';
      state.alertMsg = '⛔ SAFETY ERROR: Never measure Resistance (Ω) or Continuity on a LIVE powered circuit! Turn Power OFF first.';
      return;
    }

    // ACA in parallel across live voltage -> SHORT CIRCUIT!
    if (state.mode === 'ACA' && state.conn === 'parallel' && isLive) {
      state.lcdVal = 'FUSE!';
      state.lcdUnit = '';
      state.status = 'DANGER';
      state.alertMsg = '⛔ SHORT CIRCUIT! Never connect Ammeter (A~) in PARALLEL across a voltage source. Switch to SERIES.';
      return;
    }

    // Voltage in series -> WARN
    if ((state.mode === 'DCV' || state.mode === 'ACV') && state.conn === 'series') {
      state.status = 'WARN';
      state.alertMsg = '⚠ Voltmeter connected in SERIES: high impedance blocks circuit current. Switch to PARALLEL across component.';
    }

    // Actual measurement math
    if (state.mode === 'OHM') {
      if (t.kind === 'res') {
        if (t.val >= 1000) {
          state.lcdVal = (t.val / 1000).toFixed(2);
          state.lcdUnit = 'kΩ';
        } else {
          state.lcdVal = t.val.toFixed(1);
          state.lcdUnit = 'Ω';
        }
      } else if (t.kind === 'cont') {
        if (!isFinite(t.val)) {
          state.lcdVal = 'OL';
          state.lcdUnit = '';
          state.status = 'OL';
        } else {
          state.lcdVal = t.val.toFixed(1);
          state.lcdUnit = 'Ω';
        }
      } else {
        state.lcdVal = 'OL';
        state.lcdUnit = '';
        state.status = 'OL';
      }
      return;
    }

    if (state.mode === 'CONT') {
      if (t.kind === 'cont' && isFinite(t.val)) {
        state.lcdVal = t.val.toFixed(1);
        state.lcdUnit = 'Ω';
        state.beeping = true;
      } else if (t.kind === 'res' && t.val < 50) {
        state.lcdVal = t.val.toFixed(1);
        state.lcdUnit = 'Ω';
        state.beeping = true;
      } else if (t.kind === 'res') {
        state.lcdVal = t.val >= 1000 ? (t.val / 1000).toFixed(2) : t.val.toFixed(0);
        state.lcdUnit = t.val >= 1000 ? 'kΩ' : 'Ω';
      } else {
        state.lcdVal = 'OL';
        state.lcdUnit = '';
        state.status = 'OL';
      }
      return;
    }

    if (state.mode === 'DCV') {
      if (t.kind === 'dcv' && isLive) {
        state.lcdVal = sign + t.val.toFixed(2);
        state.lcdUnit = 'V';
      } else {
        state.lcdVal = '0.00';
        state.lcdUnit = 'V';
      }
      return;
    }

    if (state.mode === 'ACV') {
      if (t.kind === 'ac' && isLive) {
        state.lcdVal = t.val.toFixed(2);
        state.lcdUnit = 'V~';
      } else {
        state.lcdVal = '0.00';
        state.lcdUnit = 'V~';
      }
      return;
    }

    if (state.mode === 'ACA') {
      if (t.kind === 'ac' && isLive && state.conn === 'series') {
        var iac = t.val / t.rLoad; // 6 / 12 = 0.50 A~
        state.lcdVal = iac.toFixed(2);
        state.lcdUnit = 'A~';
      } else {
        state.lcdVal = '0.00';
        state.lcdUnit = 'A~';
      }
    }
  }

  function updateUI() {
    var modeNames = { OFF: 'OFF', DCV: 'V⎓ DC', ACV: 'V~ AC', ACA: 'A~ AC', OHM: 'Ω Res', CONT: '))) Cont' };
    el.dmmModeBadge.textContent = 'Mode: ' + modeNames[state.mode];
    el.lcdModeTag.textContent = modeNames[state.mode];
    el.lcdSubTag.textContent = 'COM + ' + (state.jack === '10A' ? '10A' : 'VΩmA');
    el.lcdValue.textContent = state.lcdVal;
    el.lcdUnit.textContent = state.lcdUnit;
    el.lcdBeepIcon.classList.toggle('hidden', !state.beeping);

    el.powerLabel.textContent = state.powerOn ? 'Power: ON (Live)' : 'Power: OFF (Safe)';
    el.btnPower.setAttribute('aria-pressed', String(state.powerOn));
    el.polarityBadge.textContent = state.flipped ? 'Reversed (−/+)' : 'Normal (+/−)';

    el.jackVOhm.classList.toggle('is-active', state.jack === 'VOhm');
    el.jackVOhm.setAttribute('aria-pressed', String(state.jack === 'VOhm'));
    el.jack10A.classList.toggle('is-active', state.jack === '10A');
    el.jack10A.setAttribute('aria-pressed', String(state.jack === '10A'));

    el.connParallel.classList.toggle('is-active', state.conn === 'parallel');
    el.connParallel.setAttribute('aria-pressed', String(state.conn === 'parallel'));
    el.connSeries.classList.toggle('is-active', state.conn === 'series');
    el.connSeries.setAttribute('aria-pressed', String(state.conn === 'series'));

    if (state.alertMsg) {
      el.safetyAlert.classList.remove('hidden');
      el.safetyAlert.textContent = state.alertMsg;
    } else {
      el.safetyAlert.classList.add('hidden');
    }

    document.querySelectorAll('.dial-btn').forEach(function (b) {
      var active = b.getAttribute('data-mode') === state.mode;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    if (state.beeping && state.beepEnabled) {
      window.LabShell.playSound('null');
    }
    el.circuitMiniWrap.innerHTML = renderSVG();
  }

  /* --------------------------------------------------------------------------
     High-DPI Test Bench Canvas (900 × 440)
     -------------------------------------------------------------------------- */
  function isDark() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function drawBench() {
    var canvas = el.benchCanvas;
    var W = 900, H = 440;
    var dpr = Math.min(2.5, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var dark = isDark();

    ctx.fillStyle = dark ? '#111827' : '#f4efe6';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = dark ? '#2a221c' : '#8b5e34';
    ctx.fillRect(0, 388, W, H - 388);

    // Component mounting board
    ctx.fillStyle = dark ? '#1e293b' : '#ffffff';
    ctx.strokeStyle = dark ? '#334155' : '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(140, 120, 620, 195, 14); ctx.fill(); ctx.stroke();

    var t = TARGETS[state.targetKey];
    var tx1 = 270, tx2 = 630, cy = 220;

    // Brass terminal posts
    ctx.fillStyle = '#c9a23f';
    ctx.beginPath(); ctx.arc(tx1, cy, 14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(tx2, cy, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#785a14'; ctx.lineWidth = 2;
    ctx.stroke();

    // Terminal labels
    ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(t.kind === 'dcv' ? 'TERM A (−)' : 'TERM 1', tx1, cy + 32);
    ctx.fillText(t.kind === 'dcv' ? 'TERM B (+)' : 'TERM 2', tx2, cy + 32);

    // Component leads
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(tx1 + 14, cy); ctx.lineTo(tx2 - 14, cy); ctx.stroke();

    // Draw specific component in center
    if (t.kind === 'res') {
      ctx.fillStyle = '#e7d5b8';
      ctx.strokeStyle = '#a18864';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(355, cy - 34, 190, 68, 22); ctx.fill(); ctx.stroke();
      t.bands.forEach(function (col, idx) {
        ctx.fillStyle = col;
        ctx.fillRect(382 + idx * 36, cy - 33, 18, 66);
      });
    } else if (t.kind === 'dcv') {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.roundRect(365, cy - 42, 170, 84, 10); ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(365, cy - 42, 52, 84);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(t.val.toFixed(1) + ' V DC', 475, cy + 6);
    } else if (t.kind === 'ac') {
      // Bulb glowing when power ON
      if (state.powerOn) {
        var glow = ctx.createRadialGradient(450, cy - 6, 8, 450, cy - 6, 56);
        glow.addColorStop(0, 'rgba(253, 224, 71, 0.9)');
        glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(450, cy - 6, 56, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = state.powerOn ? '#fef08a' : '#e2e8f0';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(450, cy - 6, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('6V AC', 450, cy - 2);
    } else if (t.kind === 'cont') {
      if (t.key === 'wireOk') {
        ctx.strokeStyle = '#b45309'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(tx1 + 14, cy); ctx.lineTo(tx2 - 14, cy); ctx.stroke();
      } else if (t.key === 'wireBreak') {
        ctx.strokeStyle = '#b45309'; ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(tx1 + 14, cy); ctx.lineTo(420, cy - 12);
        ctx.moveTo(480, cy + 12); ctx.lineTo(tx2 - 14, cy);
        ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText('OPEN BREAK', 450, cy - 38);
      } else {
        // Glass cartridge fuse
        ctx.fillStyle = 'rgba(203, 213, 225, 0.5)';
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
        ctx.fillRect(355, cy - 26, 190, 52); ctx.strokeRect(355, cy - 26, 190, 52);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(355, cy - 26, 32, 52);
        ctx.fillRect(513, cy - 26, 32, 52);
        if (isFinite(t.val)) {
          ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(387, cy); ctx.lineTo(513, cy); ctx.stroke();
        } else {
          ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(387, cy); ctx.lineTo(430, cy - 10);
          ctx.moveTo(470, cy + 8); ctx.lineTo(513, cy); ctx.stroke();
          ctx.fillStyle = '#dc2626';
          ctx.font = 'bold 12px sans-serif';
          ctx.fillText('BLOWN', 450, cy - 38);
        }
      }
    }

    // Component title & power status
    ctx.fillStyle = dark ? '#f8fafc' : '#1e293b';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(t.label, 450, 152);
    ctx.fillStyle = (t.live && state.powerOn) ? '#dc2626' : '#15803d';
    ctx.font = 'bold 12px monospace';
    ctx.fillText((t.live && state.powerOn) ? '● LIVE POWERED CIRCUIT' : '○ POWER OFF / SAFE', 450, 294);

    // Draw interactive Black & Red probes
    function drawProbe(px, py, color, label) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, py + 72);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(label, px, py + 3);
    }
    var blackTargetX = state.flipped ? tx2 : tx1;
    var redTargetX = state.flipped ? tx1 : tx2;
    drawProbe(blackTargetX, cy - 6, '#111827', '−');
    drawProbe(redTargetX, cy - 6, '#dc2626', '+');
  }

  function updatePlot() {
    var rows = obsTable.getRows();
    var resPts = [];
    rows.forEach(function (r, idx) {
      if (r.rawOhm && isFinite(r.rawOhm)) {
        resPts.push({ x: idx + 1, y: r.rawOhm });
      }
    });
    plotEngine.setData(resPts.length ? [{
      name: 'R (Ω)',
      type: 'bar',
      color: '#1d4ed8',
      data: resPts
    }] : []);
  }

  function updateGuide() {
    var isHi = window.LabShell.getState().lang === 'hi';
    var rows = obsTable.getRows();
    var steps = [
      { done: !!state.triedModes.OHM, text: isHi ? 'Ω mode me unpowered resistor naapein.' : 'Measure an unpowered resistor in Ω mode.' },
      { done: !!state.triedModes.DCV, text: isHi ? 'V⎓ DC mode me 1.5 V ya 9 V battery parallel me naapein.' : 'Measure DC battery voltage (V⎓) in parallel.' },
      { done: !!state.triedModes.ACA, text: isHi ? '10A jack lagakar A~ series me AC current check karein.' : 'Measure AC current (A~) in series using 10A jack.' },
      { done: !!state.triedModes.CONT, text: isHi ? 'Continuity mode se intact wire (beep) vs blown fuse (OL) check karein.' : 'Test wire/fuse continuity (beep vs OL).' },
      { done: rows.length >= 4, text: isHi ? 'Kam se kam 4 readings log karein (' + rows.length + '/4).' : 'Log at least 4 DMM readings (' + rows.length + '/4).' }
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
    var dark = isDark();
    var ink = dark ? '#e2e8f0' : '#1e293b';
    return '<svg viewBox="0 0 380 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Multimeter probe diagram">' +
      '<rect x="14" y="14" width="90" height="92" rx="10" fill="#f59e0b" stroke="#78350f" stroke-width="2.5"/>' +
      '<rect x="24" y="24" width="70" height="28" rx="4" fill="#c8d5b9" stroke="#334155"/>' +
      '<text x="59" y="42" text-anchor="middle" font-size="11" font-weight="bold" fill="#111" font-family="monospace">' + state.lcdVal + '</text>' +
      '<circle cx="42" cy="84" r="7" fill="#111"/>' +
      '<circle cx="76" cy="84" r="7" fill="#dc2626"/>' +
      '<polyline points="42,91 42,108 190,108 190,62 225,62" fill="none" stroke="#111" stroke-width="2.2"/>' +
      '<polyline points="76,91 76,98 335,98 335,62 300,62" fill="none" stroke="#dc2626" stroke-width="2.2"/>' +
      '<rect x="225" y="46" width="75" height="32" rx="6" fill="none" stroke="' + ink + '" stroke-width="2.2"/>' +
      '<text x="262" y="66" text-anchor="middle" font-size="11" fill="' + ink + '" font-family="sans-serif">DUT</text>' +
      '</svg>';
  }

  function openRecordModal() {
    window.RecordExporter.open({
      practicalId: 'PHY-AA2',
      title: 'Measure Resistance, AC/DC Voltage, AC Current & Continuity Using a Multimeter',
      aim: 'To measure resistance, AC/DC voltage, AC current, and check continuity of a given circuit component using a digital multimeter.',
      apparatus: [
        'Digital Multimeter (DMM) with COM, VΩmA, and 10A ports',
        'Set of carbon resistors (47 Ω, 220 Ω, 1 kΩ, 4.7 kΩ, unknown)',
        '1.5 V DC cell, 9 V DC battery, 6 V AC source with bulb',
        'Connecting wires and glass cartridge fuses (good & blown)'
      ],
      formula: 'V = I·R  |  Continuity beep: R ≈ 0 Ω  |  Open circuit: OL (∞)',
      circuitSvg: renderSVG(),
      observationTableHtml: obsTable.toHTMLTable(),
      graphDataUrl: plotEngine.toDataURL('image/png'),
      graphCaption: 'Summary of logged resistance measurements.',
      resultHtml: '<p>Successfully performed resistance, AC/DC voltage, AC current, and continuity checks using the digital multimeter following proper port and topology safety rules.</p>',
      precautions: PRECAUTIONS_EN
    });
  }

  /* --------------------------------------------------------------------------
     Event Listeners
     -------------------------------------------------------------------------- */
  document.querySelectorAll('.dial-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.mode = btn.getAttribute('data-mode');
      state.triedModes[state.mode] = true;
      evaluateDMM();
      updateUI();
      drawBench();
      updateGuide();
      window.LabShell.playSound('tap');
    });
  });

  function selectTarget(key) {
    state.targetKey = key;
    el.targetSelect.value = key;
    state.powerOn = Boolean(TARGETS[key].live);
    evaluateDMM();
    updateUI();
    drawBench();
    window.LabShell.playSound('click');
  }

  el.targetSelect.addEventListener('change', function () { selectTarget(el.targetSelect.value); });
  document.querySelectorAll('[data-quick]').forEach(function (b) {
    b.addEventListener('click', function () { selectTarget(b.getAttribute('data-quick')); });
  });

  el.btnPower.addEventListener('click', function () {
    state.powerOn = !state.powerOn;
    evaluateDMM(); updateUI(); drawBench();
    window.LabShell.playSound(state.powerOn ? 'plug' : 'unplug');
  });

  el.btnBeepTest.addEventListener('click', function () {
    state.beepEnabled = !state.beepEnabled;
    el.btnBeepTest.setAttribute('aria-pressed', String(state.beepEnabled));
    el.beepLabel.textContent = state.beepEnabled ? 'Beep: Ready' : 'Beep: Muted';
  });

  el.jackVOhm.addEventListener('click', function () { state.jack = 'VOhm'; evaluateDMM(); updateUI(); window.LabShell.playSound('plug'); });
  el.jack10A.addEventListener('click', function () { state.jack = '10A'; evaluateDMM(); updateUI(); window.LabShell.playSound('plug'); });

  el.connParallel.addEventListener('click', function () { state.conn = 'parallel'; evaluateDMM(); updateUI(); window.LabShell.playSound('click'); });
  el.connSeries.addEventListener('click', function () { state.conn = 'series'; evaluateDMM(); updateUI(); window.LabShell.playSound('click'); });

  el.btnFlipProbes.addEventListener('click', function () {
    state.flipped = !state.flipped;
    evaluateDMM(); updateUI(); drawBench();
    window.LabShell.playSound('click');
  });

  el.btnLogReading.addEventListener('click', function () {
    if (state.mode === 'OFF') {
      window.LabShell.toast('Turn the DMM dial ON first!', 'error');
      return;
    }
    var t = TARGETS[state.targetKey];
    obsTable.addRow({
      mode: state.mode,
      target: t.label,
      conn: state.conn === 'parallel' ? 'Parallel' : 'Series',
      reading: state.lcdVal + (state.lcdUnit ? ' ' + state.lcdUnit : ''),
      status: state.status,
      rawOhm: (state.mode === 'OHM' && t.kind === 'res' && state.status === 'OK') ? t.val : null
    });
    window.LabShell.playSound('log');
    window.LabShell.toast('Logged ' + state.mode + ': ' + state.lcdVal + ' ' + state.lcdUnit, 'success');
  });

  el.btnOpenViva.addEventListener('click', function () { vivaDrawer.open(); });
  el.btnOpenRecord.addEventListener('click', openRecordModal);

  /* Boot */
  selectTarget('r220');
  state.mode = 'OHM';
  state.triedModes.OHM = true;
  evaluateDMM();
  applyLanguage();
  updateUI();
  drawBench();
  updateGuide();
})();
