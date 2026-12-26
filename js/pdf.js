// PDF-каталог: збирається у браузері з тих самих товарів, що й сторінка каталогу (NL.products).
// Бібліотека jsPDF і шрифти завантажуються лише після натискання кнопки. Цін у файлі немає.
window.NLpdf = (() => {
  // кольорові поля йдуть до краю аркуша, а логотипи, тексти й товари не ближче ніж 10 мм до нього (запас для друку)
  const W = 210, H = 297, M = 10, GW = W - 2 * M, FOOT = 18;
  const BLUE = '#4A6CB0', INK = '#0B1530', MUTE = '#5B6478', LINE = '#D9DDE6', SOFT = '#F4F5F8';
  const STRIP = { vip: ['#1C1C1E', '#E9C258'], hrustyk: ['#FFD500', '#1A1A18'], hrustunchyk: ['#0397DC', '#FFFFFF'], topchyk: ['#DADADB', '#2E2E2E'], mel: ['#E3000F', '#FFFFFF'], nikolini: ['#008D40', '#FFFFFF'], torhlib: ['#703B00', '#F3DDB0'] };
  const MONTHS = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'];

  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(src)); }; document.head.appendChild(s); });
  const b64 = async url => {
    const r = await fetch(url); if (!r.ok) throw new Error(url);
    const u = new Uint8Array(await r.arrayBuffer()); let s = '';
    for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
    return btoa(s);
  };
  // картинка, яку не вдалося завантажити, не зупиняє каталог
  const loaded = new Map();
  const load = src => { if (!loaded.has(src)) loaded.set(src, fetchImg(src)); return loaded.get(src); };
  const fetchImg = src => new Promise(ok => {
    const i = new Image(), t = setTimeout(() => ok(null), 20000);
    if (/^https?:/.test(src)) { i.crossOrigin = 'anonymous'; src += (src.includes('?') ? '&' : '?') + 'pdf=1'; }
    i.onload = () => { clearTimeout(t); ok(i); }; i.onerror = () => { clearTimeout(t); ok(null); }; i.src = src;
  });
  const canvas = (wmm, hmm, dpi, bg) => {
    const c = document.createElement('canvas'), k = dpi / 25.4;
    c.width = Math.round(wmm * k); c.height = Math.round(hmm * k);
    const g = c.getContext('2d'); g.fillStyle = bg || '#fff'; g.fillRect(0, 0, c.width, c.height); g.scale(k, k); g.imageSmoothingQuality = 'high';
    return [c, g];
  };
  const contain = (g, i, x, y, w, h, py = .5) => {
    const s = Math.min(w / i.width, h / i.height), dw = i.width * s, dh = i.height * s;
    g.drawImage(i, x + (w - dw) / 2, y + (h - dh) * py, dw, dh);
  };
  const jpg = (c, q = .86) => { const d = c.toDataURL('image/jpeg', q); c.width = c.height = 0; return d; };
  // синє поле обкладинки з хвилями як у шапці сайту (js/cart.js): темні й світлі смуги по черзі, кожна тане донизу.
  // Крок між хвилями не менший за суму їхніх висот, тож гребені не перетинаються
  const sea = (h, y0, n) => {
    const [c, g] = canvas(W, h, 220, BLUE);
    // [довжина хвилі, висота, рівень гребеня, зсув, колір, сила, згасання], мм
    [[210, 11, 0, .2, '16,34,96', .20, 26], [170, 9, 20, 2.3, '175,203,255', .24, 24], [240, 12, 41, 4.3, '16,34,96', .19, 30], [185, 9.5, 62.5, 1.1, '175,203,255', .20, 30], [230, 11, 83, 3.2, '16,34,96', .15, 40]].slice(0, n).forEach(([len, amp, dy, ph, rgb, a, fade]) => {
      const y = y0 + dy;
      g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= W; x += .5) g.lineTo(x, y + amp * Math.sin(x / len * Math.PI * 2 + ph)); g.lineTo(W, h); g.closePath();
      const l = g.createLinearGradient(0, y - amp, 0, y + amp + fade); l.addColorStop(0, `rgba(${rgb},${a})`); l.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = l; g.fill();
    });
    return [c, g];
  };

  // сітка бренду: по 4 в ряд (до 4 товарів: по 2), ряди діляться між сторінками порівну
  const HEAD = 34, GAP = 3, TXT = 22;
  const plan = list => {
    const n = list.length, cols = n <= 4 ? 2 : 4, bread = list[0].cat === 'bread', pasta = list.some(p => p.cat === 'pasta');
    const room = H - HEAD - GAP - FOOT, max = cols === 2 ? 2 : bread ? 5 : 3, all = Math.ceil(n / cols), pages = Math.ceil(all / max), rows = Math.ceil(all / pages);
    return { cols, rows, ch: Math.min(room / rows, cols === 2 ? 124 : bread ? 58 : pasta ? 104 : 88) };
  };

  const build = async step => {
    const products = NL.products.slice(), day = new Date();
    const brands = NL.brands.map(b => ({ b, list: products.filter(p => p.brand === b.id) })).filter(x => x.list.length);
    if (!brands.length) throw new Error('no products');
    if (!window.jspdf) await script('js/vendor/jspdf.umd.min.js?v=4.2.1');
    const fonts = await Promise.all(['manrope-500', 'manrope-800', 'rubik-700'].map(f => b64('css/f/' + f + '.ttf')));
    const doc = new jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
    ['m5', 'm8', 'rk'].forEach((f, i) => { doc.addFileToVFS(f + '.ttf', fonts[i]); doc.addFont(f + '.ttf', f, 'normal'); });
    const phone = NL.phone || { text: '+38 (096) 945 79 55', tel: '380969457955' };
    const site = 'nikoline.com.ua', url = (/^http/.test(location.protocol) && !/localhost/.test(location.hostname) ? location.href.replace(/[^/]*$/, '') : 'https://new.nikoline.com.ua/');
    doc.setProperties({ title: 'Каталог продукції NikoLine', author: 'NikoLine', subject: MONTHS[day.getMonth()] + ' ' + day.getFullYear() });
    doc.setLanguage('uk');
    // шрифт має не всі символи: незнайомі прибираємо, щоб не було порожніх квадратиків
    const clean = s => String(s).replace(/[\u00a0\u2009\u202f\t\n]/g, ' ').replace(/[^\u0020-\u007e\u00a0\u00ab\u00bb\u00b0\u00b7\u00d7\u00a9\u2010-\u2015\u2018-\u201e\u2022\u2026\u2116\u20b4\u2212\u0400-\u045f\u0490\u0491\u02bc]/g, '');
    const text = (s, x, y, font, size, color, opt) => { doc.setFont(font, 'normal'); doc.setFontSize(size); doc.setTextColor(color); doc.text(Array.isArray(s) ? s : clean(s), x, y, opt || {}); };
    const wrap = (s, w, font, size, max) => {
      doc.setFont(font, 'normal'); doc.setFontSize(size);
      const l = doc.splitTextToSize(clean(s), w); if (l.length <= max) return l;
      const r = l.slice(0, max); r[max - 1] = r[max - 1].replace(/.{0,2}$/, '…'); return r;
    };
    const put = (c, x, y, w, h, q) => doc.addImage(jpg(c, q), 'JPEG', x, y, w, h, undefined, 'FAST');

    // обкладинка
    {
      const [c, g] = sea(H, 125, 4), C = W / 2;
      const logo = await load('img/l/nikoline-slogan.svg'); if (logo) contain(g, logo, C - 36, 46, 72, 24);
      // білі логотипи брендів: рядами по 4
      const bw = 40, rows = Math.ceil(brands.length / 4), top = H - 45 - rows * 27;
      for (let i = 0; i < brands.length; i++) {
        const r = Math.floor(i / 4), inRow = Math.min(4, brands.length - r * 4), x = C - inRow * bw / 2 + (i % 4) * bw, y = top + r * 27, id = brands[i].b.id;
        const im = await load('img/l/w-' + id + '.webp'); if (im) { const [mw, mh] = { torhlib: [30, 18], topchyk: [30, 17], vip: [30, 15] }[id] || [30, 14]; contain(g, im, x + (bw - mw) / 2, y + (20 - mh) / 2, mw, mh); }
        brands[i].link = [x, y, bw, 20];
      }
      put(c, 0, 0, W, H, .92);
      text('Каталог продукції', W / 2, 98, 'rk', 28, '#FFFFFF', { align: 'center' });
      text(MONTHS[day.getMonth()] + ' ' + day.getFullYear(), W / 2, 107, 'm5', 12, '#FFFFFF', { align: 'center' });
      const y = H - M - 3;
      text(phone.text, M, y, 'm5', 11, '#FFFFFF'); text(site, W - M, y, 'm5', 11, '#FFFFFF', { align: 'right' });
      doc.link(M, y - 6, 50, 10, { url: 'tel:+' + phone.tel }); doc.link(W - M - 40, y - 6, 40, 10, { url });
    }

    products.forEach(p => { load(p.img); }); // усі фото вантажаться паралельно
    let done = 0;
    for (const { b, list, link } of brands) {
      const [bg, fg] = STRIP[b.id] || [b.bg, b.fg], pl = plan(list), logo = await load('img/l/gh-' + b.id + '.webp');
      let i = 0, first = true;
      while (i < list.length) {
        doc.addPage();
        const [c, g] = canvas(W, HEAD, 240, bg);
        if (b.id === 'topchyk') { const r = g.createRadialGradient(W / 2, HEAD / 2, 0, W / 2, HEAD / 2, W / 2); r.addColorStop(0, '#fff'); r.addColorStop(.45, '#E2E2E3'); r.addColorStop(1, '#C9C9CA'); g.fillStyle = r; g.fillRect(0, 0, W, HEAD); }
        if (logo) { const s = Math.min(46 / logo.width, 14 / logo.height); g.drawImage(logo, M, (HEAD - logo.height * s) / 2, logo.width * s, logo.height * s); }
        put(c, 0, 0, W, HEAD, .93);
        if (!logo) text(b.name, M, HEAD / 2 + 2.5, 'rk', 18, fg);
        text(b.cat, W - M, HEAD / 2 + 1.4, 'm5', 11, fg, { align: 'right' });
        if (first) { const at = doc.getNumberOfPages(); doc.setPage(1); doc.link(...link, { pageNumber: at }); doc.setPage(at); }
        const y = HEAD + GAP;
        const { rows, ch } = pl, cw = GW / pl.cols, size = pl.cols > 2 ? 9 : 11;
        for (let r = 0; r < rows && i < list.length; r++) for (let k = 0; k < pl.cols && i < list.length; k++, i++) {
          const p = list[i], x = M + k * cw, cy = y + r * ch, ih = ch - TXT, im = await load(p.img);
          const [c, g] = canvas(cw, ih, 220);
          if (im) {
            if (p.cat === 'bread') contain(g, im, -cw * .2, -ih * .2, cw * 1.4, ih * 1.4); // хліб сфотографовано з великими полями
            else if (p.cat === 'seeds' || p.cat === 'snacks') { const s = Math.min(cw * (pl.cols > 2 ? .82 : .7) / im.width, (ih - 6) / im.height); g.drawImage(im, (cw - im.width * s) / 2, ih - 1.5 - im.height * s, im.width * s, im.height * s); }
            else contain(g, im, 4, 4, cw - 8, ih - 5.5, 1);
          }
          put(c, x, cy, cw, ih, .88);
          text(wrap(p.name, cw - 7, 'm8', size, 2), x + 3.5, cy + ih + 5, 'm8', size, INK, { lineHeightFactor: 1.2 });
          doc.setFillColor(SOFT); doc.rect(x, cy + ch - 9, cw, 9, 'F');
          const by = cy + ch - 3.3, s2 = size - 1;
          text(p.w, x + 3.5, by, 'm8', s2 + 1, BLUE);
          if (p.block) text('У блоці ' + p.block + ' шт.', x + cw - 3.5, by, 'm5', s2, INK, { align: 'right' });
          doc.setDrawColor(LINE); doc.setLineWidth(.2); doc.line(x, cy + ch, x + cw, cy + ch);
          if (k) doc.line(x, cy, x, cy + ch);
          step(++done / products.length);
        }
        text(site, M, H - M - 1, 'm5', 8.5, MUTE); text(phone.text, W / 2, H - M - 1, 'm5', 8.5, MUTE, { align: 'center' });
        text(String(doc.getNumberOfPages()), W - M, H - M - 1, 'm8', 9, BLUE, { align: 'right' });
        first = false;
      }
    }

    // остання сторінка: як замовити
    {
      doc.addPage();
      const [c, g] = sea(H, 180, 5), C = W / 2;
      const logo = await load('img/l/nikoline-slogan.svg'); if (logo) contain(g, logo, C - 28, 48, 56, 19);
      put(c, 0, 0, W, H, .92);
      text('Тримаємо курс на ваш успіх', W / 2, 100, 'rk', 25, '#FFFFFF', { align: 'center' });
      const l1 = 'Для замовлення телефонуйте', l2 = 'або оформіть заявку на сайті';
      text(l1, W / 2, 128, 'm8', 13, '#FFFFFF', { align: 'center' }); let lw = doc.getTextWidth(l1);
      text(l2, W / 2, 134.5, 'm8', 13, '#FFFFFF', { align: 'center' }); lw = Math.max(lw, doc.getTextWidth(l2));
      doc.setDrawColor('#FFFFFF'); doc.setLineWidth(.25); doc.line(W / 2 - lw / 2, 140.5, W / 2 + lw / 2, 140.5); // риска на ширину напису
      text(phone.text, W / 2, 148.5, 'm5', 12, '#FFFFFF', { align: 'center' }); doc.link(70, 143.5, 70, 6.5, { url: 'tel:+' + phone.tel });
      text(site, W / 2, 154.8, 'm5', 12, '#FFFFFF', { align: 'center' }); doc.link(70, 150.2, 70, 6.5, { url });
      text('Асортимент станом на ' + day.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric' }), W / 2, H - M - 3, 'm5', 9, '#FFFFFF', { align: 'center' });
    }
    loaded.clear();
    return doc.output('blob');
  };

  // чекаємо свіжих товарів із таблиці; якщо Google мовчить, беремо останні відомі
  const fresh = () => NL.fresh ? Promise.resolve() : new Promise(ok => { const t = setTimeout(ok, 10000); document.addEventListener('nl:fresh', () => { clearTimeout(t); ok(); }, { once: true }); });
  let last = null;
  return {
    build,
    async save(step) {
      await fresh();
      const d = new Date(), key = d.toDateString() + JSON.stringify([NL.products, NL.phone]);
      if (!last || last.key !== key) { if (last) URL.revokeObjectURL(last.url); last = null; last = { key, url: URL.createObjectURL(await build(step)) }; }
      const a = document.createElement('a'); a.href = last.url; a.download = `NikoLine-katalog-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}.pdf`;
      document.body.appendChild(a); a.click(); a.remove();
    }
  };
})();
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-pdf]'); if (!b || b.disabled) return;
  const t = b.querySelector('span'), was = t.textContent;
  document.dispatchEvent(new CustomEvent('nl:pdf', { detail: 'start' })); // книжка на сторінці (js/book.js) гортається, поки готується файл
  b.disabled = true; t.textContent = 'Готуємо каталог…';
  try { await NLpdf.save(p => { t.textContent = `Готуємо каталог… ${Math.round(p * 100)}%`; }); t.textContent = was; }
  catch (err) { console.warn('NikoLine: PDF не створено', err); t.textContent = 'Не вдалося, спробуйте ще раз'; setTimeout(() => { t.textContent = was; }, 4000); }
  b.disabled = false;
  document.dispatchEvent(new CustomEvent('nl:pdf', { detail: 'end' }));
});
