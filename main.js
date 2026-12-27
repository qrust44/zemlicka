// Progressive enhancements. The site works fully without JavaScript.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---------- Heading scramble ("decoding" pixel text) ----------
  var GLYPHS = '#%&*+=<>/\\?!01▚▞▖▗▘▝';
  function scramble(el) {
    if (reduceMotion || el.dataset.busy) return;
    var final = el.dataset.text || (el.dataset.text = el.textContent);
    el.dataset.busy = '1';
    var start = performance.now(), dur = 650;
    (function step(now) {
      var p = Math.min(1, (now - start) / dur), out = '';
      for (var i = 0; i < final.length; i++) {
        var c = final[i];
        out += (c === ' ' || c === '\u00a0' || i / final.length < p) ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(step); else { el.textContent = final; delete el.dataset.busy; }
    })(start);
  }
  var heads = document.querySelectorAll('[data-scramble]');
  heads.forEach(function (h) {
    h.dataset.text = h.textContent;
    h.setAttribute('aria-label', h.textContent);
    if (finePointer) h.addEventListener('mouseenter', function () { scramble(h); });
  });

  // ---------- Reveal on scroll ----------
  var items = document.querySelectorAll('.reveal, [data-scramble]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('is-visible');
        if (el.hasAttribute('data-scramble')) scramble(el);
        revealer.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { revealer.observe(el); });
  }

  // ---------- Navigation highlight + progress ----------
  var links = {};
  document.querySelectorAll('.nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var bar = document.querySelector('.progress span');
  function update() {
    var y = window.scrollY, marker = y + window.innerHeight * 0.35, current = null;
    sections.forEach(function (s) { if (s.offsetTop <= marker) current = s.id; });
    if (window.innerHeight + y >= document.documentElement.scrollHeight - 2) current = sections[sections.length - 1].id;
    Object.keys(links).forEach(function (id) {
      if (id === current) links[id].setAttribute('aria-current', 'true'); else links[id].removeAttribute('aria-current');
    });
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? Math.round((y / max) * 50) * 2 : 0) + '%';
    }
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { update(); ticking = false; }); }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();

  // ---------- Pointer spotlight on tiles ----------
  if (finePointer) {
    document.addEventListener('pointermove', function (e) {
      var t = e.target.closest && e.target.closest('.tile');
      if (!t) return;
      var r = t.getBoundingClientRect();
      t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      t.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  // ---------- Before/after slider ----------
  document.querySelectorAll('.compare').forEach(function (box) {
    var range = box.querySelector('.compare-range');
    if (!range) return;
    function set() { box.style.setProperty('--pos', range.value + '%'); }
    range.addEventListener('input', set);
    set();
  });

  // ---------- Project filter with a sliding pill ----------
  var filterBar = document.querySelector('.filters');
  var bento = document.querySelector('.bento');
  var projects = document.querySelectorAll('.bento > .project');
  var pill = filterBar && filterBar.querySelector('.filters-pill');
  function movePill() {
    if (!pill) return;
    var b = filterBar.querySelector('button[aria-pressed="true"]');
    if (!b || !b.offsetWidth) return;
    pill.style.width = b.offsetWidth + 'px';
    pill.style.height = b.offsetHeight + 'px';
    pill.style.top = b.offsetTop + 'px';
    pill.style.transform = 'translateX(' + b.offsetLeft + 'px)';
  }
  function applyFilter(kind) {
    if (!filterBar) return;
    filterBar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === kind)); });
    bento.classList.toggle('filtered', kind !== 'vse');
    projects.forEach(function (p) {
      var show = kind === 'vse' || p.dataset.kind === kind;
      var was = !p.hidden;
      p.hidden = !show;
      if (show) {
        p.classList.add('is-visible');
        if (!was && !reduceMotion && p.animate) p.animate([{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)' });
      }
    });
    movePill();
  }
  if (filterBar) {
    filterBar.hidden = false;
    movePill();
    window.addEventListener('resize', movePill);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePill);
    filterBar.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b) applyFilter(b.dataset.filter);
    });
    document.querySelectorAll('a[data-filter]').forEach(function (a) {
      a.addEventListener('click', function () { applyFilter(a.dataset.filter); });
    });
  }

  // ---------- Full-page viewer ----------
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
    link.addEventListener('click', function (e) { e.preventDefault(); show(tabs[0]); dlg.showModal(); });
  });

  // ---------- Copy e-mail, with a burst of pixels ----------
  var copy = document.querySelector('.copy');
  var burst = document.querySelector('.burst');
  function pixelBurst(fromEl) {
    if (reduceMotion || !burst || !burst.getContext) return;
    var box = burst.getBoundingClientRect(), r = fromEl.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    burst.width = box.width * dpr; burst.height = box.height * dpr;
    var c = burst.getContext('2d'); c.scale(dpr, dpr);
    var ox = r.left - box.left + r.width / 2, oy = r.top - box.top + r.height / 2, parts = [];
    for (var i = 0; i < 70; i++) {
      var a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 6;
      parts.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, s: 3 + (Math.random() * 4 | 0), g: Math.random() < .7 });
    }
    var t0 = performance.now();
    (function frame(now) {
      var k = (now - t0) / 1100;
      c.clearRect(0, 0, box.width, box.height);
      parts.forEach(function (p) {
        p.vy += .22; p.vx *= .985; p.x += p.vx; p.y += p.vy;
        c.globalAlpha = Math.max(0, 1 - k);
        c.fillStyle = p.g ? '#d4f26a' : '#edece8';
        c.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
      });
      if (k < 1) requestAnimationFrame(frame); else c.clearRect(0, 0, box.width, box.height);
    })(t0);
  }
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    var label = copy.textContent;
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(copy.dataset.copy).then(function () {
        copy.textContent = 'Zkopírováno ■';
        copy.classList.add('done');
        pixelBurst(copy);
        setTimeout(function () { copy.textContent = label; copy.classList.remove('done'); }, 2200);
      });
    });
  }

  // ---------- Hero: interactive dot-matrix screen ----------
  var screen = document.querySelector('.screen');
  var canvas = screen && screen.querySelector('.dots');
  if (canvas && canvas.getContext) {
    var SW = 24, SH = 18, COLS = 32, ROWS = 24;
    var shapes = [
      { cap: 'Weby', rows: [
        '', '.######################.', '.#.*.+.+..............#.', '.######################.',
        '.#....................#.', '.#.########...++++++..#.', '.#.########...++++++..#.',
        '.#............++**++..#.', '.#.+++++++++..+****+..#.', '.#.++++++++...++++++..#.',
        '.#.++++++++++.++++++..#.', '.#....................#.', '.#.*****..............#.',
        '.#....................#.', '.######################.'] },
      { cap: 'Aplikace', rows: [
        '', '.......##########', '.......#...++...#', '.......#........#', '.......#.######.#',
        '.......#.######.#', '.......#........#', '.......#.++++++.#', '.......#.++++...#',
        '.......#........#', '.......#.**..++.#', '.......#.**..++.#', '.......#........#',
        '.......#.******.#', '.......#........#', '.......#...##...#', '.......##########'] },
      { cap: 'Rozšíření', rows: [
        '', '..........####', '.........#....#', '.........#....#', '......####....#####', '......#...........#',
        '......#...........#', '......###.........#', '........#.........#***', '........#.........#****',
        '........#.........#***', '......###.........#', '......#...........#', '......#...........#', '......#############'] },
      { cap: 'Hry', rows: [
        '', '', '', '....################....', '...#................#...', '..#...#..........*...#..',
        '..#..###........*.*..#..', '..#...#..........*...#..', '..#..................#..', '..#.....++....++.....#..',
        '..#.......####.......#..', '...#.....#....#.....#...', '....#####......#####....'] },
      { cap: 'AI workshopy', rows: [
        '', '...........#', '...........#.......*', '...........#......***', '..........###......*',
        '..........###', '.........#####', '......###########', '...#################',
        '......###########', '.........#####', '..........###', '..........###', '...........#',
        '...+.......#', '..+++......#', '...+'] }
    ];
    var ctx = canvas.getContext('2d');
    var capEl = screen.querySelector('.screen-cap'), numEl = screen.querySelector('.screen-n');
    var N = COLS * ROWS, level = new Float32Array(N), target = new Float32Array(N), acc = new Uint8Array(N), tacc = new Uint8Array(N), delay = new Float32Array(N), heat = new Float32Array(N);
    var W = 0, H = 0, dpr = 1, cell = 0, current = 0, changedAt = 0, running = false, last = 0, raf = 0;
    var px = -999, py = -999, ripples = [];
    var sx = Math.floor((COLS - SW) / 2), sy = Math.floor((ROWS - SH) / 2) + 1;

    function size() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cell = W / COLS;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }
    function setShape(k, now) {
      current = k; changedAt = now;
      target.fill(0); tacc.fill(0);
      shapes[k].rows.forEach(function (row, y) {
        for (var x = 0; x < row.length; x++) {
          var gx = sx + x, gy = sy + y;
          if (gx < 0 || gy < 0 || gx >= COLS || gy >= ROWS) continue;
          var i = gy * COLS + gx, c = row[x];
          target[i] = c === '#' || c === '*' ? 1 : c === '+' ? .45 : 0;
          tacc[i] = c === '*' ? 1 : 0;
        }
      });
      var ox = Math.random() < .5 ? 0 : COLS, oy = Math.random() < .5 ? 0 : ROWS;
      for (var i = 0; i < N; i++) { var dx = (i % COLS) - ox, dy = ((i / COLS) | 0) - oy; delay[i] = Math.sqrt(dx * dx + dy * dy) * 18; }
      if (capEl) capEl.textContent = shapes[k].cap;
      if (numEl) numEl.textContent = '0' + (k + 1) + '/0' + shapes.length;
    }
    function draw(now, instant) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var base = cell * .5;
      for (var i = 0; i < N; i++) {
        if (instant || now - changedAt > delay[i]) {
          var d = target[i] - level[i];
          level[i] = Math.abs(d) < .21 ? target[i] : level[i] + (d > 0 ? .2 : -.2);
          if (level[i] > .5 || target[i] > 0) acc[i] = tacc[i];
        }
        var gx = i % COLS, gy = (i / COLS) | 0;
        var cx = (gx + .5) * cell, cy = (gy + .5) * cell;
        // Pointer glow and ripples.
        var h = 0;
        if (px > -999) { var dx = cx - px, dy = cy - py, dist = Math.sqrt(dx * dx + dy * dy) / cell; h = Math.max(0, 1 - dist / 4.5); }
        for (var j = 0; j < ripples.length; j++) {
          var rp = ripples[j], rr = (now - rp.t) / 1000 * 22, ddx = gx - rp.x, ddy = gy - rp.y, dd = Math.sqrt(ddx * ddx + ddy * ddy);
          var band = Math.max(0, 1 - Math.abs(dd - rr) / 1.6) * Math.max(0, 1 - rr / 30);
          if (band > h) h = band;
        }
        heat[i] += (h - heat[i]) * .35;
        var v = level[i], e = heat[i];
        var s = base * (1 + e * .55) * (v > .01 ? 1 : .8);
        if (e > .04 && e >= v) { ctx.globalAlpha = .25 + e * .75; ctx.fillStyle = '#d4f26a'; }
        else if (v > .01 && acc[i]) { ctx.globalAlpha = Math.max(.2, v); ctx.fillStyle = '#d4f26a'; }
        else { ctx.globalAlpha = v > .01 ? .1 + v * .85 : .09; ctx.fillStyle = '#edece8'; }
        ctx.fillRect(Math.round(cx - s / 2), Math.round(cy - s / 2), Math.round(s), Math.round(s));
      }
      ctx.globalAlpha = 1;
      ripples = ripples.filter(function (r) { return now - r.t < 1500; });
    }
    function tick(now) {
      raf = 0;
      if (!running) return;
      if (now - last >= 33) {
        last = now;
        if (now - changedAt > 3800) setShape((current + 1) % shapes.length, now);
        draw(now);
      }
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!running && !reduceMotion) { running = true; if (!raf) raf = requestAnimationFrame(tick); } }
    function stop() { running = false; }
    function still() { for (var k = 0; k < 6; k++) draw(0, true); }

    function local(e) { var r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    canvas.addEventListener('pointermove', function (e) { var p = local(e); px = p[0]; py = p[1]; screen.classList.add('touched'); });
    canvas.addEventListener('pointerleave', function () { px = py = -999; });
    canvas.addEventListener('pointerdown', function (e) {
      var p = local(e);
      ripples.push({ x: p[0] / cell - .5, y: p[1] / cell - .5, t: performance.now() });
      screen.classList.add('touched');
      if (reduceMotion) { setShape((current + 1) % shapes.length, 0); still(); }
    });
    canvas.addEventListener('dblclick', function () { setShape((current + 1) % shapes.length, performance.now()); });

    size(); setShape(0, performance.now());
    if (reduceMotion) still();
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); if (reduceMotion) still(); }, 120); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { e[0].isIntersecting ? start() : stop(); }).observe(canvas);
    else start();
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  }
})();
