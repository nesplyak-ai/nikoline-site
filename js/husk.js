// The Khrustunchyk boy cracks a seed: <div class="boy hb"><img><svg>…</svg></div>
// He tosses a seed out of his fist with a jerk of the hand, it flies into the open mouth; crack, two halves of the husk fly out,
// he chews, blinks and smiles. Every seed makes him stronger: shoulders, chest and arms grow in three steps; after the
// third one he flexes, breathes out and shrinks back, and it all starts again. The eyes follow the seed. The mouth is redrawn from a few numbers on every frame.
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
  // folds of the shirt over the chest, seen only when he is strong
  const folds = make('<path d="M204 276Q221 297 247 286M268 286Q294 297 312 276" />');
  folds.setAttribute('fill', 'none'); folds.setAttribute('stroke', '#2B2B2B'); folds.setAttribute('stroke-width', '2'); folds.setAttribute('stroke-linecap', 'round');
  const puff = make('<path d="M0 0Q9-7 15-1Q24-4 24 4Q22 11 14 8Q6 13 0 6Q-4 3 0 0Z" fill="#fff" stroke="#2B2B2B" stroke-width="1.500"/>');

  // muscles: the picture is drawn through a small WebGL lens that swells the shoulders, arms and chest.
  // l, r: left and right arm, c: chest, all 0..1. Without WebGL the plain picture stays and only the scale changes
  const pic = box.querySelector('img');
  let muscles = () => {};
  const lens = () => {
    const cv = document.createElement('canvas');
    cv.width = 1032; cv.height = 1228; cv.setAttribute('aria-hidden', 'true');
    const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true });
    if (!gl) return;
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x+1.,1.-a.y)*vec2(258.,307.);gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec3 m;uniform float h;
      float w(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;float k=max(0.,1.-dot(d,d));return k*k*(3.-2.*k);}
      // swell across the arm only: n is the direction across it
      vec2 arm(vec2 p,vec2 c,vec2 n,float s){vec2 u=vec2(-n.y,n.x),d=p-c;float a=dot(d,u),b=dot(d,n);float k=w(vec2(a,b),vec2(0.),vec2(72.,88.));return -n*b*k*s;}
      void main(){
        vec2 p=v;
        // the tossing hand: the forearm swings up from the elbow, the petals and the foot below stay
        p.y+=h*smoothstep(158.,62.,p.x)*(1.-smoothstep(312.,346.,p.y));
        p+=arm(p,vec2(146.,244.),vec2(.4,.917),.44*m.x)+arm(p,vec2(367.,246.),vec2(-.4,.917),.44*m.y);
        p+=vec2(8.,5.)*m.x*w(p,vec2(172.,214.),vec2(56.,44.))+vec2(-8.,5.)*m.y*w(p,vec2(340.,216.),vec2(56.,44.));
        p.x-=(p.x-256.)*.29*m.z*w(p,vec2(256.,254.),vec2(150.,72.));
        gl_FragColor=texture2D(t,p/vec2(516.,614.));
      }`));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
    const um = gl.getUniformLocation(pr, 'm'), uh = gl.getUniformLocation(pr, 'h');
    let was = '';
    muscles = (l, r, c, h) => {
      const key = [l, r, c, h].map(x => x.toFixed(3)).join();
      if (key === was) return;
      was = key; gl.uniform3f(um, l, r, c); gl.uniform1f(uh, h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    muscles(0, 0, 0, 0);
    pic.after(cv); pic.style.opacity = 0;
    cv.addEventListener('webglcontextlost', () => { cv.remove(); pic.style.opacity = ''; muscles = () => {}; });
  };
  if (pic.complete && pic.naturalWidth) lens(); else pic.addEventListener('load', lens, { once: true });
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
  const HAND = [44, 256], LIPS = [253, 171], FLY = .85, T0 = .9, T1 = T0 + FLY, CRACK = T1 + .22, SPIT = CRACK + .3, CHEW = SPIT + .25, DONE = CHEW + 1.5, ROUND = 5.8;
  // strength after each seed; the last round is longer: flex, breathe out, shrink
  const LEVEL = [0, .45, .75, 1], FLEX = DONE + .9, BLOW = FLEX + 2.3, TOTAL = ROUND * 2 + BLOW + 2.4;
  const spring = k => k <= 0 ? 0 : 1 - Math.exp(-5 * k) * Math.cos(9 * k);
  const pop = [{ vx: 125, vy: -95, va: 420 }, { vx: 92, vy: -60, va: -330 }];
  const frame = all => {
    const turn = Math.min(2, Math.floor(all / ROUND)), t = all - turn * ROUND, end = turn === 2;
    // seed
    const k = (t - T0) / FLY;
    if (k < 0 || k >= 1) seed.style.display = 'none';
    else put(seed, mix(HAND[0], LIPS[0], k), mix(HAND[1] - 12, LIPS[1], k) - 4 * 74 * k * (1 - k), -20 + 720 * k, k > .93 ? mix(.92, .5, (k - .93) / .07) : mix(.35, .92, cl(k / .1)));
    // the hand: a small dip, a quick jerk up, back to rest
    const q = t - T0, hand = q < -.34 || q > .6 ? 0 : q < -.08 ? -5 * ease((q + .34) / .26) : q < .05 ? mix(-5, 17, ease((q + .08) / .13)) : 17 * (1 - ease((q - .05) / .5));
    // eyes: to the hand, along the flight, to the husk, back
    let ex = 0, ey = 0;
    if (t < T0) { const s = ease((t - .25) / .3); ex = -4.6 * s; ey = 2.4 * s; }
    else if (k < 1) { ex = mix(-4.6, -.5, k); ey = 2.4 * (1 - k) * (1 - k) - 4 * k * (1 - k) + 3 * k * k; }
    else if (t < SPIT) { ex = -.5; ey = 3 * (1 - ease((t - T1) / .25)); }
    else if (t < SPIT + 1) { const s = Math.sin(cl((t - SPIT) / 1) * Math.PI); ex = 3.4 * s; ey = 2.2 * s; }
    look(ex, ey);
    const b = [CRACK, DONE + .5, end ? BLOW + 1.6 : ROUND - .5].reduce((m, x) => Math.max(m, 1 - Math.abs(t - x - .09) / .09), 0);
    blink(cl(b * 1.4));
    // mouth
    let o = 1, n = 0, j = 0;
    if (t < T1) o = 1 + ease((t - T0 - .28) / .35);
    else if (t < CRACK) o = 2 - 2 * ease((t - T1) / .1);
    else if (t < SPIT) { o = 0; n = .35 * ease((t - CRACK) / .12); }
    else if (t < CHEW) { const s = Math.sin((t - SPIT) / (CHEW - SPIT) * Math.PI); o = .5 * s; n = .35 + .65 * s; }
    else if (t < DONE) { const c = (t - CHEW) * 13; o = 0; n = .35 + .16 * Math.sin(c); j = Math.sin(c / 2) * 1.7; }
    else { const s = ease((t - DONE) / .35); o = s; n = .35 * (1 - s); }
    const air = end ? (t - BLOW) / .9 : -1;
    if (air > 0 && air < 1.35) { const s = Math.min(ease(air / .15), 1 - ease((air - 1) / .35)); o = mix(1, 1.45, s); n = s; }
    mouth(o, n, j);
    put(puff, LIPS[0] + 16 + 60 * ease(air), LIPS[1] - 4 - 12 * air, 0, .8 + 1.3 * cl(air), air > 0 && air < 1 ? Math.min(1, air * 6) * (1 - air * air) : 0);
    // strength
    let lv = mix(LEVEL[turn], LEVEL[turn + 1], spring((t - DONE + .35) / 1.1));
    if (air > 0) lv = 1 - spring(air * .62) * 1;
    const f = end && t > FLEX && t < BLOW ? Math.sin((t - FLEX) / (BLOW - FLEX) * Math.PI) : 0, beat = Math.sin((t - FLEX) * 11);
    muscles(lv + f * .22 * Math.max(0, beat), lv + f * .22 * Math.max(0, -beat), lv + f * .12, hand);
    folds.style.display = lv > .05 ? '' : 'none'; folds.setAttribute('opacity', cl(lv * 1.1 - .15) * .8);
    // husk
    pop.forEach((p, i) => {
      const s = t - SPIT - .08 - i * .05;
      if (s < 0 || s > 1.5) { husk[i].style.display = 'none'; return; }
      put(husk[i], LIPS[0] + 6 + p.vx * s * (1 - s * .12), LIPS[1] - 5 + p.vy * s + 235 * s * s, 60 + p.va * s, Math.min(.85, .45 + s * 3), cl((1.5 - s) * 3));
    });
    // a small nod of the whole figure on the catch
    const h = t > T1 && t < T1 + .45 ? Math.sin((t - T1) / .45 * Math.PI) : 0;
    const big = 1 + lv * .02;
    box.style.transform = `scale(${big * (1 + h * .006)},${big * (1 - h * .012)})`;
  };
  box.style.transformOrigin = '50% 100%';
  let time = 0, last = 0, raf = 0, vis = false;
  const loop = now => { time = (time + Math.min(.05, (now - last) / 1000)) % TOTAL; last = now; frame(time); raf = vis && !document.hidden ? requestAnimationFrame(loop) : 0; };
  const run = () => { if (vis && !document.hidden && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  new IntersectionObserver(e => { vis = e[e.length - 1].isIntersecting; run(); }, { threshold: .6 }).observe(box);
  document.addEventListener('visibilitychange', run);
})();
