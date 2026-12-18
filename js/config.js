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
// відповідь Apps Script
window.NLapi = res => {
  try {
    NL.useRows(res.rows || []);
    NL.client = res.client || null;
    if (Array.isArray(res.slides) && res.slides.length) NL.slides = res.slides.filter(s => s.show !== false);
    if (NL.auth && !NL.client) { localStorage.removeItem('nl-auth'); NL.auth = null; }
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
if (NL_CFG.api) document.write('<script src="' + NL_CFG.api + '?' + NL.q({ action: 'products', cb: 'NLapi', login: NL.auth && NL.auth.login, token: NL.auth && NL.auth.token }) + '"><\/script>');
else if (NL_CFG.sheet) document.write('<script src="https://docs.google.com/spreadsheets/d/' + NL_CFG.sheet + '/gviz/tq?tqx=out:json;responseHandler:NLsheet&headers=1&sheet=' + encodeURIComponent('Товари') + '"><\/script>');
// заявки й повідомлення → Apps Script (таблиця + Telegram)
window.NLsend = data => NL_CFG.api
  ? fetch(NL_CFG.api, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign(data, NL.auth ? { login: NL.auth.login, token: NL.auth.token } : {})) }).then(() => true, () => false)
  : Promise.resolve(null);
// вхід клієнта (JSONP)
NL.login = (login, password) => new Promise(ok => {
  if (!NL_CFG.api) return ok({ ok: false, off: true });
  const s = document.createElement('script'), t = setTimeout(() => ok({ ok: false, err: true }), 15000);
  window.NLauthCb = r => { clearTimeout(t); s.remove(); ok(r); };
  s.onerror = () => { clearTimeout(t); ok({ ok: false, err: true }); };
  s.src = NL_CFG.api + '?' + NL.q({ action: 'login', cb: 'NLauthCb', login, password });
  document.head.appendChild(s);
});
