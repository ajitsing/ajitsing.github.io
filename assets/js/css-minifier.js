/**
 * CSS Minifier & Unminifier — 100% client-side CSS compressor and beautifier.
 * Uses a spec-aware tokenizer so strings, url(), data URIs, calc(),
 * custom properties, and /*! license comments are handled safely.
 */
(function (root) {
  'use strict';

  var SAMPLE_CSS = [
    '/*! Site Theme v2.4 | MIT License */',
    ':root {',
    '  --surface: #ffffff;',
    '  --ink: #292524;',
    '  --accent: #d97706;',
    '  --gap: 0px;',
    '}',
    '',
    '/* Base layout and typography */',
    'body {',
    '  margin: 0px 0px 0px 0px;',
    '  padding: 0.5rem 1.0rem 0.5rem 1.0rem;',
    '  color: var(--ink);',
    '  background-color: #ffffff;',
    '  font-weight: normal;',
    '  line-height: 1.6;',
    '}',
    '',
    '.card > .card-header {',
    '  width: calc(100% - 32px);',
    '  margin: 16px auto 16px auto;',
    '  padding: 12px 12px 12px 12px;',
    '  border: 1px solid #e7e0d5;',
    '  border-radius: 0.5rem;',
    '  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.08);',
    '}',
    '',
    '.card :hover {',
    '  color: #112233 !important;',
    '}',
    '',
    '.unused-rule {',
    '  /* removed when empty */',
    '}',
    '',
    '@media screen and (min-width: 768px) {',
    '  .card > .card-header {',
    '    width: calc(100% - 64px);',
    '    font-weight: bold;',
    '  }',
    '}'
  ].join('\n');

  var ZERO_UNITS_RE = /(^|[\s,:(])([+-]?)0(?:\.0+)?(?:px|em|rem|ex|ch|vw|vh|vmin|vmax|cm|mm|in|pt|pc)\b/gi;
  var SHORTHAND_PROPS = {
    margin: 1,
    padding: 1,
    'border-width': 1,
    'scroll-margin': 1,
    'scroll-padding': 1
  };
  var MATH_FUNCS = { calc: 1, min: 1, max: 1, clamp: 1 };

  /**
   * Tokenize CSS into strings, comments, urls, punctuation, whitespace, and text.
   */
  function tokenize(src) {
    var tokens = [];
    var i = 0;
    var len = src.length;

    while (i < len) {
      var c = src.charAt(i);

      // Comments
      if (c === '/' && src.charAt(i + 1) === '*') {
        var cEnd = src.indexOf('*/', i + 2);
        var val = cEnd === -1 ? src.slice(i) : src.slice(i, cEnd + 2);
        tokens.push({
          type: 'comment',
          value: val,
          license: val.charAt(2) === '!'
        });
        i = cEnd === -1 ? len : cEnd + 2;
        continue;
      }

      // Quoted strings
      if (c === '"' || c === "'") {
        var quote = c;
        var j = i + 1;
        while (j < len) {
          var ch = src.charAt(j);
          if (ch === '\\') {
            j += 2;
            continue;
          }
          if (ch === quote) {
            j++;
            break;
          }
          j++;
        }
        tokens.push({ type: 'string', value: src.slice(i, j) });
        i = j;
        continue;
      }

      // url(...) — preserve exact URI content (including data: URIs)
      if ((c === 'u' || c === 'U') && /^url\(\s*/i.test(src.slice(i, i + 16))) {
        var uMatch = src.slice(i, i + 32).match(/^url\(\s*/i);
        var uStart = i + uMatch[0].length;
        var first = src.charAt(uStart);
        if (first === '"' || first === "'") {
          var q = first;
          var uq = uStart + 1;
          while (uq < len) {
            if (src.charAt(uq) === '\\') { uq += 2; continue; }
            if (src.charAt(uq) === q) { uq++; break; }
            uq++;
          }
          while (uq < len && /\s/.test(src.charAt(uq))) uq++;
          if (src.charAt(uq) === ')') uq++;
          var quotedInner = src.slice(uStart, uq - (src.charAt(uq - 1) === ')' ? 1 : 0)).trim();
          tokens.push({ type: 'url', value: 'url(' + quotedInner + ')' });
          i = uq;
          continue;
        } else {
          var depth = 1;
          var k = uStart;
          while (k < len && depth > 0) {
            var uc = src.charAt(k);
            if (uc === '\\') { k += 2; continue; }
            if (uc === '(') depth++;
            else if (uc === ')') depth--;
            k++;
          }
          var rawInner = src.slice(uStart, depth === 0 ? k - 1 : k).trim();
          tokens.push({ type: 'url', value: 'url(' + rawInner + ')' });
          i = k;
          continue;
        }
      }

      // Whitespace
      if (/\s/.test(c)) {
        var wEnd = i + 1;
        while (wEnd < len && /\s/.test(src.charAt(wEnd))) wEnd++;
        tokens.push({ type: 'ws', value: src.slice(i, wEnd) });
        i = wEnd;
        continue;
      }

      // Structural punctuation
      if (c === '{' || c === '}' || c === ';' || c === ':' || c === ',' || c === '(' || c === ')') {
        tokens.push({ type: 'punct', value: c });
        i++;
        continue;
      }

      // !important as its own token (so #fff!important splits cleanly for highlight & unminify)
      if (c === '!' && /^!important\b/i.test(src.slice(i, i + 12))) {
        tokens.push({ type: 'text', value: src.slice(i, i + 10) });
        i += 10;
        continue;
      }

      // Other characters (identifiers, selectors, numbers, operators)
      var tEnd = i + 1;
      while (tEnd < len) {
        var nc = src.charAt(tEnd);
        if (
          /\s/.test(nc) ||
          nc === '{' || nc === '}' || nc === ';' || nc === ':' || nc === ',' ||
          nc === '(' || nc === ')' || nc === '"' || nc === "'" ||
          (nc === '!' && /^!important\b/i.test(src.slice(tEnd, tEnd + 12))) ||
          (nc === '/' && src.charAt(tEnd + 1) === '*')
        ) {
          break;
        }
        tEnd++;
      }
      tokens.push({ type: 'text', value: src.slice(i, tEnd) });
      i = tEnd;
    }

    return tokens;
  }

  /**
   * Check for unbalanced braces, parens, unclosed strings, or unclosed comments.
   * Returns null if balanced, or { line, message }.
   */
  function checkSyntax(src) {
    var i = 0;
    var len = src.length;
    var line = 1;
    var braceStack = [];
    var parenStack = [];

    while (i < len) {
      var c = src.charAt(i);
      if (c === '\n') { line++; i++; continue; }

      if (c === '/' && src.charAt(i + 1) === '*') {
        var startLine = line;
        var cEnd = src.indexOf('*/', i + 2);
        if (cEnd === -1) {
          return { line: startLine, message: 'Unclosed comment starting on line ' + startLine };
        }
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
          var ch = src.charAt(j);
          if (ch === '\\') {
            if (src.charAt(j + 1) === '\n') line++;
            j += 2;
            continue;
          }
          if (ch === '\n') {
            return { line: qLine, message: 'Unclosed string on line ' + qLine };
          }
          if (ch === q) { closed = true; j++; break; }
          j++;
        }
        if (!closed) return { line: qLine, message: 'Unclosed string on line ' + qLine };
        i = j;
        continue;
      }

      if (c === '{') braceStack.push(line);
      else if (c === '}') {
        if (!braceStack.length) return { line: line, message: 'Unexpected closing "}" on line ' + line };
        braceStack.pop();
      } else if (c === '(') parenStack.push(line);
      else if (c === ')') {
        if (!parenStack.length) return { line: line, message: 'Unexpected closing ")" on line ' + line };
        parenStack.pop();
      }
      i++;
    }

    if (braceStack.length) {
      var bl = braceStack[braceStack.length - 1];
      return { line: bl, message: 'Unclosed "{" opened on line ' + bl };
    }
    if (parenStack.length) {
      var pl = parenStack[parenStack.length - 1];
      return { line: pl, message: 'Unclosed "(" opened on line ' + pl };
    }
    return null;
  }

  /**
   * Shorten 6-digit and 8-digit hex colors when safe (#ffffff -> #fff, #aabbccdd -> #abcd).
   */
  function shortenHexColors(str) {
    return str.replace(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6})\b/g, function (match, hex) {
      var h = hex.toLowerCase();
      if (h.length === 6 && h[0] === h[1] && h[2] === h[3] && h[4] === h[5]) {
        return '#' + h[0] + h[2] + h[4];
      }
      if (h.length === 8 && h[0] === h[1] && h[2] === h[3] && h[4] === h[5] && h[6] === h[7]) {
        return '#' + h[0] + h[2] + h[4] + h[6];
      }
      return '#' + h;
    });
  }

  /**
   * Collapse 4/3/2-value box shorthands (margin, padding, border-width, etc.).
   */
  function collapseShorthand(val) {
    var important = '';
    var cleaned = val.trim();
    if (/!important$/i.test(cleaned)) {
      important = '!important';
      cleaned = cleaned.replace(/\s*!important$/i, '').trim();
    }
    // Skip if value contains functions, slashes, or commas
    if (/[(),/]/.test(cleaned)) return val;
    var parts = cleaned.split(/\s+/);
    if (parts.length < 2 || parts.length > 4) return val;

    var a = parts[0];
    var b = parts[1];
    var c = parts.length >= 3 ? parts[2] : a;
    var d = parts.length === 4 ? parts[3] : b;

    var out;
    if (a === b && b === c && c === d) out = a;
    else if (a === c && b === d) out = a + ' ' + b;
    else if (b === d) out = a + ' ' + b + ' ' + c;
    else out = a + ' ' + b + ' ' + c + ' ' + d;

    return out + important;
  }

  /**
   * Optimize a single CSS declaration value (already stripped of comments, preserving strings/urls).
   */
  function optimizeDeclarationValue(prop, valueTokens, optimizeValues) {
    var propLower = prop.toLowerCase();
    var isCustomProp = propLower.indexOf('--') === 0;
    var mathDepth = 0;
    var parenStack = [];
    var out = '';

    for (var i = 0; i < valueTokens.length; i++) {
      var tok = valueTokens[i];
      var prev = i > 0 ? valueTokens[i - 1] : null;
      var next = i + 1 < valueTokens.length ? valueTokens[i + 1] : null;

      if (tok.type === 'string' || tok.type === 'url') {
        out += tok.value;
        continue;
      }

      if (tok.type === 'comment') {
        if (tok.license) out += tok.value;
        continue;
      }

      if (tok.type === 'punct') {
        if (tok.value === '(') {
          var fnName = prev && prev.type === 'text' ? prev.value.toLowerCase() : '';
          var isMath = !!MATH_FUNCS[fnName];
          parenStack.push(isMath);
          if (isMath) mathDepth++;
          out += '(';
        } else if (tok.value === ')') {
          var popped = parenStack.pop();
          if (popped) mathDepth = Math.max(0, mathDepth - 1);
          out += ')';
        } else if (tok.value === ',') {
          out += ',';
        } else {
          out += tok.value;
        }
        continue;
      }

      if (tok.type === 'ws') {
        if (!prev || !next) continue;
        // Never keep space right after ( or , or right before ) or ,
        if (prev.type === 'punct' && (prev.value === '(' || prev.value === ',')) continue;
        if (next.type === 'punct' && (next.value === ')' || next.value === ',')) continue;
        // Remove space before !important
        if (next.type === 'text' && /^!important$/i.test(next.value)) continue;
        // Inside calc/min/max/clamp, preserve space around + and -
        if (mathDepth > 0) {
          var prevVal = prev.type === 'text' ? prev.value : '';
          var nextVal = next.type === 'text' ? next.value : '';
          if (prevVal === '+' || prevVal === '-' || nextVal === '+' || nextVal === '-') {
            out += ' ';
            continue;
          }
          if (prevVal === '*' || prevVal === '/' || nextVal === '*' || nextVal === '/') {
            continue;
          }
        }
        out += ' ';
        continue;
      }

      // Text token
      var v = tok.value;
      if (optimizeValues) {
        v = shortenHexColors(v);
        // Strip leading zeros on decimals: 0.5 -> .5, -0.5rem -> -.5rem
        v = v.replace(/(^|[^\d.])([+-]?)0(\.\d+)/g, '$1$2$3');
        // Strip trailing zeros after decimal: 1.0rem -> 1rem, 0.50 -> .5
        v = v.replace(/(\.\d*?[1-9])0+(?=[a-z%]*($|[^\d]))/gi, '$1');
        v = v.replace(/(\d+)\.0+(?=[a-z%]*($|[^\d]))/gi, '$1');
        // Strip units on zero lengths (never in custom properties or inside calc/min/max/clamp)
        if (!isCustomProp && mathDepth === 0) {
          v = v.replace(ZERO_UNITS_RE, '$10');
        }
        // Normalize !important case
        if (/^!important$/i.test(v)) v = '!important';
      }
      out += v;
    }

    // Clean up any leftover space before !important
    out = out.replace(/\s+!important/gi, '!important').trim();

    if (optimizeValues && !isCustomProp) {
      if (propLower === 'font-weight') {
        if (/^normal$/i.test(out)) out = '400';
        else if (/^bold$/i.test(out)) out = '700';
      } else if (SHORTHAND_PROPS[propLower]) {
        out = collapseShorthand(out);
      }
    }

    return out;
  }

  /**
   * Minify a CSS selector or at-rule prelude cleanly.
   */
  function minifyPrelude(tokens, keepLicenseComments) {
    var out = '';
    var isAtRule = false;
    for (var f = 0; f < tokens.length; f++) {
      if (tokens[f].type === 'text') {
        isAtRule = tokens[f].value.charAt(0) === '@';
        break;
      }
    }

    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      var prev = i > 0 ? tokens[i - 1] : null;
      var next = i + 1 < tokens.length ? tokens[i + 1] : null;

      if (tok.type === 'comment') {
        if (keepLicenseComments && tok.license) out += tok.value;
        continue;
      }
      if (tok.type === 'string' || tok.type === 'url') {
        out += tok.value;
        continue;
      }
      if (tok.type === 'punct') {
        out += tok.value;
        continue;
      }
      if (tok.type === 'ws') {
        if (!prev || !next) continue;
        // Drop space around commas
        if ((prev.type === 'punct' && prev.value === ',') || (next.type === 'punct' && next.value === ',')) continue;
        // Drop space inside parentheses
        if (prev.type === 'punct' && prev.value === '(') continue;
        if (next.type === 'punct' && next.value === ')') continue;
        // In at-rules like @media (min-width: 768px), drop space around :
        if (isAtRule && ((prev.type === 'punct' && prev.value === ':') || (next.type === 'punct' && next.value === ':'))) continue;
        // In selectors, drop space around combinators >, ~, +
        if (!isAtRule) {
          if (prev.type === 'text' && (prev.value === '>' || prev.value === '~' || prev.value === '+')) continue;
          if (next.type === 'text' && (next.value === '>' || next.value === '~' || next.value === '+')) continue;
        }
        // In at-rules, keep space between keyword (and/not/or/only) and (
        out += ' ';
        continue;
      }

      // Text token in selector: strip spaces around combinators glued inside text? No, combinators are separated by ws.
      out += tok.value;
    }

    return out.trim();
  }

  /**
   * Parse token stream into a lightweight AST of rules, at-rules, declarations, and comments.
   */
  function parseBlock(tokens, startIdx) {
    var nodes = [];
    var buf = [];
    var i = startIdx;
    var len = tokens.length;

    function flushDeclaration() {
      // Find first top-level ':' (outside parens)
      var colonIdx = -1;
      var pDepth = 0;
      for (var k = 0; k < buf.length; k++) {
        if (buf[k].type === 'punct' && buf[k].value === '(') pDepth++;
        else if (buf[k].type === 'punct' && buf[k].value === ')') pDepth = Math.max(0, pDepth - 1);
        else if (pDepth === 0 && buf[k].type === 'punct' && buf[k].value === ':') {
          colonIdx = k;
          break;
        }
      }

      // Trim leading/trailing ws
      var firstNonWs = 0;
      while (firstNonWs < buf.length && buf[firstNonWs].type === 'ws') firstNonWs++;
      if (firstNonWs >= buf.length) {
        buf = [];
        return;
      }

      // At-rule statement without block (e.g. @import, @charset, @layer a, b;)
      var firstTok = buf[firstNonWs];
      if (firstTok.type === 'text' && firstTok.value.charAt(0) === '@') {
        nodes.push({ type: 'at-statement', tokens: buf.slice(firstNonWs) });
        buf = [];
        return;
      }

      if (colonIdx !== -1) {
        var propTokens = buf.slice(firstNonWs, colonIdx);
        var valTokens = buf.slice(colonIdx + 1);
        var propName = '';
        for (var p = 0; p < propTokens.length; p++) {
          if (propTokens[p].type !== 'comment' && propTokens[p].type !== 'ws') {
            propName += propTokens[p].value;
          }
        }
        if (propName) {
          nodes.push({ type: 'decl', prop: propName, valueTokens: valTokens });
        }
      } else {
        // Standalone comment(s) or unknown fragment
        var hasContent = false;
        for (var c = 0; c < buf.length; c++) {
          if (buf[c].type === 'comment') {
            nodes.push({ type: 'comment', value: buf[c].value, license: buf[c].license });
          } else if (buf[c].type !== 'ws') {
            hasContent = true;
          }
        }
        if (hasContent) {
          nodes.push({ type: 'raw', tokens: buf.slice(firstNonWs) });
        }
      }
      buf = [];
    }

    while (i < len) {
      var tok = tokens[i];

      if (tok.type === 'comment' && buf.every(function (t) { return t.type === 'ws'; })) {
        nodes.push({ type: 'comment', value: tok.value, license: tok.license });
        buf = [];
        i++;
        continue;
      }

      if (tok.type === 'punct' && tok.value === '{') {
        var parsed = parseBlock(tokens, i + 1);
        nodes.push({
          type: 'block',
          preludeTokens: buf,
          children: parsed.nodes
        });
        buf = [];
        i = parsed.nextIdx;
        continue;
      }

      if (tok.type === 'punct' && tok.value === '}') {
        flushDeclaration();
        return { nodes: nodes, nextIdx: i + 1 };
      }

      if (tok.type === 'punct' && tok.value === ';') {
        flushDeclaration();
        i++;
        continue;
      }

      buf.push(tok);
      i++;
    }

    flushDeclaration();
    return { nodes: nodes, nextIdx: i };
  }

  function serializeMinified(nodes, opts, stats) {
    var parts = [];
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.type === 'comment') {
        if (opts.keepLicenseComments && node.license) {
          parts.push(node.value);
        } else {
          stats.commentsRemoved++;
        }
        continue;
      }

      if (node.type === 'at-statement') {
        var stmt = minifyPrelude(node.tokens, opts.keepLicenseComments);
        if (stmt) parts.push(stmt + ';');
        continue;
      }

      if (node.type === 'decl') {
        var val = optimizeDeclarationValue(node.prop, node.valueTokens, opts.optimizeValues);
        parts.push(node.prop + ':' + val + ';');
        stats.declarations++;
        continue;
      }

      if (node.type === 'raw') {
        var raw = minifyPrelude(node.tokens, opts.keepLicenseComments);
        if (raw) parts.push(raw + ';');
        continue;
      }

      if (node.type === 'block') {
        var prelude = minifyPrelude(node.preludeTokens, opts.keepLicenseComments);
        var inner = serializeMinified(node.children, opts, stats);
        // Strip trailing semicolon right before '}'
        if (inner.charAt(inner.length - 1) === ';') {
          inner = inner.slice(0, -1);
        }
        if (!inner && opts.removeEmpty) {
          stats.emptyRemoved++;
          continue;
        }
        stats.rules++;
        parts.push(prelude + '{' + inner + '}');
      }
    }
    return parts.join('');
  }

  /**
   * Minify CSS string. Returns { css, stats }.
   */
  function minify(src, options) {
    var opts = {
      keepLicenseComments: !options || options.keepLicenseComments !== false,
      optimizeValues: !options || options.optimizeValues !== false,
      removeEmpty: !options || options.removeEmpty !== false
    };
    var stats = { rules: 0, declarations: 0, commentsRemoved: 0, emptyRemoved: 0 };
    var tokens = tokenize(String(src || ''));
    var ast = parseBlock(tokens, 0).nodes;
    var css = serializeMinified(ast, opts, stats);
    return { css: css, stats: stats };
  }

  /**
   * Format a selector / at-rule prelude for Unminify (Beautify) mode.
   */
  function formatPrelude(tokens) {
    var out = '';
    var isAtRule = false;
    for (var f = 0; f < tokens.length; f++) {
      if (tokens[f].type === 'text') {
        isAtRule = tokens[f].value.charAt(0) === '@';
        break;
      }
    }

    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      var prev = i > 0 ? tokens[i - 1] : null;
      var next = i + 1 < tokens.length ? tokens[i + 1] : null;

      if (tok.type === 'comment') {
        out += tok.value + ' ';
        continue;
      }
      if (tok.type === 'string' || tok.type === 'url') {
        out += tok.value;
        continue;
      }
      if (tok.type === 'punct') {
        if (tok.value === ',') {
          out += ', ';
        } else if (tok.value === ':' && isAtRule) {
          out += ': ';
        } else {
          out += tok.value;
        }
        continue;
      }
      if (tok.type === 'ws') {
        if (!prev || !next) continue;
        if (prev.type === 'punct' && (prev.value === ',' || prev.value === '(')) continue;
        if (next.type === 'punct' && (next.value === ',' || next.value === ')')) continue;
        if (isAtRule && prev.type === 'punct' && prev.value === ':') continue;
        out += ' ';
        continue;
      }
      if (!isAtRule && (tok.value === '>' || tok.value === '~' || tok.value === '+')) {
        if (out && out.charAt(out.length - 1) !== ' ') out += ' ';
        out += tok.value;
        if (next && next.type !== 'ws') out += ' ';
        continue;
      }
      if (!isAtRule && /[>~+]/.test(tok.value) && tok.value.indexOf('[') === -1) {
        // Expand glued combinators in minified selectors (e.g. .card>.title -> .card > .title)
        out += tok.value.replace(/([^\s>~+])([>~+])([^\s>~+])/g, '$1 $2 $3');
        continue;
      }
      out += tok.value;
    }

    return out.replace(/\s+/g, ' ').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').trim();
  }

  /**
   * Format a declaration value for Unminify (Beautify) mode.
   */
  function formatDeclValue(tokens) {
    var out = '';
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      var prev = i > 0 ? tokens[i - 1] : null;
      var next = i + 1 < tokens.length ? tokens[i + 1] : null;

      if (tok.type === 'string' || tok.type === 'url' || tok.type === 'comment') {
        out += tok.value;
        continue;
      }
      if (tok.type === 'punct') {
        if (tok.value === ',') out += ', ';
        else out += tok.value;
        continue;
      }
      if (tok.type === 'ws') {
        if (!prev || !next) continue;
        if (prev.type === 'punct' && (prev.value === ',' || prev.value === '(')) continue;
        if (next.type === 'punct' && (next.value === ',' || next.value === ')')) continue;
        out += ' ';
        continue;
      }
      if (/^!important$/i.test(tok.value)) {
        if (out && out.charAt(out.length - 1) !== ' ') out += ' ';
        out += '!important';
        continue;
      }
      out += tok.value;
    }
    return out.trim();
  }

  function serializeBeautified(nodes, indentStr, depth, stats) {
    var pad = indentStr.repeat(depth);
    var lines = [];

    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var isLast = i === nodes.length - 1;

      if (node.type === 'comment') {
        lines.push(pad + node.value);
        continue;
      }

      if (node.type === 'at-statement') {
        var stmt = formatPrelude(node.tokens);
        if (stmt) lines.push(pad + stmt + ';');
        continue;
      }

      if (node.type === 'decl') {
        var val = formatDeclValue(node.valueTokens);
        lines.push(pad + node.prop + ': ' + val + ';');
        stats.declarations++;
        continue;
      }

      if (node.type === 'raw') {
        var raw = formatPrelude(node.tokens);
        if (raw) lines.push(pad + raw + ';');
        continue;
      }

      if (node.type === 'block') {
        stats.rules++;
        var prelude = formatPrelude(node.preludeTokens);
        if (!node.children.length) {
          lines.push(pad + prelude + ' {}');
        } else {
          lines.push(pad + prelude + ' {');
          var body = serializeBeautified(node.children, indentStr, depth + 1, stats);
          if (body) lines.push(body);
          lines.push(pad + '}');
        }
        if (depth === 0 && !isLast) lines.push('');
      }
    }

    return lines.join('\n');
  }

  /**
   * Unminify / Beautify CSS string. Returns { css, stats }.
   */
  function unminify(src, options) {
    var indentSize = options && Number(options.indentSize);
    var indentStr = indentSize === 4 ? '    ' : '  ';
    var stats = { rules: 0, declarations: 0, commentsRemoved: 0, emptyRemoved: 0 };
    var tokens = tokenize(String(src || ''));
    var ast = parseBlock(tokens, 0).nodes;
    var css = serializeBeautified(ast, indentStr, 0, stats);
    return { css: css, stats: stats };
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
    return '<span class="cm-' + cls + '">' + escapeHtml(value) + '</span>';
  }

  var HIGHLIGHT_LIMIT = 60000;
  var MAX_GUTTER_LINES = 5000;

  function highlightCss(src) {
    // Skip DOM tokenizing for large outputs to keep rendering instant
    if (src.length > HIGHLIGHT_LIMIT) return escapeHtml(src);

    var tokens = tokenize(src);
    var out = '';
    var inDeclValue = false;
    var braceDepth = 0;

    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      if (tok.type === 'ws') {
        out += escapeHtml(tok.value);
        continue;
      }
      if (tok.type === 'comment') {
        out += span('comment', tok.value);
        continue;
      }
      if (tok.type === 'string' || tok.type === 'url') {
        out += span('string', tok.value);
        continue;
      }
      if (tok.type === 'punct') {
        if (tok.value === '{') {
          braceDepth++;
          inDeclValue = false;
        } else if (tok.value === '}') {
          braceDepth = Math.max(0, braceDepth - 1);
          inDeclValue = false;
        } else if (tok.value === ';') {
          inDeclValue = false;
        } else if (tok.value === ':' && braceDepth > 0 && !inDeclValue) {
          // Check if this is a declaration colon vs pseudo-class in nested selector
          var looksLikeSelector = false;
          for (var look = i + 1; look < tokens.length; look++) {
            var lt = tokens[look];
            if (lt.type === 'punct' && (lt.value === ';' || lt.value === '}')) break;
            if (lt.type === 'punct' && lt.value === '{') { looksLikeSelector = true; break; }
          }
          if (!looksLikeSelector) inDeclValue = true;
        }
        out += span('punct', tok.value);
        continue;
      }

      // Text token
      var v = tok.value;
      if (v.charAt(0) === '@') {
        out += span('atrule', v);
      } else if (/^!important$/i.test(v)) {
        out += span('important', v);
      } else if (inDeclValue) {
        if (/^#[0-9a-fA-F]{3,8}$/.test(v)) {
          out += span('color', v);
        } else if (/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[a-z%]+)?$/i.test(v)) {
          out += span('num', v);
        } else {
          out += span('val', v);
        }
      } else if (braceDepth > 0) {
        // Property name if followed by ':' before '{'
        var isProp = false;
        for (var k = i + 1; k < tokens.length; k++) {
          var nt = tokens[k];
          if (nt.type === 'ws' || nt.type === 'comment') continue;
          if (nt.type === 'punct' && nt.value === ':') {
            // Confirm not a nested selector with '{'
            var hasBrace = false;
            for (var m = k + 1; m < tokens.length; m++) {
              if (tokens[m].type === 'punct' && (tokens[m].value === ';' || tokens[m].value === '}')) break;
              if (tokens[m].type === 'punct' && tokens[m].value === '{') { hasBrace = true; break; }
            }
            isProp = !hasBrace;
          }
          break;
        }
        out += span(isProp ? 'prop' : 'selector', v);
      } else {
        out += span('selector', v);
      }
    }

    return out;
  }

  /* ------------------------------------------------------------------------ */
  /* Formatting & Gzip Size Helpers                                           */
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

  /* ------------------------------------------------------------------------ */
  /* UI Binding                                                               */
  /* ------------------------------------------------------------------------ */

  function bind() {
    var MOBILE_QUERY = '(max-width: 767px)';
    var input = document.getElementById('css-input');
    var outputPre = document.getElementById('css-output');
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
    var optimizeToggle = document.getElementById('optimize-toggle');
    var wrapBtn = document.getElementById('wrap-btn');
    var status = document.getElementById('result-status');
    var inputMeta = document.getElementById('input-meta');
    var charCount = document.getElementById('char-count');
    var statsBar = document.getElementById('css-stats');
    var statOrig = document.getElementById('stat-original');
    var statOut = document.getElementById('stat-output');
    var statSavedWrap = document.getElementById('stat-saved-wrap');
    var statSaved = document.getElementById('stat-saved');
    var statGzipWrap = document.getElementById('stat-gzip-wrap');
    var statGzip = document.getElementById('stat-gzip');
    var statRules = document.getElementById('stat-rules');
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

    function countLines(text) {
      if (!text) return 1;
      var count = 1;
      var idx = -1;
      while ((idx = text.indexOf('\n', idx + 1)) !== -1) count++;
      return count;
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
      var lineHeight = 20;
      input.scrollTop = Math.max(0, (lineNum - 3) * lineHeight);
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
        outputPlaceholder.textContent = 'Minified CSS will appear here';
      }
      if (outputLabel) outputLabel.textContent = 'Minified CSS';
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
        statSavedWrap.classList.remove('css-stat--saved', 'css-stat--grew');
        if (diff >= 0) {
          statSavedWrap.classList.add('css-stat--saved');
          statSaved.textContent = '-' + formatBytes(diff) + ' (-' + pct.toFixed(1) + '%)';
        } else {
          statSavedWrap.classList.add('css-stat--grew');
          statSaved.textContent = '+' + formatBytes(-diff) + ' (+' + pct.toFixed(1) + '%)';
        }
      }
      if (statRules) {
        var summary = stats.rules + (stats.rules === 1 ? ' rule' : ' rules');
        if (stats.commentsRemoved > 0) {
          summary += ', ' + stats.commentsRemoved + (stats.commentsRemoved === 1 ? ' comment' : ' comments') + ' stripped';
        }
        statRules.textContent = summary;
      }

      statsBar.hidden = false;

      // Live native gzip comparison (100% browser-side)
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
        setStatus('Paste CSS or open a .css file', 'idle');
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
            optimizeValues: optimizeToggle ? optimizeToggle.checked : true,
            removeEmpty: true
          });
          if (explicitAction) setWrap(true);
        } else {
          result = unminify(source, {
            indentSize: indentSelect ? Number(indentSelect.value) : 2
          });
          if (explicitAction) setWrap(false);
        }

        outputText = result.css;
        if (outputPlaceholder) {
          outputPlaceholder.hidden = true;
          outputPlaceholder.setAttribute('hidden', '');
        }
        if (outputPre) {
          outputPre.hidden = false;
          outputPre.removeAttribute('hidden');
          if (result.css.length > HIGHLIGHT_LIMIT) {
            outputPre.textContent = result.css;
          } else {
            try {
              outputPre.innerHTML = highlightCss(result.css);
            } catch (e) {
              outputPre.textContent = result.css;
            }
          }
        }
        if (outputLabel) {
          outputLabel.textContent = mode === 'minify' ? 'Minified CSS' : 'Unminified CSS';
        }
        if (charCount) charCount.textContent = fmtMeta(result.css);
        if (swapBtn) swapBtn.disabled = false;
        if (downloadBtn) downloadBtn.disabled = false;

        updateStats(source, result.css, result.stats);

        if (syntaxErr) {
          setStatus('Warning: ' + syntaxErr.message, 'error');
        } else if (mode === 'minify') {
          var origB = byteLength(source);
          var outB = byteLength(result.css);
          var pct = origB > 0 ? (((origB - outB) / origB) * 100).toFixed(1) : '0.0';
          setStatus('Minified (' + pct + '% smaller)', 'ok');
        } else {
          setStatus('Unminified and formatted', 'ok');
        }

        if (explicitAction && isMobile()) setTab('output');
        if (explicitAction && typeof gtag === 'function') {
          gtag('event', mode === 'minify' ? 'css_minify' : 'css_unminify', {
            event_category: 'CSS Minifier'
          });
        }
      } catch (err) {
        clearOutput();
        setStatus('Could not process this CSS.', 'error');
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
      var base = loadedFileName ? loadedFileName.replace(/\.min\.css$/i, '').replace(/\.css$/i, '') : 'styles';
      return activeMode === 'minify' ? base + '.min.css' : base + '.css';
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
    if (optimizeToggle) {
      optimizeToggle.addEventListener('change', function () {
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
          if (typeof gtag === 'function') gtag('event', 'css_copy', { event_category: 'CSS Minifier' });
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
        var blob = new Blob([outputText], { type: 'text/css;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = getDownloadName();
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        if (typeof gtag === 'function') gtag('event', 'css_download', { event_category: 'CSS Minifier' });
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        loadedFileName = '';
        input.value = '';
        refreshInput();
        clearOutput();
        setStatus('Paste CSS or open a .css file', 'idle');
        setTab('input');
        input.focus();
      });
    }

    if (sampleBtn) {
      sampleBtn.addEventListener('click', function () {
        loadedFileName = 'theme.css';
        input.value = SAMPLE_CSS;
        refreshInput();
        setTab('input');
        run('minify', true);
        if (typeof gtag === 'function') gtag('event', 'css_sample', { event_category: 'CSS Minifier' });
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

  var api = { minify: minify, unminify: unminify, checkSyntax: checkSyntax, sample: SAMPLE_CSS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CssMinifier = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this);
