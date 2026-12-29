/* ============================================================================
   PHY-AA4 — Assemble Components of a Given Electrical Circuit
   Real Union-Find + Modified Nodal Analysis (MNA) DC Circuit Solver
   Integrates: LabShell, ObsTable, PlotEngine, VivaDrawer, RecordExporter
   ============================================================================ */
(function () {
  'use strict';

  var PRACTICAL_ID = 'phy-aa04';
  var WIRE_COLORS = ['#dc2626', '#2563eb', '#16a34a', '#d97706', '#7c3aed', '#0891b2', '#be185d'];

  // --------------------------------------------------------------------------
  // 1. Blueprints, Terminals, Viva Q&As & Precautions
  // --------------------------------------------------------------------------
  var BLUEPRINTS = {
    ohms: {
      id: 'ohms',
      name: "Ohm's Law Verification",
      short: "Ohm's Law",
      R1: 5.0,
      R2: 0,
      autoWires: [
        ['B+', 'K1'], ['K2', 'RH_A'], ['RH_S', 'A+'],
        ['A-', 'R1_L'], ['R1_R', 'B-'],
        ['V+', 'R1_L'], ['V-', 'R1_R']
      ]
    },
    series: {
      id: 'series',
      name: 'Series Resistors Voltage Divider (4 Ω + 6 Ω)',
      short: 'Series 4+6Ω',
      R1: 4.0,
      R2: 6.0,
      autoWires: [
        ['B+', 'K1'], ['K2', 'RH_A'], ['RH_S', 'A+'],
        ['A-', 'R1_L'], ['R1_R', 'R2_L'], ['R2_R', 'B-'],
        ['V+', 'R1_L'], ['V-', 'R1_R']
      ]
    },
    parallel: {
      id: 'parallel',
      name: 'Parallel Branch Ammeter Check (6 Ω ∥ 6 Ω)',
      short: 'Parallel 6∥6Ω',
      R1: 6.0,
      R2: 6.0,
      autoWires: [
        ['B+', 'K1'], ['K2', 'RH_A'], ['RH_S', 'A+'],
        ['A-', 'R1_L'], ['R1_L', 'R2_L'], ['R1_R', 'R2_R'], ['R1_R', 'B-'],
        ['V+', 'R1_L'], ['V-', 'R1_R']
      ]
    }
  };

  var TERMINALS = [
    // Battery Eliminator (bottom-left)
    { id: 'B+', label: 'B+', comp: 'BAT', x: 165, y: 382, color: '#dc2626' },
    { id: 'B-', label: 'B−', comp: 'BAT', x: 255, y: 382, color: '#1e293b' },
    // Plug Key K (bottom-center)
    { id: 'K1', label: 'K₁', comp: 'KEY', x: 405, y: 382, color: '#ca8a04' },
    { id: 'K2', label: 'K₂', comp: 'KEY', x: 495, y: 382, color: '#ca8a04' },
    // Rheostat (3 real terminals: bottom fixed A & B, top variable slider S)
    { id: 'RH_A', label: 'Rh-A', comp: 'RH', x: 645, y: 404, color: '#b45309' },
    { id: 'RH_B', label: 'Rh-B', comp: 'RH', x: 835, y: 404, color: '#b45309' },
    { id: 'RH_S', label: 'Rh-S', comp: 'RH', x: 740, y: 332, color: '#eab308' },
    // Ammeter (top-left)
    { id: 'A+', label: 'A+', comp: 'AMM', x: 155, y: 186, color: '#dc2626' },
    { id: 'A-', label: 'A−', comp: 'AMM', x: 265, y: 186, color: '#1e293b' },
    // Resistor R1 (top-center)
    { id: 'R1_L', label: 'R₁L', comp: 'R1', x: 400, y: 186, color: '#64748b' },
    { id: 'R1_R', label: 'R₁R', comp: 'R1', x: 520, y: 186, color: '#64748b' },
    // Resistor R2 (used in Series/Parallel blueprints)
    { id: 'R2_L', label: 'R₂L', comp: 'R2', x: 400, y: 262, color: '#64748b' },
    { id: 'R2_R', label: 'R₂R', comp: 'R2', x: 520, y: 262, color: '#64748b' },
    // Voltmeter (top-right)
    { id: 'V+', label: 'V+', comp: 'VOLT', x: 685, y: 186, color: '#dc2626' },
    { id: 'V-', label: 'V−', comp: 'VOLT', x: 795, y: 186, color: '#1e293b' }
  ];

  var TERM_MAP = {};
  TERMINALS.forEach(function (t) { TERM_MAP[t.id] = t; });

  var VIVA_QUESTIONS = [
    {
      tag: 'Rheostat',
      q: 'How do you wire a rheostat as a variable resistor?',
      qHi: 'Rheostat ko variable resistor ki tarah kaise connect karte hain?',
      a: 'Connect one lower fixed terminal (A or B) and the upper sliding terminal (S). Using both lower terminals turns it into a fixed maximum resistor.',
      aHi: 'Ek neeche waala fixed terminal (A ya B) aur ek upar waala sliding terminal (S) connect karein. Dono neeche ke terminal use karne se yeh fixed resistor ban jaata hai.'
    },
    {
      tag: 'Voltmeter',
      q: 'What happens if a voltmeter is connected in series?',
      qHi: 'Agar voltmeter ko series mein jod diya jaye to kya hoga?',
      a: 'A voltmeter has very high internal resistance (~10 kΩ or more), so connecting it in series drops the circuit current to nearly zero.',
      aHi: 'Voltmeter ka internal resistance bahut zyada (~10 kΩ) hota hai, isliye series mein lagane se circuit ka current lagbhag zero ho jaata hai.'
    },
    {
      tag: 'Polarity',
      q: 'What happens if an ammeter is connected with reversed polarity?',
      qHi: 'Agar ammeter ko ulte polarity (+/-) mein laga diya jaye to kya hoga?',
      a: 'The needle deflects left below zero (negative deflection) and can bend against the end stop.',
      aHi: 'Needle zero ke baayein (negative side) mud jaati hai aur damage ho sakti hai.'
    },
    {
      tag: 'Safety',
      q: 'Why should the plug key be open while making connections?',
      qHi: 'Connections karte waqt plug key K khuli (open) kyun rakhni chahiye?',
      a: 'To prevent accidental short circuits, sparks, or meter damage while tracing and attaching wires.',
      aHi: 'Wiring ke dauran short circuit aur meters ko damage hone se bachane ke liye key open rakhte hain.'
    },
    {
      tag: 'Wires',
      q: 'Why do we use thick copper connecting wires?',
      qHi: 'Thick copper connecting wires kyun use kiye jaate hain?',
      a: 'Copper has very low resistivity and larger area keeps stray lead resistance negligible.',
      aHi: 'Copper ki resistivity bahut kam hoti hai aur moti wire se stray resistance negligible rehta hai.'
    },
    {
      tag: 'Symbols',
      q: 'How do you distinguish between a rheostat and a fixed resistor symbol?',
      qHi: 'Rheostat aur fixed resistor ke symbol mein kya farq hai?',
      a: 'A rheostat symbol has a diagonal or vertical arrow pointing across the resistor zigzag.',
      aHi: 'Rheostat ke symbol mein resistor zigzag ke upar ek arrow laga hota hai.'
    }
  ];

  var GUIDE_STEPS = [
    { id: 'series', en: 'Wire the main series loop: B+ → Key → Rheostat (fixed + slider) → Ammeter (+ to −) → R → B−.', hi: 'Main series loop jodein: B+ → Key → Rheostat (fixed + slider) → Ammeter → R → B−.' },
    { id: 'volt', en: 'Connect the Voltmeter in parallel across R₁ (V+ toward battery +).', hi: 'Voltmeter ko R₁ ke parallel jodein (V+ battery + ki taraf).' },
    { id: 'valid', en: 'Close Key K and verify zero wiring errors with positive deflection on both meters.', hi: 'Key K band karein aur dono meters par positive deflection verify karein.' },
    { id: 'log', en: 'Sweep the rheostat slider and log at least 3 (V, I) readings to plot V vs I.', hi: 'Rheostat badal kar kam se kam 3 (V, I) readings log karein aur V vs I plot dekhein.' }
  ];

  var PRECAUTIONS = {
    en: [
      'Keep plug key K open while connecting or changing wires.',
      'Connect the Ammeter strictly in series and Voltmeter in parallel with (+ toward battery +).',
      'Use one lower fixed terminal (A or B) and the upper slider terminal (S) of the rheostat.',
      'Ensure all brass binding screw terminals are tight and free of oxidation.'
    ],
    hi: [
      'Wires jodte ya badalte samay plug key K open rakhein.',
      'Ammeter ko series mein aur Voltmeter ko parallel mein (+ ko battery + ki taraf) jodein.',
      'Rheostat ka ek neeche fixed terminal (A ya B) aur upar slider (S) use karein.',
      'Ensure karein ki sabhi brass terminals tight hon.'
    ]
  };

  // --------------------------------------------------------------------------
  // 2. State
  // --------------------------------------------------------------------------
  var state = {
    blueprintId: 'ohms',
    viewMode: 'bench',     // 'bench' | 'schematic'
    keyClosed: false,
    noiseEnabled: false,
    emf: 6.0,
    rhVal: 8.0,
    wires: [],             // array of { a, b, color }
    selectedTerm: null,
    verifiedOnce: false,
    lastSolve: null,
    done: { series: false, volt: false, valid: false, log: false }
  };

  var obsTable = null;
  var vivaDrawer = null;
  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('circuitCanvas');

  function getBlueprint() { return BLUEPRINTS[state.blueprintId] || BLUEPRINTS.ohms; }

  // --------------------------------------------------------------------------
  // 3. Real Union-Find + Modified Nodal Analysis (MNA) DC Solver
  // --------------------------------------------------------------------------
  function UnionFind(ids) {
    this.p = {};
    var self = this;
    ids.forEach(function (id) { self.p[id] = id; });
  }
  UnionFind.prototype.find = function (x) {
    if (this.p[x] === x) return x;
    this.p[x] = this.find(this.p[x]);
    return this.p[x];
  };
  UnionFind.prototype.union = function (a, b) {
    var ra = this.find(a), rb = this.find(b);
    if (ra !== rb) this.p[ra] = rb;
  };

  function solveLinear(A, b) {
    var n = b.length;
    var M = A.map(function (row, i) { return row.slice().concat([b[i]]); });
    for (var i = 0; i < n; i++) {
      var piv = i;
      for (var r = i + 1; r < n; r++) {
        if (Math.abs(M[r][i]) > Math.abs(M[piv][i])) piv = r;
      }
      if (Math.abs(M[piv][i]) < 1e-12) return null;
      var tmp = M[i]; M[i] = M[piv]; M[piv] = tmp;
      var div = M[i][i];
      for (var c = i; c <= n; c++) M[i][c] /= div;
      for (var r2 = 0; r2 < n; r2++) {
        if (r2 === i) continue;
        var f = M[r2][i];
        for (var c2 = i; c2 <= n; c2++) M[r2][c2] -= f * M[i][c2];
      }
    }
    return M.map(function (row) { return row[n]; });
  }

  function solveCircuit() {
    var bp = getBlueprint();
    var allIds = TERMINALS.map(function (t) { return t.id; });
    var uf = new UnionFind(allIds);

    state.wires.forEach(function (w) { uf.union(w.a, w.b); });
    if (state.keyClosed) uf.union('K1', 'K2');

    // Check internal rheostat usage (before merging zero-ohm branches)
    var rhA = uf.find('RH_A'), rhB = uf.find('RH_B'), rhS = uf.find('RH_S');
    var rhMax = 20.0;
    var rhR1 = Math.max(0.05, state.rhVal);
    var rhR2 = Math.max(0.05, rhMax - state.rhVal);

    // Map unique nodes
    var nodeSet = {};
    allIds.forEach(function (id) { nodeSet[uf.find(id)] = true; });
    var nodes = Object.keys(nodeSet);
    var ground = uf.find('B-');
    var posNode = uf.find('B+');

    if (posNode === ground) {
      return {
        status: 'error',
        badge: 'SHORT CIRCUIT',
        I: 0, V: 0, R: null,
        issues: ['Direct short circuit across Battery B+ and B−! Remove the shorting wire immediately.']
      };
    }

    // Build MNA conductance matrix (ground node = 0 V, posNode = source with r_int = 0.5 Ω)
    var activeNodes = nodes.filter(function (n) { return n !== ground; });
    var idx = {};
    activeNodes.forEach(function (n, i) { idx[n] = i; });
    var N = activeNodes.length;
    if (N === 0) {
      return { status: 'warn', badge: 'OPEN CIRCUIT', I: 0, V: 0, R: null, issues: ['No circuit loop formed.'] };
    }

    var G = [];
    var rhs = [];
    for (var i = 0; i < N; i++) {
      var row = [];
      for (var j = 0; j < N; j++) row.push(0);
      G.push(row);
      rhs.push(0);
    }

    function addResistor(t1, t2, ohm) {
      var n1 = uf.find(t1), n2 = uf.find(t2);
      if (n1 === n2) return;
      var g = 1 / Math.max(0.001, ohm);
      var i1 = n1 === ground ? -1 : idx[n1];
      var i2 = n2 === ground ? -1 : idx[n2];
      if (i1 >= 0) G[i1][i1] += g;
      if (i2 >= 0) G[i2][i2] += g;
      if (i1 >= 0 && i2 >= 0) { G[i1][i2] -= g; G[i2][i1] -= g; }
    }

    // Tiny bleed conductance to ground to prevent singular floating islands
    for (var k = 0; k < N; k++) G[k][k] += 1e-9;

    // Battery Norton equivalent: E / r_int injected at posNode
    var rInt = 0.5;
    var gBat = 1 / rInt;
    if (posNode !== ground) {
      var ip = idx[posNode];
      G[ip][ip] += gBat;
      rhs[ip] += state.emf * gBat;
    }

    // Add real components
    var R_AMM = 0.05;
    var R_VOLT = 10000.0;
    addResistor('A+', 'A-', R_AMM);
    addResistor('V+', 'V-', R_VOLT);
    addResistor('R1_L', 'R1_R', bp.R1);
    if (bp.R2 > 0) addResistor('R2_L', 'R2_R', bp.R2);
    addResistor('RH_A', 'RH_S', rhR1);
    addResistor('RH_S', 'RH_B', rhR2);

    var sol = solveLinear(G, rhs);
    if (!sol) {
      return { status: 'error', badge: 'SOLVER ERR', I: 0, V: 0, R: null, issues: ['Check for disconnected loops.'] };
    }

    function vOf(t) {
      var n = uf.find(t);
      return n === ground ? 0 : sol[idx[n]];
    }

    var I_amm = (vOf('A+') - vOf('A-')) / R_AMM;
    var V_volt = vOf('V+') - vOf('V-');

    // Noise (optional realistic ±1.5%)
    var noiseI = state.noiseEnabled ? (1 + (Math.random() - 0.5) * 0.03) : 1;
    var noiseV = state.noiseEnabled ? (1 + (Math.random() - 0.5) * 0.03) : 1;
    var dispI = I_amm * noiseI;
    var dispV = V_volt * noiseV;

    // Diagnose common NCERT faults!
    var issues = [];
    var deg = {};
    allIds.forEach(function (id) { deg[id] = 0; });
    state.wires.forEach(function (w) { deg[w.a]++; deg[w.b]++; });

    var rUsed = (deg['RH_A'] > 0 ? 1 : 0) + (deg['RH_B'] > 0 ? 1 : 0) + (deg['RH_S'] > 0 ? 1 : 0);
    if (deg['RH_A'] > 0 && deg['RH_B'] > 0 && deg['RH_S'] === 0) {
      issues.push('Rheostat connected across BOTH bottom fixed terminals (A & B) — it acts as a fixed 20 Ω resistor instead of variable!');
    } else if (rUsed === 1) {
      issues.push('Rheostat only has 1 wire connected.');
    }

    if (deg['V+'] === 0 || deg['V-'] === 0) {
      issues.push('Voltmeter terminals are not fully connected in parallel across R₁.');
    }
    if (deg['A+'] === 0 || deg['A-'] === 0) {
      issues.push('Ammeter terminals are not connected in the series loop.');
    }

    if (state.keyClosed) {
      // Voltmeter in series check
      var iAbs = Math.abs(I_amm);
      var vAbs = Math.abs(V_volt);
      if (iAbs < 0.01 && vAbs > state.emf * 0.85) {
        issues.push('Voltmeter appears to be in SERIES! Its huge resistance (~10 kΩ) blocks circuit current (I ≈ 0.00 A).');
      }
      // Ammeter in parallel check (very high current bypassing R1)
      if (iAbs > state.emf / (rInt + 0.5) * 0.85 && Math.abs(vOf('R1_L') - vOf('R1_R')) < 0.25) {
        issues.push('Ammeter appears to be in PARALLEL across the load/supply — risking a short circuit!');
      }
      // Reversed polarity
      if (I_amm < -0.015) {
        issues.push('Ammeter polarity is REVERSED (negative deflection!). Swap A+ and A− wires.');
      }
      if (V_volt < -0.05) {
        issues.push('Voltmeter polarity is REVERSED (negative deflection!). Swap V+ and V− wires.');
      }
      if (issues.length === 0 && iAbs < 0.02) {
        issues.push('Open circuit: no continuous path from B+ through Ammeter and R₁ back to B−.');
      }
    } else if (issues.length === 0) {
      issues.push('Wiring looks good! Now close Key K to take meter readings.');
    }

    // Track guided milestones
    var vValid = deg['V+'] > 0 && deg['V-'] > 0 && uf.find('V+') !== uf.find('V-');
    if (vValid) state.done.volt = true;
    if (deg['A+'] > 0 && deg['A-'] > 0 && deg['RH_S'] > 0) state.done.series = true;

    var status = 'warn';
    var badge = state.keyClosed ? 'OPEN CIRCUIT' : 'KEY OPEN';
    if (state.keyClosed && issues.length === 0 && I_amm > 0.02 && V_volt > 0.05) {
      status = 'valid';
      badge = 'VALID (+VE)';
      state.done.valid = true;
    } else if (state.keyClosed && issues.length > 0) {
      status = 'error';
      badge = 'FAULT DETECTED';
    }

    return {
      status: status,
      badge: badge,
      I: dispI,
      V: dispV,
      R: Math.abs(dispI) > 0.015 ? Math.abs(dispV / dispI) : null,
      issues: issues,
      rhLocked: (deg['RH_A'] > 0 && deg['RH_B'] > 0 && deg['RH_S'] === 0),
      rhA: rhA, rhB: rhB, rhS: rhS
    };
  }

  // --------------------------------------------------------------------------
  // 4. Canvas Rendering (Wooden Bench OR NCERT Schematic)
  // --------------------------------------------------------------------------
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function resizeHiDPI(c, lw, lh) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var rect = c.getBoundingClientRect();
    var w = Math.max(lw * 0.5, rect.width || lw);
    var h = w * (lh / lw);
    var pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
    var ctx = c.getContext('2d');
    ctx.setTransform(pw / lw, 0, 0, ph / lh, 0, 0);
    return ctx;
  }

  function drawMeterDial(ctx, cx, cy, r, val, maxVal, unit, label, dark) {
    ctx.fillStyle = dark ? '#1e293b' : '#f8fafc';
    ctx.strokeStyle = dark ? '#475569' : '#334155';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Arc scale
    ctx.strokeStyle = dark ? '#94a3b8' : '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 9, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();

    // Needle angle (clamped with visible negative peg!)
    var frac = val / maxVal;
    var clamped = Math.max(-0.18, Math.min(1.08, frac));
    var ang = Math.PI * 0.95 + clamped * Math.PI * 1.1;
    ctx.strokeStyle = val < -0.02 ? '#dc2626' : '#1d4ed8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 4);
    ctx.lineTo(cx + Math.cos(ang) * (r - 12), cy + Math.sin(ang) * (r - 12));
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy + 4, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();

    ctx.fillStyle = dark ? '#e2e8f0' : '#0f172a';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy - 12);

    ctx.font = 'bold 10px monospace';
    ctx.fillStyle = val < -0.02 ? '#dc2626' : (dark ? '#93c5fd' : '#1e40af');
    ctx.fillText(val.toFixed(2) + ' ' + unit, cx, cy + 22);
  }

  function renderCanvas() {
    var W = 960, H = 520;
    var ctx = resizeHiDPI(canvas, W, H);
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var isSchem = state.viewMode === 'schematic';
    var bp = getBlueprint();
    var res = state.lastSolve || solveCircuit();

    // Background
    ctx.fillStyle = isSchem
      ? (dark ? '#0f172a' : '#fbfaf7')
      : (dark ? '#17202e' : '#e8dfd1');
    ctx.fillRect(0, 0, W, H);

    // Subtle schematic grid
    if (isSchem) {
      ctx.strokeStyle = dark ? 'rgba(148,163,184,0.08)' : 'rgba(30,58,138,0.07)';
      ctx.lineWidth = 1;
      for (var gx = 0; gx < W; gx += 32) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (var gy = 0; gy < H; gy += 32) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }
    }

    // Component title banner
    ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(bp.name + ' — ' + (isSchem ? 'NCERT Schematic View' : 'Wooden Lab Bench View'), 24, 18);

    // --- Draw Components ---
    // Ammeter (top-left)
    drawBox(ctx, 130, 82, 160, 114, isSchem, dark, 'Ammeter (A)');
    drawMeterDial(ctx, 210, 134, 40, res.I, 1.5, 'A', 'A', dark);

    // Resistor R1 (top-center)
    drawBox(ctx, 375, 116, 170, 80, isSchem, dark, 'Resistor R₁ = ' + bp.R1.toFixed(1) + ' Ω');
    drawZigzag(ctx, 412, 152, 96, dark ? '#f59e0b' : '#b45309');

    // Resistor R2 (middle-center if blueprint uses it)
    if (bp.R2 > 0) {
      drawBox(ctx, 375, 218, 170, 56, isSchem, dark, 'R₂ = ' + bp.R2.toFixed(1) + ' Ω');
      drawZigzag(ctx, 412, 244, 96, dark ? '#38bdf8' : '#0369a1');
    } else {
      ctx.save();
      ctx.globalAlpha = 0.28;
      drawBox(ctx, 375, 218, 170, 56, true, dark, 'R₂ (unused)');
      ctx.restore();
    }

    // Voltmeter (top-right)
    drawBox(ctx, 660, 82, 160, 114, isSchem, dark, 'Voltmeter (V)');
    drawMeterDial(ctx, 740, 134, 40, res.V, 12.0, 'V', 'V', dark);

    // Battery Eliminator (bottom-left)
    drawBox(ctx, 125, 362, 170, 108, isSchem, dark, 'Battery (' + state.emf.toFixed(0) + ' V)');
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(192, 412); ctx.lineTo(192, 444); ctx.stroke();
    ctx.strokeStyle = dark ? '#e2e8f0' : '#0f172a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(212, 420); ctx.lineTo(212, 436); ctx.stroke();
    ctx.font = 'bold 12px monospace'; ctx.fillStyle = '#dc2626'; ctx.textAlign = 'center';
    ctx.fillText('+', 180, 428);
    ctx.fillStyle = dark ? '#cbd5e1' : '#0f172a';
    ctx.fillText('−', 226, 428);

    // Plug Key K (bottom-center)
    drawBox(ctx, 375, 362, 150, 108, isSchem, dark, 'Plug Key (K)');
    ctx.fillStyle = state.keyClosed ? '#eab308' : (dark ? '#334155' : '#94a3b8');
    ctx.beginPath(); ctx.arc(450, 426, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#451a03'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = dark ? '#e2e8f0' : '#0f172a';
    ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
    ctx.fillText(state.keyClosed ? 'CLOSED' : 'OPEN', 450, 456);

    // Rheostat (bottom-right, with real 3 terminals + movable wiper!)
    drawBox(ctx, 615, 320, 250, 150, isSchem, dark, 'Rheostat (0–20 Ω): ' + state.rhVal.toFixed(1) + ' Ω');
    drawZigzag(ctx, 650, 404, 180, '#64748b');
    // Top metal slider bar
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(645, 344); ctx.lineTo(835, 344); ctx.stroke();
    var wiperX = 655 + (state.rhVal / 20) * 170;
    ctx.fillStyle = '#eab308';
    roundRect(ctx, wiperX - 10, 332, 20, 24, 4); ctx.fill();
    ctx.strokeStyle = '#713f12'; ctx.lineWidth = 1.6; ctx.stroke();
    // Arrow to coil
    ctx.strokeStyle = '#eab308'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(wiperX, 356); ctx.lineTo(wiperX, 396); ctx.stroke();

    // --- Draw Connected Jumper Wires ---
    state.wires.forEach(function (w) {
      var ta = TERM_MAP[w.a], tb = TERM_MAP[w.b];
      if (!ta || !tb) return;
      ctx.save();
      ctx.strokeStyle = w.color;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ta.x, ta.y);
      var mx = (ta.x + tb.x) / 2;
      var my = (ta.y + tb.y) / 2 + (ta.y === tb.y ? -26 : 12);
      ctx.quadraticCurveTo(mx, my, tb.x, tb.y);
      ctx.stroke();
      ctx.restore();
    });

    // --- Draw Tappable Terminals ---
    TERMINALS.forEach(function (t) {
      if (t.comp === 'R2' && bp.R2 === 0) return;
      var isSel = state.selectedTerm === t.id;
      if (isSel) {
        ctx.beginPath();
        ctx.arc(t.x, t.y, 17, 0, Math.PI * 2);
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 3.5;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(t.x, t.y, 10, 0, Math.PI * 2);
      ctx.fillStyle = isSel ? '#fde047' : t.color;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = dark ? '#e2e8f0' : '#0f172a';
      ctx.fillText(t.label, t.x, t.y + 13);
    });
  }

  function drawBox(ctx, x, y, w, h, isSchem, dark, title) {
    ctx.fillStyle = isSchem
      ? (dark ? '#172033' : '#ffffff')
      : (dark ? '#2b241d' : '#c99b6a');
    ctx.strokeStyle = isSchem
      ? (dark ? '#475569' : '#1e3a8a')
      : '#5c3410';
    ctx.lineWidth = isSchem ? 1.8 : 2.5;
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isSchem ? (dark ? '#93c5fd' : '#1e3a8a') : (dark ? '#fef3c7' : '#2e190b');
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(title, x + w / 2, y + 6);
  }

  function drawZigzag(ctx, x, y, w, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    var segs = 12;
    for (var i = 1; i < segs; i++) {
      ctx.lineTo(x + (i / segs) * w, y + (i % 2 === 0 ? -9 : 9));
    }
    ctx.lineTo(x + w, y);
    ctx.stroke();
  }

  // --------------------------------------------------------------------------
  // 5. Pointer Events: Tap/Click Terminals to Wire
  // --------------------------------------------------------------------------
  canvas.addEventListener('pointerdown', function (ev) {
    var rect = canvas.getBoundingClientRect();
    var px = (ev.clientX - rect.left) * (960 / rect.width);
    var py = (ev.clientY - rect.top) * (520 / rect.height);
    var bp = getBlueprint();

    var hit = null;
    var bestD = 30;
    TERMINALS.forEach(function (t) {
      if (t.comp === 'R2' && bp.R2 === 0) return;
      var d = Math.hypot(px - t.x, py - t.y);
      if (d < bestD) { bestD = d; hit = t; }
    });

    if (!hit) {
      state.selectedTerm = null;
      renderCanvas();
      return;
    }

    if (!state.selectedTerm) {
      state.selectedTerm = hit.id;
      if (window.LabShell) window.LabShell.playSound('tap');
    } else if (state.selectedTerm === hit.id) {
      state.selectedTerm = null;
    } else {
      addWire(state.selectedTerm, hit.id);
      state.selectedTerm = null;
    }
    refreshAll();
  });

  function addWire(a, b) {
    if (a === b) return;
    var dup = state.wires.some(function (w) {
      return (w.a === a && w.b === b) || (w.a === b && w.b === a);
    });
    if (dup) return;
    var color = WIRE_COLORS[state.wires.length % WIRE_COLORS.length];
    state.wires.push({ a: a, b: b, color: color });
    if (window.LabShell) window.LabShell.playSound('plug');
  }

  // --------------------------------------------------------------------------
  // 6. UI Sync, ObsTable, PlotEngine & Helpers
  // --------------------------------------------------------------------------
  function refreshAll() {
    var res = solveCircuit();
    state.lastSolve = res;

    $('wireCountBadge').textContent = state.wires.length + (state.wires.length === 1 ? ' wire' : ' wires');
    $('keyKLabel').textContent = state.keyClosed ? 'Key K: Closed' : 'Key K: Open';
    $('btnKeyK').setAttribute('aria-pressed', String(state.keyClosed));
    $('emfReadout').textContent = state.emf.toFixed(1) + ' V';
    $('rhReadout').textContent = state.rhVal.toFixed(1) + ' Ω';

    $('statI').textContent = res.I.toFixed(2) + ' A';
    $('statV').textContent = res.V.toFixed(2) + ' V';
    $('statR').textContent = res.R !== null ? res.R.toFixed(2) + ' Ω' : '—';

    var isExam = document.documentElement.getAttribute('data-mode') === 'exam';
    var showDiag = !isExam || state.verifiedOnce;

    var pill = $('statusPill');
    pill.textContent = showDiag ? res.badge : 'CHECK CIRCUIT';
    pill.className = 'status-pill ' + (showDiag
      ? (res.status === 'valid' ? 'is-valid' : (res.status === 'error' ? 'is-error' : 'is-warn'))
      : '');

    var dBox = $('diagnosticBox');
    var dList = $('diagList');
    dBox.className = 'diagnostic-box ' + (showDiag
      ? (res.status === 'valid' ? 'is-valid' : (res.status === 'error' ? 'is-error' : 'is-warn'))
      : '');
    $('diagTitle').textContent = showDiag
      ? (res.status === 'valid' ? 'Circuit Valid — Positive Deflection!' : res.badge)
      : 'Exam Mode: Tap "Verify Circuit" to run solver check';
    dList.innerHTML = '';
    if (showDiag) {
      if (res.issues.length === 0) {
        var ok = document.createElement('li');
        ok.textContent = 'All polarities and series/parallel placements match NCERT guidelines.';
        dList.appendChild(ok);
      } else {
        res.issues.forEach(function (msg) {
          var li = document.createElement('li');
          li.textContent = msg;
          dList.appendChild(li);
        });
      }
    }

    renderWireChips();
    renderGuide();
    renderCanvas();
  }

  function renderWireChips() {
    var box = $('wireChips');
    box.innerHTML = '';
    if (!state.wires.length) {
      box.innerHTML = '<span style="font-size:0.78rem;color:var(--ink-muted);">No wires connected yet.</span>';
      return;
    }
    state.wires.forEach(function (w, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wire-chip';
      btn.innerHTML = '<span class="swatch" style="background:' + w.color + '"></span>' + w.a + ' ↔ ' + w.b + ' ×';
      btn.addEventListener('click', function () {
        state.wires.splice(i, 1);
        if (window.LabShell) window.LabShell.playSound('unplug');
        refreshAll();
      });
      box.appendChild(btn);
    });
  }

  function renderGuide() {
    var lang = (window.LabShell && window.LabShell.getState().lang) || 'en';
    var ul = $('guideList');
    ul.innerHTML = '';
    var done = 0;
    GUIDE_STEPS.forEach(function (s) {
      var ok = Boolean(state.done[s.id]);
      if (ok) done++;
      var li = document.createElement('li');
      li.className = 'guide-item' + (ok ? ' is-done' : '');
      li.innerHTML = '<span class="guide-check">' + (ok ? '✓' : '') + '</span><span>' + (lang === 'hi' ? s.hi : s.en) + '</span>';
      ul.appendChild(li);
    });
    $('guideBadge').textContent = done + ' / ' + GUIDE_STEPS.length + ' done';
  }

  function renderPrecautions() {
    var lang = (window.LabShell && window.LabShell.getState().lang) || 'en';
    var ul = $('precautionsList');
    ul.innerHTML = '';
    (PRECAUTIONS[lang] || PRECAUTIONS.en).forEach(function (txt) {
      var li = document.createElement('li');
      li.textContent = txt;
      ul.appendChild(li);
    });
  }

  function applyLanguage() {
    var lang = (window.LabShell && window.LabShell.getState().lang) || 'en';
    var els = document.querySelectorAll('[data-en][data-hi]');
    for (var i = 0; i < els.length; i++) {
      els[i].textContent = lang === 'hi' ? els[i].getAttribute('data-hi') : els[i].getAttribute('data-en');
    }
    renderGuide();
    renderPrecautions();
    if (vivaDrawer && vivaDrawer.setLanguage) vivaDrawer.setLanguage(lang);
  }

  function initObsTable() {
    obsTable = window.ObsTable.create('#obsTableMount', {
      caption: 'Circuit Assembly Observations',
      exportFilename: 'phy-aa04-circuit-assembly.csv',
      columns: [
        { key: 'preset', label: 'Preset' },
        { key: 'V', label: 'V', unit: 'V', format: function (v) { return Number(v).toFixed(2); } },
        { key: 'I', label: 'I', unit: 'A', format: function (v) { return Number(v).toFixed(2); } },
        { key: 'R', label: 'R=V/I', unit: 'Ω', format: function (v) { return v !== null ? Number(v).toFixed(2) : '—'; } },
        { key: 'status', label: 'Topology' }
      ],
      onChange: function (rows) {
        $('readingCountBadge').textContent = rows.length + (rows.length === 1 ? ' reading' : ' readings');
        if (rows.length >= 1 && window.LabShell) window.LabShell.markPracticed();
        if (rows.length >= 3) {
          state.done.log = true;
          if (window.LabShell) window.LabShell.markMastered();
        }
        renderGuide();
        updatePlot();
      }
    });
  }

  function updatePlot() {
    var rows = obsTable ? obsTable.getRows() : [];
    var pts = rows
      .filter(function (r) { return r.status === 'VALID (+VE)'; })
      .map(function (r) { return { x: Number(r.I), y: Number(r.V) }; })
      .sort(function (a, b) { return a.x - b.x; });

    var series = [];
    if (pts.length) {
      series.push({ name: 'Measured', type: 'scatter', color: '#1d4ed8', data: pts });
      if (pts.length >= 2) {
        var num = 0, den = 0;
        pts.forEach(function (p) { num += p.x * p.y; den += p.x * p.x; });
        var slope = den > 0 ? num / den : 0;
        var xm = pts[pts.length - 1].x * 1.1;
        series.push({ name: 'Fit (R=' + slope.toFixed(2) + 'Ω)', type: 'line', color: '#15803d', data: [{ x: 0, y: 0 }, { x: xm, y: slope * xm }] });
      }
    }

    window.PlotEngine.create('#plotMount', {
      title: 'V vs I Graph',
      xLabel: 'Current I',
      xUnit: 'A',
      yLabel: 'Voltage V',
      yUnit: 'V',
      series: series,
      emptyText: 'Close Key K on a valid circuit and log (V, I) points'
    });
  }

  function loadAutoWire() {
    var bp = getBlueprint();
    state.wires = bp.autoWires.map(function (pair, i) {
      return { a: pair[0], b: pair[1], color: WIRE_COLORS[i % WIRE_COLORS.length] };
    });
    state.verifiedOnce = true;
    refreshAll();
  }

  // Events
  $('blueprintSelect').addEventListener('change', function (e) {
    state.blueprintId = e.target.value;
    state.wires = [];
    state.selectedTerm = null;
    state.verifiedOnce = false;
    state.keyClosed = false;
    refreshAll();
  });

  $('btnViewBench').addEventListener('click', function () {
    state.viewMode = 'bench';
    $('btnViewBench').classList.add('is-active');
    $('btnViewSchematic').classList.remove('is-active');
    renderCanvas();
  });
  $('btnViewSchematic').addEventListener('click', function () {
    state.viewMode = 'schematic';
    $('btnViewSchematic').classList.add('is-active');
    $('btnViewBench').classList.remove('is-active');
    renderCanvas();
  });

  $('btnKeyK').addEventListener('click', function () {
    state.keyClosed = !state.keyClosed;
    if (window.LabShell) window.LabShell.playSound(state.keyClosed ? 'plug' : 'unplug');
    refreshAll();
  });
  $('btnNoise').addEventListener('click', function () {
    state.noiseEnabled = !state.noiseEnabled;
    $('btnNoise').setAttribute('aria-pressed', String(state.noiseEnabled));
    refreshAll();
  });

  $('btnVerify').addEventListener('click', function () {
    state.verifiedOnce = true;
    refreshAll();
    if (window.LabShell) {
      var st = state.lastSolve.status;
      window.LabShell.toast(state.lastSolve.badge, st === 'valid' ? 'success' : (st === 'error' ? 'error' : 'info'));
    }
  });
  $('btnUndoWire').addEventListener('click', function () {
    state.wires.pop();
    refreshAll();
  });
  $('btnClearWires').addEventListener('click', function () {
    state.wires = [];
    state.keyClosed = false;
    refreshAll();
  });
  $('btnAutoWire').addEventListener('click', loadAutoWire);

  // Fault injectors for learning
  $('btnDemoVSeries').addEventListener('click', function () {
    state.wires = [
      { a: 'B+', b: 'K1', color: '#dc2626' },
      { a: 'K2', b: 'V+', color: '#d97706' },
      { a: 'V-', b: 'A+', color: '#2563eb' },
      { a: 'A-', b: 'R1_L', color: '#16a34a' },
      { a: 'R1_R', b: 'B-', color: '#7c3aed' }
    ];
    state.keyClosed = true;
    state.verifiedOnce = true;
    refreshAll();
  });
  $('btnDemoRevPol').addEventListener('click', function () {
    loadAutoWire();
    state.wires = state.wires.map(function (w) {
      if (w.a === 'RH_S' && w.b === 'A+') return { a: 'RH_S', b: 'A-', color: w.color };
      if (w.a === 'A-' && w.b === 'R1_L') return { a: 'A+', b: 'R1_L', color: w.color };
      return w;
    });
    state.keyClosed = true;
    refreshAll();
  });
  $('btnDemoRhFixed').addEventListener('click', function () {
    loadAutoWire();
    state.wires = state.wires.map(function (w) {
      if (w.a === 'RH_S' && w.b === 'A+') return { a: 'RH_B', b: 'A+', color: w.color };
      return w;
    });
    state.keyClosed = true;
    refreshAll();
  });

  $('emfSlider').addEventListener('input', function (e) {
    state.emf = parseFloat(e.target.value);
    refreshAll();
  });
  $('rhSlider').addEventListener('input', function (e) {
    state.rhVal = parseFloat(e.target.value);
    refreshAll();
  });

  $('btnLogReading').addEventListener('click', function () {
    var r = state.lastSolve || solveCircuit();
    obsTable.addRow({
      preset: getBlueprint().short,
      V: r.V,
      I: r.I,
      R: r.R,
      status: r.badge
    });
    if (window.LabShell) window.LabShell.playSound('log');
  });

  $('btnOpenViva').addEventListener('click', function () { if (vivaDrawer) vivaDrawer.open(); });
  $('btnOpenRecord').addEventListener('click', function () {
    var graphDataUrl = null;
    try {
      var pc = document.querySelector('#plotMount canvas');
      if (pc) graphDataUrl = pc.toDataURL('image/png');
    } catch (_) {}
    window.RecordExporter.open({
      practicalId: PRACTICAL_ID,
      title: 'Assemble Components of a Given Electrical Circuit',
      aim: 'To assemble the components of a given electrical circuit (' + getBlueprint().name + ').',
      apparatus: ['Battery eliminator (0–12 V)', 'Ammeter & Voltmeter', 'Rheostat (0–20 Ω)', 'Plug key K', 'Resistor coil(s)', 'Connecting copper wires'],
      formula: 'I = V / R   (Ammeter in series, Voltmeter in parallel, + to +)',
      observationTableHtml: obsTable.toHTMLTable(),
      graphDataUrl: graphDataUrl,
      graphCaption: 'V vs I plot confirming linear Ohm’s Law',
      resultHtml: '<p>The electrical circuit was assembled correctly and verified with positive deflection on both meters.</p>',
      precautions: PRECAUTIONS.en
    });
  });

  function boot() {
    window.LabShell.init({
      practicalId: PRACTICAL_ID,
      code: 'PHY-AA4',
      title: 'Assemble Components of an Electrical Circuit',
      subject: 'Physics',
      onStateChange: function () {
        applyLanguage();
        refreshAll();
        updatePlot();
      }
    });
    vivaDrawer = window.VivaDrawer.create({
      title: 'PHY-AA4 Viva Voce — External Examiner',
      questions: VIVA_QUESTIONS
    });
    initObsTable();
    applyLanguage();
    refreshAll();
    updatePlot();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
