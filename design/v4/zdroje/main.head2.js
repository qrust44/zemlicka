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
    if (window.__wire) window.__wire(y);
    if (window.__drift) window.__drift();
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
    var list = document.querySelector('.project-list');
    if (list) list.classList.toggle('filtered', kind !== 'vse');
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


