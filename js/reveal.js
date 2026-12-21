// Gentle scroll reveal: headings slide up out of a mask, text and tiles fade up
// with a small stagger, the numbers strip counts up once. Opt-in per page by
// including this script. Off for "reduce motion" users and without JS.
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  root.classList.add('rv-on');

  // headings: wrap content so it can rise out of a clipped line
  const heads = [...document.querySelectorAll('main h1, main .h2')];
  heads.forEach(h => {
    h.innerHTML = `<span class="rv-m"><span class="rv-in">${h.innerHTML}</span></span>`;
    h.classList.add('rv-h');
  });

  // everything else fades up
  const SEL = ['main .kick', 'main .ab-hero p', '.nums>div', '.story p', '.steps li', '.row .lnk',
    '.divs .dv', '.qual-lead>p', '.qual>div', '.adv-i', '.cta p', '.cta .bt'];
  const items = [...document.querySelectorAll(SEL.join(','))];
  items.forEach(el => el.classList.add('rv'));

  // count-up for the numbers strip
  const count = b => {
    const m = b.textContent.match(/^(\d+)(.*)$/);
    if (!m) return;
    const end = +m[1], tail = m[2], t0 = performance.now(), dur = 1400;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      b.textContent = Math.round(end * e) + tail;
      if (k < 1) requestAnimationFrame(step);
    };
    b.textContent = '0' + tail;
    requestAnimationFrame(step);
  };

  const io = new IntersectionObserver(entries => {
    const vis = entries.filter(e => e.isIntersecting).map(e => e.target)
      .sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1);
    vis.forEach((el, i) => {
      el.style.transitionDelay = Math.min(i, 7) * 90 + 'ms';
      el.classList.add('in');
      io.unobserve(el);
      // hand the element back to its own styles (hover etc.) once it has landed
      if (el.classList.contains('rv')) setTimeout(() => { el.classList.remove('rv', 'in'); el.style.transitionDelay = ''; }, 1800);
      const b = el.matches('.nums>div') && el.querySelector('b');
      if (b) setTimeout(() => count(b), Math.min(i, 7) * 90);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  [...heads, ...items].forEach(el => io.observe(el));
})();
