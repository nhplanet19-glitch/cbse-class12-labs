/* ============================================================================
   PHY-A6 — Frequency of AC Mains Using a Sonometer
   Wave 1 Virtual Practical Lab | Real Standing-Wave & Lorentzian Resonance Physics
   Integrates: LabShell, ObsTable, PlotEngine, VivaDrawer, RecordExporter
   ============================================================================ */
(function () {
  'use strict';

  var PRACTICAL_ID = 'phy-a06';
  var G = 9.8; // m/s^2

  // --------------------------------------------------------------------------
  // 1. Physics Constants, Wire Database & Verified CBSE Viva Q&As
  // --------------------------------------------------------------------------
  var WIRES = {
    soft_iron: {
      id: 'soft_iron',
      name: 'Soft Iron (SWG 22)',
      d_mm: 0.71,
      rho: 7870,        // kg/m^3
      magnetic: true,
      color: '#52525b'
    },
    heavy_iron: {
      id: 'heavy_iron',
      name: 'Heavy Iron (SWG 20)',
      d_mm: 0.91,
      rho: 7870,
      magnetic: true,
      color: '#3f3f46'
    },
    brass: {
      id: 'brass',
      name: 'Brass (SWG 22)',
      d_mm: 0.71,
      rho: 8500,
      magnetic: false,
      color: '#ca8a04'
    }
  };

  Object.keys(WIRES).forEach(function (k) {
    var w = WIRES[k];
    var d_m = w.d_mm * 1e-3;
    w.m = w.rho * Math.PI * d_m * d_m / 4; // kg/m
  });

  var MASS_OPTIONS = [0.5, 1.0, 1.5, 2.0, 2.5];

  var VIVA_QUESTIONS = [
    {
      tag: 'Formula',
      q: 'Why does the electromagnet formula have 1/(4l) instead of 1/(2l)?',
      qHi: 'Electromagnet formula mein 1/(2l) ke bajaye 1/(4l) kyun hota hai?',
      a: 'Because an electromagnet attracts the soft-iron/steel wire twice in each complete AC cycle (during both positive and negative half-cycles). Thus the wire vibrates at f_wire = 2f_AC, giving f_AC = (1/4l)√(T/m).',
      aHi: 'Kyunki electromagnet ek poore AC cycle mein do baar (positive aur negative dono half-cycles mein) magnetic wire ko kheenchta hai. Isliye wire 2f_AC par vibrate karta hai aur f_AC = (1/4l)√(T/m) aata hai.'
    },
    {
      tag: 'Setup 2',
      q: 'When do we use the formula f_AC = (1/2l)√(T/m) with AC mains?',
      qHi: 'AC mains ke saath f_AC = (1/2l)√(T/m) formula kab use hota hai?',
      a: 'When low-voltage AC is passed directly through a non-magnetic wire placed between the poles of a permanent horseshoe magnet. The Lorentz force alternates once per AC cycle, so f_wire = f_AC.',
      aHi: 'Jab step-down AC ko seedhe non-magnetic wire se pass karke permanent horseshoe magnet ke beech rakha jaata hai. Lorentz force cycle mein ek baar badalta hai, isliye f_wire = f_AC hota hai.'
    },
    {
      tag: 'Standard Value',
      q: 'What is the standard frequency of AC mains in India (and the US)?',
      qHi: 'India (aur US) mein AC mains ki standard frequency kya hoti hai?',
      a: '50 Hz in India (and 60 Hz in the US).',
      aHi: 'India mein 50 Hz (aur US mein 60 Hz) hoti hai.'
    },
    {
      tag: 'Principle',
      q: 'What is resonance in the sonometer experiment?',
      qHi: 'Sonometer experiment mein resonance kya hota hai?',
      a: 'Resonance occurs when the natural fundamental frequency of the stretched wire matches the driving frequency of the periodic magnetic force, producing maximum vibration amplitude and throwing off the paper rider.',
      aHi: 'Jab kheenche hue wire ki natural fundamental frequency driving magnetic force ki frequency ke barabar ho jaati hai, tab amplitude maximum ho jaata hai aur paper rider uchhalkar gir jaata hai.'
    },
    {
      tag: 'Materials',
      q: 'Why should a non-magnetic wire like brass not be used with an electromagnet alone?',
      qHi: 'Brass jaise non-magnetic wire ko akela electromagnet ke saath kyun use nahi karte?',
      a: 'An electromagnet attracts only ferromagnetic materials like soft iron or steel. For a brass wire, AC must pass through the wire inside a permanent magnet field so Lorentz force drives it.',
      aHi: 'Electromagnet sirf ferromagnetic wire (iron/steel) ko kheenchta hai. Brass wire ke liye usmein AC bhejkar permanent magnet ke field mein rakhna padta hai.'
    },
    {
      tag: 'Proportionality',
      q: 'What happens to the resonating length if the tension T is quadrupled?',
      qHi: 'Agar tension T ko 4 guna kar diya jaye to resonating length par kya asar padega?',
      a: 'Since l ∝ √T for a constant frequency and wire, quadrupling the tension doubles the resonating length (l² vs T is a straight line through the origin).',
      aHi: 'Kyunki l ∝ √T hota hai, tension 4 guna karne par resonating length double ho jaati hai (l² vs T origin se jaane wali seedhi line hai).'
    },
    {
      tag: 'Units',
      q: 'What is the SI unit of linear mass density m?',
      qHi: 'Linear mass density m ki SI unit kya hai?',
      a: 'kg/m (kilograms per metre), equal to ρ × πd²/4.',
      aHi: 'kg/m (kilogram per metre), jo ρ × πd²/4 ke barabar hoti hai.'
    }
  ];

  var GUIDE_STEPS = [
    {
      id: 'setup',
      en: 'Select Electromagnet (1/4l) with Soft Iron wire, or Horseshoe Magnet (1/2l) setup.',
      hi: 'Electromagnet (1/4l) aur Soft Iron wire, ya Horseshoe Magnet (1/2l) setup chunein.'
    },
    {
      id: 'mass',
      en: 'Hang a slotted brass weight M (0.5–2.5 kg) to set tension T = Mg.',
      hi: 'Tension T = Mg set karne ke liye slotted weight M (0.5–2.5 kg) latkayein.'
    },
    {
      id: 'res',
      en: 'Slide the two knife-edge bridges until the yellow paper rider hops & flies off.',
      hi: 'Dono knife-edge bridges ko tab tak slide karein jab tak peela paper rider gir jaye.'
    },
    {
      id: 'capture',
      en: 'Capture l₁ (increasing), place a new rider, capture l₂ (decreasing), and log the row.',
      hi: 'Badhte hue l₁ capture karein, naya rider rakhein, ghatte hue l₂ capture karke row log karein.'
    },
    {
      id: 'graph',
      en: 'Log at least 3 different masses to verify the straight-line l² vs T graph.',
      hi: 'Kam se kam 3 alag masses log karke l² vs T seedhi line verify karein.'
    }
  ];

  var PRECAUTIONS = {
    en: [
      'Always use a step-down transformer (6 V AC); never connect raw 230 V mains directly to the coil or wire.',
      'Place the folded V-shaped paper rider exactly at the midpoint between the two knife-edge bridges.',
      'Ensure the brass pulley is well-oiled and frictionless so the tension T equals Mg.',
      'Measure the resonating length between the inner sharp edges of the wooden bridges.',
      'Record both increasing (l₁) and decreasing (l₂) resonating lengths for every load and take their mean.'
    ],
    hi: [
      'Hamesha 6 V AC step-down transformer use karein; direct 230 V mains kabhi na jodein.',
      'Fold kiye hue V-shape paper rider ko dono bridges ke bilkul beech (midpoint) mein rakhein.',
      'Ensure karein ki pulley frictionless ho taaki wire mein tension T = Mg ke barabar rahe.',
      'Resonating length dono wooden bridges ke andar waale sharp edges ke beech naapein.',
      'Har mass ke liye increasing (l₁) aur decreasing (l₂) dono length note karke unka mean lein.'
    ]
  };

  // --------------------------------------------------------------------------
  // 2. Simulation State
  // --------------------------------------------------------------------------
  var state = {
    setup: 'em',             // 'em' (electromagnet 1/4l) | 'pm' (horseshoe magnet 1/2l)
    acPreset: '50',          // '50' | '60' | 'unknown'
    unknownFreq: round2(45 + Math.random() * 20),
    wireId: 'soft_iron',
    massKg: 1.0,
    noiseEnabled: false,
    humEnabled: false,
    noiseFactor: 1.0,        // updated per load/reset when noise is enabled

    // Bridges on 0..100 cm scale
    x1: 36.0,
    x2: 64.0,
    draggingBridge: null,    // 'left' | 'right' | null

    // Paper rider ballistic physics
    rider: {
      state: 'seated',       // 'seated' | 'hopping' | 'flying' | 'fallen'
      xCm: 50.0,
      yOff: 0,               // px upward offset from wire
      vx: 0,
      vy: 0,
      angle: 0,
      vAngle: 0,
      jitter: 0
    },

    // Captured lengths for current mass
    capturedL1: null,
    capturedL2: null,

    // Active plot tab
    plotMode: 'l2_T',        // 'l2_T' | 'l_sqrtT'

    // Guide progress flags
    done: {
      setup: false,
      mass: false,
      res: false,
      capture: false,
      graph: false
    },

    // Animation
    simTime: 0,
    lastFrame: 0,
    ampNorm: 0,              // 0..1 smoothed Lorentzian response
    resReachedOnce: false
  };

  // Web Audio hum nodes (created lazily on user interaction)
  var humAudio = {
    ctx: null,
    osc1: null,
    osc2: null,
    gain: null,
    active: false
  };

  // Component instances
  var obsTable = null;
  var plotInstance = null;
  var vivaDrawer = null;

  // DOM refs
  var $ = function (id) { return document.getElementById(id); };
  var sonoCanvas = $('sonometerCanvas');
  var sonoCtx = sonoCanvas.getContext('2d');
  var resCanvas = $('resonanceCanvas');
  var resCtx = resCanvas.getContext('2d');

  // Canvas layout metrics (updated on render for accurate pointer mapping)
  var layout = {
    scaleX0: 110,
    scaleX1: 790,
    wireY: 205,
    boxTop: 215,
    boxBottom: 315,
    scaleY: 280
  };

  // --------------------------------------------------------------------------
  // 3. Physics Helpers
  // --------------------------------------------------------------------------
  function round2(v) { return Math.round(v * 100) / 100; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function getWire() {
    return WIRES[state.wireId] || WIRES.soft_iron;
  }

  function getTrueFreqAC() {
    if (state.acPreset === '50') return 50.0;
    if (state.acPreset === '60') return 60.0;
    return state.unknownFreq;
  }

  function getDriveFreq() {
    var fAC = getTrueFreqAC();
    return state.setup === 'em' ? 2 * fAC : fAC;
  }

  function getTension() {
    return state.massKg * G;
  }

  function isWireBlocked() {
    return state.setup === 'em' && !getWire().magnetic;
  }

  function getLengthCm() {
    return Math.max(1.0, state.x2 - state.x1);
  }

  function getWireNaturalFreq(lengthCm) {
    var l_m = Math.max(0.01, lengthCm / 100);
    var T = getTension();
    var m = getWire().m;
    return (1 / (2 * l_m)) * Math.sqrt(T / m);
  }

  function computeFreqFromLength(lengthCm) {
    var fWire = getWireNaturalFreq(lengthCm);
    return state.setup === 'em' ? fWire / 2 : fWire;
  }

  function getResonanceLengthCm() {
    var fDrive = getDriveFreq();
    var T = getTension();
    var m = getWire().m;
    var l_m = (1 / (2 * fDrive)) * Math.sqrt(T / m);
    var factor = state.noiseEnabled ? state.noiseFactor : 1.0;
    return l_m * 100 * factor;
  }

  function computeLorentzian(lengthCm) {
    if (isWireBlocked()) return 0;
    var fDrive = getDriveFreq();
    var lRes = getResonanceLengthCm();
    // Compute effective frequency relative to noisy lRes
    var fWire = fDrive * (lRes / Math.max(1, lengthCm));
    var gamma = state.setup === 'em' ? 3.2 : 1.6; // Hz half-width (sharp realistic peak)
    var ratio = (fWire - fDrive) / gamma;
    return 1 / Math.sqrt(1 + ratio * ratio);
  }

  function regenerateNoise() {
    if (!state.noiseEnabled) {
      state.noiseFactor = 1.0;
    } else {
      state.noiseFactor = 1 + (Math.random() * 2 - 1) * 0.01; // ±1.0%
    }
  }

  function setBridgesCentered(newLenCm) {
    var target = clamp(newLenCm, 8.0, 96.0);
    var mid = (state.x1 + state.x2) / 2;
    var x1 = mid - target / 2;
    var x2 = mid + target / 2;
    if (x1 < 2.0) { x1 = 2.0; x2 = Math.min(98.0, 2.0 + target); }
    if (x2 > 98.0) { x2 = 98.0; x1 = Math.max(2.0, 98.0 - target); }
    state.x1 = Math.round(x1 * 10) / 10;
    state.x2 = Math.round(x2 * 10) / 10;
    if (state.rider.state === 'seated' || state.rider.state === 'hopping') {
      state.rider.xCm = (state.x1 + state.x2) / 2;
    }
    updateReadouts();
  }

  function resetRider() {
    state.rider.state = 'seated';
    state.rider.xCm = (state.x1 + state.x2) / 2;
    state.rider.yOff = 0;
    state.rider.vx = 0;
    state.rider.vy = 0;
    state.rider.angle = 0;
    state.rider.vAngle = 0;
    state.rider.jitter = 0;
    updateReadouts();
  }

  // --------------------------------------------------------------------------
  // 4. Optional Subtle Web Audio Resonance Hum
  // --------------------------------------------------------------------------
  function ensureHumAudio() {
    if (humAudio.active) return true;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      var ctx = new AC();
      var osc1 = ctx.createOscillator();
      var osc2 = ctx.createOscillator();
      var gain = ctx.createGain();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.value = getDriveFreq();
      osc2.frequency.value = getDriveFreq() * 2;
      gain.gain.value = 0.0001;
      var g2 = ctx.createGain();
      g2.gain.value = 0.18;
      osc1.connect(gain);
      osc2.connect(g2);
      g2.connect(gain);
      gain.connect(ctx.destination);
      osc1.start();
      osc2.start();
      humAudio.ctx = ctx;
      humAudio.osc1 = osc1;
      humAudio.osc2 = osc2;
      humAudio.gain = gain;
      humAudio.active = true;
      return true;
    } catch (_) {
      return false;
    }
  }

  function updateHumAudio(amp) {
    if (!humAudio.active || !humAudio.ctx || !humAudio.gain) return;
    var muted = window.LabShell && window.LabShell.getState().muted;
    var shouldPlay = state.humEnabled && !muted && !isWireBlocked();
    var now = humAudio.ctx.currentTime;
    if (shouldPlay) {
      if (humAudio.ctx.state === 'suspended') humAudio.ctx.resume().catch(function () {});
      var f = getDriveFreq();
      humAudio.osc1.frequency.setTargetAtTime(f, now, 0.04);
      humAudio.osc2.frequency.setTargetAtTime(f * 2, now, 0.04);
      var targetVol = 0.005 + Math.pow(amp, 2.2) * 0.055;
      humAudio.gain.gain.setTargetAtTime(targetVol, now, 0.06);
    } else {
      humAudio.gain.gain.setTargetAtTime(0.0001, now, 0.06);
    }
  }

  // --------------------------------------------------------------------------
  // 5. Canvas Rendering: High-DPI Sonometer Apparatus
  // --------------------------------------------------------------------------
  function resizeCanvasHiDPI(canvas, logicalW, logicalH) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(logicalW * 0.5, rect.width || logicalW);
    var h = w * (logicalH / logicalW);
    var pw = Math.round(w * dpr);
    var ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(pw / logicalW, 0, 0, ph / logicalH, 0, 0);
    return ctx;
  }

  function cmToX(cm) {
    return layout.scaleX0 + (cm / 100) * (layout.scaleX1 - layout.scaleX0);
  }

  function xToCm(x) {
    return ((x - layout.scaleX0) / (layout.scaleX1 - layout.scaleX0)) * 100;
  }

  function drawSonometer() {
    var W = 960;
    var H = 460;
    var ctx = resizeCanvasHiDPI(sonoCanvas, W, H);
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';

    // Background bench
    var bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    if (dark) {
      bgGrad.addColorStop(0, '#131a24');
      bgGrad.addColorStop(1, '#0d131b');
    } else {
      bgGrad.addColorStop(0, '#f8f6f1');
      bgGrad.addColorStop(1, '#ede8dc');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle tabletop line
    ctx.fillStyle = dark ? '#1f2937' : '#d6cec0';
    ctx.fillRect(0, 326, W, 134);
    ctx.strokeStyle = dark ? '#334155' : '#b8ad99';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 326);
    ctx.lineTo(W, 326);
    ctx.stroke();

    // Update layout constants
    layout.scaleX0 = 100;
    layout.scaleX1 = 770;
    layout.wireY = 198;
    layout.boxTop = 224;
    layout.boxBottom = 326;
    layout.scaleY = 248;

    // 1. Hollow Wooden Sonometer Sound Box
    var bx = 56, bw = 760, by = layout.boxTop, bh = layout.boxBottom - layout.boxTop;
    var woodGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
    woodGrad.addColorStop(0, dark ? '#8c5a2b' : '#c68d52');
    woodGrad.addColorStop(0.5, dark ? '#71461f' : '#a87039');
    woodGrad.addColorStop(1, dark ? '#563315' : '#855326');
    ctx.fillStyle = woodGrad;
    ctx.strokeStyle = '#3e230d';
    ctx.lineWidth = 2.5;
    roundRect(ctx, bx, by, bw, bh, 6);
    ctx.fill();
    ctx.stroke();

    // Top bevel highlight
    ctx.fillStyle = dark ? 'rgba(255,220,170,0.12)' : 'rgba(255,245,220,0.35)';
    ctx.fillRect(bx + 3, by + 2, bw - 6, 8);

    // Subtle wood grain lines
    ctx.strokeStyle = 'rgba(62, 35, 13, 0.16)';
    ctx.lineWidth = 1;
    for (var gy = by + 18; gy < by + bh - 8; gy += 14) {
      ctx.beginPath();
      ctx.moveTo(bx + 12, gy);
      ctx.bezierCurveTo(bx + 240, gy + 3, bx + 500, gy - 3, bx + bw - 12, gy);
      ctx.stroke();
    }

    // Two Acoustic Sound Holes (below scale)
    [255, 615].forEach(function (hx) {
      ctx.beginPath();
      ctx.arc(hx, by + 76, 17, 0, Math.PI * 2);
      ctx.fillStyle = dark ? '#1a0f08' : '#2e190b';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#d4a644';
      ctx.stroke();
    });

    // 2. Engraved 0–100 cm Metre Scale strip along the wooden box
    var sx0 = layout.scaleX0, sx1 = layout.scaleX1, sy = layout.scaleY;
    ctx.fillStyle = '#f5eedc';
    ctx.strokeStyle = '#8b7355';
    ctx.lineWidth = 1.2;
    ctx.fillRect(sx0 - 10, sy - 14, (sx1 - sx0) + 20, 30);
    ctx.strokeRect(sx0 - 10, sy - 14, (sx1 - sx0) + 20, 30);

    ctx.strokeStyle = '#1f2937';
    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (var cm = 0; cm <= 100; cm += 1) {
      var tx = cmToX(cm);
      var tickH = (cm % 10 === 0) ? 11 : (cm % 5 === 0) ? 8 : 4;
      ctx.lineWidth = (cm % 10 === 0) ? 1.4 : 0.8;
      ctx.beginPath();
      ctx.moveTo(tx, sy - 14);
      ctx.lineTo(tx, sy - 14 + tickH);
      ctx.stroke();
      if (cm % 10 === 0) {
        ctx.fillText(String(cm), tx, sy - 1);
      }
    }
    ctx.font = 'bold 10px sans-serif';
    ctx.fillStyle = '#5c4b37';
    ctx.fillText('METRE SCALE (cm)', (sx0 + sx1) / 2, by + 76);

    // 3. Left Brass Anchor Peg
    ctx.fillStyle = '#b45309';
    ctx.fillRect(68, layout.wireY - 8, 16, 36);
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(76, layout.wireY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 4. Right Brass Pulley & Support Bracket
    var pulX = 836, pulY = layout.wireY + 20;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(808, pulY - 6, 34, 28);
    ctx.beginPath();
    ctx.arc(pulX, pulY, 22, 0, Math.PI * 2);
    var pGrad = ctx.createRadialGradient(pulX - 5, pulY - 5, 3, pulX, pulY, 22);
    pGrad.addColorStop(0, '#fde68a');
    pGrad.addColorStop(0.7, '#d4a644');
    pGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = pGrad;
    ctx.fill();
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pulX, pulY, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#451a03';
    ctx.fill();

    // 5. Slotted Hanging Brass Weights (M)
    var hangerX = pulX + 22;
    var hangerTop = pulY;
    var hangerBottom = 352;
    ctx.strokeStyle = getWire().color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(hangerX, hangerTop);
    ctx.lineTo(hangerX, hangerBottom);
    ctx.stroke();

    // Base pan
    ctx.fillStyle = '#b45309';
    roundRect(ctx, hangerX - 28, hangerBottom + 44, 56, 8, 3);
    ctx.fill();
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Stem
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(hangerX - 3, hangerBottom - 4, 6, 50);

    // Draw one brass disc per 0.5 kg
    var numDiscs = Math.round(state.massKg / 0.5);
    for (var d = 0; d < numDiscs; d++) {
      var dy = hangerBottom + 36 - d * 9;
      var wGrad = ctx.createLinearGradient(hangerX - 24, dy, hangerX + 24, dy);
      wGrad.addColorStop(0, '#a16207');
      wGrad.addColorStop(0.4, '#facc15');
      wGrad.addColorStop(1, '#854d0e');
      ctx.fillStyle = wGrad;
      roundRect(ctx, hangerX - 24, dy, 48, 8, 2);
      ctx.fill();
      ctx.strokeStyle = '#5c3408';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.fillStyle = dark ? '#fde68a' : '#78350f';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('M = ' + state.massKg.toFixed(1) + ' kg', hangerX, hangerBottom + 58);
    ctx.fillStyle = dark ? '#94a3b8' : '#475569';
    ctx.font = '11px monospace';
    ctx.fillText('T = ' + getTension().toFixed(2) + ' N', hangerX, hangerBottom + 74);

    // 6. Step-Down 6 V AC Transformer Supply Badge (top-left)
    drawTransformerBox(ctx, 32, 24, dark);

    // 7. Magnet / Electromagnet positioned at midpoint between bridges
    var bx1 = cmToX(state.x1);
    var bx2 = cmToX(state.x2);
    var midX = (bx1 + bx2) / 2;
    if (state.setup === 'em') {
      drawElectromagnet(ctx, midX, layout.wireY, dark);
    } else {
      drawHorseshoeMagnet(ctx, midX, layout.wireY, dark);
    }

    // 8. Wire Segments (Left fixed, Vibrating center, Right over pulley)
    var wireColor = getWire().color;
    // Left taut segment
    ctx.strokeStyle = wireColor;
    ctx.lineWidth = state.wireId === 'heavy_iron' ? 3.2 : 2.4;
    ctx.beginPath();
    ctx.moveTo(76, layout.wireY);
    ctx.lineTo(bx1, layout.wireY);
    ctx.stroke();

    // Right taut segment over pulley
    ctx.beginPath();
    ctx.moveTo(bx2, layout.wireY);
    ctx.lineTo(pulX, layout.wireY - 2);
    ctx.stroke();

    // Center VIBRATING STANDING WAVE segment between x1 and x2
    var ampPx = 1.5 + state.ampNorm * 28.0; // max half-amplitude ~29.5 px
    if (isWireBlocked()) ampPx = 0;

    // Show faint blur envelope when vibrating noticeably
    var visualFreq = state.setup === 'em' ? 22 : 16; // pleasant visual oscillation rate
    var phase = Math.sin(state.simTime * visualFreq);
    if (ampPx > 3.5) {
      ctx.save();
      ctx.fillStyle = state.ampNorm > 0.78
        ? 'rgba(22, 163, 74, 0.16)'
        : 'rgba(29, 78, 216, 0.12)';
      ctx.beginPath();
      for (var i = 0; i <= 40; i++) {
        var u = i / 40;
        var px = bx1 + u * (bx2 - bx1);
        var py = layout.wireY - ampPx * Math.sin(Math.PI * u);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      for (var j = 40; j >= 0; j--) {
        var u2 = j / 40;
        var px2 = bx1 + u2 * (bx2 - bx1);
        var py2 = layout.wireY + ampPx * Math.sin(Math.PI * u2);
        ctx.lineTo(px2, py2);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Active crisp vibrating string
    ctx.strokeStyle = state.ampNorm > 0.8 ? '#15803d' : wireColor;
    ctx.lineWidth = state.wireId === 'heavy_iron' ? 3.2 : 2.5;
    ctx.beginPath();
    for (var s = 0; s <= 48; s++) {
      var su = s / 48;
      var sx = bx1 + su * (bx2 - bx1);
      var syWave = layout.wireY + phase * ampPx * Math.sin(Math.PI * su);
      if (s === 0) ctx.moveTo(sx, syWave); else ctx.lineTo(sx, syWave);
    }
    ctx.stroke();

    // 9. Two Draggable Wooden Knife-Edge Bridges
    drawBridge(ctx, bx1, 'B₁', state.x1, state.draggingBridge === 'left', dark);
    drawBridge(ctx, bx2, 'B₂', state.x2, state.draggingBridge === 'right', dark);

    // 10. Vibrating Length Dimension Arrow
    drawLengthBracket(ctx, bx1, bx2, layout.wireY - 46, getLengthCm(), dark);

    // 11. Folded Yellow V-Shaped Paper Rider
    drawPaperRider(ctx, phase, ampPx);

    // 12. AC Current status tag on bottom-left of bench
    ctx.fillStyle = dark ? '#94a3b8' : '#475569';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    var presetText = state.acPreset === 'unknown'
      ? 'AC Mains: Hidden Unknown (45–65 Hz)'
      : 'AC Mains: ' + getTrueFreqAC().toFixed(0) + ' Hz';
    ctx.fillText(presetText, 56, 344);
    ctx.font = '11px monospace';
    ctx.fillText(
      state.setup === 'em'
        ? 'Mode: Electromagnet (2 pulls/cycle → f_AC = (1/4l)√(T/m))'
        : 'Mode: Horseshoe Magnet + AC Wire (1 cycle → f_AC = (1/2l)√(T/m))',
      56, 364
    );
  }

  function drawTransformerBox(ctx, x, y, dark) {
    ctx.fillStyle = dark ? '#1e293b' : '#334155';
    roundRect(ctx, x, y, 138, 66, 8);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Power LED
    var pulse = 0.55 + 0.45 * Math.sin(state.simTime * 10);
    ctx.beginPath();
    ctx.arc(x + 16, y + 18, 5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(34, 197, 94, ' + pulse.toFixed(2) + ')';
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('STEP-DOWN XFMR', x + 28, y + 18);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('6 V AC  ~', x + 16, y + 44);
  }

  function drawElectromagnet(ctx, cx, wireY, dark) {
    // Connecting leads from transformer
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(170, 50);
    ctx.lineTo(cx - 12, 50);
    ctx.lineTo(cx - 12, 92);
    ctx.stroke();

    ctx.strokeStyle = '#2563eb';
    ctx.beginPath();
    ctx.moveTo(170, 68);
    ctx.lineTo(cx + 12, 68);
    ctx.lineTo(cx + 12, 92);
    ctx.stroke();

    // Iron core
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx - 10, 88, 20, 74);

    // Copper coil windings
    ctx.fillStyle = '#b45309';
    roundRect(ctx, cx - 22, 94, 44, 48, 5);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    for (var wy = 100; wy <= 136; wy += 6) {
      ctx.beginPath();
      ctx.moveTo(cx - 21, wy);
      ctx.lineTo(cx + 21, wy);
      ctx.stroke();
    }

    // Subtle pulsing magnetic field lines pulling wire
    if (!isWireBlocked()) {
      var pull = Math.abs(Math.sin(state.simTime * 11));
      ctx.strokeStyle = 'rgba(29, 78, 216, ' + (0.2 + pull * 0.55).toFixed(2) + ')';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 3]);
      for (var dx = -12; dx <= 12; dx += 12) {
        ctx.beginPath();
        ctx.moveTo(cx + dx, 162);
        ctx.lineTo(cx + dx * 0.6, wireY - 4);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    ctx.fillStyle = dark ? '#e2e8f0' : '#1e293b';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('Electromagnet (2×/cycle)', cx, 84);
  }

  function drawHorseshoeMagnet(ctx, cx, wireY, dark) {
    // Connecting AC leads directly to wire ends
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(170, 50);
    ctx.lineTo(76, 50);
    ctx.lineTo(76, wireY - 6);
    ctx.stroke();

    ctx.strokeStyle = '#2563eb';
    ctx.beginPath();
    ctx.moveTo(170, 68);
    ctx.lineTo(220, 68);
    ctx.lineTo(220, 140);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(220, 140);
    ctx.lineTo(790, 140);
    ctx.lineTo(790, wireY - 4);
    ctx.stroke();

    // U-shaped permanent horseshoe magnet
    ctx.fillStyle = '#dc2626'; // North arm
    ctx.fillRect(cx - 26, 98, 22, 68);
    ctx.fillStyle = '#2563eb'; // South arm
    ctx.fillRect(cx + 4, 98, 22, 68);
    ctx.fillStyle = '#64748b'; // Top yoke
    roundRect(ctx, cx - 26, 86, 52, 18, 6);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', cx - 15, 152);
    ctx.fillText('S', cx + 15, 152);

    ctx.fillStyle = dark ? '#e2e8f0' : '#1e293b';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('Permanent Magnet + AC Wire', cx, 82);
  }

  function drawBridge(ctx, x, label, cmVal, active, dark) {
    // Triangular wooden knife-edge bridge
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, layout.wireY + 1);
    ctx.lineTo(x - 16, layout.boxTop + 1);
    ctx.lineTo(x + 16, layout.boxTop + 1);
    ctx.closePath();
    ctx.fillStyle = active ? '#eab308' : (dark ? '#a16207' : '#854d0e');
    ctx.fill();
    ctx.strokeStyle = active ? '#fef08a' : '#3f2209';
    ctx.lineWidth = active ? 2.5 : 1.6;
    ctx.stroke();

    // Tactile grip knob on bottom
    ctx.beginPath();
    ctx.arc(x, layout.boxTop + 2, 6, 0, Math.PI * 2);
    ctx.fillStyle = active ? '#fde047' : '#d4a644';
    ctx.fill();
    ctx.strokeStyle = '#3f2209';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Crisp label pill on box top below scale
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = active ? '#fde047' : '#fef3c7';
    ctx.fillText(label + ' ' + cmVal.toFixed(1), x, layout.boxTop + 42);
    ctx.restore();
  }

  function drawLengthBracket(ctx, x1, x2, y, lenCm, dark) {
    ctx.save();
    ctx.strokeStyle = dark ? '#60a5fa' : '#1d4ed8';
    ctx.fillStyle = dark ? '#60a5fa' : '#1d4ed8';
    ctx.lineWidth = 1.8;

    ctx.beginPath();
    ctx.moveTo(x1, y + 6);
    ctx.lineTo(x1, y - 6);
    ctx.moveTo(x2, y + 6);
    ctx.lineTo(x2, y - 6);
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();

    // Readout pill
    var txt = 'l = ' + lenCm.toFixed(1) + ' cm';
    ctx.font = 'bold 12px monospace';
    var tw = ctx.measureText(txt).width + 14;
    var cx = (x1 + x2) / 2;
    ctx.fillStyle = dark ? '#1e293b' : '#ffffff';
    roundRect(ctx, cx - tw / 2, y - 12, tw, 24, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = dark ? '#93c5fd' : '#1e40af';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, cx, y);
    ctx.restore();
  }

  function drawPaperRider(ctx, wavePhase, ampPx) {
    var r = state.rider;
    var rx = cmToX(r.xCm);
    var ry = layout.wireY;
    if (r.state === 'seated' || r.state === 'hopping') {
      ry += wavePhase * ampPx * 0.9 - r.yOff;
    } else {
      ry -= r.yOff;
    }

    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(r.angle);

    // Folded yellow V-shaped paper rider sitting upside-down on wire
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(10, 8);
    ctx.lineTo(5, 8);
    ctx.lineTo(0, -5);
    ctx.lineTo(-5, 8);
    ctx.lineTo(-10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.rect(x, y, w, h);
    }
  }

  // --------------------------------------------------------------------------
  // 6. Canvas Rendering: Lorentzian Resonance Curve Meter
  // --------------------------------------------------------------------------
  function drawResonanceCurve() {
    var W = 360, H = 150;
    var ctx = resizeCanvasHiDPI(resCanvas, W, H);
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var isExam = document.documentElement.getAttribute('data-mode') === 'exam';

    ctx.fillStyle = dark ? '#111827' : '#ffffff';
    ctx.fillRect(0, 0, W, H);

    var padL = 34, padR = 14, padT = 16, padB = 26;
    var pw = W - padL - padR;
    var ph = H - padT - padB;

    // Grid
    ctx.strokeStyle = dark ? 'rgba(148,163,184,0.16)' : 'rgba(23,32,46,0.09)';
    ctx.lineWidth = 1;
    for (var gy = 0; gy <= 4; gy++) {
      var y = padT + (gy / 4) * ph;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + pw, y);
      ctx.stroke();
    }

    var lCur = getLengthCm();
    var lRes = getResonanceLengthCm();

    if (isExam) {
      // Exam mode: live amplitude bar meter ONLY (do not reveal l_res peak!)
      var barW = pw * 0.56;
      var barX = padL + (pw - barW) / 2;
      var barH = 28;
      var barY = padT + ph / 2 - barH / 2;
      ctx.fillStyle = dark ? '#1f2937' : '#e5e7eb';
      roundRect(ctx, barX, barY, barW, barH, 6);
      ctx.fill();

      var fillW = Math.max(4, barW * state.ampNorm);
      ctx.fillStyle = state.ampNorm > 0.85 ? '#15803d' : (state.ampNorm > 0.45 ? '#d97706' : '#1d4ed8');
      roundRect(ctx, barX, barY, fillW, barH, 6);
      ctx.fill();

      ctx.fillStyle = dark ? '#e2e8f0' : '#1e293b';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('Live Amplitude: ' + Math.round(state.ampNorm * 100) + '%', W / 2, barY - 8);
      ctx.font = '10px sans-serif';
      ctx.fillStyle = dark ? '#94a3b8' : '#64748b';
      ctx.textBaseline = 'top';
      ctx.fillText('Exam Mode: Peak curve hidden — watch the paper rider!', W / 2, barY + barH + 10);
      return;
    }

    // Guided mode: Full Lorentzian curve around l_res
    var xMin = 8, xMax = 96;
    ctx.strokeStyle = dark ? '#60a5fa' : '#1d4ed8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (var i = 0; i <= 120; i++) {
      var l = xMin + (i / 120) * (xMax - xMin);
      var a = computeLorentzian(l);
      var px = padL + ((l - xMin) / (xMax - xMin)) * pw;
      var py = padT + ph - a * (ph - 6);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Vertical peak reference line
    if (!isWireBlocked() && lRes >= xMin && lRes <= xMax) {
      var rx = padL + ((lRes - xMin) / (xMax - xMin)) * pw;
      ctx.strokeStyle = 'rgba(21, 128, 61, 0.55)';
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(rx, padT);
      ctx.lineTo(rx, padT + ph);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Current position marker dot
    var cx = padL + ((clamp(lCur, xMin, xMax) - xMin) / (xMax - xMin)) * pw;
    var cy = padT + ph - computeLorentzian(lCur) * (ph - 6);
    ctx.beginPath();
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = state.ampNorm > 0.85 ? '#15803d' : '#dc2626';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Axes labels
    ctx.strokeStyle = dark ? '#64748b' : '#475569';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + ph);
    ctx.lineTo(padL + pw, padT + ph);
    ctx.stroke();

    ctx.fillStyle = dark ? '#94a3b8' : '#64748b';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    [10, 30, 50, 70, 90].forEach(function (tick) {
      var tx = padL + ((tick - xMin) / (xMax - xMin)) * pw;
      ctx.fillText(String(tick), tx, padT + ph + 4);
    });
    ctx.fillText('Length l (cm)', padL + pw / 2, padT + ph + 14);
  }

  // --------------------------------------------------------------------------
  // 7. Animation Loop & Paper Rider Physics
  // --------------------------------------------------------------------------
  function stepPhysics(dt) {
    state.simTime += dt;
    var targetAmp = computeLorentzian(getLengthCm());
    state.ampNorm += (targetAmp - state.ampNorm) * Math.min(1, dt * 10);

    var r = state.rider;
    var midCm = (state.x1 + state.x2) / 2;

    if (r.state === 'seated' || r.state === 'hopping') {
      r.xCm = midCm;
      if (isWireBlocked()) {
        r.yOff = 0;
        r.angle = 0;
        r.state = 'seated';
      } else if (state.ampNorm >= 0.87 && Math.abs(getLengthCm() - getResonanceLengthCm()) <= 0.65) {
        // True resonance! Launch paper rider off the wire!
        r.state = 'flying';
        r.vy = 165 + Math.random() * 55;
        r.vx = (Math.random() > 0.5 ? 1 : -1) * (4.2 + Math.random() * 2.5);
        r.vAngle = (Math.random() > 0.5 ? 1 : -1) * (7.5 + Math.random() * 4);
        state.resReachedOnce = true;
        state.done.res = true;
        if (window.LabShell) {
          window.LabShell.playSound('null');
          window.LabShell.toast('Resonance! Paper rider flew off at l = ' + getLengthCm().toFixed(1) + ' cm', 'success');
        }
        renderGuide();
        updateReadouts();
      } else if (state.ampNorm >= 0.42) {
        r.state = 'hopping';
        var jitterPow = (state.ampNorm - 0.35) * 18;
        r.yOff = Math.abs(Math.sin(state.simTime * 28)) * jitterPow;
        r.angle = Math.sin(state.simTime * 35) * (state.ampNorm * 0.45);
      } else {
        r.state = 'seated';
        r.yOff = Math.abs(Math.sin(state.simTime * 18)) * state.ampNorm * 2.5;
        r.angle = Math.sin(state.simTime * 18) * state.ampNorm * 0.08;
      }
    } else if (r.state === 'flying') {
      r.vy -= 430 * dt;
      r.yOff += r.vy * dt;
      r.xCm += r.vx * dt;
      r.angle += r.vAngle * dt;
      // Land on top of wooden sound box (wireY=198, boxTop=224 → yOff=-20)
      if (r.yOff <= -20) {
        r.yOff = -20;
        r.vy = 0;
        r.vx = 0;
        r.vAngle = 0;
        r.angle = Math.PI * 0.48 * (r.angle >= 0 ? 1 : -1);
        r.state = 'fallen';
        updateReadouts();
      }
    }

    updateHumAudio(state.ampNorm);
  }

  function animate(now) {
    if (!state.lastFrame) state.lastFrame = now;
    var dt = Math.min(0.05, (now - state.lastFrame) / 1000);
    state.lastFrame = now;

    stepPhysics(dt);
    drawSonometer();
    drawResonanceCurve();
    requestAnimationFrame(animate);
  }

  // --------------------------------------------------------------------------
  // 8. Pointer Events: Drag Either Knife-Edge Bridge (Touch & Stylus First)
  // --------------------------------------------------------------------------
  function pointerToLogical(ev) {
    var rect = sonoCanvas.getBoundingClientRect();
    var sx = 960 / rect.width;
    var sy = 460 / rect.height;
    return {
      x: (ev.clientX - rect.left) * sx,
      y: (ev.clientY - rect.top) * sy
    };
  }

  sonoCanvas.addEventListener('pointerdown', function (ev) {
    var pt = pointerToLogical(ev);
    var bx1 = cmToX(state.x1);
    var bx2 = cmToX(state.x2);
    var d1 = Math.abs(pt.x - bx1);
    var d2 = Math.abs(pt.x - bx2);
    var hitDist = 48; // generous touch/stylus hit radius
    if (d1 <= hitDist && d1 <= d2) {
      state.draggingBridge = 'left';
    } else if (d2 <= hitDist) {
      state.draggingBridge = 'right';
    } else {
      // Tap near scale moves nearest bridge
      state.draggingBridge = d1 <= d2 ? 'left' : 'right';
      moveActiveBridge(pt.x);
    }
    try { sonoCanvas.setPointerCapture(ev.pointerId); } catch (_) {}
  });

  function moveActiveBridge(logicalX) {
    var cm = clamp(xToCm(logicalX), 2.0, 98.0);
    cm = Math.round(cm * 10) / 10;
    if (state.draggingBridge === 'left') {
      state.x1 = clamp(cm, 2.0, state.x2 - 8.0);
    } else if (state.draggingBridge === 'right') {
      state.x2 = clamp(cm, state.x1 + 8.0, 98.0);
    }
    if (state.rider.state === 'seated' || state.rider.state === 'hopping') {
      state.rider.xCm = (state.x1 + state.x2) / 2;
    }
    updateReadouts();
  }

  sonoCanvas.addEventListener('pointermove', function (ev) {
    if (!state.draggingBridge) return;
    var pt = pointerToLogical(ev);
    moveActiveBridge(pt.x);
  });

  function endDrag(ev) {
    if (!state.draggingBridge) return;
    state.draggingBridge = null;
    try { sonoCanvas.releasePointerCapture(ev.pointerId); } catch (_) {}
  }

  sonoCanvas.addEventListener('pointerup', endDrag);
  sonoCanvas.addEventListener('pointercancel', endDrag);

  // --------------------------------------------------------------------------
  // 9. UI Updates, Guide, Language, Schematic & Graphs
  // --------------------------------------------------------------------------
  function updateReadouts() {
    var lCm = getLengthCm();
    var w = getWire();
    var T = getTension();
    var fDrive = getDriveFreq();

    $('liveLength').textContent = lCm.toFixed(1) + ' cm';
    $('bridgeX1').textContent = state.x1.toFixed(1) + ' cm';
    $('bridgeX2').textContent = state.x2.toFixed(1) + ' cm';
    $('specD').textContent = w.d_mm.toFixed(2) + ' mm';
    $('specRho').textContent = w.rho + ' kg/m³';
    $('specM').textContent = (w.m * 1000).toFixed(3) + ' g/m';
    $('specT').textContent = T.toFixed(2) + ' N';
    $('trialMassBadge').textContent = 'M = ' + state.massKg.toFixed(1) + ' kg | T = ' + T.toFixed(2) + ' N';
    $('driveFreqReadout').textContent = state.acPreset === 'unknown' ? 'Hidden' : fDrive.toFixed(1) + ' Hz';
    $('setupBadge').textContent = state.setup === 'em' ? 'f_AC = (1/4l)√(T/m)' : 'f_AC = (1/2l)√(T/m)';

    // Non-magnetic wire warning
    var blocked = isWireBlocked();
    $('wireWarning').classList.toggle('hidden', !blocked);

    // Resonance badge
    var badge = $('resBadge');
    if (blocked) {
      badge.className = 'res-badge';
      badge.textContent = 'NO DRIVE';
    } else if (state.ampNorm >= 0.86 || state.rider.state === 'flying' || state.rider.state === 'fallen') {
      badge.className = 'res-badge is-peak';
      badge.textContent = 'RESONANCE';
    } else if (state.ampNorm >= 0.42) {
      badge.className = 'res-badge is-near';
      badge.textContent = 'NEAR PEAK';
    } else {
      badge.className = 'res-badge';
      badge.textContent = 'OFF PEAK';
    }

    var rStateLabel = state.rider.state === 'seated' ? 'Seated' :
      state.rider.state === 'hopping' ? 'Hopping!' :
      state.rider.state === 'flying' ? 'Flying Off!' : 'Fallen (Resonance)';
    $('riderStatus').textContent = rStateLabel;

    // Captured values
    $('statL1').textContent = state.capturedL1 !== null ? state.capturedL1.toFixed(1) : '—';
    $('statL2').textContent = state.capturedL2 !== null ? state.capturedL2.toFixed(1) : '—';
    var meanL = null;
    if (state.capturedL1 !== null && state.capturedL2 !== null) {
      meanL = (state.capturedL1 + state.capturedL2) / 2;
    } else if (state.capturedL1 !== null) {
      meanL = state.capturedL1;
    } else if (state.capturedL2 !== null) {
      meanL = state.capturedL2;
    }
    $('statMeanL').textContent = meanL !== null ? meanL.toFixed(2) : '—';
    $('statLiveF').textContent = meanL !== null ? computeFreqFromLength(meanL).toFixed(2) : '—';

    // Expected frequency label (hide value for Unknown exam preset)
    var expEl = $('expectedFreqText');
    if (state.acPreset === 'unknown') {
      expEl.textContent = 'Hidden Exam Unknown (45–65 Hz) — find it from your readings!';
    } else if (state.acPreset === '60') {
      expEl.textContent = '60.0 Hz (US AC Mains)';
    } else {
      expEl.textContent = '50.0 Hz (India AC Mains)';
    }

    // Active mass button highlight
    var mBtns = document.querySelectorAll('.mass-btn');
    for (var i = 0; i < mBtns.length; i++) {
      var val = parseFloat(mBtns[i].getAttribute('data-mass'));
      mBtns[i].classList.toggle('is-active', Math.abs(val - state.massKg) < 0.01);
    }
  }

  function renderGuide() {
    var lang = (window.LabShell && window.LabShell.getState().lang) || 'en';
    var list = $('guideList');
    list.innerHTML = '';
    var doneCount = 0;
    GUIDE_STEPS.forEach(function (step) {
      var isDone = Boolean(state.done[step.id]);
      if (isDone) doneCount++;
      var li = document.createElement('li');
      li.className = 'guide-item' + (isDone ? ' is-done' : '');
      li.innerHTML =
        '<span class="guide-check" aria-hidden="true">' + (isDone ? '✓' : '') + '</span>' +
        '<span>' + (lang === 'hi' ? step.hi : step.en) + '</span>';
      list.appendChild(li);
    });
    $('guideProgressBadge').textContent = doneCount + ' / ' + GUIDE_STEPS.length + ' done';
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

  function buildSchematicSVG() {
    var isEM = state.setup === 'em';
    return '<svg viewBox="0 0 420 145" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sonometer schematic">' +
      '<rect x="28" y="88" width="320" height="38" rx="4" fill="#c68d52" stroke="#451a03" stroke-width="2"/>' +
      '<circle cx="105" cy="107" r="9" fill="#2e190b" stroke="#eab308" stroke-width="1.5"/>' +
      '<circle cx="270" cy="107" r="9" fill="#2e190b" stroke="#eab308" stroke-width="1.5"/>' +
      '<line x1="36" y1="68" x2="365" y2="68" stroke="#334155" stroke-width="2.2"/>' +
      '<polygon points="100,68 90,88 110,88" fill="#854d0e" stroke="#3f2209"/>' +
      '<polygon points="276,68 266,88 286,88" fill="#854d0e" stroke="#3f2209"/>' +
      '<circle cx="368" cy="78" r="10" fill="#eab308" stroke="#713f12" stroke-width="1.5"/>' +
      '<line x1="378" y1="78" x2="378" y2="112" stroke="#334155" stroke-width="2"/>' +
      '<rect x="364" y="112" width="28" height="16" rx="2" fill="#d4a644" stroke="#713f12"/>' +
      '<text x="378" y="138" text-anchor="middle" font-size="9" font-family="monospace" fill="#475569">M·g</text>' +
      (isEM
        ? '<rect x="178" y="20" width="20" height="38" rx="2" fill="#b45309" stroke="#713f12"/><text x="188" y="14" text-anchor="middle" font-size="9" font-family="sans-serif" fill="#1e3a8a">Electromagnet (6V AC)</text>'
        : '<rect x="172" y="22" width="14" height="34" fill="#dc2626"/><rect x="190" y="22" width="14" height="34" fill="#2563eb"/><rect x="172" y="18" width="32" height="8" fill="#64748b"/><text x="188" y="13" text-anchor="middle" font-size="9" font-family="sans-serif" fill="#1e3a8a">Permanent Magnet + AC Wire</text>') +
      '<polygon points="188,58 183,70 193,70" fill="#facc15" stroke="#a16207"/>' +
      '<text x="188" y="83" text-anchor="middle" font-size="9" font-family="monospace" fill="#1e3a8a">← l →</text>' +
      '</svg>';
  }

  function applyLanguage() {
    var lang = (window.LabShell && window.LabShell.getState().lang) || 'en';
    var els = document.querySelectorAll('[data-en][data-hi]');
    for (var i = 0; i < els.length; i++) {
      els[i].textContent = lang === 'hi' ? els[i].getAttribute('data-hi') : els[i].getAttribute('data-en');
    }
    $('humLabel').textContent = state.humEnabled
      ? (lang === 'hi' ? 'Hum Audio: On' : 'Resonance Hum: On')
      : (lang === 'hi' ? 'Hum Audio: Off' : 'Resonance Hum: Off');
    $('theorySummary').innerHTML = lang === 'hi'
      ? 'Electromagnet ko 6 V AC dene par soft-iron wire ek cycle mein <strong>do baar</strong> attract hota hai, isliye resonance par wire ki frequency <code>2f<sub>AC</sub></code> hoti hai. Horseshoe magnet + AC wire setup mein wire <code>f<sub>AC</sub></code> par vibrate karta hai.'
      : 'When alternating current feeds an electromagnet above a magnetic sonometer wire, the wire is pulled <strong>twice per complete AC cycle</strong> (during both positive and negative half-cycles). At resonance, the wire\'s natural fundamental frequency equals <code>2f<sub>AC</sub></code>.';
    $('schematicMiniWrap').innerHTML = buildSchematicSVG();
    renderGuide();
    renderPrecautions();
    if (vivaDrawer && vivaDrawer.setLanguage) vivaDrawer.setLanguage(lang);
  }

  // --------------------------------------------------------------------------
  // 10. Observation Table & Scientific PlotEngine
  // --------------------------------------------------------------------------
  function linearFitOrigin(pts) {
    var num = 0, den = 0;
    pts.forEach(function (p) {
      num += p.x * p.y;
      den += p.x * p.x;
    });
    return den > 0 ? num / den : 0;
  }

  function initObsTable() {
    obsTable = window.ObsTable.create('#obsTableMount', {
      caption: 'Sonometer Resonating Length Observations',
      exportFilename: 'phy-a06-ac-sonometer.csv',
      columns: [
        { key: 'M', label: 'M', unit: 'kg', format: function (v) { return Number(v).toFixed(1); } },
        { key: 'T', label: 'T = Mg', unit: 'N', format: function (v) { return Number(v).toFixed(2); } },
        { key: 'l1', label: 'l₁ incr', unit: 'cm', format: function (v) { return Number(v).toFixed(1); } },
        { key: 'l2', label: 'l₂ decr', unit: 'cm', format: function (v) { return Number(v).toFixed(1); } },
        { key: 'l_mean', label: 'Mean l', unit: 'cm', format: function (v) { return Number(v).toFixed(2); } },
        { key: 'l_sq', label: 'l²', unit: 'm²', format: function (v) { return Number(v).toFixed(4); } },
        { key: 'f_ac', label: 'f_AC', unit: 'Hz', format: function (v) { return Number(v).toFixed(2); } }
      ],
      summaryFn: function (rows) {
        if (!rows.length) return [];
        var meanF = rows.reduce(function (a, r) { return a + Number(r.f_ac || 0); }, 0) / rows.length;
        var items = [
          { label: 'Mean f_AC', value: meanF.toFixed(2) + ' Hz', highlight: true }
        ];
        if (rows.length >= 2) {
          var pts = rows.map(function (r) { return { x: Number(r.T), y: Number(r.l_sq) }; });
          var slope = linearFitOrigin(pts);
          var w = getWire();
          var fSlope = slope > 0
            ? (1 / ((state.setup === 'em' ? 4 : 2) * Math.sqrt(w.m * slope)))
            : 0;
          items.push({ label: 'Slope (l²/T)', value: slope.toFixed(5) + ' m²/N' });
          items.push({ label: 'f_AC (graph)', value: fSlope.toFixed(2) + ' Hz' });
        }
        if (state.acPreset !== 'unknown') {
          var err = Math.abs(meanF - getTrueFreqAC()) / getTrueFreqAC() * 100;
          items.push({ label: '% Error', value: err.toFixed(2) + '%' });
        }
        return items;
      },
      onChange: function (rows) {
        $('readingCountBadge').textContent = rows.length + (rows.length === 1 ? ' reading' : ' readings');
        if (rows.length >= 1 && window.LabShell) window.LabShell.markPracticed();
        if (rows.length >= 3) {
          state.done.graph = true;
          if (window.LabShell) window.LabShell.markMastered();
        }
        renderGuide();
        updatePlot();
      }
    });
  }

  function updatePlot() {
    var rows = obsTable ? obsTable.getRows() : [];
    var isL2T = state.plotMode === 'l2_T';
    var w = getWire();
    var fRef = getTrueFreqAC();
    var showTheory = !(state.acPreset === 'unknown' && document.documentElement.getAttribute('data-mode') === 'exam');

    var expPts = rows.map(function (r) {
      return isL2T
        ? { x: Number(r.T), y: Number(r.l_sq) }
        : { x: Math.sqrt(Number(r.T)), y: Number(r.l_mean) / 100 };
    }).sort(function (a, b) { return a.x - b.x; });

    var series = [];
    if (expPts.length) {
      series.push({
        name: 'Observed',
        type: 'scatter',
        color: '#1d4ed8',
        data: expPts
      });
      if (expPts.length >= 2) {
        var slope = linearFitOrigin(expPts);
        var xMax = expPts[expPts.length - 1].x * 1.1;
        series.push({
          name: 'Best Fit',
          type: 'line',
          color: '#15803d',
          data: [{ x: 0, y: 0 }, { x: xMax, y: slope * xMax }]
        });
      }
    }

    if (showTheory) {
      var k = state.setup === 'em' ? 4 : 2;
      var tPts = [];
      for (var m = 0; m <= 2.6; m += 0.65) {
        var T = m * G;
        if (isL2T) {
          tPts.push({ x: T, y: T / (k * k * w.m * fRef * fRef) });
        } else {
          tPts.push({ x: Math.sqrt(T), y: Math.sqrt(T) / (k * Math.sqrt(w.m) * fRef) });
        }
      }
      series.push({
        name: 'Theory (' + fRef.toFixed(0) + ' Hz)',
        type: 'line',
        dashed: true,
        color: '#b45309',
        data: tPts
      });
    }

    plotInstance = window.PlotEngine.create('#plotMount', {
      title: isL2T ? 'l² vs Tension T (Straight Line Through Origin)' : 'l vs √T',
      xLabel: isL2T ? 'Tension T' : '√T',
      xUnit: isL2T ? 'N' : 'N^0.5',
      yLabel: isL2T ? 'l²' : 'Length l',
      yUnit: isL2T ? 'm²' : 'm',
      series: series,
      emptyText: 'Log readings from the apparatus to plot your graph'
    });
  }

  // --------------------------------------------------------------------------
  // 11. Event Listeners
  // --------------------------------------------------------------------------
  function setSetup(mode) {
    state.setup = mode === 'pm' ? 'pm' : 'em';
    $('btnSetupEM').classList.toggle('is-active', state.setup === 'em');
    $('btnSetupEM').setAttribute('aria-selected', String(state.setup === 'em'));
    $('btnSetupPM').classList.toggle('is-active', state.setup === 'pm');
    $('btnSetupPM').setAttribute('aria-selected', String(state.setup === 'pm'));
    state.done.setup = true;
    state.capturedL1 = null;
    state.capturedL2 = null;
    regenerateNoise();
    resetRider();
    $('schematicMiniWrap').innerHTML = buildSchematicSVG();
    renderGuide();
    updateReadouts();
    updatePlot();
    if (window.LabShell) window.LabShell.playSound('click');
  }

  $('btnSetupEM').addEventListener('click', function () { setSetup('em'); });
  $('btnSetupPM').addEventListener('click', function () { setSetup('pm'); });

  $('acPresetSelect').addEventListener('change', function (e) {
    state.acPreset = e.target.value;
    if (state.acPreset === 'unknown') {
      state.unknownFreq = round2(45 + Math.random() * 20);
    }
    state.capturedL1 = null;
    state.capturedL2 = null;
    regenerateNoise();
    resetRider();
    updateReadouts();
    updatePlot();
  });

  $('wireSelect').addEventListener('change', function (e) {
    state.wireId = e.target.value;
    state.capturedL1 = null;
    state.capturedL2 = null;
    regenerateNoise();
    resetRider();
    updateReadouts();
    updatePlot();
  });

  $('btnNoise').addEventListener('click', function () {
    state.noiseEnabled = !state.noiseEnabled;
    $('btnNoise').setAttribute('aria-pressed', String(state.noiseEnabled));
    regenerateNoise();
    updateReadouts();
    if (window.LabShell) window.LabShell.playSound('click');
  });

  $('btnHum').addEventListener('click', function () {
    state.humEnabled = !state.humEnabled;
    if (state.humEnabled) ensureHumAudio();
    $('btnHum').setAttribute('aria-pressed', String(state.humEnabled));
    applyLanguage();
  });

  // Mass buttons
  var massButtons = document.querySelectorAll('.mass-btn');
  for (var mb = 0; mb < massButtons.length; mb++) {
    massButtons[mb].addEventListener('click', function () {
      state.massKg = parseFloat(this.getAttribute('data-mass'));
      state.done.mass = true;
      state.capturedL1 = null;
      state.capturedL2 = null;
      regenerateNoise();
      resetRider();
      renderGuide();
      updateReadouts();
      if (window.LabShell) window.LabShell.playSound('tap');
    });
  }

  // Fine bridge step buttons
  var stepButtons = document.querySelectorAll('.step-btn');
  for (var sb = 0; sb < stepButtons.length; sb++) {
    stepButtons[sb].addEventListener('click', function () {
      var delta = parseFloat(this.getAttribute('data-step'));
      setBridgesCentered(getLengthCm() + delta);
      if (window.LabShell) window.LabShell.playSound('tap');
    });
  }

  $('btnPlaceRider').addEventListener('click', function () {
    resetRider();
    if (window.LabShell) window.LabShell.playSound('click');
  });

  $('btnFindRes').addEventListener('click', function () {
    if (isWireBlocked()) {
      if (window.LabShell) window.LabShell.toast('Brass wire cannot resonate with Electromagnet alone!', 'error');
      return;
    }
    var lRes = getResonanceLengthCm();
    setBridgesCentered(lRes);
    resetRider();
    if (window.LabShell) window.LabShell.toast('Bridges set near resonance l ≈ ' + lRes.toFixed(1) + ' cm', 'info');
  });

  $('btnCaptureL1').addEventListener('click', function () {
    state.capturedL1 = Math.round(getLengthCm() * 10) / 10;
    state.done.capture = true;
    renderGuide();
    updateReadouts();
    if (window.LabShell) {
      window.LabShell.playSound('log');
      window.LabShell.toast('Captured l₁ = ' + state.capturedL1.toFixed(1) + ' cm (increasing)', 'info');
    }
  });

  $('btnCaptureL2').addEventListener('click', function () {
    state.capturedL2 = Math.round(getLengthCm() * 10) / 10;
    state.done.capture = true;
    renderGuide();
    updateReadouts();
    if (window.LabShell) {
      window.LabShell.playSound('log');
      window.LabShell.toast('Captured l₂ = ' + state.capturedL2.toFixed(1) + ' cm (decreasing)', 'info');
    }
  });

  $('btnLogReading').addEventListener('click', function () {
    var lCur = Math.round(getLengthCm() * 10) / 10;
    var l1 = state.capturedL1 !== null ? state.capturedL1 : lCur;
    var l2 = state.capturedL2 !== null ? state.capturedL2 : lCur;
    var lMean = (l1 + l2) / 2;
    var lM = lMean / 100;
    var lSq = lM * lM;
    var T = getTension();
    var fAC = computeFreqFromLength(lMean);

    obsTable.addRow({
      M: state.massKg,
      T: T,
      l1: l1,
      l2: l2,
      l_mean: lMean,
      l_sq: lSq,
      f_ac: fAC
    });
    state.capturedL1 = null;
    state.capturedL2 = null;
    updateReadouts();
    if (window.LabShell) {
      window.LabShell.playSound('success');
      window.LabShell.toast('Logged M = ' + state.massKg.toFixed(1) + ' kg, f_AC = ' + fAC.toFixed(2) + ' Hz', 'success');
    }
  });

  $('tabPlotL2T').addEventListener('click', function () {
    state.plotMode = 'l2_T';
    $('tabPlotL2T').classList.add('is-active');
    $('tabPlotL2T').setAttribute('aria-selected', 'true');
    $('tabPlotLRootT').classList.remove('is-active');
    $('tabPlotLRootT').setAttribute('aria-selected', 'false');
    updatePlot();
  });

  $('tabPlotLRootT').addEventListener('click', function () {
    state.plotMode = 'l_sqrtT';
    $('tabPlotLRootT').classList.add('is-active');
    $('tabPlotLRootT').setAttribute('aria-selected', 'true');
    $('tabPlotL2T').classList.remove('is-active');
    $('tabPlotL2T').setAttribute('aria-selected', 'false');
    updatePlot();
  });

  $('btnOpenViva').addEventListener('click', function () {
    if (vivaDrawer) vivaDrawer.open();
  });

  $('btnOpenRecord').addEventListener('click', function () {
    var rows = obsTable ? obsTable.getRows() : [];
    var meanF = rows.length
      ? rows.reduce(function (a, r) { return a + Number(r.f_ac || 0); }, 0) / rows.length
      : null;
    var graphDataUrl = null;
    try {
      var pCanvas = document.querySelector('#plotMount canvas');
      if (pCanvas) graphDataUrl = pCanvas.toDataURL('image/png');
    } catch (_) {}

    window.RecordExporter.open({
      practicalId: PRACTICAL_ID,
      title: 'Frequency of AC Mains Using a Sonometer',
      aim: 'To find the frequency of AC mains with a sonometer.',
      apparatus: [
        'Sonometer hollow wooden sound box with brass pulley',
        'Two movable wooden knife-edge bridges',
        'Soft iron/magnetic wire (or brass wire for permanent magnet setup)',
        'Step-down transformer (6 V AC) and electromagnet / horseshoe magnet',
        'Slotted brass weights (0.5–2.5 kg) with hanger',
        'Folded V-shaped yellow paper rider & screw gauge'
      ],
      formula: state.setup === 'em'
        ? '2f_AC = (1 / 2l) √(T / m)  ⇒  f_AC = (1 / 4l) √(T / m)'
        : 'f_AC = (1 / 2l) √(T / m)',
      circuitSvg: buildSchematicSVG(),
      observationTableHtml: obsTable.toHTMLTable(),
      graphDataUrl: graphDataUrl,
      graphCaption: state.plotMode === 'l2_T' ? 'Graph of l² vs T (straight line through origin)' : 'Graph of l vs √T',
      calculationHtml: meanF !== null
        ? '<p>Linear mass density of ' + getWire().name + ': <strong>m = ' + (getWire().m * 1000).toFixed(3) + ' g/m</strong></p>' +
          '<p>Mean computed frequency: <strong>f_AC = ' + meanF.toFixed(2) + ' Hz</strong></p>'
        : '<p>Record observations to compute mean f_AC.</p>',
      resultHtml: meanF !== null
        ? '<p>The frequency of the given AC mains supply is found to be <strong>' + meanF.toFixed(2) + ' Hz</strong>.</p>'
        : '<p>Pending experimental readings.</p>',
      precautions: PRECAUTIONS.en,
      sourcesOfError: [
        'Friction at the brass pulley reducing effective tension T below Mg.',
        'Non-uniform cross-section of the sonometer wire.',
        'Slight error in judging the exact resonance point or reading the metre scale.'
      ]
    });
  });

  // --------------------------------------------------------------------------
  // 12. Bootstrap LabShell, VivaDrawer, ObsTable, Plot & Animation
  // --------------------------------------------------------------------------
  function boot() {
    window.LabShell.init({
      practicalId: PRACTICAL_ID,
      code: 'PHY-A6',
      title: 'Frequency of AC Mains Using a Sonometer',
      subject: 'Physics',
      onStateChange: function () {
        applyLanguage();
        updatePlot();
        updateReadouts();
      }
    });

    vivaDrawer = window.VivaDrawer.create({
      title: 'PHY-A6 Viva Voce — External Examiner',
      questions: VIVA_QUESTIONS
    });

    initObsTable();
    applyLanguage();
    updateReadouts();
    updatePlot();
    requestAnimationFrame(animate);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
