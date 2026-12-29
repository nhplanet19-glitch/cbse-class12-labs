/* ============================================================================
   PHY-A2 — Resistance of a Wire Using Metre Bridge
   Flagship Wave 0 Virtual Practical Lab | Real Wheatstone/Thevenin Physics
   Integrates: LabShell, ObsTable, PlotEngine, VernierLoupe, VivaDrawer, RecordExporter
   ============================================================================ */
(function () {
  'use strict';

  var PRACTICAL_ID = 'phy-a02';

  // --------------------------------------------------------------------------
  // 1. Physics Constants & Verified Materials Database (from @scientist)
  // --------------------------------------------------------------------------
  var MATERIALS = {
    nichrome: {
      id: 'nichrome',
      name: 'Nichrome',
      rho: 1.10e-6,     // Ω·m at 20 °C
      L: 0.60,          // m
      d_mm: 0.42,       // mm (SWG 27 approx)
      e1: 0.42,         // cm end error at 0 cm
      e2: 0.34,         // cm end error at 100 cm
      color: '#6b7280'
    },
    constantan: {
      id: 'constantan',
      name: 'Constantan (Eureka)',
      rho: 4.90e-7,
      L: 1.00,
      d_mm: 0.40,
      e1: 0.38,
      e2: 0.29,
      color: '#9ca3af'
    },
    manganin: {
      id: 'manganin',
      name: 'Manganin',
      rho: 4.40e-7,
      L: 0.85,
      d_mm: 0.36,
      e1: 0.45,
      e2: 0.31,
      color: '#a39a8c'
    }
  };

  // Standard 8-key brass plug Resistance Box (total up to 190 Ω)
  var PLUG_DEFS = [
    { id: 'p1', ohm: 1 },
    { id: 'p2a', ohm: 2 },
    { id: 'p2b', ohm: 2 },
    { id: 'p5', ohm: 5 },
    { id: 'p10', ohm: 10 },
    { id: 'p20', ohm: 20 },
    { id: 'p50', ohm: 50 },
    { id: 'p100', ohm: 100 }
  ];

  // Circuit constants
  var EMF = 1.5;        // Leclanché cell (V)
  var R_WIRE = 3.2;     // Bridge wire resistance over 100 cm (Ω)
  var LAMBDA = R_WIRE / 100; // Ω/cm
  var G_RES = 60;       // Galvanometer internal resistance (Ω)
  var MAX_DIV = 30;     // Zero-center galvanometer scale ±30 divisions
  var NULL_THRESH_DIV = 0.45; // Visual "NULL" lock tolerance

  // 8 Authentic CBSE External Examiner Viva Q&As (EN + natural Hinglish)
  var VIVA_QUESTIONS = [
    {
      tag: 'Principle',
      q: 'Why is the metre bridge named so, and what principle does it work on?',
      qHi: 'Metre bridge ko yeh naam kyun diya gaya hai aur yeh kis principle par kaam karta hai?',
      a: 'It uses a 1 m (100 cm) uniform resistance wire and works on the principle of a balanced Wheatstone bridge (P/Q = R/X at null deflection).',
      aHi: 'Ismein 1 metre (100 cm) ka uniform resistance wire hota hai aur yeh balanced Wheatstone bridge ke principle par kaam karta hai (null point par P/Q = R/X).'
    },
    {
      tag: 'Apparatus',
      q: 'Why are thick copper strips used to connect the gaps in a metre bridge?',
      qHi: 'Metre bridge mein gaps ko connect karne ke liye thick copper strips kyun use karte hain?',
      a: 'Thick copper strips have very low resistivity and large cross-sectional area, making their resistance negligible compared to the bridge wire and resistance box.',
      aHi: 'Copper ki resistivity bahut kam hoti hai aur thick strip ka cross-sectional area zyada hota hai, isliye unka resistance negligible maana jaata hai.'
    },
    {
      tag: 'Error Analysis',
      q: 'What is end error in a metre bridge, and how do you minimize it?',
      qHi: 'End error kya hota hai aur ise kaise minimize kiya jaata hai?',
      a: 'End error arises from imperfect soldering/contact resistance at the 0 cm and 100 cm ends and non-coincidence of wire ends with scale marks. It is minimized by interchanging the resistance box R and unknown wire X in the two gaps and taking the mean value.',
      aHi: '0 cm aur 100 cm ends par contact/soldering resistance aur scale ke zero ke mismatch ki wajah se end error aata hai. R aur X ko left/right gaps mein swap karke readings ka mean lene se yeh minimize hota hai.'
    },
    {
      tag: 'Accuracy',
      q: 'Why should the null point ideally lie near the middle (40–60 cm) of the wire?',
      qHi: 'Null point hamesha 40–60 cm ke beech (middle mein) kyun hona chahiye?',
      a: 'The percentage error in X due to scale reading uncertainty (Δl) is minimum when l = 50 cm, where ΔX/X = Δl[1/l + 1/(100−l)] is smallest.',
      aHi: 'Scale reading ki uncertainty (Δl) ki wajah se X mein % error 50 cm par sabse kam hota hai, kyunki 1/l + 1/(100−l) wahan minimum hota hai.'
    },
    {
      tag: 'Precaution',
      q: 'Why should the jockey NOT be dragged roughly along the bridge wire?',
      qHi: 'Jockey ko bridge wire par ragad kar (drag karke) kyun nahi chalana chahiye?',
      a: 'Dragging scrapes the wire, changing its cross-sectional area non-uniformly, which violates the assumption of uniform resistance per unit length (R ∝ l) and shifts the balance point.',
      aHi: 'Ragadne se wire kahin patla ho sakta hai, jisse uska cross-sectional area non-uniform ho jaata hai aur R ∝ l ka rule toot jaata hai.'
    },
    {
      tag: 'Materials',
      q: 'Why is the bridge wire usually made of manganin or constantan instead of copper?',
      qHi: 'Bridge wire copper ke bajaye manganin ya constantan ka kyun bana hota hai?',
      a: 'Manganin and constantan have high resistivity (so a 1 m wire gives appreciable resistance) and a very low temperature coefficient of resistance (α), so Joule heating does not change resistance significantly.',
      aHi: 'Manganin aur constantan ki resistivity high hoti hai aur temperature coefficient of resistance (α) bahut low hota hai, isliye heat hone par bhi resistance almost constant rehta hai.'
    },
    {
      tag: 'Troubleshooting',
      q: 'What happens if you get one-sided deflection when tapping the jockey at both 0 cm and 100 cm?',
      qHi: 'Agar jockey ko 0 cm aur 100 cm dono par touch karne se deflection ek hi side aaye to kya matlab hai?',
      a: 'It indicates a faulty/open connection, a loose plug in the resistance box, wrong terminal connection, or that R is far too large or too small relative to X so the null point lies outside 0–100 cm.',
      aHi: 'Iska matlab circuit kahin se open/loose hai, galat connection hai, ya R ki value X ke mukable bahut badi ya bahut chhoti hai.'
    },
    {
      tag: 'Sensitivity',
      q: 'When is a Wheatstone bridge most sensitive?',
      qHi: 'Wheatstone bridge sabse zyada sensitive kab hota hai?',
      a: 'It is most sensitive when all four resistances (P, Q, R, X) are of the same order of magnitude (ideally equal), so a small change in l or X produces a maximum galvanometer deflection.',
      aHi: 'Jab chaaron arms ke resistances (P, Q, R, X) same order ke (ya ideal case mein barabar) hote hain, tab slight change par bhi maximum deflection milta hai.'
    }
  ];

  var PRECAUTIONS = {
    en: [
      'Make sure all plug keys in the resistance box and terminal screws are clean and tightly fitted.',
      'Tap the jockey gently along the wire; never drag it roughly across the manganin wire.',
      'Adjust R so that the balancing length l lies in the middle region (40–60 cm) for minimum percentage error.',
      'Always take a pair of readings in Normal and Swapped gap positions to cancel end errors.',
      'Close the battery key K only while taking an observation to avoid unnecessary heating of the wire.'
    ],
    hi: [
      'Resistance box ke sabhi plug keys aur terminals ko tight aur saaf rakhein.',
      'Jockey ko wire par halke se tap karein; rough tareeke se drag na karein.',
      'R ko is tarah set karein ki null point 40–60 cm ke beech aaye (minimum % error ke liye).',
      'End error cancel karne ke liye Normal aur Swapped dono gap modes mein readings zaroor lein.',
      'Sirf reading lete samay battery key K close karein taaki wire garam na ho.'
    ]
  };

  // --------------------------------------------------------------------------
  // 2. Simulation State
  // --------------------------------------------------------------------------
  var state = {
    materialKey: 'nichrome',
    material: null,       // active material object with true X
    noiseEnabled: false,
    resistivityOpen: false,
    keyClosed: true,
    swapped: false,       // false: R left, X right | true: X left, R right
    jockeyTouching: true,
    jockeyPos: 50.0,      // cm (0.0 to 100.0, LC 0.1 cm)
    unplugged: { p2a: true, p2b: true }, // default R = 4 Ω (near Nichrome null)
    dragging: false,
    plotMode: 'x-trial',  // 'x-trial' | 'l-r'
    lastNullSoundAt: 0,
    wasNull: false,
    hasSwappedOnce: false,
    hasOpenedViva: false,
    hasOpenedRecord: false,
    hasMovedJockey: false,
    hasToggledPlug: false,
    // Galvanometer damped spring physics
    galvTheta: 0,
    galvVel: 0,
    galvTarget: 0,
    galvIgMa: 0,
    // Noise drift for current trial
    activeNoiseFactor: 1.0,
    lastRafTime: 0,
    // Cached canvas geometry for pointer hit-testing
    bridgeGeo: null
  };

  function computeWireResistance(mat) {
    var r = (mat.d_mm / 1000) / 2;
    var area = Math.PI * r * r;
    return mat.rho * mat.L / area;
  }

  function makeRandomMaterial() {
    var pool = [
      { name: 'Exam Unknown A (Alloy)', rho: 1.10e-6, color: '#6b7280' },
      { name: 'Exam Unknown B (Alloy)', rho: 4.90e-7, color: '#9ca3af' },
      { name: 'Exam Unknown C (Alloy)', rho: 4.40e-7, color: '#a39a8c' }
    ];
    var pick = pool[Math.floor(Math.random() * pool.length)];
    // Choose L & d so X lands nicely between 2.2 Ω and 8.8 Ω
    var targetX = 2.4 + Math.random() * 6.0;
    var d_mm = 0.36 + Math.round(Math.random() * 10) * 0.02;
    var r = (d_mm / 1000) / 2;
    var area = Math.PI * r * r;
    var L = Math.max(0.40, Math.min(1.60, (targetX * area) / pick.rho));
    return {
      id: 'random',
      name: pick.name,
      rho: pick.rho,
      L: Number(L.toFixed(2)),
      d_mm: Number(d_mm.toFixed(2)),
      e1: Number((0.25 + Math.random() * 0.35).toFixed(2)),
      e2: Number((0.20 + Math.random() * 0.35).toFixed(2)),
      color: pick.color
    };
  }

  function loadMaterial(key) {
    state.materialKey = key;
    if (key === 'random') {
      state.material = makeRandomMaterial();
    } else {
      var base = MATERIALS[key] || MATERIALS.nichrome;
      state.material = Object.assign({}, base);
    }
    state.material.trueX = computeWireResistance(state.material);
    rerollNoise();
  }

  function rerollNoise() {
    if (!state.noiseEnabled) {
      state.activeNoiseFactor = 1.0;
    } else {
      // ±1.5% realistic experimental uncertainty
      state.activeNoiseFactor = 1 + (Math.random() * 2 - 1) * 0.015;
    }
  }

  function getKnownR() {
    var sum = 0;
    for (var i = 0; i < PLUG_DEFS.length; i++) {
      var p = PLUG_DEFS[i];
      if (state.unplugged[p.id]) sum += p.ohm;
    }
    return sum;
  }

  function getEffectiveX() {
    return state.material.trueX * state.activeNoiseFactor;
  }

  // Exact Thevenin/Wheatstone bridge calculation from @scientist
  function solveBridge(lCm, R, X, swapped) {
    var e1 = state.material.e1;
    var e2 = state.material.e2;
    var P = LAMBDA * (lCm + e1);
    var Q = LAMBDA * (100 - lCm + e2);
    var zL = swapped ? X : R;
    var zR = swapped ? R : X;

    // Guard R = 0 case safely
    if (zL + zR < 1e-6) {
      return { Vth: 0, Rth: G_RES, Ig: 0, rawDiv: 0, theta: 0 };
    }

    var Vth = EMF * (zR / (zL + zR) - Q / (P + Q));
    var Rth = (zL * zR) / (zL + zR) + (P * Q) / (P + Q);
    var Ig = Vth / (Rth + G_RES); // Amperes
    var IgMa = Ig * 1000;

    // Scale sensitivity so 1 cm off null gives crisp readable deflection
    // while large imbalance saturates smoothly at ±30 divisions
    var rawDiv = IgMa * 24;
    var theta = MAX_DIV * Math.tanh(rawDiv / 26);

    return { Vth: Vth, Rth: Rth, Ig: Ig, IgMa: IgMa, rawDiv: rawDiv, theta: theta };
  }

  // Exact theoretical null point l (cm) for current R, X, swapped
  function computeNullLength(R, X, swapped) {
    var e1 = state.material.e1;
    var e2 = state.material.e2;
    var zL = swapped ? X : R;
    var zR = swapped ? R : X;
    if (zL + zR < 1e-9) return 0;
    return (zL / (zL + zR)) * (100 + e1 + e2) - e1;
  }

  function computeFormulaX(R, lCm, swapped) {
    if (R <= 0) return NaN;
    if (!swapped) {
      if (lCm <= 0.05) return NaN;
      return R * (100 - lCm) / lCm;
    } else {
      if (100 - lCm <= 0.05) return NaN;
      return R * lCm / (100 - lCm);
    }
  }

  // --------------------------------------------------------------------------
  // 3. DOM References
  // --------------------------------------------------------------------------
  var el = {};
  var bridgeCanvas, bridgeCtx, galvCanvas, galvCtx;
  var loupe = null, obsTable = null, plot = null, vivaDrawer = null;

  function cacheDom() {
    el.materialSelect = document.getElementById('materialSelect');
    el.btnNoise = document.getElementById('btnNoise');
    el.btnResistivity = document.getElementById('btnResistivity');
    el.btnKeyK = document.getElementById('btnKeyK');
    el.keyKLabel = document.getElementById('keyKLabel');
    el.btnSwapGaps = document.getElementById('btnSwapGaps');
    el.swapLabel = document.getElementById('swapLabel');
    el.gapBadge = document.getElementById('gapBadge');
    el.canvasHint = document.getElementById('canvasHint');
    el.liveLength = document.getElementById('liveLength');
    el.btnJockeyTouch = document.getElementById('btnJockeyTouch');
    el.jockeyTouchLabel = document.getElementById('jockeyTouchLabel');
    el.nullBadge = document.getElementById('nullBadge');
    el.galvDeflection = document.getElementById('galvDeflection');
    el.galvCurrent = document.getElementById('galvCurrent');
    el.loupeMount = document.getElementById('loupeMount');
    el.guideList = document.getElementById('guideList');
    el.guideProgressBadge = document.getElementById('guideProgressBadge');
    el.plugGrid = document.getElementById('plugGrid');
    el.rboxTotal = document.getElementById('rboxTotal');
    el.btnAllPlugsIn = document.getElementById('btnAllPlugsIn');
    el.btnQuickBalance = document.getElementById('btnQuickBalance');
    el.statL = document.getElementById('statL');
    el.stat100L = document.getElementById('stat100L');
    el.statLiveX = document.getElementById('statLiveX');
    el.resistivityPanel = document.getElementById('resistivityPanel');
    el.resLength = document.getElementById('resLength');
    el.resDiameter = document.getElementById('resDiameter');
    el.resComputed = document.getElementById('resComputed');
    el.resStd = document.getElementById('resStd');
    el.btnLogReading = document.getElementById('btnLogReading');
    el.btnOpenViva = document.getElementById('btnOpenViva');
    el.btnOpenRecord = document.getElementById('btnOpenRecord');
    el.obsTableMount = document.getElementById('obsTableMount');
    el.readingCountBadge = document.getElementById('readingCountBadge');
    el.tabPlotX = document.getElementById('tabPlotX');
    el.tabPlotL = document.getElementById('tabPlotL');
    el.plotMount = document.getElementById('plotMount');
    el.precautionsList = document.getElementById('precautionsList');
    el.circuitMiniWrap = document.getElementById('circuitMiniWrap');
    el.theorySummary = document.getElementById('theorySummary');

    bridgeCanvas = document.getElementById('bridgeCanvas');
    bridgeCtx = bridgeCanvas.getContext('2d');
    galvCanvas = document.getElementById('galvCanvas');
    galvCtx = galvCanvas.getContext('2d');
  }

  // --------------------------------------------------------------------------
  // 4. Shared Module Initialization
  // --------------------------------------------------------------------------
  function initSharedModules() {
    window.LabShell.init({
      practicalId: PRACTICAL_ID,
      code: 'PHY-A2',
      title: 'Resistance of a Wire Using Metre Bridge',
      subject: 'Physics',
      backHref: '../../index.html',
      defaultMode: 'guided',
      defaultLang: 'en',
      onViva: openViva,
      onRecord: openRecord,
      onStateChange: function (s) {
        applyLanguage(s.lang);
        if (loupe && typeof loupe.setTheme === 'function') {
          loupe.setTheme(s.theme === 'dark');
        }
        if (vivaDrawer && typeof vivaDrawer.setLang === 'function') {
          vivaDrawer.setLang(s.lang);
        }
        updateGuidedChecklist();
        updateAllReadouts();
        renderPlot();
        renderBridgeCanvas();
      }
    });

    loupe = window.VernierLoupe.create(el.loupeMount, {
      width: 240,
      height: 112,
      mode: 'ruler',
      min: 0,
      max: 100,
      step: 0.1,
      majorTick: 1,
      minorTick: 0.5,
      label: 'Metre Scale',
      unit: 'cm'
    });

    vivaDrawer = window.VivaDrawer.create({
      title: 'PHY-A2 Viva Voce Examiner',
      subtitle: '8 CBSE Class 12 External Examiner Q&As — Metre Bridge',
      practicalId: PRACTICAL_ID,
      questions: VIVA_QUESTIONS,
      onOpen: function () {
        state.hasOpenedViva = true;
        checkMastery();
      },
      onViewed: function () {
        checkMastery();
      }
    });

    obsTable = window.ObsTable.create(el.obsTableMount, {
      caption: 'Metre Bridge Observations',
      exportFilename: 'phy-a02-metre-bridge-observations.csv',
      allowDelete: true,
      allowClear: true,
      emptyMessage: 'Find a null point (θ ≈ 0) and tap "+ Log Reading".',
      columns: [
        { key: 'gap', label: 'Gap Config' },
        { key: 'R', label: 'R', unit: 'Ω', editable: true, type: 'number' },
        { key: 'l', label: 'l', unit: 'cm', editable: true, type: 'number' },
        {
          key: 'lComp',
          label: '100−l',
          unit: 'cm',
          format: function (val, row) {
            var lv = Number(row.l);
            return isFinite(lv) ? (100 - lv).toFixed(1) : '—';
          }
        },
        {
          key: 'X',
          label: 'X',
          unit: 'Ω',
          format: function (val, row) {
            var xv = Number(row.X);
            return isFinite(xv) ? xv.toFixed(2) : '—';
          }
        }
      ],
      summaryFn: function (rows) {
        if (!rows.length) return [];
        var valid = rows.filter(function (r) { return isFinite(Number(r.X)) && Number(r.X) > 0; });
        if (!valid.length) return [];
        var meanX = valid.reduce(function (a, r) { return a + Number(r.X); }, 0) / valid.length;
        var errPct = Math.abs(meanX - state.material.trueX) / state.material.trueX * 100;
        var summary = [
          { label: 'Mean X', value: meanX.toFixed(2), unit: 'Ω', highlight: true }
        ];
        var shellState = window.LabShell.getState();
        // In exam mode hide true value until at least 3 readings are logged
        if (shellState.mode === 'guided' || rows.length >= 3) {
          summary.push({ label: 'True X', value: state.material.trueX.toFixed(2), unit: 'Ω' });
          summary.push({ label: '% Error', value: errPct.toFixed(2), unit: '%' });
        }
        return summary;
      },
      onChange: function (rows) {
        // Recompute derived fields cleanly after any manual cell edit
        var dirty = false;
        rows.forEach(function (row, idx) {
          row.sno = idx + 1;
          var isSwapped = String(row.gap || '').toLowerCase().indexOf('swap') !== -1;
          var rv = Number(row.R);
          var lv = Number(row.l);
          if (isFinite(rv) && isFinite(lv)) {
            row.lComp = Number((100 - lv).toFixed(1));
            var computed = computeFormulaX(rv, lv, isSwapped);
            if (isFinite(computed)) {
              row.X = Number(computed.toFixed(2));
            }
          }
        });
        void dirty;
        el.readingCountBadge.textContent = rows.length + (rows.length === 1 ? ' reading' : ' readings');
        updateResistivityPanel(rows);
        updateGuidedChecklist();
        renderPlot();
        checkMastery();
      }
    });

    plot = window.PlotEngine.create(el.plotMount, {
      title: 'Unknown Resistance X per Trial',
      xLabel: 'Trial #',
      yLabel: 'Resistance X',
      yUnit: 'Ω',
      showGrid: true,
      showLegend: true,
      series: [],
      refLines: []
    });
  }

  function checkMastery() {
    var rows = obsTable ? obsTable.getRows() : [];
    if (rows.length >= 1) {
      window.LabShell.markPracticed(PRACTICAL_ID);
    }
    if (rows.length >= 3 && (state.hasOpenedViva || state.hasOpenedRecord || state.hasSwappedOnce)) {
      window.LabShell.markMastered(PRACTICAL_ID);
    }
  }

  // --------------------------------------------------------------------------
  // 5. Resistance Box Plug UI
  // --------------------------------------------------------------------------
  function buildPlugGrid() {
    el.plugGrid.innerHTML = '';
    PLUG_DEFS.forEach(function (p) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'plug-key';
      btn.dataset.plugId = p.id;
      btn.setAttribute('aria-pressed', state.unplugged[p.id] ? 'true' : 'false');
      btn.setAttribute('aria-label', p.ohm + ' ohm plug key');
      btn.innerHTML =
        '<span class="plug-hole" aria-hidden="true"></span>' +
        '<span class="plug-ohm">' + p.ohm + ' Ω</span>' +
        '<span class="plug-state">' + (state.unplugged[p.id] ? 'OUT' : 'IN') + '</span>';
      btn.addEventListener('click', function () {
        var next = !state.unplugged[p.id];
        state.unplugged[p.id] = next;
        state.hasToggledPlug = true;
        window.LabShell.playSound(next ? 'unplug' : 'plug');
        updatePlugGridUI();
        updatePhysicsTarget();
        updateAllReadouts();
        updateGuidedChecklist();
        renderPlot();
      });
      el.plugGrid.appendChild(btn);
    });
  }

  function updatePlugGridUI() {
    var btns = el.plugGrid.querySelectorAll('.plug-key');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var id = b.dataset.plugId;
      var out = !!state.unplugged[id];
      b.setAttribute('aria-pressed', out ? 'true' : 'false');
      var st = b.querySelector('.plug-state');
      if (st) st.textContent = out ? 'OUT' : 'IN';
    }
    var R = getKnownR();
    el.rboxTotal.textContent = 'R = ' + R + ' Ω';
  }

  function setResistanceExact(targetOhm) {
    // Greedy decomposition across PLUG_DEFS (largest first)
    var sorted = PLUG_DEFS.slice().sort(function (a, b) { return b.ohm - a.ohm; });
    var rem = Math.max(0, Math.round(targetOhm));
    var next = {};
    for (var i = 0; i < sorted.length; i++) {
      if (rem >= sorted[i].ohm) {
        next[sorted[i].id] = true;
        rem -= sorted[i].ohm;
      }
    }
    state.unplugged = next;
    state.hasToggledPlug = true;
    updatePlugGridUI();
    updatePhysicsTarget();
    updateAllReadouts();
    updateGuidedChecklist();
    renderPlot();
  }

  // --------------------------------------------------------------------------
  // 6. Physics & Live Readouts
  // --------------------------------------------------------------------------
  function updatePhysicsTarget() {
    var R = getKnownR();
    var X = getEffectiveX();
    var sol = solveBridge(state.jockeyPos, R, X, state.swapped);

    if (!state.keyClosed || !state.jockeyTouching || R <= 0) {
      state.galvTarget = 0;
      state.galvIgMa = 0;
    } else {
      state.galvTarget = sol.theta;
      state.galvIgMa = sol.IgMa;
    }

    var isNull = state.keyClosed && state.jockeyTouching && R > 0 && Math.abs(state.galvTarget) < NULL_THRESH_DIV;
    if (isNull && !state.wasNull) {
      var now = Date.now();
      if (now - state.lastNullSoundAt > 900) {
        window.LabShell.playSound('null');
        state.lastNullSoundAt = now;
      }
    }
    state.wasNull = isNull;

    // Update Null Badge
    if (!state.keyClosed) {
      el.nullBadge.textContent = 'KEY K OPEN';
      el.nullBadge.className = 'null-badge is-open';
    } else if (!state.jockeyTouching) {
      el.nullBadge.textContent = 'LIFTED';
      el.nullBadge.className = 'null-badge is-open';
    } else if (R <= 0) {
      el.nullBadge.textContent = 'SET R > 0';
      el.nullBadge.className = 'null-badge is-open';
    } else if (isNull) {
      el.nullBadge.textContent = 'NULL ✓';
      el.nullBadge.className = 'null-badge is-null';
    } else {
      el.nullBadge.textContent = state.galvTarget > 0 ? 'RIGHT →' : '← LEFT';
      el.nullBadge.className = 'null-badge';
    }
  }

  function updateAllReadouts() {
    var R = getKnownR();
    var l = state.jockeyPos;
    var comp = 100 - l;
    var liveX = computeFormulaX(R, l, state.swapped);

    el.liveLength.textContent = l.toFixed(1) + ' cm';
    el.statL.textContent = l.toFixed(1);
    el.stat100L.textContent = comp.toFixed(1);
    el.statLiveX.textContent = (R > 0 && isFinite(liveX)) ? liveX.toFixed(2) + ' Ω' : '—';

    el.keyKLabel.textContent = state.keyClosed ? 'Key K: Closed' : 'Key K: Open';
    el.btnKeyK.setAttribute('aria-pressed', state.keyClosed ? 'true' : 'false');

    el.swapLabel.textContent = state.swapped ? 'Gaps: Swapped (X | R)' : 'Gaps: Normal (R | X)';
    el.gapBadge.textContent = state.swapped ? 'Left: X | Right: R' : 'Left: R | Right: X';
    el.btnSwapGaps.setAttribute('aria-pressed', state.swapped ? 'true' : 'false');

    el.jockeyTouchLabel.textContent = state.jockeyTouching ? 'Jockey: Touching' : 'Jockey: Lifted';
    el.btnJockeyTouch.setAttribute('aria-pressed', state.jockeyTouching ? 'true' : 'false');

    if (loupe) {
      var isNull = state.keyClosed && state.jockeyTouching && R > 0 && Math.abs(state.galvTarget) < NULL_THRESH_DIV;
      loupe.updateRuler(l, {
        label: 'Jockey Position',
        subLabel: isNull ? 'NULL BALANCE' : 'LC = 0.1 cm',
        highlightColor: isNull ? '#15803d' : '#1d4ed8'
      });
    }

    updateResistivityPanel(obsTable ? obsTable.getRows() : []);
  }

  function updateResistivityPanel(rows) {
    var m = state.material;
    el.resLength.textContent = m.L.toFixed(2) + ' m';
    el.resDiameter.textContent = m.d_mm.toFixed(2) + ' mm';
    el.resStd.textContent = m.rho.toExponential(2) + ' Ω·m';

    var valid = (rows || []).filter(function (r) { return isFinite(Number(r.X)) && Number(r.X) > 0; });
    if (valid.length > 0) {
      var meanX = valid.reduce(function (a, r) { return a + Number(r.X); }, 0) / valid.length;
      var r = (m.d_mm / 1000) / 2;
      var computedRho = meanX * (Math.PI * r * r) / m.L;
      el.resComputed.textContent = computedRho.toExponential(2) + ' Ω·m';
    } else {
      el.resComputed.textContent = '—';
    }
  }

  // --------------------------------------------------------------------------
  // 7. High-DPI Metre Bridge Canvas Renderer
  // --------------------------------------------------------------------------
  function sizeCanvasDPR(canvas, ctx, logicalW, logicalH) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var targetW = Math.round(logicalW * dpr);
    var targetH = Math.round(logicalH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function renderBridgeCanvas() {
    var W = 960, H = 540;
    sizeCanvasDPR(bridgeCanvas, bridgeCtx, W, H);
    var ctx = bridgeCtx;
    var isDark = window.LabShell.getState().theme === 'dark';

    // Background bench surface
    ctx.fillStyle = isDark ? '#141b26' : '#efece4';
    ctx.fillRect(0, 0, W, H);

    // Subtle bench grain lines
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.025)' : 'rgba(111,69,31,0.05)';
    ctx.lineWidth = 1;
    for (var gy = 18; gy < H; gy += 22) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(W, gy);
      ctx.stroke();
    }

    // Wooden Metre Bridge Baseboard
    var boardX = 56, boardY = 176, boardW = 848, boardH = 212;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    var woodGrad = ctx.createLinearGradient(0, boardY, 0, boardY + boardH);
    woodGrad.addColorStop(0, '#b9834d');
    woodGrad.addColorStop(0.5, '#9d6836');
    woodGrad.addColorStop(1, '#7c4d24');
    ctx.fillStyle = woodGrad;
    roundRect(ctx, boardX, boardY, boardW, boardH, 10);
    ctx.fill();
    ctx.restore();

    // Board wood grain highlight
    ctx.strokeStyle = 'rgba(255,235,200,0.12)';
    ctx.lineWidth = 1.5;
    for (var i = 0; i < 6; i++) {
      var wy = boardY + 26 + i * 32;
      ctx.beginPath();
      ctx.moveTo(boardX + 10, wy);
      ctx.bezierCurveTo(boardX + 260, wy - 4, boardX + 600, wy + 5, boardX + boardW - 10, wy);
      ctx.stroke();
    }
    ctx.strokeStyle = '#5a3517';
    ctx.lineWidth = 2.5;
    roundRect(ctx, boardX, boardY, boardW, boardH, 10);
    ctx.stroke();

    // Wire coordinate mapping (0 cm -> wireX0, 100 cm -> wireX1)
    var wireX0 = 110, wireX1 = 850, wireLenPx = wireX1 - wireX0;
    var wireY = 336;
    state.bridgeGeo = { wireX0: wireX0, wireX1: wireX1, wireY: wireY, logicalW: W, logicalH: H };

    // Thick Copper L-Strips (Left, Center, Right)
    var stripTopY = 204;
    var copperGrad = ctx.createLinearGradient(0, stripTopY, 0, wireY);
    copperGrad.addColorStop(0, '#e39956');
    copperGrad.addColorStop(0.5, '#c87533');
    copperGrad.addColorStop(1, '#9e531c');
    ctx.fillStyle = copperGrad;
    ctx.strokeStyle = '#6c3710';
    ctx.lineWidth = 1.5;

    // Left L-strip
    ctx.beginPath();
    ctx.moveTo(86, stripTopY);
    ctx.lineTo(240, stripTopY);
    ctx.lineTo(240, stripTopY + 34);
    ctx.lineTo(122, stripTopY + 34);
    ctx.lineTo(122, wireY + 12);
    ctx.lineTo(86, wireY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right L-strip
    ctx.beginPath();
    ctx.moveTo(874, stripTopY);
    ctx.lineTo(720, stripTopY);
    ctx.lineTo(720, stripTopY + 34);
    ctx.lineTo(838, stripTopY + 34);
    ctx.lineTo(838, wireY + 12);
    ctx.lineTo(874, wireY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Center T/Rect Copper Strip
    roundRect(ctx, 355, stripTopY, 250, 34, 4);
    ctx.fill();
    ctx.stroke();

    // Left Gap Component (R or X) & Right Gap Component (X or R)
    var R = getKnownR();
    drawGapComponent(ctx, 240, 355, stripTopY + 17, !state.swapped, R, isDark);
    drawGapComponent(ctx, 605, 720, stripTopY + 17, state.swapped, R, isDark);

    // Binding screw terminals
    var terminals = [
      { x: 104, y: 221, lbl: 'A (0)' },
      { x: 226, y: 221, lbl: '' },
      { x: 370, y: 221, lbl: '' },
      { x: 480, y: 221, lbl: 'B' },
      { x: 590, y: 221, lbl: '' },
      { x: 734, y: 221, lbl: '' },
      { x: 856, y: 221, lbl: 'C (100)' }
    ];
    terminals.forEach(function (t) {
      drawBrassTerminal(ctx, t.x, t.y);
    });
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('A (0 cm)', 104, 198);
    ctx.textAlign = 'right';
    ctx.fillText('B (G)', 464, 198);
    ctx.textAlign = 'center';
    ctx.fillText('C (100 cm)', 856, 198);

    // Metre Scale (wooden/ivory ruler just above the wire)
    var scaleY = 276, scaleH = 44;
    ctx.fillStyle = '#faf5e8';
    ctx.strokeStyle = '#785a32';
    ctx.lineWidth = 1.5;
    roundRect(ctx, wireX0 - 10, scaleY, wireLenPx + 20, scaleH, 3);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#261e14';
    ctx.fillStyle = '#261e14';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.textAlign = 'center';

    for (var cm = 0; cm <= 100; cm++) {
      var tx = wireX0 + (cm / 100) * wireLenPx;
      var isMajor = cm % 10 === 0;
      var isMid = cm % 5 === 0;
      var th = isMajor ? 16 : (isMid ? 11 : 6);
      ctx.lineWidth = isMajor ? 1.5 : 0.9;
      ctx.beginPath();
      ctx.moveTo(tx, scaleY + scaleH);
      ctx.lineTo(tx, scaleY + scaleH - th);
      ctx.stroke();
      if (isMajor) {
        ctx.fillText(String(cm), tx, scaleY + 18);
      }
    }

    // Uniform Manganin/Constantan Bridge Wire (0–100 cm)
    ctx.strokeStyle = '#3d352e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(wireX0, wireY);
    ctx.lineTo(wireX1, wireY);
    ctx.stroke();
    ctx.strokeStyle = '#b4b0a8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(wireX0, wireY - 0.5);
    ctx.lineTo(wireX1, wireY - 0.5);
    ctx.stroke();

    // Terminal clamps for wire ends A and C
    drawBrassTerminal(ctx, wireX0, wireY);
    drawBrassTerminal(ctx, wireX1, wireY);

    // Lower external circuit: Leclanché Cell (E = 1.5V) + Plug Key K
    var cellY = 468;
    ctx.strokeStyle = state.keyClosed ? '#dc2626' : '#9ca3af';
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(104, 221);
    ctx.lineTo(70, 221);
    ctx.lineTo(70, cellY);
    ctx.lineTo(360, cellY);
    ctx.stroke();

    ctx.strokeStyle = state.keyClosed ? '#2563eb' : '#9ca3af';
    ctx.beginPath();
    ctx.moveTo(856, 221);
    ctx.lineTo(890, 221);
    ctx.lineTo(890, cellY);
    ctx.lineTo(615, cellY);
    ctx.stroke();

    // Cell symbol + housing
    ctx.fillStyle = isDark ? '#1e2838' : '#ffffff';
    ctx.strokeStyle = isDark ? '#394861' : '#cbd5e1';
    ctx.lineWidth = 1.5;
    roundRect(ctx, 360, cellY - 30, 128, 60, 8);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = isDark ? '#e2e8f0' : '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(404, cellY - 16);
    ctx.lineTo(404, cellY + 16);
    ctx.moveTo(418, cellY - 9);
    ctx.lineTo(418, cellY + 9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(360, cellY);
    ctx.lineTo(404, cellY);
    ctx.moveTo(418, cellY);
    ctx.lineTo(488, cellY);
    ctx.stroke();

    ctx.fillStyle = isDark ? '#e2e8f0' : '#17202e';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('E = 1.5 V', 424, cellY - 36);
    ctx.font = 'bold 13px monospace';
    ctx.fillStyle = '#dc2626';
    ctx.fillText('+', 392, cellY - 6);
    ctx.fillStyle = '#2563eb';
    ctx.fillText('−', 430, cellY - 6);

    // Key K box
    ctx.fillStyle = isDark ? '#1e2838' : '#ffffff';
    ctx.strokeStyle = state.keyClosed ? '#15803d' : '#b45309';
    ctx.lineWidth = 2;
    roundRect(ctx, 515, cellY - 24, 100, 48, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = state.keyClosed ? '#15803d' : '#b45309';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(488, cellY);
    ctx.lineTo(542, cellY);
    ctx.moveTo(588, cellY);
    ctx.lineTo(615, cellY);
    ctx.stroke();
    if (state.keyClosed) {
      // Closed brass plug dot
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(565, cellY, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#854d0e';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.fillStyle = isDark ? '#0f172a' : '#f1f5f9';
      ctx.beginPath();
      ctx.arc(565, cellY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = isDark ? '#e2e8f0' : '#17202e';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText(state.keyClosed ? 'Key K (IN)' : 'Key K (OUT)', 565, cellY - 31);

    // Top Center Galvanometer Connection Wire -> Jockey
    var jockeyX = wireX0 + (state.jockeyPos / 100) * wireLenPx;
    var jockeyLift = state.jockeyTouching ? 0 : -20;

    // Small overhead Galvanometer indicator badge at top center
    ctx.fillStyle = isDark ? '#1e2838' : '#ffffff';
    ctx.strokeStyle = isDark ? '#60a5fa' : '#1d4ed8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(480, 74, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isDark ? '#e2e8f0' : '#17202e';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('G', 480, 74);
    ctx.textBaseline = 'alphabetic';

    // Mini needle inside schematic G
    var miniAngle = (state.galvTheta / MAX_DIV) * 0.9;
    ctx.strokeStyle = Math.abs(state.galvTheta) < NULL_THRESH_DIV && state.keyClosed && state.jockeyTouching ? '#16a34a' : '#dc2626';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(480, 96);
    ctx.lineTo(480 + Math.sin(miniAngle) * 28, 96 - Math.cos(miniAngle) * 28);
    ctx.stroke();

    // Wire from B terminal to G
    ctx.strokeStyle = '#0d9488';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(480, 221);
    ctx.lineTo(480, 108);
    ctx.stroke();

    // Flexible lead wire from G (bottom-right rim) to Jockey top
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 3;
    ctx.beginPath();
    var gExitX = 480 + 24;
    var gExitY = 74 + 24;
    ctx.moveTo(gExitX, gExitY);
    ctx.bezierCurveTo(
      gExitX + (jockeyX - gExitX) * 0.45, 134,
      jockeyX, 168,
      jockeyX, wireY - 82 + jockeyLift
    );
    ctx.stroke();

    // Subtle Guided Mode Null Zone highlight along scale
    if (window.LabShell.getState().mode === 'guided' && R > 0) {
      var ideal = computeNullLength(R, getEffectiveX(), state.swapped);
      if (ideal >= 0 && ideal <= 100) {
        var nx = wireX0 + (ideal / 100) * wireLenPx;
        ctx.fillStyle = 'rgba(21,128,61,0.16)';
        ctx.fillRect(nx - 14, wireY - 12, 28, 24);
      }
    }

    // Draw Brass Jockey (generous visual halo when dragging/touching)
    var jyTip = wireY + jockeyLift;
    var isNull = state.keyClosed && state.jockeyTouching && R > 0 && Math.abs(state.galvTarget) < NULL_THRESH_DIV;

    if (isNull) {
      ctx.save();
      ctx.fillStyle = 'rgba(22, 163, 74, 0.25)';
      ctx.beginPath();
      ctx.arc(jockeyX, wireY, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Contact tip glow / pointer
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    // Brass knife-edge body
    var jGrad = ctx.createLinearGradient(jockeyX - 10, jyTip, jockeyX + 10, jyTip);
    jGrad.addColorStop(0, '#92400e');
    jGrad.addColorStop(0.5, '#facc15');
    jGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = jGrad;
    ctx.beginPath();
    ctx.moveTo(jockeyX, jyTip);
    ctx.lineTo(jockeyX - 11, jyTip - 26);
    ctx.lineTo(jockeyX + 11, jyTip - 26);
    ctx.closePath();
    ctx.fill();

    // Ebonite insulated handle
    ctx.fillStyle = state.dragging ? '#1d4ed8' : '#1f2937';
    roundRect(ctx, jockeyX - 13, jyTip - 82, 26, 56, 8);
    ctx.fill();
    ctx.strokeStyle = state.dragging ? '#93c5fd' : '#4b5563';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Grip knurl lines
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    for (var k = 0; k < 4; k++) {
      var ky = jyTip - 68 + k * 10;
      ctx.beginPath();
      ctx.moveTo(jockeyX - 8, ky);
      ctx.lineTo(jockeyX + 8, ky);
      ctx.stroke();
    }
    ctx.restore();

    // Live floating readout badge cleanly BELOW the bridge wire (never overlaps terminal B or handle)
    var pillY = wireY + 14;
    ctx.fillStyle = isNull ? '#15803d' : (isDark ? '#0f172a' : '#17202e');
    roundRect(ctx, jockeyX - 38, pillY, 76, 24, 6);
    ctx.fill();
    ctx.strokeStyle = isNull ? '#4ade80' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(state.jockeyPos.toFixed(1) + ' cm', jockeyX, pillY + 16);
  }

  function drawGapComponent(ctx, x1, x2, y, isRBox, R, isDark) {
    var cx = (x1 + x2) / 2;
    var w = x2 - x1;
    // Lead wires
    ctx.strokeStyle = isDark ? '#cbd5e1' : '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x1 + 16, y);
    ctx.moveTo(x2 - 16, y);
    ctx.lineTo(x2, y);
    ctx.stroke();

    if (isRBox) {
      // Mini Resistance Box icon
      ctx.fillStyle = '#292524';
      ctx.strokeStyle = '#c9a23f';
      ctx.lineWidth = 2;
      roundRect(ctx, cx - (w / 2 - 14), y - 24, w - 28, 46, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 13px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('R = ' + R + ' Ω', cx, y + 4);
      ctx.fillStyle = '#e6c675';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.fillText('RES. BOX', cx, y - 30);
    } else {
      // Coiled Unknown Wire X
      ctx.strokeStyle = state.material ? state.material.color : '#6b7280';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      var start = x1 + 16, end = x2 - 16;
      var loops = 6;
      var step = (end - start) / loops;
      ctx.moveTo(start, y);
      for (var i = 0; i < loops; i++) {
        var lx = start + i * step;
        ctx.bezierCurveTo(lx + step * 0.25, y - 18, lx + step * 0.75, y + 18, lx + step, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Unknown X', cx, y - 28);
    }
  }

  function drawBrassTerminal(ctx, x, y) {
    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(x, y, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // --------------------------------------------------------------------------
  // 8. Analog Zero-Center Galvanometer Canvas (Damped Spring Physics)
  // --------------------------------------------------------------------------
  function renderGalvanometer() {
    var W = 320, H = 160;
    sizeCanvasDPR(galvCanvas, galvCtx, W, H);
    var ctx = galvCtx;
    var isDark = window.LabShell.getState().theme === 'dark';

    // Dial face
    ctx.fillStyle = isDark ? '#141b26' : '#fdfbf5';
    roundRect(ctx, 2, 2, W - 4, H - 4, 8);
    ctx.fill();
    ctx.strokeStyle = isDark ? '#394861' : '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.stroke();

    var cx = W / 2, cy = 138, rad = 104;
    var minAng = -Math.PI * 0.36;
    var maxAng = Math.PI * 0.36;

    // Green center null band
    ctx.strokeStyle = 'rgba(22, 163, 74, 0.25)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, rad - 8, -Math.PI / 2 - 0.04, -Math.PI / 2 + 0.04);
    ctx.stroke();

    // Scale arc
    ctx.strokeStyle = isDark ? '#64748b' : '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, -Math.PI / 2 + minAng, -Math.PI / 2 + maxAng);
    ctx.stroke();

    // Division ticks (-30 to +30)
    ctx.font = 'bold 10px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var d = -30; d <= 30; d += 2) {
      var frac = d / MAX_DIV;
      var ang = -Math.PI / 2 + frac * maxAng;
      var isMaj = d % 10 === 0;
      var rIn = rad - (isMaj ? 14 : 7);
      ctx.strokeStyle = d === 0 ? '#15803d' : (isDark ? '#cbd5e1' : '#1e293b');
      ctx.lineWidth = isMaj ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
      ctx.lineTo(cx + Math.cos(ang) * rIn, cy + Math.sin(ang) * rIn);
      ctx.stroke();

      if (isMaj) {
        var rLbl = rad - 26;
        ctx.fillStyle = d === 0 ? '#15803d' : (isDark ? '#cbd5e1' : '#334155');
        ctx.fillText(d === 0 ? '0' : String(Math.abs(d)), cx + Math.cos(ang) * rLbl, cy + Math.sin(ang) * rLbl);
      }
    }

    ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText('G', cx, 92);

    // Needle
    var isNull = state.keyClosed && state.jockeyTouching && getKnownR() > 0 && Math.abs(state.galvTheta) < NULL_THRESH_DIV;
    var nAng = -Math.PI / 2 + (state.galvTheta / MAX_DIV) * maxAng;
    ctx.save();
    ctx.strokeStyle = isNull ? '#16a34a' : '#dc2626';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(nAng) * (rad - 6), cy + Math.sin(nAng) * (rad - 6));
    ctx.stroke();
    ctx.restore();

    // Pivot cap
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e6c675';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function stepAnimationLoop(ts) {
    if (!state.lastRafTime) state.lastRafTime = ts;
    var dt = Math.min(0.05, (ts - state.lastRafTime) / 1000);
    state.lastRafTime = ts;

    // Damped harmonic oscillator for realistic analog needle feel
    var omega0 = 15.0; // natural frequency
    var zeta = 0.62;   // underdamped slightly for authentic meter swing
    var acc = omega0 * omega0 * (state.galvTarget - state.galvTheta) - 2 * zeta * omega0 * state.galvVel;
    state.galvVel += acc * dt;
    state.galvTheta += state.galvVel * dt;

    if (Math.abs(state.galvTarget - state.galvTheta) < 0.01 && Math.abs(state.galvVel) < 0.01) {
      state.galvTheta = state.galvTarget;
      state.galvVel = 0;
    }

    el.galvDeflection.textContent = (state.galvTheta >= 0 ? '+' : '') + state.galvTheta.toFixed(1) + ' div';
    el.galvCurrent.textContent = (state.galvIgMa >= 0 ? '+' : '') + state.galvIgMa.toFixed(2) + ' mA';

    renderGalvanometer();
    renderBridgeCanvas();
    window.requestAnimationFrame(stepAnimationLoop);
  }

  // --------------------------------------------------------------------------
  // 9. Unified Pointer Events for Draggable Jockey (Touch / Stylus / Mouse)
  // --------------------------------------------------------------------------
  function clientXToCm(clientX) {
    var rect = bridgeCanvas.getBoundingClientRect();
    var geo = state.bridgeGeo || { wireX0: 110, wireX1: 850, logicalW: 960 };
    var logicalX = ((clientX - rect.left) / rect.width) * geo.logicalW;
    var frac = (logicalX - geo.wireX0) / (geo.wireX1 - geo.wireX0);
    var cm = Math.max(0, Math.min(100, frac * 100));
    return Math.round(cm * 10) / 10; // snap to LC 0.1 cm
  }

  function bindCanvasPointers() {
    bridgeCanvas.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      state.dragging = true;
      state.jockeyTouching = true;
      state.hasMovedJockey = true;
      if (bridgeCanvas.setPointerCapture) {
        try { bridgeCanvas.setPointerCapture(e.pointerId); } catch (_) {}
      }
      state.jockeyPos = clientXToCm(e.clientX);
      window.LabShell.playSound('tap');
      updatePhysicsTarget();
      updateAllReadouts();
      updateGuidedChecklist();
    });

    bridgeCanvas.addEventListener('pointermove', function (e) {
      if (!state.dragging) return;
      e.preventDefault();
      var next = clientXToCm(e.clientX);
      if (next !== state.jockeyPos) {
        state.jockeyPos = next;
        updatePhysicsTarget();
        updateAllReadouts();
      }
    });

    function endDrag(e) {
      if (!state.dragging) return;
      state.dragging = false;
      if (bridgeCanvas.releasePointerCapture) {
        try { bridgeCanvas.releasePointerCapture(e.pointerId); } catch (_) {}
      }
      updateGuidedChecklist();
    }

    bridgeCanvas.addEventListener('pointerup', endDrag);
    bridgeCanvas.addEventListener('pointercancel', endDrag);
  }

  // --------------------------------------------------------------------------
  // 10. PlotEngine Rendering
  // --------------------------------------------------------------------------
  function renderPlot() {
    if (!plot) return;
    var rows = obsTable ? obsTable.getRows() : [];
    var isDark = window.LabShell.getState().theme === 'dark';

    if (state.plotMode === 'x-trial') {
      var data = rows.map(function (r, i) {
        return { x: i + 1, y: Number(r.X) };
      }).filter(function (pt) { return isFinite(pt.y); });

      var refLines = [];
      if (data.length > 0) {
        var meanX = data.reduce(function (a, p) { return a + p.y; }, 0) / data.length;
        refLines.push({
          axis: 'y',
          value: meanX,
          label: 'Mean ' + meanX.toFixed(2) + ' Ω',
          color: '#15803d',
          dashed: true
        });
      }
      var shellState = window.LabShell.getState();
      if (shellState.mode === 'guided' || rows.length >= 3) {
        refLines.push({
          axis: 'y',
          value: state.material.trueX,
          label: 'True ' + state.material.trueX.toFixed(2) + ' Ω',
          color: '#b45309',
          dashed: false
        });
      }

      plot.setConfig({
        title: 'Unknown Resistance X vs Trial Number',
        xLabel: 'Trial #',
        yLabel: 'Resistance X',
        xUnit: '',
        yUnit: 'Ω',
        xRange: [0.5, Math.max(5.5, data.length + 0.5)]
      });
      plot.setData([
        {
          name: 'Logged X',
          color: isDark ? '#60a5fa' : '#1d4ed8',
          type: 'line-scatter',
          data: data,
          pointRadius: 5,
          lineWidth: 2
        }
      ], refLines);
    } else {
      // l vs R curve (Normal gap theoretical Wheatstone curve + logged points)
      var curve = [];
      for (var rVal = 1; rVal <= 15; rVal += 0.5) {
        var lTheo = computeNullLength(rVal, state.material.trueX, false);
        if (lTheo >= 0 && lTheo <= 100) {
          curve.push({ x: rVal, y: lTheo });
        }
      }
      var normalPts = rows.filter(function (r) {
        return String(r.gap || '').toLowerCase().indexOf('swap') === -1;
      }).map(function (r) { return { x: Number(r.R), y: Number(r.l) }; });

      var swapPts = rows.filter(function (r) {
        return String(r.gap || '').toLowerCase().indexOf('swap') !== -1;
      }).map(function (r) { return { x: Number(r.R), y: Number(r.l) }; });

      plot.setConfig({
        title: 'Balancing Length l vs Known Resistance R',
        xLabel: 'Known R',
        yLabel: 'Balancing Length l',
        xUnit: 'Ω',
        yUnit: 'cm',
        xRange: [0, 16],
        yRange: [0, 100]
      });
      plot.setData([
        {
          name: 'Wheatstone Theory (Normal)',
          color: '#b45309',
          type: 'dashed',
          data: curve,
          lineWidth: 2
        },
        {
          name: 'Logged Normal',
          color: isDark ? '#60a5fa' : '#1d4ed8',
          type: 'scatter',
          data: normalPts,
          pointRadius: 5
        },
        {
          name: 'Logged Swapped',
          color: '#15803d',
          type: 'scatter',
          data: swapPts,
          pointRadius: 5
        }
      ], [
        { axis: 'y', value: 50, label: 'Ideal 50 cm', color: '#64748b', dashed: true }
      ]);
    }
  }

  // --------------------------------------------------------------------------
  // 11. Guided Checklist & Bilingual Support
  // --------------------------------------------------------------------------
  function updateGuidedChecklist() {
    var lang = window.LabShell.getState().lang;
    var rows = obsTable ? obsTable.getRows() : [];
    var hasSwappedRow = rows.some(function (r) {
      return String(r.gap || '').toLowerCase().indexOf('swap') !== -1;
    });
    var isNullNow = state.keyClosed && state.jockeyTouching && getKnownR() > 0 && Math.abs(state.galvTarget) < NULL_THRESH_DIV;

    var steps = [
      {
        done: getKnownR() > 0 && state.hasToggledPlug,
        en: 'Pull out plug keys on the Resistance Box to set a known R (e.g. 3–6 Ω).',
        hi: 'Resistance Box se plug keys nikal kar known R set karein (jaise 3–6 Ω).'
      },
      {
        done: state.hasMovedJockey,
        en: 'Ensure Key K is closed, then drag the jockey across the 0–100 cm wire.',
        hi: 'Key K band (closed) rakhein aur jockey ko 0–100 cm wire par drag karein.'
      },
      {
        done: isNullNow || rows.length >= 1,
        en: 'Locate the null point where galvanometer deflection θ ≈ 0 div (near 40–60 cm).',
        hi: 'Null point dhoondhein jahan galvanometer deflection θ ≈ 0 div ho (40–60 cm ke paas).'
      },
      {
        done: rows.length >= 1,
        en: 'Tap "+ Log Reading" to record R, l, (100−l), and computed X.',
        hi: '"+ Log Reading" dabayein aur R, l, (100−l), aur X ko table mein darj karein.'
      },
      {
        done: hasSwappedRow && rows.length >= 3,
        en: 'Swap Left/Right gaps (Normal ↔ Swapped) and log ≥3 readings to cancel end errors.',
        hi: 'End error kam karne ke liye Left/Right gaps swap karein aur ≥3 readings lein.'
      }
    ];

    var doneCount = 0;
    var activeAssigned = false;
    el.guideList.innerHTML = '';
    steps.forEach(function (st, idx) {
      if (st.done) doneCount++;
      var li = document.createElement('li');
      var cls = 'guide-step';
      if (st.done) cls += ' is-done';
      else if (!activeAssigned) {
        cls += ' is-active';
        activeAssigned = true;
      }
      li.className = cls;
      li.innerHTML =
        '<span class="step-check">' + (st.done ? '✓' : (idx + 1)) + '</span>' +
        '<span>' + (lang === 'hi' ? st.hi : st.en) + '</span>';
      el.guideList.appendChild(li);
    });
    el.guideProgressBadge.textContent = doneCount + ' / ' + steps.length + ' done';
  }

  function applyLanguage(lang) {
    var nodes = document.querySelectorAll('[data-en][data-hi]');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      n.textContent = lang === 'hi' ? n.getAttribute('data-hi') : n.getAttribute('data-en');
    }
    el.theorySummary.textContent = lang === 'hi'
      ? 'Metre bridge balanced Wheatstone bridge ke principle par kaam karta hai. Null point (θ = 0) par dono gaps ke resistances ka ratio wire ki lengths ke ratio ke barabar hota hai.'
      : 'A metre bridge works on the principle of a balanced Wheatstone bridge. When the galvanometer shows zero deflection (null point), the ratio of resistances in the two gaps equals the ratio of the wire segment lengths.';

    var list = PRECAUTIONS[lang] || PRECAUTIONS.en;
    el.precautionsList.innerHTML = list.map(function (item) {
      return '<li>' + item + '</li>';
    }).join('');
  }

  // --------------------------------------------------------------------------
  // 12. Crisp Inline SVG Circuit Diagram (Used in Card & Print Record)
  // --------------------------------------------------------------------------
  function getCircuitSvgMarkup() {
    return (
      '<svg viewBox="0 0 460 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Metre Bridge Circuit Diagram">' +
      '  <rect x="2" y="2" width="456" height="186" rx="8" fill="#faf8f3" stroke="#d9d4c7" stroke-width="1.5"/>' +
      '  <!-- Copper strips -->' +
      '  <path d="M40 50 H110 V64 H56 V135 H40 Z" fill="#c87533" stroke="#7c3d12" stroke-width="1.2"/>' +
      '  <path d="M420 50 H350 V64 H404 V135 H420 Z" fill="#c87533" stroke="#7c3d12" stroke-width="1.2"/>' +
      '  <rect x="175" y="50" width="110" height="14" rx="2" fill="#c87533" stroke="#7c3d12" stroke-width="1.2"/>' +
      '  <!-- Left gap R Box -->' +
      '  <line x1="110" y1="57" x2="122" y2="57" stroke="#1e293b" stroke-width="2"/>' +
      '  <rect x="122" y="42" width="42" height="30" rx="3" fill="#292524" stroke="#b45309" stroke-width="1.5"/>' +
      '  <text x="143" y="61" text-anchor="middle" fill="#fde68a" font-family="monospace" font-size="11" font-weight="bold">R</text>' +
      '  <line x1="164" y1="57" x2="175" y2="57" stroke="#1e293b" stroke-width="2"/>' +
      '  <!-- Right gap Unknown X -->' +
      '  <line x1="285" y1="57" x2="298" y2="57" stroke="#1e293b" stroke-width="2"/>' +
      '  <path d="M298 57 Q304 42 310 57 T322 57 T334 57" fill="none" stroke="#1e293b" stroke-width="2"/>' +
      '  <text x="316" y="40" text-anchor="middle" fill="#1e293b" font-family="monospace" font-size="11" font-weight="bold">X</text>' +
      '  <line x1="334" y1="57" x2="350" y2="57" stroke="#1e293b" stroke-width="2"/>' +
      '  <!-- Bridge Wire AC -->' +
      '  <line x1="56" y1="128" x2="404" y2="128" stroke="#475569" stroke-width="3"/>' +
      '  <text x="48" y="122" text-anchor="end" fill="#1e293b" font-size="10" font-weight="bold">A</text>' +
      '  <text x="412" y="122" text-anchor="start" fill="#1e293b" font-size="10" font-weight="bold">C</text>' +
      '  <!-- Scale tick bar -->' +
      '  <rect x="56" y="108" width="348" height="10" fill="#fef9ec" stroke="#a8a29e" stroke-width="1"/>' +
      '  <text x="135" y="143" text-anchor="middle" fill="#1d4ed8" font-family="monospace" font-size="10" font-weight="bold">l cm</text>' +
      '  <text x="305" y="143" text-anchor="middle" fill="#475569" font-family="monospace" font-size="10" font-weight="bold">(100 − l) cm</text>' +
      '  <!-- Galvanometer + Jockey -->' +
      '  <line x1="230" y1="64" x2="230" y2="78" stroke="#0d9488" stroke-width="2"/>' +
      '  <circle cx="230" cy="90" r="12" fill="#fff" stroke="#1d4ed8" stroke-width="2"/>' +
      '  <text x="230" y="94" text-anchor="middle" fill="#1d4ed8" font-family="Georgia,serif" font-size="12" font-weight="bold">G</text>' +
      '  <line x1="230" y1="102" x2="230" y2="126" stroke="#d97706" stroke-width="2"/>' +
      '  <polygon points="230,128 225,119 235,119" fill="#d97706"/>' +
      '  <text x="242" y="94" fill="#475569" font-size="9" font-weight="bold">B</text>' +
      '  <!-- Cell E + Key K -->' +
      '  <polyline points="48,135 48,166 205,166" fill="none" stroke="#dc2626" stroke-width="1.8"/>' +
      '  <line x1="205" y1="156" x2="205" y2="176" stroke="#1e293b" stroke-width="2.5"/>' +
      '  <line x1="215" y1="160" x2="215" y2="172" stroke="#1e293b" stroke-width="1.8"/>' +
      '  <text x="210" y="152" text-anchor="middle" fill="#1e293b" font-size="9" font-weight="bold">E (1.5V)</text>' +
      '  <line x1="215" y1="166" x2="275" y2="166" stroke="#2563eb" stroke-width="1.8"/>' +
      '  <rect x="275" y="158" width="24" height="16" rx="3" fill="#fff" stroke="#15803d" stroke-width="1.5"/>' +
      '  <text x="287" y="170" text-anchor="middle" fill="#15803d" font-size="9" font-weight="bold">K</text>' +
      '  <polyline points="299,166 412,166 412,135" fill="none" stroke="#2563eb" stroke-width="1.8"/>' +
      '</svg>'
    );
  }

  // --------------------------------------------------------------------------
  // 13. Viva & CBSE Practical Record Actions
  // --------------------------------------------------------------------------
  function openViva() {
    state.hasOpenedViva = true;
    vivaDrawer.open();
    checkMastery();
  }

  function openRecord() {
    state.hasOpenedRecord = true;
    var rows = obsTable ? obsTable.getRows() : [];
    var valid = rows.filter(function (r) { return isFinite(Number(r.X)) && Number(r.X) > 0; });
    var meanX = valid.length
      ? valid.reduce(function (a, r) { return a + Number(r.X); }, 0) / valid.length
      : null;
    var m = state.material;
    var radius = (m.d_mm / 1000) / 2;
    var rhoCalc = meanX !== null ? (meanX * Math.PI * radius * radius / m.L) : null;

    var calcHtml = meanX !== null
      ? '<p>Mean Unknown Resistance: <strong>X<sub>mean</sub> = (' +
          valid.map(function (r) { return Number(r.X).toFixed(2); }).join(' + ') +
          ') / ' + valid.length + ' = ' + meanX.toFixed(2) + ' Ω</strong></p>' +
        '<p>Resistivity: <strong>ρ = X<sub>mean</sub> × (πd² / 4L) = ' +
          rhoCalc.toExponential(2) + ' Ω·m</strong> &nbsp;(L = ' + m.L.toFixed(2) + ' m, d = ' + m.d_mm.toFixed(2) + ' mm)</p>'
      : '<p>Log at least 3 balanced readings (Normal &amp; Swapped) to populate automatic calculations.</p>';

    var resultHtml = meanX !== null
      ? '<p>The resistance of the given <strong>' + m.name + '</strong> wire is found to be <strong>' +
          meanX.toFixed(2) + ' Ω</strong> (True: ' + m.trueX.toFixed(2) + ' Ω, Error: ' +
          (Math.abs(meanX - m.trueX) / m.trueX * 100).toFixed(2) + '%).</p>' +
        '<p>The specific resistance (resistivity) of the wire material is <strong>' +
          rhoCalc.toExponential(2) + ' Ω·m</strong>.</p>'
      : '<p>Pending experimental observations.</p>';

    window.RecordExporter.open({
      practicalId: PRACTICAL_ID,
      title: 'PHY-A2: To Find Resistance of a Given Wire Using a Metre Bridge',
      aim: 'To find the resistance of a given wire / standard resistor using a metre bridge, and hence determine the resistivity (specific resistance) of its material.',
      apparatus: [
        'Metre bridge (100 cm uniform manganin wire on wooden board)',
        'Leclanché cell / Battery eliminator (E = 1.5 V)',
        'Zero-center Galvanometer (G)',
        'Standard Resistance Box (1–100 Ω plug keys)',
        'Jockey, One-way plug key (K), Connecting wires',
        'Unknown resistance wire & Screw gauge (LC = 0.01 mm)'
      ],
      theoryHtml: '<p>A metre bridge operates on the principle of a balanced Wheatstone bridge. At the null point (galvanometer deflection θ = 0), the ratio of resistances in the two gaps equals the ratio of the corresponding lengths of the uniform bridge wire.</p>',
      formula: 'Normal: X = R × (100 − l) / l   |   Swapped: X = R × l′ / (100 − l′)   |   ρ = X_mean × (πd² / 4L)',
      circuitSvg: getCircuitSvgMarkup(),
      observationTableHtml: obsTable ? obsTable.toHTMLTable() : '',
      graphDataUrl: plot ? plot.toDataURL('image/png') : '',
      graphCaption: state.plotMode === 'x-trial' ? 'Figure: Unknown Resistance X vs Trial Number' : 'Figure: Balancing Length l vs Known Resistance R',
      calculationHtml: calcHtml,
      resultHtml: resultHtml,
      precautions: PRECAUTIONS.en,
      sourcesOfError: [
        'The bridge wire may not be strictly uniform in cross-section.',
        'End resistances at the soldered copper strips (end errors e₁, e₂).',
        'Joule heating of the wire if the battery key K is kept closed continuously.',
        'Parallax error while reading the metre scale.'
      ],
      filename: 'PHY-A2-Metre-Bridge-Record.html'
    });
    checkMastery();
  }

  // --------------------------------------------------------------------------
  // 14. Event Binding
  // --------------------------------------------------------------------------
  function bindEvents() {
    el.materialSelect.addEventListener('change', function () {
      loadMaterial(el.materialSelect.value);
      window.LabShell.playSound('click');
      window.LabShell.toast('Loaded unknown wire: ' + state.material.name, 'info');
      if (obsTable && obsTable.getRows().length > 0) {
        obsTable.clear();
      }
      updatePhysicsTarget();
      updateAllReadouts();
      updateGuidedChecklist();
      renderPlot();
    });

    el.btnNoise.addEventListener('click', function () {
      state.noiseEnabled = !state.noiseEnabled;
      el.btnNoise.setAttribute('aria-pressed', state.noiseEnabled ? 'true' : 'false');
      rerollNoise();
      window.LabShell.playSound('click');
      window.LabShell.toast(state.noiseEnabled ? '±1.5% realistic lab noise enabled' : 'Ideal noise-free mode enabled', 'info');
      updatePhysicsTarget();
      updateAllReadouts();
    });

    el.btnResistivity.addEventListener('click', function () {
      state.resistivityOpen = !state.resistivityOpen;
      el.btnResistivity.setAttribute('aria-pressed', state.resistivityOpen ? 'true' : 'false');
      el.resistivityPanel.classList.toggle('hidden', !state.resistivityOpen);
      window.LabShell.playSound('click');
    });

    el.btnKeyK.addEventListener('click', function () {
      state.keyClosed = !state.keyClosed;
      window.LabShell.playSound(state.keyClosed ? 'plug' : 'unplug');
      updatePhysicsTarget();
      updateAllReadouts();
    });

    el.btnSwapGaps.addEventListener('click', function () {
      state.swapped = !state.swapped;
      state.hasSwappedOnce = true;
      window.LabShell.playSound('click');
      window.LabShell.toast(state.swapped ? 'Gaps swapped: X in Left | R in Right' : 'Gaps normal: R in Left | X in Right', 'info');
      updatePhysicsTarget();
      updateAllReadouts();
      updateGuidedChecklist();
      renderPlot();
      checkMastery();
    });

    el.btnJockeyTouch.addEventListener('click', function () {
      state.jockeyTouching = !state.jockeyTouching;
      window.LabShell.playSound('tap');
      updatePhysicsTarget();
      updateAllReadouts();
    });

    var stepBtns = document.querySelectorAll('.jockey-btn[data-step]');
    for (var i = 0; i < stepBtns.length; i++) {
      stepBtns[i].addEventListener('click', function () {
        var delta = Number(this.dataset.step);
        state.jockeyTouching = true;
        state.hasMovedJockey = true;
        state.jockeyPos = Math.max(0, Math.min(100, Math.round((state.jockeyPos + delta) * 10) / 10));
        window.LabShell.playSound('tap');
        updatePhysicsTarget();
        updateAllReadouts();
        updateGuidedChecklist();
      });
    }

    el.btnAllPlugsIn.addEventListener('click', function () {
      setResistanceExact(0);
      window.LabShell.playSound('plug');
    });

    el.btnQuickBalance.addEventListener('click', function () {
      // Suggest a realistic integer R near trueX so null point lies near 40–60 cm
      var suggested = Math.max(1, Math.round(state.material.trueX));
      setResistanceExact(suggested);
      window.LabShell.playSound('unplug');
      window.LabShell.toast('Set R = ' + suggested + ' Ω (null point near middle)', 'info');
    });

    el.btnLogReading.addEventListener('click', function () {
      var R = getKnownR();
      if (R <= 0) {
        window.LabShell.playSound('error');
        window.LabShell.toast('Pull out at least one resistance plug key (R > 0 Ω).', 'warn');
        return;
      }
      if (!state.keyClosed || !state.jockeyTouching) {
        window.LabShell.playSound('error');
        window.LabShell.toast('Close Key K and touch the jockey to the wire first.', 'warn');
        return;
      }
      var l = state.jockeyPos;
      var computedX = computeFormulaX(R, l, state.swapped);
      if (!isFinite(computedX)) {
        window.LabShell.playSound('error');
        window.LabShell.toast('Invalid balancing length near wire end.', 'warn');
        return;
      }

      var rows = obsTable.getRows();
      obsTable.addRow({
        sno: rows.length + 1,
        gap: state.swapped ? 'Swapped (X|R)' : 'Normal (R|X)',
        R: R,
        l: Number(l.toFixed(1)),
        lComp: Number((100 - l).toFixed(1)),
        X: Number(computedX.toFixed(2))
      });

      window.LabShell.playSound('log');
      var isNull = Math.abs(state.galvTarget) < NULL_THRESH_DIV;
      window.LabShell.toast(
        (isNull ? 'Balanced reading logged: ' : 'Reading logged (off-null): ') +
        'X = ' + computedX.toFixed(2) + ' Ω',
        isNull ? 'success' : 'info'
      );

      // Re-roll noise for next independent trial if enabled
      rerollNoise();
      updatePhysicsTarget();
      updateAllReadouts();
      updateGuidedChecklist();
      renderPlot();
      checkMastery();
    });

    el.btnOpenViva.addEventListener('click', openViva);
    el.btnOpenRecord.addEventListener('click', openRecord);

    el.tabPlotX.addEventListener('click', function () {
      state.plotMode = 'x-trial';
      el.tabPlotX.classList.add('is-active');
      el.tabPlotX.setAttribute('aria-selected', 'true');
      el.tabPlotL.classList.remove('is-active');
      el.tabPlotL.setAttribute('aria-selected', 'false');
      window.LabShell.playSound('click');
      renderPlot();
    });

    el.tabPlotL.addEventListener('click', function () {
      state.plotMode = 'l-r';
      el.tabPlotL.classList.add('is-active');
      el.tabPlotL.setAttribute('aria-selected', 'true');
      el.tabPlotX.classList.remove('is-active');
      el.tabPlotX.setAttribute('aria-selected', 'false');
      window.LabShell.playSound('click');
      renderPlot();
    });

    bindCanvasPointers();

    window.addEventListener('resize', function () {
      renderBridgeCanvas();
      renderGalvanometer();
      if (plot && typeof plot.render === 'function') plot.render();
    });
  }

  // --------------------------------------------------------------------------
  // 15. Boot
  // --------------------------------------------------------------------------
  function boot() {
    cacheDom();
    loadMaterial('nichrome');
    initSharedModules();
    buildPlugGrid();
    el.circuitMiniWrap.innerHTML = getCircuitSvgMarkup();
    applyLanguage(window.LabShell.getState().lang);
    bindEvents();
    updatePhysicsTarget();
    updateAllReadouts();
    updateGuidedChecklist();
    renderPlot();
    window.requestAnimationFrame(stepAnimationLoop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
