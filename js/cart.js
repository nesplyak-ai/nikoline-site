{
const K = 'nl-cart-v1';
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
    return `<div class="ci"><img src="${p.img}" alt=""><div><b>${esc(NL.brand(p.brand).name)}</b> · ${esc(p.name)}, ${esc(p.w)}<br><span class="note">${cart[id]} бл.${p.block ? ' × ' + p.block + ' шт.' : ''}</span></div><button class="rm" data-rm="${id}">Прибрати</button></div>`;
  }).join('') : '<p class="empty">Поки порожньо. Додайте продукцію з каталогу.</p>';
  document.getElementById('orderForm').hidden = !ids.length;
  badge();
};
window.NLcart = {
  add(id, n) { cart[id] = (cart[id] || 0) + Math.max(1, n | 0); save(); draw(); },
  open() { document.body.classList.add('open'); draw(); },
  close() { document.body.classList.remove('open'); }
};
document.body.insertAdjacentHTML('beforeend', `<div class="ov" data-close></div><aside class="dr" aria-label="Замовлення">
<header><h3>Ваше замовлення</h3><button class="x" data-close aria-label="Закрити">×</button></header>
<div class="body"><div id="cartItems"></div>
<form id="orderForm" class="of"><p class="note">Ціни та наявність менеджер підтвердить у відповідь на заявку.</p>
<input id="oName" placeholder="Ім'я" required><input id="oCompany" placeholder="Компанія"><input id="oPhone" type="tel" placeholder="Телефон" required><input id="oCity" placeholder="Місто"><textarea id="oNote" rows="3" placeholder="Коментар"></textarea>
<button class="btn" type="submit">Надіслати заявку</button></form><div id="orderOk"></div></div></aside>`);
document.addEventListener('click', e => {
  const t = e.target.closest('[data-close],[data-rm],[data-cart]');
  if (!t) return;
  if (t.dataset.rm) { delete cart[t.dataset.rm]; save(); draw(); }
  else if ('cart' in t.dataset) NLcart.open();
  else NLcart.close();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') NLcart.close(); });
document.getElementById('orderForm').addEventListener('submit', e => {
  e.preventDefault();
  const n = count();
  cart = {}; save(); e.target.reset(); draw();
  document.getElementById('orderOk').innerHTML = `<div class="ok"><b>Заявку сформовано: ${n} бл.</b><br>У робочому сайті вона піде менеджеру на пошту або в Telegram. Тут це лише демонстрація.</div>`;
});
badge();
// header shrink on scroll
const hd = document.querySelector('.hd');
const onS = () => hd && hd.classList.toggle('compact', scrollY > 40);
addEventListener('scroll', onS, { passive: true }); onS();
// mobile menu
document.querySelectorAll('[data-burg]').forEach(b => b.onclick = () => { const o = hd.classList.toggle('menu'); b.setAttribute('aria-expanded', o); });
document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => hd && hd.classList.remove('menu')));
// product card renderer, shared
window.NLcard = p => `<article class="card c-${p.cat}${/\/(dm|nikolini)-(?!makarony)/.test(p.img) ? " tall" : ""}"><div class="im"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy"></div><div class="tx"><span class="br">${esc(NL.brand(p.brand).name)}</span><span class="nm">${esc(p.name)}</span>
</div>
<div class="cf"><dl><dt>Вага</dt><dd>${esc(p.w)}</dd><dt>У блоці</dt><dd>${p.block ? p.block + ' шт.' : 'уточнюється'}</dd></dl>
<div class="add"><div class="st"><button type="button" data-d="-1" aria-label="Менше">−</button><input aria-label="Кількість блоків" value="1" inputmode="numeric"><button type="button" data-d="1" aria-label="Більше">+</button></div><button class="plus" data-add="${p.id}" title="Додати в замовлення">Додати</button></div></div></article>`;
document.addEventListener('click', e => {
  const d = e.target.closest('[data-d]');
  if (d) { const i = d.closest('.add').querySelector('input'); i.value = Math.max(1, (parseInt(i.value) || 1) + +d.dataset.d); return; }
  const a = e.target.closest('[data-add]');
  if (a) { const i = a.closest('.add').querySelector('input'); NLcart.add(a.dataset.add, parseInt(i.value) || 1); a.classList.add('done'); setTimeout(() => a.classList.remove('done'), 900); }
});
}
