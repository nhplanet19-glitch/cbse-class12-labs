/* ============================================================================
   window.LabShell — Shared shell, header, theme, audio, progress & state sync
   Zero-bundler classic script | Relative paths only | localStorage persisted
   ============================================================================ */
(function (global) {
  'use strict';

  var KEYS = {
    theme: 'cbse12_theme_v1',
    muted: 'cbse12_muted_v1',
    mode: 'cbse12_mode_v1',
    lang: 'cbse12_lang_v1',
    progress: 'cbse12_progress_v1'
  };

  var RANK = { 'not-started': 0, 'practiced': 1, 'mastered': 2 };

  function safeGet(key, fallback) {
    try {
      var v = global.localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch (_) {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      global.localStorage.setItem(key, value);
    } catch (_) {
      /* ignore quota / privacy errors */
    }
  }

  function readProgressMap() {
    try {
      var raw = safeGet(KEYS.progress, '{}');
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function writeProgressMap(map) {
    safeSet(KEYS.progress, JSON.stringify(map));
  }

  var state = {
    theme: safeGet(KEYS.theme, 'light') === 'dark' ? 'dark' : 'light',
    muted: safeGet(KEYS.muted, 'false') === 'true',
    mode: safeGet(KEYS.mode, 'guided') === 'exam' ? 'exam' : 'guided',
    lang: safeGet(KEYS.lang, 'en') === 'hi' ? 'hi' : 'en',
    practicalId: null,
    progress: 'not-started'
  };

  var listeners = [];
  var audioCtx = null;
  var headerRefs = null;
  var toastStack = null;

  function applyDomState() {
    var root = document.documentElement;
    root.setAttribute('data-theme', state.theme);
    root.setAttribute('data-mode', state.mode);
    root.setAttribute('data-lang', state.lang);
  }

  function notify() {
    applyDomState();
    updateHeaderUI();
    var snap = getState();
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](snap);
      } catch (err) {
        if (global.console && console.error) console.error('[LabShell listener]', err);
      }
    }
  }

  function getState() {
    return {
      theme: state.theme,
      muted: state.muted,
      mode: state.mode,
      lang: state.lang,
      practicalId: state.practicalId,
      progress: state.progress
    };
  }

  function setTheme(theme) {
    var next = theme === 'dark' ? 'dark' : 'light';
    if (state.theme === next) return;
    state.theme = next;
    safeSet(KEYS.theme, next);
    playSound('click');
    notify();
  }

  function toggleTheme() {
    setTheme(state.theme === 'dark' ? 'light' : 'dark');
  }

  function setMuted(muted) {
    var next = Boolean(muted);
    state.muted = next;
    safeSet(KEYS.muted, String(next));
    if (!next) playSound('click');
    notify();
  }

  function setMode(mode) {
    var next = mode === 'exam' ? 'exam' : 'guided';
    if (state.mode === next) return;
    state.mode = next;
    safeSet(KEYS.mode, next);
    playSound('click');
    notify();
  }

  function setLang(lang) {
    var next = lang === 'hi' ? 'hi' : 'en';
    if (state.lang === next) return;
    state.lang = next;
    safeSet(KEYS.lang, next);
    playSound('click');
    notify();
  }

  function onStateChange(fn) {
    if (typeof fn !== 'function') return function () {};
    listeners.push(fn);
    return function () {
      listeners = listeners.filter(function (f) { return f !== fn; });
    };
  }

  /* --------------------------------------------------------------------------
     Progress Tracking
     -------------------------------------------------------------------------- */
  function getAllProgress() {
    return readProgressMap();
  }

  function getProgress(id) {
    var targetId = id || state.practicalId;
    if (!targetId) return 'not-started';
    var map = readProgressMap();
    var val = map[targetId];
    return val === 'mastered' || val === 'practiced' ? val : 'not-started';
  }

  function setProgress(id, status, force) {
    var targetId = id || state.practicalId;
    if (!targetId) return 'not-started';
    var valid = status === 'mastered' || status === 'practiced' ? status : 'not-started';
    var map = readProgressMap();
    var current = map[targetId] || 'not-started';
    if (!force && (RANK[valid] || 0) <= (RANK[current] || 0)) {
      if (targetId === state.practicalId) state.progress = current;
      updateHeaderUI();
      return current;
    }
    map[targetId] = valid;
    writeProgressMap(map);
    if (targetId === state.practicalId) state.progress = valid;
    updateHeaderUI();
    notify();
    return valid;
  }

  function markPracticed(id) {
    return setProgress(id, 'practiced', false);
  }

  function markMastered(id) {
    return setProgress(id, 'mastered', false);
  }

  /* --------------------------------------------------------------------------
     Subtle Web Audio Feedback Helper
     -------------------------------------------------------------------------- */
  function ensureAudio() {
    if (state.muted) return null;
    try {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function tone(ctx, freq, endFreq, duration, gainPeak, type) {
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playSound(type) {
    if (state.muted) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    try {
      switch (type) {
        case 'plug':
          tone(ctx, 210, 110, 0.055, 0.09, 'triangle');
          break;
        case 'unplug':
          tone(ctx, 320, 480, 0.05, 0.07, 'triangle');
          break;
        case 'tap':
          tone(ctx, 640, 260, 0.03, 0.045, 'square');
          break;
        case 'null':
          tone(ctx, 784, 784, 0.09, 0.06, 'sine');
          break;
        case 'log':
          tone(ctx, 523, 659, 0.09, 0.07, 'sine');
          break;
        case 'success':
          tone(ctx, 523, 523, 0.08, 0.06, 'sine');
          setTimeout(function () {
            if (!state.muted && audioCtx) tone(audioCtx, 784, 784, 0.14, 0.07, 'sine');
          }, 80);
          break;
        case 'error':
          tone(ctx, 220, 150, 0.14, 0.07, 'sawtooth');
          break;
        case 'click':
        default:
          tone(ctx, 520, 380, 0.028, 0.04, 'sine');
          break;
      }
    } catch (_) {
      /* fail silently if audio blocked */
    }
  }

  /* --------------------------------------------------------------------------
     Toast Notifications
     -------------------------------------------------------------------------- */
  function toast(message, type) {
    if (!message) return;
    if (!toastStack) {
      toastStack = document.createElement('div');
      toastStack.className = 'lab-toast-stack';
      toastStack.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastStack);
    }
    var node = document.createElement('div');
    node.className = 'lab-toast' + (type ? ' is-' + type : '');
    node.textContent = String(message);
    toastStack.appendChild(node);
    setTimeout(function () {
      node.style.opacity = '0';
      node.style.transition = 'opacity 0.2s ease';
      setTimeout(function () {
        if (node.parentNode) node.parentNode.removeChild(node);
      }, 220);
    }, 2600);
  }

  /* --------------------------------------------------------------------------
     DOM Helper
     -------------------------------------------------------------------------- */
  function el(tag, attrs) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'className' || k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'html') node.innerHTML = v;
        else if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else {
          node.setAttribute(k, v === true ? '' : String(v));
        }
      });
    }
    for (var i = 2; i < arguments.length; i++) {
      var child = arguments[i];
      if (child === null || child === undefined || child === false) continue;
      if (typeof child === 'string' || typeof child === 'number') {
        node.appendChild(document.createTextNode(String(child)));
      } else {
        node.appendChild(child);
      }
    }
    return node;
  }

  /* --------------------------------------------------------------------------
     Sticky Header Rendering
     -------------------------------------------------------------------------- */
  function updateHeaderUI() {
    if (!headerRefs) return;
    var isHi = state.lang === 'hi';

    headerRefs.guidedBtn.classList.toggle('is-active', state.mode === 'guided');
    headerRefs.guidedBtn.setAttribute('aria-pressed', String(state.mode === 'guided'));
    headerRefs.examBtn.classList.toggle('is-active', state.mode === 'exam');
    headerRefs.examBtn.setAttribute('aria-pressed', String(state.mode === 'exam'));

    headerRefs.enBtn.classList.toggle('is-active', state.lang === 'en');
    headerRefs.enBtn.setAttribute('aria-pressed', String(state.lang === 'en'));
    headerRefs.hiBtn.classList.toggle('is-active', state.lang === 'hi');
    headerRefs.hiBtn.setAttribute('aria-pressed', String(state.lang === 'hi'));

    headerRefs.themeBtn.textContent = state.theme === 'dark' ? '☀️ Light' : '🌙 Dark';
    headerRefs.themeBtn.setAttribute('aria-label', state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');

    headerRefs.muteBtn.textContent = state.muted ? '🔇' : '🔊';
    headerRefs.muteBtn.setAttribute('aria-label', state.muted ? 'Unmute audio feedback' : 'Mute audio feedback');
    headerRefs.muteBtn.title = state.muted ? 'Audio Muted' : 'Audio On';

    if (headerRefs.progressBadge) {
      var p = state.progress || 'not-started';
      headerRefs.progressBadge.className = 'badge badge-' + p;
      headerRefs.progressBadge.textContent =
        p === 'mastered' ? (isHi ? '✓ Mastered' : '✓ Mastered') :
        p === 'practiced' ? (isHi ? '◐ Practiced' : '◐ Practiced') :
        (isHi ? '○ Not Started' : '○ Not Started');
    }

    if (headerRefs.backLabel) {
      headerRefs.backLabel.textContent = isHi ? 'Portal' : 'Labs';
    }
  }

  function renderHeader(options) {
    var target = null;
    if (options.headerTarget) {
      target = typeof options.headerTarget === 'string'
        ? document.querySelector(options.headerTarget)
        : options.headerTarget;
    }
    var backHref = options.backHref || '../../index.html';

    var header = el('header', { className: 'lab-header', role: 'banner' });
    var inner = el('div', { className: 'lab-header-inner' });

    var backLabel = el('span', { text: 'Labs' });
    var backBtn = el('a', {
      className: 'lab-back-btn',
      href: backHref,
      'aria-label': 'Back to CBSE Labs Portal'
    }, el('span', { text: '←' }), backLabel);

    var progressBadge = el('span', {
      className: 'badge badge-not-started',
      id: 'lab-progress-badge',
      text: '○ Not Started'
    });

    var titleRow = el('div', { className: 'lab-title-row' },
      options.code ? el('span', { className: 'lab-code-badge', text: options.code }) : null,
      el('h1', { className: 'lab-title', text: options.title || 'CBSE Class 12 Virtual Lab' })
    );

    var subtitle = el('div', { className: 'lab-subtitle' },
      options.subject ? el('span', { text: options.subject }) : null,
      progressBadge
    );

    var brand = el('div', { className: 'lab-brand' },
      backBtn,
      el('div', { className: 'lab-title-group' }, titleRow, subtitle)
    );

    var guidedBtn = el('button', {
      type: 'button',
      className: 'pill',
      id: 'btn-mode-guided',
      text: 'Guided',
      onclick: function () { setMode('guided'); }
    });
    var examBtn = el('button', {
      type: 'button',
      className: 'pill',
      id: 'btn-mode-exam',
      text: 'Exam',
      onclick: function () { setMode('exam'); }
    });
    var modeGroup = el('div', { className: 'pill-group', role: 'group', 'aria-label': 'Learning mode' }, guidedBtn, examBtn);

    var enBtn = el('button', {
      type: 'button',
      className: 'pill',
      id: 'btn-lang-en',
      text: 'EN',
      onclick: function () { setLang('en'); }
    });
    var hiBtn = el('button', {
      type: 'button',
      className: 'pill',
      id: 'btn-lang-hi',
      text: 'Hinglish',
      onclick: function () { setLang('hi'); }
    });
    var langGroup = el('div', { className: 'pill-group', role: 'group', 'aria-label': 'Language toggle' }, enBtn, hiBtn);

    var muteBtn = el('button', {
      type: 'button',
      className: 'btn btn-sm btn-icon',
      id: 'btn-audio-toggle',
      onclick: function () { setMuted(!state.muted); }
    });

    var themeBtn = el('button', {
      type: 'button',
      className: 'btn btn-sm',
      id: 'btn-theme-toggle',
      onclick: toggleTheme
    });

    var toolbar = el('div', { className: 'lab-toolbar' }, modeGroup, langGroup, muteBtn, themeBtn);

    if (typeof options.onViva === 'function') {
      toolbar.appendChild(el('button', {
        type: 'button',
        className: 'btn btn-sm btn-secondary',
        id: 'btn-open-viva',
        text: 'Viva',
        onclick: function () {
          playSound('click');
          options.onViva();
        }
      }));
    }

    if (typeof options.onRecord === 'function') {
      toolbar.appendChild(el('button', {
        type: 'button',
        className: 'btn btn-sm btn-primary',
        id: 'btn-open-record',
        text: 'Record',
        onclick: function () {
          playSound('click');
          options.onRecord();
        }
      }));
    }

    inner.appendChild(brand);
    inner.appendChild(toolbar);
    header.appendChild(inner);

    if (target) {
      target.innerHTML = '';
      target.appendChild(header);
    } else {
      document.body.insertBefore(header, document.body.firstChild);
    }

    headerRefs = {
      header: header,
      guidedBtn: guidedBtn,
      examBtn: examBtn,
      enBtn: enBtn,
      hiBtn: hiBtn,
      muteBtn: muteBtn,
      themeBtn: themeBtn,
      progressBadge: progressBadge,
      backLabel: backLabel
    };
  }

  /* --------------------------------------------------------------------------
     Init
     -------------------------------------------------------------------------- */
  function init(options) {
    var opts = options || {};
    if (opts.practicalId) state.practicalId = opts.practicalId;
    if (!safeGet(KEYS.mode, null) && opts.defaultMode) {
      state.mode = opts.defaultMode === 'exam' ? 'exam' : 'guided';
    }
    if (!safeGet(KEYS.lang, null) && opts.defaultLang) {
      state.lang = opts.defaultLang === 'hi' ? 'hi' : 'en';
    }
    state.progress = state.practicalId ? getProgress(state.practicalId) : 'not-started';

    applyDomState();

    if (typeof opts.onStateChange === 'function') {
      onStateChange(opts.onStateChange);
    }

    if (opts.renderHeader !== false) {
      renderHeader(opts);
      updateHeaderUI();
    }

    /* Register service worker cleanly when served over http(s) */
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
      var swPath = opts.swPath || '../../sw.js';
      navigator.serviceWorker.register(swPath).catch(function () { /* ignore */ });
    }

    return getState();
  }

  /* Apply saved theme immediately on script load to avoid FOUC */
  applyDomState();

  global.LabShell = {
    init: init,
    getState: getState,
    setMode: setMode,
    setLang: setLang,
    setTheme: setTheme,
    toggleTheme: toggleTheme,
    setMuted: setMuted,
    onStateChange: onStateChange,
    playSound: playSound,
    getProgress: getProgress,
    setProgress: setProgress,
    getAllProgress: getAllProgress,
    markPracticed: markPracticed,
    markMastered: markMastered,
    toast: toast,
    el: el
  };
})(window);
