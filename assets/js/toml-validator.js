(function() {
  'use strict';

  var MOBILE_QUERY = '(max-width: 767px)';

  var SAMPLE = '[package]\n' +
    'name = "my-app"\n' +
    'version = "1.0.0"\n' +
    'authors = ["Alice <alice@example.com>"]\n\n' +
    '[dependencies]\n' +
    'serde = { version = "1.0", features = ["derive"] }\n' +
    'tokio = "1.0"\n\n' +
    '[server]\n' +
    'host = "0.0.0.0"\n' +
    'port = 8080\n' +
    'debug = true';

  var elements = {};
  var currentErrorLine = null;
  var currentOutputMode = 'toml';
  var lastError = null;

  function trackEvent(action, label, value) {
    if (typeof gtag === 'function') {
      gtag('event', action, {
        event_category: 'TOML Validator',
        event_label: label,
        value: value
      });
    }
  }

  function isMobile() {
    return window.matchMedia && window.matchMedia(MOBILE_QUERY).matches;
  }

  function ensureLib() {
    if (!window.tomlLib || !window.tomlLib.parse) {
      setStatus('error', 'TOML parser is still loading. Try again in a moment.');
      return false;
    }
    return true;
  }

  function cacheElements() {
    elements = {
      tomlInput: document.getElementById('toml-input'),
      tomlOutput: document.getElementById('toml-output'),
      lineNumbers: document.getElementById('line-numbers'),
      outputLineNumbers: document.getElementById('output-line-numbers'),
      outputLabel: document.getElementById('output-label'),
      outputFormatBadge: document.getElementById('output-format-badge'),
      charCount: document.getElementById('char-count'),
      validateBtn: document.getElementById('validate-btn'),
      formatBtn: document.getElementById('format-btn'),
      toJsonBtn: document.getElementById('to-json-btn'),
      copyBtn: document.getElementById('copy-btn'),
      clearBtn: document.getElementById('clear-btn'),
      sampleBtn: document.getElementById('sample-btn'),
      resultStatus: document.getElementById('result-status'),
      inputErrorBanner: document.getElementById('input-error-banner'),
      tabInput: document.getElementById('tab-input'),
      tabOutput: document.getElementById('tab-output'),
      editorPanels: document.getElementById('editor-panels'),
      inputPanel: document.getElementById('input-panel'),
      outputPanel: document.getElementById('output-panel'),
      panelResizer: document.getElementById('panel-resizer')
    };
  }

  function setStatus(kind, text, title) {
    elements.resultStatus.className = 'tw-status tw-status--' + kind;
    elements.resultStatus.textContent = text;
    elements.resultStatus.title = title || text;
  }

  function setTab(which) {
    var input = which === 'input';
    elements.tabInput.classList.toggle('is-active', input);
    elements.tabOutput.classList.toggle('is-active', !input);
    elements.tabInput.setAttribute('aria-selected', input ? 'true' : 'false');
    elements.tabOutput.setAttribute('aria-selected', input ? 'false' : 'true');
    elements.inputPanel.classList.toggle('is-active', input);
    elements.outputPanel.classList.toggle('is-active', !input);
  }

  // ── Line numbers ─────────────────────────────────────────────
  function updateLineNumbers(errorLine) {
    var text = elements.tomlInput.value;
    var lines = text.split('\n');
    var lineCount = Math.max(lines.length, 1);

    var html = '';
    for (var i = 1; i <= lineCount; i++) {
      var errorClass = (i === errorLine) ? ' error-line' : '';
      html += '<span class="line-number' + errorClass + '">' + i + '</span>';
    }

    elements.lineNumbers.innerHTML = html;
    currentErrorLine = errorLine || null;
  }

  function syncScroll() {
    elements.lineNumbers.scrollTop = elements.tomlInput.scrollTop;
  }

  function syncOutputScroll() {
    elements.outputLineNumbers.scrollTop = elements.tomlOutput.scrollTop;
  }

  function updateOutputLineNumbers(lineCount) {
    if (!lineCount || lineCount < 1) {
      elements.outputLineNumbers.innerHTML = '';
      return;
    }

    var html = '';
    for (var i = 1; i <= lineCount; i++) {
      html += '<span class="line-number">' + i + '</span>';
    }
    elements.outputLineNumbers.innerHTML = html;
  }

  function clearError() {
    lastError = null;
    elements.inputErrorBanner.hidden = true;
    currentErrorLine = null;
    updateLineNumbers(null);
    if (elements.resultStatus.classList.contains('tw-status--error')) {
      setStatus('idle', 'Edited. Run Validate or Format');
    }
  }

  // ── Helpers ──────────────────────────────────────────────────
  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function formatLoc(position) {
    if (!position || !position.line) return 'Error';
    return 'Line ' + position.line + ', Col ' + position.column;
  }

  function jumpToErrorLine() {
    if (!lastError || !lastError.line) return;
    if (isMobile()) setTab('input');
    var lines = elements.tomlInput.value.split('\n');
    var lineIdx = lastError.line - 1;
    if (lineIdx < 0 || lineIdx >= lines.length) return;
    var offset = 0;
    for (var i = 0; i < lineIdx; i++) {
      offset += lines[i].length + 1;
    }
    var col = Math.max(0, (lastError.column || 1) - 1);
    elements.tomlInput.focus();
    elements.tomlInput.setSelectionRange(offset + col, offset + col);
    var lineHeight = parseFloat(getComputedStyle(elements.tomlInput).lineHeight) || 20;
    elements.tomlInput.scrollTop = Math.max(0, (function(g, i) { var f = g.children[0], r = g.children[i]; return f && r ? r.offsetTop - f.offsetTop : 0; })(elements.lineNumbers, lineIdx) - elements.tomlInput.clientHeight / 3);
    syncScroll();
  }

  function showValidationError(message, position) {
    lastError = position ? { line: position.line, column: position.column } : null;
    var loc = formatLoc(position);
    var statusText = position
      ? 'Invalid TOML · ' + loc + ': ' + message
      : 'Invalid TOML · ' + message;
    setStatus('error', statusText, message);
    elements.inputErrorBanner.innerHTML =
      '<span class="loc">' + escapeHtml(loc) + '</span>' +
      '<span class="msg">' + escapeHtml(message) + '</span>';
    elements.inputErrorBanner.hidden = false;
    updateLineNumbers(position ? position.line : null);
    if (isMobile()) setTab('input');
  }

  // ── TOML syntax highlighting ─────────────────────────────────
  function highlightToml(tomlStr) {
    var lines = tomlStr.split('\n');
    var highlighted = [];

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];

      if (!line.trim()) {
        highlighted.push('');
        continue;
      }

      if (/^\s*#/.test(line)) {
        highlighted.push('<span class="toml-comment">' + escapeHtml(line) + '</span>');
        continue;
      }

      var arrTableMatch = line.match(/^(\s*)(\[\[)(.+?)(\]\])\s*(#.*)?$/);
      if (arrTableMatch) {
        var result = escapeHtml(arrTableMatch[1]);
        result += '<span class="toml-table-header">' + escapeHtml(arrTableMatch[2] + arrTableMatch[3] + arrTableMatch[4]) + '</span>';
        if (arrTableMatch[5]) {
          result += ' <span class="toml-comment">' + escapeHtml(arrTableMatch[5]) + '</span>';
        }
        highlighted.push(result);
        continue;
      }

      var tableMatch = line.match(/^(\s*)(\[)([^\[\]]+?)(\])\s*(#.*)?$/);
      if (tableMatch) {
        var tResult = escapeHtml(tableMatch[1]);
        tResult += '<span class="toml-table-header">' + escapeHtml(tableMatch[2] + tableMatch[3] + tableMatch[4]) + '</span>';
        if (tableMatch[5]) {
          tResult += ' <span class="toml-comment">' + escapeHtml(tableMatch[5]) + '</span>';
        }
        highlighted.push(tResult);
        continue;
      }

      var eqIdx = findUnquotedEquals(line);
      if (eqIdx >= 0) {
        var keyPart = line.substring(0, eqIdx);
        var valPart = line.substring(eqIdx + 1);
        var commentSplit = splitInlineComment(valPart);
        var valuePortion = commentSplit.value;
        var commentPortion = commentSplit.comment;

        var kvResult = '<span class="toml-key">' + escapeHtml(keyPart) + '</span>';
        kvResult += '<span class="toml-punctuation">=</span>';
        kvResult += highlightValue(valuePortion);
        if (commentPortion) {
          kvResult += '<span class="toml-comment">' + escapeHtml(commentPortion) + '</span>';
        }
        highlighted.push(kvResult);
        continue;
      }

      highlighted.push(escapeHtml(line));
    }

    return highlighted.join('\n');
  }

  function findUnquotedEquals(line) {
    var inQuote = false;
    var quoteChar = '';
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (inQuote) {
        if (ch === '\\') { i++; continue; }
        if (ch === quoteChar) inQuote = false;
      } else {
        if (ch === '"' || ch === "'") { inQuote = true; quoteChar = ch; }
        else if (ch === '=') return i;
        else if (ch === '#') return -1;
      }
    }
    return -1;
  }

  function splitInlineComment(str) {
    var inQuote = false;
    var quoteChar = '';
    var inBracket = 0;
    var inBrace = 0;
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      if (inQuote) {
        if (ch === '\\') { i++; continue; }
        if (ch === quoteChar) inQuote = false;
      } else {
        if (ch === '"' || ch === "'") { inQuote = true; quoteChar = ch; }
        else if (ch === '[') inBracket++;
        else if (ch === ']') inBracket--;
        else if (ch === '{') inBrace++;
        else if (ch === '}') inBrace--;
        else if (ch === '#' && inBracket === 0 && inBrace === 0 && (i === 0 || str[i - 1] === ' ' || str[i - 1] === '\t')) {
          return { value: str.substring(0, i), comment: str.substring(i) };
        }
      }
    }
    return { value: str, comment: '' };
  }

  function highlightValue(val) {
    var trimmed = val.trim();

    if (!trimmed) return escapeHtml(val);

    if (trimmed === 'true' || trimmed === 'false') {
      return leadingSpace(val) + '<span class="toml-boolean">' + escapeHtml(trimmed) + '</span>';
    }

    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed) || /^\d{2}:\d{2}:\d{2}/.test(trimmed)) {
      return leadingSpace(val) + '<span class="toml-date">' + escapeHtml(trimmed) + '</span>';
    }

    if (/^[+-]?(\d[\d_]*\.?[\d_]*([eE][+-]?\d[\d_]*)?|0x[\da-fA-F_]+|0o[0-7_]+|0b[01_]+|inf|nan)$/.test(trimmed)) {
      return leadingSpace(val) + '<span class="toml-number">' + escapeHtml(trimmed) + '</span>';
    }
    if (/^[+-](inf|nan)$/.test(trimmed)) {
      return leadingSpace(val) + '<span class="toml-number">' + escapeHtml(trimmed) + '</span>';
    }

    if ((trimmed[0] === '"' || trimmed[0] === "'")) {
      return leadingSpace(val) + '<span class="toml-string">' + escapeHtml(trimmed) + '</span>';
    }

    if (trimmed[0] === '[' || trimmed[0] === '{') {
      return highlightArrayOrInline(val);
    }

    return '<span class="toml-string">' + escapeHtml(val) + '</span>';
  }

  function leadingSpace(val) {
    var match = val.match(/^(\s+)/);
    return match ? match[1] : '';
  }

  function highlightArrayOrInline(val) {
    var result = '';
    var inQuote = false;
    var quoteChar = '';

    for (var i = 0; i < val.length; i++) {
      var ch = val[i];
      if (inQuote) {
        result += escapeHtml(ch);
        if (ch === '\\') { i++; if (i < val.length) result += escapeHtml(val[i]); continue; }
        if (ch === quoteChar) inQuote = false;
      } else {
        if (ch === '"' || ch === "'") {
          inQuote = true;
          quoteChar = ch;
          result += '<span class="toml-string">' + escapeHtml(ch);
          var j = i + 1;
          while (j < val.length) {
            if (val[j] === '\\') { result += escapeHtml(val[j] + (val[j + 1] || '')); j += 2; continue; }
            if (val[j] === quoteChar) { result += escapeHtml(val[j]) + '</span>'; i = j; inQuote = false; break; }
            result += escapeHtml(val[j]);
            j++;
          }
          if (inQuote) { result += '</span>'; i = j - 1; inQuote = false; }
        } else if (ch === '[' || ch === ']' || ch === '{' || ch === '}' || ch === ',') {
          result += '<span class="toml-punctuation">' + escapeHtml(ch) + '</span>';
        } else if (ch === '#') {
          result += '<span class="toml-comment">' + escapeHtml(val.substring(i)) + '</span>';
          break;
        } else if (/\d/.test(ch)) {
          var numStr = ch;
          var k = i + 1;
          while (k < val.length && /[\d._eExXoObB+-]/.test(val[k])) { numStr += val[k]; k++; }
          if (/^[+-]?(\d[\d_]*\.?[\d_]*([eE][+-]?\d[\d_]*)?|0x[\da-fA-F_]+|0o[0-7_]+|0b[01_]+|inf|nan)$/.test(numStr)) {
            result += '<span class="toml-number">' + escapeHtml(numStr) + '</span>';
          } else {
            result += escapeHtml(numStr);
          }
          i = k - 1;
        } else if (/[a-zA-Z]/.test(ch)) {
          var word = ch;
          var w = i + 1;
          while (w < val.length && /[a-zA-Z]/.test(val[w])) { word += val[w]; w++; }
          if (word === 'true' || word === 'false') {
            result += '<span class="toml-boolean">' + escapeHtml(word) + '</span>';
          } else if (word === 'inf' || word === 'nan') {
            result += '<span class="toml-number">' + escapeHtml(word) + '</span>';
          } else {
            result += escapeHtml(word);
          }
          i = w - 1;
        } else {
          result += escapeHtml(ch);
        }
      }
    }
    return result;
  }

  // ── JSON syntax highlighting ─────────────────────────────────
  function highlightJson(data, indent) {
    indent = indent || 0;
    var spaces = '  '.repeat(indent);
    var html = '';

    if (data === null) {
      return '<span class="json-null">null</span>';
    }

    if (typeof data === 'boolean') {
      return '<span class="json-boolean">' + data + '</span>';
    }

    if (typeof data === 'number') {
      return '<span class="json-number">' + data + '</span>';
    }

    if (typeof data === 'bigint') {
      return '<span class="json-number">' + data.toString() + '</span>';
    }

    if (typeof data === 'string') {
      return '<span class="json-string">"' + escapeHtml(data) + '"</span>';
    }

    if (data && typeof data === 'object' && typeof data.toISOString === 'function') {
      return '<span class="json-string">"' + escapeHtml(data.toISOString()) + '"</span>';
    }

    if (data && typeof data === 'object' && typeof data.toJSON === 'function' && !Array.isArray(data)) {
      return '<span class="json-string">"' + escapeHtml(String(data)) + '"</span>';
    }

    if (Array.isArray(data)) {
      if (data.length === 0) {
        return '<span class="json-punctuation">[]</span>';
      }

      html += '<span class="json-punctuation">[</span>';

      for (var i = 0; i < data.length; i++) {
        html += '\n' + spaces + '  ' + highlightJson(data[i], indent + 1);
        if (i < data.length - 1) {
          html += '<span class="json-punctuation">,</span>';
        }
      }

      html += '\n' + spaces + '<span class="json-punctuation">]</span>';
      return html;
    }

    if (typeof data === 'object') {
      var keys = Object.keys(data);
      if (keys.length === 0) {
        return '<span class="json-punctuation">{}</span>';
      }

      html += '<span class="json-punctuation">{</span>';

      for (var j = 0; j < keys.length; j++) {
        var key = keys[j];
        html += '\n' + spaces + '  ';
        html += '<span class="json-key">"' + escapeHtml(key) + '"</span>';
        html += '<span class="json-punctuation">: </span>';
        html += highlightJson(data[key], indent + 1);
        if (j < keys.length - 1) {
          html += '<span class="json-punctuation">,</span>';
        }
      }

      html += '\n' + spaces + '<span class="json-punctuation">}</span>';
      return html;
    }

    return escapeHtml(String(data));
  }

  // ── Output management ────────────────────────────────────────
  function setOutputMode(mode) {
    currentOutputMode = mode;
    if (mode === 'json') {
      elements.outputFormatBadge.textContent = 'JSON';
      elements.outputFormatBadge.className = 'format-badge json';
      elements.outputLabel.textContent = 'Formatted JSON';
    } else {
      elements.outputFormatBadge.textContent = 'TOML';
      elements.outputFormatBadge.className = 'format-badge';
      elements.outputLabel.textContent = 'Formatted TOML';
    }
  }

  function updateOutput(text, mode, parsedData) {
    if (!text) {
      elements.tomlOutput.innerHTML = '<span class="output-placeholder">Formatted output will appear here</span>';
      elements.charCount.textContent = '';
      updateOutputLineNumbers(0);
      setOutputMode('toml');
      return;
    }

    setOutputMode(mode || 'toml');

    if (mode === 'json' && parsedData !== undefined) {
      var jsonHtml = highlightJson(parsedData, 0);
      jsonHtml = jsonHtml.replace(/^[\n\r]+/, '');
      elements.tomlOutput.innerHTML = jsonHtml;
    } else {
      elements.tomlOutput.innerHTML = highlightToml(text);
    }

    var lineCount = text.split('\n').length;
    elements.charCount.textContent = lineCount + (lineCount === 1 ? ' line' : ' lines') + ' · ' + text.length + ' characters';
    updateOutputLineNumbers(lineCount);
  }

  // ── TOML parsing/formatting ──────────────────────────────────
  function validateTOML(tomlString) {
    if (!tomlString.trim()) {
      return { valid: false, error: 'Paste TOML or click Sample', position: null };
    }

    try {
      var parsed = window.tomlLib.parse(tomlString, { integersAsBigInt: 'asNeeded' });
      return { valid: true, parsed: parsed, error: null };
    } catch (e) {
      var position = null;
      if (typeof e.line === 'number') {
        position = {
          line: e.line,
          column: (typeof e.column === 'number') ? e.column : 1
        };
      }
      var message = e.message || 'Unknown TOML error';
      message = message
        .replace(/^Invalid TOML document:\s*/i, '')
        .replace(/^Invalid TOML:\s*/i, '')
        .replace(/\n[\s\S]*$/, '');
      return { valid: false, error: message, position: position };
    }
  }

  // Integers are read as BigInt here so 1.0 stays a float and 1 stays an integer
  function stringifyTOML(tomlString) {
    var doc = window.tomlLib.parse(tomlString, { integersAsBigInt: true });
    return window.tomlLib.stringify(doc, { numbersAsFloat: true });
  }

  function formatTOML(tomlString) {
    var result = validateTOML(tomlString);
    if (!result.valid) {
      return result;
    }

    try {
      var formatted = stringifyTOML(tomlString);
      return { valid: true, formatted: formatted.trimEnd(), parsed: result.parsed, error: null };
    } catch (e) {
      return { valid: false, error: e.message || 'Failed to format TOML', position: null };
    }
  }

  function tomlToJson(tomlString) {
    var result = validateTOML(tomlString);
    if (!result.valid) {
      return result;
    }

    try {
      var json = JSON.stringify(result.parsed, function(key, value) {
        if (typeof value === 'bigint') return value.toString();
        return value;
      }, 2);
      return { valid: true, json: json, parsed: json === undefined ? null : JSON.parse(json), error: null };
    } catch (e) {
      return { valid: false, error: e.message || 'Failed to convert to JSON', position: null };
    }
  }

  function reportSuccess(text, mode) {
    lastError = null;
    elements.inputErrorBanner.hidden = true;
    updateLineNumbers(null);
    var lines = text.split('\n').length;
    var okText = mode === 'json'
      ? 'Valid TOML · converted to JSON · ' + lines + (lines === 1 ? ' line' : ' lines')
      : 'Valid TOML · ' + lines + (lines === 1 ? ' line' : ' lines') + ' · ' + text.length + ' characters';
    setStatus('ok', okText);
    if (isMobile() && mode !== 'input-only') setTab('output');
  }

  // ── Event handlers ───────────────────────────────────────────
  function handleValidate() {
    if (!ensureLib()) return;
    var tomlString = elements.tomlInput.value;
    var result = validateTOML(tomlString);

    trackEvent('validate', result.valid ? 'valid' : 'invalid');

    if (result.valid) {
      try {
        var formatted = stringifyTOML(tomlString).trimEnd();
        updateOutput(formatted, 'toml');
        reportSuccess(formatted, 'toml');
      } catch (e) {
        updateOutput(tomlString, 'toml');
        reportSuccess(tomlString, 'toml');
      }
    } else {
      updateOutput(null);
      showValidationError(result.error, result.position);
    }
  }

  function handleFormat() {
    if (!ensureLib()) return;
    var tomlString = elements.tomlInput.value;
    var result = formatTOML(tomlString);

    trackEvent('format', result.valid ? 'valid' : 'invalid');

    if (result.valid) {
      updateOutput(result.formatted, 'toml');
      reportSuccess(result.formatted, 'toml');
    } else {
      updateOutput(null);
      showValidationError(result.error, result.position);
    }
  }

  function handleToJson() {
    if (!ensureLib()) return;
    var tomlString = elements.tomlInput.value;
    var result = tomlToJson(tomlString);

    trackEvent('to_json', result.valid ? 'valid' : 'invalid');

    if (result.valid) {
      updateOutput(result.json, 'json', result.parsed);
      reportSuccess(result.json, 'json');
    } else {
      updateOutput(null);
      showValidationError(result.error, result.position);
    }
  }

  function handleSample() {
    elements.tomlInput.value = SAMPLE;
    clearError();
    updateLineNumbers(null);
    setTab('input');
    trackEvent('sample', 'cargo_toml');
    handleFormat();
  }

  function handleCopy() {
    var outputText = elements.tomlOutput.textContent;
    if (!outputText || outputText === 'Formatted output will appear here') {
      var inputText = elements.tomlInput.value;
      if (!inputText.trim()) return;
      outputText = inputText;
    }

    trackEvent('copy', currentOutputMode + '_content');

    navigator.clipboard.writeText(outputText).then(function() {
      elements.copyBtn.classList.add('copied');
      var icon = elements.copyBtn.querySelector('i');
      var label = elements.copyBtn.querySelector('span');
      if (icon) icon.className = 'fas fa-check';
      if (label) label.textContent = 'Copied!';

      setTimeout(function() {
        elements.copyBtn.classList.remove('copied');
        if (icon) icon.className = 'fas fa-copy';
        if (label) label.textContent = 'Copy';
      }, 2000);
    });
  }

  function handleClear() {
    trackEvent('clear', 'toml_content');

    elements.tomlInput.value = '';
    clearError();
    updateLineNumbers(null);
    updateOutput(null);
    setStatus('idle', 'Paste TOML or click Sample');
    elements.tomlInput.focus();
  }

  function handleTabKey(e) {
    if (e.key === 'Tab') {
      e.preventDefault();
      var start = elements.tomlInput.selectionStart;
      var end = elements.tomlInput.selectionEnd;
      var value = elements.tomlInput.value;

      elements.tomlInput.value = value.substring(0, start) + '  ' + value.substring(end);
      elements.tomlInput.selectionStart = elements.tomlInput.selectionEnd = start + 2;

      updateLineNumbers(null);
    }
  }

  // ── Panel resizer ────────────────────────────────────────────
  function initResizer() {
    var isResizing = false;
    var startX = 0;
    var startInputWidth = 0;
    var total = 0;

    function onMouseDown(e) {
      if (isMobile()) return;
      isResizing = true;
      startX = e.clientX;
      startInputWidth = elements.inputPanel.getBoundingClientRect().width;
      total = startInputWidth + elements.outputPanel.getBoundingClientRect().width;

      document.body.classList.add('resizing');
      elements.panelResizer.classList.add('dragging');

      e.preventDefault();
    }

    function onMouseMove(e) {
      if (!isResizing) return;

      var w = Math.max(200, Math.min(total - 200, startInputWidth + e.clientX - startX));
      var pct = (w / total) * 100;
      elements.inputPanel.style.flex = '0 0 ' + pct + '%';
      elements.outputPanel.style.flex = '1 1 0';
    }

    function onMouseUp() {
      if (!isResizing) return;
      isResizing = false;
      document.body.classList.remove('resizing');
      elements.panelResizer.classList.remove('dragging');
    }

    elements.panelResizer.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);

    elements.panelResizer.addEventListener('touchstart', function(e) {
      if (e.touches.length === 1) {
        onMouseDown({ clientX: e.touches[0].clientX, preventDefault: function() { e.preventDefault(); } });
      }
    }, { passive: false });

    document.addEventListener('touchmove', function(e) {
      if (isResizing && e.touches.length === 1) {
        onMouseMove({ clientX: e.touches[0].clientX });
      }
    }, { passive: true });

    document.addEventListener('touchend', onMouseUp);
  }

  function enableActionButtons() {
    if (!elements.validateBtn) return;
    elements.validateBtn.disabled = false;
    elements.formatBtn.disabled = false;
    elements.toJsonBtn.disabled = false;
  }

  // ── Initialization ───────────────────────────────────────────
  function init() {
    cacheElements();
    enableActionButtons();

    elements.validateBtn.addEventListener('click', handleValidate);
    elements.formatBtn.addEventListener('click', handleFormat);
    elements.toJsonBtn.addEventListener('click', handleToJson);
    elements.copyBtn.addEventListener('click', handleCopy);
    elements.clearBtn.addEventListener('click', handleClear);
    elements.sampleBtn.addEventListener('click', handleSample);

    elements.resultStatus.addEventListener('click', function() {
      if (elements.resultStatus.classList.contains('tw-status--error')) {
        jumpToErrorLine();
      }
    });

    elements.inputErrorBanner.addEventListener('click', jumpToErrorLine);

    elements.tabInput.addEventListener('click', function() { setTab('input'); });
    elements.tabOutput.addEventListener('click', function() { setTab('output'); });

    elements.tomlInput.addEventListener('keydown', function(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleFormat();
      }
    });

    elements.tomlInput.addEventListener('keydown', handleTabKey);

    elements.tomlInput.addEventListener('input', function() {
      clearError();
      updateLineNumbers(null);
    });

    elements.tomlInput.addEventListener('paste', function() {
      setTimeout(function() {
        if (elements.tomlInput.value.trim() && window.tomlLib && window.tomlLib.parse) {
          handleFormat();
        }
      }, 0);
    });

    elements.tomlInput.addEventListener('scroll', syncScroll);
    elements.tomlOutput.addEventListener('scroll', syncOutputScroll);

    updateLineNumbers(null);
    initResizer();

    trackEvent('tool_load', 'toml_validator_tool');
  }

  function initWhenReady() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
    window.addEventListener('toml-lib-ready', enableActionButtons, { once: true });
    if (window.tomlLib && window.tomlLib.parse) {
      enableActionButtons();
    }
  }

  initWhenReady();
})();