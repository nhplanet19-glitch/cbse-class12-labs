/* ============================================================================
   PHY-B6 — Refractive Index of Glass Slab Using Travelling Microscope
   Wave 4 Virtual Practical Lab | Optical Defocus Eyepiece + Vertical Vernier
   ============================================================================ */
(function () {
  'use strict';

  var PRACTICAL_ID = 'phy-b06';
  var Z_BASE = 2.000;    // Base ink cross plane (cm)
  var Z_MIN = 1.500;
  var Z_MAX = 5.000;
  var MSD = 0.05;        // 1 Main Scale Division (cm)
  var VSD_COUNT = 50;    // 50 VSD = 49 MSD -> LC = 0.001 cm
  var LC = 0.001;

  var MATERIALS = {
    crown: { name: 'Crown Glass', mu: 1.50, tint: 'rgba(186, 230, 253, 0.42)' },
    dense: { name: 'Dense Crown', mu: 1.55, tint: 'rgba(147, 197, 253, 0.45)' },
    flint: { name: 'Flint Glass', mu: 1.62, tint: 'rgba(165, 180, 252, 0.45)' },
    acrylic: { name: 'Acrylic / Perspex', mu: 1.49, tint: 'rgba(209, 250, 229, 0.42)' }
  };

  var VIVA_QUESTIONS = [
    {
      tag: 'Formula',
      q: 'How is the refractive index of a glass slab determined using a travelling microscope?',
      qHi: 'Travelling microscope se glass slab ka refractive index μ kaise nikaala jaata hai?',
      a: 'By measuring three vertical readings: R₁ (ink cross without slab), R₂ (apparent raised cross through slab), and R₃ (lycopodium powder on top of slab). Then μ = Real Depth / Apparent Depth = (R₃ − R₁) / (R₃ − R₂).',
      aHi: 'Teen vertical readings lete hain: R₁ (bina slab ke cross), R₂ (slab ke through dikhne wala cross), aur R₃ (slab ke upar powder). Tab μ = (R₃ − R₁) / (R₃ − R₂).'
    },
    {
      tag: 'Powder',
      q: 'Why is lycopodium powder or fine chalk dust sprinkled on top of the glass slab for reading R₃?',
      qHi: 'Reading R₃ ke liye glass slab ke upar lycopodium powder kyun chhidakte hain?',
      a: 'The top surface of a clean glass slab is transparent and invisible through the microscope; fine lycopodium speckles provide a sharp reference plane to focus accurately at R₃.',
      aHi: 'Saaf glass surface transparent hoti hai; lycopodium powder ke particles microscope ko top surface par sharp focus karne mein madad karte hain.'
    },
    {
      tag: 'Backlash',
      q: 'What is backlash error in a travelling microscope, and how do you avoid it?',
      qHi: 'Travelling microscope mein backlash error kya hota hai aur ise kaise bachte hain?',
      a: 'Backlash error is caused by play/looseness between the screw and nut threads when direction of rotation is reversed. It is avoided by turning the focusing screw in one direction only while taking readings.',
      aHi: 'Screw ko ulta ghumane par threads ke gap ki wajah se backlash error aata hai. Isse bachne ke liye screw ko hamesha ek hi direction mein ghumayein.'
    },
    {
      tag: 'Vernier LC',
      q: 'Calculate the least count of a travelling microscope with 1 MSD = 0.05 cm and 50 VSD = 49 MSD.',
      qHi: 'Agar 1 MSD = 0.05 cm aur 50 VSD = 49 MSD ho to microscope ka least count kya hoga?',
      a: 'LC = 1 MSD − 1 VSD = 1 MSD / 50 = 0.05 cm / 50 = 0.001 cm (0.01 mm).',
      aHi: 'LC = 1 MSD / N = 0.05 / 50 = 0.001 cm (0.01 mm).'
    },
    {
      tag: 'Apparent Shift',
      q: 'What is the normal shift (vertical rise) of the ink cross when viewed through a glass slab of thickness t?',
      qHi: 'Thickness t wale glass slab ke through dekhne par ink cross kitna upar utha hua dikhta hai?',
      a: 'Normal shift d = R₂ − R₁ = t(1 − 1/μ). For crown glass (μ = 1.5), the mark appears raised by one-third of the slab thickness (t/3).',
      aHi: 'Normal shift d = t(1 − 1/μ) hota hai. Crown glass (μ = 1.5) ke liye cross slab ki thickness ka t/3 upar dikhta hai.'
    },
    {
      tag: 'Air Bubbles',
      q: 'Why must the glass slab be placed cleanly without air bubbles or dust beneath it?',
      qHi: 'Glass slab ke neeche dust ya air bubble kyun nahi hona chahiye?',
      a: 'Air gaps or dust tilt the slab and alter the effective optical path, introducing systematic error into both apparent depth and real thickness.',
      aHi: 'Dust ya air gap se slab tircha ho sakta hai aur optical path badalne se R₂ aur R₃ mein error aa jaata hai.'
    }
  ];

  var PRECAUTIONS = {
    en: [
      'Turn the focusing screw in one direction only to avoid backlash error.',
      'Keep the glass slab clean and free from air bubbles or dust under it.',
      'Read the vertical Vernier coincidence carefully using the magnifier.'
    ],
    hi: [
      'Backlash error se bachne ke liye focusing screw ko ek hi direction mein ghumayein.',
      'Glass slab ke neeche dust ya air bubbles bilkul na hone dein.',
      'Vertical Vernier coincidence ko magnifier se dhyaan se padhein.'
    ]
  };

  var state = {
    matKey: 'crown',
    material: null,
    thickness: 1.80,
    hasSlab: false,
    hasPowder: false,
    noiseEnabled: false,
    activeNoise: 0.0,
    zFocus: 2.000,
    r1: null,
    r2: null,
    r3: null,
    plotMode: 'depth', // 'depth' | 'mu'
    dragging: false,
    hasOpenedViva: false,
    hasOpenedRecord: false,
    scopeGeo: null
  };

  var el = {};
  var scopeCanvas, scopeCtx, eyeCanvas, eyeCtx, vernierCanvas, vernierCtx;
  var obsTable = null, plot = null, vivaDrawer = null;

  // Deterministic pseudo-random speckles for lycopodium powder
  var SPECKLES = [];
  for (var si = 0; si < 38; si++) {
    var ang = si * 2.39996;
    var rad = Math.sqrt((si + 0.5) / 38) * 78;
    SPECKLES.push({
      x: Math.cos(ang) * rad,
      y: Math.sin(ang) * rad,
      r: 2.0 + (si % 3) * 0.9
    });
  }

  function loadMaterial(key) {
    state.matKey = key;
    if (key === 'random') {
      state.material = {
        name: 'Exam Unknown Glass',
        mu: Number((1.42 + Math.random() * 0.26).toFixed(2)),
        tint: 'rgba(196, 181, 253, 0.42)'
      };
    } else {
      state.material = Object.assign({}, MATERIALS[key] || MATERIALS.crown);
    }
    rerollNoise();
  }

  function rerollNoise() {
    state.activeNoise = state.noiseEnabled ? ((Math.random() * 2 - 1) * 0.002) : 0.0;
  }

  function getPlanes() {
    var mu = state.material.mu;
    var t = state.thickness;
    var r1Exact = Z_BASE;
    var r2Exact = Z_BASE + t * (1 - 1 / mu);
    var r3Exact = Z_BASE + t;
    return {
      r1: r1Exact,
      r2: r2Exact,
      r3: r3Exact,
      activeTarget: state.hasPowder ? r3Exact : (state.hasSlab ? r2Exact : r1Exact),
      activeLabel: state.hasPowder ? 'R₃ (Powder)' : (state.hasSlab ? 'R₂ (Slab ×)' : 'R₁ (Base ×)')
    };
  }

  function clampZ(val) {
    return Math.round(Math.max(Z_MIN, Math.min(Z_MAX, val)) * 1000) / 1000;
  }

  function cacheDom() {
    el.materialSelect = document.getElementById('materialSelect');
    el.btnSlab = document.getElementById('btnSlab');
    el.slabLabel = document.getElementById('slabLabel');
    el.btnPowder = document.getElementById('btnPowder');
    el.powderLabel = document.getElementById('powderLabel');
    el.btnNoise = document.getElementById('btnNoise');
    el.targetStageBadge = document.getElementById('targetStageBadge');
    el.liveZ = document.getElementById('liveZ');
    el.btnSnapFocus = document.getElementById('btnSnapFocus');
    el.focusBadge = document.getElementById('focusBadge');
    el.valMSR = document.getElementById('valMSR');
    el.valVSR = document.getElementById('valVSR');
    el.valVTotal = document.getElementById('valVTotal');
    el.thickSlider = document.getElementById('thickSlider');
    el.thickVal = document.getElementById('thickVal');
    el.btnResetTrial = document.getElementById('btnResetTrial');
    el.capR1Card = document.getElementById('capR1Card');
    el.capR2Card = document.getElementById('capR2Card');
    el.capR3Card = document.getElementById('capR3Card');
    el.valR1 = document.getElementById('valR1');
    el.valR2 = document.getElementById('valR2');
    el.valR3 = document.getElementById('valR3');
    el.btnCapR1 = document.getElementById('btnCapR1');
    el.btnCapR2 = document.getElementById('btnCapR2');
    el.btnCapR3 = document.getElementById('btnCapR3');
    el.statReal = document.getElementById('statReal');
    el.statApp = document.getElementById('statApp');
    el.statMu = document.getElementById('statMu');
    el.btnLogReading = document.getElementById('btnLogReading');
    el.btnOpenViva = document.getElementById('btnOpenViva');
    el.btnOpenRecord = document.getElementById('btnOpenRecord');
    el.obsTableMount = document.getElementById('obsTableMount');
    el.readingCountBadge = document.getElementById('readingCountBadge');
    el.guideList = document.getElementById('guideList');
    el.guideProgressBadge = document.getElementById('guideProgressBadge');
    el.tabPlotDepth = document.getElementById('tabPlotDepth');
    el.tabPlotMu = document.getElementById('tabPlotMu');
    el.plotMount = document.getElementById('plotMount');
    el.theorySummary = document.getElementById('theorySummary');
    el.circuitMiniWrap = document.getElementById('circuitMiniWrap');
    el.precautionsList = document.getElementById('precautionsList');

    scopeCanvas = document.getElementById('scopeCanvas');
    scopeCtx = scopeCanvas.getContext('2d');
    eyeCanvas = document.getElementById('eyepieceCanvas');
    eyeCtx = eyeCanvas.getContext('2d');
    vernierCanvas = document.getElementById('vernierCanvas');
    vernierCtx = vernierCanvas.getContext('2d');
  }

  function initSharedModules() {
    window.LabShell.init({
      practicalId: PRACTICAL_ID,
      code: 'PHY-B6',
      title: 'Refractive Index of Glass Slab (Travelling Microscope)',
      subject: 'Physics',
      backHref: '../../index.html',
      defaultMode: 'guided',
      defaultLang: 'en',
      onViva: openViva,
      onRecord: openRecord,
      onStateChange: function (s) {
        applyLanguage(s.lang);
        if (vivaDrawer && typeof vivaDrawer.setLang === 'function') vivaDrawer.setLang(s.lang);
        updateAll();
        renderPlot();
      }
    });

    vivaDrawer = window.VivaDrawer.create({
      title: 'PHY-B6 Viva Voce Examiner',
      subtitle: '6 CBSE External Examiner Q&As — Travelling Microscope',
      practicalId: PRACTICAL_ID,
      questions: VIVA_QUESTIONS,
      onOpen: function () { state.hasOpenedViva = true; checkMastery(); },
      onViewed: checkMastery
    });

    obsTable = window.ObsTable.create(el.obsTableMount, {
      caption: 'Travelling Microscope Observations',
      exportFilename: 'phy-b06-travelling-microscope.csv',
      allowDelete: true,
      allowClear: true,
      emptyMessage: 'Capture R₁, R₂, R₃ in order and tap "+ Log Trial to Table".',
      columns: [
        { key: 't', label: 't', unit: 'cm' },
        { key: 'r1', label: 'R₁', unit: 'cm' },
        { key: 'r2', label: 'R₂', unit: 'cm' },
        { key: 'r3', label: 'R₃', unit: 'cm' },
        { key: 'realD', label: 'Real', unit: 'cm' },
        { key: 'appD', label: 'App.', unit: 'cm' },
        { key: 'mu', label: 'μ' }
      ],
      summaryFn: function (rows) {
        var valid = rows.filter(function (r) { return isFinite(Number(r.mu)) && Number(r.mu) > 1; });
        if (!valid.length) return [];
        var meanMu = valid.reduce(function (a, r) { return a + Number(r.mu); }, 0) / valid.length;
        var out = [{ label: 'Mean μ', value: meanMu.toFixed(3), highlight: true }];
        if (window.LabShell.getState().mode === 'guided' || rows.length >= 3) {
          var errPct = Math.abs(meanMu - state.material.mu) / state.material.mu * 100;
          out.push({ label: 'True μ', value: state.material.mu.toFixed(2) });
          out.push({ label: '% Error', value: errPct.toFixed(2), unit: '%' });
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
      title: 'Real vs Apparent Depth',
      xLabel: 'Apparent Depth (R₃−R₂)', yLabel: 'Real Depth (R₃−R₁)',
      xUnit: 'cm', yUnit: 'cm',
      showGrid: true, showLegend: true, series: [], refLines: []
    });
  }

  function checkMastery() {
    var rows = obsTable ? obsTable.getRows() : [];
    if (rows.length >= 1) window.LabShell.markPracticed(PRACTICAL_ID);
    if (rows.length >= 2 && (state.hasOpenedViva || state.hasOpenedRecord || rows.length >= 3)) {
      window.LabShell.markMastered(PRACTICAL_ID);
    }
  }

  function getVernierParts(zVal) {
    // 1 MSD = 0.05 cm, 50 VSD = 49 MSD, LC = 0.001 cm
    var stepsFromZero = Math.round(zVal / LC);
    var msdIdx = Math.floor(stepsFromZero / VSD_COUNT);
    var vsr = stepsFromZero % VSD_COUNT;
    var msr = msdIdx * MSD;
    return { msr: msr, vsr: vsr, total: msr + vsr * LC };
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

  function renderScopeCanvas() {
    var W = 960, H = 430;
    sizeCanvasDPR(scopeCanvas, scopeCtx, W, H);
    var ctx = scopeCtx;
    var isDark = window.LabShell.getState().theme === 'dark';
    var planes = getPlanes();

    ctx.fillStyle = isDark ? '#141b26' : '#f4f1ea';
    ctx.fillRect(0, 0, W, H);

    // Coordinate map: z = 1.5 cm -> y = 365, z = 5.0 cm -> y = 95
    var yBase = 365, yTop = 95;
    var zToY = function (z) { return yBase - ((z - Z_MIN) / (Z_MAX - Z_MIN)) * (yBase - yTop); };
    var yToZ = function (y) { return Z_MIN + ((yBase - y) / (yBase - yTop)) * (Z_MAX - Z_MIN); };
    state.scopeGeo = { zToY: zToY, yToZ: yToZ, H: H };

    // Cast-iron base plate
    ctx.fillStyle = isDark ? '#1e293b' : '#334155';
    roundRect(ctx, 110, 368, 740, 34, 6); ctx.fill();

    // Vertical brass pillar + engraved scale
    ctx.fillStyle = '#b45309';
    ctx.fillRect(190, 56, 36, 314);
    ctx.fillStyle = '#faf5e8';
    ctx.fillRect(226, 56, 32, 314);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 1;
    ctx.strokeRect(226, 56, 32, 314);

    ctx.font = 'bold 10px JetBrains Mono, monospace'; ctx.fillStyle = '#1e293b'; ctx.textAlign = 'left';
    for (var zt = 1.5; zt <= 5.01; zt += 0.1) {
      var ty = zToY(zt);
      var isHalf = Math.abs((zt * 2) - Math.round(zt * 2)) < 0.01;
      ctx.beginPath(); ctx.moveTo(226, ty); ctx.lineTo(226 + (isHalf ? 15 : 8), ty); ctx.stroke();
      if (isHalf) ctx.fillText(zt.toFixed(1), 262, ty + 3);
    }

    // White stage card with black ink cross (R1)
    var r1Y = zToY(planes.r1);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5;
    roundRect(ctx, 450, r1Y - 4, 290, 14, 3); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(585, r1Y - 12); ctx.lineTo(605, r1Y + 2);
    ctx.moveTo(605, r1Y - 12); ctx.lineTo(585, r1Y + 2);
    ctx.stroke();

    // Glass Slab (if placed)
    var r3Y = zToY(planes.r3);
    var r2Y = zToY(planes.r2);
    if (state.hasSlab) {
      ctx.fillStyle = state.material.tint;
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2;
      ctx.fillRect(465, r3Y, 260, r1Y - r3Y);
      ctx.strokeRect(465, r3Y, 260, r1Y - r3Y);

      // Apparent raised cross (R2) dashed
      ctx.save();
      ctx.strokeStyle = 'rgba(220,38,38,0.65)';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(585, r2Y - 6); ctx.lineTo(605, r2Y + 6);
      ctx.moveTo(605, r2Y - 6); ctx.lineTo(585, r2Y + 6);
      ctx.stroke();
      ctx.restore();
    }

    // Lycopodium powder speckles on top surface (R3)
    if (state.hasPowder) {
      ctx.fillStyle = '#ca8a04';
      for (var p = 0; p < 16; p++) {
        ctx.beginPath();
        ctx.arc(490 + p * 14, r3Y - 2, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Guide plane lines in Guided Mode
    if (window.LabShell.getState().mode === 'guided') {
      [[planes.r1, 'R₁', '#dc2626'], state.hasSlab ? [planes.r2, 'R₂', '#0284c7'] : null, state.hasPowder ? [planes.r3, 'R₃', '#b45309'] : null].forEach(function (pl) {
        if (!pl) return;
        var py = zToY(pl[0]);
        ctx.save();
        ctx.strokeStyle = pl[2]; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(295, py); ctx.lineTo(765, py); ctx.stroke();
        ctx.fillStyle = pl[2]; ctx.font = 'bold 11px JetBrains Mono, monospace'; ctx.textAlign = 'left';
        ctx.fillText(pl[1] + ' (' + pl[0].toFixed(2) + ')', 772, py + 4);
        ctx.restore();
      });
    }

    // Draggable Microscope Carriage
    var curY = zToY(state.zFocus);
    var armY = curY - 76;
    ctx.fillStyle = '#475569'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2;
    roundRect(ctx, 182, armY - 14, 82, 28, 5); ctx.fill(); ctx.stroke();
    // Horizontal arm
    ctx.fillStyle = '#64748b';
    roundRect(ctx, 260, armY - 10, 345, 20, 4); ctx.fill(); ctx.stroke();
    // Vertical brass barrel
    var bGrad = ctx.createLinearGradient(576, 0, 614, 0);
    bGrad.addColorStop(0, '#92400e'); bGrad.addColorStop(0.5, '#facc15'); bGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = bGrad;
    roundRect(ctx, 578, armY - 52, 34, 96, 5); ctx.fill(); ctx.stroke();
    // Objective lens cone pointing right at curY
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(584, armY + 44); ctx.lineTo(606, armY + 44);
    ctx.lineTo(600, armY + 62); ctx.lineTo(590, armY + 62);
    ctx.closePath(); ctx.fill();

    // Dashed focal plane marker line
    ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(530, curY); ctx.lineTo(660, curY); ctx.stroke();
    ctx.setLineDash([]);

    // Live z pill beside barrel
    ctx.fillStyle = isDark ? '#0f172a' : '#17202e';
    roundRect(ctx, 622, armY - 12, 86, 24, 6); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 12px JetBrains Mono, monospace'; ctx.textAlign = 'center';
    ctx.fillText(state.zFocus.toFixed(3), 665, armY + 4);
  }

  function renderEyepiece() {
    var W = 220, H = 220, cx = 110, cy = 110, rad = 102;
    sizeCanvasDPR(eyeCanvas, eyeCtx, W, H);
    var ctx = eyeCtx;
    var planes = getPlanes();
    var err = Math.abs(state.zFocus - planes.activeTarget);
    var isSharp = err <= 0.015;
    var blurPx = Math.min(12, Math.max(0, err * 16));

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.clip();

    // Illuminated field
    var grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, rad);
    grad.addColorStop(0, '#fefce8');
    grad.addColorStop(1, '#e7e5e4');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Apply real optical defocus blur to target object
    ctx.save();
    if (typeof ctx.filter === 'string') {
      ctx.filter = blurPx > 0.2 ? ('blur(' + blurPx.toFixed(1) + 'px)') : 'none';
    }
    if (state.hasPowder) {
      // Lycopodium golden speckles
      ctx.fillStyle = '#a16207';
      SPECKLES.forEach(function (sp) {
        ctx.beginPath();
        ctx.arc(cx + sp.x, cy + sp.y, sp.r + blurPx * 0.15, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      // Black/red ink cross
      ctx.strokeStyle = state.hasSlab ? '#0369a1' : '#b91c1c';
      ctx.lineWidth = 5 + blurPx * 0.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 46, cy - 46); ctx.lineTo(cx + 46, cy + 46);
      ctx.moveTo(cx + 46, cy - 46); ctx.lineTo(cx - 46, cy + 46);
      ctx.stroke();
    }
    ctx.restore();

    // Razor-sharp eyepiece crosshairs (always in focus!)
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - rad, cy); ctx.lineTo(cx + rad, cy);
    ctx.moveTo(cx, cy - rad); ctx.lineTo(cx, cy + rad);
    ctx.stroke();
    ctx.restore();

    // Outer eyepiece rim
    ctx.strokeStyle = isSharp ? '#15803d' : '#334155';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, rad - 2, 0, Math.PI * 2); ctx.stroke();

    el.focusBadge.textContent = isSharp ? 'SHARP ✓' : ('Δz = ' + err.toFixed(3));
    el.focusBadge.className = 'focus-badge' + (isSharp ? ' is-sharp' : '');
  }

  function renderVernier() {
    var W = 320, H = 160;
    sizeCanvasDPR(vernierCanvas, vernierCtx, W, H);
    var ctx = vernierCtx;
    var isDark = window.LabShell.getState().theme === 'dark';
    var vp = getVernierParts(state.zFocus);

    ctx.fillStyle = isDark ? '#141b26' : '#fdfbf5';
    roundRect(ctx, 2, 2, W - 4, H - 4, 8); ctx.fill();
    ctx.strokeStyle = isDark ? '#394861' : '#cbd5e1'; ctx.lineWidth = 1.5; ctx.stroke();

    // Main Scale bar (top half)
    ctx.fillStyle = isDark ? '#1e293b' : '#f1ede3';
    ctx.fillRect(14, 18, W - 28, 52);
    ctx.strokeStyle = isDark ? '#cbd5e1' : '#1e293b'; ctx.lineWidth = 1.2;
    var pxPerMsd = 12;
    var startMsd = Math.floor(vp.msr / MSD) - 2;
    var zeroX = 36 + (vp.msr / MSD - startMsd) * pxPerMsd;

    ctx.font = 'bold 9px JetBrains Mono, monospace'; ctx.fillStyle = isDark ? '#e2e8f0' : '#1e293b'; ctx.textAlign = 'center';
    for (var m = 0; m < 23; m++) {
      var mIdx = startMsd + m;
      var val = mIdx * MSD;
      var x = 36 + m * pxPerMsd;
      var isMaj = mIdx % 10 === 0;
      ctx.beginPath(); ctx.moveTo(x, 70); ctx.lineTo(x, 70 - (isMaj ? 24 : 13)); ctx.stroke();
      if (isMaj && val >= 0) ctx.fillText(val.toFixed(1), x, 36);
    }

    // Sliding Vernier Scale (bottom half)
    ctx.fillStyle = isDark ? '#273549' : '#fef3c7';
    ctx.fillRect(zeroX - 6, 72, 22 * pxPerMsd, 56);
    ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.2;
    ctx.strokeRect(zeroX - 6, 72, 22 * pxPerMsd, 56);

    var showV = vp.vsr;
    var winStart = Math.max(0, Math.min(30, showV - 8));
    for (var v = 0; v <= 20; v++) {
      var div = winStart + v;
      if (div > 50) break;
      var vx = zeroX + v * (pxPerMsd * 0.98);
      var isMatch = div === vp.vsr;
      ctx.strokeStyle = isMatch ? '#15803d' : (isDark ? '#fde68a' : '#78350f');
      ctx.lineWidth = isMatch ? 2.6 : 1;
      ctx.beginPath(); ctx.moveTo(vx, 72); ctx.lineTo(vx, 72 + (div % 10 === 0 ? 22 : 13)); ctx.stroke();
      if (isMatch) {
        ctx.fillStyle = '#15803d'; ctx.font = 'bold 10px JetBrains Mono, monospace';
        ctx.fillText('★' + div, vx, 114);
      } else if (div % 10 === 0) {
        ctx.fillStyle = isDark ? '#fde68a' : '#78350f'; ctx.font = 'bold 9px JetBrains Mono, monospace';
        ctx.fillText(String(div), vx, 112);
      }
    }

    el.valMSR.textContent = vp.msr.toFixed(2) + ' cm';
    el.valVSR.textContent = String(vp.vsr);
    el.valVTotal.textContent = vp.total.toFixed(3) + ' cm';
  }

  function updateAll() {
    var planes = getPlanes();
    el.liveZ.textContent = state.zFocus.toFixed(3) + ' cm';
    el.targetStageBadge.textContent = 'Focus: ' + planes.activeLabel;
    el.thickVal.textContent = state.thickness.toFixed(2) + ' cm';
    el.btnSlab.setAttribute('aria-pressed', state.hasSlab ? 'true' : 'false');
    el.btnPowder.setAttribute('aria-pressed', state.hasPowder ? 'true' : 'false');
    el.slabLabel.textContent = state.hasSlab ? 'Remove Glass Slab' : 'Place Glass Slab';
    el.powderLabel.textContent = state.hasPowder ? 'Clear Powder' : 'Sprinkle Lycopodium Powder';

    el.valR1.textContent = state.r1 !== null ? state.r1.toFixed(3) : '—';
    el.valR2.textContent = state.r2 !== null ? state.r2.toFixed(3) : '—';
    el.valR3.textContent = state.r3 !== null ? state.r3.toFixed(3) : '—';
    el.capR1Card.classList.toggle('is-captured', state.r1 !== null);
    el.capR2Card.classList.toggle('is-captured', state.r2 !== null);
    el.capR3Card.classList.toggle('is-captured', state.r3 !== null);

    if (state.r1 !== null && state.r2 !== null && state.r3 !== null && state.r3 > state.r2 && state.r2 > state.r1) {
      var realD = state.r3 - state.r1;
      var appD = state.r3 - state.r2;
      el.statReal.textContent = realD.toFixed(3) + ' cm';
      el.statApp.textContent = appD.toFixed(3) + ' cm';
      el.statMu.textContent = (realD / appD).toFixed(3);
    } else {
      el.statReal.textContent = '—';
      el.statApp.textContent = '—';
      el.statMu.textContent = '—';
    }

    renderScopeCanvas();
    renderEyepiece();
    renderVernier();
    updateGuidedChecklist();
  }

  function renderPlot() {
    if (!plot) return;
    var rows = obsTable ? obsTable.getRows() : [];
    var isDark = window.LabShell.getState().theme === 'dark';

    if (state.plotMode === 'depth') {
      var maxApp = 2.0;
      var line = [{ x: 0, y: 0 }, { x: maxApp, y: maxApp * state.material.mu }];
      var pts = rows.map(function (r) { return { x: Number(r.appD), y: Number(r.realD) }; })
        .filter(function (p) { return isFinite(p.x) && isFinite(p.y); });
      plot.setConfig({
        title: 'Real vs Apparent Depth (Slope = μ)',
        xLabel: 'Apparent Depth', yLabel: 'Real Depth',
        xUnit: 'cm', yUnit: 'cm',
        xRange: [0, maxApp], yRange: [0, 3.0]
      });
      plot.setData([
        { name: 'Slope = ' + state.material.mu.toFixed(2), color: '#b45309', type: 'dashed', data: line, lineWidth: 2 },
        { name: 'Logged', color: isDark ? '#60a5fa' : '#1d4ed8', type: 'scatter', data: pts, pointRadius: 6 }
      ], []);
    } else {
      var mPts = rows.map(function (r, i) { return { x: i + 1, y: Number(r.mu) }; });
      plot.setConfig({
        title: 'Refractive Index μ vs Trial',
        xLabel: 'Trial #', yLabel: 'μ',
        xUnit: '', yUnit: '',
        xRange: [0.5, Math.max(4.5, mPts.length + 0.5)], yRange: [1.3, 1.8]
      });
      plot.setData([
        { name: 'Measured μ', color: isDark ? '#60a5fa' : '#1d4ed8', type: 'line-scatter', data: mPts, pointRadius: 6, lineWidth: 2 }
      ], [{ axis: 'y', value: state.material.mu, label: 'True ' + state.material.mu.toFixed(2), color: '#b45309', dashed: true }]);
    }
  }

  function updateGuidedChecklist() {
    var lang = window.LabShell.getState().lang;
    var rows = obsTable ? obsTable.getRows() : [];
    var steps = [
      { done: state.r1 !== null, en: 'Focus on the base ink × (no slab) and tap "Set R₁".', hi: 'Bina slab ke base × par focus karein aur "Set R₁" dabayein.' },
      { done: state.r2 !== null, en: 'Click "Place Glass Slab", raise to focus apparent ×, tap "Set R₂".', hi: 'Slab rakhein, apparent × par focus karein aur "Set R₂" dabayein.' },
      { done: state.r3 !== null, en: 'Click "Sprinkle Lycopodium Powder", focus on speckles, tap "Set R₃".', hi: 'Powder chhidkein, particles par focus karein aur "Set R₃" dabayein.' },
      { done: rows.length >= 1, en: 'Tap "+ Log Trial to Table" to compute μ = (R₃−R₁)/(R₃−R₂).', hi: '"+ Log Trial to Table" dabakar μ calculate karein.' }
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
      ? 'Travelling microscope se teen readings R₁ (base ×), R₂ (slab ke through ×) aur R₃ (slab par powder) lekar refractive index μ = (R₃−R₁)/(R₃−R₂) nikaalte hain.'
      : 'A travelling microscope measures vertical positions of a base ink cross (R₁), its raised apparent image through the glass slab (R₂), and lycopodium speckles on the slab top (R₃) to find μ = (R₃ − R₁) / (R₃ − R₂).';
    el.precautionsList.innerHTML = (PRECAUTIONS[lang] || PRECAUTIONS.en).map(function (t) { return '<li>' + t + '</li>'; }).join('');
  }

  function getCircuitSvgMarkup() {
    return (
      '<svg viewBox="0 0 440 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Glass Slab Apparent Depth Diagram">' +
      '  <rect x="2" y="2" width="436" height="146" rx="8" fill="#faf8f3" stroke="#d9d4c7" stroke-width="1.5"/>' +
      '  <rect x="110" y="54" width="220" height="68" fill="rgba(186,230,253,0.45)" stroke="#0284c7" stroke-width="2"/>' +
      '  <line x1="80" y1="122" x2="360" y2="122" stroke="#334155" stroke-width="2"/>' +
      '  <text x="220" y="136" text-anchor="middle" fill="#dc2626" font-size="10" font-weight="bold">R₁ (Ink ×)</text>' +
      '  <line x1="220" y1="122" x2="180" y2="54" stroke="#dc2626" stroke-width="1.6"/>' +
      '  <line x1="220" y1="122" x2="260" y2="54" stroke="#dc2626" stroke-width="1.6"/>' +
      '  <line x1="180" y1="54" x2="152" y2="18" stroke="#0284c7" stroke-width="1.6"/>' +
      '  <line x1="260" y1="54" x2="288" y2="18" stroke="#0284c7" stroke-width="1.6"/>' +
      '  <line x1="180" y1="54" x2="220" y2="96" stroke="#0284c7" stroke-width="1.2" stroke-dasharray="3 3"/>' +
      '  <line x1="260" y1="54" x2="220" y2="96" stroke="#0284c7" stroke-width="1.2" stroke-dasharray="3 3"/>' +
      '  <circle cx="220" cy="96" r="4" fill="#0284c7"/>' +
      '  <text x="234" y="100" fill="#0284c7" font-size="10" font-weight="bold">R₂</text>' +
      '  <text x="342" y="58" fill="#b45309" font-size="10" font-weight="bold">R₃ (Top)</text>' +
      '</svg>'
    );
  }

  function openViva() { state.hasOpenedViva = true; vivaDrawer.open(); checkMastery(); }

  function openRecord() {
    state.hasOpenedRecord = true;
    var rows = obsTable ? obsTable.getRows() : [];
    var meanMu = rows.length ? rows.reduce(function (a, r) { return a + Number(r.mu); }, 0) / rows.length : null;
    window.RecordExporter.open({
      practicalId: PRACTICAL_ID,
      title: 'PHY-B6: Refractive Index of Glass Slab Using a Travelling Microscope',
      aim: 'To determine the refractive index of a glass slab using a travelling microscope.',
      apparatus: ['Travelling microscope (LC = 0.001 cm)', 'Rectangular glass slab', 'Lycopodium powder / fine chalk dust', 'White paper with ink cross'],
      theoryHtml: '<p>When viewed normally through a glass slab, an ink mark at the base (<code>R₁</code>) appears raised to <code>R₂</code>. With powder on top (<code>R₃</code>), <code>μ = Real Depth / Apparent Depth = (R₃ − R₁) / (R₃ − R₂)</code>.</p>',
      formula: 'Real = R₃ − R₁   |   Apparent = R₃ − R₂   |   μ = (R₃ − R₁) / (R₃ − R₂)',
      circuitSvg: getCircuitSvgMarkup(),
      observationTableHtml: obsTable ? obsTable.toHTMLTable() : '',
      graphDataUrl: plot ? plot.toDataURL('image/png') : '',
      graphCaption: state.plotMode === 'depth' ? 'Figure: Real Depth vs Apparent Depth (Slope = μ)' : 'Figure: Refractive Index μ vs Trial',
      calculationHtml: meanMu !== null ? '<p>Mean Refractive Index: <strong>μ = ' + meanMu.toFixed(3) + '</strong> (' + state.material.name + ')</p>' : '<p>Log trials to populate calculations.</p>',
      resultHtml: meanMu !== null ? '<p>The refractive index of the glass slab is <strong>μ = ' + meanMu.toFixed(3) + '</strong>.</p>' : '<p>Pending observations.</p>',
      precautions: PRECAUTIONS.en,
      sourcesOfError: ['Backlash error in rack-and-pinion screw.', 'Improper levelling of microscope base.', 'Subjective blur estimation when focusing.'],
      filename: 'PHY-B6-Travelling-Microscope-Record.html'
    });
    checkMastery();
  }

  function bindEvents() {
    el.materialSelect.addEventListener('change', function () {
      loadMaterial(this.value);
      state.r1 = state.r2 = state.r3 = null;
      if (obsTable && obsTable.getRows().length) obsTable.clear();
      updateAll();
      renderPlot();
    });

    el.btnSlab.addEventListener('click', function () {
      state.hasSlab = !state.hasSlab;
      if (!state.hasSlab) state.hasPowder = false;
      window.LabShell.playSound('click');
      updateAll();
    });

    el.btnPowder.addEventListener('click', function () {
      if (!state.hasSlab) state.hasSlab = true;
      state.hasPowder = !state.hasPowder;
      window.LabShell.playSound('click');
      updateAll();
    });

    el.btnNoise.addEventListener('click', function () {
      state.noiseEnabled = !state.noiseEnabled;
      el.btnNoise.setAttribute('aria-pressed', state.noiseEnabled ? 'true' : 'false');
      rerollNoise();
      updateAll();
    });

    el.thickSlider.addEventListener('input', function () {
      state.thickness = Number(this.value);
      state.r1 = state.r2 = state.r3 = null;
      updateAll();
    });

    el.btnResetTrial.addEventListener('click', function () {
      state.r1 = state.r2 = state.r3 = null;
      state.hasSlab = false; state.hasPowder = false;
      state.zFocus = Z_BASE;
      updateAll();
    });

    document.querySelectorAll('.step-btn[data-step]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.zFocus = clampZ(state.zFocus + Number(this.dataset.step));
        window.LabShell.playSound('tap');
        updateAll();
      });
    });

    el.btnSnapFocus.addEventListener('click', function () {
      var planes = getPlanes();
      state.zFocus = clampZ(planes.activeTarget + state.activeNoise);
      window.LabShell.playSound('null');
      window.LabShell.toast('Focused sharply on ' + planes.activeLabel + ' (z = ' + state.zFocus.toFixed(3) + ' cm)', 'success');
      updateAll();
    });

    el.btnCapR1.addEventListener('click', function () {
      if (state.hasSlab) { window.LabShell.toast('Remove glass slab first to read R₁.', 'warn'); return; }
      state.r1 = state.zFocus;
      window.LabShell.playSound('click');
      updateAll();
    });
    el.btnCapR2.addEventListener('click', function () {
      if (!state.hasSlab || state.hasPowder) { window.LabShell.toast('Place slab (without powder) to read R₂.', 'warn'); return; }
      state.r2 = state.zFocus;
      window.LabShell.playSound('click');
      updateAll();
    });
    el.btnCapR3.addEventListener('click', function () {
      if (!state.hasPowder) { window.LabShell.toast('Sprinkle lycopodium powder to read R₃.', 'warn'); return; }
      state.r3 = state.zFocus;
      window.LabShell.playSound('click');
      updateAll();
    });

    el.btnLogReading.addEventListener('click', function () {
      if (state.r1 === null || state.r2 === null || state.r3 === null) {
        window.LabShell.playSound('error');
        window.LabShell.toast('Capture R₁, R₂, and R₃ first!', 'warn');
        return;
      }
      if (!(state.r3 > state.r2 && state.r2 > state.r1)) {
        window.LabShell.playSound('error');
        window.LabShell.toast('Invalid order: must satisfy R₃ > R₂ > R₁.', 'warn');
        return;
      }
      var realD = state.r3 - state.r1;
      var appD = state.r3 - state.r2;
      var mu = realD / appD;
      obsTable.addRow({
        t: state.thickness.toFixed(2),
        r1: state.r1.toFixed(3),
        r2: state.r2.toFixed(3),
        r3: state.r3.toFixed(3),
        realD: realD.toFixed(3),
        appD: appD.toFixed(3),
        mu: mu.toFixed(3)
      });
      window.LabShell.playSound('log');
      window.LabShell.toast('Logged trial: μ = ' + mu.toFixed(3), 'success');
      rerollNoise();
      renderPlot();
      checkMastery();
    });

    el.btnOpenViva.addEventListener('click', openViva);
    el.btnOpenRecord.addEventListener('click', openRecord);

    el.tabPlotDepth.addEventListener('click', function () {
      state.plotMode = 'depth';
      el.tabPlotDepth.classList.add('is-active'); el.tabPlotMu.classList.remove('is-active');
      renderPlot();
    });
    el.tabPlotMu.addEventListener('click', function () {
      state.plotMode = 'mu';
      el.tabPlotMu.classList.add('is-active'); el.tabPlotDepth.classList.remove('is-active');
      renderPlot();
    });

    scopeCanvas.addEventListener('pointerdown', function (e) {
      if (!state.scopeGeo) return;
      e.preventDefault(); state.dragging = true;
      try { scopeCanvas.setPointerCapture(e.pointerId); } catch (_) {}
      var rect = scopeCanvas.getBoundingClientRect();
      var py = ((e.clientY - rect.top) / rect.height) * 430;
      state.zFocus = clampZ(state.scopeGeo.yToZ(py + 14));
      updateAll();
    });
    scopeCanvas.addEventListener('pointermove', function (e) {
      if (!state.dragging || !state.scopeGeo) return;
      e.preventDefault();
      var rect = scopeCanvas.getBoundingClientRect();
      var py = ((e.clientY - rect.top) / rect.height) * 430;
      state.zFocus = clampZ(state.scopeGeo.yToZ(py + 14));
      updateAll();
    });
    function endDrag(e) {
      if (!state.dragging) return;
      state.dragging = false;
      try { scopeCanvas.releasePointerCapture(e.pointerId); } catch (_) {}
    }
    scopeCanvas.addEventListener('pointerup', endDrag);
    scopeCanvas.addEventListener('pointercancel', endDrag);

    window.addEventListener('resize', function () {
      renderScopeCanvas();
      renderEyepiece();
      renderVernier();
      if (plot && typeof plot.render === 'function') plot.render();
    });
  }

  function boot() {
    cacheDom();
    loadMaterial('crown');
    initSharedModules();
    el.circuitMiniWrap.innerHTML = getCircuitSvgMarkup();
    applyLanguage(window.LabShell.getState().lang);
    bindEvents();
    updateAll();
    renderPlot();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
