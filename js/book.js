// Живий каталог на сторінці: книжка гортається й погойдується на хвилях, як корабель у логотипі.
// Сторінки збираються з тих самих товарів, що й сайт (NL.products), тож завжди збігаються з PDF (js/pdf.js).
(() => {
  const sec = document.querySelector('.kat'); if (!sec) return;
  const box = sec.querySelector('.kat-b');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const BG = { vip: '#1C1C1E', hrustyk: '#FFD500', hrustunchyk: '#0397DC', topchyk: 'radial-gradient(ellipse at center,#fff 0%,#E2E2E3 45%,#C9C9CA 100%)', mel: '#E3000F', nikolini: '#008D40', torhlib: '#703B00' };
  const FG = { vip: '#E9C258', hrustyk: '#1A1A18', topchyk: '#2E2E2E' };
  const MONTHS = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'];

  // хвиля: правильна синусоїда, тло повторюється без шва
  const wave = (len, amp, y, col, op) => {
    let d = ''; for (let i = 0; i <= 120; i++) d += (i ? 'L' : 'M') + (len * i / 120).toFixed(1) + ' ' + (y + amp * Math.sin(Math.PI * 2 * i / 120)).toFixed(2);
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${len}' height='200' viewBox='0 0 ${len} 200' preserveAspectRatio='none'><path d='${d}V200H0Z' fill='${col}' fill-opacity='${op}'/></svg>`)}")`;
  };
  const sea = (cls, list) => { const el = document.createElement('div'); el.className = 'kat-sea ' + cls; el.setAttribute('aria-hidden', 'true'); el.innerHTML = list.map(([len, , , , , t, r]) => `<i class="${r ? 'r' : ''}" style="--p:${len}px;--t:${t}s"></i>`).join(''); [...el.children].forEach((x, i) => { x.style.backgroundImage = wave(...list[i].slice(0, 5)); }); return el; };
  sec.prepend(sea('back', [[1100, 22, 40, '#A9C0E8', .75, 60], [820, 18, 92, '#8FA9D8', .8, 46, 1]]));
  sec.append(sea('front', [[950, 13, 24, '#5F81C4', .93, 40], [700, 11, 62, '#4A6CB0', .95, 30, 1], [1200, 12, 100, '#3D5C99', 1, 52]]));

  const seaPage = `<svg class="pw" viewBox="0 0 210 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14C35 30 70 26 105 14S175 -2 210 12V120H0Z" fill="#1C3470" fill-opacity=".22"/><path d="M0 40C35 22 70 22 105 34S175 46 210 32V120H0Z" fill="#AFCBFF" fill-opacity=".18"/><path d="M0 58C35 50 70 62 105 70S175 74 210 58V120H0Z" fill="#1C3470" fill-opacity=".2"/><path d="M0 92C35 88 70 74 105 74S175 88 210 90V120H0Z" fill="#AFCBFF" fill-opacity=".14"/></svg>`;
  const thumb = p => { const m = p.img.match(/^img\/p\/(.+)$/); return m ? 'img/t/' + m[1] : p.img; };
  const pages = () => {
    const d = new Date(), brands = NL.brands.map(b => ({ b, l: NL.products.filter(p => p.brand === b.id) })).filter(x => x.l.length);
    const out = [`<div class="pg pc">${seaPage}<img class="lg" src="img/l/nikoline-slogan.svg" alt=""><b>Каталог продукції</b><span>${MONTHS[d.getMonth()]} ${d.getFullYear()}</span><div class="bl">${brands.map(x => `<img src="img/l/w-${x.b.id}.webp" alt="" onerror="this.remove()">`).join('')}</div></div>`];
    brands.forEach(({ b, l }) => {
      const big = l.length <= 4, bread = l[0].cat === 'bread', show = l.slice(0, big ? 4 : bread ? 20 : 12);
      out.push(`<div class="pg pb"><div class="ph" style="background:${BG[b.id] || b.bg};color:${FG[b.id] || '#fff'}"><img src="img/l/gh-${b.id}.webp" alt=""><span>${esc(b.cat)}</span></div><div class="pgr${big ? ' big' : ''}${bread ? ' br' : ''}">${show.map(p => `<div><i><img src="${esc(thumb(p))}" data-full="${esc(p.img)}" alt=""></i><b>${esc(p.name)}</b><em>${esc(p.w)}</em></div>`).join('')}</div></div>`);
    });
    if (out.length % 2 === 0) out.push(''); // остання сторінка має бути зворотом аркуша
    out.push(`<div class="pg pc pe">${seaPage}<img class="lg" src="img/l/nikoline-slogan.svg" alt=""><b>Тримаємо курс<br>на ваш успіх</b></div>`);
    const gap = out.indexOf(''); if (gap > 0) { out.splice(gap, 1); out.splice(1, 0, `<div class="pg pc pf">${seaPage}</div>`); } // форзац одразу за обкладинкою
    return out;
  };

  let leaves = [], cur = 0, timer = 0, seen = false, hold = false, busy = false, sig = '';
  const N = () => leaves.length;
  const place = () => {
    leaves.forEach((el, i) => { el.classList.toggle('on', i < cur); el.style.zIndex = i < cur ? i + 1 : N() - i; });
    book.classList.toggle('c0', cur === 0); book.classList.toggle('c1', cur === N());
  };
  const go = (n, ms = 1100) => {
    n = Math.max(0, Math.min(N(), n)); if (n === cur) return;
    book.style.setProperty('--ft', ms + 'ms');
    const el = leaves[n > cur ? cur : cur - 1]; cur += n > cur ? 1 : -1;
    const z = [...leaves].map((_, i) => i < cur ? i + 1 : N() - i);
    el.classList.toggle('on', n >= cur && leaves.indexOf(el) < cur);
    el.classList.remove('fl'); void el.offsetWidth; el.classList.add('fl'); el.style.zIndex = 60;
    book.classList.toggle('c0', cur === 0); book.classList.toggle('c1', cur === N());
    setTimeout(() => { el.classList.remove('fl'); el.style.zIndex = z[leaves.indexOf(el)]; if (!busy) place(); }, ms);
  };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // швидке прогортання: назад до обкладинки або поки готується PDF
  const riffle = async to => { busy = true; while (cur !== to) { go(cur < to ? cur + 1 : cur - 1, 520); await wait(130); } await wait(560); busy = false; place(); };
  const auto = () => { clearTimeout(timer); timer = setTimeout(async () => { if (seen && !hold && !busy && !document.hidden) { if (cur < N()) go(cur + 1); else await riffle(0); } auto(); }, cur === 0 ? 1500 : 3000); };

  box.innerHTML = '<div class="book c0"></div><div class="kat-nav"><button type="button" data-k="-1" aria-label="Попередня сторінка">←</button><button type="button" data-k="1" aria-label="Наступна сторінка">→</button></div>';
  const book = box.firstElementChild;
  const fill = () => {
    const s = JSON.stringify(NL.products.map(p => [p.brand, p.name, p.w, p.img])); if (s === sig) return; sig = s;
    const p = pages(); let h = '';
    for (let i = 0; i < p.length; i += 2) h += `<div class="lf"><div class="f">${p[i]}</div><div class="f k">${p[i + 1]}</div></div>`;
    book.innerHTML = h; leaves = [...book.children]; cur = Math.min(cur, N()); place();
  };
  // зменшених фото для нових товарів може не бути: тоді беремо звичайне
  book.addEventListener('error', e => { const i = e.target; if (i.dataset && i.dataset.full) { i.src = i.dataset.full; delete i.dataset.full; } }, true);

  const user = d => { if (busy) return; go(cur + d, 900); auto(); };
  box.addEventListener('click', e => {
    const k = e.target.closest('[data-k]'); if (k) return user(+k.dataset.k);
    if (e.target.closest('.book')) { const r = book.getBoundingClientRect(); user(cur === 0 ? 1 : cur === N() ? -1 : e.clientX > r.left + r.width / 2 ? 1 : -1); }
  });
  box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold = true; });
  box.addEventListener('pointerleave', () => { hold = false; });
  let x0 = null;
  box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', e => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 35) user(d < 0 ? 1 : -1); }, { passive: true });

  // картинки сторінок вантажимо, лише коли людина доходить до блока
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); fill(); document.addEventListener('nl:data', e => { if (e.detail.products) fill(); }); } }, { rootMargin: '700px' }).observe(sec);
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; sec.classList.toggle('go', seen); if (seen) auto(); else clearTimeout(timer); }, { threshold: .35 }).observe(sec);
  document.addEventListener('nl:pdf', async e => { if (!N() || !seen) return; clearTimeout(timer); if (e.detail === 'start') riffle(N()); else { while (busy) await wait(80); await riffle(0); auto(); } });
})();
