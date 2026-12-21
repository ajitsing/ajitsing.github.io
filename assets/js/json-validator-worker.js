(function (root) {
  'use strict';

  var INVISIBLE_RE = /[\u00a0\u2000-\u200a\ufeff]/;
  var INVISIBLE_RE_G = /[\u00a0\u2000-\u200a\ufeff]/g;
  var MINIFY_WRAP = 200;
  var INPUT_WRAP = 1000;

  function now() {
    return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  }

  function normalize(text) {
    if (!INVISIBLE_RE.test(text)) return text;
    return text.replace(INVISIBLE_RE_G, function (c) {
      return c === '\ufeff' ? '' : ' ';
    });
  }

  // Splits text into display rows. Lines longer than wrapAt become several rows.
  // rowStarts has rowCount + 1 entries; the last one is text.length + 1 so that
  // rowEnd(r) = rowStarts[r + 1] - 1 for the final row as well.
  function buildRows(text, wrapAt, withRowLine) {
    var len = text.length;
    var rowCount = 0;
    var pos = 0;
    var nl;

    while (true) {
      nl = text.indexOf('\n', pos);
      var end = nl === -1 ? len : nl;
      var lineLen = end - pos;
      rowCount += lineLen > wrapAt ? Math.ceil(lineLen / wrapAt) : 1;
      if (nl === -1) break;
      pos = nl + 1;
    }

    var rowStarts = new Uint32Array(rowCount + 1);
    var rowLine = withRowLine ? new Uint32Array(rowCount) : null;
    var r = 0;
    var line = 0;
    pos = 0;

    while (true) {
      nl = text.indexOf('\n', pos);
      var stop = nl === -1 ? len : nl;
      if (stop - pos > wrapAt) {
        for (var s = pos; s < stop; s += wrapAt) {
          rowStarts[r] = s;
          if (rowLine) rowLine[r] = line;
          r++;
        }
      } else {
        rowStarts[r] = pos;
        if (rowLine) rowLine[r] = line;
        r++;
      }
      if (nl === -1) break;
      pos = nl + 1;
      line++;
    }
    rowStarts[rowCount] = len + 1;

    return { rowStarts: rowStarts, rowLine: rowLine, rowCount: rowCount, lineCount: line + 1 };
  }

  // Maps each line that opens a block ({ or [ at end of line) to the line holding
  // its matching closer. Only valid for JSON.stringify output with indentation.
  function buildFolds(text, rowStarts, rowCount) {
    var foldEnd = new Int32Array(rowCount);
    var stack = [];
    var hasFolds = false;
    for (var i = 0; i < rowCount; i++) {
      foldEnd[i] = -1;
      var start = rowStarts[i];
      var end = rowStarts[i + 1] - 2;
      if (end < start) continue;
      var first = start;
      while (first <= end && text.charCodeAt(first) === 32) first++;
      var fc = text.charCodeAt(first);
      if ((fc === 125 || fc === 93) && stack.length) {
        foldEnd[stack.pop()] = i;
      }
      var lc = text.charCodeAt(end);
      if (lc === 123 || lc === 91) {
        stack.push(i);
        hasFolds = true;
      }
    }
    return hasFolds ? foldEnd : null;
  }

  function offsetToLineCol(text, offset) {
    var line = 1;
    var lastNl = -1;
    var idx = text.indexOf('\n');
    while (idx !== -1 && idx < offset) {
      line++;
      lastNl = idx;
      idx = text.indexOf('\n', idx + 1);
    }
    return { line: line, column: offset - lastNl };
  }

  function describeChar(text, i) {
    if (i >= text.length) return 'end of input';
    var ch = text.charAt(i);
    if (ch === '\n') return 'a line break';
    if (ch === '\t') return 'a tab';
    return "'" + ch + "'";
  }

  // Strict RFC 8259 scanner used only after JSON.parse fails, so every browser
  // reports the same line, column, and wording.
  function scanForError(text) {
    var n = text.length;
    var i = 0;
    var stack = [];
    var c;
    var EXPECT_VALUE = 0;
    var EXPECT_VALUE_OR_CLOSE = 1;
    var AFTER_VALUE = 2;
    var EXPECT_KEY_OR_CLOSE = 3;
    var EXPECT_KEY = 4;
    var state = EXPECT_VALUE;

    function fail(at, message) {
      return { offset: Math.min(at, n), message: message };
    }

    function skipWs() {
      while (i < n) {
        c = text.charCodeAt(i);
        if (c === 32 || c === 10 || c === 13 || c === 9) i++;
        else break;
      }
    }

    function scanString() {
      var start = i;
      i++;
      while (i < n) {
        c = text.charCodeAt(i);
        if (c === 34) { i++; return null; }
        if (c === 92) {
          var e = text.charCodeAt(i + 1);
          if (e === 34 || e === 92 || e === 47 || e === 98 || e === 102 || e === 110 || e === 114 || e === 116) {
            i += 2;
            continue;
          }
          if (e === 117) {
            if (!/^[0-9a-fA-F]{4}$/.test(text.substr(i + 2, 4))) return fail(i, 'Invalid \\u escape in string, expected 4 hex digits');
            i += 6;
            continue;
          }
          return fail(i, 'Invalid escape sequence in string');
        }
        if (c < 32) return fail(i, 'Unescaped control character in string (use \\n or \\t)');
        i++;
      }
      return fail(start, 'Unterminated string, missing closing double quote');
    }

    function digits() {
      var s = i;
      while (i < n) {
        c = text.charCodeAt(i);
        if (c >= 48 && c <= 57) i++;
        else break;
      }
      return i - s;
    }

    function scanNumber() {
      var start = i;
      if (text.charCodeAt(i) === 45) i++;
      c = text.charCodeAt(i);
      if (c === 48) {
        i++;
        c = text.charCodeAt(i);
        if (c >= 48 && c <= 57) return fail(start, 'Numbers cannot have leading zeros');
      } else if (c >= 49 && c <= 57) {
        digits();
      } else {
        return fail(i, 'Invalid number');
      }
      if (text.charCodeAt(i) === 46) {
        i++;
        if (!digits()) return fail(i, 'Expected a digit after the decimal point');
      }
      c = text.charCodeAt(i);
      if (c === 101 || c === 69) {
        i++;
        c = text.charCodeAt(i);
        if (c === 43 || c === 45) i++;
        if (!digits()) return fail(i, 'Expected a digit in the exponent');
      }
      return null;
    }

    function scanValue() {
      c = text.charCodeAt(i);
      if (c === 123) { stack.push(123); i++; state = EXPECT_KEY_OR_CLOSE; return null; }
      if (c === 91) { stack.push(91); i++; state = EXPECT_VALUE_OR_CLOSE; return null; }
      var err = null;
      if (c === 34) {
        err = scanString();
      } else if (c === 45 || (c >= 48 && c <= 57)) {
        err = scanNumber();
      } else if (text.startsWith('true', i)) {
        i += 4;
      } else if (text.startsWith('false', i)) {
        i += 5;
      } else if (text.startsWith('null', i)) {
        i += 4;
      } else if (c === 39) {
        return fail(i, 'Strings must use double quotes, not single quotes');
      } else if (c === 47) {
        return fail(i, 'Comments are not allowed in JSON');
      } else if (text.startsWith('undefined', i) || text.startsWith('NaN', i) || text.startsWith('Infinity', i)) {
        return fail(i, 'Unsupported value, use null or a number instead');
      } else {
        return fail(i, 'Unexpected ' + describeChar(text, i) + ', expected a value');
      }
      if (err) return err;
      state = AFTER_VALUE;
      return null;
    }

    while (true) {
      skipWs();
      if (i >= n) break;
      c = text.charCodeAt(i);
      var err;

      if (state === EXPECT_VALUE || state === EXPECT_VALUE_OR_CLOSE) {
        if (c === 93) {
          if (state === EXPECT_VALUE_OR_CLOSE) {
            stack.pop();
            i++;
            state = AFTER_VALUE;
            continue;
          }
          if (stack.length && stack[stack.length - 1] === 91) return fail(i, "Trailing comma before ']'");
        }
        err = scanValue();
        if (err) return err;
        continue;
      }

      if (state === AFTER_VALUE) {
        if (!stack.length) return fail(i, 'Unexpected ' + describeChar(text, i) + ' after the end of the JSON value');
        var top = stack[stack.length - 1];
        if (c === 44) {
          i++;
          state = top === 123 ? EXPECT_KEY : EXPECT_VALUE;
          continue;
        }
        if ((top === 123 && c === 125) || (top === 91 && c === 93)) {
          stack.pop();
          i++;
          continue;
        }
        if (top === 123) {
          return fail(i, c === 34 ? "Missing comma between properties" : "Expected ',' or '}' after property value");
        }
        return fail(i, (c === 34 || c === 123 || c === 91 || (c >= 48 && c <= 57)) ? 'Missing comma between array items' : "Expected ',' or ']' after array item");
      }

      if (state === EXPECT_KEY_OR_CLOSE && c === 125) {
        stack.pop();
        i++;
        state = AFTER_VALUE;
        continue;
      }

      if (c !== 34) {
        if (c === 125) return fail(i, "Trailing comma before '}'");
        if (c === 39) return fail(i, 'Property names must use double quotes, not single quotes');
        if (c === 47) return fail(i, 'Comments are not allowed in JSON');
        return fail(i, 'Property names must be wrapped in double quotes');
      }
      err = scanString();
      if (err) return err;
      skipWs();
      if (text.charCodeAt(i) !== 58) return fail(i, "Expected ':' after property name");
      i++;
      state = EXPECT_VALUE;
    }

    if (state === AFTER_VALUE && !stack.length) return null;
    if (state === EXPECT_VALUE && !stack.length) {
      return fail(n, /\S/.test(text) ? 'Unexpected end of input' : 'Input is empty, paste some JSON to validate');
    }
    return fail(n, 'Unexpected end of input, missing ' + (stack[stack.length - 1] === 123 ? "'}'" : "']'"));
  }

  function nativeOffset(message, text) {
    var m = /position\s+(\d+)/i.exec(message);
    if (m) return parseInt(m[1], 10);
    m = /line\s+(\d+)\s+column\s+(\d+)/i.exec(message);
    if (!m) return -1;
    var targetLine = parseInt(m[1], 10);
    var col = parseInt(m[2], 10);
    var offset = 0;
    for (var l = 1; l < targetLine; l++) {
      var nl = text.indexOf('\n', offset);
      if (nl === -1) break;
      offset = nl + 1;
    }
    return offset + col - 1;
  }

  function process(job, emit) {
    var t0 = now();
    var text = normalize(job.text);
    var changed = text !== job.text;
    job.text = null;

    if (job.wantInputIndex) {
      var input = buildRows(text, INPUT_WRAP, true);
      emit({
        id: job.id,
        type: 'inputIndex',
        rowStarts: input.rowStarts,
        rowLine: input.rowLine,
        rowCount: input.rowCount,
        lineCount: input.lineCount,
        normalizedText: changed ? text : null
      }, [input.rowStarts.buffer, input.rowLine.buffer]);
    }

    var parsed;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      var nativeMessage = String(e && e.message || e);
      var found = scanForError(text);
      var offset = found ? found.offset : nativeOffset(nativeMessage, text);
      var loc = offset >= 0 ? offsetToLineCol(text, offset) : null;
      emit({
        id: job.id,
        type: 'result',
        ok: false,
        normalizedText: changed && !job.wantInputIndex ? text : null,
        error: {
          message: found ? found.message : nativeMessage,
          nativeMessage: nativeMessage,
          offset: offset,
          line: loc ? loc.line : 0,
          column: loc ? loc.column : 0
        },
        stats: { inputChars: text.length, ms: now() - t0 }
      });
      return;
    }

    var parseMs = now() - t0;
    var output;
    try {
      output = job.mode === 'minify'
        ? JSON.stringify(parsed)
        : JSON.stringify(parsed, null, job.indent === 4 ? 4 : 2);
    } catch (e2) {
      parsed = null;
      emit({
        id: job.id,
        type: 'result',
        ok: false,
        error: { message: 'The JSON is valid but too deeply nested to format in the browser', nativeMessage: String(e2 && e2.message || e2), offset: -1, line: 0, column: 0 },
        stats: { inputChars: text.length, ms: now() - t0 }
      });
      return;
    }
    parsed = null;
    if (output === undefined) output = '';

    var wrapped = job.mode === 'minify';
    var rows = buildRows(output, wrapped ? MINIFY_WRAP : Infinity, false);
    var foldEnd = wrapped ? null : buildFolds(output, rows.rowStarts, rows.rowCount);
    var transfer = [rows.rowStarts.buffer];
    if (foldEnd) transfer.push(foldEnd.buffer);

    emit({
      id: job.id,
      type: 'result',
      ok: true,
      mode: job.mode,
      output: output,
      rowStarts: rows.rowStarts,
      rowCount: rows.rowCount,
      lineCount: rows.lineCount,
      foldEnd: foldEnd,
      wrapped: wrapped,
      normalizedText: changed && !job.wantInputIndex ? text : null,
      stats: { inputChars: text.length, outputChars: output.length, parseMs: parseMs, ms: now() - t0 }
    }, transfer);
  }

  root.JsonValidatorCore = { process: process, scanForError: scanForError, buildRows: buildRows };

  if (typeof importScripts === 'function') {
    root.onmessage = function (e) {
      process(e.data, function (msg, transfer) {
        root.postMessage(msg, transfer || []);
      });
    };
  }
})(self);
