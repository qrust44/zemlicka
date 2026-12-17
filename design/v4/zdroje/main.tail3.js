  // ---------- Hero drawing ----------
  var art = document.querySelector('.art');
  var svg = art && art.querySelector('.art-svg');
  var hero = document.querySelector('.hero');
  if (svg) {
    var traces = Array.prototype.slice.call(svg.querySelectorAll('.t'));
    var lens = traces.map(function (p) { return p.getTotalLength(); });

    if (!reduceMotion) {
      traces.forEach(function (p, i) {
        p.style.setProperty('--len', Math.ceil(lens[i]) + 1);
        p.style.transitionDelay = (0.2 + (i % 9) * 0.05 + Math.floor(i / 9) * 0.06) + 's';
      });
      svg.querySelectorAll('.callout .ldr').forEach(function (p) {
        p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 1); p.style.transitionDelay = '1.1s';
      });
      art.classList.add('drawing');
      art.getBoundingClientRect();
      requestAnimationFrame(function () { requestAnimationFrame(function () { art.classList.add('drawn'); art.classList.remove('drawing'); }); });
    }

    // Index labels sit inside the drawing on large screens.
    var index = document.querySelector('.hero-index');
    var labels = index ? index.querySelectorAll('a[data-x]') : [];
    function placeLabels() {
      if (!index) return;
      var wide = window.innerWidth > 1100;
      index.classList.toggle('placed', wide);
      labels.forEach(function (a) {
        if (!wide) { a.style.left = a.style.top = ''; return; }
        var pt = svgPoint(+a.dataset.x, +a.dataset.y);
        a.style.left = pt.x + 'px'; a.style.top = pt.y + 'px';
      });
    }
    function svgPoint(x, y) {
      var m = svg.getScreenCTM(), hr = hero.getBoundingClientRect();
      return { x: m.a * x + m.c * y + m.e - hr.left, y: m.b * x + m.d * y + m.f - hr.top };
    }
    window.__svgPoint = svgPoint;
    placeLabels();
    window.addEventListener('resize', placeLabels);

    var groups = {};
    svg.querySelectorAll('[data-g]').forEach(function (el) {
      (groups[el.getAttribute('data-g')] = groups[el.getAttribute('data-g')] || []).push(el);
    });
    function highlight(g) {
      Object.keys(groups).forEach(function (k) { groups[k].forEach(function (el) { el.classList.toggle('on', k === g); }); });
      if (g) art.setAttribute('data-hl', g); else art.removeAttribute('data-hl');
    }
    document.querySelectorAll('.hero-index a[data-g]').forEach(function (a) {
      var g = a.getAttribute('data-g');
      a.addEventListener('mouseenter', function () { highlight(g); });
      a.addEventListener('focus', function () { highlight(g); });
      a.addEventListener('mouseleave', function () { highlight(null); });
      a.addEventListener('blur', function () { highlight(null); });
    });

    if (!reduceMotion) {
      var NS = 'http://www.w3.org/2000/svg', pulses = [];
      for (var k = 0; k < 9; k++) {
        var r = document.createElementNS(NS, 'rect');
        r.setAttribute('width', 7); r.setAttribute('height', 7);
        r.setAttribute('class', 'pulse' + (k % 4 === 3 ? ' r' : ''));
        r.style.opacity = 0;
        svg.querySelector('.traces').appendChild(r);
        pulses.push({ el: r, i: 0, t: 1, speed: 0, wait: 1800 + k * 600 });
      }
      var running = false, raf = 0, prev = 0;
      function step(now) {
        raf = 0;
        if (!running) return;
        var dt = prev ? Math.min(now - prev, 64) : 16; prev = now;
        pulses.forEach(function (p) {
          if (p.wait > 0) { p.wait -= dt; return; }
          if (p.t >= 1) { p.i = Math.floor(Math.random() * traces.length); p.t = 0; p.speed = 0.12 + Math.random() * 0.1; }
          var len = lens[p.i];
          p.t = Math.min(1, p.t + (p.speed * dt) / len);
          var pt = traces[p.i].getPointAtLength(p.t * len);
          p.el.setAttribute('x', (pt.x - 3.5).toFixed(1)); p.el.setAttribute('y', (pt.y - 3.5).toFixed(1));
          p.el.style.opacity = p.t < .06 ? p.t / .06 : p.t > .9 ? (1 - p.t) / .1 : 1;
          if (p.t >= 1) p.wait = 300 + Math.random() * 2400;
        });
        raf = requestAnimationFrame(step);
      }
      function start() { if (!running) { running = true; prev = 0; if (!raf) raf = requestAnimationFrame(step); } }
      function stop() { running = false; }
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (e) { e[0].isIntersecting ? start() : stop(); }).observe(art);
      } else { start(); }
      document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    }
  }

  // ---------- One trace through the whole page, drawn as you scroll ----------
  var wire = document.querySelector('.wire');
  var main = document.querySelector('main');
  if (wire && main && svg) {
    var line = wire.querySelector('.wire-line'), bgPath = wire.querySelector('.wire-bg'), viasG = wire.querySelector('.wire-vias');
    var nodes = Array.prototype.slice.call(document.querySelectorAll('[data-wire]'));
    var segs = [], vias = [], total = 0, headDot = null;
    function build() {
      if (window.innerWidth <= 1100) { wire.style.height = '0'; return; }
      var mr = main.getBoundingClientRect();
      wire.style.height = main.offsetHeight + 'px';
      var start = svgPoint(1040, 900);
      var hr = hero.getBoundingClientRect();
      var pts = [{ x: start.x + hr.left - mr.left, y: hero.offsetTop + hero.offsetHeight - 1 }];
      var waypoints = [];
      nodes.forEach(function (n) {
        var r = n.getBoundingClientRect();
        waypoints.push({ x: r.left - mr.left, y: r.top - mr.top, end: n.dataset.wire === 'end' });
      });
      var c = 26; // chamfer
      waypoints.forEach(function (q) {
        var p = pts[pts.length - 1];
        var turnY = q.end ? q.y : q.y - 110;
        if (q.end) {
          pts.push({ x: p.x, y: turnY - c });
          pts.push({ x: p.x + Math.sign(q.x - p.x) * c, y: turnY });
          pts.push({ x: q.x, y: q.y, via: true });
        } else {
          var s = Math.sign(q.x - p.x) || 1;
          pts.push({ x: p.x, y: turnY - c });
          pts.push({ x: p.x + s * c, y: turnY });
          pts.push({ x: q.x - s * c, y: turnY });
          pts.push({ x: q.x, y: turnY + c });
          pts.push({ x: q.x, y: q.y, via: true });
        }
      });
      var d = 'M' + pts.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' L');
      line.setAttribute('d', d); bgPath.setAttribute('d', d);
      segs = []; total = 0;
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i], l = Math.hypot(b.x - a.x, b.y - a.y);
        segs.push({ a: a, b: b, l: l, s: total }); total += l;
      }
      line.style.strokeDasharray = total + ' ' + total;
      viasG.innerHTML = ''; vias = [];
      pts.forEach(function (p) {
        if (!p.via) return;
        var cEl = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        cEl.setAttribute('cx', p.x); cEl.setAttribute('cy', p.y); cEl.setAttribute('r', 6); cEl.setAttribute('class', 'wv');
        viasG.appendChild(cEl); vias.push({ el: cEl, y: p.y });
      });
      headDot = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      headDot.setAttribute('width', 8); headDot.setAttribute('height', 8); headDot.setAttribute('class', 'head');
      viasG.appendChild(headDot);
      draw(window.scrollY);
    }
    function draw(y) {
      if (!segs.length) return;
      var mr = main.getBoundingClientRect();
      var target = reduceMotion ? Infinity : (y + window.innerHeight * 0.72) - (mr.top + y);
      var len = 0, pos = segs[0].a;
      for (var i = 0; i < segs.length; i++) {
        var s = segs[i], lo = Math.min(s.a.y, s.b.y), hi = Math.max(s.a.y, s.b.y);
        if (target >= hi) { len = s.s + s.l; pos = s.b; continue; }
        if (target > lo && s.b.y > s.a.y) {
          var t = (target - s.a.y) / (s.b.y - s.a.y);
          len = s.s + s.l * t; pos = { x: s.a.x + (s.b.x - s.a.x) * t, y: target };
        }
        break;
      }
      line.style.strokeDashoffset = total - len;
      if (headDot) { headDot.setAttribute('x', pos.x - 4); headDot.setAttribute('y', pos.y - 4); headDot.style.opacity = len > 2 && len < total - 2 ? 1 : 0; }
      vias.forEach(function (v) { v.el.classList.toggle('on', target >= v.y - 2); });
    }
    window.__wire = draw;
    var bt;
    window.addEventListener('resize', function () { clearTimeout(bt); bt = setTimeout(build, 150); });
    window.addEventListener('load', build);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
    build();
  }

  // ---------- Layers drift a little against the scroll ----------
  var drifts = Array.prototype.slice.call(document.querySelectorAll('.drift'));
  if (drifts.length && !reduceMotion) {
    window.__drift = function () {
      var vh = window.innerHeight;
      drifts.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.speed || 0);
        el.style.setProperty('--dy', off.toFixed(1) + 'px');
      });
    };
    window.__drift();
  }


  // ---------- Coordinates: rulers along the page edges and a small readout ----------
  var ruler = document.querySelector('.ruler');
  if (ruler && main) {
    var rr = ruler.cloneNode(); rr.classList.add('r'); main.appendChild(rr);
    function marks() {
      var h = main.offsetHeight, html = '';
      for (var y = 100; y < h; y += 100) html += '<i style="top:' + y + 'px">' + ('0000' + y).slice(-5) + '</i>';
      ruler.innerHTML = html; rr.innerHTML = html;
    }
    marks();
    window.addEventListener('load', marks);
    var mt; window.addEventListener('resize', function () { clearTimeout(mt); mt = setTimeout(marks, 200); });
  }
  var hud = document.querySelector('.hud');
  if (hud) {
    var hSec = hud.querySelector('.hud-sec'), hY = hud.querySelector('.hud-y'), hXY = hud.querySelector('.hud-xy');
    var secs = Array.prototype.slice.call(document.querySelectorAll('section[data-hud]'));
    var pad = function (n, k) { n = Math.max(0, Math.round(n)); return ('00000' + n).slice(-k); };
    var hudUpdate = function () {
      var y = window.scrollY, cur = secs[0];
      secs.forEach(function (s) { if (s.getBoundingClientRect().top < window.innerHeight * 0.4) cur = s; });
      hSec.textContent = cur.dataset.hud;
      hY.textContent = 'y ' + pad(y, 5);
    };
    window.addEventListener('scroll', function () { requestAnimationFrame(hudUpdate); }, { passive: true });
    hudUpdate();
    if (window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener('mousemove', function (e) {
        hXY.textContent = 'x ' + pad(e.clientX, 4) + ' · y ' + pad(e.clientY + window.scrollY, 5);
      }, { passive: true });
    } else { hXY.hidden = true; }
  }

})();
