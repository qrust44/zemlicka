/* Small enhancements; the site works fully without them. */
(() => {
  'use strict';

  /* ---------- Navigation: mark the section in view ---------- */
  const links = [...document.querySelectorAll('.menu a')];
  const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const seen = new Map();
    const mark = () => {
      let current = null;
      for (const s of sections) if (seen.get(s)) current = s;
      links.forEach(a => {
        if (current && a.getAttribute('href') === '#' + current.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => seen.set(e.target, e.isIntersecting));
      mark();
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => io.observe(s));
  }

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
