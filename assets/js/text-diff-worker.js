// Line diff for the text diff tool. The page sends both texts and gets back a
// compact list of hunks. Line text stays in the editors. Nothing is fetched.
(function (root) {
  'use strict';

  var EQ = 0;
  var DEL = 1;
  var INS = 2;
  var CHG = 3;
  // Past this many real edits the search stops and the unmatched middle is
  // shown as one removed block and one added block.
  var MAX_EDIT = 5000;

  function indexText(text) {
    var n = 1;
    var i;
    for (i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) n++;
    var h1 = new Uint32Array(n);
    var h2 = new Uint32Array(n);
    var line = 0;
    var x = 2166136261;
    var y = 2166136261 ^ 0x811c9dc5;
    for (i = 0; i <= text.length; i++) {
      var atEnd = i === text.length;
      var c = atEnd ? 10 : text.charCodeAt(i);
      if (c === 10) {
        h1[line] = x >>> 0;
        h2[line] = y >>> 0;
        line++;
        x = 2166136261;
        y = 2166136261 ^ 0x811c9dc5;
        if (atEnd) break;
      } else {
        x = Math.imul(x ^ c, 16777619);
        y = Math.imul(y ^ c, 2246822519);
      }
    }
    return { h1: h1, h2: h2, n: line };
  }

  function same(A, ai, B, bi) {
    return A.h1[ai] === B.h1[bi] && A.h2[ai] === B.h2[bi];
  }

  function push(ops, type, a, b, len) {
    if (!len) return;
    var last = ops.length ? ops[ops.length - 1] : null;
    if (last && last[0] === type) {
      if (type === EQ && last[1] + last[3] === a && last[2] + last[3] === b) { last[3] += len; return; }
      if (type === DEL && last[1] + last[3] === a && last[2] === b) { last[3] += len; return; }
      if (type === INS && last[2] + last[3] === b && last[1] === a) { last[3] += len; return; }
    }
    ops.push([type, a, b, len]);
  }

  // Linear-space Myers (middle snake). Fast when the files are similar.
  // MAX_EDIT bounds the search so two unrelated files cannot lock the page.
  function makeScratch(n, m) {
    var size = n + m + 4;
    return { forward: new Int32Array(size), reverse: new Int32Array(size), bailed: false };
  }

  function findMiddleSnake(A, aLo, aHi, B, bLo, bHi, scratch) {
    var n = aHi - aLo;
    var m = bHi - bLo;
    var delta = n - m;
    var deltaOdd = (delta & 1) !== 0;
    var max = Math.ceil((n + m) / 2);
    var maxDepth = deltaOdd ? Math.floor((MAX_EDIT + 1) / 2) : Math.floor(MAX_EDIT / 2);
    var limit = max < maxDepth ? max : maxDepth;
    var off = max + 1;
    var forward = scratch.forward;
    var reverse = scratch.reverse;
    var k, x, y, u, v;
    forward[off + 1] = 0;
    reverse[off + 1] = 0;

    for (var d = 0; d <= limit; d++) {
      for (k = -d; k <= d; k += 2) {
        if (k === -d || (k !== d && forward[off + k - 1] < forward[off + k + 1])) x = forward[off + k + 1];
        else x = forward[off + k - 1] + 1;
        y = x - k;
        var xStart = x;
        var yStart = y;
        while (x < n && y < m && same(A, aLo + x, B, bLo + y)) { x++; y++; }
        forward[off + k] = x;
        if (deltaOdd && k >= delta - (d - 1) && k <= delta + (d - 1) && x + reverse[off + delta - k] >= n) {
          return { aStart: aLo + xStart, bStart: bLo + yStart, aEnd: aLo + x, bEnd: bLo + y };
        }
      }
      for (k = -d; k <= d; k += 2) {
        if (k === -d || (k !== d && reverse[off + k - 1] < reverse[off + k + 1])) u = reverse[off + k + 1];
        else u = reverse[off + k - 1] + 1;
        v = u - k;
        var uStart = u;
        var vStart = v;
        while (u < n && v < m && same(A, aLo + n - u - 1, B, bLo + m - v - 1)) { u++; v++; }
        reverse[off + k] = u;
        if (!deltaOdd && k >= delta - d && k <= delta + d && u + forward[off + delta - k] >= n) {
          return { aStart: aLo + n - u, bStart: bLo + m - v, aEnd: aLo + n - uStart, bEnd: bLo + m - vStart };
        }
      }
    }
    return null;
  }

  function diffRange(A, aLo, aHi, B, bLo, bHi, ops, scratch) {
    if (scratch.bailed) return;
    var lo = aLo;
    var blo = bLo;
    while (lo < aHi && blo < bHi && same(A, lo, B, blo)) { lo++; blo++; }
    if (lo > aLo) push(ops, EQ, aLo, bLo, lo - aLo);

    var hi = aHi;
    var bhi = bHi;
    while (hi > lo && bhi > blo && same(A, hi - 1, B, bhi - 1)) { hi--; bhi--; }

    if (lo === hi) {
      push(ops, INS, lo, blo, bhi - blo);
    } else if (blo === bhi) {
      push(ops, DEL, lo, blo, hi - lo);
    } else {
      var snake = findMiddleSnake(A, lo, hi, B, blo, bhi, scratch);
      if (!snake) { scratch.bailed = true; return; }
      diffRange(A, lo, snake.aStart, B, blo, snake.bStart, ops, scratch);
      push(ops, EQ, snake.aStart, snake.bStart, snake.aEnd - snake.aStart);
      diffRange(A, snake.aEnd, hi, B, snake.bEnd, bhi, ops, scratch);
    }
    if (hi < aHi) push(ops, EQ, hi, bhi, aHi - hi);
  }

  function coarse(A, B) {
    var ops = [];
    var a0 = 0;
    var b0 = 0;
    var a1 = A.n;
    var b1 = B.n;
    while (a0 < a1 && b0 < b1 && same(A, a0, B, b0)) { a0++; b0++; }
    var as = a1;
    var bs = b1;
    while (as > a0 && bs > b0 && same(A, as - 1, B, bs - 1)) { as--; bs--; }
    if (a0) push(ops, EQ, 0, 0, a0);
    if (as > a0) push(ops, DEL, a0, b0, as - a0);
    if (bs > b0) push(ops, INS, as, b0, bs - b0);
    if (as < a1) push(ops, EQ, as, bs, a1 - as);
    return ops;
  }

  function diffIndexed(A, B) {
    var scratch = makeScratch(A.n, B.n);
    var ops = [];
    diffRange(A, 0, A.n, B, 0, B.n, ops, scratch);
    return scratch.bailed ? coarse(A, B) : ops;
  }

  function pairOps(ops) {
    var out = [];
    for (var i = 0; i < ops.length; i++) {
      var cur = ops[i];
      var next = ops[i + 1];
      if (next && ((cur[0] === DEL && next[0] === INS) || (cur[0] === INS && next[0] === DEL))) {
        var del = cur[0] === DEL ? cur : next;
        var ins = cur[0] === INS ? cur : next;
        var n = del[3] < ins[3] ? del[3] : ins[3];
        if (n) out.push([CHG, del[1], ins[2], n]);
        if (del[3] > n) out.push([DEL, del[1] + n, ins[2] + n, del[3] - n]);
        if (ins[3] > n) out.push([INS, del[1] + n, ins[2] + n, ins[3] - n]);
        i++;
      } else {
        out.push(cur);
      }
    }
    return out;
  }

  function computeDiff(aText, bText) {
    if (!aText && !bText) {
      return { empty: true, ops: new Int32Array(0), added: 0, removed: 0, unchanged: 0, linesA: 0, linesB: 0 };
    }
    var A = indexText(aText || '');
    var B = indexText(bText || '');
    if (A.n > 1000000 || B.n > 1000000) {
      return { error: 'Each side can be up to 1 million lines.' };
    }
    var paired = pairOps(diffIndexed(A, B));
    var flat = new Int32Array(paired.length * 4);
    var added = 0;
    var removed = 0;
    var unchanged = 0;
    for (var i = 0; i < paired.length; i++) {
      var o = paired[i];
      flat[i * 4] = o[0];
      flat[i * 4 + 1] = o[1];
      flat[i * 4 + 2] = o[2];
      flat[i * 4 + 3] = o[3];
      if (o[0] === EQ) unchanged += o[3];
      else if (o[0] === DEL) removed += o[3];
      else if (o[0] === INS) added += o[3];
      else { removed += o[3]; added += o[3]; }
    }
    return {
      empty: false,
      ops: flat,
      added: added,
      removed: removed,
      unchanged: unchanged,
      linesA: A.n,
      linesB: B.n
    };
  }

  if (typeof WorkerGlobalScope !== 'undefined' && root instanceof WorkerGlobalScope) {
    root.onmessage = function (e) {
      var data = e.data || {};
      try {
        var t = Date.now();
        var res = computeDiff(data.a || '', data.b || '');
        res.id = data.id;
        res.epoch = data.epoch;
        res.ms = Date.now() - t;
        var transfer = res.ops ? [res.ops.buffer] : [];
        root.postMessage(res, transfer);
      } catch (err) {
        root.postMessage({ id: data.id, error: (err && err.message) || 'Could not compare these texts.' });
      }
    };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { computeDiff: computeDiff };
  }
})(typeof self !== 'undefined' ? self : this);
