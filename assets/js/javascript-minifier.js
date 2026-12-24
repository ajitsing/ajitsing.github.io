/**
 * JavaScript Minifier & Unminifier — 100% client-side JS compressor and beautifier.
 * O(n) single-pass lexer supporting ES6+ syntax, regex literals vs division,
 * template literals with nested ${...} expressions, ASI safety, /*! license comments,
 * and fast handling of multi-megabyte files.
 */
(function (root) {
  'use strict';

  var SAMPLE_JS = [
    '/*! Analytics Helper v1.4 | MIT License */',
    '// Debounce utility for high-frequency browser events',
    'export function debounce(fn, wait = 200) {',
    '  let timer = null;',
    '  return function (...args) {',
    '    if (timer !== null) {',
    '      clearTimeout(timer);',
    '    }',
    '    timer = setTimeout(() => {',
    '      fn.apply(this, args);',
    '    }, wait);',
    '  };',
    '}',
    '',
    '/* Normalize a URL path and extract query pairs */',
    'export function parseRoute(rawUrl) {',
    '  const cleaned = rawUrl.replace(/\\/+$/g, "") || "/";',
    '  const ratio = 100 / 4 / 5;',
    '  const label = `Route: ${cleaned} (${ratio})`;',
    '  console.log("Parsed route:", label);',
    '  return {',
    '    path: cleaned,',
    '    label,',
    '    isRoot: cleaned === "/"',
    '  };',
    '}'
  ].join('\n');

  var KEYWORDS = {};
  (
    'async await break case catch class const continue debugger default delete do else ' +
    'enum export extends false finally for from function if import in instanceof let new ' +
    'null of return static super switch this throw true try typeof var void while with yield'
  ).split(' ').forEach(function (k) { KEYWORDS[k] = 1; });

  // Keywords after which '/' starts a regex literal rather than division
  var REGEX_PRECEDING_KW = {};
  (
    'return throw case delete void typeof in instanceof of new else do yield await export default'
  ).split(' ').forEach(function (k) { REGEX_PRECEDING_KW[k] = 1; });

  // Keywords that have a restricted newline (ASI triggers if newline follows)
  var RESTRICTED_NEWLINE_KW = {
    'return': 1, 'throw': 1, 'break': 1, 'continue': 1, 'yield': 1
  };

  // Multi-character operators (longest first for O(1) matching)
  var MULTI_OPS = [
    '>>>=', '===', '!==', '>>>', '<<=', '>>=', '**=', '&&=', '||=', '??=', '...',
    '==', '!=', '<=', '>=', '++', '--', '&&', '||', '??', '?.', '=>', '**',
    '<<', '>>', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^='
  ];

  // Operators/punctuation after which '/' starts a regex literal
  var REGEX_PRECEDING_PUNCT = {};
  (
    '( [ { , ; : ? = ! & | ^ + - * / % < > ~ => ?? && || == != === !== <= >= ' +
    '+= -= *= /= %= &= |= ^= <<= >>= >>>= **= &&= ||= ??= ...'
  ).split(' ').forEach(function (p) { REGEX_PRECEDING_PUNCT[p] = 1; });

  var HIGHLIGHT_LIMIT = 60000;
  var MAX_GUTTER_LINES = 5000;

  function isIdentStart(code) {
    return (
      (code >= 65 && code <= 90) ||  // A-Z
      (code >= 97 && code <= 122) || // a-z
      code === 95 ||                 // _
      code === 36 ||                 // $
      code === 35 ||                 // # (private fields)
      code >= 128                    // unicode identifiers
    );
  }

  function isIdentPart(code) {
    return isIdentStart(code) || (code >= 48 && code <= 57);
  }

  function isDigit(code) {
    return code >= 48 && code <= 57;
  }

  function canPrecedeRegex(prevSig) {
    if (!prevSig) return true;
    if (prevSig.type === 'keyword') return !!REGEX_PRECEDING_KW[prevSig.value];
    if (prevSig.type === 'punct') return !!REGEX_PRECEDING_PUNCT[prevSig.value];
    return false;
  }

  function isLicenseComment(val) {
    if (val.charAt(1) === '*' && val.charAt(2) === '!') return true;
    return /@(?:license|preserve)\b/i.test(val);
  }

  /**
   * Single-pass O(n) JavaScript tokenizer.
   * Tracks template literal ${...} nesting via a brace-depth stack.
   */
  function tokenize(src) {
    var tokens = [];
    var i = 0;
    var len = src.length;
    var prevSig = null;
    var templateStack = []; // brace depth for each active `${...}`
    var braceDepth = 0;

    function push(tok) {
      tokens.push(tok);
      if (tok.type !== 'ws' && tok.type !== 'nl' && tok.type !== 'comment') {
        prevSig = tok;
      }
    }

    function readTemplateChunk(startIdx, isHead) {
      var j = startIdx + 1; // skip opening ` or }
      while (j < len) {
        var ch = src.charAt(j);
        if (ch === '\\') {
          j += 2;
          continue;
        }
        if (ch === '`') {
          push({ type: isHead ? 'template' : 'template_tail', value: src.slice(startIdx, j + 1) });
          return j + 1;
        }
        if (ch === '$' && src.charAt(j + 1) === '{') {
          push({ type: isHead ? 'template_head' : 'template_mid', value: src.slice(startIdx, j + 2) });
          templateStack.push(braceDepth);
          braceDepth++;
          return j + 2;
        }
        j++;
      }
      push({ type: isHead ? 'template' : 'template_tail', value: src.slice(startIdx, len) });
      return len;
    }

    while (i < len) {
      var c = src.charAt(i);
      var code = src.charCodeAt(i);

      // Newlines
      if (c === '\n' || c === '\r') {
        var nlEnd = i + 1;
        if (c === '\r' && src.charAt(nlEnd) === '\n') nlEnd++;
        while (nlEnd < len && (src.charAt(nlEnd) === '\n' || src.charAt(nlEnd) === '\r')) nlEnd++;
        push({ type: 'nl', value: '\n' });
        i = nlEnd;
        continue;
      }

      // Horizontal whitespace
      if (c === ' ' || c === '\t' || c === '\f' || c === '\v') {
        var wEnd = i + 1;
        while (wEnd < len) {
          var wc = src.charAt(wEnd);
          if (wc !== ' ' && wc !== '\t' && wc !== '\f' && wc !== '\v') break;
          wEnd++;
        }
        push({ type: 'ws', value: src.slice(i, wEnd) });
        i = wEnd;
        continue;
      }

      // Shebang at start of file (#!)
      if (i === 0 && c === '#' && src.charAt(1) === '!') {
        var sbEnd = src.indexOf('\n', 2);
        var sbVal = sbEnd === -1 ? src : src.slice(0, sbEnd);
        push({ type: 'comment', value: sbVal, license: true, line: true });
        i = sbEnd === -1 ? len : sbEnd;
        continue;
      }

      // Line comment //
      if (c === '/' && src.charAt(i + 1) === '/') {
        var lcEnd = src.indexOf('\n', i + 2);
        var lcVal = lcEnd === -1 ? src.slice(i) : src.slice(i, lcEnd);
        push({ type: 'comment', value: lcVal, license: isLicenseComment(lcVal), line: true });
        i = lcEnd === -1 ? len : lcEnd;
        continue;
      }

      // Block comment /* ... */
      if (c === '/' && src.charAt(i + 1) === '*') {
        var bcEnd = src.indexOf('*/', i + 2);
        var bcVal = bcEnd === -1 ? src.slice(i) : src.slice(i, bcEnd + 2);
        push({ type: 'comment', value: bcVal, license: isLicenseComment(bcVal), line: false });
        i = bcEnd === -1 ? len : bcEnd + 2;
        continue;
      }

      // Regex literal vs division
      if (c === '/' && canPrecedeRegex(prevSig)) {
        var r = i + 1;
        var inClass = false;
        var closed = false;
        while (r < len) {
          var rc = src.charAt(r);
          if (rc === '\\') { r += 2; continue; }
          if (rc === '\n' || rc === '\r') break;
          if (rc === '[') inClass = true;
          else if (rc === ']') inClass = false;
          else if (rc === '/' && !inClass) {
            r++;
            while (r < len && /[a-z]/i.test(src.charAt(r))) r++;
            closed = true;
            break;
          }
          r++;
        }
        if (closed) {
          push({ type: 'regex', value: src.slice(i, r) });
          i = r;
          continue;
        }
      }

      // Quoted strings
      if (c === '"' || c === "'") {
        var q = c;
        var s = i + 1;
        while (s < len) {
          var sc = src.charAt(s);
          if (sc === '\\') { s += 2; continue; }
          if (sc === q) { s++; break; }
          if (sc === '\n' || sc === '\r') break;
          s++;
        }
        push({ type: 'string', value: src.slice(i, s) });
        i = s;
        continue;
      }

      // Template literal start
      if (c === '`') {
        i = readTemplateChunk(i, true);
        continue;
      }

      // Closing brace — check if closing a template `${...}` expression
      if (c === '}') {
        if (templateStack.length && braceDepth - 1 === templateStack[templateStack.length - 1]) {
          templateStack.pop();
          braceDepth--;
          i = readTemplateChunk(i, false);
          continue;
        }
        braceDepth = Math.max(0, braceDepth - 1);
        push({ type: 'punct', value: '}' });
        i++;
        continue;
      }

      if (c === '{') {
        braceDepth++;
        push({ type: 'punct', value: '{' });
        i++;
        continue;
      }

      // Numbers (including 0x, 0b, 0o, BigInt n, decimals, exponents, _ separators)
      if (isDigit(code) || (c === '.' && isDigit(src.charCodeAt(i + 1)))) {
        var nEnd = i + 1;
        if (c === '0' && /[xXbBoO]/.test(src.charAt(nEnd))) {
          nEnd++;
          while (nEnd < len && /[0-9a-fA-F_]/.test(src.charAt(nEnd))) nEnd++;
        } else {
          while (nEnd < len && (isDigit(src.charCodeAt(nEnd)) || src.charAt(nEnd) === '_')) nEnd++;
          if (src.charAt(nEnd) === '.' && src.charAt(nEnd + 1) !== '.') {
            nEnd++;
            while (nEnd < len && (isDigit(src.charCodeAt(nEnd)) || src.charAt(nEnd) === '_')) nEnd++;
          }
          if (src.charAt(nEnd) === 'e' || src.charAt(nEnd) === 'E') {
            var ePos = nEnd + 1;
            if (src.charAt(ePos) === '+' || src.charAt(ePos) === '-') ePos++;
            if (isDigit(src.charCodeAt(ePos))) {
              nEnd = ePos + 1;
              while (nEnd < len && (isDigit(src.charCodeAt(nEnd)) || src.charAt(nEnd) === '_')) nEnd++;
            }
          }
        }
        if (src.charAt(nEnd) === 'n') nEnd++;
        push({ type: 'number', value: src.slice(i, nEnd) });
        i = nEnd;
        continue;
      }

      // Identifiers & keywords
      if (isIdentStart(code)) {
        var idEnd = i + 1;
        while (idEnd < len && isIdentPart(src.charCodeAt(idEnd))) idEnd++;
        var word = src.slice(i, idEnd);
        push({ type: KEYWORDS[word] ? 'keyword' : 'ident', value: word });
        i = idEnd;
        continue;
      }

      // Multi-char operators
      var matchedOp = '';
      for (var opIdx = 0; opIdx < MULTI_OPS.length; opIdx++) {
        var op = MULTI_OPS[opIdx];
        if (src.charCodeAt(i) === op.charCodeAt(0) && src.substr(i, op.length) === op) {
          matchedOp = op;
          break;
        }
      }
      if (matchedOp) {
        push({ type: 'punct', value: matchedOp });
        i += matchedOp.length;
        continue;
      }

      // Single-char punctuation
      push({ type: 'punct', value: c });
      i++;
    }

    return tokens;
  }

  /**
   * Non-blocking syntax balance check for braces, parens, brackets, strings, comments, templates.
   */
  function checkSyntax(src) {
    var i = 0;
    var len = src.length;
    var line = 1;
    var stack = [];
    var pairs = { '{': '}', '(': ')', '[': ']' };
    var prevNonWs = '';

    while (i < len) {
      var c = src.charAt(i);
      if (c === '\n') { line++; i++; continue; }
      if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }

      if (c === '/' && src.charAt(i + 1) === '/') {
        var nl = src.indexOf('\n', i + 2);
        if (nl === -1) break;
        i = nl;
        continue;
      }

      if (c === '/' && src.charAt(i + 1) === '*') {
        var cLine = line;
        var cEnd = src.indexOf('*/', i + 2);
        if (cEnd === -1) return { line: cLine, message: 'Unclosed block comment starting on line ' + cLine };
        for (var k = i; k < cEnd + 2; k++) {
          if (src.charAt(k) === '\n') line++;
        }
        i = cEnd + 2;
        continue;
      }

      if (c === '"' || c === "'") {
        var q = c;
        var qLine = line;
        var j = i + 1;
        var closed = false;
        while (j < len) {
          var sc = src.charAt(j);
          if (sc === '\\') {
            if (src.charAt(j + 1) === '\n') line++;
            j += 2;
            continue;
          }
          if (sc === '\n') return { line: qLine, message: 'Unclosed string on line ' + qLine };
          if (sc === q) { closed = true; j++; break; }
          j++;
        }
        if (!closed) return { line: qLine, message: 'Unclosed string on line ' + qLine };
        prevNonWs = q;
        i = j;
        continue;
      }

      if (c === '`') {
        var tLine = line;
        var t = i + 1;
        var tClosed = false;
        var exprDepth = 0;
        while (t < len) {
          var tc = src.charAt(t);
          if (tc === '\n') { line++; t++; continue; }
          if (tc === '\\') { if (src.charAt(t + 1) === '\n') line++; t += 2; continue; }
          if (exprDepth === 0 && tc === '$' && src.charAt(t + 1) === '{') {
            exprDepth++;
            t += 2;
            continue;
          }
          if (exprDepth > 0) {
            if (tc === '{') exprDepth++;
            else if (tc === '}') exprDepth--;
            t++;
            continue;
          }
          if (tc === '`') { tClosed = true; t++; break; }
          t++;
        }
        if (!tClosed) return { line: tLine, message: 'Unclosed template literal starting on line ' + tLine };
        prevNonWs = '`';
        i = t;
        continue;
      }

      // Skip regex literals roughly so braces/parens inside /.../ don't trip balance check
      if (c === '/' && (prevNonWs === '' || '([{:;,?=!&|^+-*/%<>~'.indexOf(prevNonWs) !== -1)) {
        var r = i + 1;
        var inClass = false;
        var rClosed = false;
        while (r < len) {
          var rc = src.charAt(r);
          if (rc === '\\') { r += 2; continue; }
          if (rc === '\n' || rc === '\r') break;
          if (rc === '[') inClass = true;
          else if (rc === ']') inClass = false;
          else if (rc === '/' && !inClass) { rClosed = true; r++; break; }
          r++;
        }
        if (rClosed) {
          while (r < len && /[a-z]/i.test(src.charAt(r))) r++;
          prevNonWs = '/';
          i = r;
          continue;
        }
      }

      if (c === '{' || c === '(' || c === '[') {
        stack.push({ ch: c, line: line });
      } else if (c === '}' || c === ')' || c === ']') {
        if (!stack.length) {
          return { line: line, message: 'Unexpected closing "' + c + '" on line ' + line };
        }
        var top = stack.pop();
        if (pairs[top.ch] !== c) {
          return { line: line, message: 'Mismatched "' + c + '" on line ' + line + ' (expected "' + pairs[top.ch] + '" for line ' + top.line + ')' };
        }
      }

      prevNonWs = c;
      i++;
    }

    if (stack.length) {
      var unclosed = stack[stack.length - 1];
      return { line: unclosed.line, message: 'Unclosed "' + unclosed.ch + '" opened on line ' + unclosed.line };
    }
    return null;
  }

  function isWordLike(tok) {
    return tok.type === 'ident' || tok.type === 'keyword' || tok.type === 'number';
  }

  function canEndStatement(tok) {
    if (!tok) return false;
    if (tok.type === 'ident' || tok.type === 'number' || tok.type === 'string' ||
        tok.type === 'regex' || tok.type === 'template' || tok.type === 'template_tail') {
      return true;
    }
    if (tok.type === 'keyword') {
      var v = tok.value;
      return v === 'this' || v === 'true' || v === 'false' || v === 'null' ||
             v === 'return' || v === 'break' || v === 'continue' || v === 'debugger' || v === 'yield';
    }
    if (tok.type === 'punct') {
      return tok.value === ')' || tok.value === ']' || tok.value === '}' ||
             tok.value === '++' || tok.value === '--';
    }
    return false;
  }

  function mustKeepNewlineForASI(prev, next) {
    if (!prev || !next) return false;
    // Restricted productions: return\n, throw\n, break\n, continue\n, yield\n
    if (prev.type === 'keyword' && RESTRICTED_NEWLINE_KW[prev.value]) {
      if (!(next.type === 'punct' && (next.value === ';' || next.value === '}'))) {
        return true;
      }
    }
    // Never glue postfix ++/-- across a newline
    if (next.type === 'punct' && (next.value === '++' || next.value === '--')) {
      return true;
    }
    // After a closing brace, keep newline unless next token continues the construct
    if (prev.type === 'punct' && prev.value === '}') {
      if (next.type === 'punct' && (
        next.value === '}' || next.value === ')' || next.value === ']' ||
        next.value === ';' || next.value === ',' || next.value === '.' ||
        next.value === ':' || next.value === '?' || next.value === '?.'
      )) {
        return false;
      }
      if (next.type === 'keyword' && (
        next.value === 'else' || next.value === 'catch' || next.value === 'finally' || next.value === 'while'
      )) {
        return false;
      }
      return true;
    }
    // General ASI boundary: prev can end a statement and next can start a new statement
    if (canEndStatement(prev)) {
      if (next.type === 'punct') {
        // Punctuation that continues the same expression does not need newline
        var nv = next.value;
        if (nv === ';' || nv === ',' || nv === '.' || nv === '?.' || nv === ')' || nv === ']' ||
            nv === '}' || nv === ':' || nv === '?' || nv === '=>' || nv === '==' || nv === '===' ||
            nv === '!=' || nv === '!==' || nv === '&&' || nv === '||' || nv === '??' ||
            nv === '<' || nv === '>' || nv === '<=' || nv === '>=' || nv === '*' || nv === '%' ||
            nv === '**' || nv === '&' || nv === '|' || nv === '^' || nv === '<<' || nv === '>>' ||
            nv === '>>>' || nv === '=' || nv === '+=' || nv === '-=' || nv === '*=' || nv === '/=') {
          return false;
        }
        // (, [, +, -, /, !, ~, ++, -- could start a new statement if ASI applies
        return true;
      }
      if (next.type === 'keyword') {
        // Keywords that continue an expression (in, instanceof, of, else, catch, finally)
        var kv = next.value;
        if (kv === 'in' || kv === 'instanceof' || kv === 'of' ||
            kv === 'else' || kv === 'catch' || kv === 'finally') {
          return false;
        }
        return true;
      }
      // ident, number, string, template, regex after a statement-ending token -> ASI
      return true;
    }
    return false;
  }

  function needsSpaceBetween(prev, next) {
    if (!prev || !next) return false;
    if (isWordLike(prev) && isWordLike(next)) return true;
    // Prevent a + +b -> a++b and a - -b -> a--b
    if (prev.type === 'punct' && next.type === 'punct') {
      var p = prev.value;
      var n = next.value;
      var pLast = p.charAt(p.length - 1);
      var nFirst = n.charAt(0);
      if (pLast === '+' && nFirst === '+') return true;
      if (pLast === '-' && nFirst === '-') return true;
      if (pLast === '/' && (nFirst === '/' || nFirst === '*')) return true;
    }
    // Keep space between number and dot if decimal could be ambiguous (e.g. `1 .toString()` stays `1 .toString()`)
    if (prev.type === 'number' && prev.value.indexOf('.') === -1 && next.type === 'punct' && next.value === '.') {
      return true;
    }
    // Keep space between `in`/`of`/`return`/etc. and regex/template? No, `return/a/` is valid, `return /a/` is fine without space
    // Wait: `a / /b/` -> `/` followed by regex `/b/` would become `//b/` (a line comment!)
    if (prev.type === 'punct' && prev.value.charAt(prev.value.length - 1) === '/' && next.type === 'regex') {
      return true;
    }
    return false;
  }

  /**
   * Filter out standalone console.log/debug/info/warn(...) and debugger; statements
   * when dropConsole is enabled. Only drops when unambiguously at statement start
   * so control-flow like `if (x) console.log(1)` is never broken.
   */
  function stripConsoleAndDebugger(tokens, stats) {
    var out = [];
    var len = tokens.length;

    function prevSignificant(arr) {
      for (var k = arr.length - 1; k >= 0; k--) {
        var t = arr[k];
        if (t.type !== 'ws' && t.type !== 'nl' && t.type !== 'comment') return t;
      }
      return null;
    }

    function isSafeStatementStart(prev) {
      if (!prev) return true;
      if (prev.type === 'punct' && (prev.value === ';' || prev.value === '{' || prev.value === '}')) {
        return true;
      }
      return false;
    }

    var i = 0;
    while (i < len) {
      var tok = tokens[i];

      // Standalone `debugger;`
      if (tok.type === 'keyword' && tok.value === 'debugger' && isSafeStatementStart(prevSignificant(out))) {
        var j = i + 1;
        while (j < len && (tokens[j].type === 'ws' || tokens[j].type === 'comment')) j++;
        if (j < len && tokens[j].type === 'punct' && tokens[j].value === ';') {
          stats.droppedCalls++;
          i = j + 1;
          continue;
        }
      }

      // Standalone `console.(log|debug|info|warn|trace)(...);`
      if (tok.type === 'ident' && tok.value === 'console' && isSafeStatementStart(prevSignificant(out))) {
        var p1 = i + 1;
        while (p1 < len && tokens[p1].type === 'ws') p1++;
        if (p1 < len && tokens[p1].type === 'punct' && tokens[p1].value === '.') {
          var p2 = p1 + 1;
          while (p2 < len && tokens[p2].type === 'ws') p2++;
          if (p2 < len && tokens[p2].type === 'ident' &&
              /^(?:log|debug|info|warn|trace)$/.test(tokens[p2].value)) {
            var p3 = p2 + 1;
            while (p3 < len && tokens[p3].type === 'ws') p3++;
            if (p3 < len && tokens[p3].type === 'punct' && tokens[p3].value === '(') {
              var depth = 1;
              var p4 = p3 + 1;
              while (p4 < len && depth > 0) {
                if (tokens[p4].type === 'punct' && tokens[p4].value === '(') depth++;
                else if (tokens[p4].type === 'punct' && tokens[p4].value === ')') depth--;
                p4++;
              }
              if (depth === 0) {
                while (p4 < len && tokens[p4].type === 'ws') p4++;
                if (p4 < len && tokens[p4].type === 'punct' && tokens[p4].value === ';') {
                  stats.droppedCalls++;
                  i = p4 + 1;
                  continue;
                }
              }
            }
          }
        }
      }

      out.push(tok);
      i++;
    }
    return out;
  }

  /**
   * Minify JavaScript source. Returns { js, stats }.
   */
  function minify(src, options) {
    var opts = {
      keepLicenseComments: !options || options.keepLicenseComments !== false,
      dropConsole: !!(options && options.dropConsole)
    };
    var stats = { commentsRemoved: 0, droppedCalls: 0 };
    var tokens = tokenize(String(src || ''));
    if (opts.dropConsole) {
      tokens = stripConsoleAndDebugger(tokens, stats);
    }

    var out = [];
    var prev = null;
    var hadNewline = false;

    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];

      if (tok.type === 'ws') continue;
      if (tok.type === 'nl') {
        hadNewline = true;
        continue;
      }
      if (tok.type === 'comment') {
        if (opts.keepLicenseComments && tok.license) {
          if (out.length && out[out.length - 1] !== '\n') out.push('\n');
          out.push(tok.value);
          out.push('\n');
          prev = null;
          hadNewline = false;
        } else {
          stats.commentsRemoved++;
          if (tok.line) hadNewline = true;
        }
        continue;
      }

      // Drop redundant semicolon immediately before '}' (e.g. `{a();}` -> `{a()}`)
      // Only when prev is ';' and next is '}' and the token before ';' isn't empty loop body
      if (tok.type === 'punct' && tok.value === ';' && prev && prev.type === 'punct' && prev.value === ';') {
        continue;
      }

      if (prev) {
        if (hadNewline && mustKeepNewlineForASI(prev, tok)) {
          out.push('\n');
        } else if (needsSpaceBetween(prev, tok)) {
          out.push(' ');
        }
      }

      out.push(tok.value);
      prev = tok;
      hadNewline = false;
    }

    return { js: out.join('').trim(), stats: stats };
  }

  /* ------------------------------------------------------------------------ */
  /* Unminify / Beautify JavaScript                                           */
  /* ------------------------------------------------------------------------ */

  var BINARY_SPACE_OPS = {};
  (
    '= == === != !== < > <= >= += -= *= /= %= **= &= |= ^= <<= >>= >>>= &&= ||= ??= ' +
    '&& || ?? => + - * / % ** & | ^ << >> >>> ?'
  ).split(' ').forEach(function (op) { BINARY_SPACE_OPS[op] = 1; });

  var KEYWORD_SPACE_BEFORE_PAREN = {
    'if': 1, 'for': 1, 'while': 1, 'switch': 1, 'catch': 1, 'with': 1
  };

  function isUnaryContext(prev) {
    if (!prev) return true;
    if (prev.type === 'keyword') return true;
    if (prev.type === 'punct') {
      var v = prev.value;
      return v !== ')' && v !== ']' && v !== '++' && v !== '--';
    }
    return false;
  }

  /**
   * Unminify / Beautify JavaScript source. Returns { js, stats }.
   */
  function unminify(src, options) {
    var indentSize = options && Number(options.indentSize);
    var indentStr = indentSize === 4 ? '    ' : '  ';
    var tokens = tokenize(String(src || ''));
    var stats = { commentsRemoved: 0, droppedCalls: 0 };

    var parts = [];
    var depth = 0;
    var parenDepth = 0;
    var inForHeader = false;
    var forParenDepth = 0;
    var prev = null;
    var atLineStart = true;
    var hadNewline = false;

    function lastChar() {
      for (var k = parts.length - 1; k >= 0; k--) {
        var p = parts[k];
        if (p.length) return p.charAt(p.length - 1);
      }
      return '';
    }

    function newline() {
      while (parts.length) {
        var last = parts[parts.length - 1];
        if (last === ' ' || last === '\t') {
          parts.pop();
        } else if (last.length && (last.charAt(last.length - 1) === ' ' || last.charAt(last.length - 1) === '\t')) {
          parts[parts.length - 1] = last.replace(/[ \t]+$/, '');
          break;
        } else {
          break;
        }
      }
      var lc = lastChar();
      if (lc && lc !== '\n') parts.push('\n');
      atLineStart = true;
    }

    function writeIndent(extra) {
      if (atLineStart) {
        var d = Math.max(0, depth + (extra || 0));
        if (d > 0) parts.push(indentStr.repeat(d));
        atLineStart = false;
      }
    }

    function space() {
      if (!atLineStart) {
        var lc = lastChar();
        if (lc && lc !== ' ' && lc !== '\n') parts.push(' ');
      }
    }

    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      if (tok.type === 'ws') continue;
      if (tok.type === 'nl') {
        hadNewline = true;
        continue;
      }

      if (hadNewline && prev && mustKeepNewlineForASI(prev, tok)) {
        newline();
      }
      hadNewline = false;

      // Peek next non-ws/nl token
      var next = null;
      for (var n = i + 1; n < tokens.length; n++) {
        if (tokens[n].type !== 'ws' && tokens[n].type !== 'nl') {
          next = tokens[n];
          break;
        }
      }

      if (tok.type === 'comment') {
        if (!atLineStart) newline();
        writeIndent();
        parts.push(tok.value);
        newline();
        continue;
      }

      if (tok.type === 'punct') {
        var v = tok.value;

        if (v === '{') {
          if (next && next.type === 'punct' && next.value === '}') {
            if (prev && !(prev.type === 'punct' && (prev.value === '(' || prev.value === '['))) space();
            writeIndent();
            parts.push('{}');
            prev = next;
            // Advance past '}'
            while (i + 1 < tokens.length && tokens[i + 1] !== next) i++;
            i++;
            continue;
          }
          if (prev && !(prev.type === 'punct' && (prev.value === '(' || prev.value === '[' || prev.value === '{'))) {
            space();
          }
          writeIndent();
          parts.push('{');
          depth++;
          newline();
          prev = tok;
          continue;
        }

        if (v === '}') {
          depth = Math.max(0, depth - 1);
          if (!atLineStart) newline();
          writeIndent();
          parts.push('}');
          if (next && (
            (next.type === 'punct' && (next.value === ';' || next.value === ',' || next.value === ')' || next.value === ']')) ||
            (next.type === 'keyword' && (next.value === 'else' || next.value === 'catch' || next.value === 'finally' || next.value === 'while'))
          )) {
            // Stay on same line for `},`, `});`, `} else {`, `} catch (e) {`
          } else {
            newline();
          }
          prev = tok;
          continue;
        }

        if (v === ';') {
          writeIndent();
          parts.push(';');
          if (inForHeader) {
            space();
          } else {
            newline();
          }
          prev = tok;
          continue;
        }

        if (v === ',') {
          writeIndent();
          parts.push(',');
          space();
          prev = tok;
          continue;
        }

        if (v === '(') {
          if (prev && prev.type === 'keyword' && KEYWORD_SPACE_BEFORE_PAREN[prev.value]) {
            space();
            if (prev.value === 'for') {
              inForHeader = true;
              forParenDepth = parenDepth;
            }
          } else if (prev && prev.type === 'keyword' && prev.value === 'return') {
            space();
          }
          writeIndent();
          parts.push('(');
          parenDepth++;
          prev = tok;
          continue;
        }

        if (v === ')') {
          parenDepth = Math.max(0, parenDepth - 1);
          if (inForHeader && parenDepth === forParenDepth) {
            inForHeader = false;
          }
          writeIndent();
          parts.push(')');
          prev = tok;
          continue;
        }

        if (v === ':') {
          writeIndent();
          parts.push(': ');
          prev = tok;
          continue;
        }

        if (BINARY_SPACE_OPS[v]) {
          if ((v === '+' || v === '-') && isUnaryContext(prev)) {
            if (prev && prev.type === 'keyword') space();
            writeIndent();
            parts.push(v);
          } else {
            space();
            writeIndent();
            parts.push(v + ' ');
          }
          prev = tok;
          continue;
        }

        writeIndent();
        parts.push(v);
        prev = tok;
        continue;
      }

      // Keyword, identifier, number, string, regex, template
      if (tok.type === 'keyword' && (tok.value === 'case' || tok.value === 'default')) {
        if (!atLineStart) newline();
        writeIndent(-1);
        parts.push(tok.value);
        prev = tok;
        continue;
      }

      if (prev) {
        if (prev.type === 'punct' && prev.value === '}') {
          space();
        } else if (needsSpaceBetween(prev, tok)) {
          space();
        } else if (prev.type === 'keyword' && (tok.type === 'string' || tok.type === 'regex' || tok.type === 'template' || tok.type === 'template_head')) {
          space();
        }
      }

      writeIndent();
      parts.push(tok.value);
      prev = tok;
    }

    return { js: parts.join('').replace(/\n{3,}/g, '\n\n').trim(), stats: stats };
  }

  /* ------------------------------------------------------------------------ */
  /* Syntax Highlighter for Output Panel                                      */
  /* ------------------------------------------------------------------------ */

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function span(cls, value) {
    return '<span class="jm-' + cls + '">' + escapeHtml(value) + '</span>';
  }

  function highlightJs(src) {
    if (src.length > HIGHLIGHT_LIMIT) return escapeHtml(src);

    var tokens = tokenize(src);
    var out = new Array(tokens.length);

    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      if (tok.type === 'ws' || tok.type === 'nl') {
        out[i] = escapeHtml(tok.value);
      } else if (tok.type === 'comment') {
        out[i] = span('comment', tok.value);
      } else if (tok.type === 'string' || tok.type === 'template' || tok.type === 'template_head' ||
                 tok.type === 'template_mid' || tok.type === 'template_tail') {
        out[i] = span('str', tok.value);
      } else if (tok.type === 'regex') {
        out[i] = span('regex', tok.value);
      } else if (tok.type === 'number') {
        out[i] = span('num', tok.value);
      } else if (tok.type === 'keyword') {
        out[i] = span('kw', tok.value);
      } else if (tok.type === 'punct') {
        out[i] = span('punct', tok.value);
      } else {
        // Highlight function call names (ident followed by '(')
        var next = i + 1 < tokens.length ? tokens[i + 1] : null;
        if (next && next.type === 'punct' && next.value === '(') {
          out[i] = span('fn', tok.value);
        } else {
          out[i] = span('ident', tok.value);
        }
      }
    }

    return out.join('');
  }

  /* ------------------------------------------------------------------------ */
  /* Formatting & Native Gzip Size Helpers                                    */
  /* ------------------------------------------------------------------------ */

  function byteLength(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str).length;
    }
    return str.length;
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function gzipByteLength(str) {
    if (typeof CompressionStream === 'undefined' || typeof Blob === 'undefined') {
      return Promise.resolve(null);
    }
    try {
      var stream = new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'));
      return new Response(stream).arrayBuffer().then(function (buf) {
        return buf.byteLength;
      }).catch(function () { return null; });
    } catch (e) {
      return Promise.resolve(null);
    }
  }

  function countLines(text) {
    if (!text) return 1;
    var count = 1;
    var idx = -1;
    while ((idx = text.indexOf('\n', idx + 1)) !== -1) count++;
    return count;
  }

  /* ------------------------------------------------------------------------ */
  /* UI Binding                                                               */
  /* ------------------------------------------------------------------------ */

  function bind() {
    var MOBILE_QUERY = '(max-width: 767px)';
    var input = document.getElementById('js-input');
    var outputPre = document.getElementById('js-output');
    var outputPlaceholder = document.getElementById('output-placeholder');
    var outputLabel = document.getElementById('output-label');
    var minifyBtn = document.getElementById('minify-btn');
    var unminifyBtn = document.getElementById('unminify-btn');
    var copyBtn = document.getElementById('copy-btn');
    var downloadBtn = document.getElementById('download-btn');
    var swapBtn = document.getElementById('swap-btn');
    var clearBtn = document.getElementById('clear-btn');
    var sampleBtn = document.getElementById('sample-btn');
    var openBtn = document.getElementById('open-btn');
    var fileInput = document.getElementById('file-input');
    var indentSelect = document.getElementById('indent-select');
    var keepLicenseToggle = document.getElementById('keep-license-toggle');
    var dropConsoleToggle = document.getElementById('drop-console-toggle');
    var wrapBtn = document.getElementById('wrap-btn');
    var status = document.getElementById('result-status');
    var inputMeta = document.getElementById('input-meta');
    var charCount = document.getElementById('char-count');
    var statsBar = document.getElementById('js-stats');
    var statOrig = document.getElementById('stat-original');
    var statOut = document.getElementById('stat-output');
    var statSavedWrap = document.getElementById('stat-saved-wrap');
    var statSaved = document.getElementById('stat-saved');
    var statGzipWrap = document.getElementById('stat-gzip-wrap');
    var statGzip = document.getElementById('stat-gzip');
    var statSummary = document.getElementById('stat-summary');
    var errorBanner = document.getElementById('input-error-banner');
    var tabInput = document.getElementById('tab-input');
    var tabOutput = document.getElementById('tab-output');
    var inputPanel = document.getElementById('input-panel');
    var outputPanel = document.getElementById('output-panel');
    var resizer = document.getElementById('panel-resizer');
    var editorContainer = document.getElementById('editor-container');
    var dropOverlay = document.getElementById('drop-overlay');
    var lineNumbers = document.getElementById('input-line-numbers');

    if (!input || !minifyBtn) return;

    var outputText = null;
    var activeMode = 'minify';
    var loadedFileName = '';
    var debounceTimer = 0;
    var gzipRunId = 0;
    var currentErrorLine = null;
    var lastLineCount = -1;
    var lastRenderedErrorLine = null;
    var isWrapped = true;

    function isMobile() {
      return window.matchMedia && window.matchMedia(MOBILE_QUERY).matches;
    }

    function setWrap(on) {
      isWrapped = !!on;
      if (outputPre) outputPre.classList.toggle('is-wrapped', isWrapped);
      if (wrapBtn) wrapBtn.setAttribute('aria-pressed', isWrapped ? 'true' : 'false');
    }

    function setModeButtons(mode) {
      activeMode = mode;
      minifyBtn.classList.toggle('is-mode-active', mode === 'minify');
      minifyBtn.classList.toggle('tw-btn--primary', mode === 'minify');
      if (unminifyBtn) {
        unminifyBtn.classList.toggle('is-mode-active', mode === 'unminify');
        unminifyBtn.classList.toggle('tw-btn--primary', mode === 'unminify');
      }
    }

    function setStatus(message, kind) {
      if (!status) return;
      status.textContent = message;
      status.title = message;
      if (kind === 'ok') status.className = 'tw-status tw-status--ok';
      else if (kind === 'error') status.className = 'tw-status tw-status--error';
      else status.className = 'tw-status tw-status--idle';
    }

    function fmtMeta(text) {
      var bytes = byteLength(text);
      var lines = text ? countLines(text) : 0;
      return formatBytes(bytes) + ' · ' + lines.toLocaleString() + (lines === 1 ? ' line' : ' lines');
    }

    function updateInputMeta() {
      if (!inputMeta) return;
      inputMeta.textContent = input.value ? fmtMeta(input.value) : '';
    }

    function updateLineNumbers() {
      if (!lineNumbers) return;
      var count = countLines(input.value);
      if (count > MAX_GUTTER_LINES) {
        if (!lineNumbers.hidden) {
          lineNumbers.hidden = true;
          lineNumbers.innerHTML = '';
        }
        lastLineCount = count;
        lastRenderedErrorLine = currentErrorLine;
        return;
      }
      if (lineNumbers.hidden) lineNumbers.hidden = false;
      if (count === lastLineCount && currentErrorLine === lastRenderedErrorLine) return;
      lastLineCount = count;
      lastRenderedErrorLine = currentErrorLine;
      var parts = new Array(count);
      for (var i = 1; i <= count; i++) {
        parts[i - 1] = currentErrorLine === i
          ? '<span class="line-number error-line">' + i + '</span>'
          : '<span class="line-number">' + i + '</span>';
      }
      lineNumbers.innerHTML = parts.join('');
    }

    function showErrorBanner(err) {
      currentErrorLine = err ? err.line : null;
      if (!errorBanner) return;
      if (!err) {
        errorBanner.hidden = true;
        errorBanner.innerHTML = '';
        return;
      }
      errorBanner.innerHTML =
        '<span class="loc">Line ' + err.line + '</span>' +
        '<span class="msg">' + escapeHtml(err.message) + '</span>';
      errorBanner.hidden = false;
    }

    function jumpToLine(lineNum) {
      if (!lineNum || !input) return;
      var lines = input.value.split('\n');
      var offset = 0;
      for (var i = 0; i < Math.min(lineNum - 1, lines.length); i++) {
        offset += lines[i].length + 1;
      }
      input.focus();
      input.setSelectionRange(offset, offset + (lines[lineNum - 1] || '').length);
      input.scrollTop = Math.max(0, (lineNum - 3) * 20);
      if (lineNumbers) lineNumbers.scrollTop = input.scrollTop;
    }

    function refreshInput() {
      updateInputMeta();
      updateLineNumbers();
    }

    function clearOutput() {
      outputText = null;
      currentErrorLine = null;
      showErrorBanner(null);
      if (outputPre) {
        outputPre.textContent = '';
        outputPre.hidden = true;
        outputPre.setAttribute('hidden', '');
      }
      if (outputPlaceholder) {
        outputPlaceholder.hidden = false;
        outputPlaceholder.removeAttribute('hidden');
        outputPlaceholder.textContent = 'Minified JavaScript will appear here';
      }
      if (outputLabel) outputLabel.textContent = 'Minified JavaScript';
      if (charCount) charCount.textContent = '';
      if (statsBar) statsBar.hidden = true;
      if (swapBtn) swapBtn.disabled = true;
      if (downloadBtn) downloadBtn.disabled = true;
    }

    function updateStats(source, resultText, stats) {
      if (!statsBar) return;
      var origBytes = byteLength(source);
      var outBytes = byteLength(resultText);
      var diff = origBytes - outBytes;
      var pct = origBytes > 0 ? (Math.abs(diff) / origBytes) * 100 : 0;

      if (statOrig) statOrig.textContent = formatBytes(origBytes);
      if (statOut) statOut.textContent = formatBytes(outBytes);
      if (statSaved && statSavedWrap) {
        statSavedWrap.classList.remove('js-stat--saved', 'js-stat--grew');
        if (diff >= 0) {
          statSavedWrap.classList.add('js-stat--saved');
          statSaved.textContent = '-' + formatBytes(diff) + ' (-' + pct.toFixed(1) + '%)';
        } else {
          statSavedWrap.classList.add('js-stat--grew');
          statSaved.textContent = '+' + formatBytes(-diff) + ' (+' + pct.toFixed(1) + '%)';
        }
      }
      if (statSummary) {
        var bits = [];
        if (stats.commentsRemoved > 0) {
          bits.push(stats.commentsRemoved + (stats.commentsRemoved === 1 ? ' comment' : ' comments') + ' stripped');
        }
        if (stats.droppedCalls > 0) {
          bits.push(stats.droppedCalls + ' console/debugger dropped');
        }
        statSummary.textContent = bits.length ? bits.join(', ') : (activeMode === 'minify' ? 'Whitespace collapsed' : 'Formatted');
      }

      statsBar.hidden = false;

      if (statGzip && statGzipWrap) {
        var runId = ++gzipRunId;
        Promise.all([gzipByteLength(source), gzipByteLength(resultText)]).then(function (sizes) {
          if (runId !== gzipRunId) return;
          if (sizes[0] == null || sizes[1] == null) {
            statGzipWrap.hidden = true;
            return;
          }
          statGzipWrap.hidden = false;
          statGzip.textContent = formatBytes(sizes[0]) + ' -> ' + formatBytes(sizes[1]);
        });
      }
    }

    function run(mode, explicitAction) {
      setModeButtons(mode);
      var source = input.value;
      if (!source.trim()) {
        setStatus('Paste JavaScript or open a .js file', 'idle');
        clearOutput();
        updateLineNumbers();
        return;
      }

      var syntaxErr = checkSyntax(source);
      showErrorBanner(syntaxErr);
      updateLineNumbers();

      try {
        var result;
        if (mode === 'minify') {
          result = minify(source, {
            keepLicenseComments: keepLicenseToggle ? keepLicenseToggle.checked : true,
            dropConsole: dropConsoleToggle ? dropConsoleToggle.checked : false
          });
          if (explicitAction) setWrap(true);
        } else {
          result = unminify(source, {
            indentSize: indentSelect ? Number(indentSelect.value) : 2
          });
          if (explicitAction) setWrap(false);
        }

        outputText = result.js;
        if (outputPlaceholder) {
          outputPlaceholder.hidden = true;
          outputPlaceholder.setAttribute('hidden', '');
        }
        if (outputPre) {
          outputPre.hidden = false;
          outputPre.removeAttribute('hidden');
          if (result.js.length > HIGHLIGHT_LIMIT) {
            outputPre.textContent = result.js;
          } else {
            try {
              outputPre.innerHTML = highlightJs(result.js);
            } catch (e) {
              outputPre.textContent = result.js;
            }
          }
        }
        if (outputLabel) {
          outputLabel.textContent = mode === 'minify' ? 'Minified JavaScript' : 'Unminified JavaScript';
        }
        if (charCount) charCount.textContent = fmtMeta(result.js);
        if (swapBtn) swapBtn.disabled = false;
        if (downloadBtn) downloadBtn.disabled = false;

        updateStats(source, result.js, result.stats);

        if (syntaxErr) {
          setStatus('Warning: ' + syntaxErr.message, 'error');
        } else if (mode === 'minify') {
          var origB = byteLength(source);
          var outB = byteLength(result.js);
          var pct = origB > 0 ? (((origB - outB) / origB) * 100).toFixed(1) : '0.0';
          setStatus('Minified (' + pct + '% smaller)', 'ok');
        } else {
          setStatus('Unminified and formatted', 'ok');
        }

        if (explicitAction && isMobile()) setTab('output');
        if (explicitAction && typeof gtag === 'function') {
          gtag('event', mode === 'minify' ? 'js_minify' : 'js_unminify', {
            event_category: 'JavaScript Minifier'
          });
        }
      } catch (err) {
        clearOutput();
        setStatus('Could not process this JavaScript.', 'error');
      }
    }

    function scheduleAutoRun() {
      if (debounceTimer) clearTimeout(debounceTimer);
      var len = input.value.length;
      var delay = len > 250000 ? 700 : len > 50000 ? 400 : 160;
      debounceTimer = setTimeout(function () {
        debounceTimer = 0;
        run(activeMode, false);
      }, delay);
    }

    function setTab(which) {
      var onInput = which === 'input';
      if (tabInput) {
        tabInput.classList.toggle('is-active', onInput);
        tabInput.setAttribute('aria-selected', onInput ? 'true' : 'false');
      }
      if (tabOutput) {
        tabOutput.classList.toggle('is-active', !onInput);
        tabOutput.setAttribute('aria-selected', onInput ? 'false' : 'true');
      }
      if (inputPanel) inputPanel.classList.toggle('is-active', onInput);
      if (outputPanel) outputPanel.classList.toggle('is-active', !onInput);
    }

    function initResizer() {
      if (!resizer || !inputPanel || !outputPanel) return;
      var resizing = false;
      var startX = 0;
      var startIn = 0;
      var total = 0;

      function down(x) {
        resizing = true;
        startX = x;
        startIn = inputPanel.getBoundingClientRect().width;
        total = startIn + outputPanel.getBoundingClientRect().width;
        document.body.classList.add('resizing');
        resizer.classList.add('dragging');
      }

      function move(x) {
        if (!resizing) return;
        var w = Math.max(200, Math.min(total - 200, startIn + x - startX));
        var pct = (w / total) * 100;
        inputPanel.style.flex = '0 0 ' + pct + '%';
        outputPanel.style.flex = '1 1 0';
      }

      function up() {
        if (!resizing) return;
        resizing = false;
        document.body.classList.remove('resizing');
        resizer.classList.remove('dragging');
      }

      resizer.addEventListener('mousedown', function (e) { down(e.clientX); e.preventDefault(); });
      document.addEventListener('mousemove', function (e) { move(e.clientX); });
      document.addEventListener('mouseup', up);
      resizer.addEventListener('touchstart', function (e) {
        if (e.touches.length === 1) { down(e.touches[0].clientX); e.preventDefault(); }
      }, { passive: false });
      document.addEventListener('touchmove', function (e) {
        if (resizing && e.touches.length === 1) move(e.touches[0].clientX);
      }, { passive: true });
      document.addEventListener('touchend', up);
    }

    function loadFile(file) {
      if (!file) return;
      loadedFileName = file.name || '';
      var reader = new FileReader();
      reader.onload = function () {
        input.value = String(reader.result || '');
        refreshInput();
        setTab('input');
        run(activeMode, true);
      };
      reader.readAsText(file);
    }

    function getDownloadName() {
      var base = loadedFileName ? loadedFileName.replace(/\.min\.(?:m?js|cjs)$/i, '').replace(/\.(?:m?js|cjs)$/i, '') : 'script';
      return activeMode === 'minify' ? base + '.min.js' : base + '.js';
    }

    minifyBtn.addEventListener('click', function () { run('minify', true); });
    if (unminifyBtn) unminifyBtn.addEventListener('click', function () { run('unminify', true); });

    if (indentSelect) {
      indentSelect.addEventListener('change', function () {
        if (input.value.trim() && activeMode === 'unminify') run('unminify', false);
      });
    }
    if (keepLicenseToggle) {
      keepLicenseToggle.addEventListener('change', function () {
        if (input.value.trim() && activeMode === 'minify') run('minify', false);
      });
    }
    if (dropConsoleToggle) {
      dropConsoleToggle.addEventListener('change', function () {
        if (input.value.trim() && activeMode === 'minify') run('minify', false);
      });
    }
    if (wrapBtn) {
      wrapBtn.addEventListener('click', function () { setWrap(!isWrapped); });
    }

    if (swapBtn) {
      swapBtn.addEventListener('click', function () {
        if (!outputText) return;
        input.value = outputText;
        refreshInput();
        var nextMode = activeMode === 'minify' ? 'unminify' : 'minify';
        run(nextMode, true);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = outputText != null ? outputText : input.value;
        if (!text) {
          setStatus('Nothing to copy yet', 'idle');
          return;
        }
        var done = function () {
          copyBtn.classList.add('copied');
          copyBtn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i><span>Copied!</span>';
          setStatus('Copied to clipboard', 'ok');
          setTimeout(function () {
            copyBtn.classList.remove('copied');
            copyBtn.innerHTML = '<i class="fas fa-copy" aria-hidden="true"></i><span>Copy</span>';
          }, 2000);
          if (typeof gtag === 'function') gtag('event', 'js_copy', { event_category: 'JavaScript Minifier' });
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () {
            setStatus('Copy failed', 'error');
          });
        } else {
          input.select();
          document.execCommand('copy');
          done();
        }
      });
    }

    if (downloadBtn) {
      downloadBtn.addEventListener('click', function () {
        if (!outputText) return;
        var blob = new Blob([outputText], { type: 'application/javascript;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = getDownloadName();
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        if (typeof gtag === 'function') gtag('event', 'js_download', { event_category: 'JavaScript Minifier' });
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        loadedFileName = '';
        input.value = '';
        refreshInput();
        clearOutput();
        setStatus('Paste JavaScript or open a .js file', 'idle');
        setTab('input');
        input.focus();
      });
    }

    if (sampleBtn) {
      sampleBtn.addEventListener('click', function () {
        loadedFileName = 'analytics-helper.js';
        input.value = SAMPLE_JS;
        refreshInput();
        setTab('input');
        run('minify', true);
        if (typeof gtag === 'function') gtag('event', 'js_sample', { event_category: 'JavaScript Minifier' });
      });
    }

    if (openBtn && fileInput) {
      openBtn.addEventListener('click', function () { fileInput.click(); });
      fileInput.addEventListener('change', function () {
        loadFile(fileInput.files && fileInput.files[0]);
        fileInput.value = '';
      });
    }

    if (errorBanner) {
      errorBanner.addEventListener('click', function () {
        if (currentErrorLine) jumpToLine(currentErrorLine);
      });
    }

    if (status) {
      status.addEventListener('click', function () {
        if (currentErrorLine) jumpToLine(currentErrorLine);
      });
    }

    input.addEventListener('input', function () {
      refreshInput();
      scheduleAutoRun();
    });

    if (lineNumbers) {
      input.addEventListener('scroll', function () {
        lineNumbers.scrollTop = input.scrollTop;
      });
    }

    input.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        run(activeMode, true);
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        var start = input.selectionStart;
        var end = input.selectionEnd;
        var tab = (indentSelect && indentSelect.value === '4') ? '    ' : '  ';
        input.value = input.value.slice(0, start) + tab + input.value.slice(end);
        input.selectionStart = input.selectionEnd = start + tab.length;
        refreshInput();
        scheduleAutoRun();
      }
    });

    if (editorContainer) {
      editorContainer.addEventListener('dragover', function (e) {
        e.preventDefault();
        if (dropOverlay) dropOverlay.hidden = false;
      });
      editorContainer.addEventListener('dragleave', function (e) {
        if (!editorContainer.contains(e.relatedTarget) && dropOverlay) {
          dropOverlay.hidden = true;
        }
      });
      editorContainer.addEventListener('drop', function (e) {
        e.preventDefault();
        if (dropOverlay) dropOverlay.hidden = true;
        var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        loadFile(file);
      });
    }

    if (tabInput) tabInput.addEventListener('click', function () { setTab('input'); });
    if (tabOutput) tabOutput.addEventListener('click', function () { setTab('output'); });

    initResizer();
    setModeButtons('minify');
    setWrap(true);
    refreshInput();
    clearOutput();
    input.focus();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bind);
    } else {
      bind();
    }
  }

  var api = { minify: minify, unminify: unminify, checkSyntax: checkSyntax, sample: SAMPLE_JS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.JsMinifier = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this);
