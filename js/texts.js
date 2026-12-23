// Editable texts: every visible phrase and number in the page's own HTML can be changed in admin.html → «Тексти».
// Edits live in the Google Sheet tab «Тексти» as { page: { key: new text } } and are laid over the HTML here.
// key = the original phrase (a bare number also carries the words next to it, so «7» of brands ≠ «7» of regions).
// NB: when an original phrase is changed in the HTML, its old edit stops matching (the panel lists such edits).
// Page «*» = shared parts: header, footer, advantage tiles, phone number.
// Include after data.js, config.js and why.js, before every other script. With data-lib (admin) it only offers the functions.
window.NLtext = (() => {
  const OFF = 'script,style,svg,noscript,iframe,textarea,select,#track,#tabs,#pop,#list,#fb,#cnt,#fbOk,[data-count],[data-nt-off]';
  const SHARED = 'header,footer,[data-why],a[href^="tel:"]';
  const EMPTY = '\u200B';
  const norm = s => String(s).replace(/\s+/g, ' ').trim();
  const real = s => /[\p{L}\p{N}]/u.test(s);
  const wordy = s => (s.match(/\p{L}/gu) || []).length > 2;
  const kids = el => [...el.childNodes].filter(n => n.nodeType === 3 && n.nodeValue.trim() !== '');

  // finds every phrase, marks its parent with data-nt="index,index…" (survives cloning by the carousel) and returns the list
  const scan = doc => {
    const list = [], seen = new Map(), marks = [];
    const all = [...doc.body.querySelectorAll('*')].filter(el => !el.closest(OFF) && kids(el).some(n => real(n.nodeValue)));
    all.forEach(el => {
      const shared = !!el.closest(SHARED);
      const ids = kids(el).map(n => {
        const o = norm(n.nodeValue);
        if (!real(o)) return '-';
        let k = o;
        const tel = !!el.closest('a[href^="tel:"]') && digits(o).length === 12;
        if (tel) k = 'tel ' + digits(o);
        else if (!wordy(o)) { let p = el; while (p.parentElement && p !== doc.body && !wordy(norm(p.textContent).replace(o, ''))) p = p.parentElement; k = o + ' | ' + norm(words(p)).slice(0, 90); }
        const s = shared ? '*' : '', id = s + '\n' + k;
        // the same phrase twice = one field, changed everywhere at once
        if (!seen.has(id)) { seen.set(id, list.length); list.push({ s, k, o, el, tel }); }
        return seen.get(id);
      });
      marks.push([el, ids.join(',')]);
    });
    marks.forEach(([el, v]) => { el.dataset.nt = v; });
    return list;
  };
  // text of a block with spaces between its parts
  const words = el => { const out = []; (function go(n) { n.childNodes.forEach(c => c.nodeType === 3 ? out.push(c.nodeValue) : c.nodeType === 1 && !c.matches(OFF) && go(c)); })(el); return out.join(' '); };

  const digits = s => { let d = String(s).replace(/\D/g, ''); if (d.length === 10 && d[0] === '0') d = '38' + d; return d; };

  const page = () => { const f = location.pathname.split('/').pop() || 'index'; return f.replace(/\.html$/, ''); };
  const val = (u, pg, map) => { const m = (map || {})[u.s || pg]; return m && Object.prototype.hasOwnProperty.call(m, u.k) ? String(m[u.k]) : u.o; };

  let units = [], map = {}, pg = '';
  const apply = m => {
    if (m) map = m;
    document.querySelectorAll('[data-nt]').forEach(el => {
      const ids = el.dataset.nt.split(','), nodes = kids(el);
      if (ids.length !== nodes.length) return;
      nodes.forEach((n, i) => {
        const u = units[ids[i]]; if (!u) return;
        const v = norm(val(u, pg, map)) || EMPTY;
        if (norm(n.nodeValue) !== v) n.nodeValue = n.nodeValue.match(/^\s*/)[0] + v + n.nodeValue.match(/\s*$/)[0];
      });
      // a phrase that was erased leaves no gap
      const gone = !el.children.length && nodes.every(n => n.nodeValue.trim() === EMPTY);
      if (gone !== el.hasAttribute('data-nt-gone')) { el.toggleAttribute('data-nt-gone', gone); el.style.display = gone ? 'none' : ''; }
    });
    // a new phone number also changes what the phone, Viber and other links dial
    const t = units.find(u => u.tel), a = t && digits(t.o), b = t && digits(val(t, pg, map));
    if (t) NL.phone = b.length === 12 ? { text: norm(val(t, pg, map)), tel: b } : { text: t.o, tel: a };
    if (t) document.querySelectorAll(`a[href*="${a}"],a[data-nt-href]`).forEach(x => {
      if (!x.dataset.ntHref) { if (NL.phone.tel === a) return; x.dataset.ntHref = x.getAttribute('href'); }
      x.setAttribute('href', x.dataset.ntHref.replace(a, NL.phone.tel));
      const l = x.getAttribute('aria-label') || ''; if (/\d{3}/.test(l)) x.setAttribute('aria-label', l.replace(/\+?\d[\d\s()-]{8,}/, NL.phone.text));
    });
  };

  const lib = document.currentScript && 'lib' in document.currentScript.dataset;
  let edit = false;
  try { edit = !lib && window.parent !== window && /[?&]nt-edit\b/.test(location.search) && parent.location.origin === location.origin; } catch (e) {}
  if (!lib) {
    pg = page();
    units = scan(document);
    apply(edit ? {} : NL.texts || {});
  }
  // preview inside the panel: a click on a phrase opens its field, links and buttons stay still
  if (edit) {
    const st = document.createElement('style');
    st.textContent = '.nt-h{outline:2px dashed #F5B800!important;outline-offset:3px;cursor:text!important}.nt-on{outline:3px solid #F5B800!important;outline-offset:3px}';
    document.head.append(st);
    const at = e => {
      for (const el of document.elementsFromPoint(e.clientX, e.clientY)) {
        const c = el.closest('[data-nt]') || el; if (!c.dataset.nt) continue;
        const ids = c.dataset.nt.split(','), nodes = kids(c);
        let hit = -1;
        nodes.forEach((n, i) => { if (ids[i] === '-') return; const r = document.createRange(); r.selectNodeContents(n); if ([...r.getClientRects()].some(b => e.clientX >= b.left - 4 && e.clientX <= b.right + 4 && e.clientY >= b.top - 4 && e.clientY <= b.bottom + 4)) hit = i; });
        if (hit >= 0) return [c, units[ids[hit]]];
      }
      return null;
    };
    let was = null;
    const hover = el => { if (was === el) return; if (was) was.classList.remove('nt-h'); was = el; if (el) el.classList.add('nt-h'); };
    addEventListener('mousemove', e => { const x = at(e); hover(x && x[0]); }, { passive: true });
    addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); const x = at(e); if (x && api.onpick) api.onpick(x[1]); }, true);
    addEventListener('submit', e => { e.preventDefault(); e.stopImmediatePropagation(); }, true);
  }
  const show = (s, k, scroll) => {
    document.querySelectorAll('.nt-on').forEach(x => x.classList.remove('nt-on'));
    const i = units.findIndex(u => u.s === s && u.k === k); if (i < 0) return;
    const els = [...document.querySelectorAll('[data-nt]')].filter(el => el.dataset.nt.split(',').includes(String(i)));
    els.forEach(el => el.classList.add('nt-on'));
    const seen = els.find(el => el.getClientRects().length && el.closest('main')) || els.find(el => el.getClientRects().length);
    if (seen && scroll) seen.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
  };
  const api = { scan, apply: m => { if (!edit || m) apply(m); }, live: () => { if (!edit) apply(NL.texts || {}); }, show, edit, norm, digits, onpick: null };
  return api;
})();
