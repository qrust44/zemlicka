// Small progressive enhancements. The site works fully without JavaScript.
(function () {
  document.documentElement.classList.add('js');
  document.getElementById('year').textContent = new Date().getFullYear();

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveal sections as they scroll into view.
  var items = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // Hero pixel field: a sparse grid of squares that slowly flicker,
  // fading out towards the text on the left.
  var canvas = document.querySelector('.pixel-field');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var CELL = 14, SIZE = 4;
  var cells = [], cols = 0, rows = 0, dpr = 1;

  function setup() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / CELL);
    rows = Math.ceil(h / CELL);
    cells = [];
    // On narrow screens the text spans the full width, so keep pixels at the very edge.
    var start = w < 760 ? 0.8 : 0.45;
    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < cols; x++) {
        // Density grows towards the right edge; left side stays clean for text.
        var t = x / cols;
        var weight = Math.max(0, (t - start) / (1 - start));
        if (Math.random() < weight * weight * 0.55) {
          cells.push({ x: x, y: y, a: Math.random() * weight, w: weight });
        }
      }
    }
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      ctx.fillStyle = 'rgba(255,255,255,' + (c.a * 0.55).toFixed(3) + ')';
      ctx.fillRect(c.x * CELL, c.y * CELL, SIZE, SIZE);
    }
  }

  function tick() {
    // Change a handful of cells per frame, in discrete steps.
    for (var i = 0; i < 6 && cells.length; i++) {
      var c = cells[(Math.random() * cells.length) | 0];
      c.a = Math.random() < 0.5 ? 0 : Math.round(Math.random() * 4) / 4 * c.w;
    }
    draw();
  }

  setup();
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(setup, 150);
  });

  if (!reduceMotion) {
    var running = true;
    setInterval(function () { if (running) tick(); }, 120);
    new IntersectionObserver(function (e) { running = e[0].isIntersecting; })
      .observe(canvas);
  }
})();
