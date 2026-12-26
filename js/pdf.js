// PDF-каталог: збирається у браузері з тих самих товарів, що й сторінка каталогу (NL.products).
// Бібліотека jsPDF і шрифти завантажуються лише після натискання кнопки. Цін у файлі немає.
window.NLpdf = (() => {
  const W = 210, H = 297, M = 10, GW = W - 2 * M, FOOT = 12;
  const BLUE = '#4A6CB0', INK = '#0B1530', MUTE = '#5B6478', LINE = '#D9DDE6', SOFT = '#F4F5F8';
  const STRIP = { vip: ['#1C1C1E', '#E9C258'], hrustyk: ['#FFD500', '#1A1A18'], hrustunchyk: ['#0397DC', '#FFFFFF'], topchyk: ['#DADADB', '#2E2E2E'], mel: ['#E3000F', '#FFFFFF'], nikolini: ['#008D40', '#FFFFFF'], torhlib: ['#703B00', '#F3DDB0'] };
  const COVER = [['nasinnia', 'Насіння', 'seeds'], ['sukhari', 'Сухарики', 'snacks'], ['makarony', 'Макарони', 'pasta'], ['khlib', 'Хліб', 'bread']];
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
  const cover = (g, i, x, y, w, h, px = .5, py = .5) => {
    const s = Math.max(w / i.width, h / i.height), sw = w / s, sh = h / s;
    g.drawImage(i, (i.width - sw) * px, (i.height - sh) * py, sw, sh, x, y, w, h);
  };
  const contain = (g, i, x, y, w, h, py = .5) => {
    const s = Math.min(w / i.width, h / i.height), dw = i.width * s, dh = i.height * s;
    g.drawImage(i, x + (w - dw) / 2, y + (h - dh) * py, dw, dh);
  };
  const jpg = (c, q = .86) => { const d = c.toDataURL('image/jpeg', q); c.width = c.height = 0; return d; };
  // ті самі світлі хвилі, що й у шапці сайту
  const waves = (g, y, h) => [[0, .10], [2.1, .09], [4.2, .08]].forEach(([p, a], n) => {
    g.beginPath(); g.moveTo(0, y + h);
    for (let x = 0; x <= W; x += 2) g.lineTo(x, y + n * 9 + Math.sin(x / W * Math.PI * 2 * (1 + n * .25) + p) * 8);
    g.lineTo(W, y + h); g.closePath(); g.fillStyle = `rgba(255,255,255,${a})`; g.fill();
  });

  // сітка бренду: скільки колонок і рядів, щоб сторінки були заповнені, а фото великі
  const HEAD = 30, HEAD2 = 18, TXT = 22;
  const plan = list => {
    const n = list.length, tall = list.some(p => p.cat === 'pasta') ? 1.25 : list[0].cat === 'bread' ? .8 : 1.1;
    let best = null;
    for (let cols = 2; cols <= 5; cols++) for (let rf = 1; rf <= 4; rf++) for (let rn = 1; rn <= 5; rn++) {
      const ideal = GW / cols * tall + TXT, first = H - FOOT - HEAD, next = H - FOOT - HEAD2;
      const hf = Math.min(ideal * 1.12, (first - 60) / rf), ban = Math.min(90, first - hf * rf);
      const left = Math.max(0, n - cols * rf), pages = Math.ceil(left / (cols * rn));
      if (!left && rn > 1) continue;
      const hn = Math.min(ideal * 1.12, next / rn);
      if (hf < ideal * .74 || (left && hn < ideal * .74)) continue;
      const blankF = (first - ban - hf * Math.min(rf, Math.ceil(n / cols))) / H;
      const last = left - (pages - 1) * cols * rn, blankN = left ? (next - hn * Math.ceil(last / cols)) / H : 0;
      const hole = (cols - n % cols) % cols / cols;
      const cost = pages * 1.1 + blankF * 3 + blankN * 1.6 + hole * 1.6 + cols * .16 + (cols > 4 && rf > 2 ? 3 : 0) + Math.max(0, 1 - hf / ideal) * 4;
      if (!best || cost < best.cost) best = { cost, cols, rf, rn, hf, hn, ban };
    }
    return best;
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
    const site = location.hostname.endsWith('nikoline.com.ua') ? location.hostname : 'new.nikoline.com.ua', url = 'https://' + site + '/';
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
      const tw = W / brands.length, th = Math.min(tw, 42), cats = COVER.filter(c => products.some(p => p.cat === c[2]));
      const pw = cats.length ? W / cats.length : 0, ph = cats.length ? Math.min(pw, 62) : 0, foot = 30, top = H - foot - th - ph;
      const [c, g] = canvas(W, H, 190, BLUE);
      waves(g, top - 52, 52);
      const logo = await load('img/l/nikoline-slogan.svg'); if (logo) contain(g, logo, 40, 30, 130, 46);
      for (let i = 0; i < cats.length; i++) {
        const im = await load('img/ph/bg-' + cats[i][0] + '.webp'); if (im) cover(g, im, i * pw, top, pw + .2, ph);
        g.fillStyle = 'rgba(11,21,48,.38)'; g.fillRect(i * pw, top, pw + .2, ph);
      }
      for (let i = 0; i < brands.length; i++) {
        const id = brands[i].b.id, [bg] = STRIP[id] || [brands[i].b.bg];
        g.fillStyle = bg; g.fillRect(i * tw, top + ph, tw + .2, th);
        const im = await load('img/l/tab-' + id + '-c.webp?v=3'); if (im) cover(g, im, i * tw, top + ph, tw + .2, th);
      }
      put(c, 0, 0, W, H, .9);
      text('Каталог продукції', W / 2, 112, 'rk', 40, '#FFFFFF', { align: 'center' });
      text(MONTHS[day.getMonth()] + ' ' + day.getFullYear(), W / 2, 124, 'm5', 15, '#FFFFFF', { align: 'center' });
      cats.forEach((x, i) => text(x[1].toUpperCase(), i * pw + pw / 2, top + ph / 2 + 2, 'm8', 15, '#FFFFFF', { align: 'center' }));
      text(phone.text, M, H - foot / 2 + 2, 'm8', 15, '#FFFFFF');
      text(site, W - M, H - foot / 2 + 2, 'm8', 15, '#FFFFFF', { align: 'right' });
      doc.link(0, H - foot, W / 2, foot, { url: 'tel:+' + phone.tel }); doc.link(W / 2, H - foot, W / 2, foot, { url });
      brands.forEach((x, i) => { x.link = [i * tw, top + ph, tw, th]; });
    }

    products.forEach(p => { load(p.img); }); // усі фото вантажаться паралельно
    let done = 0;
    for (const { b, list, link } of brands) {
      const [bg, fg] = STRIP[b.id] || [b.bg, b.fg], pl = plan(list);
      const logo = await load('img/l/gh-' + b.id + '.webp'), hero = await load('img/ph/brand-' + b.id + '.webp');
      const head = (h, big) => {
        const [c, g] = canvas(W, h, 220, bg);
        if (b.id === 'topchyk') { const r = g.createRadialGradient(W / 2, h / 2, 0, W / 2, h / 2, W / 2); r.addColorStop(0, '#fff'); r.addColorStop(.45, '#E2E2E3'); r.addColorStop(1, '#C9C9CA'); g.fillStyle = r; g.fillRect(0, 0, W, h); }
        if (logo) { const lh = h - (big ? 9 : 6), lw = Math.min(62, lh * logo.width / logo.height); contain(g, logo, M, (h - lh) / 2, lw, lh); }
        put(c, 0, 0, W, h, .92);
        if (!logo) text(b.name, M, h / 2 + 3, 'rk', big ? 24 : 16, fg);
        if (big) {
          const l = wrap(b.tag, 105, 'm8', 13, 2); text(l, W - M, h / 2 + (l.length > 1 ? -1 : 1.8), 'm8', 13, fg, { align: 'right' });
        } else text(b.cat, W - M, h / 2 + 1.6, 'm8', 11, fg, { align: 'right' });
      };
      let i = 0, first = true;
      while (i < list.length) {
        doc.addPage(); let y;
        if (first) {
          head(HEAD, true); y = HEAD;
          if (hero) { const [c, g] = canvas(W, pl.ban, 170, bg); cover(g, hero, 0, 0, W, pl.ban);
            // на фоні цих брендів немає пачок, тож ставимо три з асортименту
            if (b.id === 'hrustyk' || b.id === 'topchyk') {
              const n = list.length, trio = await Promise.all([list[Math.floor(n / 3)], list[Math.floor(n * 2 / 3)], list[0]].map(p => load(p.img)));
              trio.forEach((im, j) => {
                if (!im) return;
                const h = pl.ban * (j === 2 ? .84 : .7), w = im.width * h / im.height, cx = [128, 184, 156][j];
                g.save(); g.translate(cx, pl.ban * .53); g.rotate([-.14, .14, 0][j]); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
              });
            }
            put(c, 0, y, W, pl.ban, .86); y += pl.ban; }
          const at = doc.getNumberOfPages(); doc.setPage(1); doc.link(link[0], link[1], link[2], link[3], { pageNumber: at }); doc.setPage(at);
        } else { head(HEAD2, false); y = HEAD2; }
        const rows = first ? pl.rf : pl.rn, ch = first ? pl.hf : pl.hn, cw = GW / pl.cols, size = pl.cols > 4 ? 8 : pl.cols > 3 ? 9 : pl.cols > 2 ? 10.5 : 12;
        for (let r = 0; r < rows && i < list.length; r++) for (let k = 0; k < pl.cols && i < list.length; k++, i++) {
          const p = list[i], x = M + k * cw, cy = y + r * ch, ih = ch - TXT, im = await load(p.img);
          const [c, g] = canvas(cw, ih, 220);
          if (im) {
            if (p.cat === 'bread') contain(g, im, -cw * .2, -ih * .2, cw * 1.4, ih * 1.4); // хліб сфотографовано з великими полями
            else if (p.cat === 'seeds' || p.cat === 'snacks') { const s = Math.min(cw * .74 / im.width, (ih - 6) / im.height); g.drawImage(im, (cw - im.width * s) / 2, ih - 1.5 - im.height * s, im.width * s, im.height * s); }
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
        text(site, M, H - 4.6, 'm5', 8.5, MUTE); text(phone.text, W / 2, H - 4.6, 'm5', 8.5, MUTE, { align: 'center' });
        text(String(doc.getNumberOfPages()), W - M, H - 4.6, 'm8', 9, BLUE, { align: 'right' });
        first = false;
      }
    }

    // остання сторінка: як замовити
    {
      doc.addPage();
      const [c, g] = canvas(W, H, 150, BLUE);
      waves(g, H - 90, 90);
      const logo = await load('img/l/nikoline-slogan.svg'); if (logo) contain(g, logo, 55, 48, 100, 36);
      put(c, 0, 0, W, H, .9);
      text('Щоб замовити', W / 2, 118, 'rk', 30, '#FFFFFF', { align: 'center' });
      text(['Зателефонуйте менеджеру або зберіть', 'замовлення в каталозі на сайті.'], W / 2, 130, 'm5', 14, '#FFFFFF', { align: 'center', lineHeightFactor: 1.35 });
      text(phone.text, W / 2, 160, 'm8', 24, '#FFFFFF', { align: 'center' }); doc.link(45, 149, 120, 15, { url: 'tel:+' + phone.tel });
      text(site + '/catalog.html', W / 2, 173, 'm8', 15, '#FFFFFF', { align: 'center' }); doc.link(45, 166, 120, 11, { url: url + 'catalog.html' });
      text('Асортимент станом на ' + day.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric' }), W / 2, H - 12, 'm5', 10, '#FFFFFF', { align: 'center' });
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
  b.disabled = true; t.textContent = 'Готуємо каталог…';
  try { await NLpdf.save(p => { t.textContent = `Готуємо каталог… ${Math.round(p * 100)}%`; }); t.textContent = was; }
  catch (err) { console.warn('NikoLine: PDF не створено', err); t.textContent = 'Не вдалося, спробуйте ще раз'; setTimeout(() => { t.textContent = was; }, 4000); }
  b.disabled = false;
});
