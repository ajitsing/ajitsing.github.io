/**
 * Cron Expression Generator & Translator
 * Unified split workbench (JSON-validator layout) — pure vanilla JS, zero dependencies.
 */

(function () {
  'use strict';

  function trackEvent(action, label, value) {
    if (typeof gtag === 'function') {
      gtag('event', action, {
        event_category: 'Cron Tool',
        event_label: label,
        value: value
      });
    }
  }

  const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const QUARTZ_CHARS = /[?LW#]/i;

  const FIELD_META = [
    { key: 'minute', label: 'Minute', range: '0–59', min: 0, max: 59, help: 'Minute of the hour' },
    { key: 'hour', label: 'Hour', range: '0–23', min: 0, max: 23, help: 'Hour of the day (24-hour clock)' },
    { key: 'day', label: 'Day of month', range: '1–31', min: 1, max: 31, help: 'Calendar day of the month' },
    { key: 'month', label: 'Month', range: '1–12', min: 1, max: 12, help: 'Month of the year (1 = Jan, 12 = Dec)' },
    { key: 'weekday', label: 'Weekday', range: '0–6', min: 0, max: 6, help: 'Day of week (0 = Sun, 6 = Sat)' }
  ];

  const SAMPLES = [
    '0 9 * * 1-5',
    '*/5 * * * *',
    '0 2 * * *',
    '0 0 1 * *',
    '0 */6 * * *',
    '0 8-18 * * 1-5',
    '0 0 * * 0'
  ];

  const el = {
    cronInput: document.getElementById('cron-input'),
    resultStatus: document.getElementById('result-status'),
    tzSelect: document.getElementById('tz-select'),
    tzIndicator: document.getElementById('tz-indicator'),
    copyBtn: document.getElementById('copy-btn'),
    shareBtn: document.getElementById('share-btn'),
    sampleBtn: document.getElementById('sample-btn'),
    resetBtn: document.getElementById('reset-btn'),
    fieldButtons: document.querySelectorAll('.cron-field'),
    fieldHintText: document.getElementById('field-hint-text'),
    builderSelects: [
      document.getElementById('minute-select'),
      document.getElementById('hour-select'),
      document.getElementById('day-select'),
      document.getElementById('month-select'),
      document.getElementById('weekday-select')
    ],
    presetBtns: document.querySelectorAll('.cron-preset-btn'),
    humanReadable: document.getElementById('human-readable'),
    nextRuns: document.getElementById('next-runs'),
    snippetTabs: document.querySelectorAll('.cron-snippet-tab'),
    snippetCode: document.getElementById('cron-snippet'),
    copySnippetBtn: document.getElementById('copy-snippet-btn'),
    exampleRows: document.querySelectorAll('.example-row'),
    filterBtns: document.querySelectorAll('.cron-filter-btn'),
    mobileTabs: document.querySelectorAll('.tw-tab'),
    inputPanel: document.getElementById('input-panel'),
    outputPanel: document.getElementById('output-panel'),
    editorPanels: document.getElementById('editor-panels'),
    panelResizer: document.getElementById('panel-resizer')
  };

  let activeFieldIndex = 1;
  let activeSnippet = 'crontab';
  let sampleCursor = 0;

  // ==========================================================================
  // Parsing & Validation
  // ==========================================================================

  function parseCron(expression) {
    const parts = expression.trim().split(/\s+/).filter(Boolean);
    if (parts.length !== 5) return null;
    return {
      minute: parts[0],
      hour: parts[1],
      day: parts[2],
      month: parts[3],
      weekday: parts[4]
    };
  }

  function isValidField(value, min, max) {
    if (value === '*') return true;

    if (value.includes(',')) {
      return value.split(',').every(v => v.length > 0 && isValidField(v, min, max));
    }

    if (value.includes('/')) {
      const parts = value.split('/');
      if (parts.length !== 2) return false;
      const [range, step] = parts;
      if (range !== '*' && !isValidField(range, min, max)) return false;
      if (!/^\d+$/.test(step)) return false;
      const stepNum = parseInt(step, 10);
      return stepNum > 0;
    }

    if (value.includes('-')) {
      const parts = value.split('-');
      if (parts.length !== 2) return false;
      if (!/^\d+$/.test(parts[0]) || !/^\d+$/.test(parts[1])) return false;
      const start = parseInt(parts[0], 10);
      const end = parseInt(parts[1], 10);
      return start >= min && end <= max && start <= end;
    }

    if (!/^\d+$/.test(value)) return false;
    const num = parseInt(value, 10);
    return num >= min && num <= max;
  }

  function hasQuartzChars(value) {
    return QUARTZ_CHARS.test(value);
  }

  function detectQuartzFields(parsed) {
    if (!parsed) return null;
    const quartzFields = {};
    let found = false;
    FIELD_META.forEach(meta => {
      if (hasQuartzChars(parsed[meta.key])) {
        quartzFields[meta.key] = true;
        found = true;
      }
    });
    return found ? quartzFields : null;
  }

  function validateCron(parsed) {
    if (!parsed) {
      return { valid: false, errorField: null, message: 'Cron expression must have 5 space-separated fields' };
    }
    for (let i = 0; i < FIELD_META.length; i++) {
      const meta = FIELD_META[i];
      if (!isValidField(parsed[meta.key], meta.min, meta.max)) {
        return {
          valid: false,
          errorField: meta.key,
          message: `Invalid ${meta.label.toLowerCase()} "${parsed[meta.key]}" (expected ${meta.range})`
        };
      }
    }
    return { valid: true, errorField: null, message: '' };
  }

  // ==========================================================================
  // Human-Readable Translation
  // ==========================================================================

  function parseFieldValues(value) {
    if (value === '*') return [];
    const values = [];
    value.split(',').forEach(part => {
      if (part.includes('-')) {
        const [start, end] = part.split('-').map(Number);
        for (let i = start; i <= end; i++) values.push(i);
      } else if (part.includes('/')) {
        const [, step] = part.split('/');
        values.push(parseInt(step, 10));
      } else {
        values.push(parseInt(part, 10));
      }
    });
    return values;
  }

  function formatTime(hour, minute) {
    const h = hour % 12 || 12;
    const ampm = hour < 12 ? 'AM' : 'PM';
    const m = String(minute).padStart(2, '0');
    return `${h}:${m} ${ampm}`;
  }

  function describeTime(minute, hour) {
    if (minute === '*' && hour === '*') return 'Every minute';

    if (minute.startsWith('*/') && hour === '*') {
      return `Every ${minute.split('/')[1]} minutes`;
    }

    if (minute === '*' && hour !== '*') {
      const hourVal = parseFieldValues(hour);
      if (hourVal.length === 1) {
        const h = hourVal[0] % 12 || 12;
        const ampm = hourVal[0] < 12 ? 'AM' : 'PM';
        return `Every minute from ${h}:00–${h}:59 ${ampm}`;
      }
      return `Every minute during hours ${hour}`;
    }

    if (minute !== '*' && hour === '*') {
      return minute === '0' ? 'Every hour on the hour' : `Every hour at minute ${minute}`;
    }

    if (minute !== '*' && hour.startsWith('*/')) {
      const interval = hour.split('/')[1];
      return minute === '0'
        ? `Every ${interval} hours`
        : `Every ${interval} hours at minute ${minute}`;
    }

    if (minute !== '*' && hour !== '*') {
      const hourVal = parseFieldValues(hour);
      const minVal = parseFieldValues(minute);
      if (hourVal.length === 1 && minVal.length === 1) {
        return `At ${formatTime(hourVal[0], minVal[0])}`;
      }
      if (minVal.length === 1 && hour.includes('-') && !hour.includes(',')) {
        const [startH, endH] = hour.split('-').map(Number);
        return `Every hour from ${formatTime(startH, minVal[0])} to ${formatTime(endH, minVal[0])}`;
      }
      if (minVal.length === 1) {
        return `At ${hourVal.map(h => formatTime(h, minVal[0])).join(', ')}`;
      }
    }

    return `At minute ${minute}, hour ${hour}`;
  }

  function describeDayOfMonth(day) {
    const values = parseFieldValues(day);
    if (values.length === 1) return `on day ${values[0]}`;
    return `on days ${values.join(', ')}`;
  }

  function describeMonth(month) {
    if (month.startsWith('*/')) return `every ${month.split('/')[1]} months`;
    const values = parseFieldValues(month);
    const names = values.map(m => MONTHS[m - 1]).filter(Boolean);
    if (names.length === 1) return `in ${names[0]}`;
    return `in ${names.join(', ')}`;
  }

  function describeDayOfWeek(weekday) {
    const parts = weekday.split(',');
    const daysList = [];

    parts.forEach(part => {
      part = part.trim();
      if (part.includes('-')) {
        const [start, end] = part.split('-').map(Number);
        if (start === 1 && end === 5) daysList.push('Mon-Fri');
        else if (start === 0 && end === 6) daysList.push('every day');
        else daysList.push(`${WEEKDAYS[start]}-${WEEKDAYS[end]}`);
      } else {
        const dayNum = parseInt(part, 10);
        if (!isNaN(dayNum) && WEEKDAYS[dayNum]) daysList.push(WEEKDAYS[dayNum]);
      }
    });

    if (daysList.length === 0) return `on weekday ${weekday}`;
    if (daysList.length === 1) {
      if (daysList[0] === 'Mon-Fri') return 'Monday through Friday';
      return `on ${daysList[0]}`;
    }
    return `on ${daysList.join(', ')}`;
  }

  function toHumanReadable(parsed) {
    if (!parsed) return 'Invalid expression';
    const parts = [describeTime(parsed.minute, parsed.hour)];
    if (parsed.day !== '*') parts.push(describeDayOfMonth(parsed.day));
    if (parsed.month !== '*') parts.push(describeMonth(parsed.month));
    if (parsed.weekday !== '*') parts.push(describeDayOfWeek(parsed.weekday));
    return parts.join(', ');
  }

  // ==========================================================================
  // Next 5 Runs Calculator (Local & UTC)
  // ==========================================================================

  function matchesField(value, field) {
    if (field === '*') return true;
    if (field.includes(',')) {
      return field.split(',').some(v => matchesField(value, v));
    }
    if (field.includes('/')) {
      const [range, step] = field.split('/');
      const stepNum = parseInt(step, 10);
      if (range === '*') return value % stepNum === 0;
      if (range.includes('-')) {
        const [start, end] = range.split('-').map(Number);
        return value >= start && value <= end && (value - start) % stepNum === 0;
      }
      const start = parseInt(range, 10);
      return value >= start && (value - start) % stepNum === 0;
    }
    if (field.includes('-')) {
      const [start, end] = field.split('-').map(Number);
      return value >= start && value <= end;
    }
    return value === parseInt(field, 10);
  }

  function matchesCron(date, parsed, useUtc) {
    const min = useUtc ? date.getUTCMinutes() : date.getMinutes();
    const hour = useUtc ? date.getUTCHours() : date.getHours();
    const day = useUtc ? date.getUTCDate() : date.getDate();
    const month = (useUtc ? date.getUTCMonth() : date.getMonth()) + 1;
    const weekday = useUtc ? date.getUTCDay() : date.getDay();

    if (!matchesField(min, parsed.minute)) return false;
    if (!matchesField(hour, parsed.hour)) return false;
    if (!matchesField(month, parsed.month)) return false;

    const dayWild = parsed.day === '*';
    const dowWild = parsed.weekday === '*';
    if (dayWild && dowWild) return true;
    if (dayWild) return matchesField(weekday, parsed.weekday);
    if (dowWild) return matchesField(day, parsed.day);
    return matchesField(day, parsed.day) || matchesField(weekday, parsed.weekday);
  }

  function getNextRuns(parsed, count, useUtc) {
    if (!parsed) return [];
    const runs = [];
    const current = new Date();
    current.setSeconds(0, 0);
    current.setMinutes(current.getMinutes() + 1);

    const maxIterations = 525600;
    for (let i = 0; i < maxIterations && runs.length < count; i++) {
      if (matchesCron(current, parsed, useUtc)) {
        runs.push(new Date(current));
      }
      current.setMinutes(current.getMinutes() + 1);
    }
    return runs;
  }

  function formatRunDate(date, useUtc) {
    const options = {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    };
    if (useUtc) options.timeZone = 'UTC';
    const formatted = date.toLocaleString('en-US', options);
    return useUtc ? `${formatted} UTC` : formatted;
  }

  // ==========================================================================
  // Snippets
  // ==========================================================================

  function formatSnippet(expression, target) {
    const expr = expression || '* * * * *';
    if (target === 'k8s') {
      return `apiVersion: batch/v1\nkind: CronJob\nspec:\n  schedule: "${expr}"\n  concurrencyPolicy: Forbid`;
    }
    if (target === 'github') {
      return `on:\n  schedule:\n    - cron: '${expr}' # runs in UTC`;
    }
    return `${expr} /path/to/script.sh >> /var/log/myjob.log 2>&1`;
  }

  // ==========================================================================
  // UI Rendering & Bidirectional Builder Sync
  // ==========================================================================

  function updateFieldHint(index) {
    activeFieldIndex = index;
    const meta = FIELD_META[index];
    el.fieldButtons.forEach((btn, i) => {
      btn.classList.toggle('is-selected', i === index);
    });
    if (el.fieldHintText && meta) {
      el.fieldHintText.innerHTML = `<strong>${meta.label} (${meta.range}):</strong> ${meta.help}`;
    }
  }

  function syncBuilderSelects(parsed) {
    if (!parsed) return;
    FIELD_META.forEach((meta, idx) => {
      const select = el.builderSelects[idx];
      if (!select) return;
      const val = parsed[meta.key];
      const existingCustom = select.querySelector('option[data-custom="true"]');
      const hasOption = Array.from(select.options).some(opt => !opt.dataset.custom && opt.value === val);

      if (hasOption) {
        if (existingCustom) existingCustom.remove();
        select.value = val;
      } else {
        let customOpt = existingCustom;
        if (!customOpt) {
          customOpt = document.createElement('option');
          customOpt.dataset.custom = 'true';
          select.appendChild(customOpt);
        }
        customOpt.value = val;
        customOpt.textContent = `Custom (${val})`;
        select.value = val;
      }
    });
  }

  function updateBreakdown(parsed, quartzFields, errorField) {
    FIELD_META.forEach(meta => {
      const btn = document.querySelector(`.cron-field[data-field="${meta.key}"]`);
      if (!btn) return;
      const valEl = btn.querySelector('.field-value');
      btn.classList.remove('quartz-highlight', 'is-error');

      if (parsed && parsed[meta.key]) {
        valEl.textContent = parsed[meta.key];
        if (quartzFields && quartzFields[meta.key]) {
          btn.classList.add('quartz-highlight');
        } else if (errorField === meta.key) {
          btn.classList.add('is-error');
        }
      } else {
        valEl.textContent = '*';
      }
    });
  }

  function buildQuartzSuggestion(inputVal, reason) {
    return '<span class="quartz-suggestion">' +
      '<i class="fas fa-info-circle" aria-hidden="true"></i> ' +
      'This looks like a <strong>Quartz Scheduler</strong> expression (' + reason + '). ' +
      '<a href="/tools/quartz-scheduler/?expr=' + encodeURIComponent(inputVal) +
      '" class="quartz-link" onclick="' +
      "if(typeof gtag==='function'){gtag('event','cross_tool_switch',{'event_category':'Cron Tool','event_label':'to_quartz_from_suggestion'})}" +
      '">Open in Quartz Scheduler Cron Tool &rarr;</a>' +
      '</span>';
  }

  function setStatus(kind, text) {
    if (!el.resultStatus) return;
    el.resultStatus.className = 'tw-status tw-status--' + kind;
    el.resultStatus.textContent = text;
  }

  function render() {
    const raw = el.cronInput.value.trim();
    const useUtc = el.tzSelect && el.tzSelect.value === 'utc';
    if (el.tzIndicator) {
      el.tzIndicator.textContent = useUtc ? 'UTC' : 'Local time';
    }

    el.presetBtns.forEach(btn => {
      btn.setAttribute('aria-pressed', btn.dataset.preset === raw ? 'true' : 'false');
    });

    if (!raw) {
      updateBreakdown(null, null, null);
      setStatus('idle', 'Enter a 5-field cron expression');
      el.humanReadable.className = 'cron-translation';
      el.humanReadable.textContent = 'Enter a cron expression to translate it to plain English';
      el.nextRuns.innerHTML = '<li class="placeholder">Enter an expression to preview upcoming runs</li>';
      el.snippetCode.textContent = formatSnippet('* * * * *', activeSnippet);
      return;
    }

    const parts = raw.split(/\s+/);
    const parsed = parseCron(raw);
    const quartzFields = detectQuartzFields(parsed);
    const validation = validateCron(parsed);

    let displayParsed = parsed;
    let displayQuartz = quartzFields;
    const is6or7 = !parsed && (parts.length === 6 || parts.length === 7);

    if (is6or7) {
      displayParsed = {
        minute: parts[1],
        hour: parts[2],
        day: parts[3],
        month: parts[4],
        weekday: parts[5] || '*'
      };
      displayQuartz = {};
      const fieldMap = { minute: 1, hour: 2, day: 3, month: 4, weekday: 5 };
      Object.keys(fieldMap).forEach(key => {
        if (hasQuartzChars(parts[fieldMap[key]])) displayQuartz[key] = true;
      });
    }

    updateBreakdown(displayParsed, displayQuartz, validation.errorField);

    if (validation.valid) {
      const description = toHumanReadable(parsed);
      syncBuilderSelects(parsed);
      setStatus('ok', `Valid · ${description}`);
      el.humanReadable.className = 'cron-translation valid';
      el.humanReadable.innerHTML = `<i class="fas fa-check-circle valid-icon" aria-hidden="true"></i>${description}`;
      el.snippetCode.textContent = formatSnippet(raw, activeSnippet);

      const runs = getNextRuns(parsed, 5, useUtc);
      el.nextRuns.innerHTML = '';
      if (runs.length === 0) {
        el.nextRuns.innerHTML = '<li class="placeholder">No runs found in the next year</li>';
      } else {
        runs.forEach((run, idx) => {
          const li = document.createElement('li');
          li.innerHTML =
            `<span><span class="run-index">${idx + 1}.</span>${formatRunDate(run, useUtc)}</span>` +
            (idx === 0 ? '<span class="run-next-tag">Next</span>' : '');
          el.nextRuns.appendChild(li);
        });
      }
      return;
    }

    if (is6or7 || quartzFields) {
      let reason = `${parts.length} fields`;
      if (quartzFields) {
        const chars = [];
        if (raw.includes('?')) chars.push('?');
        if (/L/i.test(raw)) chars.push('L');
        if (/W/i.test(raw)) chars.push('W');
        if (raw.includes('#')) chars.push('#');
        reason = 'uses ' + chars.map(c => `<code>${c}</code>`).join(', ') + ' syntax';
      }
      setStatus('warn', 'Quartz syntax detected');
      el.humanReadable.className = 'cron-translation quartz-info';
      el.humanReadable.innerHTML = buildQuartzSuggestion(raw, reason);
      el.nextRuns.innerHTML = '<li class="placeholder">Use the Quartz Scheduler tool to preview runs</li>';
      el.snippetCode.textContent = formatSnippet(raw, activeSnippet);
      return;
    }

    setStatus('error', validation.message);
    el.humanReadable.className = 'cron-translation error';
    el.humanReadable.textContent = validation.message;
    el.nextRuns.innerHTML = '<li class="placeholder">Fix the expression to preview upcoming runs</li>';
    el.snippetCode.textContent = formatSnippet(raw, activeSnippet);
  }

  // ==========================================================================
  // URL State & Clipboard
  // ==========================================================================

  function getExpressionFromURL() {
    const params = new URLSearchParams(window.location.search);
    const expr = params.get('expr');
    return expr ? decodeURIComponent(expr).replace(/\+/g, ' ') : null;
  }

  function updateURL(expression) {
    const url = new URL(window.location);
    if (!expression || !expression.trim()) {
      url.searchParams.delete('expr');
    } else {
      url.searchParams.set('expr', expression.trim());
    }
    window.history.replaceState({}, '', url);
  }

  function flashButton(btn, successHtml, originalHtml) {
    btn.classList.add('copied');
    btn.innerHTML = successHtml;
    setTimeout(() => {
      btn.classList.remove('copied');
      btn.innerHTML = originalHtml;
    }, 1800);
  }

  // ==========================================================================
  // Panel Resizer (desktop)
  // ==========================================================================

  function initResizer() {
    if (!el.panelResizer || !el.editorPanels || !el.inputPanel || !el.outputPanel) return;
    let dragging = false;

    el.panelResizer.addEventListener('mousedown', (e) => {
      e.preventDefault();
      dragging = true;
      el.panelResizer.classList.add('dragging');
      document.body.classList.add('resizing');
    });

    document.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const rect = el.editorPanels.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(70, Math.max(30, pct));
      el.inputPanel.style.flex = `0 0 ${clamped}%`;
      el.outputPanel.style.flex = '1 1 0';
    });

    document.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      el.panelResizer.classList.remove('dragging');
      document.body.classList.remove('resizing');
    });
  }

  // ==========================================================================
  // Init
  // ==========================================================================

  function init() {
    el.cronInput.addEventListener('input', () => {
      render();
      updateURL(el.cronInput.value);
    });

    if (el.tzSelect) {
      el.tzSelect.addEventListener('change', render);
    }

    el.fieldButtons.forEach((btn, idx) => {
      btn.addEventListener('click', () => updateFieldHint(idx));
    });

    el.builderSelects.forEach((select, idx) => {
      if (!select) return;
      select.addEventListener('change', () => {
        const parts = el.cronInput.value.trim().split(/\s+/).filter(Boolean);
        const normalized = parts.length === 5 ? parts : ['*', '*', '*', '*', '*'];
        normalized[idx] = select.value;
        el.cronInput.value = normalized.join(' ');
        updateFieldHint(idx);
        render();
        updateURL(el.cronInput.value);
        trackEvent('builder_change', FIELD_META[idx].key);
      });
    });

    el.presetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        el.cronInput.value = btn.dataset.preset;
        render();
        updateURL(btn.dataset.preset);
        trackEvent('preset_click', btn.dataset.preset);
      });
    });

    el.snippetTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        activeSnippet = tab.dataset.snippet;
        el.snippetTabs.forEach(t => {
          t.setAttribute('aria-pressed', t === tab ? 'true' : 'false');
        });
        el.snippetCode.textContent = formatSnippet(el.cronInput.value.trim(), activeSnippet);
      });
    });

    if (el.copySnippetBtn) {
      const origSnippetHtml = el.copySnippetBtn.innerHTML;
      el.copySnippetBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(el.snippetCode.textContent).then(() => {
          flashButton(el.copySnippetBtn, '<i class="fas fa-check" aria-hidden="true"></i> Copied', origSnippetHtml);
          trackEvent('copy_snippet', activeSnippet);
        });
      });
    }

    if (el.copyBtn) {
      const origCopyHtml = el.copyBtn.innerHTML;
      el.copyBtn.addEventListener('click', () => {
        const text = el.cronInput.value.trim();
        trackEvent('copy_expression', text);
        navigator.clipboard.writeText(text).then(() => {
          flashButton(el.copyBtn, '<i class="fas fa-check" aria-hidden="true"></i><span>Copied</span>', origCopyHtml);
        });
      });
    }

    if (el.shareBtn) {
      const origShareHtml = el.shareBtn.innerHTML;
      el.shareBtn.addEventListener('click', () => {
        const expression = el.cronInput.value.trim();
        const url = new URL(window.location.origin + window.location.pathname);
        if (expression) url.searchParams.set('expr', expression);
        trackEvent('share_expression', expression);
        navigator.clipboard.writeText(url.toString()).then(() => {
          flashButton(el.shareBtn, '<i class="fas fa-check" aria-hidden="true"></i><span>Link copied</span>', origShareHtml);
        });
      });
    }

    if (el.sampleBtn) {
      el.sampleBtn.addEventListener('click', () => {
        sampleCursor = (sampleCursor + 1) % SAMPLES.length;
        el.cronInput.value = SAMPLES[sampleCursor];
        render();
        updateURL(SAMPLES[sampleCursor]);
      });
    }

    if (el.resetBtn) {
      el.resetBtn.addEventListener('click', () => {
        el.cronInput.value = '* * * * *';
        render();
        updateURL('* * * * *');
      });
    }

    el.exampleRows.forEach(row => {
      row.addEventListener('click', () => {
        const cron = row.dataset.cron;
        el.cronInput.value = cron;
        render();
        updateURL(cron);
        trackEvent('example_click', cron);
        document.getElementById('cron-workbench').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    el.filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.category;
        el.filterBtns.forEach(b => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        el.exampleRows.forEach(row => {
          row.hidden = cat !== 'all' && row.dataset.category !== cat;
        });
      });
    });

    el.mobileTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('aria-controls');
        el.mobileTabs.forEach(t => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        el.inputPanel.classList.toggle('is-active', target === 'input-panel');
        el.outputPanel.classList.toggle('is-active', target === 'output-panel');
      });
    });

    initResizer();
    updateFieldHint(activeFieldIndex);

    const urlExpr = getExpressionFromURL();
    if (urlExpr) {
      el.cronInput.value = urlExpr;
      trackEvent('url_load', urlExpr);
    } else {
      el.cronInput.value = '0 9 * * 1-5';
    }
    render();
    trackEvent('tool_load', 'cron_expression_tool');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
