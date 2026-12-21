(function () {
  'use strict';

  var ROW_H = 20;
  var PAD = 8;
  var MAX_SCROLL_PX = 12000000;
  var MAX_LINES = 1000000;
  var MAX_FILE = 32 * 1024 * 1024;
  var EQ = 0;
  var DEL = 1;
  var INS = 2;
  var CHG = 3;

  var page = document.getElementById('diff-page');
  var els = {
    compare: document.getElementById('compare-btn'),
    swap: document.getElementById('swap-btn'),
    sample: document.getElementById('sample-btn'),
    copy: document.getElementById('copy-btn'),
    download: document.getElementById('download-btn'),
    clear: document.getElementById('clear-btn'),
    prev: document.getElementById('prev-btn'),
    next: document.getElementById('next-btn'),
    status: document.getElementById('result-status'),
    editors: document.getElementById('editors'),
    view: document.getElementById('diff-view'),
    tabInput: document.getElementById('tab-input'),
    tabSbs: document.getElementById('tab-sbs'),
    tabInline: document.getElementById('tab-inline')
  };

  var state = {
    view: 'input',
    diffView: 'sbs',
    ops: null,
    added: 0,
    removed: 0,
    unchanged: 0,
    epoch: 0,
    job: 0,
    busy: false
  };

  function track(action, label) {
    if (typeof gtag === 'function') {
      gtag('event', action, { event_category: 'Text Diff', event_label: label || '' });
    }
  }

  function fmtInt(n) {
    return n.toLocaleString('en-US');
  }

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function countLines(text) {
    if (!text) return 0;
    var n = 1;
    var i = text.indexOf('\n');
    while (i !== -1) { n++; i = text.indexOf('\n', i + 1); }
    return n;
  }

  function setStatus(kind, text, title) {
    els.status.className = 'td-status td-status--' + kind;
    els.status.textContent = text;
    els.status.title = title || text;
  }

  function readOps(flat) {
    var out = [];
    for (var i = 0; i < flat.length; i += 4) {
      out.push({ t: flat[i], a: flat[i + 1], b: flat[i + 2], len: flat[i + 3] });
    }
    return out;
  }

  function bisect(prefix, row) {
    var lo = 0;
    var hi = prefix.length - 1;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (prefix[mid] > row) hi = mid;
      else lo = mid + 1;
    }
    return lo;
  }

  // -------------------------------------------------------------------------
  // Editors
  // -------------------------------------------------------------------------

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
      length: function () { return ta.value.length; },
      lineCount: function () { return Math.max(1, countLines(ta.value)); },
      focus: function () { ta.focus(); }
    };
  }

  function mountEditor(which, onChange) {
    var cmEl = document.getElementById(which + '-cm');
    var ta = document.getElementById(which + '-text');
    var opts = {
      ariaLabel: which === 'original' ? 'Original text' : 'Modified text',
      placeholder: ta.getAttribute('placeholder') || '',
      onChange: onChange,
      onSubmit: function () { compare(); }
    };
    if (window.JVEditor) {
      ta.hidden = true;
      cmEl.hidden = false;
      return window.JVEditor.create(cmEl, opts);
    }
    cmEl.hidden = true;
    ta.hidden = false;
    ta.classList.add('td-fallback');
    return textareaEditor(ta, opts);
  }

  function lineOf(editor, index) {
    if (editor.view) {
      var doc = editor.view.state.doc;
      if (index < 0 || index >= doc.lines) return '';
      return doc.line(index + 1).text;
    }
    var lines = editor.getText().split('\n');
    return lines[index] || '';
  }

  var metaRaf = 0;
  function updateMeta() {
    metaRaf = 0;
    ['original', 'modified'].forEach(function (which) {
      var editor = editors[which];
      var el = document.getElementById(which + '-meta');
      var lines = editor.lineCount();
      var len = editor.length();
      el.textContent = len ? fmtInt(lines) + (lines === 1 ? ' line' : ' lines') : '';
    });
  }

  function onEditorChange(info) {
    if (!metaRaf) metaRaf = requestAnimationFrame(updateMeta);
    state.epoch++;
    if (state.ops) {
      state.ops = null;
      setStatus('idle', 'Edited. Compare again');
      updateNav();
      if (state.view !== 'input') setView('input');
    }
    if (!info.load && info.paste) {
      setTimeout(function () {
        if (editors.original.getText() && editors.modified.getText()) compare();
      }, 0);
    }
  }

  var editors = {
    original: mountEditor('original', onEditorChange),
    modified: mountEditor('modified', onEditorChange)
  };

  function bindDrop(which) {
    var wrap = document.getElementById(which + '-wrap');
    var overlay = wrap.querySelector('.drop-overlay');
    var depth = 0;
    wrap.addEventListener('dragenter', function (e) {
      if (!e.dataTransfer || !e.dataTransfer.types || e.dataTransfer.types.indexOf('Files') === -1) return;
      depth++;
      overlay.hidden = false;
    });
    wrap.addEventListener('dragover', function (e) {
      if (e.dataTransfer && e.dataTransfer.types && e.dataTransfer.types.indexOf('Files') !== -1) e.preventDefault();
    });
    wrap.addEventListener('dragleave', function () {
      depth--;
      if (depth <= 0) { depth = 0; overlay.hidden = true; }
    });
    wrap.addEventListener('drop', function (e) {
      depth = 0;
      overlay.hidden = true;
      if (!e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return;
      e.preventDefault();
      e.stopPropagation();
      loadFile(e.dataTransfer.files[0], editors[which]);
    }, true);
  }

  function loadFile(file, editor) {
    if (file.size > MAX_FILE) {
      setStatus('error', 'That file is over 32 MB');
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var text = String(reader.result || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
      editor.setText(text);
      editor.focus();
      if (editors.original.length() && editors.modified.length()) compare();
    };
    reader.readAsText(file);
  }

  bindDrop('original');
  bindDrop('modified');

  // -------------------------------------------------------------------------
  // Diff view
  // -------------------------------------------------------------------------

  function DiffView(host) {
    this.host = host;
    this.ops = [];
    this.mode = 'sbs';
    this.wrapCols = 0;
    this.charW = 0;
    this.slotEnd = new Uint32Array(0);
    this.visEnd = null;
    this.total = 0;
    this.visualTotal = 0;
    this.changes = [];
    this.changeAt = 0;
    this.rowEls = [];
    this.raf = 0;
    this.canvasH = -1;
    this.charCache = new Map();

    this.scroller = document.createElement('div');
    this.scroller.className = 'td-scroller';
    this.scroller.tabIndex = 0;
    this.scroller.setAttribute('role', 'region');
    this.scroller.setAttribute('aria-label', 'Diff result');
    this.canvas = document.createElement('div');
    this.canvas.className = 'td-canvas';
    this.rowsEl = document.createElement('div');
    this.rowsEl.className = 'td-rows';
    this.canvas.appendChild(this.rowsEl);
    this.scroller.appendChild(this.canvas);
    this.emptyEl = document.createElement('p');
    this.emptyEl.className = 'td-empty';
    this.emptyEl.textContent = 'Paste text on both sides and click Compare';
    host.appendChild(this.scroller);
    host.appendChild(this.emptyEl);

    var self = this;
    this.scroller.addEventListener('scroll', function () { self.schedule(); }, { passive: true });
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(function () { self.schedule(); }).observe(this.scroller);
    }
  }

  DiffView.prototype.schedule = function () {
    if (this.raf) return;
    var self = this;
    this.raf = requestAnimationFrame(function () {
      self.raf = 0;
      self.render();
    });
  };

  DiffView.prototype.lineA = function (i) { return lineOf(editors.original, i); };
  DiffView.prototype.lineB = function (i) { return lineOf(editors.modified, i); };

  DiffView.prototype.setOps = function (ops, mode) {
    this.ops = ops || [];
    this.mode = mode;
    this.charCache.clear();
    this.host.classList.toggle('is-inline', mode === 'inline');
    this.rebuild();
    this.scroller.scrollTop = 0;
    this.render();
  };

  DiffView.prototype.setMode = function (mode) {
    if (this.mode === mode) return;
    var slot = this.topSlot();
    this.mode = mode;
    this.host.classList.toggle('is-inline', mode === 'inline');
    this.rebuild();
    this.scrollToSlot(slot);
  };

  DiffView.prototype.slotLen = function (op) {
    return (op.t === CHG && this.mode === 'inline') ? op.len * 2 : op.len;
  };

  DiffView.prototype.rebuild = function () {
    var n = this.ops.length;
    this.slotEnd = new Uint32Array(n);
    this.changes = [];
    var acc = 0;
    for (var i = 0; i < n; i++) {
      if (this.ops[i].t !== EQ) this.changes.push(acc);
      acc += this.slotLen(this.ops[i]);
      this.slotEnd[i] = acc;
    }
    this.total = acc;
    this.visEnd = null;
    this.visualTotal = acc;
    this.emptyEl.hidden = acc > 0;
    this.scroller.hidden = acc === 0;
    if (!acc) this.emptyEl.textContent = 'Paste text on both sides and click Compare';
  };

  DiffView.prototype.locate = function (slot) {
    var i = bisect(this.slotEnd, slot);
    var op = this.ops[i];
    var off = slot - (i ? this.slotEnd[i - 1] : 0);
    if (op.t === EQ) return { kind: 'eq', a: op.a + off, b: op.b + off };
    if (op.t === DEL) return { kind: 'del', a: op.a + off };
    if (op.t === INS) return { kind: 'ins', b: op.b + off };
    if (this.mode === 'inline') {
      var line = off >> 1;
      if ((off & 1) === 0) return { kind: 'del', a: op.a + line, b: op.b + line, chg: true };
      return { kind: 'ins', a: op.a + line, b: op.b + line, chg: true };
    }
    return { kind: 'chg', a: op.a + off, b: op.b + off };
  };

  DiffView.prototype.measureCols = function () {
    if (this.host.hidden) return -1;
    var width = this.scroller.clientWidth;
    if (!width) return -1;
    if (!this.charW) {
      var probe = document.createElement('span');
      probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:13px/20px ' + getComputedStyle(this.rowsEl).fontFamily;
      probe.textContent = new Array(101).join('0');
      this.rowsEl.appendChild(probe);
      this.charW = probe.getBoundingClientRect().width / 100 || 7.8;
      this.rowsEl.removeChild(probe);
    }
    var side = this.mode === 'inline' ? width : width / 2;
    return Math.max(20, Math.floor((side - 92) / this.charW));
  };

  function segsOf(text, cols) {
    if (!cols || text.length <= cols) return 1;
    return Math.ceil(text.length / cols);
  }

  DiffView.prototype.slotSegs = function (slot, cols) {
    var info = this.locate(slot);
    if (info.kind === 'chg') return Math.max(segsOf(this.lineA(info.a), cols), segsOf(this.lineB(info.b), cols));
    if (info.kind === 'ins') return segsOf(this.lineB(info.b), cols);
    return segsOf(this.lineA(info.a), cols);
  };

  DiffView.prototype.ensureWrap = function () {
    var cols = this.measureCols();
    if (cols < 0) return;
    if (cols === this.wrapCols && (cols === 0 || this.visEnd)) return;
    var visual = this.total ? this.topVisual() : 0;
    this.wrapCols = cols;
    if (!cols || !this.total) {
      this.visEnd = null;
      this.visualTotal = this.total;
    } else {
      var vis = new Uint32Array(this.total);
      var acc = 0;
      for (var s = 0; s < this.total; s++) {
        acc += this.slotSegs(s, cols);
        vis[s] = acc;
      }
      this.visEnd = vis;
      this.visualTotal = acc;
    }
    this.clearKeys();
    if (this.total) {
      var m = this.metrics();
      this.scroller.scrollTop = Math.max(0, Math.min(m.maxSt, (PAD + visual * ROW_H) / m.ratio));
    }
  };

  DiffView.prototype.metrics = function () {
    var vh = this.scroller.clientHeight || 0;
    var total = this.visualTotal;
    var contentPx = total * ROW_H + PAD * 2;
    var virtPx = Math.min(contentPx, MAX_SCROLL_PX);
    var maxSt = Math.max(0, virtPx - vh);
    var realMax = Math.max(0, contentPx - vh);
    return { vh: vh, total: total, virtPx: virtPx, maxSt: maxSt, ratio: maxSt > 0 ? realMax / maxSt : 1 };
  };

  DiffView.prototype.visualOf = function (slot) {
    if (!this.visEnd) return slot;
    return slot ? this.visEnd[slot - 1] : 0;
  };

  DiffView.prototype.slotOfVisual = function (v) {
    if (!this.visEnd) return v;
    if (v >= this.visualTotal) return this.total;
    return bisect(this.visEnd, v);
  };

  DiffView.prototype.topVisual = function () {
    var m = this.metrics();
    var st = Math.min(this.scroller.scrollTop, m.maxSt);
    return Math.floor((st * m.ratio) / ROW_H);
  };

  DiffView.prototype.topSlot = function () {
    return this.slotOfVisual(this.topVisual());
  };

  // The change on screen: the first one at or below the top row, or the last
  // one still visible when the file ends before that change can sit at the top.
  DiffView.prototype.currentChangeIndex = function () {
    var list = this.changes;
    if (!list.length) return -1;
    var top = this.topVisual();
    var m = this.metrics();
    var bottom = top + Math.max(1, Math.ceil((m.vh || ROW_H) / ROW_H));
    var lastBefore = -1;
    for (var i = 0; i < list.length; i++) {
      var v = this.visualOf(list[i]);
      if (v < top) { lastBefore = i; continue; }
      if (v < bottom) return i;
      return lastBefore >= 0 ? lastBefore : i;
    }
    return lastBefore >= 0 ? lastBefore : 0;
  };

  DiffView.prototype.scrollToSlot = function (slot) {
    var m = this.metrics();
    var visual = this.visualOf(Math.max(0, slot));
    var target = PAD + visual * ROW_H;
    this.scroller.scrollTop = Math.max(0, Math.min(m.maxSt, target / m.ratio));
    this.render();
  };

  DiffView.prototype.stepChange = function (dir) {
    var list = this.changes;
    if (!list.length) return;
    var next = this.currentChangeIndex() + dir;
    if (next < 0 || next >= list.length) return;
    this.scrollToSlot(list[next]);
    updateNav();
  };

  DiffView.prototype.clearKeys = function () {
    for (var i = 0; i < this.rowEls.length; i++) this.rowEls[i]._key = '';
  };

  DiffView.prototype.charTypes = function (aIndex, bIndex) {
    var key = aIndex + ':' + bIndex;
    if (this.charCache.has(key)) return this.charCache.get(key);
    var oldStr = this.lineA(aIndex);
    var newStr = this.lineB(bIndex);
    var value = null;
    if (oldStr.length <= 400 && newStr.length <= 400) {
      var n = oldStr.length;
      var m = newStr.length;
      var W = m + 1;
      var dp = new Uint16Array((n + 1) * W);
      var i, j;
      for (i = 1; i <= n; i++) {
        var code = oldStr.charCodeAt(i - 1);
        for (j = 1; j <= m; j++) {
          if (code === newStr.charCodeAt(j - 1)) dp[i * W + j] = dp[(i - 1) * W + (j - 1)] + 1;
          else dp[i * W + j] = Math.max(dp[(i - 1) * W + j], dp[i * W + (j - 1)]);
        }
      }
      var ot = new Array(n);
      var nt = new Array(m);
      i = n;
      j = m;
      while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && oldStr.charCodeAt(i - 1) === newStr.charCodeAt(j - 1)) {
          ot[i - 1] = 'e';
          nt[j - 1] = 'e';
          i--;
          j--;
        } else if (j > 0 && (i === 0 || dp[i * W + (j - 1)] >= dp[(i - 1) * W + j])) {
          nt[j - 1] = 'a';
          j--;
        } else {
          ot[i - 1] = 'd';
          i--;
        }
      }
      value = { old: ot, neu: nt };
    }
    if (this.charCache.size > 400) this.charCache.clear();
    this.charCache.set(key, value);
    return value;
  };

  function paintSlice(text, types, from, to, markClass) {
    if (from >= text.length) return '';
    var end = Math.min(text.length, to);
    var html = '';
    var i = from;
    while (i < end) {
      var t = types ? types[i] : 'e';
      var j = i + 1;
      while (j < end && (types ? types[j] : 'e') === t) j++;
      var chunk = esc(text.slice(i, j));
      if (t !== 'e' && markClass) html += '<span class="' + markClass + '">' + chunk + '</span>';
      else html += chunk;
      i = j;
    }
    return html;
  }

  function cellHtml(kind, lineNo, text, types, seg, cols) {
    var from = 0;
    var to = text.length;
    var cont = false;
    if (cols) {
      from = seg * cols;
      to = from + cols;
      cont = seg > 0;
      if (from >= text.length) kind = 'empty';
    }
    var mark = kind === 'del' ? '-' : (kind === 'add' ? '+' : (kind === 'empty' ? '' : ' '));
    var num = cont || kind === 'empty' || lineNo == null ? '' : String(lineNo + 1);
    var body = kind === 'empty' ? '' : paintSlice(text, types, from, to, kind === 'del' ? 'char-del' : (kind === 'add' ? 'char-add' : ''));
    return '<div class="td-cell td-cell--' + (kind === 'add' ? 'add' : kind === 'del' ? 'del' : kind === 'empty' ? 'empty' : 'eq') + '">' +
      '<span class="td-num">' + num + '</span><span class="td-mark">' + mark + '</span><span class="td-text">' + body + '</span></div>';
  }

  DiffView.prototype.rowHtml = function (slot, seg) {
    var info = this.locate(slot);
    var cols = this.wrapCols;
    if (info.chg && this.mode === 'inline') {
      var inlineTypes = this.charTypes(info.a, info.b);
      if (info.kind === 'del') return cellHtml('del', info.a, this.lineA(info.a), inlineTypes && inlineTypes.old, seg, cols);
      return cellHtml('add', info.b, this.lineB(info.b), inlineTypes && inlineTypes.neu, seg, cols);
    }
    if (info.kind === 'chg') {
      var types = this.charTypes(info.a, info.b);
      var left = cellHtml('del', info.a, this.lineA(info.a), types && types.old, seg, cols);
      var right = cellHtml('add', info.b, this.lineB(info.b), types && types.neu, seg, cols);
      return this.mode === 'inline' ? left : left + right;
    }
    if (info.kind === 'del') {
      var del = cellHtml('del', info.a, this.lineA(info.a), null, seg, cols);
      return this.mode === 'inline' ? del : del + cellHtml('empty', null, '', null, 0, 0);
    }
    if (info.kind === 'ins') {
      var add = cellHtml('add', info.b, this.lineB(info.b), null, seg, cols);
      return this.mode === 'inline' ? add : cellHtml('empty', null, '', null, 0, 0) + add;
    }
    var text = this.lineA(info.a);
    var eq = cellHtml('eq', info.a, text, null, seg, cols);
    if (this.mode === 'inline') return eq;
    return eq + cellHtml('eq', info.b, text, null, seg, cols);
  };

  DiffView.prototype.render = function () {
    if (this.host.hidden) return;
    this.ensureWrap();
    if (!this.total) return;
    var m = this.metrics();
    if (this.canvasH !== m.virtPx) {
      this.canvas.style.height = m.virtPx + 'px';
      this.canvasH = m.virtPx;
    }
    var st = Math.min(this.scroller.scrollTop, m.maxSt);
    var realTop = st * m.ratio;
    var first = Math.max(0, Math.floor((realTop - PAD) / ROW_H));
    var offset = PAD + first * ROW_H - realTop;
    var need = Math.ceil((m.vh || 400) / ROW_H) + 2;
    while (this.rowEls.length < need) {
      var row = document.createElement('div');
      row.className = 'td-row';
      this.rowsEl.appendChild(row);
      this.rowEls.push(row);
    }
    this.rowsEl.style.transform = 'translate3d(0,' + (st + offset) + 'px,0)';
    for (var k = 0; k < this.rowEls.length; k++) {
      var el = this.rowEls[k];
      var v = first + k;
      if (k >= need || v >= m.total) {
        el.hidden = true;
        el._key = '';
        continue;
      }
      el.hidden = false;
      var slot, seg;
      if (this.visEnd) {
        slot = bisect(this.visEnd, v);
        seg = v - (slot ? this.visEnd[slot - 1] : 0);
      } else {
        slot = v;
        seg = 0;
      }
      var key = this.mode + ':' + this.wrapCols + ':' + slot + ':' + seg;
      if (el._key !== key) {
        el._key = key;
        el.innerHTML = this.rowHtml(slot, seg);
      }
    }
    updateNav();
  };

  var diffView = new DiffView(els.view);

  function updateNav() {
    var n = state.ops ? diffView.changes.length : 0;
    var idx = n ? diffView.currentChangeIndex() : -1;
    els.prev.disabled = n === 0 || idx <= 0;
    els.next.disabled = n === 0 || idx >= n - 1;
  }

  function showEmpty() {
    state.ops = null;
    state.added = state.removed = state.unchanged = 0;
    diffView.setOps([], state.diffView);
    setStatus('idle', 'Paste text on both sides, then Compare');
    updateNav();
    setView('input');
  }

  function applyResult(res) {
    state.ops = readOps(res.ops);
    state.added = res.added;
    state.removed = res.removed;
    state.unchanged = res.unchanged;
    diffView.setOps(state.ops, state.diffView);
    updateNav();
    if (!res.added && !res.removed) {
      setStatus('ok', 'No differences');
    } else {
      var label = fmtInt(res.added) + ' added, ' + fmtInt(res.removed) + ' removed, ' + fmtInt(res.unchanged) + ' unchanged';
      setStatus('ok', label, res.ms ? label + ' (' + res.ms + ' ms)' : label);
      setView(state.diffView);
      // Wait until the diff pane is visible, then land on the first edit.
      requestAnimationFrame(function () {
        if (diffView.changes.length) diffView.scrollToSlot(diffView.changes[0]);
        updateNav();
      });
    }
  }

  // -------------------------------------------------------------------------
  // Compare
  // -------------------------------------------------------------------------

  var worker = null;
  try {
    worker = new Worker(page.getAttribute('data-worker-src'));
  } catch (e) {
    worker = null;
  }

  if (worker) {
    worker.onmessage = function (e) {
      var data = e.data || {};
      if (data.id !== state.job) return;
      state.busy = false;
      els.compare.disabled = false;
      if (data.epoch !== state.epoch) return;
      if (data.error) {
        setStatus('error', data.error);
        return;
      }
      applyResult(data);
      track('compare', data.added + '/' + data.removed);
    };
    worker.onerror = function () {
      state.busy = false;
      els.compare.disabled = false;
      setStatus('error', 'Could not compare these texts');
    };
  }

  function compare() {
    var a = editors.original.getText();
    var b = editors.modified.getText();
    if (!a && !b) {
      showEmpty();
      return;
    }
    if (editors.original.lineCount() > MAX_LINES || editors.modified.lineCount() > MAX_LINES) {
      setStatus('error', 'Each side can be up to 1 million lines.');
      return;
    }
    if (a === b) {
      var n = countLines(a);
      applyResult({ ops: Int32Array.of(EQ, 0, 0, n), added: 0, removed: 0, unchanged: n, ms: 0 });
      track('compare', 'identical');
      return;
    }
    if (!worker) {
      setStatus('error', 'Compare needs a browser that can run a Web Worker');
      return;
    }
    state.busy = true;
    els.compare.disabled = true;
    setStatus('busy', 'Comparing...');
    var id = ++state.job;
    worker.postMessage({ id: id, epoch: state.epoch, a: a, b: b });
  }

  // -------------------------------------------------------------------------
  // Unified diff for copy and download
  // -------------------------------------------------------------------------

  function buildPatch() {
    var ops = state.ops;
    if (!ops || !ops.length) return '';
    if (state.added + state.removed > 80000) return null;
    var CONTEXT = 3;
    var out = ['--- original', '+++ modified'];
    var i = 0;
    while (i < ops.length) {
      if (ops[i].t === EQ) { i++; continue; }
      var start = i;
      var end = i;
      while (end + 1 < ops.length) {
        var nxt = ops[end + 1];
        if (nxt.t !== EQ) { end++; continue; }
        if (nxt.len <= CONTEXT * 2 && end + 2 < ops.length && ops[end + 2].t !== EQ) { end += 2; continue; }
        break;
      }
      var preOp = start > 0 && ops[start - 1].t === EQ ? ops[start - 1] : null;
      var postOp = end + 1 < ops.length && ops[end + 1].t === EQ ? ops[end + 1] : null;
      var pre = preOp ? Math.min(CONTEXT, preOp.len) : 0;
      var post = postOp ? Math.min(CONTEXT, postOp.len) : 0;
      var body = [];
      var aCount = 0;
      var bCount = 0;
      var aStart = null;
      var bStart = null;
      function note(ai, bi) {
        if (aStart == null) aStart = ai;
        if (bStart == null) bStart = bi;
      }
      var k;
      if (pre) {
        var from = preOp.len - pre;
        for (k = 0; k < pre; k++) {
          note(preOp.a + from + k, preOp.b + from + k);
          body.push(' ' + lineOf(editors.original, preOp.a + from + k));
          aCount++;
          bCount++;
        }
      }
      for (var o = start; o <= end; o++) {
        var op = ops[o];
        if (op.t === EQ || op.t === DEL || op.t === CHG) {
          var mark = op.t === EQ ? ' ' : '-';
          var count = op.t === CHG ? op.len : op.len;
          for (k = 0; k < count; k++) {
            if (op.t === INS) break;
            note(op.a + k, op.b);
            if (op.t !== INS) {
              body.push(mark + lineOf(editors.original, op.a + k));
              aCount++;
              if (op.t === EQ) bCount++;
            }
          }
        }
        if (op.t === INS || op.t === CHG) {
          for (k = 0; k < op.len; k++) {
            note(op.a, op.b + k);
            body.push('+' + lineOf(editors.modified, op.b + k));
            bCount++;
          }
        }
      }
      if (post) {
        for (k = 0; k < post; k++) {
          note(postOp.a + k, postOp.b + k);
          body.push(' ' + lineOf(editors.original, postOp.a + k));
          aCount++;
          bCount++;
        }
      }
      out.push('@@ -' + ((aStart || 0) + 1) + ',' + aCount + ' +' + ((bStart || 0) + 1) + ',' + bCount + ' @@');
      Array.prototype.push.apply(out, body);
      i = end + 1;
    }
    return out.join('\n') + '\n';
  }

  // -------------------------------------------------------------------------
  // View switching and actions
  // -------------------------------------------------------------------------

  function setView(name) {
    state.view = name;
    if (name === 'sbs' || name === 'inline') state.diffView = name;
    els.tabInput.classList.toggle('is-active', name === 'input');
    els.tabSbs.classList.toggle('is-active', name === 'sbs');
    els.tabInline.classList.toggle('is-active', name === 'inline');
    els.tabInput.setAttribute('aria-selected', name === 'input' ? 'true' : 'false');
    els.tabSbs.setAttribute('aria-selected', name === 'sbs' ? 'true' : 'false');
    els.tabInline.setAttribute('aria-selected', name === 'inline' ? 'true' : 'false');
    els.editors.hidden = name !== 'input';
    els.view.hidden = name === 'input';
    if (name === 'input') {
      if (editors.original.view) editors.original.view.requestMeasure();
      if (editors.modified.view) editors.modified.view.requestMeasure();
    } else if (state.ops) {
      diffView.setMode(name);
      diffView.schedule();
    }
    try { localStorage.setItem('td-view', state.diffView); } catch (e) { /* ignore */ }
  }

  els.tabInput.addEventListener('click', function () { setView('input'); });
  els.tabSbs.addEventListener('click', function () {
    if (!state.ops) compare();
    else setView('sbs');
  });
  els.tabInline.addEventListener('click', function () {
    if (!state.ops) compare();
    else setView('inline');
  });

  els.compare.addEventListener('click', function () { compare(); });
  els.prev.addEventListener('click', function () {
    if (state.view === 'input') setView(state.diffView);
    diffView.stepChange(-1);
  });
  els.next.addEventListener('click', function () {
    if (state.view === 'input') setView(state.diffView);
    diffView.stepChange(1);
  });

  els.swap.addEventListener('click', function () {
    var a = editors.original.getText();
    var b = editors.modified.getText();
    editors.original.setText(b);
    editors.modified.setText(a);
    track('swap');
    if (a || b) compare();
  });

  els.clear.addEventListener('click', function () {
    state.epoch++;
    editors.original.setText('');
    editors.modified.setText('');
    showEmpty();
  });

  els.sample.addEventListener('click', function () {
    editors.original.setText(
      'function greet(name) {\n' +
      '  console.log("Hello, " + name);\n' +
      '  return true;\n' +
      '}\n\n' +
      'const result = greet("World");\n' +
      'console.log(result);'
    );
    editors.modified.setText(
      'function greet(name, greeting) {\n' +
      '  greeting = greeting || "Hello";\n' +
      '  console.log(greeting + ", " + name + "!");\n' +
      '  return { success: true, name: name };\n' +
      '}\n\n' +
      'const result = greet("World", "Hi");\n' +
      'console.log(result.success);'
    );
    track('sample');
    compare();
  });

  function patchOrWarn() {
    if (!state.ops) {
      setStatus('idle', 'Compare first');
      return null;
    }
    var text = buildPatch();
    if (text == null) {
      setStatus('error', 'This diff is too large to copy');
      return null;
    }
    return text;
  }

  els.copy.addEventListener('click', function () {
    var text = patchOrWarn();
    if (text == null) return;
    var done = function () {
      els.copy.classList.add('copied');
      var prev = els.copy.innerHTML;
      els.copy.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i><span>Copied</span>';
      setTimeout(function () {
        els.copy.classList.remove('copied');
        els.copy.innerHTML = prev;
      }, 1200);
      track('copy');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { setStatus('error', 'Could not copy the diff'); });
    }
  });

  els.download.addEventListener('click', function () {
    var text = patchOrWarn();
    if (!text) return;
    var blob = new Blob([text], { type: 'text/plain' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'diff.patch';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    track('download');
  });

  ['original', 'modified'].forEach(function (which) {
    document.getElementById('open-' + which).addEventListener('click', function () {
      document.getElementById('file-' + which).click();
    });
    document.getElementById('file-' + which).addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (file) loadFile(file, editors[which]);
    });
  });

  try {
    var saved = localStorage.getItem('td-view');
    if (saved === 'inline' || saved === 'sbs') state.diffView = saved;
  } catch (e) { /* ignore */ }

  updateMeta();
  updateNav();
  setStatus('idle', 'Paste text on both sides, then Compare');
})();
