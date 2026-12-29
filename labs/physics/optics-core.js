/* ============================================================================
   window.OpticsCore — Shared Wave 3 Optics Physics Solvers & Bench Renderers
   Classic global (zero bundler) | High-DPI Canvas | Light/Dark theme aware
   ============================================================================ */
(function (global) {
  'use strict';

  var DEG2RAD = Math.PI / 180;
  var RAD2DEG = 180 / Math.PI;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function round(val, decimals) {
    if (!isFinite(val)) return NaN;
    var p = Math.pow(10, decimals === undefined ? 2 : decimals);
    return Math.round(val * p) / p;
  }

  function isDarkTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function applyIndexCorr(measured, indexError) {
    return Number(measured) + Number(indexError || 0);
  }

  /* --------------------------------------------------------------------------
     Exact New Cartesian Gaussian Solvers
     -------------------------------------------------------------------------- */
  function solveMirror(u, f) {
    var U = Number(u);
    var F = Number(f);
    var denom = U - F;
    if (Math.abs(denom) < 1e-6) {
      return {
        u: U, f: F, v: Infinity, m: Infinity,
        isVirtual: false, isAtFocus: true,
        zone: 'At F (Image at ∞)',
        nature: 'At Infinity',
        fCheck: NaN
      };
    }
    /* Mirror formula: 1/v + 1/u = 1/f  =>  v = (u * f) / (u - f) */
    var v = (U * F) / denom;
    var m = -v / U;
    var isVirtual = (F < 0) ? (v > 0) : (v > 0);
    var zone = '';
    if (F < 0) {
      var absU = Math.abs(U);
      var absF = Math.abs(F);
      if (absU > 2 * absF + 0.05) zone = 'Beyond C (2F)';
      else if (Math.abs(absU - 2 * absF) <= 0.05) zone = 'At C (2F)';
      else if (absU > absF + 0.05) zone = 'Between F & C';
      else zone = 'Inside F (Virtual)';
    } else {
      zone = 'In front of Convex Mirror';
    }
    return {
      u: U,
      f: F,
      v: v,
      m: m,
      isVirtual: isVirtual,
      isAtFocus: false,
      zone: zone,
      nature: isVirtual ? 'Virtual & Erect' : 'Real & Inverted',
      fCheck: (Math.abs(U + v) > 1e-6) ? (U * v) / (U + v) : NaN
    };
  }

  function solveLens(u, f) {
    var U = Number(u);
    var F = Number(f);
    var denom = U + F;
    if (Math.abs(denom) < 1e-6) {
      return {
        u: U, f: F, v: Infinity, m: Infinity,
        isVirtual: false, isAtFocus: true,
        zone: 'At F (Image at ∞)',
        nature: 'At Infinity',
        fCheck: NaN
      };
    }
    /* Thin lens formula: 1/v - 1/u = 1/f  =>  v = (u * f) / (u + f) */
    var v = (U * F) / denom;
    var m = v / U;
    var isVirtual = (U < 0 && v < 0) || (U > 0 && v < 0);
    var zone = '';
    if (F > 0 && U < 0) {
      var absU = Math.abs(U);
      if (absU > 2 * F + 0.05) zone = 'Beyond 2F';
      else if (Math.abs(absU - 2 * F) <= 0.05) zone = 'At 2F';
      else if (absU > F + 0.05) zone = 'Between F & 2F';
      else zone = 'Inside F (Virtual)';
    } else if (F < 0 && U > 0) {
      zone = U < Math.abs(F) ? 'Virtual Object (u < |f|)' : 'Beyond |f| (Diverging)';
    } else {
      zone = F > 0 ? 'Virtual Object' : 'Real Object (Virtual Image)';
    }
    return {
      u: U,
      f: F,
      v: v,
      m: m,
      isVirtual: isVirtual,
      isAtFocus: false,
      zone: zone,
      nature: isVirtual ? 'Virtual & Erect' : 'Real & Inverted',
      fCheck: (Math.abs(U - v) > 1e-6) ? (U * v) / (U - v) : NaN
    };
  }

  function muFromMinDev(ADeg, DmDeg) {
    var A = Number(ADeg) * DEG2RAD;
    var Dm = Number(DmDeg) * DEG2RAD;
    var denom = Math.sin(A / 2);
    if (Math.abs(denom) < 1e-8) return NaN;
    return Math.sin((A + Dm) / 2) / denom;
  }

  function solvePrism(iDeg, ADeg, mu) {
    var iRad = Number(iDeg) * DEG2RAD;
    var A = Number(ADeg);
    var n = Number(mu);
    var criticalDeg = Math.asin(clamp(1 / n, -1, 1)) * RAD2DEG;
    var sinR1 = clamp(Math.sin(iRad) / n, -1, 1);
    var r1Deg = Math.asin(sinR1) * RAD2DEG;
    var r2Deg = A - r1Deg;

    /* Minimum deviation symmetric condition: r1 = r2 = A/2 */
    var sinIm = n * Math.sin((A * DEG2RAD) / 2);
    var iMinDeg = sinIm <= 1 ? Math.asin(sinIm) * RAD2DEG : NaN;
    var DMinDeg = isFinite(iMinDeg) ? (2 * iMinDeg - A) : NaN;

    var sinE = n * Math.sin(r2Deg * DEG2RAD);
    var isTIR = r2Deg >= criticalDeg - 1e-6 || sinE >= 1;
    if (isTIR) {
      return {
        iDeg: Number(iDeg),
        ADeg: A,
        mu: n,
        r1Deg: r1Deg,
        r2Deg: r2Deg,
        criticalDeg: criticalDeg,
        isTIR: true,
        eDeg: NaN,
        DDeg: NaN,
        iMinDeg: iMinDeg,
        DMinDeg: DMinDeg
      };
    }

    var eDeg = Math.asin(clamp(sinE, -1, 1)) * RAD2DEG;
    var DDeg = Number(iDeg) + eDeg - A;
    return {
      iDeg: Number(iDeg),
      ADeg: A,
      mu: n,
      r1Deg: r1Deg,
      r2Deg: r2Deg,
      criticalDeg: criticalDeg,
      isTIR: false,
      eDeg: eDeg,
      DDeg: DDeg,
      iMinDeg: iMinDeg,
      DMinDeg: DMinDeg
    };
  }

  /* --------------------------------------------------------------------------
     High-DPI Wooden Optical Bench Renderer Helpers
     -------------------------------------------------------------------------- */
  function createBenchLayout(width, height, opts) {
    var o = opts || {};
    var minCm = o.minCm !== undefined ? o.minCm : 0;
    var maxCm = o.maxCm !== undefined ? o.maxCm : 100;
    var padX = o.padX !== undefined ? o.padX : Math.max(24, Math.min(44, width * 0.055));
    var benchLeft = padX;
    var benchRight = width - padX;
    var benchW = Math.max(120, benchRight - benchLeft);
    var railY = o.railY !== undefined ? o.railY : Math.round(height * 0.72);
    var axisY = o.axisY !== undefined ? o.axisY : Math.round(height * 0.36);
    var span = Math.max(1, maxCm - minCm);
    var pxPerCm = benchW / span;

    return {
      width: width,
      height: height,
      minCm: minCm,
      maxCm: maxCm,
      benchLeft: benchLeft,
      benchRight: benchRight,
      benchW: benchW,
      railY: railY,
      axisY: axisY,
      pxPerCm: pxPerCm,
      cmToX: function (cm) { return benchLeft + (cm - minCm) * pxPerCm; },
      xToCm: function (x) { return clamp(minCm + (x - benchLeft) / pxPerCm, minCm, maxCm); }
    };
  }

  function drawBench(ctx, layout, opts) {
    var o = opts || {};
    var dark = isDarkTheme();
    var w = layout.width;
    var h = layout.height;

    /* Background */
    ctx.fillStyle = dark ? '#111824' : '#f9f7f2';
    ctx.fillRect(0, 0, w, h);

    /* Subtle grid lines */
    if (o.showGrid !== false) {
      ctx.strokeStyle = dark ? 'rgba(148,163,184,0.08)' : 'rgba(23,32,46,0.05)';
      ctx.lineWidth = 1;
      for (var gx = layout.benchLeft; gx <= layout.benchRight; gx += layout.pxPerCm * 10) {
        ctx.beginPath();
        ctx.moveTo(gx, 14);
        ctx.lineTo(gx, layout.railY);
        ctx.stroke();
      }
    }

    /* Principal axis dashed line */
    ctx.save();
    ctx.strokeStyle = dark ? 'rgba(226,232,240,0.32)' : 'rgba(30,41,59,0.28)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(layout.benchLeft - 8, layout.axisY);
    ctx.lineTo(layout.benchRight + 8, layout.axisY);
    ctx.stroke();
    ctx.restore();

    /* Wooden optical bench rail */
    var benchH = Math.max(40, Math.min(54, h - layout.railY - 12));
    var woodGrad = ctx.createLinearGradient(0, layout.railY, 0, layout.railY + benchH);
    if (dark) {
      woodGrad.addColorStop(0, '#6e4726');
      woodGrad.addColorStop(0.35, '#533319');
      woodGrad.addColorStop(1, '#3b2411');
    } else {
      woodGrad.addColorStop(0, '#b9834e');
      woodGrad.addColorStop(0.35, '#9e6b3b');
      woodGrad.addColorStop(1, '#754b25');
    }
    ctx.fillStyle = woodGrad;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(layout.benchLeft - 10, layout.railY, layout.benchW + 20, benchH, 6);
    } else {
      ctx.rect(layout.benchLeft - 10, layout.railY, layout.benchW + 20, benchH);
    }
    ctx.fill();
    ctx.strokeStyle = dark ? '#2d1a0b' : '#5e3a1a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    /* Engraved metre scale strip */
    var scaleY = layout.railY + 8;
    var scaleH = Math.max(22, benchH - 16);
    ctx.fillStyle = dark ? '#242f40' : '#f4ebd0';
    ctx.fillRect(layout.benchLeft, scaleY, layout.benchW, scaleH);
    ctx.strokeStyle = dark ? '#475569' : '#9c8c62';
    ctx.lineWidth = 1;
    ctx.strokeRect(layout.benchLeft, scaleY, layout.benchW, scaleH);

    /* Ticks & labels */
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    for (var cm = layout.minCm; cm <= layout.maxCm; cm += 1) {
      var x = layout.cmToX(cm);
      var isMajor = cm % 10 === 0;
      var isMid = cm % 5 === 0;
      var tickH = isMajor ? 10 : isMid ? 7 : 4;
      ctx.strokeStyle = dark ? (isMajor ? '#e2e8f0' : '#94a3b8') : (isMajor ? '#1e293b' : '#64748b');
      ctx.lineWidth = isMajor ? 1.5 : 0.9;
      ctx.beginPath();
      ctx.moveTo(x, scaleY);
      ctx.lineTo(x, scaleY + tickH);
      ctx.stroke();

      if (isMajor && (layout.benchW >= 340 || cm % 20 === 0)) {
        ctx.fillStyle = dark ? '#f1f5f9' : '#1e293b';
        ctx.fillText(String(cm), x, scaleY + scaleH - 1);
      }
    }
  }

  function drawArrowRay(ctx, x1, y1, x2, y2, opts) {
    var o = opts || {};
    var color = o.color || '#dc2626';
    var width = o.lineWidth || 2;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    if (o.dashed) ctx.setLineDash(o.dashPattern || [5, 4]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    if (o.arrow !== false) {
      var dx = x2 - x1;
      var dy = y2 - y1;
      var len = Math.hypot(dx, dy);
      if (len >= 24) {
        var t = o.arrowAt !== undefined ? o.arrowAt : 0.52;
        var ax = x1 + dx * t;
        var ay = y1 + dy * t;
        var ang = Math.atan2(dy, dx);
        var head = o.headSize || 7;
        ctx.setLineDash([]);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(ax + Math.cos(ang) * head * 0.5, ay + Math.sin(ang) * head * 0.5);
        ctx.lineTo(ax - Math.cos(ang - 0.55) * head, ay - Math.sin(ang - 0.55) * head);
        ctx.lineTo(ax - Math.cos(ang + 0.55) * head, ay - Math.sin(ang + 0.55) * head);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawStandBase(ctx, x, railY, color) {
    ctx.save();
    ctx.fillStyle = color || '#334155';
    ctx.fillRect(x - 10, railY - 7, 20, 8);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x - 2.5, railY - 12, 5, 6);
    ctx.restore();
  }

  function drawPinUpright(ctx, layout, cm, opts) {
    var o = opts || {};
    var x = layout.cmToX(cm);
    var axisY = layout.axisY;
    var railY = layout.railY;
    var pinH = o.height !== undefined ? o.height : Math.min(54, Math.max(32, (railY - axisY) * 0.55));
    var inverted = Boolean(o.inverted);
    var color = o.color || '#1d4ed8';
    var dark = isDarkTheme();

    drawStandBase(ctx, x, railY, dark ? '#475569' : '#334155');

    /* Rod from stand to principal axis */
    ctx.save();
    ctx.strokeStyle = dark ? '#94a3b8' : '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, railY - 6);
    ctx.lineTo(x, axisY);
    ctx.stroke();

    /* Pin shaft & tip */
    var tipY = inverted ? (axisY + pinH) : (axisY - pinH);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, axisY);
    ctx.lineTo(x, tipY);
    ctx.stroke();

    /* Arrowhead tip */
    ctx.fillStyle = color;
    var dir = inverted ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(x, tipY);
    ctx.lineTo(x - 5.5, tipY - dir * 10);
    ctx.lineTo(x + 5.5, tipY - dir * 10);
    ctx.closePath();
    ctx.fill();

    /* Label pill */
    if (o.label) {
      ctx.font = 'bold 11px sans-serif';
      var tw = ctx.measureText(o.label).width;
      var pw = tw + 12;
      var ph = 18;
      var ly = o.labelY !== undefined ? o.labelY : (inverted ? axisY - 24 : tipY - 22);
      var lx = clamp(x - pw / 2, 4, layout.width - pw - 4);
      ctx.fillStyle = color;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') ctx.roundRect(lx, ly, pw, ph, 4);
      else ctx.rect(lx, ly, pw, ph);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(o.label, lx + pw / 2, ly + ph / 2);
    }
    ctx.restore();
  }

  function drawMirrorElement(ctx, layout, cm, f, opts) {
    var o = opts || {};
    var x = layout.cmToX(cm);
    var axisY = layout.axisY;
    var railY = layout.railY;
    var halfH = o.halfHeight || Math.min(72, Math.max(46, axisY - 24));
    var isConcave = Number(f) < 0;
    var curve = (o.facingLeft !== false ? 1 : -1) * (isConcave ? -12 : 12);
    var dark = isDarkTheme();

    drawStandBase(ctx, x, railY, dark ? '#475569' : '#334155');
    ctx.save();
    ctx.strokeStyle = dark ? '#94a3b8' : '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, railY - 6);
    ctx.lineTo(x, axisY + halfH);
    ctx.stroke();

    /* Mirror arc */
    ctx.strokeStyle = dark ? '#93c5fd' : '#0f172a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + curve * 0.55, axisY - halfH);
    ctx.quadraticCurveTo(x - curve * 0.65, axisY, x + curve * 0.55, axisY + halfH);
    ctx.stroke();

    /* Reflective hatch marks on back */
    var backDir = o.facingLeft !== false ? 1 : -1;
    ctx.strokeStyle = dark ? '#64748b' : '#475569';
    ctx.lineWidth = 1.25;
    for (var dy = -halfH + 6; dy < halfH - 4; dy += 9) {
      var t = dy / halfH;
      var mx = x - curve * 0.65 + (curve * 1.2) * t * t;
      ctx.beginPath();
      ctx.moveTo(mx, axisY + dy);
      ctx.lineTo(mx + backDir * 7, axisY + dy - 5);
      ctx.stroke();
    }

    if (o.label) {
      ctx.font = 'bold 11px sans-serif';
      var tw = ctx.measureText(o.label).width;
      var pw = tw + 12;
      var lx = clamp(x - pw / 2, 4, layout.width - pw - 4);
      var ly = Math.max(4, axisY - halfH - 22);
      ctx.fillStyle = dark ? '#1e293b' : '#0f172a';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') ctx.roundRect(lx, ly, pw, 18, 4);
      else ctx.rect(lx, ly, pw, 18);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(o.label, lx + pw / 2, ly + 9);
    }
    ctx.restore();
  }

  function drawLensElement(ctx, layout, cm, f, opts) {
    var o = opts || {};
    var x = layout.cmToX(cm);
    var axisY = layout.axisY;
    var railY = layout.railY;
    var halfH = o.halfHeight || Math.min(72, Math.max(48, axisY - 24));
    var isConvex = Number(f) > 0;
    var dark = isDarkTheme();

    drawStandBase(ctx, x, railY, dark ? '#475569' : '#334155');
    ctx.save();
    ctx.strokeStyle = dark ? '#94a3b8' : '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, railY - 6);
    ctx.lineTo(x, axisY + halfH);
    ctx.stroke();

    ctx.fillStyle = dark ? 'rgba(96,165,250,0.22)' : 'rgba(59,130,246,0.16)';
    ctx.strokeStyle = dark ? '#60a5fa' : '#1d4ed8';
    ctx.lineWidth = 2.25;

    ctx.beginPath();
    if (isConvex) {
      ctx.moveTo(x, axisY - halfH);
      ctx.quadraticCurveTo(x + 15, axisY, x, axisY + halfH);
      ctx.quadraticCurveTo(x - 15, axisY, x, axisY - halfH);
    } else {
      ctx.moveTo(x - 10, axisY - halfH);
      ctx.lineTo(x + 10, axisY - halfH);
      ctx.quadraticCurveTo(x + 2, axisY, x + 10, axisY + halfH);
      ctx.lineTo(x - 10, axisY + halfH);
      ctx.quadraticCurveTo(x - 2, axisY, x - 10, axisY - halfH);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    /* Optical centre dot */
    ctx.fillStyle = dark ? '#93c5fd' : '#1e40af';
    ctx.beginPath();
    ctx.arc(x, axisY, 3, 0, Math.PI * 2);
    ctx.fill();

    if (o.label) {
      ctx.font = 'bold 11px sans-serif';
      var tw = ctx.measureText(o.label).width;
      var pw = tw + 12;
      var lx = clamp(x - pw / 2, 4, layout.width - pw - 4);
      var ly = Math.max(4, axisY - halfH - 22);
      ctx.fillStyle = dark ? '#1d4ed8' : '#1e3a8a';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') ctx.roundRect(lx, ly, pw, 18, 4);
      else ctx.rect(lx, ly, pw, 18);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(o.label, lx + pw / 2, ly + 9);
    }
    ctx.restore();
  }

  function hitTestUpright(px, py, layout, items, hitRadiusPx) {
    var rad = hitRadiusPx !== undefined ? hitRadiusPx : 28;
    var best = null;
    var bestDist = Infinity;
    for (var i = 0; i < (items || []).length; i++) {
      var item = items[i];
      if (!item || !isFinite(item.cm)) continue;
      var ix = layout.cmToX(item.cm);
      var dx = Math.abs(px - ix);
      if (dx <= rad && py >= 0 && py <= layout.height) {
        if (dx < bestDist) {
          bestDist = dx;
          best = { id: item.id, cm: item.cm, dist: dx };
        }
      }
    }
    return best;
  }

  /* --------------------------------------------------------------------------
     Reusable Parallax Eye-Shift Inset Renderer
     -------------------------------------------------------------------------- */
  function drawParallaxView(canvas, opts) {
    if (!canvas) return;
    var o = opts || {};
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(160, Math.round(o.width || rect.width || 240));
    var h = Math.max(96, Math.round(o.height || rect.height || 126));
    var dpr = Math.min(2.5, global.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var dark = isDarkTheme();
    var eyeOffset = clamp(Number(o.eyeOffset || 0), -1, 1);
    var deltaCm = isFinite(o.deltaCm) ? Number(o.deltaCm) : 0; /* needleCm - imageCm */
    var tol = o.toleranceCm !== undefined ? o.toleranceCm : 0.35;
    var aligned = Math.abs(deltaCm) <= tol;

    ctx.fillStyle = dark ? '#0f172a' : '#f8fafc';
    ctx.fillRect(0, 0, w, h);

    /* Center divider line representing tip-meeting plane */
    var cx = w / 2;
    var midY = h * 0.50;
    ctx.strokeStyle = aligned ? '#16a34a' : (dark ? '#334155' : '#cbd5e1');
    ctx.lineWidth = aligned ? 2 : 1;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(16, midY);
    ctx.lineTo(w - 16, midY);
    ctx.stroke();
    ctx.setLineDash([]);

    /* Apparent parallax shift: proportional to eyeOffset * deltaCm */
    var shift = clamp(eyeOffset * deltaCm * 9.5, -(w * 0.36), w * 0.36);
    var imgX = cx - shift * 0.55;
    var pinX = cx + shift * 0.45;

    /* Inverted real image tip (pointing down to midY) */
    ctx.strokeStyle = '#dc2626';
    ctx.fillStyle = '#dc2626';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(imgX, 20);
    ctx.lineTo(imgX, midY - 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(imgX, midY);
    ctx.lineTo(imgX - 6, midY - 12);
    ctx.lineTo(imgX + 6, midY - 12);
    ctx.closePath();
    ctx.fill();

    /* Upright image needle tip (pointing up to midY) */
    ctx.strokeStyle = '#1d4ed8';
    ctx.fillStyle = '#1d4ed8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(pinX, h - 22);
    ctx.lineTo(pinX, midY + 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pinX, midY);
    ctx.lineTo(pinX - 6, midY + 12);
    ctx.lineTo(pinX + 6, midY + 12);
    ctx.closePath();
    ctx.fill();

    /* Labels */
    ctx.font = 'bold 10.5px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#dc2626';
    ctx.fillText('Image (↓)', 10, 14);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillText('Needle (↑)', 10, h - 8);

    ctx.textAlign = 'right';
    ctx.fillStyle = aligned ? '#15803d' : (dark ? '#fbbf24' : '#b45309');
    var statusLabel = aligned
      ? 'NO PARALLAX ✓'
      : ('Δx = ' + (deltaCm >= 0 ? '+' : '') + deltaCm.toFixed(1) + ' cm');
    ctx.fillText(statusLabel, w - 10, 14);

    if (o.showEyeLabel !== false) {
      ctx.textAlign = 'right';
      ctx.fillStyle = dark ? '#94a3b8' : '#64748b';
      ctx.font = '10px monospace';
      ctx.fillText('Eye: ' + (eyeOffset < -0.15 ? 'Left' : eyeOffset > 0.15 ? 'Right' : 'Center'), w - 10, h - 8);
    }

    /* Subtle green border flash when aligned */
    ctx.strokeStyle = aligned ? '#16a34a' : (dark ? '#334155' : '#cbd5e1');
    ctx.lineWidth = aligned ? 2.5 : 1.25;
    ctx.strokeRect(1, 1, w - 2, h - 2);
  }

  global.OpticsCore = {
    clamp: clamp,
    round: round,
    applyIndexCorr: applyIndexCorr,
    solveMirror: solveMirror,
    solveLens: solveLens,
    solvePrism: solvePrism,
    muFromMinDev: muFromMinDev,
    createBenchLayout: createBenchLayout,
    drawBench: drawBench,
    drawArrowRay: drawArrowRay,
    drawPinUpright: drawPinUpright,
    drawMirrorElement: drawMirrorElement,
    drawLensElement: drawLensElement,
    hitTestUpright: hitTestUpright,
    drawParallaxView: drawParallaxView
  };
})(window);
