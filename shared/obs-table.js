/* ============================================================================
   window.ObsTable — Interactive NCERT-format Observation Table + CSV Export
   ============================================================================ */
(function (global) {
  'use strict';

  function escapeHtml(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function csvCell(val) {
    var s = String(val === null || val === undefined ? '' : val);
    if (/[",\n\r]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function create(container, config) {
    var target = typeof container === 'string' ? document.querySelector(container) : container;
    if (!target) throw new Error('ObsTable: container not found');

    var cfg = config || {};
    var columns = Array.isArray(cfg.columns) ? cfg.columns : [];
    var rows = Array.isArray(cfg.rows) ? cfg.rows.map(function (r) { return Object.assign({}, r); }) : [];
    var allowDelete = cfg.allowDelete !== false;
    var allowClear = cfg.allowClear !== false;

    var root = document.createElement('div');
    root.className = 'obs-table-root';

    var toolbar = document.createElement('div');
    toolbar.className = 'obs-table-toolbar';

    var captionEl = document.createElement('div');
    captionEl.className = 'obs-table-caption';
    captionEl.textContent = cfg.caption || 'Observations';

    var actionsEl = document.createElement('div');
    actionsEl.className = 'obs-table-actions';

    var exportBtn = document.createElement('button');
    exportBtn.type = 'button';
    exportBtn.className = 'btn btn-sm';
    exportBtn.textContent = 'Export CSV';
    exportBtn.addEventListener('click', function () {
      if (global.LabShell) global.LabShell.playSound('click');
      exportCSV(cfg.exportFilename);
    });
    actionsEl.appendChild(exportBtn);

    var clearBtn = null;
    if (allowClear) {
      clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'btn btn-sm btn-danger';
      clearBtn.textContent = 'Clear';
      clearBtn.addEventListener('click', function () {
        if (!rows.length) return;
        if (global.LabShell) global.LabShell.playSound('click');
        clear();
      });
      actionsEl.appendChild(clearBtn);
    }

    toolbar.appendChild(captionEl);
    toolbar.appendChild(actionsEl);

    var scrollWrap = document.createElement('div');
    scrollWrap.className = 'obs-table-scroll';

    var tableEl = document.createElement('table');
    tableEl.className = 'obs-table';
    scrollWrap.appendChild(tableEl);

    var summaryEl = document.createElement('div');
    summaryEl.className = 'obs-summary-grid';

    root.appendChild(toolbar);
    root.appendChild(scrollWrap);
    root.appendChild(summaryEl);

    target.innerHTML = '';
    target.appendChild(root);

    function emitChange() {
      if (typeof cfg.onChange === 'function') {
        cfg.onChange(getRows());
      }
    }

    function formatDisplay(col, val, row) {
      if (typeof col.format === 'function') return col.format(val, row);
      if (val === null || val === undefined || val === '') return '—';
      return String(val);
    }

    function renderSummary() {
      summaryEl.innerHTML = '';
      if (typeof cfg.summaryFn !== 'function') {
        summaryEl.style.display = 'none';
        return;
      }
      var items = cfg.summaryFn(getRows()) || [];
      if (!items.length) {
        summaryEl.style.display = 'none';
        return;
      }
      summaryEl.style.display = 'grid';
      items.forEach(function (item) {
        var box = document.createElement('div');
        box.className = 'obs-summary-item' + (item.highlight ? ' is-highlight' : '');
        var lbl = document.createElement('div');
        lbl.className = 'obs-summary-label';
        lbl.textContent = item.label || '';
        var val = document.createElement('div');
        val.className = 'obs-summary-value';
        val.textContent = String(item.value === null || item.value === undefined ? '—' : item.value) +
          (item.unit ? ' ' + item.unit : '');
        box.appendChild(lbl);
        box.appendChild(val);
        summaryEl.appendChild(box);
      });
    }

    function render() {
      tableEl.innerHTML = '';
      var thead = document.createElement('thead');
      var hrow = document.createElement('tr');

      var snoTh = document.createElement('th');
      snoTh.textContent = '#';
      snoTh.style.width = '36px';
      hrow.appendChild(snoTh);

      columns.forEach(function (col) {
        var th = document.createElement('th');
        th.innerHTML = escapeHtml(col.label) + (col.unit ? ' <span style="font-weight:500;opacity:.75">(' + escapeHtml(col.unit) + ')</span>' : '');
        if (col.width) th.style.width = col.width;
        hrow.appendChild(th);
      });

      if (allowDelete) {
        var delTh = document.createElement('th');
        delTh.textContent = '';
        delTh.setAttribute('aria-label', 'Actions');
        delTh.style.width = '44px';
        hrow.appendChild(delTh);
      }

      thead.appendChild(hrow);
      tableEl.appendChild(thead);

      var tbody = document.createElement('tbody');
      if (!rows.length) {
        var emptyTr = document.createElement('tr');
        var emptyTd = document.createElement('td');
        emptyTd.colSpan = columns.length + 1 + (allowDelete ? 1 : 0);
        emptyTd.className = 'obs-empty';
        emptyTd.textContent = cfg.emptyMessage || 'No readings logged yet. Take a measurement and tap "Log Reading".';
        emptyTr.appendChild(emptyTd);
        tbody.appendChild(emptyTr);
      } else {
        rows.forEach(function (row, idx) {
          var tr = document.createElement('tr');
          var idxTd = document.createElement('td');
          idxTd.className = 'obs-cell-mono';
          idxTd.textContent = String(idx + 1);
          tr.appendChild(idxTd);

          columns.forEach(function (col) {
            var td = document.createElement('td');
            if (col.type === 'number' || col.mono !== false) td.className = 'obs-cell-mono';

            if (col.editable) {
              var input = document.createElement('input');
              input.className = 'obs-cell-input';
              input.type = col.type === 'number' ? 'number' : 'text';
              input.step = col.step || 'any';
              input.value = row[col.key] === null || row[col.key] === undefined ? '' : String(row[col.key]);
              input.setAttribute('aria-label', col.label + ' row ' + (idx + 1));
              input.addEventListener('change', function () {
                var parsed = col.type === 'number' ? parseFloat(input.value) : input.value;
                if (col.type === 'number' && isNaN(parsed)) parsed = '';
                updateRow(idx, (function () { var p = {}; p[col.key] = parsed; return p; })());
              });
              td.appendChild(input);
            } else {
              td.textContent = formatDisplay(col, row[col.key], row);
            }
            tr.appendChild(td);
          });

          if (allowDelete) {
            var delTd = document.createElement('td');
            delTd.style.textAlign = 'center';
            var delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'obs-del-btn';
            delBtn.textContent = '×';
            delBtn.title = 'Delete reading ' + (idx + 1);
            delBtn.setAttribute('aria-label', 'Delete reading ' + (idx + 1));
            delBtn.addEventListener('click', function () {
              if (global.LabShell) global.LabShell.playSound('click');
              removeRow(idx);
            });
            delTd.appendChild(delBtn);
            tr.appendChild(delTd);
          }

          tbody.appendChild(tr);
        });
      }

      tableEl.appendChild(tbody);
      exportBtn.disabled = rows.length === 0;
      if (clearBtn) clearBtn.disabled = rows.length === 0;
      renderSummary();
    }

    function addRow(rowObj) {
      rows.push(Object.assign({}, rowObj));
      render();
      emitChange();
    }

    function updateRow(index, patch) {
      if (index < 0 || index >= rows.length) return;
      rows[index] = Object.assign({}, rows[index], patch);
      render();
      emitChange();
    }

    function removeRow(index) {
      if (index < 0 || index >= rows.length) return;
      rows.splice(index, 1);
      render();
      emitChange();
    }

    function clear() {
      rows = [];
      render();
      emitChange();
    }

    function getRows() {
      return rows.map(function (r) { return Object.assign({}, r); });
    }

    function setRows(newRows) {
      rows = Array.isArray(newRows) ? newRows.map(function (r) { return Object.assign({}, r); }) : [];
      render();
      emitChange();
    }

    function getSummary() {
      return typeof cfg.summaryFn === 'function' ? (cfg.summaryFn(getRows()) || []) : [];
    }

    function exportCSV(filename) {
      var headers = ['S.No.'].concat(columns.map(function (c) {
        return c.label + (c.unit ? ' (' + c.unit + ')' : '');
      }));
      var lines = [headers.map(csvCell).join(',')];
      rows.forEach(function (row, idx) {
        var vals = [idx + 1].concat(columns.map(function (col) {
          return row[col.key] === null || row[col.key] === undefined ? '' : row[col.key];
        }));
        lines.push(vals.map(csvCell).join(','));
      });
      var csv = lines.join('\r\n');
      try {
        var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = filename || cfg.exportFilename || 'observations.csv';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, 120);
        if (global.LabShell) global.LabShell.toast('CSV exported', 'success');
      } catch (_) {
        if (global.LabShell) global.LabShell.toast('Export failed', 'error');
      }
      return csv;
    }

    function toHTMLTable() {
      var html = '<table><thead><tr><th>S.No.</th>';
      columns.forEach(function (c) {
        html += '<th>' + escapeHtml(c.label) + (c.unit ? ' (' + escapeHtml(c.unit) + ')' : '') + '</th>';
      });
      html += '</tr></thead><tbody>';
      if (!rows.length) {
        html += '<tr><td colspan="' + (columns.length + 1) + '">No readings recorded</td></tr>';
      } else {
        rows.forEach(function (row, idx) {
          html += '<tr><td>' + (idx + 1) + '</td>';
          columns.forEach(function (col) {
            html += '<td>' + escapeHtml(formatDisplay(col, row[col.key], row)) + '</td>';
          });
          html += '</tr>';
        });
      }
      html += '</tbody></table>';
      return html;
    }

    render();

    return {
      addRow: addRow,
      updateRow: updateRow,
      removeRow: removeRow,
      clear: clear,
      getRows: getRows,
      setRows: setRows,
      getSummary: getSummary,
      exportCSV: exportCSV,
      toHTMLTable: toHTMLTable
    };
  }

  global.ObsTable = { create: create };
})(window);
