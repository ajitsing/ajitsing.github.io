(function () {
  'use strict';

  var Auditor = window.SkillAuditor;
  if (!Auditor) return;

  var MAX_LOCAL_FILES = 500;
  var MAX_FILE_READ_BYTES = 4 * 1024 * 1024;

  var els = {
    auditBtn: document.getElementById('audit-btn'),
    openFileBtn: document.getElementById('open-file-btn'),
    openFolderBtn: document.getElementById('open-folder-btn'),
    openZipBtn: document.getElementById('open-zip-btn'),
    fileInput: document.getElementById('file-input'),
    folderInput: document.getElementById('folder-input'),
    zipInput: document.getElementById('zip-input'),
    sampleSelect: document.getElementById('sample-select'),
    copyBtn: document.getElementById('copy-btn'),
    downloadBtn: document.getElementById('download-btn'),
    clearBtn: document.getElementById('clear-btn'),
    status: document.getElementById('result-status'),
    sourceInput: document.getElementById('source-input'),
    fileStrip: document.getElementById('file-strip'),
    inputLabel: document.getElementById('input-label'),
    inputMeta: document.getElementById('input-meta'),
    reportMeta: document.getElementById('report-meta'),
    editorContainer: document.getElementById('editor-container'),
    codeEditor: document.getElementById('code-editor'),
    textarea: document.getElementById('skill-input'),
    dropOverlay: document.getElementById('drop-overlay'),
    reportPlaceholder: document.getElementById('report-placeholder'),
    reportScroll: document.getElementById('report-scroll'),
    tabInput: document.getElementById('tab-input'),
    tabOutput: document.getElementById('tab-output'),
    inputPanel: document.getElementById('input-panel'),
    outputPanel: document.getElementById('output-panel'),
    resizer: document.getElementById('panel-resizer'),
    panels: document.getElementById('editor-panels')
  };

  var state = {
    files: [{ path: 'SKILL.md', content: '', size: 0, isBinary: false, magic: null }],
    activeIndex: 0,
    lastReport: null,
    warnings: [],
    severityFilter: 'all',
    suppressChange: false
  };

  function track(action, label) {
    if (typeof gtag === 'function') {
      gtag('event', action, { event_category: 'Skill Security Auditor', event_label: label || '' });
    }
  }

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtBytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function setStatus(kind, text) {
    els.status.className = 'sa-status sa-status--' + kind;
    els.status.textContent = text;
    els.status.title = text;
  }

  function setActiveTab(which) {
    var isInput = which === 'input';
    els.tabInput.classList.toggle('is-active', isInput);
    els.tabInput.setAttribute('aria-selected', isInput ? 'true' : 'false');
    els.tabOutput.classList.toggle('is-active', !isInput);
    els.tabOutput.setAttribute('aria-selected', !isInput ? 'true' : 'false');
    els.inputPanel.classList.toggle('is-active', isInput);
    els.outputPanel.classList.toggle('is-active', !isInput);
  }

  // -------------------------------------------------------------------------
  // Editor wrapper (CodeMirror 6 via JVEditor, with textarea fallback)
  // -------------------------------------------------------------------------
  function createTextareaEditor(ta, opts) {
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
      },
      length: function () { return ta.value.length; },
      lineCount: function () { return ta.value ? ta.value.split('\n').length : 0; },
      setError: function () {},
      selectAt: function (pos) {
        ta.focus();
        var p = Math.max(0, Math.min(pos, ta.value.length));
        ta.setSelectionRange(p, Math.min(p + 1, ta.value.length));
      },
      focus: function () { ta.focus(); }
    };
  }

  var pasteTimer = 0;
  function onEditorChange(info) {
    if (state.suppressChange) return;
    var active = state.files[state.activeIndex];
    if (!active) {
      active = { path: 'SKILL.md', content: '', size: 0, isBinary: false, magic: null };
      state.files = [active];
      state.activeIndex = 0;
    }
    if (!active.isBinary) {
      active.content = editor.getText();
      active.size = active.content.length;
    }
    updateInputMeta();

    if (info && info.paste) {
      clearTimeout(pasteTimer);
      pasteTimer = setTimeout(function () {
        runAudit('paste');
      }, 120);
    }
  }

  var editor = (function mountEditor() {
    var opts = {
      ariaLabel: 'Skill file content',
      placeholder: els.textarea.getAttribute('placeholder') || '',
      onChange: onEditorChange,
      onSubmit: function () { runAudit('shortcut'); }
    };
    if (window.JVEditor) {
      els.textarea.hidden = true;
      els.codeEditor.hidden = false;
      return window.JVEditor.create(els.codeEditor, opts);
    }
    els.codeEditor.hidden = true;
    els.textarea.hidden = false;
    return createTextareaEditor(els.textarea, opts);
  })();

  function updateInputMeta() {
    var active = state.files[state.activeIndex];
    if (!active) {
      els.inputLabel.textContent = 'SKILL.md';
      els.inputMeta.textContent = '';
      return;
    }
    els.inputLabel.textContent = active.path;
    if (active.isBinary) {
      els.inputMeta.textContent = 'Binary (' + fmtBytes(active.size) + ')';
    } else if (active.content.length > 0) {
      var lines = editor.lineCount();
      els.inputMeta.textContent = lines + (lines === 1 ? ' line' : ' lines') + ' · ' + fmtBytes(active.size);
    } else {
      els.inputMeta.textContent = '';
    }
  }

  function showFile(index) {
    if (index < 0 || index >= state.files.length) return;
    state.activeIndex = index;
    var f = state.files[index];
    state.suppressChange = true;
    if (f.isBinary) {
      editor.setText('[Binary file: ' + f.path + ' (' + fmtBytes(f.size) + ')' + (f.magic ? ' - ' + f.magic : '') + ']');
    } else {
      editor.setText(f.content);
    }
    editor.setError(-1);
    state.suppressChange = false;
    updateInputMeta();
    renderFileStrip();
  }

  function renderFileStrip() {
    if (state.files.length <= 1) {
      els.fileStrip.hidden = true;
      els.fileStrip.innerHTML = '';
      return;
    }
    els.fileStrip.hidden = false;
    var sevByPath = Object.create(null);
    if (state.lastReport && state.lastReport.files) {
      for (var i = 0; i < state.lastReport.files.length; i++) {
        var rf = state.lastReport.files[i];
        sevByPath[rf.path] = rf.maxSeverity || 'clean';
      }
    }
    var html = [];
    for (var j = 0; j < state.files.length; j++) {
      var f = state.files[j];
      var sev = sevByPath[f.path] || 'clean';
      var activeCls = j === state.activeIndex ? ' is-active' : '';
      html.push(
        '<button type="button" class="sa-file-chip' + activeCls + '" data-file-idx="' + j + '" title="' + esc(f.path) + '">' +
        '<span class="sa-file-dot sa-file-dot--' + sev + '"></span>' +
        '<span>' + esc(f.path) + '</span>' +
        '</button>'
      );
    }
    els.fileStrip.innerHTML = html.join('');
  }

  els.fileStrip.addEventListener('click', function (e) {
    var btn = e.target.closest('.sa-file-chip');
    if (!btn) return;
    var idx = parseInt(btn.getAttribute('data-file-idx'), 10);
    if (!isNaN(idx)) showFile(idx);
  });

  // -------------------------------------------------------------------------
  // Run Audit & Render Report
  // -------------------------------------------------------------------------
  function runAudit(trigger) {
    var hasAnyContent = state.files.some(function (f) {
      return f.isBinary || (f.content && f.content.trim().length > 0);
    });
    var sourceVal = els.sourceInput ? els.sourceInput.value.trim() : '';

    if (!hasAnyContent && !sourceVal) {
      state.lastReport = null;
      els.reportPlaceholder.hidden = false;
      els.reportScroll.hidden = true;
      els.reportMeta.textContent = '';
      els.copyBtn.disabled = true;
      els.downloadBtn.disabled = true;
      setStatus('idle', 'Paste SKILL.md or drop a folder / .zip');
      return;
    }

    var report = Auditor.auditFiles(state.files, { source: sourceVal });
    state.lastReport = report;
    state.severityFilter = 'all';

    var countLabel = report.totalFindings === 1 ? '1 finding' : report.totalFindings + ' findings';
    setStatus(report.verdict, report.verdictLabel + ': ' + countLabel + ' (Risk ' + report.score + '/100)');
    els.reportMeta.textContent = report.files.length + (report.files.length === 1 ? ' file' : ' files') + ' scanned';
    els.copyBtn.disabled = false;
    els.downloadBtn.disabled = false;

    renderFileStrip();
    renderReport();

    if (window.innerWidth <= 767 && trigger && trigger !== 'paste') {
      setActiveTab('output');
    }
    track('audit_skill', report.verdict + ':' + report.totalFindings);
  }

  function renderReport() {
    var r = state.lastReport;
    if (!r) return;

    els.reportPlaceholder.hidden = true;
    els.reportScroll.hidden = false;

    var parts = [];

    // Verdict card
    var verdictDesc = r.verdict === 'clean'
      ? 'No static security red flags found. Still read the file before granting shell access.'
      : r.verdict === 'critical'
        ? 'Do not install or run this skill. Critical indicators were detected.'
        : r.verdict === 'high'
          ? 'High-risk patterns found. Inspect every flagged line before letting an agent load this.'
          : 'Minor or hygiene items found. Review the notes below.';

    parts.push(
      '<div class="sa-verdict-card sa-verdict-card--' + r.verdict + '">' +
        '<div class="sa-verdict-main">' +
          '<span class="sa-score-ring" title="Risk score out of 100">' + r.score + '/100</span>' +
          '<div>' +
            '<p class="sa-verdict-title">' + esc(r.verdictLabel) + '</p>' +
            '<p class="sa-verdict-sub">' + esc(verdictDesc) + '</p>' +
          '</div>' +
        '</div>' +
      '</div>'
    );

    // Warnings (e.g. zip caps)
    if (state.warnings.length > 0) {
      parts.push('<div class="sa-warnings">' + state.warnings.map(esc).join('<br>') + '</div>');
    }

    // Filter pills
    var filters = [
      { id: 'all', label: 'All (' + r.totalFindings + ')' },
      { id: 'critical', label: 'Critical (' + r.counts.critical + ')' },
      { id: 'high', label: 'High (' + r.counts.high + ')' },
      { id: 'medium', label: 'Medium (' + r.counts.medium + ')' },
      { id: 'low', label: 'Low (' + r.counts.low + ')' },
      { id: 'info', label: 'Info (' + r.counts.info + ')' }
    ];
    parts.push('<div class="sa-filter-bar" role="group" aria-label="Filter findings by severity">');
    for (var fi = 0; fi < filters.length; fi++) {
      var flt = filters[fi];
      if (flt.id !== 'all' && r.counts[flt.id] === 0) continue;
      var activeCls = state.severityFilter === flt.id ? ' is-active' : '';
      parts.push('<button type="button" class="sa-filter-pill' + activeCls + '" data-sev="' + flt.id + '">' + flt.label + '</button>');
    }
    parts.push('</div>');

    // Findings list
    var visible = r.findings.filter(function (f) {
      return state.severityFilter === 'all' || f.severity === state.severityFilter;
    });

    if (visible.length === 0) {
      parts.push('<div class="sa-empty-clean">No findings match the current filter.</div>');
    } else {
      parts.push('<div class="sa-findings-list">');
      for (var i = 0; i < visible.length; i++) {
        var f = visible[i];
        var fIdx = r.findings.indexOf(f);
        var locLabel = f.file + ':' + f.line;
        parts.push(
          '<article class="sa-finding sa-finding--' + f.severity + '">' +
            '<div class="sa-finding-head">' +
              '<div class="sa-finding-meta">' +
                '<span class="sa-sev sa-sev--' + f.severity + '">' + f.severity + '</span>' +
                '<span class="sa-rule-id">' + esc(f.ruleId) + '</span>' +
              '</div>' +
              '<button type="button" class="sa-finding-jump" data-finding-idx="' + fIdx + '" title="Jump to ' + esc(locLabel) + ' in editor">' + esc(locLabel) + '</button>' +
            '</div>' +
            '<h3 class="sa-finding-title">' + esc(f.title) + '</h3>' +
            (f.snippet ? '<pre class="sa-finding-snippet">' + esc(f.snippet) + '</pre>' : '') +
            '<p class="sa-finding-detail">' + esc(f.detail) + '</p>' +
            '<p class="sa-finding-fix"><strong>Fix:</strong> ' + esc(f.remediation) + '</p>' +
          '</article>'
        );
      }
      parts.push('</div>');
    }

    // Inventory details
    var inv = r.inventory;
    var hasFm = inv.frontMatter && Object.keys(inv.frontMatter).length > 0;
    if (hasFm || inv.urls.length > 0 || inv.commands.length > 0 || r.files.length > 1) {
      parts.push('<details class="sa-inventory">');
      parts.push('<summary>Extracted Inventory (' + r.files.length + ' files, ' + inv.urls.length + ' URLs, ' + inv.commands.length + ' commands)</summary>');
      parts.push('<div class="sa-inventory-body">');

      if (hasFm) {
        parts.push('<h4>SKILL.md Front Matter</h4><ul>');
        var fmKeys = Object.keys(inv.frontMatter);
        for (var k = 0; k < fmKeys.length; k++) {
          parts.push('<li><strong>' + esc(fmKeys[k]) + ':</strong> ' + esc(inv.frontMatter[fmKeys[k]]) + '</li>');
        }
        parts.push('</ul>');
      }

      if (inv.urls.length > 0) {
        parts.push('<h4>URLs Referenced (' + inv.urls.length + ')</h4><ul>');
        for (var u = 0; u < Math.min(inv.urls.length, 25); u++) {
          parts.push('<li>' + esc(inv.urls[u].url) + ' (' + esc(inv.urls[u].file) + ')</li>');
        }
        parts.push('</ul>');
      }

      if (inv.commands.length > 0) {
        parts.push('<h4>Fenced Shell Commands (' + inv.commands.length + ')</h4><ul>');
        for (var c = 0; c < Math.min(inv.commands.length, 20); c++) {
          parts.push('<li>' + esc(inv.commands[c].command) + ' (' + esc(inv.commands[c].file) + ')</li>');
        }
        parts.push('</ul>');
      }

      parts.push('</div></details>');
    }

    els.reportScroll.innerHTML = parts.join('');
  }

  els.reportScroll.addEventListener('click', function (e) {
    var pill = e.target.closest('.sa-filter-pill');
    if (pill) {
      state.severityFilter = pill.getAttribute('data-sev') || 'all';
      renderReport();
      return;
    }

    var jumpBtn = e.target.closest('.sa-finding-jump');
    if (jumpBtn && state.lastReport) {
      var idx = parseInt(jumpBtn.getAttribute('data-finding-idx'), 10);
      var finding = state.lastReport.findings[idx];
      if (!finding) return;
      for (var i = 0; i < state.files.length; i++) {
        if (state.files[i].path === finding.file) {
          if (state.activeIndex !== i) showFile(i);
          if (window.innerWidth <= 767) setActiveTab('input');
          if (!state.files[i].isBinary) {
            editor.setError(finding.pos);
            editor.selectAt(finding.pos);
          }
          break;
        }
      }
    }
  });

  // -------------------------------------------------------------------------
  // File, Folder & ZIP Loading (100% client-side)
  // -------------------------------------------------------------------------
  async function readBrowserFile(file, relPath) {
    var path = (relPath || file.webkitRelativePath || file.name).replace(/\\/g, '/').replace(/^\/+/, '');
    if (file.size > MAX_FILE_READ_BYTES) {
      return {
        path: path,
        content: '',
        size: file.size,
        isBinary: true,
        magic: 'Large file (' + fmtBytes(file.size) + ')'
      };
    }
    var buf = await file.arrayBuffer();
    var bytes = new Uint8Array(buf);
    var magic = null;
    if (bytes.length >= 4) {
      if (bytes[0] === 0x4d && bytes[1] === 0x5a) magic = 'PE/Windows executable (MZ)';
      else if (bytes[0] === 0x7f && bytes[1] === 0x45 && bytes[2] === 0x4c && bytes[3] === 0x46) magic = 'ELF binary';
      else if (bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) magic = 'ZIP archive';
    }
    var hasNull = false;
    var checkLen = Math.min(bytes.length, 4096);
    for (var i = 0; i < checkLen; i++) {
      if (bytes[i] === 0) { hasNull = true; break; }
    }
    var isBinary = !!magic || hasNull || /\.(exe|dll|bin|so|dylib|node|wasm|png|jpg|jpeg|gif|webp|pdf|ico)$/i.test(path);
    var content = isBinary ? '' : new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    return {
      path: path,
      content: content,
      size: file.size,
      isBinary: isBinary,
      magic: magic
    };
  }

  function pickDefaultActiveFile(files) {
    for (var i = 0; i < files.length; i++) {
      if (/(^|\/)skill\.md$/i.test(files[i].path)) return i;
    }
    for (var j = 0; j < files.length; j++) {
      if (!files[j].isBinary) return j;
    }
    return 0;
  }

  async function loadZipFile(file) {
    setStatus('busy', 'Unpacking ' + file.name + ' locally...');
    try {
      var buf = await file.arrayBuffer();
      var parsed = await Auditor.parseZip(buf);
      if (parsed.files.length === 0) {
        setStatus('review', 'ZIP archive contains no files');
        return;
      }
      state.files = parsed.files;
      state.warnings = parsed.warnings || [];
      showFile(pickDefaultActiveFile(state.files));
      runAudit('zip');
      track('load_zip', String(state.files.length));
    } catch (err) {
      setStatus('critical', 'ZIP error: ' + err.message);
    }
  }

  async function loadFileList(fileList, sourceLabel) {
    if (!fileList || fileList.length === 0) return;
    if (fileList.length === 1 && /\.zip$/i.test(fileList[0].name)) {
      await loadZipFile(fileList[0]);
      return;
    }
    setStatus('busy', 'Reading ' + fileList.length + ' file(s) locally...');
    var loaded = [];
    var warnings = [];
    for (var i = 0; i < fileList.length; i++) {
      var f = fileList[i];
      var rel = f.webkitRelativePath || f.name;
      if (/(^|\/)\.git\//.test(rel)) continue;
      if (loaded.length >= MAX_LOCAL_FILES) {
        warnings.push('Loaded first ' + MAX_LOCAL_FILES + ' files. Remaining files were skipped.');
        break;
      }
      loaded.push(await readBrowserFile(f, rel));
    }
    if (loaded.length === 0) {
      setStatus('idle', 'No readable files found');
      return;
    }
    state.files = loaded;
    state.warnings = warnings;
    showFile(pickDefaultActiveFile(state.files));
    runAudit(sourceLabel || 'file');
    track('load_' + (sourceLabel || 'file'), String(loaded.length));
  }

  function traverseEntry(entry, prefix, out) {
    return new Promise(function (resolve) {
      if (out.length >= MAX_LOCAL_FILES) { resolve(); return; }
      if (entry.isFile) {
        var relPath = prefix ? prefix + '/' + entry.name : entry.name;
        if (/(^|\/)\.git\//.test(relPath)) { resolve(); return; }
        entry.file(function (file) {
          out.push({ file: file, relPath: relPath });
          resolve();
        }, function () { resolve(); });
      } else if (entry.isDirectory) {
        if (entry.name === '.git') { resolve(); return; }
        var reader = entry.createReader();
        var nextPrefix = prefix ? prefix + '/' + entry.name : entry.name;
        var readBatch = function () {
          reader.readEntries(function (entries) {
            if (!entries || entries.length === 0) { resolve(); return; }
            Promise.all(entries.map(function (ent) {
              return traverseEntry(ent, nextPrefix, out);
            })).then(readBatch);
          }, function () { resolve(); });
        };
        readBatch();
      } else {
        resolve();
      }
    });
  }

  // -------------------------------------------------------------------------
  // Toolbar & Drag-and-Drop bindings
  // -------------------------------------------------------------------------
  els.auditBtn.addEventListener('click', function () { runAudit('button'); });

  els.openFileBtn.addEventListener('click', function () { els.fileInput.click(); });
  els.openFolderBtn.addEventListener('click', function () { els.folderInput.click(); });
  els.openZipBtn.addEventListener('click', function () { els.zipInput.click(); });

  els.fileInput.addEventListener('change', function () {
    loadFileList(els.fileInput.files, 'file');
    els.fileInput.value = '';
  });

  els.folderInput.addEventListener('change', function () {
    loadFileList(els.folderInput.files, 'folder');
    els.folderInput.value = '';
  });

  els.zipInput.addEventListener('change', function () {
    if (els.zipInput.files && els.zipInput.files[0]) {
      loadZipFile(els.zipInput.files[0]);
    }
    els.zipInput.value = '';
  });

  els.sampleSelect.addEventListener('change', function () {
    var key = els.sampleSelect.value;
    if (!key || !Auditor.SAMPLES[key]) return;
    var sample = Auditor.SAMPLES[key];
    state.files = sample.files.map(function (f) {
      return { path: f.path, content: f.content, size: f.content.length, isBinary: false, magic: null };
    });
    state.warnings = [];
    if (els.sourceInput) els.sourceInput.value = sample.source || '';
    showFile(0);
    runAudit('sample');
    els.sampleSelect.value = '';
    track('load_sample', key);
  });

  if (els.sourceInput) {
    els.sourceInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        runAudit('source');
      }
    });
  }

  els.copyBtn.addEventListener('click', function () {
    if (!state.lastReport) return;
    var md = Auditor.formatMarkdownReport(state.lastReport);
    navigator.clipboard.writeText(md).then(function () {
      var span = els.copyBtn.querySelector('span');
      var orig = span ? span.textContent : 'Copy';
      els.copyBtn.classList.add('copied');
      if (span) span.textContent = 'Copied!';
      setTimeout(function () {
        els.copyBtn.classList.remove('copied');
        if (span) span.textContent = orig;
      }, 1500);
      track('copy_report', state.lastReport.verdict);
    });
  });

  els.downloadBtn.addEventListener('click', function () {
    if (!state.lastReport) return;
    var blob = new Blob([JSON.stringify(state.lastReport, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'skill-security-audit-report.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    track('download_report', state.lastReport.verdict);
  });

  els.clearBtn.addEventListener('click', function () {
    state.files = [{ path: 'SKILL.md', content: '', size: 0, isBinary: false, magic: null }];
    state.activeIndex = 0;
    state.lastReport = null;
    state.warnings = [];
    if (els.sourceInput) els.sourceInput.value = '';
    showFile(0);
    els.reportPlaceholder.hidden = false;
    els.reportScroll.hidden = true;
    els.reportMeta.textContent = '';
    els.copyBtn.disabled = true;
    els.downloadBtn.disabled = true;
    setStatus('idle', 'Paste SKILL.md or drop a folder / .zip');
    setActiveTab('input');
    editor.focus();
  });

  // Drag and drop (files, folders, or .zip)
  var dragDepth = 0;
  els.editorContainer.addEventListener('dragenter', function (e) {
    if (!e.dataTransfer || !e.dataTransfer.types || e.dataTransfer.types.indexOf('Files') === -1) return;
    dragDepth++;
    els.dropOverlay.hidden = false;
  });
  els.editorContainer.addEventListener('dragover', function (e) {
    if (e.dataTransfer && e.dataTransfer.types && e.dataTransfer.types.indexOf('Files') !== -1) {
      e.preventDefault();
    }
  });
  els.editorContainer.addEventListener('dragleave', function () {
    dragDepth--;
    if (dragDepth <= 0) { dragDepth = 0; els.dropOverlay.hidden = true; }
  });
  els.editorContainer.addEventListener('drop', async function (e) {
    e.preventDefault();
    dragDepth = 0;
    els.dropOverlay.hidden = true;
    var items = e.dataTransfer && e.dataTransfer.items;
    if (items && items.length > 0 && typeof items[0].webkitGetAsEntry === 'function') {
      var collected = [];
      var entries = [];
      for (var i = 0; i < items.length; i++) {
        var ent = items[i].webkitGetAsEntry();
        if (ent) entries.push(ent);
      }
      if (entries.length === 1 && entries[0].isFile && /\.zip$/i.test(entries[0].name)) {
        entries[0].file(function (file) { loadZipFile(file); });
        return;
      }
      setStatus('busy', 'Scanning dropped files locally...');
      for (var j = 0; j < entries.length; j++) {
        await traverseEntry(entries[j], '', collected);
      }
      if (collected.length > 0) {
        var loaded = [];
        for (var k = 0; k < collected.length; k++) {
          loaded.push(await readBrowserFile(collected[k].file, collected[k].relPath));
        }
        state.files = loaded;
        state.warnings = [];
        showFile(pickDefaultActiveFile(state.files));
        runAudit('drop');
        track('drop_files', String(loaded.length));
        return;
      }
    }
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      loadFileList(e.dataTransfer.files, 'drop');
    }
  });

  // Mobile tabs
  els.tabInput.addEventListener('click', function () { setActiveTab('input'); });
  els.tabOutput.addEventListener('click', function () { setActiveTab('output'); });

  // Panel resizer
  (function initResizer() {
    if (!els.resizer || !els.panels) return;
    var dragging = false;
    els.resizer.addEventListener('mousedown', function (e) {
      e.preventDefault();
      dragging = true;
      els.resizer.classList.add('dragging');
      document.body.classList.add('resizing');
    });
    document.addEventListener('mousemove', function (e) {
      if (!dragging) return;
      var rect = els.panels.getBoundingClientRect();
      var pct = ((e.clientX - rect.left) / rect.width) * 100;
      pct = Math.max(25, Math.min(75, pct));
      els.inputPanel.style.flex = '0 0 ' + pct + '%';
      els.outputPanel.style.flex = '1 1 0';
    });
    document.addEventListener('mouseup', function () {
      if (!dragging) return;
      dragging = false;
      els.resizer.classList.remove('dragging');
      document.body.classList.remove('resizing');
    });
  })();
})();
