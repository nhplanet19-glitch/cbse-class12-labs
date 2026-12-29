/* ============================================================================
   window.VernierLoupe — Sharp Optical Scale Magnifier Loupe
   Supports zoomed ruler mode (cm / mm / Vernier) and canvas region magnify
   ============================================================================ */
(function (global) {
  'use strict';

  function create(container, config) {
    var target = typeof container === 'string' ? document.querySelector(container) : container;
    if (!target) throw new Error('VernierLoupe: container not found');

    var cfg = Object.assign({
      width: 260,
      height: 112,
      min: 0,
      max: 100,
      step: 0.1,
      minorTick: 0.5,
      majorTick: 1,
      label: 'Scale Loupe',
      unit: 'cm',
      zoom: 3,
      decimals: 1
    }, config || {});

    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    var wrap = document.createElement('div');
    wrap.className = 'loupe-wrap';

    var canvas = document.createElement('canvas');
    canvas.className = 'loupe-canvas';
    canvas.style.width = cfg.width + 'px';
    canvas.style.height = cfg.height + 'px';

    function setupDpr() {
      var dpr = Math.min(2.5, global.devicePixelRatio || 1);
      canvas.width = Math.round(cfg.width * dpr);
      canvas.height = Math.round(cfg.height * dpr);
      var ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return ctx;
    }

    var ctx = setupDpr();
    wrap.appendChild(canvas);
    target.innerHTML = '';
    target.appendChild(wrap);

    var lastMode = 'ruler';
    var lastArgs = null;

    function drawRuler(value, opts) {
      lastMode = 'ruler';
      lastArgs = [value, opts];
      var o = opts || {};
      var w = cfg.width;
      var h = cfg.height;
      var val = isFinite(value) ? Math.max(cfg.min, Math.min(cfg.max, Number(value))) : cfg.min;
      var highlightColor = o.highlightColor || '#dc2626';

      ctx = setupDpr();

      /* Background lens */
      ctx.fillStyle = isDark ? '#1a2433' : '#fdfbf5';
      ctx.fillRect(0, 0, w, h);

      /* Top metadata bar */
      ctx.fillStyle = isDark ? '#111827' : '#f1ede3';
      ctx.fillRect(0, 0, w, 28);
      ctx.strokeStyle = isDark ? '#334155' : '#d5cfc0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 28);
      ctx.lineTo(w, 28);
      ctx.stroke();

      ctx.fillStyle = isDark ? '#cbd5e1' : '#334155';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(o.label || cfg.label, 10, 14);

      ctx.fillStyle = highlightColor;
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(val.toFixed(cfg.decimals) + ' ' + cfg.unit, w - 10, 14);

      /* Ruler band */
      var scaleTop = 44;
      var scaleBottom = h - 18;
      var pxPerUnit = 74;
      var centerX = w / 2;

      var grad = ctx.createLinearGradient(0, scaleTop, 0, scaleBottom);
      if (isDark) {
        grad.addColorStop(0, '#2a3444');
        grad.addColorStop(1, '#1e2736');
      } else {
        grad.addColorStop(0, '#f4ebd0');
        grad.addColorStop(1, '#e8dab2');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, scaleTop, w, scaleBottom - scaleTop);

      ctx.strokeStyle = isDark ? '#475569' : '#b7a982';
      ctx.beginPath();
      ctx.moveTo(0, scaleTop);
      ctx.lineTo(w, scaleTop);
      ctx.moveTo(0, scaleBottom);
      ctx.lineTo(w, scaleBottom);
      ctx.stroke();

      /* Draw ticks */
      var spanUnits = (w / 2) / pxPerUnit + 0.3;
      var tMin = Math.max(cfg.min, Math.floor((val - spanUnits) / cfg.step) * cfg.step);
      var tMax = Math.min(cfg.max, Math.ceil((val + spanUnits) / cfg.step) * cfg.step);
      var steps = Math.round((tMax - tMin) / cfg.step);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';

      for (var i = 0; i <= steps; i++) {
        var t = Number((tMin + i * cfg.step).toFixed(4));
        var x = centerX + (t - val) * pxPerUnit;
        if (x < -8 || x > w + 8) continue;

        var isMajor = Math.abs((t / cfg.majorTick) - Math.round(t / cfg.majorTick)) < 1e-4;
        var isMinor = Math.abs((t / cfg.minorTick) - Math.round(t / cfg.minorTick)) < 1e-4;

        var tickLen = isMajor ? 22 : isMinor ? 14 : 8;
        ctx.strokeStyle = isDark ? (isMajor ? '#f1f5f9' : '#94a3b8') : (isMajor ? '#1e293b' : '#475569');
        ctx.lineWidth = isMajor ? 1.8 : 1;
        ctx.beginPath();
        ctx.moveTo(x, scaleTop);
        ctx.lineTo(x, scaleTop + tickLen);
        ctx.stroke();

        if (isMajor) {
          ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
          ctx.font = 'bold 11.5px monospace';
          ctx.fillText(String(Math.round(t)), x, scaleBottom - 3);
        }
      }

      /* Optical crosshair / jockey hairline */
      ctx.strokeStyle = highlightColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(centerX, 30);
      ctx.lineTo(centerX, scaleBottom + 4);
      ctx.stroke();

      /* Small pointer triangle */
      ctx.fillStyle = highlightColor;
      ctx.beginPath();
      ctx.moveTo(centerX, scaleTop);
      ctx.lineTo(centerX - 5, scaleTop - 7);
      ctx.lineTo(centerX + 5, scaleTop - 7);
      ctx.closePath();
      ctx.fill();

      /* Sub-label footer */
      ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(o.subLabel || ('LC = ' + cfg.step + ' ' + cfg.unit + ' • Zoomed optical view'), w / 2, h - 9);
    }

    function updateFromCanvas(sourceCanvas, sx, sy, opts) {
      lastMode = 'magnify';
      lastArgs = [sourceCanvas, sx, sy, opts];
      if (!sourceCanvas) return;
      var o = opts || {};
      var w = cfg.width;
      var h = cfg.height;
      var zoom = o.zoom || cfg.zoom || 3;
      var sw = w / zoom;
      var sh = h / zoom;

      ctx = setupDpr();
      ctx.fillStyle = isDark ? '#0f172a' : '#ffffff';
      ctx.fillRect(0, 0, w, h);

      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(sourceCanvas, sx - sw / 2, sy - sh / 2, sw, sh, 0, 0, w, h);

      if (o.crosshair !== false) {
        ctx.strokeStyle = 'rgba(220, 38, 38, 0.85)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
        ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
        ctx.stroke();
      }

      if (o.label) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.fillRect(6, 6, Math.min(w - 12, ctx.measureText(o.label).width + 20), 20);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(o.label, 12, 16);
      }
    }

    function setTheme(dark) {
      isDark = Boolean(dark);
      if (lastMode === 'ruler' && lastArgs) drawRuler(lastArgs[0], lastArgs[1]);
      else if (lastMode === 'magnify' && lastArgs) updateFromCanvas(lastArgs[0], lastArgs[1], lastArgs[2], lastArgs[3]);
    }

    if (global.LabShell && global.LabShell.onStateChange) {
      global.LabShell.onStateChange(function (st) {
        if ((st.theme === 'dark') !== isDark) setTheme(st.theme === 'dark');
      });
    }

    drawRuler(cfg.min, {});

    return {
      updateRuler: drawRuler,
      updateFromCanvas: updateFromCanvas,
      show: function () { wrap.style.display = 'inline-flex'; },
      hide: function () { wrap.style.display = 'none'; },
      setTheme: setTheme,
      getCanvas: function () { return canvas; }
    };
  }

  global.VernierLoupe = { create: create };
})(window);
