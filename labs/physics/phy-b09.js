/* ============================================================================
   PHY-B9 — p-n Junction Diode: I–V Characteristic Curve (Forward & Reverse Bias)
   Exact Shockley Diode Solver (Bisection) | Animated Depletion Region Visualizer
   Split-Scale Quadrant I (mA) + Quadrant III (µA) Characteristic Plot
   Integrates: LabShell, ObsTable, VivaDrawer, RecordExporter
   ============================================================================ */
(function () {
  'use strict';

  var PRACTICAL_ID = 'phy-b09';
  var K_B = 1.380649e-23;      // J/K
  var Q_E = 1.602176634e-19;   // C

  var DIODES = {
    si: {
      id: 'si',
      name: 'Silicon (Si)',
      eta: 1.8,
      Is300: 2.0e-9,           // A at 300 K
      knee300: 0.68,           // V
      vbr: 28.0,               // V reverse soft breakdown
      gLeak: 0.08e-6           // S leakage conductance
    },
    ge: {
      id: 'ge',
      name: 'Germanium (Ge)',
      eta: 1.4,
      Is300: 1.5e-6,           // A at 300 K
      knee300: 0.28,           // V
      vbr: 18.0,               // V reverse soft breakdown
      gLeak: 0.85e-6           // S leakage conductance
    }
  };

  var VIVA_QUESTIONS = [
    {
      tag: 'Knee Voltage',
      q: 'What is knee (cut-in) voltage of a p-n junction diode?',
      qHi: 'p-n junction diode ka knee (cut-in) voltage kya hota hai?',
      a: 'The forward voltage beyond which current increases rapidly (~0.7 V for Silicon, ~0.3 V for Germanium).',
      aHi: 'Woh forward voltage jiske baad current tezi se badhta hai (Si ke liye ~0.7 V, Ge ke liye ~0.3 V).'
    },
    {
      tag: 'Meters',
      q: 'Why is a milliammeter used in forward bias and a microammeter in reverse bias?',
      qHi: 'Forward bias mein milliammeter (mA) aur reverse bias mein microammeter (µA) kyun lagate hain?',
      a: 'Forward current is carried by majority carriers (mA range), whereas reverse saturation current is due to minority carriers (µA range).',
      aHi: 'Forward current majority carriers se (mA) aur reverse current minority carriers ki wajah se bahut kam (µA) hota hai.'
    },
    {
      tag: 'Depletion Layer',
      q: 'What happens to the depletion layer width in forward and reverse bias?',
      qHi: 'Forward aur reverse bias mein depletion layer ki chaudai par kya asar padta hai?',
      a: 'It narrows in forward bias (allowing majority carriers to cross easily) and widens in reverse bias (blocking current).',
      aHi: 'Forward bias mein depletion layer patli ho jaati hai aur reverse bias mein chaudi ho jaati hai.'
    },
    {
      tag: 'Resistance',
      q: 'What is dynamic (AC) resistance of a diode?',
      qHi: 'Diode ka dynamic (AC) resistance kya hota hai?',
      a: 'r_d = ΔV / ΔI measured around an operating point on the forward characteristic curve.',
      aHi: 'Forward I–V curve ke kisi operating point par r_d = ΔV / ΔI.'
    },
    {
      tag: 'Breakdown',
      q: 'What is reverse breakdown?',
      qHi: 'Reverse breakdown kya hota hai?',
      a: 'At high reverse voltage, Zener or avalanche breakdown causes a sudden sharp rise in reverse current.',
      aHi: 'Zyada reverse voltage par Zener ya avalanche effect se reverse current achanak tezi se badh jaata hai.'
    },
    {
      tag: 'Applications',
      q: 'Give one major practical use of a p-n junction diode.',
      qHi: 'p-n junction diode ka ek main upyog bataiye.',
      a: 'Rectification — converting alternating current (AC) into direct current (DC).',
      aHi: 'Rectification — AC ko DC mein badalna.'
    }
  ];

  var GUIDE_STEPS = [
    { id: 'fwd', en: 'Keep Forward Bias (mA) active and sweep V_supply across 0.2 V to 1.5 V.', hi: 'Forward Bias mein V_supply ko 0.2 V se 1.5 V tak badhayein.' },
    { id: 'knee', en: 'Log at least 3 forward readings to reveal the knee voltage V_γ.', hi: 'Knee voltage V_γ dekhne ke liye kam se kam 3 forward readings log karein.' },
    { id: 'rev', en: 'Switch to Reverse Bias (µA) to observe the widened depletion layer & tiny leakage.', hi: 'Reverse Bias (µA) par switch karke chaudi depletion layer aur chhota leakage dekhein.' },
    { id: 'both', en: 'Log at least 1 reverse reading to plot Quadrant III alongside Quadrant I.', hi: 'Quadrant III dekhne ke liye kam se kam 1 reverse reading log karein.' }
  ];

  var PRECAUTIONS = {
    en: [
      'Always connect a current-limiting resistor R_s in series to protect the diode.',
      'Do not exceed the maximum rated forward current or reverse breakdown voltage.',
      'Use a milliammeter (mA) in forward bias and a microammeter (µA) in reverse bias.',
      'Verify polarity carefully before switching from forward to reverse bias.'
    ],
    hi: [
      'Diode ko bachane ke liye hamesha series mein limiting resistor R_s lagayein.',
      'Max forward current ya reverse breakdown voltage se zyada supply na dein.',
      'Forward bias mein mA aur reverse bias mein µA meter use karein.',
      'Bias badalne se pehle polarity dhyan se check karein.'
    ]
  };

  // --------------------------------------------------------------------------
  // 2. State
  // --------------------------------------------------------------------------
  var state = {
    bias: 'fwd',           // 'fwd' | 'rev'
    diodeId: 'si',         // 'si' | 'ge'
    Rs: 100,               // Ω
    T: 300,                // K (280..350)
    vSupply: 0.80,         // V (0..3 in fwd, 0..30 in rev)
    noiseEnabled: false,
    simTime: 0,
    lastFrame: 0,
    done: { fwd: false, knee: false, rev: false, both: false }
  };

  // Particles for depletion region animation
  var carriers = [];
  for (var ci = 0; ci < 28; ci++) {
    carriers.push({
      side: ci < 14 ? 'p' : 'n',
      xNorm: Math.random(),
      yNorm: 0.14 + Math.random() * 0.72,
      speed: 0.18 + Math.random() * 0.25
    });
  }

  var obsTable = null;
  var vivaDrawer = null;
  var $ = function (id) { return document.getElementById(id); };
  var circCanvas = $('circuitCanvas');
  var depCanvas = $('depletionCanvas');
  var ivCanvas = $('ivPlotCanvas');

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  // --------------------------------------------------------------------------
  // 3. Exact Shockley Diode Solver (Unconditionally Convergent Bisection)
  // --------------------------------------------------------------------------
  function getDiode() { return DIODES[state.diodeId] || DIODES.si; }

  function getThermalV() {
    return (K_B * state.T) / Q_E; // ~0.02585 V at 300 K
  }

  function getIs() {
    var d = getDiode();
    return d.Is300 * Math.pow(2, (state.T - 300) / 10);
  }

  function getKneeEstimate() {
    var d = getDiode();
    return Math.max(0.08, d.knee300 - 0.002 * (state.T - 300));
  }

  function shockleyForwardCurrent(Vd) {
    var d = getDiode();
    var Vt = getThermalV();
    var Is = getIs();
    var arg = Math.min(40, Vd / (d.eta * Vt));
    return Is * (Math.exp(arg) - 1);
  }

  function solveForward(Vsup, Rs) {
    if (Vsup <= 0) return { Vd: 0, I: 0, breakdown: false };
    var lo = 0, hi = Math.min(Vsup, 1.4);
    for (var it = 0; it < 64; it++) {
      var mid = (lo + hi) * 0.5;
      var I = shockleyForwardCurrent(mid);
      var f = mid + I * Rs - Vsup;
      if (f > 0) hi = mid; else lo = mid;
    }
    var Vd = (lo + hi) * 0.5;
    var Id = Math.max(0, (Vsup - Vd) / Rs);
    return { Vd: Vd, I: Id, breakdown: false };
  }

  function solveReverse(Vsup) {
    var d = getDiode();
    var Is = getIs();
    var Vabs = Math.max(0, Vsup);
    var I_leak = Is + d.gLeak * Vabs;
    var breakdown = Vabs >= d.vbr * 0.96;
    var I_br = 0;
    if (Vabs > d.vbr * 0.85) {
      I_br = 1.5e-6 * Math.exp(Math.min(18, (Vabs - d.vbr * 0.88) * 1.15));
    }
    var Itot = I_leak + I_br;
    return { Vd: -Vabs, I: -Itot, breakdown: breakdown };
  }

  function solveOperatingPoint() {
    var base = state.bias === 'fwd'
      ? solveForward(state.vSupply, state.Rs)
      : solveReverse(state.vSupply);
    var noise = state.noiseEnabled ? (1 + (Math.random() - 0.5) * 0.03) : 1;
    var Idisp = base.I * noise;
    var Vdisp = base.Vd;
    var rStatic = Math.abs(Idisp) > 1e-9 ? Math.abs(Vdisp / Idisp) : null;
    // Dynamic resistance r_d = ΔV / ΔI around current point
    var rDyn = null;
    if (state.bias === 'fwd' && state.vSupply > 0.05) {
      var dv = 0.005;
      var i1 = shockleyForwardCurrent(Math.max(0, base.Vd - dv));
      var i2 = shockleyForwardCurrent(base.Vd + dv);
      var di = i2 - i1;
      if (di > 1e-9) rDyn = (2 * dv) / di;
    }
    return { Vd: Vdisp, I: Idisp, rStatic: rStatic, rDyn: rDyn, breakdown: base.breakdown };
  }

  // --------------------------------------------------------------------------
  // 4. Canvas Rendering Helpers
  // --------------------------------------------------------------------------
  function resizeHiDPI(c, lw, lh) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var rect = c.getBoundingClientRect();
    var w = Math.max(lw * 0.4, rect.width || lw);
    var h = w * (lh / lw);
    var pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
    var ctx = c.getContext('2d');
    ctx.setTransform(pw / lw, 0, 0, ph / lh, 0, 0);
    return ctx;
  }

  function drawCircuit(sol) {
    var W = 900, H = 250;
    var ctx = resizeHiDPI(circCanvas, W, H);
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var ink = dark ? '#e2e8f0' : '#0f172a';
    var isFwd = state.bias === 'fwd';
    var wireCol = isFwd ? '#15803d' : '#b45309';

    ctx.fillStyle = dark ? '#111827' : '#fdfcf8';
    ctx.fillRect(0, 0, W, H);

    // Main loop
    ctx.strokeStyle = wireCol;
    ctx.lineWidth = 3;
    ctx.strokeRect(110, 56, 680, 138);

    // Variable DC Battery (left edge)
    ctx.fillStyle = dark ? '#111827' : '#fdfcf8';
    ctx.fillRect(90, 96, 40, 58);
    if (isFwd) {
      // + on top
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(92, 114); ctx.lineTo(128, 114); ctx.stroke();
      ctx.strokeStyle = ink; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(100, 132); ctx.lineTo(120, 132); ctx.stroke();
      ctx.fillStyle = '#dc2626'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'right';
      ctx.fillText('+', 86, 118);
      ctx.fillStyle = ink; ctx.fillText('−', 86, 136);
    } else {
      // − on top (reversed!)
      ctx.strokeStyle = ink; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(100, 114); ctx.lineTo(120, 114); ctx.stroke();
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(92, 132); ctx.lineTo(128, 132); ctx.stroke();
      ctx.fillStyle = ink; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'right';
      ctx.fillText('−', 86, 118);
      ctx.fillStyle = '#dc2626'; ctx.fillText('+', 86, 136);
    }
    ctx.fillStyle = ink; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
    ctx.fillText(state.vSupply.toFixed(isFwd ? 2 : 1) + ' V', 60, 158);

    // Series Resistor R_s (top-left)
    ctx.fillStyle = dark ? '#111827' : '#fdfcf8';
    ctx.fillRect(210, 42, 110, 28);
    ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(212, 56);
    for (var z = 1; z < 10; z++) ctx.lineTo(212 + z * 10.5, 56 + (z % 2 === 0 ? -10 : 10));
    ctx.lineTo(318, 56);
    ctx.stroke();
    ctx.fillStyle = ink; ctx.font = 'bold 12px monospace';
    ctx.fillText('R_s = ' + state.Rs + ' Ω', 265, 32);

    // Ammeter (mA or µA) on top-center
    ctx.beginPath(); ctx.arc(460, 56, 26, 0, Math.PI * 2);
    ctx.fillStyle = dark ? '#1e293b' : '#ffffff'; ctx.fill();
    ctx.strokeStyle = wireCol; ctx.lineWidth = 2.8; ctx.stroke();
    ctx.fillStyle = ink; ctx.font = 'bold 14px monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText(isFwd ? 'mA' : 'µA', 460, 56);
    ctx.textBaseline = 'alphabetic';

    // p-n Junction Diode (top-right)
    ctx.fillStyle = dark ? '#111827' : '#fdfcf8';
    ctx.fillRect(610, 34, 80, 44);
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.moveTo(626, 36); ctx.lineTo(626, 76); ctx.lineTo(668, 56); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(670, 34); ctx.lineTo(670, 78); ctx.stroke();
    ctx.fillStyle = ink; ctx.font = 'bold 12px sans-serif';
    ctx.fillText(getDiode().name + (isFwd ? '  (p→n)' : '  (Reverse)'), 650, 26);

    // Voltmeter in parallel across diode
    ctx.strokeStyle = dark ? '#94a3b8' : '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(585, 56); ctx.lineTo(585, 134); ctx.lineTo(715, 134); ctx.lineTo(715, 56);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(650, 134, 24, 0, Math.PI * 2);
    ctx.fillStyle = dark ? '#1e293b' : '#ffffff'; ctx.fill();
    ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = ink; ctx.font = 'bold 14px monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText('V', 650, 134);
    ctx.textBaseline = 'alphabetic';

    // Current readout bottom-center
    var iTxt = isFwd
      ? 'I = ' + (sol.I * 1000).toFixed(2) + ' mA  (Majority Carriers)'
      : 'I = ' + (Math.abs(sol.I) * 1e6).toFixed(2) + ' µA  (Minority Leakage)';
    ctx.fillStyle = wireCol;
    ctx.font = 'bold 13px monospace';
    ctx.fillText(iTxt, 450, 224);
  }

  function drawDepletion(dt, sol) {
    var W = 900, H = 190;
    var ctx = resizeHiDPI(depCanvas, W, H);
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var isFwd = state.bias === 'fwd';
    var knee = getKneeEstimate();

    ctx.fillStyle = dark ? '#0f172a' : '#f8fafc';
    ctx.fillRect(0, 0, W, H);

    // P-type (left) & N-type (right) semiconductor slabs
    var sx = 110, sy = 36, sw = 680, sh = 112;
    var mid = sx + sw / 2;

    ctx.fillStyle = dark ? 'rgba(239,68,68,0.20)' : 'rgba(254,202,202,0.55)';
    ctx.fillRect(sx, sy, sw / 2, sh);
    ctx.fillStyle = dark ? 'rgba(59,130,246,0.20)' : 'rgba(191,219,254,0.55)';
    ctx.fillRect(mid, sy, sw / 2, sh);

    // Dynamic depletion width! Narrows in fwd bias, widens in rev bias!
    var depHalfW;
    if (isFwd) {
      depHalfW = clamp(62 * (1 - (sol.Vd / (knee * 1.15)) * 0.85), 10, 62);
    } else {
      depHalfW = clamp(62 + (Math.abs(sol.Vd) / 30) * 115, 62, 178);
    }

    ctx.fillStyle = dark ? 'rgba(148,163,184,0.28)' : 'rgba(203,213,225,0.85)';
    ctx.fillRect(mid - depHalfW, sy, depHalfW * 2, sh);
    ctx.strokeStyle = dark ? '#94a3b8' : '#64748b';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.6;
    ctx.strokeRect(mid - depHalfW, sy, depHalfW * 2, sh);
    ctx.setLineDash([]);

    // Outer slab border
    ctx.strokeStyle = dark ? '#475569' : '#334155';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(sx, sy, sw, sh);

    // Animate holes (+) and electrons (−)
    var flow = isFwd && sol.I > 0.0005 ? Math.min(2.2, 0.3 + sol.I * 65) : 0;
    carriers.forEach(function (c) {
      if (flow > 0) {
        if (c.side === 'p') {
          c.xNorm = (c.xNorm + dt * c.speed * flow) % 1;
        } else {
          c.xNorm = (c.xNorm - dt * c.speed * flow + 1) % 1;
        }
      }
      var x;
      if (flow > 0.15) {
        x = sx + 18 + c.xNorm * (sw - 36);
      } else if (c.side === 'p') {
        var maxP = mid - depHalfW - 14;
        x = sx + 16 + c.xNorm * Math.max(20, maxP - sx - 16);
      } else {
        var minN = mid + depHalfW + 14;
        x = minN + c.xNorm * Math.max(20, sx + sw - 16 - minN);
      }
      var y = sy + c.yNorm * sh + Math.sin(state.simTime * 4 + c.xNorm * 12) * 2.2;

      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fillStyle = c.side === 'p' ? '#dc2626' : '#2563eb';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.side === 'p' ? '+' : '−', x, y);
    });

    // Labels
    ctx.textBaseline = 'top';
    ctx.fillStyle = dark ? '#fca5a5' : '#b91c1c';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('p-type (Holes +)', sx + 8, 14);
    ctx.fillStyle = dark ? '#93c5fd' : '#1d4ed8';
    ctx.textAlign = 'right';
    ctx.fillText('n-type (Electrons −)', sx + sw - 8, 14);

    ctx.textAlign = 'center';
    ctx.fillStyle = dark ? '#e2e8f0' : '#1e293b';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(
      'Depletion Width W ∝ ' + (isFwd ? 'Narrowed (Fwd)' : 'Widened (Rev)'),
      mid, sy + sh + 12
    );
  }

  // Custom Split-Scale Quadrant I (mA) + Quadrant III (µA) I–V Plot
  function drawIVPlot(sol) {
    var W = 640, H = 360;
    var ctx = resizeHiDPI(ivCanvas, W, H);
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';

    ctx.fillStyle = dark ? '#111827' : '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // Origin placed so Quadrant I (top-right) and Quadrant III (bottom-left) both shine!
    var ox = 280, oy = 210;
    var q1W = 320, q1H = 175; // +V: 0..1.0 V, +I: 0..35 mA
    var q3W = 240, q3H = 120; // -V: 0..-30 V, -I: 0..-100 µA

    // Subtle millimeter grid
    ctx.strokeStyle = dark ? 'rgba(148,163,184,0.12)' : 'rgba(23,32,46,0.08)';
    ctx.lineWidth = 1;
    for (var gx = 40; gx <= 600; gx += 40) {
      ctx.beginPath(); ctx.moveTo(gx, 30); ctx.lineTo(gx, 330); ctx.stroke();
    }
    for (var gy = 30; gy <= 330; gy += 30) {
      ctx.beginPath(); ctx.moveTo(40, gy); ctx.lineTo(600, gy); ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = dark ? '#94a3b8' : '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(40, oy); ctx.lineTo(600, oy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ox, 30); ctx.lineTo(ox, 330); ctx.stroke();

    // Quadrant labels
    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = '#15803d'; ctx.textAlign = 'right';
    ctx.fillText('Q-I: Forward (+V, +mA)', 595, 44);
    ctx.fillStyle = '#b45309'; ctx.textAlign = 'left';
    ctx.fillText('Q-III: Reverse (−V, −µA)', 45, 322);

    // Axis ticks
    ctx.fillStyle = dark ? '#cbd5e1' : '#475569';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    [0.2, 0.4, 0.6, 0.8, 1.0].forEach(function (v) {
      var x = ox + (v / 1.0) * q1W;
      ctx.fillText(v.toFixed(1) + 'V', x, oy + 14);
    });
    [-10, -20, -30].forEach(function (v) {
      var x = ox + (v / 30) * q3W;
      ctx.fillText(String(v) + 'V', x, oy - 8);
    });
    ctx.textAlign = 'right';
    [10, 20, 30].forEach(function (mA) {
      var y = oy - (mA / 35) * q1H;
      ctx.fillText(mA + 'mA', ox - 6, y + 3);
    });
    ctx.textAlign = 'left';
    [-50, -100].forEach(function (uA) {
      var y = oy + (Math.abs(uA) / 100) * q3H;
      ctx.fillText(uA + 'µA', ox + 6, y + 3);
    });

    // Plot Theoretical Forward Shockley Curve (Q-I)
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    var started = false;
    for (var vf = 0; vf <= 1.0; vf += 0.01) {
      var iMa = shockleyForwardCurrent(vf) * 1000;
      if (iMa > 36) break;
      var px = ox + (vf / 1.0) * q1W;
      var py = oy - (iMa / 35) * q1H;
      if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Plot Theoretical Reverse Curve (Q-III)
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (var vr = 0; vr <= 30; vr += 0.5) {
      var sr = solveReverse(vr);
      var iUa = Math.min(105, Math.abs(sr.I) * 1e6);
      var rx = ox - (vr / 30) * q3W;
      var ry = oy + (iUa / 100) * q3H;
      if (vr === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
    }
    ctx.stroke();

    // Knee voltage marker V_γ
    var knee = getKneeEstimate();
    var kx = ox + (knee / 1.0) * q1W;
    ctx.save();
    ctx.strokeStyle = '#1d4ed8';
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(kx, oy); ctx.lineTo(kx, oy - 75); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#1d4ed8'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
    ctx.fillText('V_γ=' + knee.toFixed(2) + 'V', kx, oy - 82);
    ctx.restore();

    // Logged ObsTable points
    var rows = obsTable ? obsTable.getRows() : [];
    rows.forEach(function (r) {
      var x, y;
      if (r.bias === 'FWD') {
        x = ox + (clamp(r.Vd, 0, 1.0) / 1.0) * q1W;
        y = oy - (clamp(r.Ival, 0, 35) / 35) * q1H;
      } else {
        x = ox + (clamp(r.Vd, -30, 0) / 30) * q3W;
        y = oy + (clamp(Math.abs(r.Ival), 0, 100) / 100) * q3H;
      }
      ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#1d4ed8'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.stroke();
    });

    // Live operating-point glowing dot
    var lx, ly;
    if (state.bias === 'fwd') {
      lx = ox + (clamp(sol.Vd, 0, 1.0) / 1.0) * q1W;
      ly = oy - (clamp(sol.I * 1000, 0, 35) / 35) * q1H;
    } else {
      lx = ox + (clamp(sol.Vd, -30, 0) / 30) * q3W;
      ly = oy + (clamp(Math.abs(sol.I) * 1e6, 0, 100) / 100) * q3H;
    }
    ctx.beginPath(); ctx.arc(lx, ly, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = '#dc2626'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }

  // --------------------------------------------------------------------------
  // 5. UI Sync & ObsTable
  // --------------------------------------------------------------------------
  function updateUI(sol) {
    var isFwd = state.bias === 'fwd';
    $('biasBadge').textContent = isFwd ? 'FORWARD BIAS' : 'REVERSE BIAS';
    $('biasBadge').className = 'status-pill ' + (isFwd ? 'is-fwd' : 'is-rev');
    $('rangeBadge').textContent = isFwd ? '0–3 V | 0–50 mA' : '0–30 V | 0–100 µA';
    $('labelId').textContent = isFwd ? 'Current I (mA)' : 'Leakage I (µA)';
    $('liveSupply').textContent = (isFwd ? state.vSupply.toFixed(2) : '-' + state.vSupply.toFixed(1)) + ' V';
    $('tempReadout').textContent = state.T + ' K (' + (state.T - 273) + ' °C)';
    $('kneeBadge').textContent = 'V_γ ≈ ' + getKneeEstimate().toFixed(2) + ' V';

    $('statVd').textContent = sol.Vd.toFixed(2) + ' V';
    $('statId').textContent = isFwd
      ? (sol.I * 1000).toFixed(2) + ' mA'
      : (sol.I * 1e6).toFixed(2) + ' µA';
    $('statRstatic').textContent = sol.rStatic !== null
      ? (sol.rStatic >= 1000 ? (sol.rStatic / 1000).toFixed(1) + ' kΩ' : sol.rStatic.toFixed(0) + ' Ω')
      : '—';
    $('statRd').textContent = sol.rDyn !== null ? sol.rDyn.toFixed(1) + ' Ω' : '—';

    $('breakdownBanner').classList.toggle('hidden', !sol.breakdown);
    renderGuide();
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

  function applyLanguage() {
    var lang = (window.LabShell && window.LabShell.getState().lang) || 'en';
    var els = document.querySelectorAll('[data-en][data-hi]');
    for (var i = 0; i < els.length; i++) {
      els[i].textContent = lang === 'hi' ? els[i].getAttribute('data-hi') : els[i].getAttribute('data-en');
    }
    var ul = $('precautionsList');
    ul.innerHTML = '';
    (PRECAUTIONS[lang] || PRECAUTIONS.en).forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      ul.appendChild(li);
    });
    if (vivaDrawer && vivaDrawer.setLanguage) vivaDrawer.setLanguage(lang);
    renderGuide();
  }

  function initObsTable() {
    obsTable = window.ObsTable.create('#obsTableMount', {
      caption: 'p-n Junction Diode I–V Observations',
      exportFilename: 'phy-b09-diode-iv.csv',
      columns: [
        { key: 'bias', label: 'Bias' },
        { key: 'Vd', label: 'V_d', unit: 'V', format: function (v) { return Number(v).toFixed(2); } },
        { key: 'Idisp', label: 'I (mA/µA)' },
        { key: 'rStatic', label: 'R_static', unit: 'Ω', format: function (v) { return v !== null ? Number(v).toFixed(0) : '—'; } },
        { key: 'rDyn', label: 'r_d', unit: 'Ω', format: function (v) { return v !== null ? Number(v).toFixed(1) : '—'; } }
      ],
      onChange: function (rows) {
        $('readingCountBadge').textContent = rows.length + (rows.length === 1 ? ' reading' : ' readings');
        var fwdN = rows.filter(function (r) { return r.bias === 'FWD'; }).length;
        var revN = rows.filter(function (r) { return r.bias === 'REV'; }).length;
        if (rows.length >= 1 && window.LabShell) window.LabShell.markPracticed();
        if (fwdN >= 3) state.done.knee = true;
        if (revN >= 1) state.done.both = true;
        if (fwdN >= 3 && revN >= 1 && window.LabShell) window.LabShell.markMastered();
        renderGuide();
      }
    });
  }

  function setBias(mode) {
    state.bias = mode === 'rev' ? 'rev' : 'fwd';
    $('btnBiasFwd').classList.toggle('is-active', state.bias === 'fwd');
    $('btnBiasRev').classList.toggle('is-active', state.bias === 'rev');
    var sl = $('supplySlider');
    if (state.bias === 'fwd') {
      sl.max = '3'; sl.step = '0.01';
      state.vSupply = Math.min(state.vSupply, 3);
      $('btnStepBigNeg').textContent = '−0.1 V';
      $('btnStepSmNeg').textContent = '−0.02 V';
      $('btnStepSmPos').textContent = '+0.02 V';
      $('btnStepBigPos').textContent = '+0.1 V';
    } else {
      state.done.rev = true;
      sl.max = '30'; sl.step = '0.5';
      state.vSupply = 5.0;
      $('btnStepBigNeg').textContent = '−2 V';
      $('btnStepSmNeg').textContent = '−0.5 V';
      $('btnStepSmPos').textContent = '+0.5 V';
      $('btnStepBigPos').textContent = '+2 V';
    }
    sl.value = String(state.vSupply);
    if (window.LabShell) window.LabShell.playSound('click');
    stepFrame(0);
  }

  function stepSupply(delta) {
    var maxV = state.bias === 'fwd' ? 3.0 : 30.0;
    state.vSupply = clamp(Math.round((state.vSupply + delta) * 100) / 100, 0, maxV);
    $('supplySlider').value = String(state.vSupply);
    if (state.bias === 'fwd') state.done.fwd = true;
    stepFrame(0);
  }

  var lastSol = solveOperatingPoint();
  function stepFrame(dt) {
    state.simTime += dt;
    lastSol = solveOperatingPoint();
    drawCircuit(lastSol);
    drawDepletion(dt, lastSol);
    drawIVPlot(lastSol);
    updateUI(lastSol);
  }

  function animate(now) {
    if (!state.lastFrame) state.lastFrame = now;
    var dt = Math.min(0.05, (now - state.lastFrame) / 1000);
    state.lastFrame = now;
    stepFrame(dt);
    requestAnimationFrame(animate);
  }

  // Events
  $('btnBiasFwd').addEventListener('click', function () { setBias('fwd'); });
  $('btnBiasRev').addEventListener('click', function () { setBias('rev'); });
  $('diodeSelect').addEventListener('change', function (e) { state.diodeId = e.target.value; stepFrame(0); });
  $('rsSelect').addEventListener('change', function (e) { state.Rs = parseFloat(e.target.value); stepFrame(0); });
  $('btnNoise').addEventListener('click', function () {
    state.noiseEnabled = !state.noiseEnabled;
    $('btnNoise').setAttribute('aria-pressed', String(state.noiseEnabled));
    stepFrame(0);
  });
  $('supplySlider').addEventListener('input', function (e) {
    state.vSupply = parseFloat(e.target.value);
    if (state.bias === 'fwd') state.done.fwd = true;
    stepFrame(0);
  });
  $('tempSlider').addEventListener('input', function (e) {
    state.T = parseInt(e.target.value, 10);
    stepFrame(0);
  });

  $('btnStepBigNeg').addEventListener('click', function () { stepSupply(state.bias === 'fwd' ? -0.1 : -2); });
  $('btnStepSmNeg').addEventListener('click', function () { stepSupply(state.bias === 'fwd' ? -0.02 : -0.5); });
  $('btnStepSmPos').addEventListener('click', function () { stepSupply(state.bias === 'fwd' ? 0.02 : 0.5); });
  $('btnStepBigPos').addEventListener('click', function () { stepSupply(state.bias === 'fwd' ? 0.1 : 2); });

  $('btnLogReading').addEventListener('click', function () {
    var sol = solveOperatingPoint();
    var isFwd = state.bias === 'fwd';
    obsTable.addRow({
      bias: isFwd ? 'FWD' : 'REV',
      Vd: sol.Vd,
      Ival: isFwd ? sol.I * 1000 : sol.I * 1e6,
      Idisp: isFwd ? (sol.I * 1000).toFixed(2) + ' mA' : (sol.I * 1e6).toFixed(2) + ' µA',
      rStatic: sol.rStatic,
      rDyn: sol.rDyn
    });
    if (window.LabShell) window.LabShell.playSound('log');
  });

  $('btnAutoSweep').addEventListener('click', function () {
    var isFwd = state.bias === 'fwd';
    var pts = isFwd ? [0.2, 0.4, 0.6, 0.8, 1.2, 1.8] : [2, 6, 12, 16];
    pts.forEach(function (v) {
      var sol = isFwd ? solveForward(v, state.Rs) : solveReverse(v);
      obsTable.addRow({
        bias: isFwd ? 'FWD' : 'REV',
        Vd: sol.Vd,
        Ival: isFwd ? sol.I * 1000 : sol.I * 1e6,
        Idisp: isFwd ? (sol.I * 1000).toFixed(2) + ' mA' : (sol.I * 1e6).toFixed(2) + ' µA',
        rStatic: Math.abs(sol.I) > 1e-9 ? Math.abs(sol.Vd / sol.I) : null,
        rDyn: null
      });
    });
    if (window.LabShell) window.LabShell.toast('Auto-swept ' + pts.length + ' points!', 'success');
  });

  $('btnOpenViva').addEventListener('click', function () { if (vivaDrawer) vivaDrawer.open(); });
  $('btnOpenRecord').addEventListener('click', function () {
    var graphDataUrl = null;
    try { graphDataUrl = ivCanvas.toDataURL('image/png'); } catch (_) {}
    window.RecordExporter.open({
      practicalId: PRACTICAL_ID,
      title: 'p-n Junction Diode: I–V Characteristic Curve (Forward & Reverse Bias)',
      aim: 'To draw the I–V characteristic curve of a ' + getDiode().name + ' p-n junction diode in forward and reverse bias.',
      apparatus: [getDiode().name + ' p-n junction diode', 'Variable DC power supply (0–3 V / 0–30 V)', 'Series resistor R_s = ' + state.Rs + ' Ω', 'Milliammeter (mA), Microammeter (µA), Voltmeter (V)'],
      formula: 'I = I_s (exp(V_d / ηV_T) − 1)  |  r_d = ΔV / ΔI  |  Knee V_γ ≈ ' + getKneeEstimate().toFixed(2) + ' V',
      observationTableHtml: obsTable.toHTMLTable(),
      graphDataUrl: graphDataUrl,
      graphCaption: 'Combined Quadrant I (mA) and Quadrant III (µA) I–V characteristic curve',
      resultHtml: '<p>The knee voltage of ' + getDiode().name + ' is found to be approximately <strong>' + getKneeEstimate().toFixed(2) + ' V</strong> at T = ' + state.T + ' K.</p>',
      precautions: PRECAUTIONS.en
    });
  });

  function boot() {
    window.LabShell.init({
      practicalId: PRACTICAL_ID,
      code: 'PHY-B9',
      title: 'p-n Junction Diode I–V Characteristics',
      subject: 'Physics',
      onStateChange: function () { applyLanguage(); stepFrame(0); }
    });
    vivaDrawer = window.VivaDrawer.create({
      title: 'PHY-B9 Viva Voce — External Examiner',
      questions: VIVA_QUESTIONS
    });
    initObsTable();
    applyLanguage();
    requestAnimationFrame(animate);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
