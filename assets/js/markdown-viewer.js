(function () {
  'use strict';

  var STORAGE_KEY = 'md_viewer_draft_v1';

  var SAMPLE_MD = [
    '# Markdown Viewer',
    '',
    'Preview **GitHub Flavored Markdown** side by side with a live outline, HTML export, and clean PDF print. Everything runs locally in your browser.',
    '',
    '> [!TIP]',
    '> Drop any `.md` file onto the editor, or press <kbd>Ctrl</kbd> + <kbd>B</kbd> for bold, <kbd>Ctrl</kbd> + <kbd>I</kbd> for italic, and <kbd>Ctrl</kbd> + <kbd>K</kbd> to insert a link.',
    '',
    '## Release Checklist',
    '',
    '- [x] Parse headings, lists, and blockquotes',
    '- [x] Support GFM tables and column alignment',
    '- [x] Syntax highlight fenced code blocks',
    '- [ ] Click any checkbox in the preview to toggle it in the source',
    '',
    '## Feature Matrix',
    '',
    '| Feature | Status | Shortcut / Action |',
    '| :--- | :---: | ---: |',
    '| Live split preview | Ready | Split / Editor / Preview |',
    '| Table of contents | Ready | Outline button |',
    '| HTML source view | Ready | Rendered / HTML toggle |',
    '| Standalone export | Ready | Copy HTML, .md, .html, PDF |',
    '',
    '## Code Example',
    '',
    '```javascript',
    '// 100% client-side Markdown rendering',
    'async function loadReadme(file) {',
    '  const text = await file.text();',
    '  return { name: file.name, lines: text.split("\\n").length };',
    '}',
    '```',
    '',
    '```json',
    '{',
    '  "name": "markdown-viewer",',
    '  "clientSide": true,',
    '  "features": ["gfm", "tables", "task-lists", "toc", "html-export"]',
    '}',
    '```',
    '',
    '## Formatting Notes',
    '',
    'You can mix *italic*, **bold**, ***bold italic***, ~~strikethrough~~, and `inline code` in the same paragraph. Links like [Markdown Guide](https://www.markdownguide.org) open safely in a new tab.',
    '',
    '> Good documentation is read ten times more often than it is written.',
    '',
    '---',
    '',
    '<details>',
    '<summary>Collapsible section example</summary>',
    'Safe HTML tags like `<details>`, `<summary>`, `<kbd>`, and <mark>mark</mark> work out of the box while scripts and event handlers are blocked.',
    '</details>'
  ].join('\n');

  function track(action, label) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', action, {
        event_category: 'Markdown Viewer',
        event_label: label || ''
      });
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeUrl(rawUrl, isImage) {
    if (!rawUrl) return '';
    var trimmed = rawUrl.trim().replace(/^<|>$/g, '');
    if (!trimmed) return '';

    // Strip control chars and whitespace before checking scheme
    var normalized = trimmed.replace(/[\u0000-\u001F\u007F\s]+/g, '').toLowerCase();

    if (
      normalized.indexOf('http://') === 0 ||
      normalized.indexOf('https://') === 0 ||
      normalized.indexOf('mailto:') === 0 ||
      normalized.charAt(0) === '#' ||
      normalized.charAt(0) === '/'
    ) {
      return escapeHtml(trimmed);
    }

    if (isImage && /^data:image\/(png|jpeg|jpg|gif|webp|avif);base64,[a-z0-9+/=]+$/i.test(normalized)) {
      return escapeHtml(trimmed);
    }

    // Relative paths without any scheme colon before slash
    if (/^[a-z0-9._~/?#\[\]@!$&'()*+,;=%-]+$/i.test(normalized) && !/^[a-z][a-z0-9+.-]*:/i.test(normalized)) {
      return escapeHtml(trimmed);
    }

    return '';
  }

  function slugify(text, counts) {
    var base = text
      .toLowerCase()
      .replace(/<[^>]+>/g, '')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-') || 'section';
    if (!counts[base]) {
      counts[base] = 1;
      return base;
    }
    counts[base] += 1;
    return base + '-' + counts[base];
  }

  /* Lightweight client-side syntax highlighter */
  function highlightCode(code, lang) {
    var l = (lang || '').toLowerCase().trim();
    var escaped = escapeHtml(code);
    if (!l || l === 'text' || l === 'txt' || l === 'plain') return escaped;

    var tokens = [];
    function stash(cls, text) {
      var idx = tokens.length;
      tokens.push('<span class="md-tok-' + cls + '">' + text + '</span>');
      return '\u0000T' + idx + '\u0000';
    }

    if (l === 'json' || l === 'jsonc') {
      escaped = escaped
        .replace(/\/\/[^\n]*/g, function (m) { return stash('com', m); })
        .replace(/&quot;(?:\\.|[^&]|&(?!quot;))*&quot;(?=\s*:)/g, function (m) { return stash('key', m); })
        .replace(/&quot;(?:\\.|[^&]|&(?!quot;))*&quot;/g, function (m) { return stash('str', m); })
        .replace(/\b(true|false|null)\b/g, function (m) { return stash('kw', m); })
        .replace(/-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/g, function (m) { return stash('num', m); });
    } else if (l === 'html' || l === 'xml' || l === 'svg') {
      escaped = escaped
        .replace(/&lt;!--[\s\S]*?--&gt;/g, function (m) { return stash('com', m); })
        .replace(/(&lt;\/?)([a-zA-Z][\w:-]*)/g, function (_, p1, tag) { return p1 + stash('tag', tag); })
        .replace(/(&quot;[^&]*?&quot;|&#39;[^&]*?&#39;)/g, function (m) { return stash('str', m); });
    } else if (l === 'bash' || l === 'sh' || l === 'shell' || l === 'zsh' || l === 'yaml' || l === 'yml' || l === 'python' || l === 'py') {
      escaped = escaped
        .replace(/(^|\s)#[^\n]*/gm, function (m) { return stash('com', m); })
        .replace(/(&quot;(?:\\.|[^&]|&(?!quot;))*&quot;|&#39;(?:\\.|[^&]|&(?!#39;))*&#39;)/g, function (m) { return stash('str', m); });
      if (l === 'yaml' || l === 'yml') {
        escaped = escaped
          .replace(/^(\s*[\w.-]+)(?=:)/gm, function (m) { return stash('key', m); })
          .replace(/\b(true|false|null|yes|no)\b/gi, function (m) { return stash('kw', m); })
          .replace(/\b\d+(?:\.\d+)?\b/g, function (m) { return stash('num', m); });
      } else {
        escaped = escaped
          .replace(/\b(def|class|return|import|from|as|if|elif|else|for|while|in|try|except|with|async|await|None|True|False|export|echo|cd|sudo|if|then|fi|do|done)\b/g, function (m) { return stash('kw', m); })
          .replace(/\b\d+(?:\.\d+)?\b/g, function (m) { return stash('num', m); });
      }
    } else {
      escaped = escaped
        .replace(/\/\*[\s\S]*?\*\//g, function (m) { return stash('com', m); })
        .replace(/\/\/[^\n]*/g, function (m) { return stash('com', m); })
        .replace(/(&quot;(?:\\.|[^&]|&(?!quot;))*&quot;|&#39;(?:\\.|[^&]|&(?!#39;))*&#39;|`[^`]*`)/g, function (m) { return stash('str', m); })
        .replace(/\b(const|let|var|function|return|async|await|if|else|for|while|switch|case|break|continue|class|extends|new|import|export|default|from|try|catch|finally|throw|typeof|instanceof|true|false|null|undefined|SELECT|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|ON|GROUP|ORDER|BY|LIMIT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|AS|AND|OR|NOT|IN|pub|fn|struct|impl|enum|match|package|func|type|interface|go|defer|public|private|static|void|int|string|bool)\b/g, function (m) { return stash('kw', m); })
        .replace(/\b\d+(?:\.\d+)?\b/g, function (m) { return stash('num', m); });
    }

    return escaped.replace(/\u0000T(\d+)\u0000/g, function (_, idx) {
      return tokens[Number(idx)];
    });
  }

  /* Inline Markdown Parser */
  var SAFE_INLINE_TAGS = {
    br: true, hr: true, kbd: true, sub: true, sup: true,
    mark: true, del: true, ins: true, code: true,
    details: true, summary: true
  };

  function parseInline(text, refLinks) {
    if (!text) return '';
    var tokens = [];
    function put(html) {
      var id = tokens.length;
      tokens.push(html);
      return '\u0001I' + id + '\u0001';
    }

    var s = text;

    // 1. Multi-backtick inline code spans
    s = s.replace(/(`+)([\s\S]*?)\1/g, function (_, ticks, inner) {
      var content = inner;
      if (content.length >= 2 && content.charAt(0) === ' ' && content.charAt(content.length - 1) === ' ' && content.trim() !== '') {
        content = content.slice(1, -1);
      }
      return put('<code>' + escapeHtml(content) + '</code>');
    });

    // 2. Backslash escapes
    s = s.replace(/\\([\\`*_{}\[\]()#+\-.!~|<>])/g, function (_, ch) {
      return put(escapeHtml(ch));
    });

    // 3. Preserve allowlisted safe HTML tags (no attributes allowed except open on details)
    s = s.replace(/<(\/?)([a-zA-Z]+)(\s+open)?\s*(\/?)>/g, function (full, slash, tag, openAttr, selfClose) {
      var lower = tag.toLowerCase();
      if (!SAFE_INLINE_TAGS[lower]) return full;
      if (lower === 'br' || lower === 'hr') return put('<' + lower + '>');
      if (slash) return put('</' + lower + '>');
      var attr = (lower === 'details' && openAttr) ? ' open' : '';
      return put('<' + lower + attr + '>');
    });

    // 4. Autolinks <https://...> or <user@example.com>
    s = s.replace(/<(https?:\/\/[^\s<>]+)>/gi, function (_, url) {
      var safe = sanitizeUrl(url, false);
      if (!safe) return escapeHtml('<' + url + '>');
      return put('<a href="' + safe + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(url) + '</a>');
    });
    s = s.replace(/<([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})>/g, function (_, email) {
      return put('<a href="mailto:' + escapeHtml(email) + '">' + escapeHtml(email) + '</a>');
    });

    // 5. Images ![alt](url "title")
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, function (_, alt, url, title) {
      var safe = sanitizeUrl(url, true);
      if (!safe) return escapeHtml(alt);
      var titleAttr = title ? ' title="' + escapeHtml(title) + '"' : '';
      return put('<img src="' + safe + '" alt="' + escapeHtml(alt) + '"' + titleAttr + ' loading="lazy">');
    });

    // 6. Inline links [text](url "title")
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, function (_, label, url, title) {
      var safe = sanitizeUrl(url, false);
      var inner = parseInline(label, refLinks);
      if (!safe) return inner;
      var isHash = safe.charAt(0) === '#';
      var target = isHash ? '' : ' target="_blank" rel="noopener noreferrer"';
      var titleAttr = title ? ' title="' + escapeHtml(title) + '"' : '';
      return put('<a href="' + safe + '"' + titleAttr + target + '>' + inner + '</a>');
    });

    // 7. Reference links [text][id]
    if (refLinks) {
      s = s.replace(/\[([^\]]+)\]\[([^\]]*)\]/g, function (full, label, id) {
        var key = (id || label).trim().toLowerCase();
        var ref = refLinks[key];
        if (!ref) return full;
        var safe = sanitizeUrl(ref.url, false);
        if (!safe) return parseInline(label, refLinks);
        var isHash = safe.charAt(0) === '#';
        var target = isHash ? '' : ' target="_blank" rel="noopener noreferrer"';
        var titleAttr = ref.title ? ' title="' + escapeHtml(ref.title) + '"' : '';
        return put('<a href="' + safe + '"' + titleAttr + target + '>' + parseInline(label, refLinks) + '</a>');
      });
    }

    // 8. Escape any remaining raw HTML
    s = escapeHtml(s);

    // 9. Bare URLs (GFM autolink)
    s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)"']+)/g, function (_, lead, url) {
      var trailing = '';
      while (/[.,;:!?]$/.test(url)) {
        trailing = url.slice(-1) + trailing;
        url = url.slice(0, -1);
      }
      var safe = sanitizeUrl(url, false);
      if (!safe) return lead + url + trailing;
      return lead + put('<a href="' + safe + '" target="_blank" rel="noopener noreferrer">' + url + '</a>') + trailing;
    });

    // 10. Emphasis & Strikethrough
    s = s.replace(/~~(?=\S)([\s\S]*?\S)~~/g, '<del>$1</del>');
    s = s.replace(/\*\*\*(?=\S)([\s\S]*?\S)\*\*\*/g, '<strong><em>$1</em></strong>');
    s = s.replace(/___(?=\S)([\s\S]*?\S)___/g, '<strong><em>$1</em></strong>');
    s = s.replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^\w])__(?=\S)([\s\S]*?\S)__(?=$|[^\w])/g, '$1<strong>$2</strong>');
    s = s.replace(/\*(?=\S)([^\n*]*?\S)\*/g, '<em>$1</em>');
    s = s.replace(/(^|[^\w])_(?=\S)([^\n_]*?\S)_(?=$|[^\w])/g, '$1<em>$2</em>');

    // 11. Hard line breaks (two spaces + newline or backslash + newline)
    s = s.replace(/(?:  |\\)\n/g, '<br>\n');

    // Restore tokens (supports nested tokens)
    var prev;
    do {
      prev = s;
      s = s.replace(/\u0001I(\d+)\u0001/g, function (_, idx) {
        return tokens[Number(idx)];
      });
    } while (s !== prev);

    return s;
  }

  /* Block Markdown Parser */
  function isTableDivider(line) {
    return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(line) && line.indexOf('-') !== -1;
  }

  function splitTableRow(line) {
    var trimmed = line.trim();
    if (trimmed.charAt(0) === '|') trimmed = trimmed.slice(1);
    if (trimmed.charAt(trimmed.length - 1) === '|') trimmed = trimmed.slice(0, -1);
    var cells = [];
    var current = '';
    for (var i = 0; i < trimmed.length; i++) {
      if (trimmed[i] === '\\' && trimmed[i + 1] === '|') {
        current += '|';
        i++;
      } else if (trimmed[i] === '|') {
        cells.push(current.trim());
        current = '';
      } else {
        current += trimmed[i];
      }
    }
    cells.push(current.trim());
    return cells;
  }

  function parseAlignments(dividerLine) {
    return splitTableRow(dividerLine).map(function (cell) {
      var c = cell.trim();
      var left = c.charAt(0) === ':';
      var right = c.charAt(c.length - 1) === ':';
      if (left && right) return 'center';
      if (right) return 'right';
      if (left) return 'left';
      return '';
    });
  }

  function parseMarkdown(source) {
    var normalized = String(source || '').replace(/\r\n?/g, '\n');
    var rawLines = normalized.split('\n');
    var refLinks = {};
    var lines = [];

    // First pass: extract reference link definitions (outside fenced code blocks)
    var inFence = false;
    var fenceChar = '';
    for (var r = 0; r < rawLines.length; r++) {
      var rl = rawLines[r];
      var fenceMatch = rl.match(/^\s*(`{3,}|~{3,})/);
      if (fenceMatch) {
        if (!inFence) {
          inFence = true;
          fenceChar = fenceMatch[1].charAt(0);
        } else if (fenceMatch[1].charAt(0) === fenceChar) {
          inFence = false;
        }
      }
      if (!inFence) {
        var refMatch = rl.match(/^\s*\[([^\]]+)\]:\s*(\S+)(?:\s+"([^"]*)")?\s*$/);
        if (refMatch) {
          refLinks[refMatch[1].trim().toLowerCase()] = { url: refMatch[2], title: refMatch[3] || '' };
          lines.push({ text: '', lineNo: r });
          continue;
        }
      }
      lines.push({ text: rl, lineNo: r });
    }

    var headings = [];
    var slugCounts = {};

    function renderBlocks(blockLines) {
      var out = [];
      var i = 0;
      var len = blockLines.length;

      while (i < len) {
        var line = blockLines[i].text;
        var trimmed = line.trim();

        // Blank line
        if (!trimmed) {
          i++;
          continue;
        }

        // Fenced code block
        var fenceOpen = line.match(/^\s*(`{3,}|~{3,})\s*([^\s`]*)/);
        if (fenceOpen) {
          var marker = fenceOpen[1];
          var lang = fenceOpen[2] || '';
          var codeLines = [];
          i++;
          while (i < len) {
            if (new RegExp('^\\s*' + marker.charAt(0) + '{' + marker.length + ',}\\s*$').test(blockLines[i].text)) {
              i++;
              break;
            }
            codeLines.push(blockLines[i].text);
            i++;
          }
          var rawCode = codeLines.join('\n');
          var highlighted = highlightCode(rawCode, lang);
          var langLabel = escapeHtml(lang || 'text');
          out.push(
            '<div class="md-code-block">' +
              '<div class="md-code-bar">' +
                '<span class="md-code-lang">' + langLabel + '</span>' +
                '<button type="button" class="md-code-copy" data-copy-code="1"><i class="fas fa-copy" aria-hidden="true"></i> Copy</button>' +
              '</div>' +
              '<pre><code class="language-' + langLabel + '">' + highlighted + '</code></pre>' +
            '</div>'
          );
          continue;
        }

        // ATX Heading
        var atx = line.match(/^\s*(#{1,6})\s+(.+?)\s*#*\s*$/);
        if (atx) {
          var level = atx[1].length;
          var textHtml = parseInline(atx[2], refLinks);
          var plain = atx[2].replace(/[*_`~[\]()]/g, '');
          var id = slugify(plain, slugCounts);
          headings.push({ level: level, id: id, text: plain });
          out.push('<h' + level + ' id="' + id + '">' + textHtml + '</h' + level + '>');
          i++;
          continue;
        }

        // Setext Heading (H1 / H2)
        if (i + 1 < len && /^\s*(=+|-+)\s*$/.test(blockLines[i + 1].text) && !/^\s*([-*+>]|\d+\.)\s/.test(line)) {
          var sLevel = blockLines[i + 1].text.trim().charAt(0) === '=' ? 1 : 2;
          var sText = parseInline(trimmed, refLinks);
          var sPlain = trimmed.replace(/[*_`~[\]()]/g, '');
          var sId = slugify(sPlain, slugCounts);
          headings.push({ level: sLevel, id: sId, text: sPlain });
          out.push('<h' + sLevel + ' id="' + sId + '">' + sText + '</h' + sLevel + '>');
          i += 2;
          continue;
        }

        // Horizontal rule
        if (/^\s*(?:(\*\s*){3,}|(-\s*){3,}|(_\s*){3,})$/.test(trimmed)) {
          out.push('<hr>');
          i++;
          continue;
        }

        // Safe standalone <details> ... </details> block
        if (/^\s*<details(\s+open)?>\s*$/i.test(trimmed)) {
          var openAttr = /open/i.test(trimmed) ? ' open' : '';
          var detLines = [];
          i++;
          while (i < len && !/^\s*<\/details>\s*$/i.test(blockLines[i].text.trim())) {
            detLines.push(blockLines[i]);
            i++;
          }
          if (i < len) i++;
          var summaryHtml = '';
          var bodyLines = [];
          for (var d = 0; d < detLines.length; d++) {
            var sumMatch = detLines[d].text.trim().match(/^<summary>([\s\S]*?)<\/summary>$/i);
            if (sumMatch && !summaryHtml) {
              summaryHtml = '<summary>' + parseInline(sumMatch[1], refLinks) + '</summary>';
            } else {
              bodyLines.push(detLines[d]);
            }
          }
          out.push('<details' + openAttr + '>' + summaryHtml + renderBlocks(bodyLines) + '</details>');
          continue;
        }

        // Blockquote (and GitHub-style Alerts)
        if (/^\s*>\s?/.test(line)) {
          var qLines = [];
          while (i < len && /^\s*>\s?/.test(blockLines[i].text)) {
            qLines.push({
              text: blockLines[i].text.replace(/^\s*>\s?/, ''),
              lineNo: blockLines[i].lineNo
            });
            i++;
          }
          var alertMatch = qLines.length > 0 && qLines[0].text.trim().match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]$/i);
          if (alertMatch) {
            var kind = alertMatch[1].toLowerCase();
            var label = alertMatch[1].charAt(0).toUpperCase() + alertMatch[1].slice(1).toLowerCase();
            var innerAlert = renderBlocks(qLines.slice(1));
            out.push(
              '<div class="md-alert md-alert--' + kind + '">' +
                '<p class="md-alert__title">' + label + '</p>' +
                innerAlert +
              '</div>'
            );
          } else {
            out.push('<blockquote>' + renderBlocks(qLines) + '</blockquote>');
          }
          continue;
        }

        // GFM Table
        if (i + 1 < len && line.indexOf('|') !== -1 && isTableDivider(blockLines[i + 1].text)) {
          var headers = splitTableRow(line);
          var aligns = parseAlignments(blockLines[i + 1].text);
          i += 2;
          var rows = [];
          while (i < len && blockLines[i].text.trim() !== '' && blockLines[i].text.indexOf('|') !== -1) {
            rows.push(splitTableRow(blockLines[i].text));
            i++;
          }
          var thead = '<thead><tr>' + headers.map(function (h, idx) {
            var align = aligns[idx] ? ' style="text-align:' + aligns[idx] + '"' : '';
            return '<th' + align + '>' + parseInline(h, refLinks) + '</th>';
          }).join('') + '</tr></thead>';
          var tbody = '<tbody>' + rows.map(function (row) {
            return '<tr>' + headers.map(function (_, idx) {
              var align = aligns[idx] ? ' style="text-align:' + aligns[idx] + '"' : '';
              return '<td' + align + '>' + parseInline(row[idx] || '', refLinks) + '</td>';
            }).join('') + '</tr>';
          }).join('') + '</tbody>';
          out.push('<div class="md-table-wrap"><table>' + thead + tbody + '</table></div>');
          continue;
        }

        // Lists (unordered, ordered, task lists, nested)
        var listMatch = line.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
        if (listMatch) {
          var listResult = parseList(blockLines, i);
          out.push(listResult.html);
          i = listResult.nextIndex;
          continue;
        }

        // Indented code block (4 spaces or 1 tab)
        if (/^(?: {4}|\t)/.test(line)) {
          var indLines = [];
          while (i < len && (/^(?: {4}|\t)/.test(blockLines[i].text) || blockLines[i].text.trim() === '')) {
            indLines.push(blockLines[i].text.replace(/^(?: {4}|\t)/, ''));
            i++;
          }
          while (indLines.length && indLines[indLines.length - 1].trim() === '') indLines.pop();
          out.push(
            '<div class="md-code-block">' +
              '<div class="md-code-bar">' +
                '<span class="md-code-lang">code</span>' +
                '<button type="button" class="md-code-copy" data-copy-code="1"><i class="fas fa-copy" aria-hidden="true"></i> Copy</button>' +
              '</div>' +
              '<pre><code>' + escapeHtml(indLines.join('\n')) + '</code></pre>' +
            '</div>'
          );
          continue;
        }

        // Paragraph
        var paraLines = [];
        while (i < len) {
          var cur = blockLines[i].text;
          var curTrim = cur.trim();
          if (!curTrim) break;
          if (
            /^\s*(`{3,}|~{3,})/.test(cur) ||
            /^\s*#{1,6}\s+/.test(cur) ||
            /^\s*>\s?/.test(cur) ||
            /^\s*(?:(\*\s*){3,}|(-\s*){3,}|(_\s*){3,})$/.test(curTrim) ||
            /^\s*([-*+]|\d+\.)\s+/.test(cur) ||
            /^\s*<details(\s+open)?>\s*$/i.test(curTrim)
          ) {
            break;
          }
          if (i + 1 < len && cur.indexOf('|') !== -1 && isTableDivider(blockLines[i + 1].text)) {
            break;
          }
          if (paraLines.length > 0 && i + 1 < len && /^\s*(=+|-+)\s*$/.test(blockLines[i + 1].text)) {
            break;
          }
          paraLines.push(cur);
          i++;
        }
        out.push('<p>' + parseInline(paraLines.join('\n'), refLinks) + '</p>');
      }

      return out.join('\n');
    }

    function parseList(blockLines, startIndex) {
      var firstMatch = blockLines[startIndex].text.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
      var baseIndent = firstMatch[1].replace(/\t/g, '  ').length;
      var isOrdered = /\d+\./.test(firstMatch[2]);
      var startNum = isOrdered ? parseInt(firstMatch[2], 10) : 1;
      var items = [];
      var hasTask = false;
      var i = startIndex;
      var len = blockLines.length;

      while (i < len) {
        var line = blockLines[i].text;
        if (!line.trim()) {
          // Allow single blank line between list items if next item has same indent
          if (i + 1 < len) {
            var nextM = blockLines[i + 1].text.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
            if (nextM && nextM[1].replace(/\t/g, '  ').length >= baseIndent) {
              i++;
              continue;
            }
          }
          break;
        }

        var m = line.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
        if (!m) break;
        var indent = m[1].replace(/\t/g, '  ').length;
        var itemOrdered = /\d+\./.test(m[2]);

        if (indent < baseIndent) break;
        if (indent > baseIndent) {
          // Nested list attaches to previous item
          var nested = parseList(blockLines, i);
          if (items.length > 0) {
            items[items.length - 1].nested += nested.html;
          }
          i = nested.nextIndex;
          continue;
        }
        if (itemOrdered !== isOrdered) break;

        var content = m[3];
        var lineNo = blockLines[i].lineNo;
        var taskMatch = !isOrdered && content.match(/^\[([ xX])\]\s+(.*)$/);
        if (taskMatch) {
          hasTask = true;
          items.push({
            task: true,
            checked: taskMatch[1].toLowerCase() === 'x',
            text: taskMatch[2],
            lineNo: lineNo,
            nested: ''
          });
        } else {
          items.push({
            task: false,
            text: content,
            lineNo: lineNo,
            nested: ''
          });
        }
        i++;
      }

      var tag = isOrdered ? 'ol' : 'ul';
      var attrs = '';
      if (isOrdered && startNum !== 1) attrs += ' start="' + startNum + '"';
      if (!isOrdered && hasTask) attrs += ' class="md-task-list"';

      var html = '<' + tag + attrs + '>\n' + items.map(function (item) {
        if (item.task) {
          var cls = item.checked ? 'md-task-item is-done' : 'md-task-item';
          var checkedAttr = item.checked ? ' checked' : '';
          return '<li class="' + cls + '"><input type="checkbox" data-task-line="' + item.lineNo + '"' + checkedAttr + ' aria-label="Toggle task"><span class="md-task-text">' + parseInline(item.text, refLinks) + item.nested + '</span></li>';
        }
        return '<li>' + parseInline(item.text, refLinks) + item.nested + '</li>';
      }).join('\n') + '\n</' + tag + '>';

      return { html: html, nextIndex: i };
    }

    var renderedHtml = renderBlocks(lines);
    return { html: renderedHtml, headings: headings };
  }

  /* Clean HTML fragment (without editor-only copy buttons) for Copy HTML / Export */
  function getCleanExportHtml(renderedHtml) {
    return renderedHtml
      .replace(/<div class="md-code-block"><div class="md-code-bar">[\s\S]*?<\/div><pre>/g, '<pre>')
      .replace(/<\/code><\/pre><\/div>/g, '</code></pre>')
      .replace(/ data-task-line="\d+"/g, '');
  }

  function buildStandaloneHtml(title, bodyHtml) {
    return [
      '<!DOCTYPE html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<title>' + escapeHtml(title || 'Markdown Document') + '</title>',
      '<style>',
      'body{max-width:820px;margin:40px auto;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.7;color:#1c1917;background:#fff;}',
      'h1,h2{border-bottom:1px solid #e7e0d5;padding-bottom:.3em;}',
      'code{padding:2px 5px;font-family:SFMono-Regular,Menlo,Consolas,monospace;font-size:.88em;background:#f5f0e8;border-radius:4px;}',
      'pre{padding:14px 16px;overflow-x:auto;background:#292524;color:#faf8f5;border-radius:8px;}',
      'pre code{background:transparent;color:inherit;padding:0;}',
      'blockquote{margin:1em 0;padding:.5em 1em;border-left:3px solid #d6cfc4;background:#faf8f5;color:#57534e;}',
      'table{width:100%;border-collapse:collapse;margin:1em 0;}',
      'th,td{padding:8px 12px;border:1px solid #e7e0d5;text-align:left;}',
      'th{background:#faf8f5;}',
      'img{max-width:100%;height:auto;}',
      '</style>',
      '</head>',
      '<body>',
      bodyHtml,
      '</body>',
      '</html>'
    ].join('\n');
  }

  function init() {
    var input = document.getElementById('md-input');
    var gutter = document.getElementById('md-gutter');
    var renderedEl = document.getElementById('md-rendered');
    var htmlSourceEl = document.getElementById('md-html-source');
    var htmlCodeEl = document.getElementById('md-html-code');
    var previewScroller = document.getElementById('md-preview-scroller');
    var statsEl = document.getElementById('md-stats');
    var fileNameEl = document.getElementById('md-file-name');
    var panelsEl = document.getElementById('md-panels');
    var inputPanel = document.getElementById('md-input-panel');
    var previewPanel = document.getElementById('md-preview-panel');
    var resizer = document.getElementById('md-panel-resizer');
    var editorContainer = document.getElementById('md-editor-container');
    var dropOverlay = document.getElementById('md-drop-overlay');
    var fileInput = document.getElementById('md-file-input');
    var tocNav = document.getElementById('md-toc');
    var tocList = document.getElementById('md-toc-list');
    var tocBtn = document.getElementById('md-toc-btn');
    var syncBtn = document.getElementById('md-sync-btn');
    var previewLabel = document.getElementById('md-preview-label');

    if (!input || !renderedEl) return;

    var state = {
      view: 'split',
      outMode: 'preview',
      syncScroll: true,
      tocOpen: false,
      lastRenderedHtml: '',
      currentFileName: '',
      scrollingSource: null,
      scrollTimer: null
    };

    var gutterProbe = document.createElement('div');
    gutterProbe.setAttribute('aria-hidden', 'true');
    gutterProbe.style.cssText = 'position:absolute;top:0;left:0;visibility:hidden;pointer-events:none;height:0;overflow:hidden;';
    editorContainer.appendChild(gutterProbe);
    var gutterRaf = 0;

    function syncGutterHeights() {
      gutterRaf = 0;
      var cs = getComputedStyle(input);
      var width = input.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var rows = gutter.children;
      if (width <= 0 || !rows.length) return;

      gutterProbe.style.fontFamily = cs.fontFamily;
      gutterProbe.style.fontSize = cs.fontSize;
      gutterProbe.style.lineHeight = cs.lineHeight;
      gutterProbe.style.letterSpacing = cs.letterSpacing;
      gutterProbe.style.tabSize = cs.tabSize;
      gutterProbe.style.whiteSpace = cs.whiteSpace;
      gutterProbe.style.overflowWrap = cs.overflowWrap;
      gutterProbe.style.wordBreak = cs.wordBreak;
      gutterProbe.style.width = width + 'px';

      gutterProbe.innerHTML = '<span>0000000000</span>';
      var charWidth = gutterProbe.firstChild.getBoundingClientRect().width / 10;
      var fits = charWidth > 0 ? Math.floor(width / charWidth) : 80;
      var lines = input.value.split('\n');
      var frag = document.createDocumentFragment();
      var longRows = [];

      for (var i = 0; i < rows.length; i++) {
        var line = lines[i] || '';
        if (line.length > fits || /[^\x20-\x7e]/.test(line)) {
          var el = document.createElement('div');
          el.textContent = line;
          frag.appendChild(el);
          longRows.push([i, el]);
        } else if (rows[i].style.height) {
          rows[i].style.height = '';
        }
      }
      gutterProbe.textContent = '';
      gutterProbe.appendChild(frag);
      for (var k = 0; k < longRows.length; k++) {
        var h = longRows[k][1].getBoundingClientRect().height;
        if (h > 0) rows[longRows[k][0]].style.height = h + 'px';
      }
      gutterProbe.textContent = '';
      gutter.scrollTop = input.scrollTop;
    }

    function scheduleGutterSync() {
      if (!gutterRaf) gutterRaf = requestAnimationFrame(syncGutterHeights);
    }

    if (window.ResizeObserver) {
      new ResizeObserver(scheduleGutterSync).observe(input);
    }

    function updateGutter() {
      var lineCount = Math.max(1, input.value.split('\n').length);
      if (gutter.children.length !== lineCount) {
        var frag = document.createDocumentFragment();
        for (var n = 1; n <= lineCount; n++) {
          var div = document.createElement('div');
          div.className = 'md-gutter-line';
          div.textContent = String(n);
          frag.appendChild(div);
        }
        gutter.textContent = '';
        gutter.appendChild(frag);
      }
      scheduleGutterSync();
    }

    function updateStats(text) {
      var trimmed = text.trim();
      var words = trimmed ? trimmed.split(/\s+/).length : 0;
      var chars = text.length;
      var lines = text ? text.split('\n').length : 0;
      var readMin = Math.max(1, Math.ceil(words / 220));
      if (!trimmed) {
        statsEl.textContent = '0 words · 0 lines';
      } else {
        statsEl.textContent = words.toLocaleString() + ' words · ' + lines.toLocaleString() + ' lines · ' + chars.toLocaleString() + ' chars · ' + readMin + ' min read';
      }
    }

    function renderToc(headings) {
      if (!headings.length) {
        tocList.innerHTML = '<li class="md-toc__empty">No headings yet</li>';
        return;
      }
      tocList.innerHTML = headings
        .filter(function (h) { return h.level <= 4; })
        .map(function (h) {
          return '<li class="md-toc__item"><a class="md-toc__link md-toc__link--l' + h.level + '" href="#' + h.id + '" data-toc-id="' + h.id + '">' + escapeHtml(h.text) + '</a></li>';
        }).join('');
    }

    function render() {
      var text = input.value;
      updateGutter();
      updateStats(text);

      if (!text.trim()) {
        state.lastRenderedHtml = '';
        renderedEl.innerHTML = '<p class="md-empty-state">Preview will appear here as you type or drop a .md file.</p>';
        htmlCodeEl.textContent = '';
        renderToc([]);
      } else {
        var result = parseMarkdown(text);
        state.lastRenderedHtml = result.html;
        renderedEl.innerHTML = result.html;
        htmlCodeEl.textContent = getCleanExportHtml(result.html);
        renderToc(result.headings);
      }

      try {
        localStorage.setItem(STORAGE_KEY, text);
      } catch (e) {}
    }

    /* Formatting actions */
    function applyFormat(kind) {
      var start = input.selectionStart;
      var end = input.selectionEnd;
      var val = input.value;
      var selected = val.slice(start, end);
      var replacement = '';
      var cursorStart = start;
      var cursorEnd = end;

      switch (kind) {
        case 'h2':
          replacement = '## ' + (selected || 'Heading');
          cursorStart = start + 3;
          cursorEnd = start + replacement.length;
          break;
        case 'bold':
          replacement = '**' + (selected || 'bold text') + '**';
          cursorStart = start + 2;
          cursorEnd = start + replacement.length - 2;
          break;
        case 'italic':
          replacement = '*' + (selected || 'italic text') + '*';
          cursorStart = start + 1;
          cursorEnd = start + replacement.length - 1;
          break;
        case 'strike':
          replacement = '~~' + (selected || 'strikethrough') + '~~';
          cursorStart = start + 2;
          cursorEnd = start + replacement.length - 2;
          break;
        case 'code':
          replacement = '`' + (selected || 'code') + '`';
          cursorStart = start + 1;
          cursorEnd = start + replacement.length - 1;
          break;
        case 'codeblock':
          replacement = '\n```javascript\n' + (selected || '// code here') + '\n```\n';
          cursorStart = start + 15;
          cursorEnd = start + replacement.length - 5;
          break;
        case 'link':
          replacement = '[' + (selected || 'link text') + '](https://example.com)';
          cursorStart = start + (selected ? selected.length + 3 : 1);
          cursorEnd = selected ? start + replacement.length - 1 : start + 10;
          break;
        case 'ul':
          replacement = (selected || 'List item').split('\n').map(function (l) { return '- ' + l; }).join('\n');
          cursorStart = start + 2;
          cursorEnd = start + replacement.length;
          break;
        case 'ol':
          replacement = (selected || 'List item').split('\n').map(function (l, idx) { return (idx + 1) + '. ' + l; }).join('\n');
          cursorStart = start + 3;
          cursorEnd = start + replacement.length;
          break;
        case 'task':
          replacement = (selected || 'Task item').split('\n').map(function (l) { return '- [ ] ' + l; }).join('\n');
          cursorStart = start + 6;
          cursorEnd = start + replacement.length;
          break;
        case 'quote':
          replacement = (selected || 'Quoted text').split('\n').map(function (l) { return '> ' + l; }).join('\n');
          cursorStart = start + 2;
          cursorEnd = start + replacement.length;
          break;
        case 'table':
          replacement = '\n| Column 1 | Column 2 | Column 3 |\n| :--- | :---: | ---: |\n| Cell 1 | Cell 2 | Cell 3 |\n';
          cursorStart = start + 3;
          cursorEnd = start + 11;
          break;
        default:
          return;
      }

      input.focus();
      input.setRangeText(replacement, start, end, 'select');
      input.setSelectionRange(cursorStart, cursorEnd);
      render();
      track('format_action', kind);
    }

    var fmtButtons = document.querySelectorAll('.md-fmt-btn');
    for (var f = 0; f < fmtButtons.length; f++) {
      fmtButtons[f].addEventListener('click', function () {
        applyFormat(this.getAttribute('data-fmt'));
      });
    }

    /* Keyboard shortcuts in editor */
    input.addEventListener('keydown', function (e) {
      var mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        applyFormat('bold');
        return;
      }
      if (mod && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        applyFormat('italic');
        return;
      }
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        applyFormat('link');
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        var start = input.selectionStart;
        var end = input.selectionEnd;
        if (!e.shiftKey) {
          input.setRangeText('  ', start, end, 'end');
        } else {
          var lineStart = input.value.lastIndexOf('\n', start - 1) + 1;
          if (input.value.slice(lineStart, lineStart + 2) === '  ') {
            input.setRangeText('', lineStart, lineStart + 2, 'preserve');
          }
        }
        render();
      }
    });

    input.addEventListener('input', render);

    /* Synchronized scrolling */
    function syncScroll(from, to) {
      if (!state.syncScroll) return;
      var maxFrom = from.scrollHeight - from.clientHeight;
      var maxTo = to.scrollHeight - to.clientHeight;
      if (maxFrom <= 0 || maxTo <= 0) return;
      to.scrollTop = (from.scrollTop / maxFrom) * maxTo;
    }

    input.addEventListener('scroll', function () {
      gutter.scrollTop = input.scrollTop;
      if (state.scrollingSource === 'preview') return;
      state.scrollingSource = 'editor';
      syncScroll(input, previewScroller);
      clearTimeout(state.scrollTimer);
      state.scrollTimer = setTimeout(function () { state.scrollingSource = null; }, 80);
    });

    previewScroller.addEventListener('scroll', function () {
      if (state.scrollingSource === 'editor') return;
      state.scrollingSource = 'preview';
      syncScroll(previewScroller, input);
      clearTimeout(state.scrollTimer);
      state.scrollTimer = setTimeout(function () { state.scrollingSource = null; }, 80);
    });

    /* Interactive task checkboxes + code block copy buttons in preview */
    renderedEl.addEventListener('change', function (e) {
      var cb = e.target;
      if (cb && cb.type === 'checkbox' && cb.hasAttribute('data-task-line')) {
        var lineIdx = parseInt(cb.getAttribute('data-task-line'), 10);
        var allLines = input.value.split('\n');
        if (!isNaN(lineIdx) && allLines[lineIdx] !== undefined) {
          allLines[lineIdx] = allLines[lineIdx].replace(/\[([ xX])\]/, cb.checked ? '[x]' : '[ ]');
          input.value = allLines.join('\n');
          render();
          track('toggle_task', cb.checked ? 'checked' : 'unchecked');
        }
      }
    });

    renderedEl.addEventListener('click', function (e) {
      var btn = e.target.closest('.md-code-copy');
      if (!btn) return;
      var block = btn.closest('.md-code-block');
      var codeEl = block && block.querySelector('pre code');
      if (!codeEl) return;
      copyText(codeEl.textContent, btn, 'Copied');
      track('copy_code_block', '');
    });

    /* TOC navigation */
    tocList.addEventListener('click', function (e) {
      var link = e.target.closest('[data-toc-id]');
      if (!link) return;
      e.preventDefault();
      var target = document.getElementById(link.getAttribute('data-toc-id'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    tocBtn.addEventListener('click', function () {
      state.tocOpen = !state.tocOpen;
      tocNav.hidden = !state.tocOpen;
      tocBtn.setAttribute('aria-pressed', state.tocOpen ? 'true' : 'false');
      track('toggle_outline', state.tocOpen ? 'open' : 'close');
    });

    syncBtn.addEventListener('click', function () {
      state.syncScroll = !state.syncScroll;
      syncBtn.setAttribute('aria-pressed', state.syncScroll ? 'true' : 'false');
    });

    /* View mode (Split / Editor / Preview) */
    var segButtons = document.querySelectorAll('.md-seg-btn');
    for (var s = 0; s < segButtons.length; s++) {
      segButtons[s].addEventListener('click', function () {
        var view = this.getAttribute('data-view');
        state.view = view;
        panelsEl.setAttribute('data-view', view);
        inputPanel.style.flex = '';
        previewPanel.style.flex = '';
        for (var j = 0; j < segButtons.length; j++) {
          var active = segButtons[j].getAttribute('data-view') === view;
          segButtons[j].classList.toggle('is-active', active);
          segButtons[j].setAttribute('aria-pressed', active ? 'true' : 'false');
        }
        track('switch_view', view);
      });
    }

    /* Output mode (Rendered / HTML) */
    var outButtons = document.querySelectorAll('.md-mini-seg-btn');
    for (var o = 0; o < outButtons.length; o++) {
      outButtons[o].addEventListener('click', function () {
        var mode = this.getAttribute('data-out');
        state.outMode = mode;
        var isHtml = mode === 'html';
        renderedEl.hidden = isHtml;
        htmlSourceEl.hidden = !isHtml;
        previewLabel.textContent = isHtml ? 'HTML Source' : 'Preview';
        if (isHtml && state.tocOpen) {
          tocNav.hidden = true;
        } else if (!isHtml && state.tocOpen) {
          tocNav.hidden = false;
        }
        for (var j = 0; j < outButtons.length; j++) {
          var active = outButtons[j].getAttribute('data-out') === mode;
          outButtons[j].classList.toggle('is-active', active);
          outButtons[j].setAttribute('aria-pressed', active ? 'true' : 'false');
        }
        track('switch_output', mode);
      });
    }

    /* Mobile tabs */
    var tabInput = document.getElementById('md-tab-input');
    var tabPreview = document.getElementById('md-tab-preview');
    function setMobileTab(which) {
      var isInput = which === 'input';
      tabInput.classList.toggle('is-active', isInput);
      tabInput.setAttribute('aria-selected', isInput ? 'true' : 'false');
      tabPreview.classList.toggle('is-active', !isInput);
      tabPreview.setAttribute('aria-selected', !isInput ? 'true' : 'false');
      inputPanel.classList.toggle('is-active', isInput);
      previewPanel.classList.toggle('is-active', !isInput);
    }
    tabInput.addEventListener('click', function () { setMobileTab('input'); });
    tabPreview.addEventListener('click', function () { setMobileTab('preview'); });

    /* Resizable split pane */
    if (resizer) {
      resizer.addEventListener('mousedown', function (e) {
        if (window.innerWidth <= 767 || state.view !== 'split') return;
        e.preventDefault();
        var rect = panelsEl.getBoundingClientRect();
        document.body.classList.add('md-resizing');
        resizer.classList.add('dragging');

        function onMove(ev) {
          var ratio = (ev.clientX - rect.left) / rect.width;
          ratio = Math.max(0.22, Math.min(0.78, ratio));
          inputPanel.style.flex = '0 0 ' + (ratio * 100).toFixed(2) + '%';
          previewPanel.style.flex = '1 1 0';
        }

        function onUp() {
          document.body.classList.remove('md-resizing');
          resizer.classList.remove('dragging');
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
        }

        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
      });
    }

    /* Copy helper */
    function copyText(text, btn, copiedLabel) {
      if (!text) return;
      var origHtml = btn.innerHTML;
      function markCopied() {
        btn.classList.add('copied');
        btn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i><span>' + (copiedLabel || 'Copied!') + '</span>';
        setTimeout(function () {
          btn.classList.remove('copied');
          btn.innerHTML = origHtml;
        }, 1600);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(markCopied).catch(function () {
          fallbackCopy(text);
          markCopied();
        });
      } else {
        fallbackCopy(text);
        markCopied();
      }
    }

    function fallbackCopy(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
    }

    function downloadFile(content, filename, mime) {
      var blob = new Blob([content], { type: mime });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }

    /* Toolbar buttons */
    var copyHtmlBtn = document.getElementById('md-copy-html-btn');
    var copyMdBtn = document.getElementById('md-copy-md-btn');
    var downloadMdBtn = document.getElementById('md-download-md-btn');
    var downloadHtmlBtn = document.getElementById('md-download-html-btn');
    var printBtn = document.getElementById('md-print-btn');
    var clearBtn = document.getElementById('md-clear-btn');
    var sampleBtn = document.getElementById('md-sample-btn');
    var openBtn = document.getElementById('md-open-btn');

    copyHtmlBtn.addEventListener('click', function () {
      var clean = getCleanExportHtml(state.lastRenderedHtml);
      if (!clean) return;
      copyText(clean, copyHtmlBtn, 'Copied!');
      track('copy_html', '');
    });

    copyMdBtn.addEventListener('click', function () {
      if (!input.value) return;
      copyText(input.value, copyMdBtn, 'Copied!');
      track('copy_markdown', '');
    });

    downloadMdBtn.addEventListener('click', function () {
      if (!input.value) return;
      var base = state.currentFileName ? state.currentFileName.replace(/\.[^.]+$/, '') : 'document';
      downloadFile(input.value, base + '.md', 'text/markdown;charset=utf-8');
      track('download_md', '');
    });

    downloadHtmlBtn.addEventListener('click', function () {
      var clean = getCleanExportHtml(state.lastRenderedHtml);
      if (!clean) return;
      var base = state.currentFileName ? state.currentFileName.replace(/\.[^.]+$/, '') : 'document';
      var doc = buildStandaloneHtml(base, clean);
      downloadFile(doc, base + '.html', 'text/html;charset=utf-8');
      track('download_html', '');
    });

    printBtn.addEventListener('click', function () {
      if (state.outMode === 'html') {
        outButtons[0].click();
      }
      track('print_pdf', '');
      window.print();
    });

    clearBtn.addEventListener('click', function () {
      input.value = '';
      state.currentFileName = '';
      fileNameEl.textContent = '';
      render();
      input.focus();
      track('clear', '');
    });

    sampleBtn.addEventListener('click', function () {
      input.value = SAMPLE_MD;
      state.currentFileName = 'README.md';
      fileNameEl.textContent = 'README.md';
      render();
      track('load_sample', '');
    });

    /* File Open & Drag-and-Drop */
    function loadFile(file) {
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        input.value = String(reader.result || '');
        state.currentFileName = file.name;
        fileNameEl.textContent = file.name;
        render();
        track('open_file', file.name.split('.').pop() || '');
      };
      reader.readAsText(file);
    }

    openBtn.addEventListener('click', function () {
      fileInput.value = '';
      fileInput.click();
    });

    fileInput.addEventListener('change', function () {
      if (fileInput.files && fileInput.files[0]) {
        loadFile(fileInput.files[0]);
      }
    });

    var dragDepth = 0;
    editorContainer.addEventListener('dragenter', function (e) {
      e.preventDefault();
      dragDepth++;
      dropOverlay.hidden = false;
    });
    editorContainer.addEventListener('dragover', function (e) {
      e.preventDefault();
    });
    editorContainer.addEventListener('dragleave', function () {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) dropOverlay.hidden = true;
    });
    editorContainer.addEventListener('drop', function (e) {
      e.preventDefault();
      dragDepth = 0;
      dropOverlay.hidden = true;
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        loadFile(e.dataTransfer.files[0]);
      }
    });

    /* Initial Load */
    var saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (e) {}

    if (saved !== null) {
      input.value = saved;
    } else {
      input.value = SAMPLE_MD;
      state.currentFileName = 'README.md';
      fileNameEl.textContent = 'README.md';
    }
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
