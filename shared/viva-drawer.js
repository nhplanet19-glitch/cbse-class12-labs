/* ============================================================================
   window.VivaDrawer — Slide-over CBSE External Examiner Q&A Drawer
   Supports English & Hinglish, viewed progress, Escape key, touch-friendly UI
   ============================================================================ */
(function (global) {
  'use strict';

  function create(options) {
    var opts = options || {};
    var questions = Array.isArray(opts.questions) ? opts.questions.slice() : [];
    var lang = (global.LabShell && global.LabShell.getState().lang) || 'en';
    var viewed = {};
    var expanded = {};
    var openState = false;

    var backdrop = document.createElement('div');
    backdrop.className = 'viva-backdrop';

    var drawer = document.createElement('aside');
    drawer.className = 'viva-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', opts.title || 'Viva Voce Examiner');

    var header = document.createElement('div');
    header.className = 'viva-header';

    var titleWrap = document.createElement('div');
    var titleEl = document.createElement('h2');
    titleEl.className = 'viva-title';
    titleEl.textContent = opts.title || 'Viva Voce — External Examiner';
    var subEl = document.createElement('p');
    subEl.className = 'viva-subtitle';
    subEl.textContent = opts.subtitle || 'Tap any question to reveal the crisp CBSE model answer.';
    titleWrap.appendChild(titleEl);
    titleWrap.appendChild(subEl);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn btn-sm btn-icon';
    closeBtn.textContent = '✕';
    closeBtn.setAttribute('aria-label', 'Close Viva Drawer');
    closeBtn.addEventListener('click', close);

    header.appendChild(titleWrap);
    header.appendChild(closeBtn);

    var body = document.createElement('div');
    body.className = 'viva-body';

    var footer = document.createElement('div');
    footer.className = 'viva-footer';
    var progressText = document.createElement('span');
    var expandAllBtn = document.createElement('button');
    expandAllBtn.type = 'button';
    expandAllBtn.className = 'btn btn-sm';
    expandAllBtn.textContent = 'Reveal All';
    expandAllBtn.addEventListener('click', function () {
      var allOpen = questions.length > 0 && questions.every(function (_, i) { return expanded[i]; });
      questions.forEach(function (_, i) {
        expanded[i] = !allOpen;
        if (!allOpen) viewed[i] = true;
      });
      if (global.LabShell) global.LabShell.playSound('click');
      render();
      emitViewed();
    });
    footer.appendChild(progressText);
    footer.appendChild(expandAllBtn);

    drawer.appendChild(header);
    drawer.appendChild(body);
    drawer.appendChild(footer);

    backdrop.addEventListener('click', close);
    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    function emitViewed() {
      var count = Object.keys(viewed).filter(function (k) { return viewed[k]; }).length;
      if (typeof opts.onViewed === 'function') {
        opts.onViewed(count, questions.length);
      }
    }

    function render() {
      var isHi = lang === 'hi';
      titleEl.textContent = opts.title || (isHi ? 'Viva Voce — External Examiner' : 'Viva Voce — External Examiner');
      subEl.textContent = opts.subtitle || (isHi
        ? 'Kisi bhi sawaal par tap karein model answer dekhne ke liye.'
        : 'Tap any question to reveal the crisp CBSE model answer.');

      body.innerHTML = '';
      if (!questions.length) {
        var empty = document.createElement('p');
        empty.style.color = 'var(--ink-muted)';
        empty.textContent = 'No viva questions loaded for this practical yet.';
        body.appendChild(empty);
      } else {
        questions.forEach(function (item, idx) {
          var card = document.createElement('div');
          card.className = 'viva-card' +
            (expanded[idx] ? ' is-expanded' : '') +
            (viewed[idx] ? ' is-viewed' : '');

          var qBtn = document.createElement('button');
          qBtn.type = 'button';
          qBtn.className = 'viva-q-btn';
          qBtn.setAttribute('aria-expanded', String(Boolean(expanded[idx])));

          var qContent = document.createElement('div');
          var meta = document.createElement('div');
          meta.className = 'viva-q-meta';
          var num = document.createElement('span');
          num.className = 'viva-q-num';
          num.textContent = 'Q' + (idx + 1) + (viewed[idx] ? ' ✓' : '');
          meta.appendChild(num);
          if (item.tag) {
            var tag = document.createElement('span');
            tag.className = 'viva-q-tag';
            tag.textContent = item.tag;
            meta.appendChild(tag);
          }

          var qText = document.createElement('div');
          qText.textContent = (isHi && item.qHi) ? item.qHi : (item.q || '');

          qContent.appendChild(meta);
          qContent.appendChild(qText);

          var chev = document.createElement('span');
          chev.textContent = expanded[idx] ? '−' : '+';
          chev.style.fontSize = '1.2rem';
          chev.style.lineHeight = '1';
          chev.style.color = 'var(--ink-muted)';

          qBtn.appendChild(qContent);
          qBtn.appendChild(chev);

          qBtn.addEventListener('click', function () {
            expanded[idx] = !expanded[idx];
            if (expanded[idx]) viewed[idx] = true;
            if (global.LabShell) global.LabShell.playSound('click');
            render();
            emitViewed();
          });

          var aPanel = document.createElement('div');
          aPanel.className = 'viva-a-panel';
          var ans = document.createElement('div');
          ans.textContent = (isHi && item.aHi) ? item.aHi : (item.a || '');
          aPanel.appendChild(ans);

          if (item.hint && !isHi) {
            var hint = document.createElement('div');
            hint.style.marginTop = '6px';
            hint.style.fontSize = '0.8rem';
            hint.style.color = 'var(--ink-muted)';
            hint.textContent = 'Tip: ' + item.hint;
            aPanel.appendChild(hint);
          }

          card.appendChild(qBtn);
          card.appendChild(aPanel);
          body.appendChild(card);
        });
      }

      var count = Object.keys(viewed).filter(function (k) { return viewed[k]; }).length;
      progressText.textContent = 'Reviewed ' + count + ' / ' + questions.length + ' questions';
      var allOpen = questions.length > 0 && questions.every(function (_, i) { return expanded[i]; });
      expandAllBtn.textContent = allOpen ? 'Collapse All' : 'Reveal All';
    }

    function onKeyDown(e) {
      if (e.key === 'Escape' && openState) close();
    }

    function open() {
      if (openState) return;
      openState = true;
      backdrop.classList.add('is-open');
      drawer.classList.add('is-open');
      document.addEventListener('keydown', onKeyDown);
      render();
      if (typeof opts.onOpen === 'function') opts.onOpen();
    }

    function close() {
      if (!openState) return;
      openState = false;
      backdrop.classList.remove('is-open');
      drawer.classList.remove('is-open');
      document.removeEventListener('keydown', onKeyDown);
      if (typeof opts.onClose === 'function') opts.onClose();
    }

    function toggle() {
      if (openState) close(); else open();
    }

    var unsub = null;
    if (global.LabShell && global.LabShell.onStateChange) {
      unsub = global.LabShell.onStateChange(function (st) {
        if (st.lang !== lang) {
          lang = st.lang;
          render();
        }
      });
    }

    render();

    return {
      open: open,
      close: close,
      toggle: toggle,
      setQuestions: function (qs) {
        questions = Array.isArray(qs) ? qs.slice() : [];
        viewed = {};
        expanded = {};
        render();
      },
      setLang: function (nextLang) {
        lang = nextLang === 'hi' ? 'hi' : 'en';
        render();
      },
      getViewedCount: function () {
        return Object.keys(viewed).filter(function (k) { return viewed[k]; }).length;
      },
      isOpen: function () { return openState; },
      destroy: function () {
        document.removeEventListener('keydown', onKeyDown);
        if (unsub) unsub();
        if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
        if (drawer.parentNode) drawer.parentNode.removeChild(drawer);
      }
    };
  }

  global.VivaDrawer = { create: create };
})(window);
