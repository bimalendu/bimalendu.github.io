/* Portfolio interactions: theme, menu, metro map, active nav link, copy email. */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Theme toggle ---------- */
  var themeBtn = document.getElementById('theme');
  function currentTheme() {
    var set = root.getAttribute('data-theme');
    if (set === 'light' || set === 'dark') return set;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) { /* storage may be unavailable */ }
    });
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById('menu');
  var links = document.getElementById('nav-links');
  function closeMenu() {
    if (!links || !menuBtn) return;
    links.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
  }
  if (menuBtn && links) {
    menuBtn.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------- Copy email ---------- */
  var copyBtn = document.getElementById('copy');
  var copied = document.getElementById('copied');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = copyBtn.getAttribute('data-copy') || '';
      function done(msg) {
        if (!copied) return;
        copied.textContent = msg;
        setTimeout(function () { copied.textContent = ''; }, 2500);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done('Copied'); }, function () { done('Select and copy the address above'); });
      } else {
        done('Select and copy the address above');
      }
    });
  }

  /* ---------- Active nav link while scrolling ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.links a[href^="#"]'));
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (a) {
          if (a.getAttribute('href') === id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Metro map ---------- */
  var mapEl = document.getElementById('map');
  var LINES = [
    { color: '#4c8dff', stations: ['Laravel', 'RabbitMQ', 'Keycloak', 'AWS'] },
    { color: '#ff4d5e', stations: ['React', 'Node.js', 'WebRTC', 'TypeScript'] },
    { color: '#f2b632', stations: ['Claude Code', 'Codex', 'Ollama', 'FastAPI'] }
  ];
  var drawnOnce = false;
  var lastW = 0;
  var lastH = 0;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function drawMap() {
    if (!mapEl) return;
    var W = mapEl.clientWidth;
    var H = mapEl.clientHeight;
    if (!W || !H || (W === lastW && H === lastH)) return;
    lastW = W;
    lastH = H;

    var narrow = W < 420;
    var n = narrow ? 3 : 4;
    var font = narrow ? 12 : 14;
    var r = narrow ? 22 : 28;
    var cx = W - r - 10;
    var cy = H / 2;
    var gap = Math.min(H / 3.4, 112);
    var ys = [cy - gap, cy, cy + gap];
    var xStart = 10;
    var xBend = cx - gap;
    var first = xStart + (narrow ? 46 : 56);
    var last = xBend - 26;
    var step = (last - first) / (n - 1);
    var anim = !drawnOnce ? ' map-anim' : '';

    var out = '';
    // Lines
    LINES.forEach(function (line, i) {
      var y = ys[i];
      var d = 'M' + xStart + ' ' + y + ' L' + (i === 1 ? cx : xBend) + ' ' + y;
      if (i !== 1) d += ' L' + cx + ' ' + cy;
      out += '<path class="map-line' + anim + '" pathLength="1" d="' + d + '" stroke="' + line.color + '"/>';
      // Terminus bar
      out += '<line x1="' + xStart + '" y1="' + (y - 12) + '" x2="' + xStart + '" y2="' + (y + 12) + '" stroke="' + line.color + '" stroke-width="8" stroke-linecap="round"/>';
    });
    // Stations and labels
    LINES.forEach(function (line, i) {
      var y = ys[i];
      for (var k = 0; k < n; k++) {
        var x = first + k * step;
        var above = k % 2 === 0;
        var ty = above ? y - 17 : y + 17 + font;
        out += '<circle cx="' + x + '" cy="' + y + '" r="7" fill="#0f1d31" stroke="#ffffff" stroke-width="4"/>';
        out += '<text x="' + x + '" y="' + ty + '" text-anchor="middle" fill="#e7edf6" font-size="' + font + '" font-weight="600" font-family="Barlow, Segoe UI, sans-serif">' + esc(line.stations[k]) + '</text>';
      }
    });
    // Interchange
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#ffffff" stroke="#0d1b2e" stroke-width="5"/>';
    out += '<text x="' + cx + '" y="' + (cy + (narrow ? 6 : 7)) + '" text-anchor="middle" fill="#0d1b2e" font-size="' + (narrow ? 17 : 20) + '" font-weight="800" font-family="Barlow Condensed, Arial Narrow, sans-serif">BB</text>';

    mapEl.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" focusable="false">' + out + '</svg>';
    drawnOnce = true;
  }

  if (mapEl) {
    drawMap();
    if ('ResizeObserver' in window) {
      var mapObserver = new ResizeObserver(function () { drawMap(); });
      mapObserver.observe(mapEl);
    } else {
      window.addEventListener('resize', drawMap);
    }
  }
})();
