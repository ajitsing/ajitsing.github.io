(function() {
  'use strict';

  var SAMPLE_YAML = 'apiVersion: apps/v1\n' +
    'kind: Deployment\n' +
    'metadata:\n' +
    '  name: my-app\n' +
    '  labels:\n' +
    '    app: my-app\n' +
    'spec:\n' +
    '  replicas: 3\n' +
    '  selector:\n' +
    '    matchLabels:\n' +
    '      app: my-app';

  var elements = {
    yamlInput: document.getElementById('yaml-input'),
    yamlOutput: document.getElementById('yaml-output'),
    lineNumbers: document.getElementById('line-numbers'),
    outputLineNumbers: document.getElementById('output-line-numbers'),
    outputLabel: document.getElementById('output-label'),
    outputFormatBadge: document.getElementById('output-format-badge'),
    charCount: document.getElementById('char-count'),
    inputMeta: document.getElementById('input-meta'),
    validateBtn: document.getElementById('validate-btn'),
    formatBtn: document.getElementById('format-btn'),
    toJsonBtn: document.getElementById('to-json-btn'),
    copyBtn: document.getElementById('copy-btn'),
    clearBtn: document.getElementById('clear-btn'),
    sampleBtn: document.getElementById('sample-btn'),
    status: document.getElementById('result-status'),
    errorBanner: document.getElementById('input-error-banner'),
    tabInput: document.getElementById('tab-input'),
    tabOutput: document.getElementById('tab-output'),
    editorPanels: document.getElementById('editor-panels'),
    inputPanel: document.getElementById('input-panel'),
    outputPanel: document.getElementById('output-panel'),
    panelResizer: document.getElementById('panel-resizer')
  };

  var currentErrorLine = null;
  var currentOutputMode = 'yaml';
  var metaRaf = null;

  function trackEvent(action, label, value) {
    if (typeof gtag === 'function') {
      gtag('event', action, {
        event_category: 'YAML Validator',
        event_label: label,
        value: value
      });
    }
  }

  function isMobile() {
    return window.matchMedia('(max-width: 767px)').matches;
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

  function setStatus(kind, text, title) {
    elements.status.className = 'tw-status tw-status--' + kind;
    elements.status.textContent = text;
    elements.status.title = title || text;
  }

  function updateInputMeta() {
    metaRaf = null;
    if (!elements.inputMeta) return;
    var text = elements.yamlInput.value;
    if (!text) {
      elements.inputMeta.textContent = '';
      return;
    }
    var lines = text.split('\n').length;
    elements.inputMeta.textContent = lines + (lines === 1 ? ' line' : ' lines') + ' · ' + text.length + ' chars';
  }

  function updateLineNumbers(errorLine) {
    var text = elements.yamlInput.value;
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
    elements.lineNumbers.scrollTop = elements.yamlInput.scrollTop;
  }

  function syncOutputScroll() {
    elements.outputLineNumbers.scrollTop = elements.yamlOutput.scrollTop;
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
    currentErrorLine = null;
    if (elements.errorBanner) elements.errorBanner.hidden = true;
    if (elements.status.classList.contains('tw-status--error')) {
      setStatus('idle', 'Edited, run Validate or Format');
    }
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function focusErrorLine() {
    if (!currentErrorLine) return;
    var lines = elements.yamlInput.value.split('\n');
    var offset = 0;
    var i;
    for (i = 0; i < currentErrorLine - 1 && i < lines.length; i++) {
      offset += lines[i].length + 1;
    }
    if (isMobile()) setTab('input');
    elements.yamlInput.focus();
    elements.yamlInput.setSelectionRange(offset, offset);
    var row = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tw-row')) || 20;
    elements.yamlInput.scrollTop = Math.max(0, (function(g, i) { var f = g.children[0], r = g.children[i]; return f && r ? r.offsetTop - f.offsetTop : 0; })(elements.lineNumbers, currentErrorLine - 1) - 2 * row);
    syncScroll();
  }

  // YAML syntax highlighting
  function highlightYaml(yamlStr) {
    var lines = yamlStr.split('\n');
    var highlighted = [];

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];

      if (/^---\s*$/.test(line) || /^\.\.\.\s*$/.test(line)) {
        highlighted.push('<span class="yaml-separator">' + escapeHtml(line) + '</span>');
        continue;
      }

      if (/^\s*#/.test(line)) {
        highlighted.push('<span class="yaml-comment">' + escapeHtml(line) + '</span>');
        continue;
      }

      var commentIdx = -1;
      var inQuote = false;
      var quoteChar = '';
      for (var c = 0; c < line.length; c++) {
        var ch = line[c];
        if (inQuote) {
          if (ch === quoteChar && line[c - 1] !== '\\') inQuote = false;
        } else {
          if (ch === '"' || ch === "'") { inQuote = true; quoteChar = ch; }
          else if (ch === '#' && (c === 0 || line[c - 1] === ' ')) { commentIdx = c; break; }
        }
      }

      var mainPart = commentIdx >= 0 ? line.substring(0, commentIdx) : line;
      var commentPart = commentIdx >= 0 ? line.substring(commentIdx) : '';

      var listMatch = mainPart.match(/^(\s*-\s+)(.*)/);
      var prefix = '';
      var content = mainPart;
      if (listMatch) {
        prefix = escapeHtml(listMatch[1]);
        content = listMatch[2];
      }

      var kvMatch = content.match(/^([^:]+?)(:(?:\s+|$))(.*)/);
      var result = '';

      if (kvMatch) {
        var key = kvMatch[1];
        var colon = kvMatch[2];
        var value = kvMatch[3];
        result = prefix + '<span class="yaml-key">' + escapeHtml(key) + '</span>' + escapeHtml(colon) + highlightValue(value);
      } else {
        result = prefix + highlightValue(content);
      }

      if (commentPart) {
        result += '<span class="yaml-comment">' + escapeHtml(commentPart) + '</span>';
      }

      highlighted.push(result);
    }

    return highlighted.join('\n');
  }

  function highlightValue(val) {
    val = val.trim();
    if (!val) return '';

    if (/^&\w+/.test(val)) {
      return '<span class="yaml-anchor">' + escapeHtml(val) + '</span>';
    }

    if (/^\*\w+/.test(val)) {
      return '<span class="yaml-alias">' + escapeHtml(val) + '</span>';
    }

    if (/^(null|~)$/i.test(val)) {
      return '<span class="yaml-null">' + escapeHtml(val) + '</span>';
    }

    if (/^(true|false|yes|no|on|off)$/i.test(val)) {
      return '<span class="yaml-boolean">' + escapeHtml(val) + '</span>';
    }

    if (/^-?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(val) || /^0x[0-9a-fA-F]+$/.test(val) || /^0o[0-7]+$/.test(val)) {
      return '<span class="yaml-number">' + escapeHtml(val) + '</span>';
    }

    if ((val[0] === '"' && val[val.length - 1] === '"') || (val[0] === "'" && val[val.length - 1] === "'")) {
      return '<span class="yaml-string">' + escapeHtml(val) + '</span>';
    }

    if (/^[|>][-+]?\s*$/.test(val)) {
      return '<span class="yaml-string">' + escapeHtml(val) + '</span>';
    }

    return '<span class="yaml-string">' + escapeHtml(val) + '</span>';
  }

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

    if (typeof data === 'string') {
      return '<span class="json-string">"' + escapeHtml(data) + '"</span>';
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

    return '';
  }

  function setOutputMode(mode) {
    currentOutputMode = mode;
    if (mode === 'json') {
      elements.outputFormatBadge.textContent = 'JSON';
      elements.outputFormatBadge.className = 'format-badge json';
      elements.outputLabel.textContent = 'JSON output';
    } else {
      elements.outputFormatBadge.textContent = 'YAML';
      elements.outputFormatBadge.className = 'format-badge';
      elements.outputLabel.textContent = 'Formatted YAML';
    }
  }

  function updateOutput(text, mode, parsedData) {
    if (!text) {
      elements.yamlOutput.innerHTML = '<span class="output-placeholder">Formatted output will appear here</span>';
      elements.charCount.textContent = '';
      updateOutputLineNumbers(0);
      setOutputMode('yaml');
      return;
    }

    setOutputMode(mode || 'yaml');

    if (mode === 'json' && parsedData !== undefined) {
      var jsonHtml = highlightJson(parsedData, 0);
      jsonHtml = jsonHtml.replace(/^[\n\r]+/, '');
      elements.yamlOutput.innerHTML = jsonHtml;
    } else {
      elements.yamlOutput.innerHTML = highlightYaml(text);
    }

    var lineCount = text.split('\n').length;
    elements.charCount.textContent = lineCount + (lineCount === 1 ? ' line' : ' lines') + ' · ' + text.length + ' chars';
    updateOutputLineNumbers(lineCount);
  }

  function validateYAML(yamlString) {
    if (!yamlString.trim()) {
      return { valid: false, error: 'Please enter some YAML to validate', position: null };
    }

    try {
      // Files with several documents separated by --- become an array
      var docs = jsyaml.loadAll(yamlString, null, { schema: getSchema() });
      return {
        valid: true,
        docs: docs,
        parsed: docs.length > 1 ? docs : docs[0],
        error: null
      };
    } catch (e) {
      var position = null;
      if (e.mark) {
        position = {
          line: (e.mark.line || 0) + 1,
          column: (e.mark.column || 0) + 1
        };
      }
      var message = e.reason || e.message || 'Unknown YAML error';
      return { valid: false, error: message, position: position };
    }
  }

  // Keep dates exactly as written instead of expanding them to timestamps
  var cachedSchema = null;
  function RawDate(raw) { this.raw = raw; }
  RawDate.prototype.toJSON = RawDate.prototype.toISOString = RawDate.prototype.toString = function() {
    return this.raw;
  };

  function getSchema() {
    if (!cachedSchema) {
      var t = jsyaml.types;
      cachedSchema = jsyaml.CORE_SCHEMA.extend({
        implicit: [new jsyaml.Type('tag:yaml.org,2002:timestamp', {
          kind: 'scalar',
          resolve: t.timestamp.resolve,
          construct: function(raw) { return new RawDate(raw); },
          instanceOf: RawDate,
          represent: function(d) { return d.raw; }
        }), t.merge],
        explicit: [t.binary, t.omap, t.pairs, t.set]
      });
    }
    return cachedSchema;
  }

  function dumpDocs(docs) {
    return docs.map(function(doc) {
      return doc === undefined ? '' : jsyaml.dump(doc, {
        schema: getSchema(),
        indent: 2,
        lineWidth: -1,
        noRefs: true,
        sortKeys: false
      }).trimEnd();
    }).join('\n---\n');
  }

  function okText(result, suffix) {
    var n = result.docs.length;
    return 'Valid YAML' + (n > 1 ? ' · ' + n + ' documents' : '') + (suffix || '');
  }

  function formatYAML(yamlString) {
    var result = validateYAML(yamlString);
    if (!result.valid) {
      return result;
    }

    try {
      var formatted = dumpDocs(result.docs);
      return { valid: true, formatted: formatted, docs: result.docs, parsed: result.parsed, error: null };
    } catch (e) {
      return { valid: false, error: e.message || 'Failed to format YAML', position: null };
    }
  }

  function yamlToJson(yamlString) {
    var result = validateYAML(yamlString);
    if (!result.valid) {
      return result;
    }

    try {
      var json = JSON.stringify(result.parsed, null, 2);
      return { valid: true, json: json, docs: result.docs, parsed: json === undefined ? null : JSON.parse(json), error: null };
    } catch (e) {
      return { valid: false, error: e.message || 'Failed to convert to JSON', position: null };
    }
  }

  function showValidationResult(isValid, message, errorPosition, okText) {
    if (isValid) {
      updateLineNumbers(null);
      if (elements.errorBanner) elements.errorBanner.hidden = true;
      setStatus('ok', okText || 'Valid YAML');
      return;
    }

    var loc = errorPosition
      ? 'Line ' + errorPosition.line + ', Col ' + errorPosition.column
      : 'Error';
    var statusText = 'Invalid YAML · ' + loc + ': ' + (message || 'Syntax error');
    setStatus('error', statusText, message || statusText);
    updateLineNumbers(errorPosition ? errorPosition.line : null);

    if (elements.errorBanner) {
      elements.errorBanner.innerHTML =
        '<span class="loc">' + escapeHtml(loc) + '</span>' +
        '<span class="msg">' + escapeHtml(message || 'Invalid YAML') + '</span>';
      elements.errorBanner.hidden = false;
    }

    if (isMobile()) setTab('input');
  }

  function handleValidate() {
    var yamlString = elements.yamlInput.value;
    var result = validateYAML(yamlString);

    trackEvent('validate', result.valid ? 'valid' : 'invalid');

    if (result.valid) {
      var formatted = dumpDocs(result.docs);
      updateOutput(formatted, 'yaml');
      showValidationResult(true, null, null, okText(result));
      if (isMobile()) setTab('output');
    } else {
      updateOutput(null);
      showValidationResult(false, result.error, result.position);
    }
  }

  function handleFormat() {
    var yamlString = elements.yamlInput.value;
    var result = formatYAML(yamlString);

    trackEvent('format', result.valid ? 'valid' : 'invalid');

    if (result.valid) {
      updateOutput(result.formatted, 'yaml');
      showValidationResult(true, null, null, okText(result));
      if (isMobile()) setTab('output');
    } else {
      updateOutput(null);
      showValidationResult(false, result.error, result.position);
    }
  }

  function handleToJson() {
    var yamlString = elements.yamlInput.value;
    var result = yamlToJson(yamlString);

    trackEvent('to_json', result.valid ? 'valid' : 'invalid');

    if (result.valid) {
      updateOutput(result.json, 'json', result.parsed);
      showValidationResult(true, null, null, okText(result, ' · Converted to JSON'));
      if (isMobile()) setTab('output');
    } else {
      updateOutput(null);
      showValidationResult(false, result.error, result.position);
    }
  }

  function handleCopy() {
    var outputText = elements.yamlOutput.textContent;
    if (!outputText || outputText === 'Formatted output will appear here') {
      var inputText = elements.yamlInput.value;
      if (!inputText.trim()) return;
      outputText = inputText;
    }

    trackEvent('copy', currentOutputMode + '_content');

    navigator.clipboard.writeText(outputText).then(function() {
      elements.copyBtn.classList.add('copied');
      elements.copyBtn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i><span>Copied!</span>';

      setTimeout(function() {
        elements.copyBtn.classList.remove('copied');
        elements.copyBtn.innerHTML = '<i class="fas fa-copy" aria-hidden="true"></i><span>Copy</span>';
      }, 2000);
    });
  }

  function handleClear() {
    trackEvent('clear', 'yaml_content');

    elements.yamlInput.value = '';
    updateLineNumbers(null);
    updateOutput(null);
    updateInputMeta();
    if (elements.errorBanner) elements.errorBanner.hidden = true;
    setStatus('idle', 'Paste YAML or click Sample');
    elements.yamlInput.focus();
  }

  function handleSample() {
    trackEvent('sample', 'k8s_deployment');
    elements.yamlInput.value = SAMPLE_YAML;
    updateLineNumbers(null);
    updateInputMeta();
    clearError();
    handleFormat();
  }

  function handleTabKey(e) {
    if (e.key === 'Tab') {
      e.preventDefault();
      var start = elements.yamlInput.selectionStart;
      var end = elements.yamlInput.selectionEnd;
      var value = elements.yamlInput.value;

      elements.yamlInput.value = value.substring(0, start) + '  ' + value.substring(end);
      elements.yamlInput.selectionStart = elements.yamlInput.selectionEnd = start + 2;

      updateLineNumbers(currentErrorLine);
      if (!metaRaf) metaRaf = requestAnimationFrame(updateInputMeta);
    }
  }

  function initResizer() {
    var isResizing = false;
    var startX = 0;
    var startInputWidth = 0;
    var total = 0;

    function onMouseDown(e) {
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

  function init() {
    elements.validateBtn.addEventListener('click', handleValidate);
    elements.formatBtn.addEventListener('click', handleFormat);
    elements.toJsonBtn.addEventListener('click', handleToJson);
    elements.copyBtn.addEventListener('click', handleCopy);
    elements.clearBtn.addEventListener('click', handleClear);
    if (elements.sampleBtn) elements.sampleBtn.addEventListener('click', handleSample);

    elements.tabInput.addEventListener('click', function() { setTab('input'); });
    elements.tabOutput.addEventListener('click', function() { setTab('output'); });

    if (elements.errorBanner) {
      elements.errorBanner.addEventListener('click', focusErrorLine);
    }
    elements.status.addEventListener('click', function() {
      if (elements.status.classList.contains('tw-status--error')) focusErrorLine();
    });

    elements.yamlInput.addEventListener('keydown', function(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleFormat();
      }
    });

    elements.yamlInput.addEventListener('keydown', handleTabKey);

    elements.yamlInput.addEventListener('input', function() {
      clearError();
      updateLineNumbers(currentErrorLine);
      if (!metaRaf) metaRaf = requestAnimationFrame(updateInputMeta);
    });

    elements.yamlInput.addEventListener('paste', function() {
      setTimeout(function() {
        if (elements.yamlInput.value.trim()) {
          handleFormat();
        }
      }, 0);
    });

    elements.yamlInput.addEventListener('scroll', syncScroll);
    elements.yamlOutput.addEventListener('scroll', syncOutputScroll);

    updateLineNumbers(null);
    initResizer();

    trackEvent('tool_load', 'yaml_validator_tool');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();