// page built (all inline renderers ran): reveal the blocks hidden while loading (see «page load» in site.css)
document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(() => document.body.classList.add('rdy')));
{
const K = 'nl-cart-v2';
let cart = {};
try { cart = JSON.parse(localStorage.getItem(K) || '{}'); } catch (e) {}
const save = () => { try { localStorage.setItem(K, JSON.stringify(cart)); } catch (e) {} };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
const badge = () => document.querySelectorAll('[data-count]').forEach(e => { const n = count(); e.textContent = n; e.hidden = !n; });
const draw = () => {
  const ids = Object.keys(cart), box = document.getElementById('cartItems');
  box.innerHTML = ids.length ? ids.map(id => {
    const p = NL.products.find(x => x.id === id); if (!p) return '';
    return `<div class="ci"><img src="${esc(p.img)}" alt=""><div><b>${esc(NL.brand(p.brand).name)}</b> · ${esc(p.name)}${p.w ? ', ' + esc(p.w) : ''}<br><span class="note">${p.block ? 'у блоці ' + p.block + ' шт.' : ''}${p.price ? (p.block ? ' · ' : '') + esc(p.price) + ' грн / бл.' : ''}</span><div class="cq"><button type="button" data-cq="-1" data-id="${id}" aria-label="Менше">−</button><input value="${cart[id]}" inputmode="numeric" data-cn="${id}" aria-label="Кількість блоків"><button type="button" data-cq="1" data-id="${id}" aria-label="Більше">+</button><span>бл.</span></div></div><button class="rm" data-rm="${id}">Прибрати</button></div>`;
  }).join('') : '<p class="empty">Поки порожньо. Додайте продукцію з каталогу.</p>';
  const num = v => parseFloat(String(v || '').replace(/\s/g, '').replace(',', '.')) || 0;
  const list = ids.map(id => [NL.products.find(x => x.id === id), cart[id]]).filter(x => x[0]), sum = list.reduce((a, [p, n]) => a + num(p.price) * n, 0);
  if (list.length) box.insertAdjacentHTML('beforeend', `<p class="csum">Разом: <b>${list.reduce((a, x) => a + x[1], 0)} бл.</b>${sum ? ` на суму <b>${sum.toLocaleString('uk-UA', { maximumFractionDigits: 2 })} грн</b>` : ''}</p>`);
  document.getElementById('orderForm').hidden = !list.length;
  badge();
};
// перевірка форм: порожніми можуть бути лише поля без required; помилка показується під полем
const fieldError = el => {
  const v = el.value.trim();
  if (!v) return el.required ? 'Заповніть це поле' : '';
  if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v)) return 'Вкажіть правильний email, наприклад name@gmail.com';
  if (el.type === 'tel' && (!/^[\d\s()+.-]+$/.test(v) || v.replace(/\D/g, '').length < 10)) return 'Вкажіть повний номер, наприклад 096 123 45 67';
  return '';
};
const showFieldError = el => {
  const box = el.closest('.rq'), msg = fieldError(el);
  let m = box.querySelector('small');
  if (msg && !m) { m = document.createElement('small'); m.setAttribute('role', 'alert'); box.append(m); }
  if (m) { if (msg) m.textContent = msg; else m.remove(); }
  el.setAttribute('aria-invalid', String(!!msg));
  return !msg;
};
window.NLvalid = form => {
  const bad = [...form.querySelectorAll('.rq input,.rq textarea')].filter(el => !showFieldError(el));
  if (bad.length) { bad[0].focus(); return false; }
  return !form.nlCap || form.nlCap();
};
document.addEventListener('input', e => { if (e.target.matches('.rq [aria-invalid="true"]')) showFieldError(e.target); });
window.NLcart = {
  add(id, n) { cart[id] = (cart[id] || 0) + Math.max(1, n | 0); save(); draw(); },
  open() { document.body.classList.add('open'); draw(); },
  close() { document.body.classList.remove('open'); }
};
document.body.insertAdjacentHTML('beforeend', `<div class="ov" data-close></div><aside class="dr" aria-label="Замовлення">
<header><h3>Ваше замовлення</h3><button class="x" data-close aria-label="Закрити">×</button></header>
<div class="body"><div id="cartItems"></div>
<form id="orderForm" class="of" novalidate><p class="note">Ціни та наявність менеджер підтвердить у відповідь на заявку.</p>
<label class="rq"><input id="oName" autocomplete="name" placeholder=" " required><span>Ім'я <i>*</i></span></label><label class="rq"><input id="oCompany" autocomplete="organization" placeholder=" "><span>Компанія</span></label><label class="rq"><input id="oPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder=" " required><span>Телефон <i>*</i></span></label><label class="rq"><input id="oEmail" type="email" inputmode="email" autocomplete="email" placeholder=" "><span>Email</span></label><label class="rq"><input id="oCity" autocomplete="address-level2" placeholder=" " required><span>Місто <i>*</i></span></label><label class="rq"><textarea id="oNote" rows="3" placeholder=" "></textarea><span>Коментар</span></label><p class="note rq-n"><i>*</i> Обов'язкові поля</p>
<button class="btn" type="submit">Надіслати заявку</button></form><div id="orderOk"></div></div></aside>`);
document.addEventListener('click', e => {
  const t = e.target.closest('[data-close],[data-rm],[data-cart],[data-cq]');
  if (!t) return;
  if (t.dataset.cq) { const id = t.dataset.id, d = t.dataset.cq; cart[id] = Math.max(1, (cart[id] || 1) + +d); save(); draw(); const b = document.querySelector(`[data-cq="${d}"][data-id="${id}"]`); if (b) b.focus(); }
  else if (t.dataset.rm) { delete cart[t.dataset.rm]; save(); draw(); }
  else if ('cart' in t.dataset) NLcart.open();
  else NLcart.close();
});
document.addEventListener('change', e => { const id = e.target.dataset && e.target.dataset.cn; if (id) { cart[id] = Math.max(1, parseInt(e.target.value) || 1); save(); draw(); } });
document.addEventListener('nl:data', () => draw());
document.addEventListener('keydown', e => { if (e.key === 'Escape') NLcart.close(); });
// номер спроби: якщо відповідь загубилася і заявку надіслали ще раз, сервер не створить дубль
const newRid = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
let rid = newRid(), sentItems = '';
document.getElementById('orderForm').addEventListener('submit', e => {
  e.preventDefault();
  if (!NLvalid(e.target)) return;
  const g = id => document.getElementById(id).value.trim();
  const items = Object.keys(cart).map(id => { const p = NL.products.find(x => x.id === id); return p ? { brand: NL.brand(p.brand).name, name: p.name, w: p.w, blocks: cart[id], block: p.block, price: p.price } : null; }).filter(Boolean);
  const n = items.reduce((a, i) => a + i.blocks, 0);
  const btn = e.target.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Надсилаю…'; document.getElementById('orderOk').innerHTML = '';
  const now = JSON.stringify(items); if (now !== sentItems) { rid = newRid(); sentItems = now; }
  NLsend({ type: 'order', rid, name: g('oName'), company: g('oCompany'), phone: g('oPhone'), city: g('oCity'), note: [g('oEmail') && 'Email: ' + g('oEmail'), g('oNote')].filter(Boolean).join('\n'), items, page: location.href }).then(ok => {
    btn.disabled = false; btn.textContent = 'Надіслати заявку';
    if (ok === false) { document.getElementById('orderOk').innerHTML = '<div class="ok"><b>Немає підтвердження від сервера.</b><br>Ваше замовлення збережено в кошику. Спробуйте ще раз або зателефонуйте: ' + (NL.phone ? esc(NL.phone.text) : '+38 (096) 945 79 55') + '.</div>'; return; }
    sentItems = ''; cart = {}; save(); e.target.reset(); draw();
    document.getElementById('orderOk').innerHTML = ok ? `<div class="ok"><b>Заявку надіслано: ${n} бл.</b><br>Менеджер зв'яжеться з вами найближчим часом.</div>` : `<div class="ok"><b>Заявку сформовано: ${n} бл.</b><br>Надсилання ще не підключене, це демонстрація.</div>`;
  });
});
badge();
// ---- капча «кораблик»: гість проводить кораблик NikoLine до берега ----
// Відсіює простих ботів у браузері; прямий запит до сервера вона не зупиняє.
document.querySelectorAll('#fbForm,#orderForm').forEach(form => {
  form.querySelector('button[type=submit]').insertAdjacentHTML('beforebegin', `<div class="cap"><span class="cap-t" aria-live="polite">Проведіть кораблик до берега</span><div class="cap-s"><i class="cap-w" aria-hidden="true"></i><i class="cap-w b" aria-hidden="true"></i><svg class="cap-i" viewBox="0 0 120 64" aria-hidden="true"><path d="M46 40C62 24 78 27 88 22c12-6 22-8 32-7v49H46z" fill="#8DBB5A"/><path d="M64 42c14-12 30-9 56-15v37H64z" fill="#5E9A45"/><path d="M95 6h10l2 24H93z" fill="#fff"/><path d="M94.300 14h11.400l.7 7H93.700z" fill="#D3122A"/><path d="M94 6h12l-6-5z" fill="#D3122A"/><path d="M70 21h13v12H70z" fill="#FFF3DC"/><path d="M67 22l9.500-8 9.500 8z" fill="#B4532A"/><path d="M75 26h4v7h-4z" fill="#7A4A1E"/><path d="M22 64c12-3 18-13 34-21 18-9 40-9 64-10v31z" fill="#F3D58A"/><path d="M36 64c12-4 20-9 34-13 16-4 32-5 50-5v18z" fill="#E8C06A"/><path d="M18 42h36v4H18z" fill="#8A5A2B"/><path d="M22 42h3v22h-3zM34 42h3v20h-3zM46 42h3v12h-3z" fill="#6B4420"/></svg><img class="cap-b" src="img/l/nikoline-ship.svg" alt=""><input type="range" min="0" max="100" value="0" step="1" aria-label="Перевірка, що ви людина: проведіть кораблик до берега, стрілка вправо на клавіатурі"></div><input class="cap-h" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"></div>`);
  form.querySelector('.cap').append(form.querySelector('button[type=submit]'));
  const box = form.querySelector('.cap'), r = box.querySelector('[type=range]'), txt = box.querySelector('.cap-t');
  let ok = false, moves = 0;
  const set = v => { r.value = v; box.style.setProperty('--v', v / 100); };
  const reset = () => { ok = false; moves = 0; r.disabled = false; box.classList.remove('sailed', 'bad'); txt.textContent = 'Проведіть кораблик до берега'; set(0); };
  r.addEventListener('input', () => {
    moves++; box.classList.add('mv'); box.classList.remove('bad'); set(+r.value);
    // один стрибок у кінець не рахується: кораблик треба саме провести
    if (+r.value >= 96 && moves > 3) { ok = true; set(100); r.disabled = true; box.classList.remove('mv'); box.classList.add('sailed'); txt.textContent = 'Причалили! Можна надсилати'; }
  });
  const back = () => { box.classList.remove('mv'); if (!ok) { set(0); moves = 0; } };
  r.addEventListener('pointerup', back); r.addEventListener('pointercancel', back); r.addEventListener('blur', back);
  form.addEventListener('reset', reset);
  form.nlCap = () => { if (ok && !box.querySelector('.cap-h').value) return true; box.classList.add('bad'); txt.textContent = 'Спершу проведіть кораблик до берега'; r.focus(); return false; };
});
// ---- вхід клієнта ----
{
  const ic = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>';
  // on pages with the site header the button is already in the HTML (so the menu does not jump); elsewhere add it
  let ov;
  const user = () => {
  document.querySelectorAll('[data-cart]').forEach(cb => { if (cb.closest('aside')) return; let b = cb.parentElement.querySelector('[data-user]'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'cartbtn userbtn'; b.dataset.user = ''; b.innerHTML = ic; cb.before(b); } b.classList.toggle('in', !!(NL.client || NL.auth)); b.title = NL.client ? (NL.client.name || NL.client.login) : 'Вхід для клієнтів'; b.setAttribute('aria-label', b.title); });
  if (ov) ov.remove();
  document.body.insertAdjacentHTML('beforeend', `<div class="lgn-ov" id="lgOv" hidden><div class="lgn" role="dialog" aria-modal="true" aria-labelledby="lgH"><button class="x" type="button" data-lgx aria-label="Закрити">×</button>${NL.client
    ? `<h3 id="lgH">Ви увійшли</h3><p class="lgn-who"><b>${esc(NL.client.name || NL.client.login)}</b><br><span class="note">Категорія цін: ${esc(NL.client.cat)}</span></p><button class="btn" type="button" id="lgOut">Вийти</button>`
    : NL.auth ? `<h3 id="lgH">Вхід виконано</h3><p class="note">Завантажую ваші ціни…</p><button class="btn" type="button" id="lgOut">Вийти</button>`
    : `<h3 id="lgH">Вхід для клієнтів</h3><p class="note">Увійдіть, щоб бачити ваші ціни. Логін і пароль видає менеджер.</p><form id="lgF"><input name="l" placeholder="Логін" autocomplete="username" required><input name="p" type="password" placeholder="Пароль" autocomplete="current-password" required><button class="btn" type="submit">Увійти</button><p class="lgn-err" id="lgErr"></p></form>`}</div></div>`);
  ov = document.getElementById('lgOv');
  const out = document.getElementById('lgOut');
  if (out) out.onclick = () => { localStorage.removeItem('nl-auth'); location.reload(); };
  const f = document.getElementById('lgF');
  if (f) f.onsubmit = e => {
    e.preventDefault(); const err = document.getElementById('lgErr'), btn = f.querySelector('button'); err.textContent = ''; btn.disabled = true; btn.textContent = 'Перевіряю…';
    NL.login(f.l.value.trim(), f.p.value).then(r => {
      btn.disabled = false; btn.textContent = 'Увійти';
      if (r.ok) { localStorage.setItem('nl-auth', JSON.stringify({ login: r.login, token: r.token })); location.reload(); }
      else err.textContent = r.off ? 'Вхід ще не підключено (демо-версія).' : r.locked ? 'Забагато спроб. Спробуйте за 10 хвилин.' : r.err ? 'Немає зв’язку із сервером. Спробуйте ще раз.' : 'Невірний логін або пароль.';
    });
  };
  };
  user();
  // ціни клієнта приходять після показу сторінки
  document.addEventListener('nl:data', e => { if (e.detail.client) { const was = !ov.hidden; user(); ov.hidden = !was; } });
  const open = () => { ov.hidden = false; const i = ov.querySelector('input'); i && i.focus(); }, close = () => { ov.hidden = true; };
  document.addEventListener('click', e => { if (e.target.closest('[data-user]')) open(); else if (e.target.closest('[data-lgx]') || e.target === ov) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}
// header shrink on scroll
const hd = document.querySelector('.hd');
// sea waves in the header (thin overlapping lines, slow drift, kept clear of the logo)
if (hd) {
  // filled waves: no outline, a soft tonal band that fades downwards from the crest (shadow or light)
  const wave = (P, A, y, col, op, fade) => { let d = ''; for (let i = -2; i <= 242; i++) { const x = P * i / 240; d += (i > -2 ? 'L' : 'M') + x.toFixed(2) + ' ' + (y + A * Math.sin(2 * Math.PI * x / P)).toFixed(2); } d += `L${(P * 242 / 240).toFixed(2)} 121L${(-P * 2 / 240).toFixed(2)} 121Z`; return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${P}' height='120' viewBox='0 0 ${P} 120' preserveAspectRatio='none'><defs><linearGradient id='g' gradientUnits='userSpaceOnUse' x1='0' y1='${y - A}' x2='0' y2='${y + A + fade}'><stop offset='0' stop-color='${col}' stop-opacity='${op}'/><stop offset='1' stop-color='${col}' stop-opacity='0'/></linearGradient></defs><path d='${d}' fill='url(%23g)'/></svg>`).replace(/%2523/g, '%23')}")`; };
  const L = [[900, 30, 42, '#0B1530', .17, 40, 70, ''], [700, 26, 62, '#ffffff', .11, 34, 52, 'r'], [1200, 34, 86, '#0B1530', .13, 32, 95, '']];
  hd.insertAdjacentHTML('afterbegin', '<div class="hd-waves" aria-hidden="true">' + L.map(w => `<i class="${w[7]}" style="--p:${w[0]}px;--t:${(w[6] / 1.15).toFixed(1)}s"></i>`).join('') + '</div>');
  const wv = hd.firstElementChild;
  [...wv.children].forEach((el, i) => { el.style.backgroundImage = wave(...L[i].slice(0, 6)); });
  const place = () => { const l = [...hd.querySelectorAll('.logo')].find(e => e.offsetWidth); if (!l) return; const r = l.getBoundingClientRect(), h = hd.getBoundingClientRect(); wv.style.setProperty('--mx', (r.left - h.left + r.width / 2) + 'px'); wv.style.setProperty('--mw', (r.width * 0.85 + 60) + 'px'); };
  addEventListener('resize', place); addEventListener('load', place); place();
  // the same waves, very faint, on the white page background (behind all blocks; cards and tables keep their own white)
  // [period, amplitude, crest y (of 120), colour, opacity, fade, seconds, direction, band top, band height]
  const B = [[1100, 22, 40, '#4A6CB0', .13, 28, 80, '', '70px', '240px'], [820, 19, 44, '#4A6CB0', .10, 26, 64, 'r', '190px', '230px'], [1300, 26, 42, '#4A6CB0', .09, 28, 96, '', '330px', '260px'], [950, 20, 44, '#4A6CB0', .08, 26, 72, 'r', '480px', '240px'], [1200, 24, 42, '#4A6CB0', .08, 28, 88, '', '640px', '260px']];
  document.body.insertAdjacentHTML('afterbegin', '<div class="pg-waves" aria-hidden="true">' + B.map(w => `<i class="${w[7]}" style="--p:${w[0]}px;--t:${(w[6] / 1.15).toFixed(1)}s;top:${w[8]};height:${w[9]}"></i>`).join('') + '</div>');
  [...document.body.firstElementChild.children].forEach((el, i) => { el.style.backgroundImage = wave(...B[i].slice(0, 6)); });
}
const onS = () => { if (!hd) return; const y = scrollY, c = hd.classList.contains('compact'); if (!c && y > 70) hd.classList.add('compact'); else if (c && y <= 46) hd.classList.remove('compact'); }; // 46 = 96 − 50: no gap under the small header
addEventListener('scroll', onS, { passive: true }); onS();
// «Бренди» dropdown: markup is in each page's HTML, same order as the home slider (NL.brands); the button itself leads nowhere, only the brands do
document.querySelectorAll('.nav .dd').forEach(w => {
  const t = w.querySelector('.dd-t');
  const set = o => { w.classList.toggle('open', o); t.setAttribute('aria-expanded', o); };
  t.onclick = e => { e.stopPropagation(); set(!w.classList.contains('open')); };
  document.addEventListener('click', e => { if (!w.contains(e.target)) set(false); });
  w.addEventListener('keydown', e => { if (e.key === 'Escape') { set(false); t.focus(); } });
  w.addEventListener('mouseleave', () => set(false));
});
// mobile menu
document.querySelectorAll('[data-burg]').forEach(b => b.onclick = () => { const o = hd.classList.toggle('menu'); b.setAttribute('aria-expanded', o); });
document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => hd && hd.classList.remove('menu')));
// product card renderer, shared
window.NLcard = p => `<article class="card c-${p.cat}${p.cat === "pasta" ? " tall" : ""}"><div class="im"><img src="${esc(p.img)}" alt="${esc(p.name + ' ' + ((NL.brand(p.brand) || {}).name || '') + (p.w ? ', ' + p.w : ''))}" loading="lazy" decoding="async"></div><div class="tx"><span class="br">${esc(NL.brand(p.brand).name)}</span><span class="nm">${esc(p.name)}</span>
</div>
<div class="cf"><dl>${p.w ? `<dt>Вага</dt><dd>${esc(p.w)}</dd>` : ''}${p.block ? `<dt>У блоці</dt><dd>${p.block} шт.</dd>` : ''}${p.price ? `<dt>Ціна</dt><dd class="pr">${esc(p.price)} грн / бл.</dd>` : ''}</dl>
<div class="add"><div class="st"><button type="button" data-d="-1" aria-label="Менше">−</button><input aria-label="Кількість блоків" value="1" inputmode="numeric"><button type="button" data-d="1" aria-label="Більше">+</button></div><button class="plus" data-add="${p.id}" title="Додати в замовлення">Додати</button></div></div></article>`;
// fresh data redraws a list the visitor may be scrolling: unchanged cards keep their nodes, so pictures do not blink
window.NLfill = (el, html) => {
  const old = new Map([...el.querySelectorAll('.card')].map(c => [c.nlHtml, c]));
  el.innerHTML = html;
  el.querySelectorAll('.card').forEach(c => { const h = c.outerHTML, o = old.get(h); if (o) { old.delete(h); c.replaceWith(o); } else c.nlHtml = h; });
};
document.addEventListener('click', e => {
  const d = e.target.closest('[data-d]');
  if (d) { const i = d.closest('.add').querySelector('input'); i.value = Math.max(1, (parseInt(i.value) || 1) + +d.dataset.d); return; }
  const a = e.target.closest('[data-add]');
  if (a) { const i = a.closest('.add').querySelector('input'); NLcart.add(a.dataset.add, parseInt(i.value) || 1); a.classList.add('done'); setTimeout(() => a.classList.remove('done'), 900); }
});
}
// light parallax: .px > .px-i layer drifts slower than the page
(() => {
  const els = [...document.querySelectorAll('.px')];
  if (!els.length || CSS.supports('animation-timeline: view()')) return; // css/site.css moves the photo itself
  // works even with system animations off (owner's request: always on, very light)
  let tk = false;
  const run = () => {
    tk = false;
    const vh = innerHeight;
    els.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)));
      el.firstElementChild.style.transform = `translate3d(0,${(p * r.height * 0.14).toFixed(1)}px,0)`;
    });
  };
  const q = () => { if (!tk) { tk = true; requestAnimationFrame(run); } };
  addEventListener('scroll', q, { passive: true }); addEventListener('resize', q); run();
})();
