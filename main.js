// Small progressive enhancements. The site works fully without JavaScript.
(function () {
  document.documentElement.classList.add('js');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveal blocks as they scroll into view.
  var items = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { revealer.observe(el); });
  }

  // Navigation: highlight the section on screen; progress bar in 2 % steps.
  var links = {};
  document.querySelectorAll('.nav a').forEach(function (a) {
    links[a.getAttribute('href').slice(1)] = a;
  });
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var bar = document.querySelector('.progress span');

  function update() {
    var y = window.scrollY;
    var marker = y + window.innerHeight * 0.35;
    var current = null;
    sections.forEach(function (s) { if (s.offsetTop <= marker) current = s.id; });
    if (window.innerHeight + y >= document.documentElement.scrollHeight - 2) {
      current = sections[sections.length - 1].id;
    }
    Object.keys(links).forEach(function (id) {
      if (id === current) links[id].setAttribute('aria-current', 'true');
      else links[id].removeAttribute('aria-current');
    });
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? Math.round((y / max) * 50) * 2 : 0) + '%';
    }
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(function () { update(); ticking = false; });
    }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();

  // Before/after comparison slider.
  document.querySelectorAll('.compare').forEach(function (box) {
    var range = box.querySelector('.compare-range');
    if (!range) return;
    function set() { box.style.setProperty('--pos', range.value + '%'); }
    range.addEventListener('input', set);
    set();
  });

  // Project filter (links with data-filter open the matching filter too).
  var filterBar = document.querySelector('.filters');
  var projects = document.querySelectorAll('.project-list > .project');
  function applyFilter(kind) {
    if (!filterBar) return;
    filterBar.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.filter === kind));
    });
    projects.forEach(function (p) {
      var show = kind === 'vse' || p.dataset.kind === kind;
      p.hidden = !show;
      if (show) p.classList.add('is-visible');
    });
  }
  if (filterBar) {
    filterBar.hidden = false;
    filterBar.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b) applyFilter(b.dataset.filter);
    });
    document.querySelectorAll('a[data-filter]').forEach(function (a) {
      a.addEventListener('click', function () { applyFilter(a.dataset.filter); });
    });
  }

  // Full-page viewer: a dialog with the whole page and a new/original switch.
  document.querySelectorAll('[data-viewer]').forEach(function (link) {
    var dlg = document.getElementById(link.dataset.viewer);
    if (!dlg || typeof dlg.showModal !== 'function') return;
    var img = dlg.querySelector('.viewer-scroll img');
    var scroller = dlg.querySelector('.viewer-scroll');
    var tabs = dlg.querySelectorAll('.viewer-tabs button');
    function show(btn) {
      tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t === btn)); });
      img.src = btn.dataset.src; img.alt = btn.dataset.alt;
      img.width = +btn.dataset.w; img.height = +btn.dataset.h;
      scroller.scrollTop = 0;
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { show(t); }); });
    dlg.querySelector('.viewer-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    link.addEventListener('click', function (e) {
      e.preventDefault();
      show(tabs[0]);
      dlg.showModal();
    });
  });

  // Copy e-mail button (shown only where the clipboard is available).
  var copy = document.querySelector('.copy');
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(copy.dataset.copy).then(function () {
        copy.textContent = 'Zkopírováno ■';
        setTimeout(function () { copy.textContent = 'Zkopírovat'; }, 2000);
      });
    });
  }


  // Hero: a dot matrix that redraws itself into each service.
  var matrix = document.querySelector('.matrix canvas');
  if (matrix && matrix.getContext) {
    var SW = 24, SH = 18;
    var shapes = [
      { cap: 'Weby', rows: [
        '', '.######################.', '.#.*.+.+..............#.', '.######################.',
        '.#....................#.', '.#.########...++++++..#.', '.#.########...++++++..#.',
        '.#............++**++..#.', '.#.+++++++++..+****+..#.', '.#.++++++++...++++++..#.',
        '.#.++++++++++.++++++..#.', '.#....................#.', '.#.*****..............#.',
        '.#....................#.', '.######################.'] },
      { cap: 'Aplikace do telefonu', rows: [
        '', '.......##########', '.......#...++...#', '.......#........#', '.......#.######.#',
        '.......#.######.#', '.......#........#', '.......#.++++++.#', '.......#.++++...#',
        '.......#........#', '.......#.**..++.#', '.......#.**..++.#', '.......#........#',
        '.......#.******.#', '.......#........#', '.......#...##...#', '.......##########'] },
      { cap: 'Rozšíření do prohlížeče', rows: [
        '', '..........####', '.........#....#', '.........#....#', '......####....#####', '......#...........#', '......#...........#', '......###.........#', '........#.........#***', '........#.........#****', '........#.........#***', '......###.........#', '......#...........#', '......#...........#', '......#############'] },
      { cap: 'AI workshopy', rows: [
        '', '...........#', '...........#.......*', '...........#......***', '..........###......*',
        '..........###', '.........#####', '......###########', '...#################',
        '......###########', '.........#####', '..........###', '..........###', '...........#',
        '...+.......#', '..+++......#', '...+'] }
    ];
    var ctx = matrix.getContext('2d');
    var cap = document.querySelector('.matrix-cap');
    var accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#d4f26a';
    var cols, rows, N, cell, dpr, sx, sy, fade, level, accent, delay, spark, target, tacc;
    var current = 0, changedAt = 0, running = false, last = 0, raf = 0;

    function layout() {
      var r = matrix.getBoundingClientRect();
      var box = matrix.closest('.container').getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      matrix.width = Math.round(r.width * dpr); matrix.height = Math.round(r.height * dpr);
      var visible = Math.max(1, Math.min(r.right, box.right) - r.left); // part inside the content column
      cell = Math.max(6, Math.min(20, Math.floor(r.height / (SH + 4)), Math.floor(visible / (SW + 2))));
      cols = Math.ceil(r.width / cell); rows = Math.ceil(r.height / cell); N = cols * rows;
      sx = Math.round((visible / cell - SW) / 2); sy = Math.round((rows - SH) / 2);
      var cx = sx + SW / 2, cy = sy + SH / 2;
      var rxL = Math.max(1, cx + 3), rxR = Math.max(rxL, cols - cx), ry = Math.max(1, rows / 2);
      fade = new Float32Array(N); level = new Float32Array(N); accent = new Uint8Array(N);
      delay = new Float32Array(N); spark = new Float32Array(N); target = new Float32Array(N); tacc = new Uint8Array(N);
      for (var i = 0; i < N; i++) {
        var px = (i % cols) + .5 - cx, dx = px / (px < 0 ? rxL : rxR), dy = (Math.floor(i / cols) + .5 - cy) / ry;
        fade[i] = Math.max(0, 1 - Math.pow(Math.sqrt(dx * dx + dy * dy), 1.6));
      }
      var fc = matrix.parentNode.querySelector('figcaption');
      if (fc) { fc.style.left = sx * cell + 'px'; fc.style.width = SW * cell + 'px'; fc.style.top = (sy + SH + 1) * cell + 'px'; fc.style.bottom = 'auto'; }
      setShape(current, performance.now());
    }
    function setShape(k, now) {
      current = k; changedAt = now;
      var s = shapes[k];
      target.fill(0); tacc.fill(0);
      s.rows.forEach(function (row, y) {
        for (var x = 0; x < row.length; x++) {
          var gx = sx + x, gy = sy + y;
          if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) continue;
          var i = gy * cols + gx, c = row[x];
          target[i] = c === '#' || c === '*' ? 1 : c === '+' ? 0.45 : 0;
          tacc[i] = c === '*' ? 1 : 0;
        }
      });
      var ox = sx + (Math.random() < .5 ? 0 : SW), oy = sy + (Math.random() < .5 ? 0 : SH);
      for (var i = 0; i < N; i++) {
        var dx = (i % cols) - ox, dy = Math.floor(i / cols) - oy;
        delay[i] = Math.sqrt(dx * dx + dy * dy) * 20;
      }
      if (cap) cap.textContent = s.cap;
    }
    function draw(now, instant) {
      var dot = Math.max(2, Math.round(cell * 0.55 * dpr)), pad = (cell * dpr - dot) / 2, c = cell * dpr;
      ctx.clearRect(0, 0, matrix.width, matrix.height);
      if (!instant && Math.random() < 0.5) { // ambient twinkle around the shape
        var t = Math.floor(Math.random() * N);
        if (target[t] === 0 && fade[t] > .15) spark[t] = 1;
      }
      for (var i = 0; i < N; i++) {
        if (instant || now - changedAt > delay[i]) {
          var d = target[i] - level[i];
          level[i] = Math.abs(d) < 0.26 ? target[i] : level[i] + (d > 0 ? 0.25 : -0.25);
          if (level[i] > 0.5 || target[i] > 0) accent[i] = tacc[i];
        }
        if (spark[i] > 0) spark[i] = Math.max(0, spark[i] - 0.08);
        var v = Math.max(level[i], spark[i] * 0.35), f = fade[i];
        if (f <= 0.01 && v <= 0.01) continue;
        var x = Math.round((i % cols) * c + pad), y = Math.round(Math.floor(i / cols) * c + pad);
        if (v > 0.01 && accent[i]) { ctx.globalAlpha = Math.max(.15, v); ctx.fillStyle = accentColor; }
        else { ctx.globalAlpha = v > 0.01 ? 0.08 + v * 0.84 : 0.075 * f; ctx.fillStyle = '#edece8'; }
        ctx.fillRect(x, y, dot, dot);
      }
      ctx.globalAlpha = 1;
    }
    function tick(now) {
      raf = 0;
      if (!running) return;
      if (now - last >= 50) {
        last = now;
        if (now - changedAt > 3600) setShape((current + 1) % shapes.length, now);
        draw(now);
      }
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!running && !reduceMotion) { running = true; if (!raf) raf = requestAnimationFrame(tick); } }
    function stop() { running = false; }
    function still() { for (var k = 0; k < 4; k++) draw(0, true); }

    layout();
    if (reduceMotion) still();
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { layout(); if (reduceMotion) still(); }, 120);
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { e[0].isIntersecting ? start() : stop(); }).observe(matrix);
    } else { start(); }
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  }

})();
