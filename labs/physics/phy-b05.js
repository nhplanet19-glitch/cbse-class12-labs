/* ============================================================================
   PHY-B5 — Prism: Angle of Minimum Deviation by Plotting i vs D Graph
   Exact Snell's Law Solver | TIR Guard | 4-Pin Optical Alignment Mode
   Integrates: LabShell, ObsTable, PlotEngine, VivaDrawer, RecordExporter
   ============================================================================ */
(function () {
  'use strict';

  var PRACTICAL_ID = 'phy-b05';
  var DEG = Math.PI / 180;
  var RAD = 180 / Math.PI;

  var MATERIALS = {
    crown: { id: 'crown', name: 'Crown Glass', mu: 1.50 },
    dense_crown: { id: 'dense_crown', name: 'Dense Crown Glass', mu: 1.58 },
    flint: { id: 'flint', name: 'Flint Glass', mu: 1.65 },
    unknown: { id: 'unknown', name: 'Exam Unknown Glass', mu: 1.56 }
  };

  var WAVELENGTHS = {
    yellow: { id: 'yellow', name: 'Sodium Yellow (589 nm)', color: '#d97706', deltaMu: 0.0 },
    red: { id: 'red', name: 'Red (656 nm)', color: '#dc2626', deltaMu: -0.015 },
    blue: { id: 'blue', name: 'Blue (486 nm)', color: '#2563eb', deltaMu: 0.025 }
  };

  var VIVA_QUESTIONS = [
    {
      tag: 'Condition',
      q: 'What is the condition for minimum deviation through a prism?',
      qHi: 'Prism mein minimum deviation ki condition kya hoti hai?',
      a: 'Angle of incidence equals angle of emergence (i = e), and the refracted ray travels parallel to the prism base (r₁ = r₂ = A/2).',
      aHi: 'Angle of incidence aur angle of emergence barabar hote hain (i = e), aur andar ki ray base ke parallel jaati hai (r₁ = r₂ = A/2).'
    },
    {
      tag: 'Graph',
      q: 'What is the shape of the i–D graph?',
      qHi: 'i vs D graph ka shape kaisa hota hai?',
      a: 'An asymmetric U-shaped curve with a single unique minimum deviation value D_m.',
      aHi: 'Ek asymmetric U-shaped curve jismein ek hi minimum point D_m hota hai.'
    },
    {
      tag: 'Dispersion',
      q: 'Does angle of deviation depend on the color (wavelength) of light?',
      qHi: 'Kya angle of deviation light ke color (wavelength) par depend karta hai?',
      a: 'Yes. Violet/blue deviates the most because glass has a higher refractive index μ for shorter wavelengths, while red deviates the least.',
      aHi: 'Haan. Blue/violet sabse zyada bend hota hai (higher μ) aur red sabse kam.'
    },
    {
      tag: 'Formula',
      q: 'Write the prism formula relating A, D_m, and μ.',
      qHi: 'A, D_m aur μ ko jodna wala prism formula likhiye.',
      a: 'μ = sin[(A + D_m) / 2] / sin(A / 2).',
      aHi: 'μ = sin[(A + D_m) / 2] / sin(A / 2).'
    },
    {
      tag: 'TIR',
      q: 'What happens if the angle of incidence i is made very small?',
      qHi: 'Agar angle of incidence i bahut chhota kar diya jaye to kya hoga?',
      a: 'r₂ increases past the critical angle i_c = arcsin(1/μ), causing Total Internal Reflection (TIR) at the second face instead of emergence.',
      aHi: 'r₂ critical angle i_c se bada ho jaata hai aur ray second face par bahar nikalne ke bajaye andar reflect (TIR) ho jaati hai.'
    },
    {
      tag: 'Precaution',
      q: 'Why should optical pins be placed at least 5–8 cm apart and strictly vertical?',
      qHi: 'Optical pins ko 5–8 cm door aur bilkul vertical kyun lagate hain?',
      a: 'Greater separation minimizes angular sighting error when drawing ray lines, and vertical pins ensure accurate base alignment without parallax.',
      aHi: 'Doori zyada hone se ray line khinchne mein angle ki galti kam hoti hai aur vertical pins se parallax nahi aata.'
    }
  ];

  var GUIDE_STEPS = [
    { id: 'vary', en: 'Vary angle of incidence i from 35° to 60° (try 24° once to observe TIR!).', hi: 'Angle i ko 35° se 60° tak badlein (TIR dekhne ke liye ek baar 24° try karein).' },
    { id: 'dm', en: 'Find the minimum deviation position where i = e and r₁ = r₂ = A/2.', hi: 'Minimum deviation dhoondhein jahan i = e aur r₁ = r₂ = A/2 ho.' },
    { id: 'log', en: 'Log at least 4 (i, D) readings to form the U-shaped D vs i curve.', hi: 'U-shaped D vs i curve ke liye kam se kam 4 (i, D) readings log karein.' },
    { id: 'mu', en: 'Check the computed refractive index μ = sin[(A + D_m)/2] / sin(A/2).', hi: 'Formula se nikalne wala refractive index μ verify karein.' }
  ];

  var PRECAUTIONS = {
    en: [
      'Keep all four optical pins strictly vertical and at least 5–8 cm apart.',
      'Fix the glass prism outline firmly on the white sheet so it does not slip.',
      'Always sight the feet (bases) of the pins when checking collinearity.',
      'Take readings on both sides of D_m (35° to 60°) to plot an accurate U-curve.'
    ],
    hi: [
      'Chaaron optical pins bilkul seedhi (vertical) aur 5–8 cm door rakhein.',
      'White paper par prism ka outline trace kar lein taaki prism hile nahi.',
      'Alignment dekhte samay hamesha pins ke feet (base) dekhein.',
      'Accurate U-curve ke liye D_m ke dono taraf (35° se 60°) readings lein.'
    ]
  };

  // --------------------------------------------------------------------------
  // 2. State
  // --------------------------------------------------------------------------
  var state = {
    A: 60,
    materialId: 'crown',
    unknownMu: 1.56,
    waveId: 'yellow',
    iDeg: 45.0,
    pinMode: false,
    noiseEnabled: false,
    noiseDeg: 0,
    dragging: null,       // 'ray' | 'p3' | 'p4' | null
    p3: { x: 650, y: 265 },
    p4: { x: 745, y: 315 },
    done: { vary: false, dm: false, log: false, mu: false }
  };

  var obsTable = null;
  var vivaDrawer = null;
  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('prismCanvas');

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function getMu() {
    var base = state.materialId === 'unknown' ? state.unknownMu : MATERIALS[state.materialId].mu;
    var dMu = WAVELENGTHS[state.waveId].deltaMu;
    return clamp(base + dMu, 1.32, 1.85);
  }

  function getWave() { return WAVELENGTHS[state.waveId] || WAVELENGTHS.yellow; }

  // Exact Snell's Law prism solver
  function solvePrism(iDeg, A_deg, mu) {
    var icDeg = Math.asin(1 / mu) * RAD;
    var sinR1 = clamp(Math.sin(iDeg * DEG) / mu, -1, 1);
    var r1Deg = Math.asin(sinR1) * RAD;
    var r2Deg = A_deg - r1Deg;
    if (r2Deg >= icDeg - 0.001) {
      return {
        tir: true,
        iDeg: iDeg,
        r1Deg: r1Deg,
        r2Deg: r2Deg,
        eDeg: null,
        D_deg: null,
        icDeg: icDeg,
        minDevDeg: (2 * Math.asin(mu * Math.sin((A_deg / 2) * DEG)) * RAD) - A_deg,
        iMinDeg: Math.asin(mu * Math.sin((A_deg / 2) * DEG)) * RAD
      };
    }
    var sinE = clamp(mu * Math.sin(r2Deg * DEG), -1, 1);
    var eDeg = Math.asin(sinE) * RAD;
    var D_deg = iDeg + eDeg - A_deg;
    var sinIm = clamp(mu * Math.sin((A_deg / 2) * DEG), -1, 1);
    var iMinDeg = Math.asin(sinIm) * RAD;
    var minDevDeg = 2 * iMinDeg - A_deg;
    return {
      tir: false,
      iDeg: iDeg,
      r1Deg: r1Deg,
      r2Deg: r2Deg,
      eDeg: eDeg,
      D_deg: D_deg,
      icDeg: icDeg,
      minDevDeg: minDevDeg,
      iMinDeg: iMinDeg
    };
  }

  // Geometry cache for pointer interaction
  var geom = {
    Ax: 480, Ay: 105,
    Bx: 315, By: 390,
    Cx: 645, Cy: 390,
    Qx: 398, Qy: 247,
    incHandleX: 200, incHandleY: 290,
    emDirX: 1, emDirY: 0.4,
    Rx: 560, Ry: 247
  };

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

  function intersectLines(p1x, p1y, d1x, d1y, p2x, p2y, d2x, d2y) {
    var det = d1x * d2y - d1y * d2x;
    if (Math.abs(det) < 1e-6) return null;
    var t = ((p2x - p1x) * d2y - (p2y - p1y) * d2x) / det;
    return { x: p1x + t * d1x, y: p1y + t * d1y, t: t };
  }

  // --------------------------------------------------------------------------
  // 3. Render White Drawing-Board Prism Canvas
  // --------------------------------------------------------------------------
  function renderCanvas() {
    var W = 960, H = 500;
    var ctx = resizeHiDPI(canvas, W, H);
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var mu = getMu();
    var sol = solvePrism(state.iDeg, state.A, mu);
    var wave = getWave();

    // Drawing board background (paper white in light mode, slate in dark)
    ctx.fillStyle = dark ? '#111827' : '#fdfcf8';
    ctx.fillRect(0, 0, W, H);

    // Subtle graph paper border dots / brass thumbtacks
    ctx.strokeStyle = dark ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(18, 18, W - 36, H - 36);
    [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]].forEach(function (t) {
      ctx.beginPath(); ctx.arc(t[0], t[1], 7, 0, Math.PI * 2);
      ctx.fillStyle = '#d4a644'; ctx.fill();
      ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.4; ctx.stroke();
    });

    // Compute prism vertices for apex angle A (symmetric isosceles centered at x=480)
    var halfA = (state.A / 2) * DEG;
    var side = 325;
    var Ax = 480, Ay = 92;
    var Bx = Ax - side * Math.sin(halfA);
    var By = Ay + side * Math.cos(halfA);
    var Cx = Ax + side * Math.sin(halfA);
    var Cy = By;
    geom.Ax = Ax; geom.Ay = Ay; geom.Bx = Bx; geom.By = By; geom.Cx = Cx; geom.Cy = Cy;

    // Glass prism fill (aqua/ice refraction tint)
    var pGrad = ctx.createLinearGradient(Bx, Ay, Cx, Cy);
    if (dark) {
      pGrad.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
      pGrad.addColorStop(1, 'rgba(14, 165, 233, 0.10)');
    } else {
      pGrad.addColorStop(0, 'rgba(186, 230, 253, 0.55)');
      pGrad.addColorStop(1, 'rgba(224, 242, 254, 0.35)');
    }
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.moveTo(Ax, Ay); ctx.lineTo(Bx, By); ctx.lineTo(Cx, Cy); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = dark ? '#38bdf8' : '#0284c7';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Apex angle label A
    ctx.fillStyle = dark ? '#e2e8f0' : '#0f172a';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('A = ' + state.A + '°', Ax, Ay - 14);
    ctx.fillText('B', Bx - 14, By + 10);
    ctx.fillText('C', Cx + 14, Cy + 10);

    // Incidence point Q midway on face AB
    var fQ = 0.52;
    var Qx = Ax + fQ * (Bx - Ax);
    var Qy = Ay + fQ * (By - Ay);
    geom.Qx = Qx; geom.Qy = Qy;

    // Normal to face AB (pointing outward-left)
    var n1Ang = Math.PI + halfA; // outward-left normal angle from +x
    // Wait: face AB vector A->B is (-sin(halfA), +cos(halfA))
    // Outward-left normal is (-cos(halfA), -sin(halfA))
    var n1x = -Math.cos(halfA), n1y = -Math.sin(halfA);
    // Inward normal is (+cos(halfA), +sin(halfA))
    var in1x = Math.cos(halfA), in1y = Math.sin(halfA);

    // Draw Normal N1 at Q
    ctx.save();
    ctx.strokeStyle = dark ? '#94a3b8' : '#64748b';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(Qx + n1x * 135, Qy + n1y * 135);
    ctx.lineTo(Qx + in1x * 95, Qy + in1y * 95);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Incident ray coming toward Q at angle i BELOW the outward normal N1
    // Rotate outward normal (n1x, n1y) counter-clockwise by -iDeg (towards base B)
    var n1BaseAng = Math.atan2(n1y, n1x);
    var incOutAng = n1BaseAng - state.iDeg * DEG; // direction from Q back toward source
    var srcLen = 215;
    var Sx = Qx + Math.cos(incOutAng) * srcLen;
    var Sy = Qy + Math.sin(incOutAng) * srcLen;
    geom.incHandleX = Sx;
    geom.incHandleY = Sy;

    // Draw protractor arc for angle i
    ctx.save();
    ctx.strokeStyle = dark ? '#fde68a' : '#b45309';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(Qx, Qy, 44, incOutAng, n1BaseAng);
    ctx.stroke();
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = dark ? '#fde68a' : '#92400e';
    var iMidAng = (incOutAng + n1BaseAng) / 2;
    ctx.fillText('i=' + state.iDeg.toFixed(1) + '°', Qx + Math.cos(iMidAng) * 62, Qy + Math.sin(iMidAng) * 62);
    ctx.restore();

    // Draw Incident Ray S -> Q
    var rayColor = wave.color;
    ctx.strokeStyle = rayColor;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(Sx, Sy);
    ctx.lineTo(Qx, Qy);
    ctx.stroke();
    drawArrowHead(ctx, (Sx + Qx) / 2, (Sy + Qy) / 2, Qx - Sx, Qy - Sy, rayColor);

    // Refracted ray direction inside prism: rotate inward normal (in1x, in1y) by -r1Deg toward base
    var in1BaseAng = Math.atan2(in1y, in1x);
    var refAng = in1BaseAng - sol.r1Deg * DEG;
    var dRefX = Math.cos(refAng), dRefY = Math.sin(refAng);

    // Intersect refracted ray with face AC
    var hitAC = intersectLines(Qx, Qy, dRefX, dRefY, Ax, Ay, Cx - Ax, Cy - Ay);
    var Rx = hitAC ? hitAC.x : Cx - 60;
    var Ry = hitAC ? hitAC.y : Cy - 60;
    geom.Rx = Rx; geom.Ry = Ry;

    // Draw internal refracted ray Q -> R
    ctx.strokeStyle = rayColor;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(Qx, Qy);
    ctx.lineTo(Rx, Ry);
    ctx.stroke();

    // Normal N2 on face AC: outward-right normal (+cos(halfA), -sin(halfA))
    var n2x = Math.cos(halfA), n2y = -Math.sin(halfA);
    ctx.save();
    ctx.strokeStyle = dark ? '#94a3b8' : '#64748b';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(Rx - n2x * 80, Ry - n2y * 80);
    ctx.lineTo(Rx + n2x * 130, Ry + n2y * 130);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    if (sol.tir) {
      // TOTAL INTERNAL REFLECTION off face AC toward base BC!
      var dotN = dRefX * n2x + dRefY * n2y;
      var reflX = dRefX - 2 * dotN * n2x;
      var reflY = dRefY - 2 * dotN * n2y;
      var hitBC = intersectLines(Rx, Ry, reflX, reflY, Bx, By, Cx - Bx, Cy - By);
      var Tx = hitBC ? hitBC.x : Rx - 60;
      var Ty = hitBC ? hitBC.y : By;

      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(Rx, Ry);
      ctx.lineTo(Tx, Ty);
      ctx.stroke();
      drawArrowHead(ctx, (Rx + Tx) / 2, (Ry + Ty) / 2, Tx - Rx, Ty - Ry, '#dc2626');

      ctx.beginPath(); ctx.arc(Rx, Ry, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#dc2626'; ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('TIR! r₂=' + sol.r2Deg.toFixed(1) + '° ≥ i_c', Rx + 78, Ry - 12);
    } else {
      // Emergent ray leaving face AC at angle e BELOW outward normal N2
      var n2BaseAng = Math.atan2(n2y, n2x);
      var emAng = n2BaseAng + sol.eDeg * DEG;
      var dEmX = Math.cos(emAng), dEmY = Math.sin(emAng);
      geom.emDirX = dEmX; geom.emDirY = dEmY;

      var Ex = Rx + dEmX * 230;
      var Ey = Ry + dEmY * 230;

      ctx.strokeStyle = rayColor;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(Rx, Ry);
      ctx.lineTo(Ex, Ey);
      ctx.stroke();
      drawArrowHead(ctx, (Rx + Ex) / 2, (Ry + Ey) / 2, Ex - Rx, Ey - Ry, rayColor);

      // Dashed forward extension of incident ray & backward extension of emergent ray to show D
      var incDirX = Qx - Sx, incDirY = Qy - Sy;
      var devPt = intersectLines(Qx, Qy, incDirX, incDirY, Rx, Ry, -dEmX, -dEmY);
      if (devPt) {
        ctx.save();
        ctx.strokeStyle = dark ? 'rgba(248,250,252,0.45)' : 'rgba(15,23,42,0.38)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(Qx, Qy); ctx.lineTo(devPt.x + incDirX * 0.25, devPt.y + incDirY * 0.25); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(Rx, Ry); ctx.lineTo(devPt.x, devPt.y); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#15803d';
        ctx.font = 'bold 12px monospace';
        ctx.fillText('D = ' + sol.D_deg.toFixed(1) + '°', devPt.x, devPt.y - 18);
        ctx.restore();
      }

      // Label e near R
      ctx.fillStyle = dark ? '#93c5fd' : '#1e40af';
      ctx.font = 'bold 12px monospace';
      var eMidAng = (n2BaseAng + emAng) / 2;
      ctx.fillText('e=' + sol.eDeg.toFixed(1) + '°', Rx + Math.cos(eMidAng) * 60, Ry + Math.sin(eMidAng) * 60);

      // Internal r1, r2 labels
      ctx.font = '11px monospace';
      ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
      ctx.fillText('r₁=' + sol.r1Deg.toFixed(1) + '°', Qx + 42, Qy + 24);
      ctx.fillText('r₂=' + sol.r2Deg.toFixed(1) + '°', Rx - 44, Ry + 24);
    }

    // Draggable handle on incident ray
    ctx.beginPath();
    ctx.arc(Sx, Sy, 13, 0, Math.PI * 2);
    ctx.fillStyle = state.dragging === 'ray' ? '#eab308' : rayColor;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Optional 4-Pin Optical Alignment Mode
    if (state.pinMode) {
      var p1x = Qx + Math.cos(incOutAng) * 70, p1y = Qy + Math.sin(incOutAng) * 70;
      var p2x = Qx + Math.cos(incOutAng) * 150, p2y = Qy + Math.sin(incOutAng) * 150;
      drawPin(ctx, p1x, p1y, 'P₁', '#1d4ed8', false);
      drawPin(ctx, p2x, p2y, 'P₂', '#1d4ed8', false);
      drawPin(ctx, state.p3.x, state.p3.y, 'P₃', '#dc2626', state.dragging === 'p3');
      drawPin(ctx, state.p4.x, state.p4.y, 'P₄', '#dc2626', state.dragging === 'p4');
    }
  }

  function drawPin(ctx, x, y, lbl, col, active) {
    ctx.beginPath();
    ctx.arc(x, y, active ? 13 : 9, 0, Math.PI * 2);
    ctx.fillStyle = active ? '#eab308' : col;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, x, y);
  }

  function drawArrowHead(ctx, x, y, dx, dy, color) {
    var ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(7, 0); ctx.lineTo(-6, -5); ctx.lineTo(-6, 5); ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 4. Pointer Events: Drag Incident Ray OR Image Pins P3/P4
  // --------------------------------------------------------------------------
  canvas.addEventListener('pointerdown', function (ev) {
    var rect = canvas.getBoundingClientRect();
    var px = (ev.clientX - rect.left) * (960 / rect.width);
    var py = (ev.clientY - rect.top) * (500 / rect.height);
    if (state.pinMode) {
      if (Math.hypot(px - state.p3.x, py - state.p3.y) < 32) { state.dragging = 'p3'; return; }
      if (Math.hypot(px - state.p4.x, py - state.p4.y) < 32) { state.dragging = 'p4'; return; }
    }
    state.dragging = 'ray';
    updateAngleFromPointer(px, py);
    try { canvas.setPointerCapture(ev.pointerId); } catch (_) {}
  });

  function updateAngleFromPointer(px, py) {
    var halfA = (state.A / 2) * DEG;
    var n1BaseAng = Math.atan2(-Math.sin(halfA), -Math.cos(halfA));
    var ptrAng = Math.atan2(py - geom.Qy, px - geom.Qx);
    var diffDeg = (n1BaseAng - ptrAng) * RAD;
    while (diffDeg > 180) diffDeg -= 360;
    while (diffDeg < -180) diffDeg += 360;
    state.iDeg = Math.round(clamp(diffDeg, 20, 75) * 2) / 2;
    state.done.vary = true;
    refreshAll();
  }

  canvas.addEventListener('pointermove', function (ev) {
    if (!state.dragging) return;
    var rect = canvas.getBoundingClientRect();
    var px = (ev.clientX - rect.left) * (960 / rect.width);
    var py = (ev.clientY - rect.top) * (500 / rect.height);
    if (state.dragging === 'p3') {
      state.p3.x = clamp(px, 40, 920); state.p3.y = clamp(py, 40, 460);
      refreshAll();
    } else if (state.dragging === 'p4') {
      state.p4.x = clamp(px, 40, 920); state.p4.y = clamp(py, 40, 460);
      refreshAll();
    } else {
      updateAngleFromPointer(px, py);
    }
  });

  function endDrag() { state.dragging = null; }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // --------------------------------------------------------------------------
  // 5. UI Updates, ObsTable & PlotEngine
  // --------------------------------------------------------------------------
  function checkPinCollinearity(sol) {
    if (sol.tir) return false;
    function perpDist(p) {
      var dx = p.x - geom.Rx, dy = p.y - geom.Ry;
      return Math.abs(dx * geom.emDirY - dy * geom.emDirX);
    }
    return perpDist(state.p3) < 16 && perpDist(state.p4) < 16;
  }

  function refreshAll() {
    var mu = getMu();
    var sol = solvePrism(state.iDeg, state.A, mu);
    var noise = state.noiseEnabled ? state.noiseDeg : 0;

    $('liveI').textContent = state.iDeg.toFixed(1) + '°';
    $('statI').textContent = state.iDeg.toFixed(1);
    $('statR1').textContent = sol.r1Deg.toFixed(1);
    $('statR2').textContent = sol.r2Deg.toFixed(1);
    $('statIc').textContent = sol.icDeg.toFixed(1) + '°';

    $('tirBanner').classList.toggle('hidden', !sol.tir);
    if (sol.tir) {
      $('statE').textContent = 'TIR';
      $('statD').textContent = 'TIR';
      $('prismBadge').textContent = 'TIR (NO EMERGENCE)';
      $('prismBadge').className = 'status-pill is-tir';
      $('minDevBadge').textContent = 'r₂ ≥ i_c';
    } else {
      var eDisp = sol.eDeg + noise;
      var dDisp = sol.D_deg + noise;
      $('statE').textContent = eDisp.toFixed(1);
      $('statD').textContent = dDisp.toFixed(1) + '°';
      var isDm = Math.abs(state.iDeg - sol.eDeg) <= 1.4;
      if (isDm) state.done.dm = true;
      $('prismBadge').textContent = isDm ? 'MIN DEVIATION (D_m)' : 'REFRACTING';
      $('prismBadge').className = 'status-pill ' + (isDm ? 'is-dm' : '');
      $('minDevBadge').textContent = isDm ? 'i ≈ e (D_m) ✓' : 'i ≠ e';
    }

    $('pinStatusBadge').classList.toggle('hidden', !state.pinMode);
    if (state.pinMode) {
      var okPins = checkPinCollinearity(sol);
      $('pinStatusBadge').textContent = okPins ? 'Pins Aligned ✓' : 'Align P₃ / P₄';
      $('pinStatusBadge').className = 'pin-status' + (okPins ? ' is-ok' : '');
    }

    var pBtns = document.querySelectorAll('.preset-btn');
    for (var i = 0; i < pBtns.length; i++) {
      var v = parseFloat(pBtns[i].getAttribute('data-i'));
      pBtns[i].classList.toggle('is-active', Math.abs(v - state.iDeg) < 0.3);
    }

    renderGuide();
    renderCanvas();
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
      caption: 'Prism Incidence vs Deviation Observations',
      exportFilename: 'phy-b05-prism-deviation.csv',
      columns: [
        { key: 'i', label: 'i', unit: '°', format: function (v) { return Number(v).toFixed(1); } },
        { key: 'r1', label: 'r₁', unit: '°', format: function (v) { return Number(v).toFixed(1); } },
        { key: 'r2', label: 'r₂', unit: '°', format: function (v) { return Number(v).toFixed(1); } },
        { key: 'e', label: 'e', unit: '°', format: function (v) { return Number(v).toFixed(1); } },
        { key: 'D', label: 'D', unit: '°', format: function (v) { return Number(v).toFixed(1); } }
      ],
      summaryFn: function (rows) {
        if (!rows.length) return [];
        var minRow = rows.reduce(function (best, r) { return Number(r.D) < Number(best.D) ? r : best; }, rows[0]);
        var Dm = Number(minRow.D);
        var muComp = Math.sin(((state.A + Dm) / 2) * DEG) / Math.sin((state.A / 2) * DEG);
        state.done.mu = true;
        var items = [
          { label: 'Min D_m', value: Dm.toFixed(1) + '°', highlight: true },
          { label: 'Computed μ', value: muComp.toFixed(3), highlight: true }
        ];
        if (state.materialId !== 'unknown') {
          var err = Math.abs(muComp - getMu()) / getMu() * 100;
          items.push({ label: '% Error', value: err.toFixed(2) + '%' });
        }
        return items;
      },
      onChange: function (rows) {
        $('readingCountBadge').textContent = rows.length + (rows.length === 1 ? ' reading' : ' readings');
        if (rows.length >= 1 && window.LabShell) window.LabShell.markPracticed();
        if (rows.length >= 4) {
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
    var mu = getMu();
    var showTheory = !(state.materialId === 'unknown' && document.documentElement.getAttribute('data-mode') === 'exam');

    var expPts = rows.map(function (r) { return { x: Number(r.i), y: Number(r.D) }; })
      .sort(function (a, b) { return a.x - b.x; });

    var series = [];
    if (showTheory) {
      var curve = [];
      for (var ang = 28; ang <= 72; ang += 1) {
        var s = solvePrism(ang, state.A, mu);
        if (!s.tir) curve.push({ x: ang, y: s.D_deg });
      }
      series.push({ name: 'Theory U-Curve', type: 'line', dashed: true, color: '#b45309', data: curve });
    }
    if (expPts.length) {
      series.push({ name: 'Observed', type: 'scatter', color: '#1d4ed8', data: expPts });
    }

    window.PlotEngine.create('#plotMount', {
      title: 'D vs i Curve',
      xLabel: 'Angle of Incidence i',
      xUnit: '°',
      yLabel: 'Deviation D',
      yUnit: '°',
      series: series,
      emptyText: 'Log (i, D) readings across 35°–60° to locate D_m'
    });
  }

  // Events
  $('prismAngleSelect').addEventListener('change', function (e) {
    state.A = parseInt(e.target.value, 10);
    refreshAll();
    updatePlot();
  });
  $('materialSelect').addEventListener('change', function (e) {
    state.materialId = e.target.value;
    if (state.materialId === 'unknown') state.unknownMu = Math.round((1.45 + Math.random() * 0.27) * 100) / 100;
    refreshAll();
    updatePlot();
  });
  $('waveSelect').addEventListener('change', function (e) {
    state.waveId = e.target.value;
    refreshAll();
    updatePlot();
  });
  $('btnPinMode').addEventListener('click', function () {
    state.pinMode = !state.pinMode;
    $('btnPinMode').setAttribute('aria-pressed', String(state.pinMode));
    refreshAll();
  });
  $('btnNoise').addEventListener('click', function () {
    state.noiseEnabled = !state.noiseEnabled;
    state.noiseDeg = state.noiseEnabled ? (Math.random() - 0.5) * 1.0 : 0;
    $('btnNoise').setAttribute('aria-pressed', String(state.noiseEnabled));
    refreshAll();
  });

  var sBtns = document.querySelectorAll('.step-btn');
  for (var si = 0; si < sBtns.length; si++) {
    sBtns[si].addEventListener('click', function () {
      state.iDeg = Math.round(clamp(state.iDeg + parseFloat(this.getAttribute('data-step')), 20, 75) * 2) / 2;
      state.done.vary = true;
      refreshAll();
      if (window.LabShell) window.LabShell.playSound('tap');
    });
  }
  var pBtns = document.querySelectorAll('.preset-btn');
  for (var pi = 0; pi < pBtns.length; pi++) {
    pBtns[pi].addEventListener('click', function () {
      state.iDeg = parseFloat(this.getAttribute('data-i'));
      state.done.vary = true;
      refreshAll();
      if (window.LabShell) window.LabShell.playSound('tap');
    });
  }

  $('btnSeekDm').addEventListener('click', function () {
    var sol = solvePrism(state.iDeg, state.A, getMu());
    state.iDeg = Math.round(sol.iMinDeg * 2) / 2;
    state.done.dm = true;
    refreshAll();
    if (window.LabShell) window.LabShell.toast('Minimum deviation near i = ' + state.iDeg.toFixed(1) + '° (i = e)', 'success');
  });

  $('btnLogReading').addEventListener('click', function () {
    var sol = solvePrism(state.iDeg, state.A, getMu());
    if (sol.tir) {
      if (window.LabShell) window.LabShell.toast('Cannot log TIR ray — increase angle i!', 'error');
      return;
    }
    var n = state.noiseEnabled ? (Math.random() - 0.5) * 0.8 : 0;
    obsTable.addRow({
      i: state.iDeg,
      r1: sol.r1Deg,
      r2: sol.r2Deg,
      e: sol.eDeg + n,
      D: sol.D_deg + n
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
    var rows = obsTable ? obsTable.getRows() : [];
    var dmText = 'Record readings to determine D_m.';
    if (rows.length) {
      var minRow = rows.reduce(function (b, r) { return Number(r.D) < Number(b.D) ? r : b; }, rows[0]);
      var muVal = Math.sin(((state.A + Number(minRow.D)) / 2) * DEG) / Math.sin((state.A / 2) * DEG);
      dmText = 'Minimum deviation D_m = <strong>' + Number(minRow.D).toFixed(1) + '°</strong>; Computed refractive index μ = <strong>' + muVal.toFixed(3) + '</strong>.';
    }
    window.RecordExporter.open({
      practicalId: PRACTICAL_ID,
      title: 'Prism: Angle of Minimum Deviation by Plotting i vs D Graph',
      aim: 'To determine the angle of minimum deviation for a given prism by plotting a graph between the angle of incidence and the angle of deviation.',
      apparatus: ['Drawing board, white paper sheet & brass thumbtacks', 'Equilateral glass prism (A = ' + state.A + '°)', '4 optical pins, protractor, pencil & scale'],
      formula: 'D = i + e − A   |   μ = sin[(A + D_m) / 2] / sin(A / 2)',
      observationTableHtml: obsTable.toHTMLTable(),
      graphDataUrl: graphDataUrl,
      graphCaption: 'D vs i U-shaped curve locating minimum deviation D_m',
      resultHtml: '<p>' + dmText + '</p>',
      precautions: PRECAUTIONS.en
    });
  });

  function boot() {
    window.LabShell.init({
      practicalId: PRACTICAL_ID,
      code: 'PHY-B5',
      title: 'Prism: Angle of Minimum Deviation (i vs D)',
      subject: 'Physics',
      onStateChange: function () {
        applyLanguage();
        refreshAll();
        updatePlot();
      }
    });
    vivaDrawer = window.VivaDrawer.create({
      title: 'PHY-B5 Viva Voce — External Examiner',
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
