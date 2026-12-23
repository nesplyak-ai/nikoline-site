// The Khrustunchyk boy cracks a seed: <div class="boy hb"><img><svg>…</svg></div>
// The seed sits on the raised thumb, gets flicked, flies into the open mouth; crack, two halves of the husk fly out,
// he chews, blinks and smiles. The eyes follow the seed. The mouth is redrawn from a few numbers on every frame.
// Runs only while the boy is on screen; with "reduce motion" the still smiling face stays.
(() => {
  const box = document.querySelector('.hb');
  if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const svg = box.querySelector('svg'), fx = svg.querySelector('.fx'), all = s => [...svg.querySelectorAll(s)], one = s => svg.querySelector(s);
  const mp = all('.mp'), ml = one('.ml'), mk = one('.mk'), ch = one('.ch'), th = one('.th'), tu = one('.tu'), tl = one('.tl'), iris = all('.ir'), lids = all('.ld');
  const make = html => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = html; g.style.display = 'none'; fx.append(g); return g; };
  const OUT = 'M0-14C5-8 7.500-2 7.500 4C7.500 10 4 14 0 14S-7.500 10-7.500 4C-7.500-2-5-8 0-14Z';
  const seed = make(`<path d="${OUT}" fill="#2B2B2B" stroke="#111" stroke-width="1"/><path d="M0-11C-2-3-2 6-.5 13M3-6C4.500 0 4.500 7 3 12M-3-6C-5 0-5 7-3.500 12" fill="none" stroke="#9a9a9a" stroke-width="1" stroke-linecap="round"/>`);
  // half of the husk: dark outside, pale inside
  const husk = [1, -1].map(s => make(`<g transform="scale(${s} 1)"><path d="M0-14C5-8 7.500-2 7.500 4C7.500 10 4 14 0 14C3 6 3-5 0-14Z" fill="#2B2B2B" stroke="#111" stroke-width=".9" stroke-linejoin="round"/><path d="M0-14C3-5 3 6 0 14C-2.500 7-2.500-6 0-14Z" fill="#E9DDBB" stroke="#111" stroke-width=".8"/></g>`));
  const put = (g, x, y, r = 0, s = 1, o = 1) => { g.style.display = o > 0 ? '' : 'none'; g.setAttribute('transform', `translate(${x} ${y}) rotate(${r}) scale(${s})`); g.setAttribute('opacity', o); };
  const mix = (a, b, k) => a + (b - a) * k, cl = v => Math.max(0, Math.min(1, v)), ease = v => (v = cl(v)) * v * (3 - 2 * v);

  // o: 0 closed, 1 the usual smile, 2 wide open; n: 0..1 lips drawn together; j: jaw shift while chewing
  const mouth = (o, n, j) => {
    const wide = cl(o - 1), l = mix(51.5, 57, wide) + n * 5, r = mix(95.5, 90, wide) - n * 5, up = -2.2 * wide, x = 72 + j;
    const yl = 60.3 + n * .6, yr = 57.8 + n * 1.6, top = 61.8 + up * 2, low = mix(62.2, 76.5, cl(o)) + wide * 7;
    const d = `M${l} ${yl}Q${x} ${top + 1.7} ${r} ${yr}Q${r - 9.5 + wide * 6 + j} ${low} ${x - 1} ${low}Q${l + 6.5 - wide * 5 + j} ${low - .5} ${l} ${yl}Z`;
    mp.forEach(p => { p.setAttribute('d', d); p.style.display = o < .06 ? 'none' : ''; });
    const cx = 37.5 + n * 6, rx = 109 - n * 6, cy = 53.5 + n * 2, ry = 49 + n * 3;
    ml.setAttribute('d', o < .06 ? `M${cx} ${cy}Q${46 + n * 4} ${60} ${60 + j} ${61.6 + n * .4}Q${84 + j} ${63} ${98 - n * 3} ${57 + n}Q${105 - n * 5} ${53.5 + n * 2} ${rx} ${ry}`
      : `M${cx} ${cy}Q${(cx + l) / 2 - 1.5} ${yl - 1} ${l} ${yl}M${r} ${yr}Q${(r + rx) / 2 + 1.5} ${yr - 2.8} ${rx} ${ry}`);
    mk.setAttribute('transform', `translate(0 ${n * 2})`); mk.setAttribute('d', `M${cx + 4.3} ${cy - 2.1}Q${cx - .5} ${cy - 1} ${cx - 1.5} ${cy + 4.7}M${rx - 3.2} ${ry - 2.2}Q${rx + 1.8} ${ry - 1.8} ${rx + 1.8} ${ry + 5}`);
    tu.setAttribute('transform', `translate(0 ${up * 1.4 - (1 - cl(o)) * 3})`);
    tl.setAttribute('transform', `translate(${j} ${(low - 76.5) * 1 + wide * 1.5})`);
    th.setAttribute('cy', low - 9); th.setAttribute('rx', 13 * wide); th.setAttribute('ry', 6.5 * wide);
    ch.setAttribute('transform', `translate(${j} ${(low > 76.5 ? (low - 76.5) * .55 : (low - 76.5) * .12)})`); ch.style.display = wide > .3 ? 'none' : '';
  };
  const look = (x, y) => iris.forEach(g => g.setAttribute('transform', `translate(${x} ${y})`));
  const blink = k => lids.forEach(r => r.setAttribute('transform', `translate(0 ${k * 24})`));

  // everything below is a function of the time since the start of the round, in seconds
  const HAND = [33, 214], LIPS = [253, 171], FLY = .85, T0 = .9, T1 = T0 + FLY, CRACK = T1 + .22, SPIT = CRACK + .3, CHEW = SPIT + .25, DONE = CHEW + 1.5, ROUND = 7.4;
  const pop = [{ vx: 125, vy: -95, va: 420 }, { vx: 92, vy: -60, va: -330 }];
  const frame = t => {
    // seed
    const k = (t - T0) / FLY;
    if (t < .15 || k >= 1) seed.style.display = 'none';
    else if (k < 0) { const s = ease((t - .15) / .25), dip = t > T0 - .22 ? Math.sin(cl((t - T0 + .22) / .22) * Math.PI) * 4 : 0; put(seed, HAND[0], HAND[1] + dip, 8, s * .92, s); }
    else put(seed, mix(HAND[0], LIPS[0], k), mix(HAND[1], LIPS[1], k) - 4 * 72 * k * (1 - k), 8 + 700 * k, k > .93 ? mix(.92, .5, (k - .93) / .07) : .92);
    // eyes: to the hand, along the flight, to the husk, back
    let ex = 0, ey = 0;
    if (t < T0) { const s = ease((t - .25) / .3); ex = -4.6 * s; ey = 2.4 * s; }
    else if (k < 1) { ex = mix(-4.6, -.5, k); ey = 2.4 * (1 - k) * (1 - k) - 4 * k * (1 - k) + 3 * k * k; }
    else if (t < SPIT) { ex = -.5; ey = 3 * (1 - ease((t - T1) / .25)); }
    else if (t < SPIT + 1) { const s = Math.sin(cl((t - SPIT) / 1) * Math.PI); ex = 3.4 * s; ey = 2.2 * s; }
    look(ex, ey);
    const b = [CRACK, DONE + .5, ROUND - .9].reduce((m, x) => Math.max(m, 1 - Math.abs(t - x - .09) / .09), 0);
    blink(cl(b * 1.4));
    // mouth
    let o = 1, n = 0, j = 0;
    if (t < T1) o = 1 + ease((t - T0 - .28) / .35);
    else if (t < CRACK) o = 2 - 2 * ease((t - T1) / .1);
    else if (t < SPIT) { o = 0; n = .35 * ease((t - CRACK) / .12); }
    else if (t < CHEW) { const s = Math.sin((t - SPIT) / (CHEW - SPIT) * Math.PI); o = .5 * s; n = .35 + .65 * s; }
    else if (t < DONE) { const c = (t - CHEW) * 13; o = 0; n = .35 + .16 * Math.sin(c); j = Math.sin(c / 2) * 1.7; }
    else { const s = ease((t - DONE) / .35); o = s; n = .35 * (1 - s); }
    mouth(o, n, j);
    // husk
    pop.forEach((p, i) => {
      const s = t - SPIT - .08 - i * .05;
      if (s < 0 || s > 1.5) { husk[i].style.display = 'none'; return; }
      put(husk[i], LIPS[0] + 6 + p.vx * s * (1 - s * .12), LIPS[1] - 5 + p.vy * s + 235 * s * s, 60 + p.va * s, Math.min(.85, .45 + s * 3), cl((1.5 - s) * 3));
    });
    // a small nod of the whole figure on the catch
    const h = t > T1 && t < T1 + .45 ? Math.sin((t - T1) / .45 * Math.PI) : 0;
    box.style.transform = h ? `scale(${1 + h * .006},${1 - h * .012})` : '';
  };
  box.style.transformOrigin = '50% 100%';
  let time = 0, last = 0, raf = 0, vis = false;
  const loop = now => { time = (time + Math.min(.05, (now - last) / 1000)) % ROUND; last = now; frame(time); raf = vis && !document.hidden ? requestAnimationFrame(loop) : 0; };
  const run = () => { if (vis && !document.hidden && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  new IntersectionObserver(e => { vis = e[e.length - 1].isIntersecting; run(); }, { threshold: .6 }).observe(box);
  document.addEventListener('visibilitychange', run);
})();
