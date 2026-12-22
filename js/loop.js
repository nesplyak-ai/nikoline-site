// Endless pack carousel for brand pages: <section class="kloop"><div class="kpk">…tiles…</div></section>
// Shows several tiles at once, moves one tile at a time in a circle, can be swiped or moved with arrows.
// Waits while the pointer or keyboard focus is on it, off screen, in a hidden tab, and for "reduce motion".
document.querySelectorAll('.kloop').forEach(box => {
  const row = box.querySelector('.kpk'), own = [...row.children], n = own.length, STEP = 3200;
  // three copies: the visible part always stays inside the middle one
  const copy = () => own.map(el => { const c = el.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; return c; });
  row.prepend(...copy());
  row.append(...copy());
  row.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
  const w = () => row.children[1].getBoundingClientRect().left - row.children[0].getBoundingClientRect().left;
  const jump = x => { row.style.scrollBehavior = 'auto'; row.scrollLeft = x; row.style.scrollBehavior = ''; };
  const centre = () => { const s = w() * n, x = row.scrollLeft; if (x < s - 1) jump(x + s); else if (x >= 2 * s - 1) jump(x - s); };
  const start = () => jump(w() * n);
  start();
  const go = d => { centre(); row.scrollTo({ left: (Math.round(row.scrollLeft / w()) + d) * w(), behavior: 'smooth' }); };
  let idle;
  row.addEventListener('scroll', () => { clearTimeout(idle); idle = setTimeout(centre, 160); }, { passive: true });
  let lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; start(); } });
  const arrow = (cls, label, path, d) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'klar ' + cls; b.setAttribute('aria-label', label);
    b.innerHTML = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
    b.onclick = () => { go(d); wait = Date.now() + 6000; };
    box.append(b);
  };
  let wait = 0, over = false, seen = false;
  arrow('l', 'Попередня пачка', 'M15 4l-8 8 8 8', -1);
  arrow('r', 'Наступна пачка', 'M9 4l8 8-8 8', 1);
  box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') over = true; });
  box.addEventListener('pointerleave', () => { over = false; });
  row.addEventListener('touchstart', () => { wait = Infinity; }, { passive: true });
  ['touchend', 'touchcancel'].forEach(t => row.addEventListener(t, () => { wait = Date.now() + 5000; }, { passive: true }));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }, { threshold: .3 }).observe(box);
  setInterval(() => { if (seen && !over && !document.hidden && Date.now() > wait && !box.contains(document.activeElement)) go(1); }, STEP);
});
