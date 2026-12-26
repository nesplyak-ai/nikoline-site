// Налаштування сайту.
// api   = адреса вебзастосунку Apps Script (товари з цінами, вхід клієнтів, заявки).
// sheet = ID Google Таблиці: запасний спосіб читати товари без цін, поки api не підключено.
window.NL_CFG = { api: 'https://script.google.com/macros/s/AKfycbzNTqAfoLIBgHTyZffz05HWVMJ4pmIRn_om29t1cWlLNt1GdSOpqkGoXO39vNnQ7XO7LA/exec', sheet: '1hKTGSTOJPVKN9W2rrJuLQpeLgaE6LnRciZmlDJVWfO8' };
NL.auth = (() => { try { return JSON.parse(localStorage.getItem('nl-auth') || 'null'); } catch (e) { return null; } })();
NL.client = null;
NL.useRows = list => {
  const bn = {}, cn = {};
  NL.brands.forEach(b => { bn[b.name.toLowerCase()] = b.id; bn[b.id] = b.id; });
  Object.entries(NL.cats).forEach(([k, v]) => { cn[v.toLowerCase()] = k; cn[k] = k; });
  const rows = list.filter(r => r[2] && r[7] !== false)
    .map(r => [bn[String(r[0]).trim().toLowerCase()], cn[String(r[1]).trim().toLowerCase()] || 'seeds', String(r[2]).trim(), String(r[3]).trim(), Number(r[4]) || '', String(r[5] || '').trim(), r[6] === true, String(r[8] == null ? '' : r[8]).trim()])
    .filter(r => r[0]);
  if (rows.length) { NL.rows = rows; NL.build(); NL.fromSheet = true; }
};
// Гості бачать сторінку одразу: спершу збережена копія (з минулого візиту або вбудована: data.js + SLIDES),
// а свіжі дані з Google приходять у фоні. Якщо щось змінилося, подія nl:data просить сторінку перемалюватися.
const SLIDES = [
  {"brand":"VIP","st":{"m":{"lx":0,"ly":0,"ts":85,"bs":100,"ls":250},"lx":-1,"ly":3,"ts":115},"tag":"Преміум насіння","bg":"#111825","fg":"#fde998","img":"https://lh3.googleusercontent.com/d/15aqj4Bx2qtxN92Vqnp981mnnzmazGnp0","link":"vip.html","show":true,"logo":"","ls":220},
  {"brand":"Хрустик","st":{"m":{"lx":0,"ly":0,"ts":100,"bs":100,"ls":235}},"tag":"Веселе насіння","bg":"#FFD500","fg":"#2e2e2e","img":"https://lh3.googleusercontent.com/d/1MnqcgzpqP0Tp35rdBHL9dS0XecHur_qU","link":"khrustyk.html","show":true,"logo":"","ls":235},
  {"brand":"Хрустунчик","st":{"m":{"lx":0,"ly":0,"ts":100,"bs":100,"ls":155},"ly":5,"lx":1,"ts":125,"bbg":"#0397DC","bfg":"#FFFFFF"},"tag":"Улюблене насіння\nсоняшника","bg":"#0397DC","fg":"#bc2125","img":"https://lh3.googleusercontent.com/d/1snZZslbths1ymrGRNDFcmQQ6YqmqMB9P","link":"hrustunchyk.html","show":true,"logo":"","ls":125},
  {"brand":"Топчик","st":{"m":{"lx":0,"ly":0,"ts":100,"bs":100,"ls":235}},"tag":"Хрусткі \nсухарики \nз яскравими\nсмаками","bg":"#CBCBCB","fg":"#0B1530","img":"https://lh3.googleusercontent.com/d/1xAervafEu5iCoPpitiGsDAW4mZ6Rk6Ds","link":"topchyk.html","show":true,"logo":"","ls":235},
  {"brand":"Добрий Мельник","st":{"m":{"lx":0,"ly":0,"ts":100,"bs":100,"ls":165}},"tag":"Макарони й борошно \nвищого ґатунку","bg":"#E4000F","fg":"#ffffff","img":"https://lh3.googleusercontent.com/d/1vawpGZyDP4Jw987LqrGlDSkSyy6VsGxv","link":"dobryi-melnyk.html","show":true,"logo":"https://lh3.googleusercontent.com/d/1GVKO_FAhSnWBTrJBLsJWboa9-ydf_VMd","ls":165},
  {"brand":"Nikolini","st":{"m":{"lx":0,"ly":0,"ts":100,"bs":100,"ls":145}},"tag":"Європейська якість за українською ціною","bg":"#008D3F","fg":"#FFFFFF","img":"https://lh3.googleusercontent.com/d/1yd-M7VebBCk8NXdJtzhPZldBOhZVqcv3","link":"nikolini.html","show":true,"logo":"https://lh3.googleusercontent.com/d/1RvVP4DMleC3gJBaySzTNgjz8ENcHthZ5","ls":145},
  {"brand":"Торговицький хліб","st":{"m":{"lx":0,"ly":0,"ts":100,"bs":100,"ls":250}},"tag":"","bg":"#703C00","fg":"#FFF3DC","img":"https://lh3.googleusercontent.com/d/1MX88ruxzKP05WplWuB_NWz3Nn06bPOr-","link":"torhlib.html","show":true,"logo":"https://lh3.googleusercontent.com/d/1HeVHI9BJnRCt1uFbYUNNkCwtVQhzY0ul","ls":250}
];
const NL_CACHE = 'nl-data-v1';
NL.useSlides = list => { if (Array.isArray(list) && list.length) NL.slides = list.filter(s => s.show !== false); };
{
  NL.useSlides(SLIDES);
  try { const c = JSON.parse(localStorage.getItem(NL_CACHE) || 'null'); if (c) { NL.useRows(c.rows || []); NL.useSlides(c.slides); } } catch (e) {}
}
// правки текстів з панелі (js/texts.js): збережена копія з минулого візиту, свіжі приходять разом із товарами
const NL_TEXTS = 'nl-texts-v1';
try { NL.texts = JSON.parse(localStorage.getItem(NL_TEXTS) || 'null') || {}; } catch (e) { NL.texts = {}; }
NL.useTexts = t => {
  if (!t || typeof t !== 'object') return;
  NL.texts = t;
  try { localStorage.setItem(NL_TEXTS, JSON.stringify(t)); } catch (e) {}
  if (window.NLtext) NLtext.live();
};
// відповідь Apps Script
window.NLapi = res => {
  try {
    const was = [JSON.stringify(NL.products), JSON.stringify(NL.slides)], had = !!NL.auth;
    NL.useRows(res.rows || []);
    NL.client = res.client || null;
    NL.useSlides(res.slides);
    NL.useTexts(res.texts);
    // ціни клієнтів у копію не потрапляють: її пишемо лише для гостей
    if (!NL.auth) try { localStorage.setItem(NL_CACHE, JSON.stringify({ rows: res.rows, slides: res.slides })); } catch (e) {}
    NL.fresh = true; document.dispatchEvent(new CustomEvent('nl:fresh')); // PDF-каталог (js/pdf.js) чекає на свіжі товари
    const detail = { products: was[0] !== JSON.stringify(NL.products), slides: was[1] !== JSON.stringify(NL.slides), client: had };
    if (NL.auth && !NL.client) { localStorage.removeItem('nl-auth'); NL.auth = null; }
    if (detail.products || detail.slides || detail.client) document.dispatchEvent(new CustomEvent('nl:data', { detail }));
  } catch (e) { console.warn('NikoLine: товари не прочитано', e); }
};
// відповідь Google Таблиці (запасний варіант, без цін)
window.NLsheet = res => {
  try {
    const v = c => c ? (c.f != null && typeof c.v !== 'boolean' && typeof c.v !== 'number' ? c.f : c.v) : '';
    NL.useRows(res.table.rows.map(r => r.c.map(v).slice(0, 8)));
  } catch (e) { console.warn('NikoLine: таблицю не прочитано', e); }
};
NL.q = o => Object.entries(o).filter(([, v]) => v).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
if (NL_CFG.api && !(NL.auth && /admin/.test(location.pathname))) {
  const s = document.createElement('script'); s.async = true; s.src = NL_CFG.api + '?' + NL.q({ action: 'products', cb: 'NLapi', login: NL.auth && NL.auth.login, token: NL.auth && NL.auth.token }); document.head.appendChild(s);
}
// панель керування чекає на відповідь: їй треба знати, чи це адміністратор
else if (NL_CFG.api) document.write('<script src="' + NL_CFG.api + '?' + NL.q({ action: 'products', cb: 'NLapi', login: NL.auth && NL.auth.login, token: NL.auth && NL.auth.token }) + '"><\/script>');
else if (NL_CFG.sheet) document.write('<script src="https://docs.google.com/spreadsheets/d/' + NL_CFG.sheet + '/gviz/tq?tqx=out:json;responseHandler:NLsheet&headers=1&sheet=' + encodeURIComponent('Товари') + '"><\/script>');
// заявки й повідомлення → Apps Script (таблиця + Telegram)
// true = сервер підтвердив запис, false = підтвердження немає, null = сервер не підключено
window.NLsend = data => NL_CFG.api
  ? fetch(NL_CFG.api, { method: 'POST', signal: AbortSignal.timeout ? AbortSignal.timeout(30000) : undefined, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign(data, NL.auth ? { login: NL.auth.login, token: NL.auth.token } : {})) }).then(r => r.text()).then(t => t.trim() === 'ok').catch(() => false)
  : Promise.resolve(null);
// вхід клієнта: пароль іде в тілі запиту, а не в адресі
NL.login = (login, password) => !NL_CFG.api ? Promise.resolve({ ok: false, off: true })
  : fetch(NL_CFG.api, { method: 'POST', signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'login', login, password }) })
    .then(r => r.json()).catch(() => ({ ok: false, err: true }));
