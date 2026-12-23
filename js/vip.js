// VIP banner: the layers follow the pointer a little, near ones more than far ones (depth is --k on each layer).
// Animations stop while the banner, the gold block or the carousel is off screen.
(() => {
  const box = document.querySelector('.vb');
  if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (matchMedia('(hover: hover)').matches) {
    const area = box.parentElement;
    const move = (x, y) => { box.style.setProperty('--mx', x.toFixed(2)); box.style.setProperty('--my', y.toFixed(2)); };
    area.addEventListener('pointermove', e => {
      const r = area.getBoundingClientRect();
      move(-(e.clientX - r.left) / r.width * 2 + 1, -(e.clientY - r.top) / r.height * 1.4 + .7);
    });
    area.addEventListener('pointerleave', () => move(0, 0));
  }
  const io = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)));
  document.querySelectorAll('.vb, .kab, .kloop').forEach(el => io.observe(el));
})();
