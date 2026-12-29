/* ============================================================================
   window.RecordExporter — A4 Print-Ready CBSE Practical Record Preview & Export
   ============================================================================ */
(function (global) {
  'use strict';

  var activeBackdrop = null;

  function escapeHtml(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildSheetHtml(data) {
    var d = data || {};
    var dateStr = (d.studentInfo && d.studentInfo.date) || new Date().toLocaleDateString('en-IN');
    var code = d.practicalId ? String(d.practicalId).toUpperCase() : 'PRACTICAL';

    var html = '<article class="record-sheet">';
    html += '<div class="record-meta">';
    html += '<span><strong>CBSE Class 12 Practical Record</strong> • ' + escapeHtml(code) + '</span>';
    html += '<span>Date: ' + escapeHtml(dateStr) + '</span>';
    html += '</div>';
    html += '<h1>' + escapeHtml(d.title || 'Practical Experiment') + '</h1>';

    if (d.aim) {
      html += '<h2>Aim</h2><p>' + escapeHtml(d.aim) + '</p>';
    }

    if (Array.isArray(d.apparatus) && d.apparatus.length) {
      html += '<h2>Apparatus / Materials Required</h2><ul>';
      d.apparatus.forEach(function (item) { html += '<li>' + escapeHtml(item) + '</li>'; });
      html += '</ul>';
    }

    if (d.theoryHtml) {
      html += '<h2>Theory</h2><div>' + d.theoryHtml + '</div>';
    }

    if (d.formula) {
      html += '<h2>Formula</h2><div class="record-formula">' + escapeHtml(d.formula) + '</div>';
    }

    if (d.circuitSvg) {
      html += '<h2>Circuit / Schematic Diagram</h2><div class="record-circuit">' + d.circuitSvg + '</div>';
    }

    if (d.observationTableHtml) {
      html += '<h2>Observations</h2>' + d.observationTableHtml;
    }

    if (d.graphDataUrl) {
      html += '<h2>Graph</h2><div class="record-graph"><img src="' + d.graphDataUrl + '" alt="Experiment graph">';
      if (d.graphCaption) html += '<p style="text-align:center;font-size:0.8rem;color:#475569">' + escapeHtml(d.graphCaption) + '</p>';
      html += '</div>';
    }

    if (d.calculationHtml) {
      html += '<h2>Calculation</h2><div>' + d.calculationHtml + '</div>';
    }

    if (d.resultHtml) {
      html += '<h2>Result</h2><div>' + d.resultHtml + '</div>';
    }

    if (Array.isArray(d.precautions) && d.precautions.length) {
      html += '<h2>Precautions</h2><ul>';
      d.precautions.forEach(function (p) { html += '<li>' + escapeHtml(p) + '</li>'; });
      html += '</ul>';
    }

    if (Array.isArray(d.sourcesOfError) && d.sourcesOfError.length) {
      html += '<h2>Sources of Error</h2><ul>';
      d.sourcesOfError.forEach(function (e) { html += '<li>' + escapeHtml(e) + '</li>'; });
      html += '</ul>';
    }

    html += '<div style="margin-top:26px;padding-top:12px;border-top:1px solid #cbd5e1;display:flex;justify-content:space-between;font-family:sans-serif;font-size:0.8rem;color:#475569">';
    html += '<span>Student Signature: _________________</span>';
    html += '<span>Teacher Signature: _________________</span>';
    html += '</div>';
    html += '</article>';
    return html;
  }

  function close() {
    if (!activeBackdrop) return;
    document.body.classList.remove('is-printing-record');
    if (activeBackdrop.parentNode) activeBackdrop.parentNode.removeChild(activeBackdrop);
    activeBackdrop = null;
    document.removeEventListener('keydown', onKeyDown);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') close();
  }

  function downloadHTML(data, filename) {
    var d = data || {};
    var doc = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>' +
      escapeHtml(d.title || 'CBSE Practical Record') +
      '</title><style>' +
      'body{font-family:Georgia,serif;margin:20px;color:#111827;background:#fff;line-height:1.5}' +
      'h1{font-family:sans-serif;font-size:1.3rem;margin:0 0 6px}' +
      'h2{font-family:sans-serif;font-size:.9rem;text-transform:uppercase;color:#1e3a8a;border-bottom:1px solid #cbd5e1;padding-bottom:3px;margin:14px 0 6px}' +
      '.record-meta{display:flex;justify-content:space-between;font-family:sans-serif;font-size:.82rem;color:#475569;border-bottom:2px solid #1e3a8a;padding-bottom:8px;margin-bottom:10px}' +
      '.record-formula{font-family:monospace;background:#f8fafc;border:1px solid #cbd5e1;border-left:3px solid #1e3a8a;padding:8px 12px}' +
      '.record-circuit{text-align:center;border:1px dashed #cbd5e1;padding:8px;margin:8px 0}' +
      '.record-graph img{max-width:100%;height:auto;border:1px solid #cbd5e1;display:block;margin:6px auto}' +
      'table{width:100%;border-collapse:collapse;font-family:monospace;font-size:.8rem;margin:8px 0}' +
      'th,td{border:1px solid #475569;padding:5px 7px;text-align:center}th{background:#f1f5f9}' +
      '</style></head><body>' + buildSheetHtml(d) + '</body></html>';

    try {
      var blob = new Blob([doc], { type: 'text/html;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename || d.filename || ((d.practicalId || 'practical') + '-record.html');
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 150);
      if (global.LabShell) global.LabShell.toast('Record HTML downloaded', 'success');
    } catch (_) {
      if (global.LabShell) global.LabShell.toast('Download failed', 'error');
    }
  }

  function open(data) {
    close();
    var d = data || {};

    var backdrop = document.createElement('div');
    backdrop.className = 'record-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Practical Record Sheet Preview');

    var modal = document.createElement('div');
    modal.className = 'record-modal';

    var bar = document.createElement('div');
    bar.className = 'record-modal-bar';

    var label = document.createElement('strong');
    label.style.fontSize = '0.9rem';
    label.textContent = 'A4 Practical Record Preview';

    var actions = document.createElement('div');
    actions.style.display = 'flex';
    actions.style.flexWrap = 'wrap';
    actions.style.gap = '6px';

    var dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'btn btn-sm';
    dlBtn.textContent = 'Download HTML';
    dlBtn.addEventListener('click', function () {
      if (global.LabShell) global.LabShell.playSound('click');
      downloadHTML(d, d.filename);
    });

    var printBtn = document.createElement('button');
    printBtn.type = 'button';
    printBtn.className = 'btn btn-sm btn-primary';
    printBtn.textContent = 'Print / Save PDF';
    printBtn.addEventListener('click', function () {
      if (global.LabShell) global.LabShell.playSound('click');
      document.body.classList.add('is-printing-record');
      global.print();
    });

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn btn-sm';
    closeBtn.textContent = 'Close';
    closeBtn.addEventListener('click', close);

    actions.appendChild(dlBtn);
    actions.appendChild(printBtn);
    actions.appendChild(closeBtn);
    bar.appendChild(label);
    bar.appendChild(actions);

    var scroll = document.createElement('div');
    scroll.className = 'record-modal-scroll';
    scroll.innerHTML = buildSheetHtml(d);

    modal.appendChild(bar);
    modal.appendChild(scroll);
    backdrop.appendChild(modal);

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) close();
    });

    document.body.appendChild(backdrop);
    activeBackdrop = backdrop;
    document.addEventListener('keydown', onKeyDown);

    return { close: close };
  }

  function print(data) {
    open(data);
    setTimeout(function () {
      document.body.classList.add('is-printing-record');
      global.print();
    }, 150);
  }

  global.RecordExporter = {
    open: open,
    close: close,
    print: print,
    downloadHTML: downloadHTML
  };
})(window);
