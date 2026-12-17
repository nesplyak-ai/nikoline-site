// Налаштування сайту. sheet = ID Google Таблиці з товарами, orders = адреса веб-застосунку Apps Script для заявок.
window.NL_CFG = { sheet: '1hKTGSTOJPVKN9W2rrJuLQpeLgaE6LnRciZmlDJVWfO8', orders: '' };
// Товари з Google Таблиці (аркуш «Товари»). Якщо таблиця недоступна, лишається вбудований список із data.js.
window.NLsheet = res => {
  try {
    const t = res.table, bn = {}, cn = {};
    NL.brands.forEach(b => { bn[b.name.toLowerCase()] = b.id; bn[b.id] = b.id; });
    Object.entries(NL.cats).forEach(([k, v]) => { cn[v.toLowerCase()] = k; cn[k] = k; });
    const v = c => c ? (c.f != null && typeof c.v !== 'boolean' && typeof c.v !== 'number' ? c.f : c.v) : '';
    const rows = t.rows.map(r => r.c.map(v)).filter(r => r[2] && r[7] !== false)
      .map(r => [bn[String(r[0]).trim().toLowerCase()], cn[String(r[1]).trim().toLowerCase()] || 'seeds', String(r[2]).trim(), String(r[3]).trim(), Number(r[4]) || '', String(r[5] || '').trim(), r[6] === true])
      .filter(r => r[0]);
    if (rows.length) { NL.rows = rows; NL.build(); NL.fromSheet = true; }
  } catch (e) { console.warn('NikoLine: таблицю не прочитано', e); }
};
if (NL_CFG.sheet) document.write('<script src="https://docs.google.com/spreadsheets/d/' + NL_CFG.sheet + '/gviz/tq?tqx=out:json;responseHandler:NLsheet&headers=1&sheet=' + encodeURIComponent('Товари') + '"><\/script>');
// Надсилання заявки/повідомлення в Apps Script (далі в таблицю і Telegram)
window.NLsend = data => NL_CFG.orders
  ? fetch(NL_CFG.orders, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) }).then(() => true, () => false)
  : Promise.resolve(null);
