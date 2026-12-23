// Salt shower for the Khrustyk seed: <div class="boy salt"><svg class="shk"><div class="bd"><img class="a"><img class="b"></div></div>
// A big shaker dips in from the top edge and pours white crystals. Most run down the sides of the seed, some slide over
// its front and stick for a while; all land on a flat bed of salt, like on the green pack. The seed sways, eyes closed.
// Starts once the whole block has been scrolled into view, runs while it is on screen and starts over on the next visit; with "reduce motion" only the still bed of salt is drawn.
document.querySelectorAll('.salt').forEach(box => {
  const seed = box.querySelector('.a'), body = box.querySelector('.bd'), shaker = box.querySelector('.shk');
  const layer = cls => { const cv = document.createElement('canvas'); cv.className = cls; cv.setAttribute('aria-hidden', 'true'); box.append(cv); return cv.getContext('2d'); };
  const back = layer('sb'), c = layer('sf'), bed = document.createElement('canvas').getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const GW = 72, CYCLE = 9, POUR = 6.4;
  let W, H, S, sx, sy, sw, sh, dpr, GH, solid, bedY, bedR, salt = [], ang = 0, time = 0, due = 0;

  // crystal: an uneven 5 or 6 sided chip
  const chip = r => {
    const n = Math.random() < .5 ? 5 : 6;
    return Array.from({ length: n }, (_, i) => { const a = (i + rnd(-.22, .22)) / n * 6.283, k = r * rnd(.74, 1.12); return [Math.cos(a) * k, Math.sin(a) * k * .86]; });
  };
  const draw = (x, p) => {
    x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, Math.min(1, p.life));
    const q = p.pts;
    x.beginPath(); q.forEach((v, i) => x[i ? 'lineTo' : 'moveTo'](v[0], v[1])); x.closePath(); x.fillStyle = '#fff'; x.fill();
    x.beginPath(); x.moveTo(0, 0); for (let i = 0; i < 3; i++) x.lineTo(q[i][0], q[i][1]); x.closePath(); x.fillStyle = 'rgba(105,135,60,.2)'; x.fill();
    x.restore();
  };
  // the flat bed: dense by the seed, loose at the edges; the far half lies behind the seed, the near half in front
  const makeBed = () => {
    bed.canvas.width = c.canvas.width; bed.canvas.height = c.canvas.height;
    const cx = sx + sw * .5;
    [back, bed].forEach(x => { x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); });
    back.save(); back.translate(cx, bedY); back.scale(1, bedR / (sw * .95));
    const g = back.createRadialGradient(0, 0, 0, 0, 0, sw * .95);
    g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.5, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    back.fillStyle = g; back.fillRect(-sw, -sw, sw * 2, sw * 2); back.restore();
    const chips = [];
    for (let i = 0; i < 230; i++) {
      const a = rnd(0, 6.283), d = Math.pow(Math.random(), .62) * 1.12, f = Math.sin(a) * d;
      chips.push({ x: cx + Math.cos(a) * d * sw, y: bedY + f * bedR, f, a: rnd(0, 6.28), life: 1, pts: chip(rnd(1.6, 6.6) * S * (1 + f * .22) * (d > .8 ? .8 : 1)) });
    }
    chips.sort((p, q) => p.y - q.y).forEach(p => draw(p.f < .42 ? back : bed, p));
  };
  const size = () => {
    const b = box.getBoundingClientRect(), over = b.width * .75;
    dpr = Math.min(2, devicePixelRatio || 1);
    W = b.width + over * 2; H = b.height + 30;
    for (const x of [back, c]) {
      x.canvas.width = W * dpr; x.canvas.height = H * dpr;
      x.canvas.style.left = -over + 'px'; x.canvas.style.width = W + 'px'; x.canvas.style.height = H + 'px';
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    sw = body.offsetWidth; sh = body.offsetHeight; sx = over + body.offsetLeft; sy = body.offsetTop; S = sw / 215;
    bedY = sy + sh * .955; bedR = sh * .115;
    makeBed();
  };
  const shape = () => {
    GH = Math.round(GW * seed.naturalHeight / seed.naturalWidth);
    const t = document.createElement('canvas'); t.width = GW; t.height = GH;
    const x = t.getContext('2d', { willReadFrequently: true });
    x.drawImage(seed, 0, 0, GW, GH);
    const d = x.getImageData(0, 0, GW, GH).data;
    solid = new Uint8Array(GW * GH);
    for (let i = 0; i < solid.length; i++) solid[i] = d[i * 4 + 3] > 128 ? 1 : 0;
  };
  const inside = (x, y) => { x |= 0; y |= 0; return x >= 0 && y >= 0 && x < GW && y < GH && solid[y * GW + x]; };
  // page point <-> point on the swaying seed (0..GW, 0..GH)
  const pivot = () => [sx + sw * .5, sy + sh * .95];
  const toSeed = (x, y) => { const [ox, oy] = pivot(), s = Math.sin(-ang), k = Math.cos(-ang), dx = x - ox, dy = y - oy; return [(dx * k - dy * s + ox - sx) / sw * GW, (dx * s + dy * k + oy - sy) / sh * GH]; };
  const fromSeed = (lx, ly) => { const [ox, oy] = pivot(), s = Math.sin(ang), k = Math.cos(ang), dx = lx / GW * sw + sx - ox, dy = ly / GH * sh + sy - oy; return [dx * k - dy * s + ox, dx * s + dy * k + oy]; };

  const spawn = (x, y) => {
    const front = Math.random() < .3;
    salt.push({
      x, y, front, vx: rnd(-60, 60) * S, vy: rnd(60, 150) * S, a: rnd(0, 6.28), va: rnd(-5, 5), pts: chip(rnd(2.2, 6.6) * S),
      drag: rnd(.4, 2.8), floor: bedY + bedR * (front ? rnd(.5, 1.05) : rnd(-.75, 1)), rest: 0, life: 1,
      // where on the front it gets caught (never on the eyes or the smile), 0 = slides all the way down
      stick: front && Math.random() < .62 ? (Math.random() < .72 ? rnd(.1, .4) : rnd(.8, .92)) * GH : 0, held: 0
    });
  };
  const step = dt => {
    time += dt;
    const T = time % CYCLE, ease = v => v * v * (3 - 2 * v), k = Math.min(1, Math.max(0, (T - .7) / .3), Math.max(0, (POUR - T) / .4));
    // the shaker dips in from above the edge, shakes, and goes back up
    const down = T < .7 ? ease(T / .7) + Math.sin(T / .7 * Math.PI) * .1 : T < POUR + .2 ? 1 : 1 - ease(Math.min(1, (T - POUR - .2) / .6));
    const kh = shaker.clientHeight, kw = shaker.clientWidth, show = kh * .46;
    const px = sx + sw * (.62 + Math.sin(time * 1.05) * .27), jig = Math.sin(time * 27) * 6 * S * k;
    const bottom = show * down - 14 * (1 - down) + jig;
    shaker.style.transform = `translate(${px - (W - box.offsetWidth) / 2 - kw / 2}px,${bottom - kh}px) rotate(${Math.sin(time * 13.5) * 6 * k}deg)`;
    ang = Math.sin(time * 2.1) * (1.8 + 2.4 * k) * Math.PI / 180;
    body.style.transform = `rotate(${ang}rad)`;
    body.classList.toggle('on', T > 1.5 && T < POUR + .5);
    if (k > 0) for (due += dt * 46 * k; due > 1; due--) spawn(px + rnd(-.27, .27) * kw, bottom - kh * .05);

    for (const p of salt) {
      if (p.rest) { p.rest += dt; if (p.rest > 2.6) p.life -= dt * .8; continue; }
      if (p.held) {
        p.held -= dt;
        [p.x, p.y] = fromSeed(p.lx, p.ly);
        if (p.held > 0) continue;
        p.held = 0; p.stick = 0; p.vx = rnd(-14, 14) * S; p.vy = 10;
      }
      const [lx, ly] = toSeed(p.x, p.y), on = inside(lx, ly);
      p.vx *= 1 - Math.min(.5, p.drag * dt);
      p.vy += 620 * S * dt;
      if (p.front && on) {
        // slides over the seed: slower, with small skips
        p.vy = Math.min(p.vy, 230 * S); p.vx += rnd(-260, 260) * S * dt;
        if (p.stick && ly >= p.stick) { p.held = rnd(1.6, 5); p.lx = lx; p.ly = ly; }
      }
      p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
      if (!p.front && on && p.y < p.floor - 14 * S) {
        // bounces off the edge: the normal points from the filled side to the empty one
        let nx = 0, ny = 0;
        for (let i = -4; i <= 4; i += 2) for (let j = -4; j <= 4; j += 2) if (!inside(lx + i, ly + j)) { nx += i; ny += j; }
        const l = Math.hypot(nx, ny);
        if (l) {
          nx /= l; ny /= l;
          const v = p.vx * nx + p.vy * ny;
          if (v < 0) { const e = 1 + rnd(.2, .5); p.vx -= e * v * nx; p.vy -= e * v * ny; p.vx += rnd(-22, 22) * S; p.va = rnd(-9, 9); }
          p.x += nx * 2 * S; p.y += ny * 2 * S;
        } else p.front = true;
      }
      if (p.y >= p.floor) {
        if (inside(...toSeed(p.x, p.floor - 2)) && p.floor < bedY + bedR) { p.floor += 5 * S; continue; }
        p.y = p.floor;
        if (p.vy > 170 * S) { p.vy *= -.24; p.vx *= .5; } else p.rest = .001;
      }
    }
    salt = salt.filter(p => p.life > 0);
  };
  const paint = () => { c.clearRect(0, 0, W, H); c.drawImage(bed.canvas, 0, 0, W, H); salt.forEach(p => draw(c, p)); };
  const init = () => {
    shape(); size(); paint();
    if (still) return;
    let last = 0, on = false, raf = 0, vis = false, ready = false, w0 = innerWidth;
    const block = box.closest('section') || box;
    const loop = t => { const dt = Math.min(.034, (t - last) / 1000 || 0); last = t; step(dt); paint(); raf = on ? requestAnimationFrame(loop) : 0; };
    const run = () => { on = vis && ready && !document.hidden; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    // the bottom edge of the block is on screen; a block taller than the screen (phones) counts from the seed itself
    const check = () => {
      if (ready || !vis) return;
      const el = block.offsetHeight <= innerHeight - 84 ? block : box;
      if (el.getBoundingClientRect().bottom <= innerHeight + 2) { ready = true; run(); }
    };
    const reset = () => { ready = false; time = due = 0; salt = []; step(0); paint(); };
    new IntersectionObserver(e => { vis = e[e.length - 1].isIntersecting; if (vis) check(); else if (ready) reset(); run(); }, { threshold: .1 }).observe(box);
    addEventListener('scroll', check, { passive: true });
    document.addEventListener('visibilitychange', run);
    addEventListener('resize', () => { if (innerWidth !== w0) { w0 = innerWidth; salt = []; size(); paint(); } check(); });
  };
  seed.loading = 'eager';
  if (seed.complete && seed.naturalWidth) init(); else seed.addEventListener('load', init, { once: true });
});
