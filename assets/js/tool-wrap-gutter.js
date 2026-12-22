/**
 * Keeps gutter line numbers aligned with a word-wrapped textarea.
 * Each number gets the height of the wrapped line it belongs to.
 */
(function () {
  'use strict';

  function attach(container) {
    var ta = container.querySelector('textarea');
    var gutter = container.querySelector('.line-numbers');
    if (!ta || !gutter) return;

    var probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:absolute;top:0;left:0;visibility:hidden;pointer-events:none;height:0;overflow:hidden;';
    container.appendChild(probe);
    var raf = 0;

    function sync() {
      raf = 0;
      var cs = getComputedStyle(ta);
      var width = ta.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var rows = gutter.children;
      if (width <= 0 || !rows.length) return;

      ['fontFamily', 'fontSize', 'lineHeight', 'letterSpacing', 'tabSize', 'whiteSpace', 'overflowWrap', 'wordBreak'].forEach(function (p) {
        probe.style[p] = cs[p];
      });
      probe.style.width = width + 'px';

      probe.innerHTML = '<span>0000000000</span>';
      var charWidth = probe.firstChild.getBoundingClientRect().width / 10;
      var fits = Math.floor(width / charWidth);
      var lines = ta.value.split('\n');
      var frag = document.createDocumentFragment();
      var long = [];

      // Only lines that could wrap are measured, so big files stay fast.
      for (var i = 0; i < rows.length; i++) {
        var line = lines[i] || '';
        if (line.length > fits || /[^\x20-\x7e]/.test(line)) {
          var el = document.createElement('div');
          el.textContent = line;
          frag.appendChild(el);
          long.push([i, el]);
        } else if (rows[i].style.height) {
          rows[i].style.height = '';
        }
      }
      probe.textContent = '';
      probe.appendChild(frag);
      var heights = long.map(function (l) { return l[1].getBoundingClientRect().height; });
      long.forEach(function (l, k) { rows[l[0]].style.height = heights[k] + 'px'; });
      probe.textContent = '';
      gutter.scrollTop = ta.scrollTop;
    }

    function schedule() {
      if (!raf) raf = requestAnimationFrame(sync);
    }

    // The tools rebuild the gutter on every change, including Sample and Clear.
    new MutationObserver(schedule).observe(gutter, { childList: true });
    if (window.ResizeObserver) new ResizeObserver(schedule).observe(ta);
    schedule();
  }

  Array.prototype.forEach.call(document.querySelectorAll('.editor-container'), attach);
})();
