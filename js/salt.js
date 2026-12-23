// Salt shower for the Khrustyk seed: <div class="boy salt"><img class="a"><img class="b"><svg class="shk"></div>
// White crystals pour from the shaker, bounce off the seed, lie around it and fade. The seed sways and closes its eyes.
// Runs only while the block is on screen; with "reduce motion" only a still pile of salt is drawn.
document.querySelectorAll('.salt').forEach(box => {
  const seed = box.querySelector('.a'), body = box.querySelector('.bd'), shaker = box.querySelector('.shk');
  const cv = document.createElement('canvas'), c = cv.getContext('2d');
  cv.setAttribute('aria-hidden', 'true');
  box.append(cv);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const GW = 72;
  let W, H, S, sx, sy, sw, sh, GH, solid, salt = [], ang = 0, time = 0;

  // crystal: an uneven 5 or 6 sided chip, like the salt on the green pack
  const crystal = (x, y) => {
    const n = Math.random() < .5 ? 5 : 6, r = rnd(2.6, 7.6) * S;
    const pts = Array.from({ length: n }, (_, i) => { const a = (i + rnd(-.22, .22)) / n * 6.283, k = r * rnd(.74, 1.12); return [Math.cos(a) * k, Math.sin(a) * k * .86]; });
    return { x, y, r, pts, vx: rnd(-46, 46) * S, vy: rnd(40, 120) * S, a: rnd(0, 6.28), va: rnd(-5, 5), floor: sy + sh * rnd(.86, 1.045), rest: 0, life: 1, drag: rnd(.4, 3.4) };
  };
  const size = () => {
    const b = box.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const over = b.width * .5;
    W = b.width + over * 2; H = b.height + 40;
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.cssText = `position:absolute;left:${-over}px;top:0;width:${W}px;height:${H}px;pointer-events:none`;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    sw = body.offsetWidth; sh = body.offsetHeight; sx = over + body.offsetLeft; sy = body.offsetTop; S = sw / 250;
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
  const draw = p => {
    c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.globalAlpha = Math.max(0, Math.min(1, p.life));
    c.beginPath(); p.pts.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath();
    c.fillStyle = '#fff'; c.fill();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(p.pts[0][0], p.pts[0][1]); c.lineTo(p.pts[1][0], p.pts[1][1]); c.lineTo(p.pts[2][0], p.pts[2][1]); c.closePath();
    c.fillStyle = 'rgba(120,150,60,.2)'; c.fill();
    c.restore();
  };
  let due = 0;
  const step = dt => {
    time += dt;
    // 6.5 s of shower, 2 s of rest
    const T = time % 8.5, pour = T < 6.5, k = Math.min(1, T / .5, Math.max(0, (6.5 - T) / .4));
    ang = Math.sin(time * 2.1) * (2 + 2.6 * k) * Math.PI / 180;
    body.style.transform = `rotate(${ang}rad)`;
    body.classList.toggle('on', T > 1.3 && T < 6.7);
    const px = sx + sw * (.6 + Math.sin(time * 1.15) * .2), jig = Math.sin(time * 26) * 5 * S * k;
    shaker.style.transform = `translate(${px - (W - box.offsetWidth) / 2 - shaker.clientWidth / 2}px,${jig}px) rotate(${Math.sin(time * 13) * 7 * k - 8}deg)`;
    if (pour) for (due += dt * 34 * k; due > 1; due--) salt.push(crystal(px + rnd(-24, 24) * S, shaker.clientHeight * .97 + jig));
    const cos = Math.cos(-ang), sin = Math.sin(-ang), ox = sx + sw * .5, oy = sy + sh * .95;
    for (const p of salt) {
      if (p.rest) { p.rest += dt; if (p.rest > 2.4) p.life -= dt * 1.1; continue; }
      p.vx *= 1 - Math.min(.5, p.drag * dt);
      p.vy += 620 * S * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
      const dx = p.x - ox, dy = p.y - oy, lx = (dx * cos - dy * sin + ox - sx) / sw * GW, ly = (dx * sin + dy * cos + oy - sy) / sh * GH;
      if (p.y < p.floor - 24 * S && inside(lx, ly)) {
        // normal of the seed's edge: from the filled side to the empty one
        let nx = 0, ny = 0;
        for (let i = -4; i <= 4; i += 2) for (let j = -4; j <= 4; j += 2) if (!inside(lx + i, ly + j)) { nx += i; ny += j; }
        const l = Math.hypot(nx, ny);
        if (l) {
          nx /= l; ny /= l;
          const v = p.vx * nx + p.vy * ny;
          if (v < 0) { const e = 1 + rnd(.25, .5); p.vx -= e * v * nx; p.vy -= e * v * ny; p.vx += rnd(-22, 22) * S; p.va = rnd(-9, 9); }
          p.x += nx * 2 * S; p.y += ny * 2 * S;
        }
      }
      if (p.x < 12 || p.x > W - 12) { p.x = p.x < 12 ? 12 : W - 12; p.vx *= -.3; }
      if (p.y >= p.floor) {
        p.y = p.floor;
        if (p.vy > 150 * S) { p.vy *= -.28; p.vx *= .5; } else p.rest = .001;
      }
    }
    salt = salt.filter(p => p.life > 0);
  };
  const paint = () => { c.clearRect(0, 0, W, H); salt.forEach(draw); };
  const init = () => {
    size(); shape();
    if (still) {
      for (let i = 0; i < 46; i++) { const p = crystal(sx + sw * rnd(-.15, 1.15), 0); p.y = p.floor; salt.push(p); }
      paint(); return;
    }
    let last = 0, on = false, raf = 0;
    const loop = t => { const dt = Math.min(.034, (t - last) / 1000 || 0); last = t; step(dt); paint(); raf = on ? requestAnimationFrame(loop) : 0; };
    const run = v => { on = v && !document.hidden; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    let vis = false;
    new IntersectionObserver(e => run(vis = e[e.length - 1].isIntersecting), { threshold: .1 }).observe(box);
    document.addEventListener('visibilitychange', () => run(vis));
    let w0 = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== w0) { w0 = innerWidth; salt = []; size(); } });
  };
  seed.loading = 'eager';
  if (seed.complete && seed.naturalWidth) init(); else seed.addEventListener('load', init, { once: true });
});
