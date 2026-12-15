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

  // Project filter (the index in the hero opens the matching filter too).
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
    document.querySelectorAll('.hero-index a[data-filter]').forEach(function (a) {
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
    var COLS = 24, ROWS = 18;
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
        '', '', '..........###', '.........#####', '..........###', '......############',
        '......############', '......############', '........##########***', '........##########****',
        '........##########***', '......############', '......############', '......############',
        '......############'] },
      { cap: 'AI workshopy', rows: [
        '', '...........#', '...........#.......*', '...........#......***', '..........###......*',
        '..........###', '.........#####', '......###########', '...#################',
        '......###########', '.........#####', '..........###', '..........###', '...........#',
        '...+.......#', '..+++......#', '...+'] }
    ];
    var N = COLS * ROWS;
    shapes.forEach(function (s) {
      s.t = new Float32Array(N); s.a = new Uint8Array(N);
      s.rows.forEach(function (row, y) {
        for (var x = 0; x < row.length && x < COLS; x++) {
          var c = row[x], i = y * COLS + x;
          if (c === '#') s.t[i] = 1;
          else if (c === '+') s.t[i] = 0.45;
          else if (c === '*') { s.t[i] = 1; s.a[i] = 1; }
        }
      });
    });
    var ctx = matrix.getContext('2d');
    var cap = document.querySelector('.matrix-cap');
    var level = new Float32Array(N), accent = new Uint8Array(N), delay = new Float32Array(N);
    var current = 0, changedAt = 0, running = false, last = 0, cw = 0, ch = 0, raf = 0;
    var accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#d4f26a';

    function size() {
      var r = matrix.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = Math.max(1, Math.round(r.width * dpr)); ch = Math.max(1, Math.round(r.height * dpr));
      matrix.width = cw; matrix.height = ch;
    }
    function setShape(k, now) {
      current = k; changedAt = now;
      var ox = Math.random() < 0.5 ? 0 : COLS - 1, oy = Math.random() < 0.5 ? 0 : ROWS - 1;
      for (var i = 0; i < N; i++) {
        var dx = (i % COLS) - ox, dy = Math.floor(i / COLS) - oy;
        delay[i] = Math.sqrt(dx * dx + dy * dy) * 22;
      }
      if (cap) cap.textContent = shapes[k].cap;
    }
    function draw(now, instant) {
      var s = shapes[current], cell = Math.min(cw / COLS, ch / ROWS);
      var offX = (cw - cell * COLS) / 2, offY = (ch - cell * ROWS) / 2;
      var dot = Math.max(1, Math.round(cell * 0.56)), pad = (cell - dot) / 2;
      ctx.clearRect(0, 0, cw, ch);
      for (var i = 0; i < N; i++) {
        if (instant || now - changedAt > delay[i]) {
          var d = s.t[i] - level[i];
          level[i] = Math.abs(d) < 0.26 ? s.t[i] : level[i] + (d > 0 ? 0.25 : -0.25);
          if (level[i] > 0.5 || s.t[i] > 0) accent[i] = s.a[i];
        }
        var v = level[i];
        var x = Math.round(offX + (i % COLS) * cell + pad), y = Math.round(offY + Math.floor(i / COLS) * cell + pad);
        if (v <= 0.01) { ctx.fillStyle = 'rgba(237,236,232,0.06)'; }
        else if (accent[i]) { ctx.globalAlpha = Math.max(0.15, v); ctx.fillStyle = accentColor; }
        else { ctx.fillStyle = 'rgba(237,236,232,' + (0.08 + v * 0.84).toFixed(2) + ')'; }
        ctx.fillRect(x, y, dot, dot);
        ctx.globalAlpha = 1;
      }
    }
    function tick(now) {
      raf = 0;
      if (!running) return;
      if (now - last >= 50) {
        last = now;
        if (now - changedAt > 3400) setShape((current + 1) % shapes.length, now);
        draw(now);
      }
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!running && !reduceMotion) { running = true; if (!raf) raf = requestAnimationFrame(tick); } }
    function stop() { running = false; }

    size();
    setShape(0, performance.now());
    if (reduceMotion) { draw(0, true); draw(0, true); draw(0, true); draw(0, true); }
    window.addEventListener('resize', function () { size(); draw(performance.now(), reduceMotion); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { e[0].isIntersecting ? start() : stop(); }).observe(matrix);
    } else { start(); }
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  }

})();
