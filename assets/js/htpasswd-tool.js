(function () {
  'use strict';

  var app = document.getElementById('htpasswd-app');
  if (!app) return;

  var bcryptLib = (window.dcodeIO && window.dcodeIO.bcrypt) || window.bcrypt || null;

  var APR1_CHARS = './0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  var PASS_LOWER = 'abcdefghijkmnopqrstuvwxyz';
  var PASS_UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  var PASS_DIGITS = '23456789';
  var PASS_SYMBOLS = '!@#$%^&*-_=+';

  // --- Pure JS MD5 (raw 16-byte Uint8Array output) ---
  var MD5_K = new Int32Array(64);
  for (var ki = 0; ki < 64; ki++) {
    MD5_K[ki] = (Math.abs(Math.sin(ki + 1)) * 4294967296) | 0;
  }
  var MD5_S = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21
  ];

  function md5Raw(bytes) {
    var orig = bytes.length;
    var bitLen = orig * 8;
    var padLen = (orig % 64 < 56) ? (56 - (orig % 64)) : (120 - (orig % 64));
    var buf = new Uint8Array(orig + padLen + 8);
    buf.set(bytes);
    buf[orig] = 0x80;
    var dv = new DataView(buf.buffer);
    dv.setUint32(buf.length - 8, bitLen >>> 0, true);
    dv.setUint32(buf.length - 4, Math.floor(bitLen / 0x100000000), true);

    var h0 = 0x67452301;
    var h1 = 0xefcdab89;
    var h2 = 0x98badcfe;
    var h3 = 0x10325476;
    var M = new Int32Array(16);

    for (var off = 0; off < buf.length; off += 64) {
      for (var j = 0; j < 16; j++) M[j] = dv.getUint32(off + j * 4, true);
      var A = h0, B = h1, C = h2, D = h3;
      for (var i = 0; i < 64; i++) {
        var F, g;
        if (i < 16) { F = (B & C) | ((~B) & D); g = i; }
        else if (i < 32) { F = (D & B) | ((~D) & C); g = (5 * i + 1) % 16; }
        else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
        else { F = C ^ (B | (~D)); g = (7 * i) % 16; }
        F = (F + A + MD5_K[i] + M[g]) | 0;
        A = D;
        D = C;
        C = B;
        var s = MD5_S[i];
        B = (B + ((F << s) | (F >>> (32 - s)))) | 0;
      }
      h0 = (h0 + A) | 0;
      h1 = (h1 + B) | 0;
      h2 = (h2 + C) | 0;
      h3 = (h3 + D) | 0;
    }

    var out = new Uint8Array(16);
    var ov = new DataView(out.buffer);
    ov.setUint32(0, h0, true);
    ov.setUint32(4, h1, true);
    ov.setUint32(8, h2, true);
    ov.setUint32(12, h3, true);
    return out;
  }

  function concatBytes(arrays) {
    var total = 0;
    for (var i = 0; i < arrays.length; i++) total += arrays[i].length;
    var res = new Uint8Array(total);
    var offset = 0;
    for (var j = 0; j < arrays.length; j++) {
      res.set(arrays[j], offset);
      offset += arrays[j].length;
    }
    return res;
  }

  function to64(v, n) {
    var out = '';
    while (--n >= 0) {
      out += APR1_CHARS.charAt(v & 0x3f);
      v >>>= 6;
    }
    return out;
  }

  function encodeUtf8(str) {
    return new TextEncoder().encode(str);
  }

  // --- Apache APR1-MD5 (apr_md5_encode) ---
  function apr1Hash(password, salt) {
    var pw = encodeUtf8(password);
    var cleanSalt = (salt || randomApr1Salt()).slice(0, 8);
    var saltBytes = encodeUtf8(cleanSalt);
    var magic = encodeUtf8('$apr1$');

    var alt = md5Raw(concatBytes([pw, saltBytes, pw]));

    var ctxParts = [pw, magic, saltBytes];
    var pl = pw.length;
    while (pl > 0) {
      ctxParts.push(alt.subarray(0, pl > 16 ? 16 : pl));
      pl -= 16;
    }
    var zero = new Uint8Array([0]);
    for (var i = pw.length; i > 0; i >>= 1) {
      if (i & 1) {
        ctxParts.push(zero);
      } else {
        ctxParts.push(pw.subarray(0, 1));
      }
    }

    var finalHash = md5Raw(concatBytes(ctxParts));

    for (var r = 0; r < 1000; r++) {
      var roundParts = [];
      if (r & 1) roundParts.push(pw);
      else roundParts.push(finalHash);
      if (r % 3 !== 0) roundParts.push(saltBytes);
      if (r % 7 !== 0) roundParts.push(pw);
      if (r & 1) roundParts.push(finalHash);
      else roundParts.push(pw);
      finalHash = md5Raw(concatBytes(roundParts));
    }

    var f = finalHash;
    var encoded =
      to64((f[0] << 16) | (f[6] << 8) | f[12], 4) +
      to64((f[1] << 16) | (f[7] << 8) | f[13], 4) +
      to64((f[2] << 16) | (f[8] << 8) | f[14], 4) +
      to64((f[3] << 16) | (f[9] << 8) | f[15], 4) +
      to64((f[4] << 16) | (f[10] << 8) | f[5], 4) +
      to64(f[11], 2);

    return '$apr1$' + cleanSalt + '$' + encoded;
  }

  function randomApr1Salt() {
    var arr = new Uint8Array(8);
    crypto.getRandomValues(arr);
    var s = '';
    for (var i = 0; i < 8; i++) s += APR1_CHARS.charAt(arr[i] % APR1_CHARS.length);
    return s;
  }

  function randomStrongPassword(length) {
    var len = length || 16;
    var all = PASS_LOWER + PASS_UPPER + PASS_DIGITS + PASS_SYMBOLS;
    var bytes = new Uint32Array(len + 4);
    crypto.getRandomValues(bytes);
    var chars = [
      PASS_LOWER.charAt(bytes[0] % PASS_LOWER.length),
      PASS_UPPER.charAt(bytes[1] % PASS_UPPER.length),
      PASS_DIGITS.charAt(bytes[2] % PASS_DIGITS.length),
      PASS_SYMBOLS.charAt(bytes[3] % PASS_SYMBOLS.length)
    ];
    for (var i = 4; i < len; i++) {
      chars.push(all.charAt(bytes[i] % all.length));
    }
    // Fisher-Yates shuffle
    var shuf = new Uint32Array(chars.length);
    crypto.getRandomValues(shuf);
    for (var j = chars.length - 1; j > 0; j--) {
      var k = shuf[j] % (j + 1);
      var tmp = chars[j];
      chars[j] = chars[k];
      chars[k] = tmp;
    }
    return chars.join('');
  }

  // --- SHA-1 ({SHA}) ---
  function bytesToBase64(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    var bin = atob(b64);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function sha1Hash(password) {
    return crypto.subtle.digest('SHA-1', encodeUtf8(password)).then(function (buf) {
      return '{SHA}' + bytesToBase64(new Uint8Array(buf));
    });
  }

  // --- bcrypt ($2y$) ---
  function bcryptHashAsync(password, cost) {
    return new Promise(function (resolve, reject) {
      if (!bcryptLib) {
        reject(new Error('bcrypt library failed to load.'));
        return;
      }
      bcryptLib.genSalt(cost, function (err, salt) {
        if (err) { reject(err); return; }
        bcryptLib.hash(password, salt, function (err2, hash) {
          if (err2) { reject(err2); return; }
          resolve(hash.replace(/^\$2[ab]\$/, '$2y$'));
        });
      });
    });
  }

  function bcryptCompareAsync(password, hash) {
    return new Promise(function (resolve, reject) {
      if (!bcryptLib) {
        reject(new Error('bcrypt library failed to load.'));
        return;
      }
      bcryptLib.compare(password, hash, function (err, res) {
        if (err) { reject(err); return; }
        resolve(!!res);
      });
    });
  }

  function constantTimeEqual(a, b) {
    if (a.length !== b.length) return false;
    var diff = 0;
    for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  }

  function hashPassword(password, algo, cost, customSalt) {
    if (algo === 'bcrypt') {
      return bcryptHashAsync(password, cost);
    }
    if (algo === 'apr1') {
      return Promise.resolve(apr1Hash(password, customSalt));
    }
    if (algo === 'sha1') {
      return sha1Hash(password);
    }
    if (algo === 'plain') {
      return Promise.resolve('{PLAIN}' + password);
    }
    return Promise.reject(new Error('Unsupported algorithm: ' + algo));
  }

  // --- Verification (single hash) ---
  function detectHashFormat(hash) {
    if (/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(hash)) {
      var prefix = hash.slice(0, 4);
      var cost = parseInt(hash.slice(4, 6), 10);
      return { id: 'bcrypt', label: 'bcrypt (' + prefix + ', cost ' + cost + ')' };
    }
    if (/^\$apr1\$[./A-Za-z0-9]{1,8}\$[./A-Za-z0-9]{22}$/.test(hash)) {
      return { id: 'apr1', label: 'APR1-MD5 ($apr1$)' };
    }
    if (hash.indexOf('{SHA}') === 0) {
      return { id: 'sha1', label: 'SHA-1 ({SHA})' };
    }
    if (hash.indexOf('{SSHA}') === 0) {
      return { id: 'ssha', label: 'Salted SHA-1 ({SSHA})' };
    }
    if (hash.indexOf('{PLAIN}') === 0) {
      return { id: 'plain-prefix', label: 'Plaintext ({PLAIN})' };
    }
    return { id: 'plain', label: 'Plaintext / Unknown' };
  }

  function verifySingleHash(password, rawHash) {
    var hash = rawHash.replace(/\$\$/g, '$');
    var info = detectHashFormat(hash);

    if (info.id === 'bcrypt') {
      return bcryptCompareAsync(password, hash).then(function (ok) {
        return { format: info.label, match: ok };
      });
    }
    if (info.id === 'apr1') {
      var parts = hash.split('$');
      var salt = parts[2] || '';
      var computed = apr1Hash(password, salt);
      return Promise.resolve({ format: info.label, match: constantTimeEqual(computed, hash) });
    }
    if (info.id === 'sha1') {
      return sha1Hash(password).then(function (computed) {
        return { format: info.label, match: constantTimeEqual(computed, hash) };
      });
    }
    if (info.id === 'ssha') {
      try {
        var decoded = base64ToBytes(hash.slice(6));
        if (decoded.length <= 20) {
          return Promise.resolve({ format: info.label, match: false });
        }
        var expectedDigest = decoded.subarray(0, 20);
        var saltBytes = decoded.subarray(20);
        return crypto.subtle.digest('SHA-1', concatBytes([encodeUtf8(password), saltBytes])).then(function (buf) {
          var actual = new Uint8Array(buf);
          var ok = actual.length === expectedDigest.length;
          if (ok) {
            var diff = 0;
            for (var i = 0; i < actual.length; i++) diff |= actual[i] ^ expectedDigest[i];
            ok = diff === 0;
          }
          return { format: info.label, match: ok };
        });
      } catch (e) {
        return Promise.resolve({ format: info.label, match: false });
      }
    }
    if (info.id === 'plain-prefix') {
      return Promise.resolve({ format: info.label, match: constantTimeEqual(password, hash.slice(7)) });
    }
    return Promise.resolve({ format: info.label, match: constantTimeEqual(password, hash) });
  }

  // --- DOM Elements ---
  var modeTabs = app.querySelectorAll('.mode-tab');
  var panelSingle = document.getElementById('panel-single');
  var panelBulk = document.getElementById('panel-bulk');
  var panelVerify = document.getElementById('panel-verify');

  // Single tab elements
  var usernameEl = document.getElementById('ht-username');
  var passwordEl = document.getElementById('ht-password');
  var togglePassBtn = document.getElementById('ht-toggle-pass');
  var randomPassBtn = document.getElementById('ht-random-pass');
  var algoBtns = app.querySelectorAll('.ht-algo-btn');
  var costGroup = document.getElementById('ht-cost-group');
  var costRange = document.getElementById('ht-cost-range');
  var costValEl = document.getElementById('ht-cost-val');
  var costWarnEl = document.getElementById('ht-cost-warn');
  var saltGroup = document.getElementById('ht-salt-group');
  var saltInput = document.getElementById('ht-salt-input');
  var saltRandBtn = document.getElementById('ht-salt-rand');
  var algoNoteEl = document.getElementById('ht-algo-note');
  var warnBox = document.getElementById('ht-warning-box');
  var warnText = document.getElementById('ht-warning-text');

  var generateBtn = document.getElementById('ht-generate-btn');
  var copyLineBtn = document.getElementById('ht-copy-line-btn');
  var copyHashBtn = document.getElementById('ht-copy-hash-btn');
  var downloadBtn = document.getElementById('ht-download-btn');
  var addToFileBtn = document.getElementById('ht-add-to-file-btn');
  var fileCountBadge = document.getElementById('ht-file-count-badge');

  var outputLineEl = document.getElementById('ht-output-line');
  var outputMetaEl = document.getElementById('ht-output-meta');

  // Server config snippets
  var configPathEl = document.getElementById('ht-config-path');
  var configRealmEl = document.getElementById('ht-config-realm');
  var serverTabs = app.querySelectorAll('.ht-server-tab');
  var serverCodeEl = document.getElementById('ht-server-code');
  var serverNoteEl = document.getElementById('ht-server-note');
  var copyServerBtn = document.getElementById('ht-copy-server-btn');

  // Bulk tab elements
  var bulkInputEl = document.getElementById('ht-bulk-input');
  var bulkAlgoSelect = document.getElementById('ht-bulk-algo');
  var bulkCostSelect = document.getElementById('ht-bulk-cost');
  var bulkCostWrap = document.getElementById('ht-bulk-cost-wrap');
  var bulkGenerateBtn = document.getElementById('ht-bulk-generate-btn');
  var bulkSampleBtn = document.getElementById('ht-bulk-sample-btn');
  var bulkClearBtn = document.getElementById('ht-bulk-clear-btn');
  var bulkOutputEl = document.getElementById('ht-bulk-output');
  var bulkCountEl = document.getElementById('ht-bulk-count');
  var bulkCopyBtn = document.getElementById('ht-bulk-copy-btn');
  var bulkDownloadBtn = document.getElementById('ht-bulk-download-btn');

  // Verify tab elements
  var verifyLinesEl = document.getElementById('ht-verify-lines');
  var verifyPassEl = document.getElementById('ht-verify-pass');
  var verifyToggleBtn = document.getElementById('ht-verify-toggle');
  var verifyBtn = document.getElementById('ht-verify-btn');
  var verifyLoadBtn = document.getElementById('ht-verify-load-btn');
  var verifyClearBtn = document.getElementById('ht-verify-clear-btn');
  var verifyResultsEl = document.getElementById('ht-verify-results');

  // --- State ---
  var currentAlgo = 'bcrypt';
  var currentServer = 'apache';
  var lastUser = '';
  var lastPass = '';
  var lastHash = '';
  var lastLine = '';
  var lastAlgo = 'bcrypt';
  var multiUserEntries = [];
  var isGenerating = false;

  var ALGO_NOTES = {
    bcrypt: 'Recommended. Salted and intentionally slow (htpasswd -B). Supported by Apache 2.4.4+, Nginx on modern Linux, Traefik, Caddy, and Docker Registry.',
    apr1: 'Legacy Apache MD5 (htpasswd -m). 1,000 MD5 rounds with 8-char salt. Works on all Apache, Nginx, and Traefik builds, but faster to brute-force than bcrypt.',
    sha1: 'Weak legacy format (htpasswd -s). Single unsalted SHA-1 hash. Use only for old servers or Envoy that cannot verify bcrypt or APR1-MD5.',
    plain: 'Insecure. Stores password in cleartext with {PLAIN} prefix for Nginx or Windows testing. Never use in production.'
  };

  function track(action, label) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', action, {
        event_category: 'htpasswd Generator',
        event_label: label || ''
      });
    }
  }

  function showWarning(msg) {
    if (!msg) {
      warnBox.hidden = true;
      warnText.textContent = '';
      return;
    }
    warnBox.hidden = false;
    warnText.textContent = msg;
  }

  function copyText(text, btn, defaultHtml) {
    if (!text) return;
    navigator.clipboard.writeText(text).then(function () {
      btn.classList.add('copied');
      btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
      setTimeout(function () {
        btn.classList.remove('copied');
        btn.innerHTML = defaultHtml;
      }, 1500);
    });
  }

  function downloadFile(content, filename) {
    if (!content) return;
    var blob = new Blob([content.endsWith('\n') ? content : content + '\n'], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename || 'htpasswd';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function escapeShellSingle(str) {
    return "'" + str.replace(/'/g, "'\\''") + "'";
  }

  function updateServerSnippet() {
    var path = (configPathEl.value || '').trim() || '/etc/nginx/.htpasswd';
    var realm = (configRealmEl.value || '').trim() || 'Restricted Area';
    var user = lastUser || 'admin';
    var hash = lastHash || '$2y$10$...';
    var line = lastLine || (user + ':' + hash);
    var code = '';
    var note = '';

    if (currentServer === 'apache') {
      var apachePath = path === '/etc/nginx/.htpasswd' ? '/etc/apache2/.htpasswd' : path;
      code =
        '# Put in .htaccess (requires AllowOverride AuthConfig) or <Directory> block\n' +
        'AuthType Basic\n' +
        'AuthName "' + realm.replace(/"/g, '\\"') + '"\n' +
        'AuthUserFile ' + apachePath + '\n' +
        'Require valid-user';
      note = 'Store .htpasswd outside your public web root and run: chmod 640 ' + apachePath;
    } else if (currentServer === 'nginx') {
      code =
        'location /admin/ {\n' +
        '    auth_basic           "' + realm.replace(/"/g, '\\"') + '";\n' +
        '    auth_basic_user_file ' + path + ';\n' +
        '}';
      note = 'Test with "nginx -t && systemctl reload nginx". Always serve Basic Auth over HTTPS.';
    } else if (currentServer === 'traefik') {
      var escaped = line.split('$').join('$$');
      code =
        '# docker-compose.yml (every $ is doubled to $$ for Compose)\n' +
        'labels:\n' +
        '  - "traefik.http.middlewares.auth.basicauth.users=' + escaped + '"\n' +
        '  - "traefik.http.routers.app.middlewares=auth"\n\n' +
        '# In a static/dynamic YAML file provider, use single $:\n' +
        '# users:\n' +
        '#   - "' + line + '"';
      note = 'Docker Compose treats $ as an environment variable, so every $ in the hash must be doubled to $$.';
    } else if (currentServer === 'caddy') {
      code =
        'example.com {\n' +
        '    basic_auth /admin/* {\n' +
        '        ' + user + ' ' + hash + '\n' +
        '    }\n' +
        '}';
      if (lastAlgo !== 'bcrypt') {
        note = 'Warning: Caddy basic_auth only accepts bcrypt hashes ($2y$ / $2a$). Switch algorithm to bcrypt above.';
      } else {
        note = 'Caddy separates username and bcrypt hash with a space (no colon). Caddy 2.8+ uses basic_auth.';
      }
    } else if (currentServer === 'cli') {
      var flag = lastAlgo === 'bcrypt' ? ('-B -C ' + costRange.value) : (lastAlgo === 'apr1' ? '-m' : (lastAlgo === 'sha1' ? '-s' : '-p'));
      var safePass = lastPass ? escapeShellSingle(lastPass) : "'your-password'";
      code =
        '# Print line to stdout (no file created)\n' +
        'htpasswd -nb ' + flag + ' ' + escapeShellSingle(user) + ' ' + safePass + '\n\n' +
        '# Create a new file (-c overwrites existing file; omit -c for additional users)\n' +
        'sudo htpasswd -c ' + flag + ' ' + path + ' ' + escapeShellSingle(user) + '\n\n' +
        '# Without apache2-utils (via Docker)\n' +
        'docker run --rm httpd:2.4 htpasswd -nb ' + flag + ' ' + escapeShellSingle(user) + ' ' + safePass;
      note = 'Install htpasswd with "apt install apache2-utils" (Debian/Ubuntu) or "dnf install httpd-tools" (RHEL/Fedora).';
    }

    serverCodeEl.textContent = code;
    serverNoteEl.textContent = note;
  }

  function updateAlgoUI() {
    algoBtns.forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-algo') === currentAlgo);
    });
    costGroup.hidden = currentAlgo !== 'bcrypt';
    saltGroup.hidden = currentAlgo !== 'apr1';
    algoNoteEl.textContent = ALGO_NOTES[currentAlgo] || '';
    updateCostDisplay();
  }

  function updateCostDisplay() {
    var c = parseInt(costRange.value, 10) || 10;
    var rounds = Math.pow(2, c).toLocaleString();
    costValEl.textContent = c + ' (' + rounds + ' rounds)';
    if (c >= 13) {
      costWarnEl.hidden = false;
      costWarnEl.textContent = 'High cost: servers verify the hash on every HTTP request. Cost 10 to 12 is recommended for Basic Auth.';
    } else {
      costWarnEl.hidden = true;
      costWarnEl.textContent = '';
    }
  }

  function validateSingleInputs() {
    var user = usernameEl.value.trim();
    var pass = passwordEl.value;
    if (!user) {
      showWarning('Enter a username.');
      return null;
    }
    if (user.indexOf(':') !== -1 || /\s/.test(user)) {
      showWarning('Username cannot contain colons (:) or whitespace.');
      return null;
    }
    if (!pass) {
      showWarning('Enter a password or click Random to generate one.');
      return null;
    }
    var passBytes = encodeUtf8(pass).length;
    if (currentAlgo === 'bcrypt' && passBytes > 72) {
      showWarning('bcrypt only hashes the first 72 bytes of a password (yours is ' + passBytes + ' bytes). Extra bytes are ignored.');
    } else if (currentAlgo === 'apr1') {
      var salt = saltInput.value.trim();
      if (salt && !/^[./0-9A-Za-z]{1,8}$/.test(salt)) {
        showWarning('APR1 salt must be 1 to 8 characters using ./0-9A-Za-z.');
        return null;
      }
      showWarning('');
    } else {
      showWarning('');
    }
    return { user: user, pass: pass, passBytes: passBytes };
  }

  function runSingleGenerate(isAuto) {
    if (isGenerating) return;
    var data = validateSingleInputs();
    if (!data) return;

    var algo = currentAlgo;
    var cost = parseInt(costRange.value, 10) || 10;
    var customSalt = algo === 'apr1' ? saltInput.value.trim() : '';

    isGenerating = true;
    generateBtn.disabled = true;
    generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Hashing...';
    var t0 = performance.now();

    hashPassword(data.pass, algo, cost, customSalt)
      .then(function (hash) {
        var elapsed = Math.max(1, Math.round(performance.now() - t0));
        lastUser = data.user;
        lastPass = data.pass;
        lastHash = hash;
        lastLine = data.user + ':' + hash;
        lastAlgo = algo;

        outputLineEl.textContent = lastLine;
        outputLineEl.classList.remove('placeholder');
        outputMetaEl.innerHTML =
          '<span><strong class="meta-label">Format:</strong> ' + (algo === 'bcrypt' ? 'bcrypt $2y$ (cost ' + cost + ')' : (algo === 'apr1' ? 'APR1-MD5' : (algo === 'sha1' ? 'SHA-1 {SHA}' : 'Plaintext {PLAIN}'))) + '</span>' +
          '<span><strong class="meta-label">Password bytes:</strong> ' + data.passBytes + '</span>' +
          '<span><strong class="meta-label">Hash time:</strong> ' + elapsed + ' ms</span>' +
          '<span><strong class="meta-label">Line length:</strong> ' + lastLine.length + ' chars</span>';

        updateServerSnippet();
        if (!isAuto) track('generate_single', algo);
      })
      .catch(function (err) {
        showWarning(err.message || 'Failed to generate hash.');
      })
      .finally(function () {
        isGenerating = false;
        generateBtn.disabled = false;
        generateBtn.innerHTML = '<i class="fas fa-key"></i> Generate Entry';
      });
  }

  // --- Multi-user file helpers ---
  function renderMultiUserOutput() {
    if (!multiUserEntries.length) {
      bulkOutputEl.textContent = 'Generated .htpasswd lines will appear here...';
      bulkOutputEl.classList.add('placeholder');
      bulkCountEl.textContent = '0 users';
      fileCountBadge.hidden = true;
      fileCountBadge.textContent = '0';
      return;
    }
    bulkOutputEl.textContent = multiUserEntries.join('\n');
    bulkOutputEl.classList.remove('placeholder');
    bulkCountEl.textContent = multiUserEntries.length + (multiUserEntries.length === 1 ? ' user' : ' users');
    fileCountBadge.hidden = false;
    fileCountBadge.textContent = String(multiUserEntries.length);
  }

  function addCurrentToFile() {
    if (!lastLine) return;
    // Replace existing user with same username or append
    var prefix = lastUser + ':';
    var idx = -1;
    for (var i = 0; i < multiUserEntries.length; i++) {
      if (multiUserEntries[i].indexOf(prefix) === 0) { idx = i; break; }
    }
    if (idx !== -1) multiUserEntries[idx] = lastLine;
    else multiUserEntries.push(lastLine);

    renderMultiUserOutput();
    var orig = addToFileBtn.innerHTML;
    addToFileBtn.classList.add('copied');
    addToFileBtn.innerHTML = '<i class="fas fa-check"></i> Added (' + multiUserEntries.length + ')';
    setTimeout(function () {
      addToFileBtn.classList.remove('copied');
      addToFileBtn.innerHTML = orig;
    }, 1500);
    track('add_to_file', lastAlgo);
  }

  function runBulkGenerate() {
    var raw = bulkInputEl.value.trim();
    if (!raw) return;
    var lines = raw.split(/\r?\n/);
    var pairs = [];
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i].trim();
      if (!l || l.charAt(0) === '#') continue;
      var sep = l.indexOf(':');
      if (sep <= 0 || sep === l.length - 1) continue;
      var u = l.slice(0, sep).trim();
      var p = l.slice(sep + 1);
      if (u && p && !/\s/.test(u)) pairs.push({ user: u, pass: p });
    }
    if (!pairs.length) {
      bulkOutputEl.textContent = 'No valid username:password lines found. Enter one pair per line.';
      return;
    }

    var algo = bulkAlgoSelect.value;
    var cost = parseInt(bulkCostSelect.value, 10) || 10;

    bulkGenerateBtn.disabled = true;
    bulkGenerateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Hashing ' + pairs.length + ' users...';

    var chain = Promise.resolve();
    var generated = [];

    pairs.forEach(function (pair) {
      chain = chain.then(function () {
        return hashPassword(pair.pass, algo, cost, '').then(function (h) {
          generated.push(pair.user + ':' + h);
        });
      });
    });

    chain
      .then(function () {
        multiUserEntries = generated;
        renderMultiUserOutput();
        track('generate_bulk', algo + ':' + generated.length);
      })
      .finally(function () {
        bulkGenerateBtn.disabled = false;
        bulkGenerateBtn.innerHTML = '<i class="fas fa-layer-group"></i> Generate .htpasswd File';
      });
  }

  // --- Verify tab ---
  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function runVerify() {
    var rawLines = verifyLinesEl.value.trim();
    var candidate = verifyPassEl.value;
    if (!rawLines || !candidate) {
      verifyResultsEl.innerHTML = '<div class="ht-verify-empty">Enter at least one .htpasswd line (or hash) and a candidate password to check.</div>';
      return;
    }

    var lines = rawLines.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(function (s) { return s && s.charAt(0) !== '#'; });
    if (!lines.length) return;

    verifyBtn.disabled = true;
    verifyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying...';

    var tasks = lines.map(function (line) {
      var colonIdx = line.indexOf(':');
      var user = '(hash only)';
      var hashPart = line;
      if (colonIdx > 0 && line.indexOf('{') !== 0 && line.indexOf('$') !== 0) {
        user = line.slice(0, colonIdx);
        hashPart = line.slice(colonIdx + 1);
      }
      return verifySingleHash(candidate, hashPart).then(function (res) {
        return { user: user, format: res.format, match: res.match };
      });
    });

    Promise.all(tasks)
      .then(function (results) {
        var rows = results.map(function (r) {
          var cls = r.match ? 'ht-badge-match' : 'ht-badge-mismatch';
          var icon = r.match ? 'fa-check-circle' : 'fa-times-circle';
          var text = r.match ? 'Match' : 'Mismatch';
          return '<tr><td><code>' + escapeHtml(r.user) + '</code></td><td>' + escapeHtml(r.format) + '</td><td><span class="ht-badge ' + cls + '"><i class="fas ' + icon + '"></i> ' + text + '</span></td></tr>';
        }).join('');
        verifyResultsEl.innerHTML =
          '<table class="ht-verify-table"><thead><tr><th>Username</th><th>Detected Format</th><th>Result</th></tr></thead><tbody>' +
          rows + '</tbody></table>';
        track('verify_entry', String(results.length));
      })
      .finally(function () {
        verifyBtn.disabled = false;
        verifyBtn.innerHTML = '<i class="fas fa-check-double"></i> Verify Password';
      });
  }

  // --- Mode switching ---
  function setMode(mode) {
    modeTabs.forEach(function (t) {
      t.classList.toggle('active', t.getAttribute('data-mode') === mode);
    });
    panelSingle.hidden = mode !== 'single';
    panelBulk.hidden = mode !== 'bulk';
    panelVerify.hidden = mode !== 'verify';
  }

  // --- Event listeners ---
  modeTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      setMode(tab.getAttribute('data-mode'));
    });
  });

  algoBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentAlgo = btn.getAttribute('data-algo');
      updateAlgoUI();
      if (usernameEl.value.trim() && passwordEl.value) {
        runSingleGenerate(true);
      }
    });
  });

  costRange.addEventListener('input', updateCostDisplay);
  costRange.addEventListener('change', function () {
    if (usernameEl.value.trim() && passwordEl.value) runSingleGenerate(true);
  });

  saltRandBtn.addEventListener('click', function () {
    saltInput.value = randomApr1Salt();
    if (usernameEl.value.trim() && passwordEl.value) runSingleGenerate(true);
  });

  togglePassBtn.addEventListener('click', function () {
    var isHidden = passwordEl.type === 'password';
    passwordEl.type = isHidden ? 'text' : 'password';
    togglePassBtn.innerHTML = isHidden ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
  });

  randomPassBtn.addEventListener('click', function () {
    passwordEl.value = randomStrongPassword(16);
    passwordEl.type = 'text';
    togglePassBtn.innerHTML = '<i class="fas fa-eye-slash"></i>';
    runSingleGenerate(false);
  });

  generateBtn.addEventListener('click', function () {
    runSingleGenerate(false);
  });

  [usernameEl, passwordEl].forEach(function (el) {
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        runSingleGenerate(false);
      }
    });
  });

  copyLineBtn.addEventListener('click', function () {
    copyText(lastLine, copyLineBtn, '<i class="fas fa-copy"></i> Copy Line');
    track('copy_line', lastAlgo);
  });

  copyHashBtn.addEventListener('click', function () {
    copyText(lastHash, copyHashBtn, '<i class="fas fa-hashtag"></i> Copy Hash');
    track('copy_hash', lastAlgo);
  });

  downloadBtn.addEventListener('click', function () {
    downloadFile(lastLine, 'htpasswd');
    track('download_single', lastAlgo);
  });

  addToFileBtn.addEventListener('click', addCurrentToFile);

  // Server snippet tabs
  serverTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      currentServer = tab.getAttribute('data-server');
      serverTabs.forEach(function (t) {
        t.classList.toggle('active', t === tab);
      });
      updateServerSnippet();
    });
  });

  configPathEl.addEventListener('input', updateServerSnippet);
  configRealmEl.addEventListener('input', updateServerSnippet);

  copyServerBtn.addEventListener('click', function () {
    copyText(serverCodeEl.textContent, copyServerBtn, '<i class="fas fa-copy"></i> Copy Config');
    track('copy_server_config', currentServer);
  });

  // Bulk events
  bulkAlgoSelect.addEventListener('change', function () {
    bulkCostWrap.hidden = bulkAlgoSelect.value !== 'bcrypt';
  });

  bulkGenerateBtn.addEventListener('click', runBulkGenerate);

  bulkSampleBtn.addEventListener('click', function () {
    bulkInputEl.value =
      'admin:' + randomStrongPassword(14) + '\n' +
      'deploy:' + randomStrongPassword(14) + '\n' +
      'staging:' + randomStrongPassword(14);
  });

  bulkClearBtn.addEventListener('click', function () {
    bulkInputEl.value = '';
    multiUserEntries = [];
    renderMultiUserOutput();
  });

  bulkCopyBtn.addEventListener('click', function () {
    if (!multiUserEntries.length) return;
    copyText(multiUserEntries.join('\n'), bulkCopyBtn, '<i class="fas fa-copy"></i> Copy File');
    track('copy_bulk', String(multiUserEntries.length));
  });

  bulkDownloadBtn.addEventListener('click', function () {
    if (!multiUserEntries.length) return;
    downloadFile(multiUserEntries.join('\n'), 'htpasswd');
    track('download_bulk', String(multiUserEntries.length));
  });

  // Verify events
  verifyToggleBtn.addEventListener('click', function () {
    var isHidden = verifyPassEl.type === 'password';
    verifyPassEl.type = isHidden ? 'text' : 'password';
    verifyToggleBtn.innerHTML = isHidden ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
  });

  verifyBtn.addEventListener('click', runVerify);
  verifyPassEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      runVerify();
    }
  });

  verifyLoadBtn.addEventListener('click', function () {
    if (lastLine) {
      verifyLinesEl.value = lastLine;
      verifyPassEl.value = lastPass;
      runVerify();
    }
  });

  verifyClearBtn.addEventListener('click', function () {
    verifyLinesEl.value = '';
    verifyPassEl.value = '';
    verifyResultsEl.innerHTML = '';
  });

  // --- Initial state on load ---
  usernameEl.value = 'admin';
  passwordEl.value = randomStrongPassword(16);
  updateAlgoUI();
  renderMultiUserOutput();
  runSingleGenerate(true);
})();
