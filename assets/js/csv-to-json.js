(function() {
  'use strict';

  var MOBILE_QUERY = '(max-width: 767px)';

  var SAMPLE_CSV = 'name,email,role,active\n' +
    'Ada Lovelace,ada@example.com,Engineer,true\n' +
    'Alan Turing,alan@example.com,Researcher,true\n' +
    'Grace Hopper,"grace@example.com","Rear Admiral, USN",true\n' +
    'Katherine Johnson,katherine@example.com,Mathematician,false';

  var elements = {
    csvInput: document.getElementById('csv-input'),
    jsonOutput: document.getElementById('json-output'),
    lineNumbers: document.getElementById('line-numbers'),
    outputLineNumbers: document.getElementById('output-line-numbers'),
    charCount: document.getElementById('char-count'),
    resultStatus: document.getElementById('result-status'),
    errorBanner: document.getElementById('input-error-banner'),
    convertBtn: document.getElementById('convert-btn'),
    copyBtn: document.getElementById('copy-btn'),
    downloadBtn: document.getElementById('download-btn'),
    sampleBtn: document.getElementById('sample-btn'),
    clearBtn: document.getElementById('clear-btn'),
    openBtn: document.getElementById('open-btn') || document.getElementById('upload-btn'),
    fileInput: document.getElementById('file-input'),
    delimiterSelect: document.getElementById('delimiter-select'),
    headersToggle: document.getElementById('headers-toggle'),
    editorPanels: document.getElementById('editor-panels'),
    inputPanel: document.getElementById('input-panel'),
    outputPanel: document.getElementById('output-panel'),
    panelResizer: document.getElementById('panel-resizer'),
    tabInput: document.getElementById('tab-input'),
    tabOutput: document.getElementById('tab-output')
  };

  if (!elements.csvInput || !elements.resultStatus) {
    return;
  }

  var currentJsonText = '';
  var convertTimer = null;
  var lastError = null;

  function trackEvent(action, label, value) {
    if (typeof gtag === 'function') {
      gtag('event', action, {
        event_category: 'CSV to JSON',
        event_label: label,
        value: value
      });
    }
  }

  function isMobile() {
    return window.matchMedia && window.matchMedia(MOBILE_QUERY).matches;
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function stripBom(text) {
    if (text && text.charCodeAt(0) === 0xfeff) {
      return text.slice(1);
    }
    return text;
  }

  function setStatus(kind, text, title) {
    elements.resultStatus.className = 'tw-status tw-status--' + kind;
    elements.resultStatus.textContent = text;
    elements.resultStatus.title = title || text;
  }

  function clearError() {
    lastError = null;
    if (elements.errorBanner) {
      elements.errorBanner.hidden = true;
      elements.errorBanner.innerHTML = '';
    }
  }

  function showError(message, position, detail) {
    var msg = detail || message;
    lastError = { message: msg, position: position || null };

    if (position) {
      updateLineNumbers(position.line);
      var loc = 'Line ' + position.line + ', Col ' + position.column;
      setStatus('error', 'Invalid CSV · ' + loc + ': ' + msg, msg);
      if (elements.errorBanner) {
        elements.errorBanner.innerHTML =
          '<span class="loc">' + escapeHtml(loc) + '</span>' +
          '<span class="msg">' + escapeHtml(msg) + '</span>';
        elements.errorBanner.hidden = false;
      }
    } else {
      updateLineNumbers(null);
      setStatus('error', 'Invalid CSV · ' + msg, msg);
      if (elements.errorBanner) {
        elements.errorBanner.innerHTML = '<span class="msg">' + escapeHtml(msg) + '</span>';
        elements.errorBanner.hidden = false;
      }
    }

    if (isMobile()) {
      setTab('input');
    }
  }

  // Wrapped lines are taller than one row, so read the position from the gutter
  function lineTop(index) {
    var first = elements.lineNumbers.children[0];
    var row = elements.lineNumbers.children[index];
    return first && row ? row.offsetTop - first.offsetTop : 0;
  }

  function jumpToError() {
    if (!lastError || !lastError.position) {
      return;
    }

    var line = lastError.position.line;
    var col = Math.max(0, (lastError.position.column || 1) - 1);
    var text = elements.csvInput.value;
    var parts = text.split('\n');
    var offset = 0;

    for (var i = 0; i < line - 1 && i < parts.length; i++) {
      offset += parts[i].length + 1;
    }

    if (isMobile()) {
      setTab('input');
    }

    elements.csvInput.focus();
    var pos = offset + col;
    elements.csvInput.setSelectionRange(pos, pos);
    elements.csvInput.scrollTop = Math.max(0, lineTop(line - 1) - 60);
  }

  function setTab(which) {
    if (!elements.tabInput || !elements.tabOutput) {
      return;
    }

    var input = which === 'input';
    elements.tabInput.classList.toggle('is-active', input);
    elements.tabOutput.classList.toggle('is-active', !input);
    elements.tabInput.setAttribute('aria-selected', input ? 'true' : 'false');
    elements.tabOutput.setAttribute('aria-selected', input ? 'false' : 'true');
    elements.inputPanel.classList.toggle('is-active', input);
    elements.outputPanel.classList.toggle('is-active', !input);
  }

  function updateLineNumbers(errorLine) {
    var text = elements.csvInput.value;
    var lines = text.split('\n');
    var lineCount = Math.max(lines.length, 1);
    var html = '';

    for (var i = 1; i <= lineCount; i++) {
      var errorClass = (i === errorLine) ? ' error-line' : '';
      html += '<span class="line-number' + errorClass + '">' + i + '</span>';
    }

    elements.lineNumbers.innerHTML = html;
  }

  function updateOutputLineNumbers(lineCount) {
    if (!lineCount || lineCount < 1) {
      elements.outputLineNumbers.innerHTML = '';
      return;
    }

    var html = '';
    for (var j = 1; j <= lineCount; j++) {
      html += '<span class="line-number">' + j + '</span>';
    }
    elements.outputLineNumbers.innerHTML = html;
  }

  function syncScroll() {
    elements.lineNumbers.scrollTop = elements.csvInput.scrollTop;
  }

  function syncOutputScroll() {
    elements.outputLineNumbers.scrollTop = elements.jsonOutput.scrollTop;
  }

  function detectDelimiter(text) {
    var lines = text.split(/\r\n|\n|\r/);
    var sample = '';
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].trim()) {
        sample = lines[i];
        break;
      }
    }
    if (!sample) {
      return ',';
    }

    var candidates = [',', '\t', ';', '|'];
    var best = ',';
    var bestCount = -1;

    for (var c = 0; c < candidates.length; c++) {
      var delim = candidates[c];
      var count = 0;
      var inQuotes = false;
      for (var j = 0; j < sample.length; j++) {
        var ch = sample[j];
        if (ch === '"') {
          if (inQuotes && sample[j + 1] === '"') {
            j++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (ch === delim && !inQuotes) {
          count++;
        }
      }
      if (count > bestCount) {
        bestCount = count;
        best = delim;
      }
    }

    return bestCount > 0 ? best : ',';
  }

  function parseCsv(text, delimiter) {
    text = stripBom(text || '');
    if (!text.trim()) {
      return { ok: false, error: 'Please enter some CSV to convert', position: null, rows: null };
    }

    var rows = [];
    var field = '';
    var row = [];
    var inQuotes = false;
    var line = 1;
    var column = 1;
    var fieldStartLine = 1;
    var fieldStartColumn = 1;
    var idx = 0;

    function pushField() {
      row.push(field);
      field = '';
    }

    function pushRow() {
      var allEmpty = true;
      for (var r = 0; r < row.length; r++) {
        if (row[r] !== '') {
          allEmpty = false;
          break;
        }
      }
      if (!(allEmpty && row.length <= 1 && rows.length > 0)) {
        rows.push(row);
      }
      row = [];
    }

    while (idx < text.length) {
      var ch = text[idx];

      if (inQuotes) {
        if (ch === '"') {
          if (text[idx + 1] === '"') {
            field += '"';
            idx += 2;
            column += 2;
            continue;
          }
          inQuotes = false;
          idx++;
          column++;
          continue;
        }

        if (ch === '\r') {
          field += '\n';
          if (text[idx + 1] === '\n') {
            idx += 2;
          } else {
            idx++;
          }
          line++;
          column = 1;
          continue;
        }

        if (ch === '\n') {
          field += '\n';
          idx++;
          line++;
          column = 1;
          continue;
        }

        field += ch;
        idx++;
        column++;
        continue;
      }

      if (ch === '"') {
        if (field.length === 0) {
          inQuotes = true;
          fieldStartLine = line;
          fieldStartColumn = column;
          idx++;
          column++;
          continue;
        }
        field += ch;
        idx++;
        column++;
        continue;
      }

      if (ch === delimiter) {
        pushField();
        idx++;
        column++;
        fieldStartLine = line;
        fieldStartColumn = column;
        continue;
      }

      if (ch === '\r' || ch === '\n') {
        pushField();
        pushRow();
        if (ch === '\r' && text[idx + 1] === '\n') {
          idx += 2;
        } else {
          idx++;
        }
        line++;
        column = 1;
        fieldStartLine = line;
        fieldStartColumn = column;
        continue;
      }

      field += ch;
      idx++;
      column++;
    }

    if (inQuotes) {
      return {
        ok: false,
        error: 'Unclosed quoted field',
        position: { line: fieldStartLine, column: fieldStartColumn },
        rows: null
      };
    }

    if (field.length > 0 || row.length > 0) {
      pushField();
      pushRow();
    }

    while (rows.length > 0) {
      var last = rows[rows.length - 1];
      var empty = true;
      for (var e = 0; e < last.length; e++) {
        if (last[e] !== '') {
          empty = false;
          break;
        }
      }
      if (empty) {
        rows.pop();
      } else {
        break;
      }
    }

    if (rows.length === 0) {
      return { ok: false, error: 'Please enter some CSV to convert', position: null, rows: null };
    }

    return { ok: true, error: null, position: null, rows: rows };
  }

  function uniqueHeaders(headers) {
    var seen = {};
    var result = [];
    for (var i = 0; i < headers.length; i++) {
      var base = headers[i] === '' ? 'column_' + (i + 1) : headers[i];
      var name = base;
      var n = 2;
      while (Object.prototype.hasOwnProperty.call(seen, name)) {
        name = base + '_' + n;
        n++;
      }
      seen[name] = true;
      result.push(name);
    }
    return result;
  }

  function rowsToJson(rows, useHeaders) {
    if (!useHeaders) {
      return rows.slice();
    }

    // Rows longer than the header keep their extra cells as column_N
    var width = 0;
    rows.forEach(function(r) { width = Math.max(width, r.length); });
    var names = rows[0].slice();
    while (names.length < width) names.push('');

    var headers = uniqueHeaders(names);
    var data = [];

    for (var i = 1; i < rows.length; i++) {
      var obj = {};
      var source = rows[i];
      for (var h = 0; h < headers.length; h++) {
        obj[headers[h]] = h < source.length ? source[h] : '';
      }
      data.push(obj);
    }

    return data;
  }

  function highlightJson(data, indent) {
    indent = indent || 0;
    var spaces = '  '.repeat(indent);
    var html = '';

    if (data === null) {
      return '<span class="jn">null</span>';
    }

    if (typeof data === 'boolean') {
      return '<span class="jb">' + data + '</span>';
    }

    if (typeof data === 'number') {
      return '<span class="jnum">' + data + '</span>';
    }

    if (typeof data === 'string') {
      return '<span class="js">"' + escapeHtml(data) + '"</span>';
    }

    if (Array.isArray(data)) {
      if (data.length === 0) {
        return '<span class="jp">[]</span>';
      }

      html += '<span class="jp">[</span>';
      for (var i = 0; i < data.length; i++) {
        html += '\n' + spaces + '  ' + highlightJson(data[i], indent + 1);
        if (i < data.length - 1) {
          html += '<span class="jp">,</span>';
        }
      }
      html += '\n' + spaces + '<span class="jp">]</span>';
      return html;
    }

    if (typeof data === 'object') {
      var keys = Object.keys(data);
      if (keys.length === 0) {
        return '<span class="jp">{}</span>';
      }

      html += '<span class="jp">{</span>';
      for (var j = 0; j < keys.length; j++) {
        var key = keys[j];
        html += '\n' + spaces + '  ';
        html += '<span class="jk">"' + escapeHtml(key) + '"</span>';
        html += '<span class="jp">: </span>';
        html += highlightJson(data[key], indent + 1);
        if (j < keys.length - 1) {
          html += '<span class="jp">,</span>';
        }
      }
      html += '\n' + spaces + '<span class="jp">}</span>';
      return html;
    }

    return '';
  }

  function clearOutput() {
    currentJsonText = '';
    elements.jsonOutput.innerHTML = '<span class="output-placeholder">JSON output will appear here</span>';
    elements.charCount.textContent = '';
    updateOutputLineNumbers(0);
  }

  function setOutput(parsed, jsonText) {
    currentJsonText = jsonText;
    var html = highlightJson(parsed, 0).replace(/^[\n\r]+/, '');
    elements.jsonOutput.innerHTML = html;
    var lineCount = jsonText.split('\n').length;
    elements.charCount.textContent = lineCount + (lineCount === 1 ? ' line' : ' lines') + ' · ' + jsonText.length + ' characters';
    updateOutputLineNumbers(lineCount);
  }

  function getDelimiter() {
    var selected = elements.delimiterSelect.value;
    if (selected === 'auto') {
      return detectDelimiter(elements.csvInput.value);
    }
    if (selected === 'tab') {
      return '\t';
    }
    return selected;
  }

  function convert(source) {
    source = source || 'button';

    var csvText = elements.csvInput.value;
    if (!csvText.trim()) {
      clearOutput();
      clearError();
      updateLineNumbers(null);
      setStatus('idle', 'Paste CSV or upload a file');
      return;
    }

    var delimiter = getDelimiter();
    var parsedCsv = parseCsv(csvText, delimiter);

    if (!parsedCsv.ok) {
      clearOutput();
      showError('Invalid CSV', parsedCsv.position, parsedCsv.error);
      if (source !== 'auto') {
        trackEvent('convert', 'invalid');
      }
      return;
    }

    var useHeaders = elements.headersToggle.checked;
    if (useHeaders && parsedCsv.rows.length < 2) {
      clearOutput();
      showError('Invalid CSV', null, 'Header mode needs a header row and at least one data row');
      if (source !== 'auto') {
        trackEvent('convert', 'invalid');
      }
      return;
    }

    var data = rowsToJson(parsedCsv.rows, useHeaders);
    var jsonText = JSON.stringify(data, null, 2);
    setOutput(data, jsonText);
    clearError();
    updateLineNumbers(null);

    var rowCount = useHeaders ? data.length : parsedCsv.rows.length;
    var rowLabel = rowCount === 1 ? '1 row' : rowCount + ' rows';
    setStatus('ok', 'Converted to JSON · ' + rowLabel + ' · ' + jsonText.length + ' characters');

    if (isMobile()) {
      setTab('output');
    }

    if (source !== 'auto') {
      trackEvent('convert', 'success', rowCount);
    }
  }

  function scheduleConvert() {
    if (convertTimer) {
      clearTimeout(convertTimer);
    }
    convertTimer = setTimeout(function() {
      convert('auto');
    }, 300);
  }

  function handleCopy() {
    if (!currentJsonText) {
      return;
    }

    trackEvent('copy', 'json_content');

    navigator.clipboard.writeText(currentJsonText).then(function() {
      elements.copyBtn.classList.add('copied');
      elements.copyBtn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i><span>Copied!</span>';
      setTimeout(function() {
        elements.copyBtn.classList.remove('copied');
        elements.copyBtn.innerHTML = '<i class="fas fa-copy" aria-hidden="true"></i><span>Copy</span>';
      }, 2000);
    }).catch(function() {
      setStatus('error', 'Copy failed. Use Download instead.');
    });
  }

  function handleDownload() {
    if (!currentJsonText) {
      return;
    }

    trackEvent('download', 'json_file');

    var blob = new Blob([currentJsonText], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'converted.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function handleSample() {
    trackEvent('sample', 'load_sample');
    elements.csvInput.value = SAMPLE_CSV;
    elements.delimiterSelect.value = 'auto';
    elements.headersToggle.checked = true;
    updateLineNumbers(null);
    convert('sample');
    elements.csvInput.focus();
    setTab('input');
  }

  function handleClear() {
    trackEvent('clear', 'csv_content');
    elements.csvInput.value = '';
    updateLineNumbers(null);
    clearOutput();
    clearError();
    setStatus('idle', 'Paste CSV or upload a file');
    elements.csvInput.focus();
    setTab('input');
  }

  function readFile(file) {
    if (!file) {
      return;
    }

    setStatus('busy', 'Reading ' + file.name + '...');

    var reader = new FileReader();
    reader.onload = function(e) {
      elements.csvInput.value = stripBom(String(e.target.result || ''));
      updateLineNumbers(null);
      convert('upload');
      trackEvent('upload', file.name || 'csv_file');
      setTab('input');
    };
    reader.onerror = function() {
      setStatus('error', 'Could not read that file.');
    };
    reader.readAsText(file);
  }

  function initResizer() {
    if (!elements.panelResizer) {
      return;
    }

    var isResizing = false;
    var startX = 0;
    var startIn = 0;
    var total = 0;

    function onMouseDown(clientX, preventDefault) {
      isResizing = true;
      startX = clientX;
      startIn = elements.inputPanel.getBoundingClientRect().width;
      total = startIn + elements.outputPanel.getBoundingClientRect().width;
      document.body.classList.add('resizing');
      elements.panelResizer.classList.add('dragging');
      if (preventDefault) {
        preventDefault();
      }
    }

    function onMouseMove(clientX) {
      if (!isResizing) {
        return;
      }

      var w = Math.max(200, Math.min(total - 200, startIn + clientX - startX));
      var pct = (w / total) * 100;
      elements.inputPanel.style.flex = '0 0 ' + pct + '%';
      elements.outputPanel.style.flex = '1 1 0';
    }

    function onMouseUp() {
      if (!isResizing) {
        return;
      }
      isResizing = false;
      document.body.classList.remove('resizing');
      elements.panelResizer.classList.remove('dragging');
    }

    elements.panelResizer.addEventListener('mousedown', function(e) {
      onMouseDown(e.clientX, function() { e.preventDefault(); });
    });

    document.addEventListener('mousemove', function(e) {
      onMouseMove(e.clientX);
    });

    document.addEventListener('mouseup', onMouseUp);

    elements.panelResizer.addEventListener('touchstart', function(e) {
      if (e.touches.length === 1) {
        onMouseDown(e.touches[0].clientX, function() { e.preventDefault(); });
      }
    }, { passive: false });

    document.addEventListener('touchmove', function(e) {
      if (isResizing && e.touches.length === 1) {
        onMouseMove(e.touches[0].clientX);
      }
    }, { passive: true });

    document.addEventListener('touchend', onMouseUp);
  }

  function initDragDrop() {
    var panel = elements.inputPanel;

    ['dragenter', 'dragover'].forEach(function(eventName) {
      panel.addEventListener(eventName, function(e) {
        e.preventDefault();
        e.stopPropagation();
        panel.classList.add('drag-over');
      });
    });

    ['dragleave', 'drop'].forEach(function(eventName) {
      panel.addEventListener(eventName, function(e) {
        e.preventDefault();
        e.stopPropagation();
        if (eventName === 'dragleave' && panel.contains(e.relatedTarget)) {
          return;
        }
        panel.classList.remove('drag-over');
      });
    });

    panel.addEventListener('drop', function(e) {
      var files = e.dataTransfer && e.dataTransfer.files;
      if (files && files.length) {
        readFile(files[0]);
      }
    });
  }

  function init() {
    elements.convertBtn.addEventListener('click', function() {
      convert('button');
    });
    elements.copyBtn.addEventListener('click', handleCopy);
    elements.downloadBtn.addEventListener('click', handleDownload);
    elements.sampleBtn.addEventListener('click', handleSample);
    elements.clearBtn.addEventListener('click', handleClear);

    if (elements.openBtn && elements.fileInput) {
      elements.openBtn.addEventListener('click', function() {
        elements.fileInput.click();
      });
      elements.fileInput.addEventListener('change', function() {
        if (elements.fileInput.files && elements.fileInput.files[0]) {
          readFile(elements.fileInput.files[0]);
          elements.fileInput.value = '';
        }
      });
    }

    elements.delimiterSelect.addEventListener('change', function() {
      convert('options');
    });
    elements.headersToggle.addEventListener('change', function() {
      convert('options');
    });

    elements.csvInput.addEventListener('keydown', function(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        convert('keyboard');
      }
    });

    elements.csvInput.addEventListener('input', function() {
      updateLineNumbers(null);
      scheduleConvert();
    });

    elements.csvInput.addEventListener('scroll', syncScroll);
    elements.jsonOutput.addEventListener('scroll', syncOutputScroll);

    elements.resultStatus.addEventListener('click', function() {
      if (elements.resultStatus.classList.contains('tw-status--error')) {
        jumpToError();
      }
    });

    if (elements.errorBanner) {
      elements.errorBanner.addEventListener('click', jumpToError);
    }

    if (elements.tabInput && elements.tabOutput) {
      elements.tabInput.addEventListener('click', function() {
        setTab('input');
      });
      elements.tabOutput.addEventListener('click', function() {
        setTab('output');
      });
    }

    updateLineNumbers(null);
    initResizer();
    initDragDrop();
    trackEvent('tool_load', 'csv_to_json_tool');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();