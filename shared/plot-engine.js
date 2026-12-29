/* ============================================================================
   window.PlotEngine — High-DPI Scientific Canvas Plotter (Theme-Aware)
   ============================================================================ */
(function (global) {
  'use strict';

  var DEFAULT_COLORS = ['#1d4ed8', '#b45309', '#15803d', '#6d28d9', '#dc2626', '#0f766e'];

  function niceStep(range, targetTicks) {
    if (!isFinite(range) || range <= 0) return 1;
    var rough = range / Math.max(2, targetTicks || 5);
    var mag = Math.pow(10, Math.floor(Math.log10(rough)));
    var norm = rough / mag;
    if (norm < 1.5) return 1 * mag;
    if (norm < 3) return 2 * mag;
    if (norm < 7) return 5 * mag;
    return 10 * mag;
  }

  function formatTick(val, step) {
    if (Math.abs(val) < 1e-10) return '0';
    var decimals = step < 0.01 ? 3 : step < 0.1 ? 2 : step < 1 ? 1 : 0;
    return Number(val.toFixed(decimals)).toString();
  }

  function create(container, config) {
    var target = typeof container === 'string' ? document.querySelector(container) : container;
    if (!target) throw new Error('PlotEngine: container not found');

    var cfg = Object.assign({
      title: '',
      xLabel: 'X',
      yLabel: 'Y',
      xUnit: '',
      yUnit: '',
      xRange: null,
      yRange: null,
      showGrid: true,
      showLegend: true,
      series: [],
      refLines: []
    }, config || {});

    var series = Array.isArray(cfg.series) ? cfg.series : [];
    var refLines = Array.isArray(cfg.refLines) ? cfg.refLines : [];

    var root = document.createElement('div');
    root.className = 'plot-root';

    var wrap = document.createElement('div');
    wrap.className = 'plot-canvas-wrap';
    if (cfg.height) wrap.style.height = (typeof cfg.height === 'number' ? cfg.height + 'px' : cfg.height);

    var canvas = document.createElement('canvas');
    canvas.className = 'plot-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', cfg.title || (cfg.yLabel + ' vs ' + cfg.xLabel));

    wrap.appendChild(canvas);
    root.appendChild(wrap);
    target.innerHTML = '';
    target.appendChild(root);

    function palette() {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      return {
        bg: dark ? '#171f2c' : '#ffffff',
        plotBg: dark ? '#121924' : '#fbfaf7',
        grid: dark ? 'rgba(148, 163, 184, 0.18)' : 'rgba(23, 32, 46, 0.10)',
        axis: dark ? '#64748b' : '#475569',
        text: dark ? '#e2e8f0' : '#1e293b',
        muted: dark ? '#94a3b8' : '#556275',
        accent: dark ? '#60a5fa' : '#1d4ed8'
      };
    }

    function computeBounds() {
      var xs = [];
      var ys = [];
      series.forEach(function (s) {
        (s.data || []).forEach(function (pt) {
          if (pt && isFinite(pt.x) && isFinite(pt.y)) {
            xs.push(Number(pt.x));
            ys.push(Number(pt.y));
          }
        });
      });
      refLines.forEach(function (rl) {
        if (!rl || !isFinite(rl.value)) return;
        if (rl.axis === 'x') xs.push(Number(rl.value));
        if (rl.axis === 'y') ys.push(Number(rl.value));
      });

      var xMin, xMax, yMin, yMax;
      if (Array.isArray(cfg.xRange) && cfg.xRange.length === 2) {
        xMin = cfg.xRange[0]; xMax = cfg.xRange[1];
      } else if (xs.length) {
        xMin = Math.min.apply(null, xs);
        xMax = Math.max.apply(null, xs);
        var xPad = (xMax - xMin) * 0.12 || 1;
        xMin -= xPad; xMax += xPad;
      } else {
        xMin = 0; xMax = 10;
      }

      if (Array.isArray(cfg.yRange) && cfg.yRange.length === 2) {
        yMin = cfg.yRange[0]; yMax = cfg.yRange[1];
      } else if (ys.length) {
        yMin = Math.min.apply(null, ys);
        yMax = Math.max.apply(null, ys);
        var yPad = (yMax - yMin) * 0.16 || 1;
        yMin -= yPad; yMax += yPad;
      } else {
        yMin = 0; yMax = 10;
      }

      if (xMax === xMin) { xMin -= 1; xMax += 1; }
      if (yMax === yMin) { yMin -= 1; yMax += 1; }
      return { xMin: xMin, xMax: xMax, yMin: yMin, yMax: yMax };
    }

    function render() {
      var rect = wrap.getBoundingClientRect();
      var w = Math.max(220, Math.floor(rect.width || 360));
      var h = Math.max(180, Math.floor(rect.height || 250));
      var dpr = Math.min(2.5, global.devicePixelRatio || 1);

      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      var ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var pal = palette();
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      var padTop = cfg.title ? 30 : 16;
      var padRight = 18;
      var padBottom = 42;
      var padLeft = 56;
      var pw = Math.max(40, w - padLeft - padRight);
      var ph = Math.max(40, h - padTop - padBottom);

      ctx.fillStyle = pal.plotBg;
      ctx.fillRect(padLeft, padTop, pw, ph);

      var b = computeBounds();
      var xStep = niceStep(b.xMax - b.xMin, Math.floor(pw / 68));
      var yStep = niceStep(b.yMax - b.yMin, Math.floor(ph / 44));

      function mapX(x) { return padLeft + ((x - b.xMin) / (b.xMax - b.xMin)) * pw; }
      function mapY(y) { return padTop + ph - ((y - b.yMin) / (b.yMax - b.yMin)) * ph; }

      /* Grid & Ticks */
      ctx.font = '11px ' + getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim();
      ctx.lineWidth = 1;

      var xStart = Math.ceil(b.xMin / xStep) * xStep;
      for (var xv = xStart; xv <= b.xMax + 1e-9; xv += xStep) {
        var px = mapX(xv);
        if (cfg.showGrid) {
          ctx.strokeStyle = pal.grid;
          ctx.beginPath();
          ctx.moveTo(px, padTop);
          ctx.lineTo(px, padTop + ph);
          ctx.stroke();
        }
        ctx.strokeStyle = pal.axis;
        ctx.beginPath();
        ctx.moveTo(px, padTop + ph);
        ctx.lineTo(px, padTop + ph + 4);
        ctx.stroke();
        ctx.fillStyle = pal.muted;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(formatTick(xv, xStep), px, padTop + ph + 7);
      }

      var yStart = Math.ceil(b.yMin / yStep) * yStep;
      for (var yv = yStart; yv <= b.yMax + 1e-9; yv += yStep) {
        var py = mapY(yv);
        if (cfg.showGrid) {
          ctx.strokeStyle = pal.grid;
          ctx.beginPath();
          ctx.moveTo(padLeft, py);
          ctx.lineTo(padLeft + pw, py);
          ctx.stroke();
        }
        ctx.strokeStyle = pal.axis;
        ctx.beginPath();
        ctx.moveTo(padLeft - 4, py);
        ctx.lineTo(padLeft, py);
        ctx.stroke();
        ctx.fillStyle = pal.muted;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(formatTick(yv, yStep), padLeft - 7, py);
      }

      /* Axes Border */
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1.25;
      ctx.strokeRect(padLeft, padTop, pw, ph);

      /* Clip Plot Area */
      ctx.save();
      ctx.beginPath();
      ctx.rect(padLeft, padTop, pw, ph);
      ctx.clip();

      /* Reference Lines */
      refLines.forEach(function (rl) {
        if (!rl || !isFinite(rl.value)) return;
        ctx.save();
        ctx.strokeStyle = rl.color || '#15803d';
        ctx.lineWidth = 1.5;
        if (rl.dashed !== false) ctx.setLineDash([6, 4]);
        ctx.beginPath();
        if (rl.axis === 'y') {
          var ry = mapY(rl.value);
          ctx.moveTo(padLeft, ry);
          ctx.lineTo(padLeft + pw, ry);
        } else {
          var rx = mapX(rl.value);
          ctx.moveTo(rx, padTop);
          ctx.lineTo(rx, padTop + ph);
        }
        ctx.stroke();
        if (rl.label) {
          ctx.setLineDash([]);
          ctx.fillStyle = rl.color || '#15803d';
          ctx.font = 'bold 10.5px sans-serif';
          if (rl.axis === 'y') {
            ctx.textAlign = 'right';
            ctx.textBaseline = 'bottom';
            ctx.fillText(rl.label, padLeft + pw - 6, mapY(rl.value) - 3);
          } else {
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillText(rl.label, mapX(rl.value) + 4, padTop + 4);
          }
        }
        ctx.restore();
      });

      /* Series */
      var hasPoints = false;
      var barSeriesIndices = [];
      series.forEach(function (s, i) { if ((s.type || 'line-scatter') === 'bar') barSeriesIndices.push(i); });
      var barGroupCount = barSeriesIndices.length;

      series.forEach(function (s, sIdx) {
        var pts = (s.data || []).filter(function (p) { return p && isFinite(p.x) && isFinite(p.y); });
        if (!pts.length) return;
        hasPoints = true;
        var color = s.color || DEFAULT_COLORS[sIdx % DEFAULT_COLORS.length];
        var type = s.type || 'line-scatter';

        if (type === 'bar') {
          var bIdx = barSeriesIndices.indexOf(sIdx);
          var baseY = Math.min(padTop + ph, Math.max(padTop, mapY(0)));
          var maxBarW = Math.min(34, Math.max(10, (pw / Math.max(2, pts.length * (barGroupCount + 0.8)))));
          var groupTotalW = barGroupCount * maxBarW + Math.max(0, barGroupCount - 1) * 4;
          ctx.save();
          pts.forEach(function (pt) {
            var cx = mapX(pt.x);
            var bx = cx - groupTotalW / 2 + bIdx * (maxBarW + 4);
            var py = mapY(pt.y);
            var topY = Math.min(py, baseY);
            var bh = Math.max(1, Math.abs(baseY - py));
            ctx.fillStyle = color;
            ctx.globalAlpha = 0.88;
            ctx.fillRect(bx, topY, maxBarW, bh);
            ctx.globalAlpha = 1;
            ctx.strokeStyle = pal.bg;
            ctx.lineWidth = 1;
            ctx.strokeRect(bx, topY, maxBarW, bh);
          });
          ctx.restore();
        }

        if (type === 'line' || type === 'line-scatter' || type === 'dashed') {
          ctx.save();
          ctx.strokeStyle = color;
          ctx.lineWidth = s.lineWidth || 2;
          if (type === 'dashed') ctx.setLineDash([5, 4]);
          ctx.beginPath();
          pts.forEach(function (pt, i) {
            var x = mapX(pt.x);
            var y = mapY(pt.y);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
          ctx.restore();
        }

        if (type === 'scatter' || type === 'line-scatter') {
          var r = s.pointRadius || 4;
          pts.forEach(function (pt) {
            var x = mapX(pt.x);
            var y = mapY(pt.y);
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.lineWidth = 1.25;
            ctx.strokeStyle = pal.bg;
            ctx.stroke();
          });
        }
      });

      if (!hasPoints) {
        var emptyMsg = 'Log readings to plot graph';
        ctx.font = '600 12px sans-serif';
        var tw = ctx.measureText(emptyMsg).width;
        var bw = tw + 22;
        var bh = 28;
        var bx = padLeft + (pw - bw) / 2;
        var by = padTop + ph * 0.68 - bh / 2;
        /* Keep inside plot bounds */
        if (by + bh > padTop + ph - 8) by = padTop + ph - bh - 8;
        if (by < padTop + 8) by = padTop + 8;

        ctx.save();
        ctx.fillStyle = pal.bg;
        ctx.strokeStyle = pal.axis;
        ctx.globalAlpha = 0.94;
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(bx, by, bw, bh, 6);
        } else {
          ctx.rect(bx, by, bw, bh);
        }
        ctx.fill();
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = pal.muted;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emptyMsg, bx + bw / 2, by + bh / 2);
        ctx.restore();
      }

      ctx.restore();

      /* Title */
      if (cfg.title) {
        ctx.fillStyle = pal.text;
        ctx.font = 'bold 12.5px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(cfg.title, padLeft, 15);
      }

      /* Axis Labels */
      ctx.fillStyle = pal.text;
      ctx.font = 'bold 11.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(cfg.xLabel + (cfg.xUnit ? ' (' + cfg.xUnit + ')' : ''), padLeft + pw / 2, h - 4);

      ctx.save();
      ctx.translate(15, padTop + ph / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(cfg.yLabel + (cfg.yUnit ? ' (' + cfg.yUnit + ')' : ''), 0, -2);
      ctx.restore();

      /* Legend */
      if (cfg.showLegend && series.length > 0 && series.some(function (s) { return s.name; })) {
        var lx = padLeft + pw - 6;
        var ly = padTop + 10;
        ctx.font = '11px sans-serif';
        ctx.textBaseline = 'middle';
        for (var i = series.length - 1; i >= 0; i--) {
          var s = series[i];
          if (!s.name) continue;
          var tw = ctx.measureText(s.name).width;
          lx -= tw;
          ctx.fillStyle = pal.text;
          ctx.textAlign = 'left';
          ctx.fillText(s.name, lx, ly);
          lx -= 16;
          ctx.strokeStyle = s.color || DEFAULT_COLORS[i % DEFAULT_COLORS.length];
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + 11, ly);
          ctx.stroke();
          lx -= 12;
        }
      }
    }

    var unsubTheme = null;
    if (global.LabShell && global.LabShell.onStateChange) {
      unsubTheme = global.LabShell.onStateChange(function () { render(); });
    }

    var ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(function () { render(); });
      ro.observe(wrap);
    } else {
      global.addEventListener('resize', render);
    }

    render();

    return {
      setData: function (newSeries, newRefLines) {
        series = Array.isArray(newSeries) ? newSeries : [];
        if (arguments.length >= 2) refLines = Array.isArray(newRefLines) ? newRefLines : [];
        render();
      },
      setConfig: function (patch) {
        Object.assign(cfg, patch || {});
        render();
      },
      render: render,
      toDataURL: function (type) {
        render();
        return canvas.toDataURL(type || 'image/png');
      },
      getCanvas: function () { return canvas; },
      destroy: function () {
        if (ro) ro.disconnect();
        if (unsubTheme) unsubTheme();
        global.removeEventListener('resize', render);
      }
    };
  }

  global.PlotEngine = { create: create };
})(window);
