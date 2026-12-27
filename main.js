/* Small enhancements; the site works fully without them. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header border once the page scrolls ---------- */
  const top = document.querySelector('.top');
  const onScroll = () => top.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll (staggered within a group) ---------- */
  const reveals = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window && !reduced) {
    reveals.forEach(el => {
      const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
      const i = sibs.indexOf(el);
      if (sibs.length > 1 && i > 0) el.style.setProperty('--d', Math.min(i, 6) * 0.06 + 's');
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  /* ---------- Navigation: mark the section in view ---------- */
  const links = [...document.querySelectorAll('.menu a')];
  const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const seen = new Map();
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => seen.set(e.target, e.isIntersecting));
      let current = null;
      for (const s of sections) if (seen.get(s)) current = s;
      links.forEach(a => {
        if (current && a.getAttribute('href') === '#' + current.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(s => io.observe(s));
  }

  /* ---------- Projects: open the one a link points to ---------- */
  const openFromHash = () => {
    const el = location.hash && document.querySelector(location.hash);
    if (el && el.matches('details.project')) {
      el.open = true;
      el.querySelector('summary').focus({ preventScroll: true });
    }
  };
  addEventListener('hashchange', openFromHash);
  openFromHash();

  /* keep an opened project in view (its neighbour may close above it) */
  document.querySelectorAll('details.project').forEach(d => {
    d.addEventListener('toggle', () => {
      if (!d.open) return;
      setTimeout(() => {
        const r = d.getBoundingClientRect();
        const head = top.offsetHeight + 12;
        if (r.top < head || r.top > innerHeight * 0.6) {
          scrollTo({ top: scrollY + r.top - head, behavior: reduced ? 'auto' : 'smooth' });
        }
      }, 480);
    });
  });

  /* ---------- Before/after slider ---------- */
  document.querySelectorAll('.compare').forEach(box => {
    const range = box.querySelector('.compare-range');
    if (!range) return;
    const set = () => box.style.setProperty('--pos', range.value + '%');
    range.addEventListener('input', set);
    set();
  });

  /* ---------- Full-page viewer ---------- */
  document.querySelectorAll('[data-viewer]').forEach(trigger => {
    const dialog = document.getElementById(trigger.dataset.viewer);
    if (!dialog || typeof dialog.showModal !== 'function') return;
    const img = dialog.querySelector('.viewer-scroll img');
    const scroller = dialog.querySelector('.viewer-scroll');
    const tabs = [...dialog.querySelectorAll('.viewer-tabs button')];
    const show = tab => {
      tabs.forEach(t => t.setAttribute('aria-pressed', String(t === tab)));
      img.src = tab.dataset.src;
      img.alt = tab.dataset.alt;
      img.width = +tab.dataset.w;
      img.height = +tab.dataset.h;
      scroller.scrollTop = 0;
    };
    tabs.forEach(t => t.addEventListener('click', () => show(t)));
    trigger.addEventListener('click', e => {
      e.preventDefault();
      show(tabs[0]);
      dialog.showModal();
    });
    dialog.querySelector('.viewer-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  });

  /* ---------- Copy e-mail ---------- */
  document.querySelectorAll('.copy[data-copy]').forEach(btn => {
    if (!navigator.clipboard) return;
    btn.hidden = false;
    const label = btn.textContent;
    let timer;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = 'Zkopírováno ✓';
      } catch {
        btn.textContent = 'Nepodařilo se zkopírovat';
      }
      clearTimeout(timer);
      timer = setTimeout(() => { btn.textContent = label; }, 2200);
    });
  });
})();
