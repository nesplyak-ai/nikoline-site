// Gentle scroll reveal for every page: headings slide up out of a mask, text and
// tiles fade up with a small stagger, big numbers count up once.
// Include after the page's other scripts. Off for "reduce motion" users and without JS.
// Product cards, the home slider, header and footer are left alone.
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.NLtext && NLtext.edit) return; // text preview in the admin panel
  const main = document.querySelector('main');
  if (!main) return;
  document.documentElement.classList.add('rv-on');

  const SKIP = '.slider, .card, .grid, .kgrid, form, header, footer, .sr';
  const ok = el => !el.closest(SKIP);

  // headings: wrap content so it can rise out of a clipped line
  // whatever is on the first screen is already being read: leave it still, animate only what is below
  const below = el => el.getBoundingClientRect().top > innerHeight * 0.92;
  const heads = [...main.querySelectorAll('h1, h2')].filter(el => ok(el) && below(el));
  heads.forEach(h => {
    h.innerHTML = `<span class="rv-m"><span class="rv-in">${h.innerHTML}</span></span>`;
    if (h.dataset.nt) { h.querySelector('.rv-in').dataset.nt = h.dataset.nt; h.removeAttribute('data-nt'); } // js/texts.js
    h.classList.add('rv-h');
  });

  // blocks and text fade up; an element inside another animated one is skipped
  const BLOCKS = ['.why-i', '.fmt', '.dv', '.nums>div', '.bk>div', '.qual>div', '.dist>div:not(:first-child)', '.steps li',
    '.ct-map', '.ct-info', 'form.fb', 'form.of', '.ab2 li', '.pks', 'img.pk', '.soon:not([hidden])'];
  const TEXT = ['p', '.kick', '.lnk', '.kbtn', '.btn', '.bt', '.row>a'];
  const cand = [...main.querySelectorAll(BLOCKS.concat(TEXT).join(','))]
    .filter(el => (el.tagName === 'FORM' && !el.parentElement.closest(SKIP)) || ok(el));
  const set = new Set(cand);
  const items = cand.filter(el => {
    for (let p = el.parentElement; p && p !== main; p = p.parentElement) if (set.has(p) || p.classList.contains('rv-h')) return false;
    return true;
  });
  const later = items.filter(below);
  later.forEach(el => el.classList.add('rv'));

  // count-up for big numbers (20+, 3500, 7 …); labels like 01 or MEGA stay as they are
  const count = b => {
    const m = b.textContent.trim().match(/^([1-9]\d*)(\D*)$/);
    if (!m) return;
    const end = +m[1], tail = m[2], t0 = performance.now(), dur = 1400;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      b.textContent = Math.round(end * e) + tail;
      if (k < 1) requestAnimationFrame(step);
      else if (window.NLtext) NLtext.live(); // the number may have been changed while it was counting
    };
    b.textContent = '0' + tail;
    requestAnimationFrame(step);
  };
  const NUM = '.nums>div>b, .bk>div>span:first-child, .dist .big';

  const io = new IntersectionObserver(entries => {
    const vis = entries.filter(e => e.isIntersecting).map(e => e.target)
      .sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1);
    vis.forEach((el, i) => {
      const d = Math.min(i, 7) * 90;
      el.style.transitionDelay = d + 'ms';
      el.classList.add('in');
      io.unobserve(el);
      el.querySelectorAll(NUM).forEach(b => setTimeout(() => count(b), d));
      // hand the element back to its own styles (hover etc.) once it has landed
      if (el.classList.contains('rv')) setTimeout(() => { el.classList.remove('rv', 'in'); el.style.transitionDelay = ''; }, d + 1200);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  [...heads, ...later].forEach(el => io.observe(el));
})();
