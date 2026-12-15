// Small progressive enhancements. The site works fully without JavaScript.
(function () {
  document.documentElement.classList.add('js');
  document.getElementById('year').textContent = new Date().getFullYear();

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  // Reveal cards and blocks as they scroll into view.
  var items = document.querySelectorAll('.reveal');
  if (reduceMotion || !hasIO) {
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

  // Highlight the navigation item of the section currently on screen.
  var links = {};
  document.querySelectorAll('.nav a').forEach(function (a) {
    links[a.getAttribute('href').slice(1)] = a;
  });
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));

  // Scroll progress bar, filled in 2% pixel steps.
  var bar = document.querySelector('.progress span');

  function update() {
    var y = window.scrollY;
    var marker = y + window.innerHeight * 0.35;
    var current = null;
    sections.forEach(function (s) {
      if (s.offsetTop <= marker) current = s.id;
    });
    // At the very bottom, the last section is the active one.
    if (window.innerHeight + y >= document.documentElement.scrollHeight - 2) {
      current = sections[sections.length - 1].id;
    }
    Object.keys(links).forEach(function (id) {
      if (id === current) links[id].setAttribute('aria-current', 'true');
      else links[id].removeAttribute('aria-current');
    });

    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? y / max : 0;
      bar.style.width = (Math.round(p * 50) * 2) + '%';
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
})();
