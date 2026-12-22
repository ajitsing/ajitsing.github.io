(function () {
  'use strict';

  var ROW_H = 20;
  var PAD = 10;
  var MAX_SCROLL_PX = 12000000;
  var MAX_ROW_CHARS = 3000;
  var WRAP_MAX_CHARS = 20000;
  var MOBILE_QUERY = '(max-width: 767px)';

  var SAMPLE = {
    request_id: 'req_8f2c1a9e',
    status: 'ok',
    generated_at: '2026-12-21T09:30:00Z',
    pagination: { page: 1, per_page: 3, total: 3 },
    data: [
      { id: 1042, name: 'Asha Verma', email: 'asha@example.com', active: true, plan: 'pro', score: 98.5, tags: ['admin', 'billing'], manager_id: null },
      { id: 1043, name: 'Diego Ramos', email: 'diego@example.com', active: false, plan: 'free', score: 61, tags: [], manager_id: 1042 },
      { id: 1044, name: 'Mei Lin', email: 'mei@example.com', active: true, plan: 'team', score: 87.25, tags: ['support'], manager_id: 1042 }
    ]
  };

  var $ = function (id) { return document.getElementById(id); };

  var els = {
    page: $('json-page'),
    input: $('json-input'),
    codeEditor: $('code-editor'),
    inputLabel: $('input-label'),
    editorContainer: $('editor-container'),
    dropOverlay: $('drop-overlay'),
    errorBanner: $('input-error-banner'),
    inputMeta: $('input-meta'),
    outputContainer: $('output-container'),
    outputPlaceholder: $('output-placeholder'),
    outputLabel: $('output-label'),
    charCount: $('char-count'),
    status: $('result-status'),
    validateBtn: $('validate-btn'),
    formatBtn: $('format-btn'),
    minifyBtn: $('minify-btn'),
    indentSelect: $('indent-select'),
    openBtn: $('open-btn'),
    fileInput: $('file-input'),
    sampleBtn: $('sample-btn'),
    copyBtn: $('copy-btn'),
    downloadBtn: $('download-btn'),
    clearBtn: $('clear-btn'),
    wrapBtn: $('wrap-btn'),
    expandAllBtn: $('expand-all-btn'),
    collapseAllBtn: $('collapse-all-btn'),
    tabInput: $('tab-input'),
    tabOutput: $('tab-output'),
    inputPanel: $('input-panel'),
    outputPanel: $('output-panel'),
    editorPanels: $('editor-panels'),
    resizer: $('panel-resizer')
  };

  if (!els.page || !els.input) return;

  var state = {
    output: null,
    error: null,
    lastMode: null,
    jobId: 0,
    jobStart: 0,
    jobMode: null,
    worker: null,
    workerBusy: false,
    fallbackCore: null
  };

  function trackEvent(action, label, value) {
    if (typeof gtag === 'function') {
      gtag('event', action, { event_category: 'JSON Validator', event_label: label, value: value });
    }
  }

  function isMobile() {
    return window.matchMedia && window.matchMedia(MOBILE_QUERY).matches;
  }

  function fmtInt(n) {
    return Number(n).toLocaleString('en-US');
  }

  function fmtSize(chars) {
    if (chars < 1024) return chars + ' B';
    if (chars < 1024 * 1024) return (chars / 1024).toFixed(1) + ' KB';
    return (chars / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function fmtMs(ms) {
    return ms < 1000 ? Math.round(ms) + ' ms' : (ms / 1000).toFixed(2) + ' s';
  }

  var ESC_RE = /[&<>]/;
  function esc(s) {
    if (!ESC_RE.test(s)) return s;
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  var TOKEN_RE = /"(?:[^"\\]|\\.)*"(\s*:)?|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|\btrue\b|\bfalse\b|\bnull\b|[{}\[\],:]/g;

  // Tokenizes the whole line but only emits [from, to), so a wrapped segment
  // that starts inside a string keeps the string color.
  function highlight(line, from, to) {
    if (from == null) {
      from = 0;
      to = line.length;
    }
    var out = '';
    var last = 0;
    var m;

    function emit(start, end, cls) {
      if (end <= from || start >= to) return;
      var s = esc(line.slice(Math.max(start, from), Math.min(end, to)));
      out += cls ? '<span class="' + cls + '">' + s + '</span>' : s;
    }

    TOKEN_RE.lastIndex = 0;
    while ((m = TOKEN_RE.exec(line)) !== null) {
      if (m.index >= to) break;
      var end = TOKEN_RE.lastIndex;
      if (end <= from) {
        last = end;
        continue;
      }
      if (m.index > last) emit(last, m.index, '');
      var t = m[0];
      var c = t.charCodeAt(0);
      var cls;
      if (c === 34) {
        if (m[1]) {
          emit(m.index, end - m[1].length, 'jk');
          emit(end - m[1].length, end, 'jp');
          last = end;
          continue;
        }
        cls = 'js';
      } else if (c === 116 || c === 102) {
        cls = 'jb';
      } else if (c === 110) {
        cls = 'jn';
      } else if (c === 45 || (c >= 48 && c <= 57)) {
        cls = 'jnum';
      } else {
        cls = 'jp';
      }
      emit(m.index, end, cls);
      last = end;
    }
    if (last < to) emit(last, line.length, '');
    return out;
  }

  // ---------------------------------------------------------------------------
  // Virtual viewer: draws only the rows in view. Scroll height is capped at
  // MAX_SCROLL_PX and scrollTop is scaled so a million rows stay reachable in
  // browsers that clamp element heights near 17 million pixels.
  // ---------------------------------------------------------------------------

  function VirtualView(host, kind, label) {
    var self = this;
    this.host = host;
    this.model = null;
    this.raf = 0;
    this.canvasH = -1;
    this.rowEls = [];
    this.gutterEls = [];
    this.first = 0;
    this.wrap = false;
    this.charW = 0;

    host.classList.add('vv-host', 'vv--' + kind);
    this.gutter = document.createElement('div');
    this.gutter.className = 'vv-gutter';
    this.gutterRows = document.createElement('div');
    this.gutterRows.className = 'vv-gutter-rows';
    this.gutter.appendChild(this.gutterRows);

    this.scroller = document.createElement('div');
    this.scroller.className = 'vv-scroller';
    this.scroller.tabIndex = 0;
    this.scroller.setAttribute('role', 'region');
    this.scroller.setAttribute('aria-label', label);
    this.canvas = document.createElement('div');
    this.canvas.className = 'vv-canvas';
    this.rows = document.createElement('div');
    this.rows.className = 'vv-rows';
    this.canvas.appendChild(this.rows);
    this.scroller.appendChild(this.canvas);

    host.appendChild(this.gutter);
    host.appendChild(this.scroller);

    this.scroller.addEventListener('scroll', function () { self.schedule(); }, { passive: true });

    this.gutter.addEventListener('wheel', function (e) {
      var factor = e.deltaMode === 1 ? ROW_H : (e.deltaMode === 2 ? self.scroller.clientHeight : 1);
      self.scroller.scrollTop += e.deltaY * factor;
      self.scroller.scrollLeft += e.deltaX * factor;
      e.preventDefault();
    }, { passive: false });

    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(function () { self.schedule(); }).observe(this.scroller);
    } else {
      window.addEventListener('resize', function () { self.schedule(); });
    }
  }

  VirtualView.prototype.setModel = function (model, keepScroll) {
    this.model = model;
    this.gutter.style.width = model ? (String(model.maxLabel || 1).length * 7.8 + (model.foldable ? 34 : 18)) + 'px' : '';
    this.clearCache();
    if (!keepScroll) {
      this.scroller.scrollTop = 0;
      this.scroller.scrollLeft = 0;
    }
    this.render();
  };

  VirtualView.prototype.clearCache = function () {
    for (var i = 0; i < this.rowEls.length; i++) {
      this.rowEls[i]._key = null;
      this.gutterEls[i]._key = null;
    }
  };

  VirtualView.prototype.refresh = function () {
    this.clearCache();
    this.render();
  };

  VirtualView.prototype.schedule = function () {
    if (this.raf) return;
    var self = this;
    this.raf = requestAnimationFrame(function () {
      self.raf = 0;
      self.render();
    });
  };

  VirtualView.prototype.metrics = function () {
    var vh = this.scroller.clientHeight;
    var total = this.model ? this.model.count : 0;
    var contentPx = total * ROW_H + PAD * 2;
    var virtPx = Math.min(contentPx, MAX_SCROLL_PX);
    var maxSt = Math.max(0, virtPx - vh);
    var realMax = Math.max(0, contentPx - vh);
    return { vh: vh, total: total, virtPx: virtPx, maxSt: maxSt, ratio: maxSt > 0 ? realMax / maxSt : 1 };
  };

  VirtualView.prototype.ensurePool = function (need) {
    while (this.rowEls.length < need) {
      var row = document.createElement('div');
      row.className = 'vv-row';
      this.rows.appendChild(row);
      this.rowEls.push(row);
      var g = document.createElement('div');
      g.className = 'vv-g';
      this.gutterRows.appendChild(g);
      this.gutterEls.push(g);
    }
  };

  // Returns -1 while the scroller is hidden (inactive mobile tab), so the
  // current wrap width is kept instead of collapsing to the minimum.
  VirtualView.prototype.wrapCols = function () {
    if (!this.wrap) return 0;
    var width = this.scroller.clientWidth;
    if (!width) return -1;
    if (!this.charW) {
      var probe = document.createElement('span');
      probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
      probe.textContent = new Array(101).join('0');
      this.rows.appendChild(probe);
      this.charW = probe.getBoundingClientRect().width / 100 || 7.8;
      this.rows.removeChild(probe);
    }
    return Math.max(20, Math.floor((width - 24) / this.charW));
  };

  VirtualView.prototype.render = function () {
    if (!this.model) return;
    var restoreRow = -1;
    if (this.model.setWrapCols) {
      var cols = this.wrapCols();
      if (cols >= 0 && cols !== this.model.wrapCols) {
        var topLine = this.model.count ? this.model.locate(this.first).k : 0;
        this.model.setWrapCols(cols);
        this.clearCache();
        restoreRow = this.model.firstRowOf(topLine);
      }
    }
    var m = this.metrics();
    if (this.canvasH !== m.virtPx) {
      this.canvas.style.height = m.virtPx + 'px';
      this.canvasH = m.virtPx;
    }
    if (restoreRow >= 0) {
      this.scroller.scrollTop = Math.min(m.maxSt, (PAD + restoreRow * ROW_H) / m.ratio);
    }
    var st = Math.min(this.scroller.scrollTop, m.maxSt);
    var realTop = st * m.ratio;
    var first = Math.max(0, Math.floor((realTop - PAD) / ROW_H));
    var offset = PAD + first * ROW_H - realTop;
    var need = Math.ceil(m.vh / ROW_H) + 2;
    this.ensurePool(need);
    this.first = first;

    this.rows.style.transform = 'translate3d(0,' + (st + offset) + 'px,0)';
    this.gutterRows.style.transform = 'translate3d(0,' + offset + 'px,0)';

    var model = this.model;
    for (var k = 0; k < this.rowEls.length; k++) {
      var row = this.rowEls[k];
      var g = this.gutterEls[k];
      var v = first + k;
      if (k >= need || v >= m.total) {
        if (!row.hidden) { row.hidden = true; g.hidden = true; row._key = null; g._key = null; }
        continue;
      }
      row.hidden = false;
      g.hidden = false;
      var key = model.rowKey(v);
      if (row._key !== key) {
        row._key = key;
        row.innerHTML = model.rowHtml(v);
        row.className = 'vv-row' + model.rowClass(v);
        g.innerHTML = model.gutterHtml(v);
        g.className = 'vv-g' + model.gutterClass(v);
      }
    }
  };

  VirtualView.prototype.scrollToRow = function (v) {
    var m = this.metrics();
    var target = PAD + v * ROW_H - m.vh / 3;
    var st = Math.max(0, Math.min(m.maxSt, target / m.ratio));
    this.scroller.scrollTop = st;
    this.render();
  };

  // ---------------------------------------------------------------------------
  // Output model: formatted text plus row offsets and a fold index from the
  // worker. Collapsed blocks are tracked with a byte flag per line and turned
  // into sorted hidden ranges, so mapping a visible row to a line is a binary
  // search.
  // ---------------------------------------------------------------------------

  function OutputModel(res) {
    this.text = res.output;
    this.rowStarts = res.rowStarts;
    this.rowCount = res.rowCount;
    this.lineCount = res.lineCount;
    this.foldEnd = res.foldEnd;
    this.wrapped = res.wrapped;
    this.foldable = !!res.foldEnd;
    this.maxLabel = res.wrapped ? 1 : res.rowCount;
    this.collapsed = this.foldable ? new Uint8Array(res.rowCount) : null;
    this.wrapCols = 0;
    this.wrapCum = null;
    this.version = 0;
    this.rebuild();
  }

  OutputModel.prototype.rebuild = function () {
    var starts = [];
    var cum = [];
    var vis = [];
    var hidden = 0;
    if (this.collapsed) {
      var flags = this.collapsed;
      var foldEnd = this.foldEnd;
      var n = this.rowCount;
      for (var i = 0; i < n; i++) {
        if (flags[i] && foldEnd[i] > i) {
          vis.push(i - hidden);
          starts.push(i);
          hidden += foldEnd[i] - i;
          cum.push(hidden);
          i = foldEnd[i];
        }
      }
    }
    this.rStart = starts;
    this.rVis = vis;
    this.rCum = cum;
    this.lines = this.rowCount - hidden;
    this.buildWrap();
    this.version++;
  };

  // Word wrap splits long lines into extra fixed-height rows. wrapCum[k] is
  // the first screen row of visible line k; it stays null while every line
  // fits, so short documents pay nothing.
  OutputModel.prototype.buildWrap = function () {
    this.wrapCum = null;
    this.count = this.lines;
    var cols = this.wrapCols;
    if (!cols || this.wrapped) return;
    var starts = this.rowStarts;
    var flags = this.collapsed;
    var foldEnd = this.foldEnd;
    var n = this.rowCount;
    var cum = null;
    var k = 0;
    var total = 0;
    for (var i = 0; i < n; i++) {
      var folded = flags && flags[i] && foldEnd[i] > i;
      var len = starts[i + 1] - 1 - starts[i];
      var segs = len > cols && !folded ? Math.ceil(Math.min(len, WRAP_MAX_CHARS) / cols) : 1;
      if (segs > 1 && !cum) {
        cum = new Uint32Array(this.lines + 1);
        for (var j = 0; j <= k; j++) cum[j] = j;
      }
      total += segs;
      k++;
      if (cum) cum[k] = total;
      if (folded) i = foldEnd[i];
    }
    if (cum) {
      this.wrapCum = cum;
      this.count = total;
    }
  };

  OutputModel.prototype.setWrapCols = function (cols) {
    this.wrapCols = cols;
    this.buildWrap();
    this.version++;
  };

  OutputModel.prototype.locate = function (v) {
    var cum = this.wrapCum;
    if (!cum) return { k: v, line: this.mapRow(v), seg: 0 };
    var lo = 0;
    var hi = this.lines - 1;
    while (lo < hi) {
      var mid = (lo + hi + 1) >> 1;
      if (cum[mid] <= v) lo = mid;
      else hi = mid - 1;
    }
    return { k: lo, line: this.mapRow(lo), seg: v - cum[lo] };
  };

  OutputModel.prototype.firstRowOf = function (k) {
    return this.wrapCum ? this.wrapCum[Math.min(k, this.lines - 1)] : k;
  };

  OutputModel.prototype.mapRow = function (v) {
    var vis = this.rVis;
    if (!vis.length || v <= vis[0]) return v;
    var lo = 0;
    var hi = vis.length - 1;
    while (lo < hi) {
      var mid = (lo + hi + 1) >> 1;
      if (vis[mid] < v) lo = mid;
      else hi = mid - 1;
    }
    return v + this.rCum[lo];
  };

  OutputModel.prototype.lineText = function (i) {
    var start = this.rowStarts[i];
    var end = this.wrapped ? Math.min(this.rowStarts[i + 1], this.text.length) : this.rowStarts[i + 1] - 1;
    return this.text.substring(start, end);
  };

  OutputModel.prototype.rowKey = function (v) {
    return this.version + ':' + v;
  };

  OutputModel.prototype.rowClass = function () { return ''; };

  OutputModel.prototype.gutterClass = function (v) {
    return this.wrapCum && this.locate(v).seg > 0 ? ' is-cont' : '';
  };

  OutputModel.prototype.rowHtml = function (v) {
    var loc = this.locate(v);
    var i = loc.line;
    var text = this.lineText(i);
    if (this.wrapped) return esc(text);

    var cols = this.wrapCols;
    var folded = this.collapsed && this.collapsed[i] && this.foldEnd[i] > i;
    if (cols && text.length > cols && !folded) {
      var cap = Math.min(text.length, WRAP_MAX_CHARS);
      var from = loc.seg * cols;
      var to = Math.min(cap, from + cols);
      var html = highlight(text, from, to);
      if (to >= cap && text.length > cap) {
        html += '<span class="jv-trunc">+' + fmtInt(text.length - cap) + ' chars, use Copy or Download for the full value</span>';
      }
      return html;
    }

    var suffix = '';
    if (text.length > MAX_ROW_CHARS) {
      suffix = '<span class="jv-trunc">+' + fmtInt(text.length - MAX_ROW_CHARS) + ' chars, use Copy or Download for the full value</span>';
      text = text.slice(0, MAX_ROW_CHARS);
    }

    if (this.collapsed && this.collapsed[i] && this.foldEnd[i] > i) {
      var end = this.foldEnd[i];
      var closing = this.lineText(end).trim();
      var inner = end - i - 1;
      return highlight(text) + '<span class="jv-collapsed" data-line="' + i + '">' + fmtInt(inner) + (inner === 1 ? ' line' : ' lines') + '</span>' + highlight(closing);
    }
    return highlight(text) + suffix;
  };

  OutputModel.prototype.gutterHtml = function (v) {
    var loc = this.locate(v);
    if (loc.seg > 0) {
      return '<span class="num"></span>' + (this.foldable ? '<span class="vv-fold-space"></span>' : '');
    }
    var i = loc.line;
    var num = this.wrapped ? (i === 0 ? '1' : '') : String(i + 1);
    var fold = '';
    if (this.foldable) {
      if (this.foldEnd[i] > i) {
        var closed = this.collapsed[i] === 1;
        fold = '<span class="vv-fold" data-line="' + i + '" title="' + (closed ? 'Expand' : 'Collapse') + '"><i class="fas fa-caret-' + (closed ? 'right' : 'down') + '" aria-hidden="true"></i></span>';
      } else {
        fold = '<span class="vv-fold-space"></span>';
      }
    }
    return '<span class="num">' + num + '</span>' + fold;
  };

  OutputModel.prototype.toggle = function (line) {
    if (!this.collapsed || !(this.foldEnd[line] > line)) return;
    this.collapsed[line] = this.collapsed[line] ? 0 : 1;
    this.rebuild();
  };

  OutputModel.prototype.expandAll = function () {
    if (!this.collapsed) return;
    this.collapsed.fill(0);
    this.rebuild();
  };

  OutputModel.prototype.collapseAll = function () {
    if (!this.collapsed) return;
    var flags = this.collapsed;
    var foldEnd = this.foldEnd;
    var any = false;
    flags[0] = 0;
    for (var i = 1; i < this.rowCount; i++) {
      if (foldEnd[i] > i) {
        flags[i] = 1;
        any = true;
      } else {
        flags[i] = 0;
      }
    }
    if (!any && foldEnd[0] > 0) flags[0] = 1;
    this.rebuild();
  };

  // ---------------------------------------------------------------------------
  // Input editor: CodeMirror (assets/js/vendor/codemirror-json.min.js) draws
  // only the visible lines, so every line stays editable at 1M lines. A plain
  // textarea with the same interface is used if the bundle fails to load.
  // ---------------------------------------------------------------------------

  var outputView = new VirtualView(document.createElement('div'), 'output', 'Formatted JSON output');
  outputView.host.hidden = true;
  els.outputContainer.appendChild(outputView.host);

  function countLines(text) {
    var n = 1;
    var i = text.indexOf('\n');
    while (i !== -1) {
      n++;
      i = text.indexOf('\n', i + 1);
    }
    return n;
  }

  function textareaEditor(ta, opts) {
    var pasting = false;
    ta.addEventListener('paste', function () { pasting = true; });
    ta.addEventListener('input', function () {
      var paste = pasting;
      pasting = false;
      opts.onChange({ paste: paste });
    });
    ta.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        opts.onSubmit();
      }
    });
    return {
      getText: function () { return ta.value; },
      setText: function (text) {
        ta.value = text;
        ta.scrollTop = 0;
        opts.onChange({ paste: false, load: true });
      },
      replaceAll: function (text) {
        var st = ta.scrollTop;
        ta.value = text;
        ta.scrollTop = st;
        opts.onChange({ paste: false });
      },
      length: function () { return ta.value.length; },
      lineCount: function () { return countLines(ta.value); },
      setError: function () {},
      selectAt: function (pos) {
        ta.focus();
        ta.setSelectionRange(pos, Math.min(pos + 1, ta.value.length));
      },
      focus: function () { ta.focus(); }
    };
  }

  var editorOpts = {
    ariaLabel: 'Input JSON',
    lineWrapping: true,
    placeholder: els.input.getAttribute('placeholder') || '',
    onChange: onEditorChange,
    onSubmit: function () { runJob('format'); }
  };

  var editor;
  if (window.JVEditor && els.codeEditor) {
    els.input.hidden = true;
    els.codeEditor.hidden = false;
    editor = window.JVEditor.create(els.codeEditor, editorOpts);
  } else {
    els.input.classList.add('is-fallback');
    editor = textareaEditor(els.input, editorOpts);
  }

  var metaRaf = 0;

  function updateInputMeta() {
    metaRaf = 0;
    var len = editor.length();
    var lines = editor.lineCount();
    els.inputMeta.textContent = len ? fmtInt(lines) + (lines === 1 ? ' line · ' : ' lines · ') + fmtSize(len) : '';
  }

  function onEditorChange(info) {
    if (state.error) clearError();
    if (!metaRaf) metaRaf = requestAnimationFrame(updateInputMeta);
    if (info.paste) {
      setTimeout(function () {
        if (editor.length() && /\S/.test(editor.getText())) runJob('format');
      }, 0);
    }
  }

  function getInputText() {
    return editor.getText();
  }

  // ---------------------------------------------------------------------------
  // Status, errors, and output
  // ---------------------------------------------------------------------------

  function setStatus(kind, text, title) {
    els.status.className = 'jv-status jv-status--' + kind;
    els.status.textContent = text;
    els.status.title = title || text;
  }

  function clearError() {
    state.error = null;
    els.errorBanner.hidden = true;
    if (els.status.classList.contains('jv-status--error')) setStatus('idle', 'Edited, run Validate or Format');
  }

  function showOutputPlaceholder(text) {
    state.output = null;
    outputView.host.hidden = true;
    outputView.model = null;
    els.outputPlaceholder.hidden = false;
    els.outputPlaceholder.textContent = text;
    els.charCount.textContent = '';
    els.expandAllBtn.disabled = true;
    els.collapseAllBtn.disabled = true;
  }

  function showOutput(res) {
    var model = new OutputModel(res);
    state.output = model;
    els.outputPlaceholder.hidden = true;
    outputView.host.hidden = false;
    outputView.setModel(model);
    els.outputLabel.textContent = res.mode === 'minify' ? 'Minified JSON' : 'Formatted JSON';
    els.charCount.textContent = (res.wrapped ? '1 line' : fmtInt(res.lineCount) + ' lines') + ' · ' + fmtSize(res.output.length);
    els.expandAllBtn.disabled = !model.foldable;
    els.collapseAllBtn.disabled = !model.foldable;
    els.wrapBtn.disabled = !!res.wrapped;
    els.wrapBtn.title = res.wrapped ? 'Minified output is already wrapped' : 'Wrap long lines';
  }

  function setWrap(on, persist) {
    outputView.wrap = on;
    outputView.host.classList.toggle('is-wrap', on);
    els.wrapBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) outputView.scroller.scrollLeft = 0;
    if (persist) {
      try { localStorage.setItem('jv-wrap', on ? '1' : '0'); } catch (e) {}
    }
    outputView.refresh();
  }

  function showError(err) {
    state.error = err;
    var loc = err.line ? 'Line ' + fmtInt(err.line) + ', Col ' + fmtInt(err.column) : 'Error';
    setStatus('error', 'Invalid JSON · ' + loc + ': ' + err.message, err.message + (err.nativeMessage && err.nativeMessage !== err.message ? '\nBrowser: ' + err.nativeMessage : ''));
    els.errorBanner.innerHTML = '<span class="loc">' + esc(loc) + '</span><span class="msg">' + esc(err.message) + '</span>';
    els.errorBanner.hidden = false;
    editor.setError(err.offset >= 0 ? err.offset : null);
    if (isMobile() && err.offset >= 0) setTab('input');
  }

  function jumpToError() {
    var err = state.error;
    if (!err || err.offset < 0) return;
    if (isMobile()) setTab('input');
    editor.selectAt(err.offset);
  }

  // ---------------------------------------------------------------------------
  // Worker plumbing. A new job terminates a busy worker so a stale 30 MB parse
  // does not keep burning CPU.
  // ---------------------------------------------------------------------------

  function createWorker() {
    try {
      var w = new Worker(els.page.getAttribute('data-worker-src'));
      w.onmessage = onWorkerMessage;
      w.onerror = function (e) {
        e.preventDefault();
        state.workerBusy = false;
        setStatus('error', 'Processing failed in the browser. Try a smaller file.', e.message);
      };
      return w;
    } catch (err) {
      return null;
    }
  }

  function loadFallbackCore(cb) {
    if (window.JsonValidatorCore) return cb(window.JsonValidatorCore);
    var s = document.createElement('script');
    s.src = els.page.getAttribute('data-worker-src');
    s.onload = function () { cb(window.JsonValidatorCore); };
    document.head.appendChild(s);
  }

  function postJob(job) {
    if (state.worker && state.workerBusy) {
      state.worker.terminate();
      state.worker = null;
    }
    if (!state.worker && !state.fallbackCore) state.worker = createWorker();
    state.workerBusy = true;

    if (state.worker) {
      state.worker.postMessage(job);
      return;
    }
    loadFallbackCore(function (core) {
      state.fallbackCore = core;
      setTimeout(function () {
        core.process(job, function (msg) { onWorkerMessage({ data: msg }); });
      }, 0);
    });
  }

  function runJob(mode) {
    var text = getInputText();
    if (!/\S/.test(text)) {
      setStatus('idle', 'Paste JSON or open a file');
      showOutputPlaceholder('Formatted JSON will appear here');
      if (state.error) clearError();
      editor.focus();
      return;
    }

    var id = ++state.jobId;
    state.jobStart = performance.now();
    state.jobMode = mode;
    state.lastMode = mode;
    setStatus('busy', (mode === 'minify' ? 'Minifying ' : mode === 'validate' ? 'Validating ' : 'Formatting ') + fmtSize(text.length) + '...');

    postJob({
      id: id,
      text: text,
      mode: mode,
      indent: parseInt(els.indentSelect.value, 10) || 2
    });
  }

  function onWorkerMessage(e) {
    var msg = e.data;
    if (msg.id !== state.jobId) return;

    if (msg.type !== 'result') return;

    state.workerBusy = false;
    var elapsed = performance.now() - state.jobStart;
    var mode = state.jobMode;

    if (msg.normalizedText != null) editor.replaceAll(msg.normalizedText);

    if (msg.ok) {
      if (state.error) clearError();
      showOutput(msg);
      var lines = msg.wrapped ? 1 : msg.lineCount;
      setStatus('ok', 'Valid JSON · ' + fmtInt(lines) + (lines === 1 ? ' line' : ' lines') + ' · ' + fmtSize(msg.stats.outputChars) + ' · ' + fmtMs(elapsed));
      trackEvent(mode, 'valid', Math.round(elapsed));
      if (isMobile()) setTab('output');
    } else {
      showOutputPlaceholder('Fix the error in your input to see the formatted output');
      showError(msg.error);
      trackEvent(mode, 'invalid', Math.round(elapsed));
    }
  }

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  function handleCopy() {
    var text = state.output ? state.output.text : getInputText();
    if (!text) return;
    trackEvent('copy', state.output ? 'output' : 'input', text.length);

    var done = function () {
      els.copyBtn.classList.add('copied');
      els.copyBtn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i><span>Copied!</span>';
      setTimeout(function () {
        els.copyBtn.classList.remove('copied');
        els.copyBtn.innerHTML = '<i class="fas fa-copy" aria-hidden="true"></i><span>Copy</span>';
      }, 2000);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        setStatus('error', 'Copy failed. Use Download instead.');
      });
    }
  }

  function handleDownload() {
    var text = state.output ? state.output.text : getInputText();
    if (!text) return;
    var blob = new Blob([text], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = state.output && state.lastMode === 'minify' ? 'minified.json' : 'formatted.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    trackEvent('download', state.lastMode || 'input', text.length);
  }

  function handleClear() {
    trackEvent('clear', 'json_content');
    state.jobId++;
    if (state.worker && state.workerBusy) {
      state.worker.terminate();
      state.worker = null;
      state.workerBusy = false;
    }
    state.error = null;
    els.errorBanner.hidden = true;
    editor.setText('');
    showOutputPlaceholder('Formatted JSON will appear here');
    setStatus('idle', 'Paste JSON or open a file');
    setTab('input');
    editor.focus();
  }

  function handleSample() {
    trackEvent('sample', 'json_sample');
    editor.setText(JSON.stringify(SAMPLE));
    runJob('format');
  }

  function loadText(text, source) {
    trackEvent('load', source, text.length);
    state.error = null;
    els.errorBanner.hidden = true;
    editor.setText(text);
    setTab('input');
    runJob('format');
  }

  function readFile(file) {
    if (!file) return;
    setStatus('busy', 'Reading ' + file.name + ' (' + fmtSize(file.size) + ')...');
    file.text().then(function (text) {
      loadText(text, 'file');
    }, function () {
      setStatus('error', 'Could not read that file.');
    });
  }

  function setTab(which) {
    var input = which === 'input';
    els.tabInput.classList.toggle('is-active', input);
    els.tabOutput.classList.toggle('is-active', !input);
    els.tabInput.setAttribute('aria-selected', input ? 'true' : 'false');
    els.tabOutput.setAttribute('aria-selected', input ? 'false' : 'true');
    els.inputPanel.classList.toggle('is-active', input);
    els.outputPanel.classList.toggle('is-active', !input);
  }

  // ---------------------------------------------------------------------------
  // Resizable split panes (desktop)
  // ---------------------------------------------------------------------------

  function initResizer() {
    var resizing = false;
    var startX = 0;
    var startIn = 0;
    var total = 0;

    function down(x) {
      resizing = true;
      startX = x;
      startIn = els.inputPanel.getBoundingClientRect().width;
      total = startIn + els.outputPanel.getBoundingClientRect().width;
      document.body.classList.add('resizing');
      els.resizer.classList.add('dragging');
    }

    function move(x) {
      if (!resizing) return;
      var w = Math.max(200, Math.min(total - 200, startIn + x - startX));
      var pct = (w / total) * 100;
      els.inputPanel.style.flex = '0 0 ' + pct + '%';
      els.outputPanel.style.flex = '1 1 0';
    }

    function up() {
      if (!resizing) return;
      resizing = false;
      document.body.classList.remove('resizing');
      els.resizer.classList.remove('dragging');
    }

    els.resizer.addEventListener('mousedown', function (e) { down(e.clientX); e.preventDefault(); });
    document.addEventListener('mousemove', function (e) { move(e.clientX); });
    document.addEventListener('mouseup', up);
    els.resizer.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) { down(e.touches[0].clientX); e.preventDefault(); }
    }, { passive: false });
    document.addEventListener('touchmove', function (e) {
      if (resizing && e.touches.length === 1) move(e.touches[0].clientX);
    }, { passive: true });
    document.addEventListener('touchend', up);
  }

  // ---------------------------------------------------------------------------
  // Wiring
  // ---------------------------------------------------------------------------

  function init() {
    els.validateBtn.addEventListener('click', function () { runJob('validate'); });
    els.formatBtn.addEventListener('click', function () { runJob('format'); });
    els.minifyBtn.addEventListener('click', function () { runJob('minify'); });
    els.indentSelect.addEventListener('change', function () {
      if (state.output && state.lastMode !== 'minify') runJob(state.lastMode || 'format');
    });
    els.copyBtn.addEventListener('click', handleCopy);
    els.downloadBtn.addEventListener('click', handleDownload);
    els.clearBtn.addEventListener('click', handleClear);
    els.sampleBtn.addEventListener('click', handleSample);
    els.openBtn.addEventListener('click', function () { els.fileInput.click(); });
    els.fileInput.addEventListener('change', function () {
      readFile(els.fileInput.files[0]);
      els.fileInput.value = '';
    });

    els.status.addEventListener('click', jumpToError);
    els.errorBanner.addEventListener('click', jumpToError);
    els.inputLabel.addEventListener('click', function (e) {
      e.preventDefault();
      editor.focus();
    });

    els.tabInput.addEventListener('click', function () { setTab('input'); });
    els.tabOutput.addEventListener('click', function () { setTab('output'); });

    els.wrapBtn.addEventListener('click', function () {
      setWrap(!outputView.wrap, true);
      trackEvent('wrap', outputView.wrap ? 'on' : 'off');
    });
    try { if (localStorage.getItem('jv-wrap') === '1') setWrap(true, false); } catch (e) {}

    els.expandAllBtn.addEventListener('click', function () {
      if (!state.output) return;
      state.output.expandAll();
      outputView.refresh();
    });
    els.collapseAllBtn.addEventListener('click', function () {
      if (!state.output) return;
      state.output.collapseAll();
      outputView.scroller.scrollTop = 0;
      outputView.refresh();
    });

    function onFoldClick(e) {
      var t = e.target.closest('[data-line]');
      if (!t || !state.output) return;
      state.output.toggle(parseInt(t.getAttribute('data-line'), 10));
      outputView.refresh();
    }
    outputView.gutter.addEventListener('click', onFoldClick);
    outputView.rows.addEventListener('click', onFoldClick);

    var dragDepth = 0;
    els.editorContainer.addEventListener('dragenter', function (e) {
      e.preventDefault();
      dragDepth++;
      els.dropOverlay.hidden = false;
    });
    els.editorContainer.addEventListener('dragover', function (e) { e.preventDefault(); });
    els.editorContainer.addEventListener('dragleave', function () {
      dragDepth = Math.max(0, dragDepth - 1);
      if (!dragDepth) els.dropOverlay.hidden = true;
    });
    els.editorContainer.addEventListener('drop', function (e) {
      dragDepth = 0;
      els.dropOverlay.hidden = true;
      var dt = e.dataTransfer;
      var hasFiles = dt && dt.files && dt.files.length;
      if (!hasFiles && e.defaultPrevented) return;
      e.preventDefault();
      if (hasFiles) readFile(dt.files[0]);
      else if (dt) {
        var text = dt.getData('text/plain');
        if (text) loadText(text, 'drop_text');
      }
    });

    initResizer();
    updateInputMeta();
    trackEvent('tool_load', 'json_validator_tool');
  }

  init();
})();
