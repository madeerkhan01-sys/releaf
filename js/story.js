/* The scroll story: about 750 scraps of an office printout become pulp, a sheet on the
   mould, a dried sheet, and finally a notebook, bookmarks and an envelope.
   Each stage is a set of target positions; scrolling blends one stage into the next. */
(() => {
  const cv = document.getElementById('pulp'), box = document.getElementById('story');
  if (!cv || !box) return;
  const g = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);
  const tint = [[220, 212, 236], [214, 205, 232], [232, 222, 240], [239, 201, 190], [226, 218, 238]];
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

  /* Units: the drawing lives in a box roughly 2 wide and 2 tall, centred on 0,0. */
  const SW = .82, SH = 1.16, COLS = 14, ROWS = 18, bits = [];
  const sheets = [{ x: -.32, y: .06, a: -.2 }, { x: .3, y: -.04, a: .17 }, { x: 0, y: 0, a: -.03 }];
  sheets.forEach((s, si) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const lx = ((c + .5) / COLS - .5) * SW, ly = ((r + .5) / ROWS - .5) * SH, [x, y] = rot(lx, ly, s.a);
    const text = c > 0 && c < COLS - 1 && r > 1 && r < ROWS - 1 && (r === 2 ? c < 8 : r > 3 && !(r % 5 === 4) && c < COLS - 1 - ((r * 7 + si) % 5 === 0 ? 5 : 0));
    bits.push({ s: [{ x: x + s.x, y: y + s.y, a: s.a, w: SW / COLS, h: SH / ROWS }], ink: text ? (r === 2 ? 2 : 1) : 0, col: tint[Math.floor(rnd() * 5)], r1: rnd(), r2: rnd(), r3: rnd() });
  } });
  const N = bits.length;
  /* 1: vat */
  bits.forEach(b => b.s.push({ vat: 1, rad: Math.sqrt(b.r1), th: b.r2 * 6.283, a: b.r3 * 6.283, w: .045 + b.r3 * .035, h: .035 + b.r1 * .035 }));
  /* 2 and 3: one sheet, 28 x 27, on the mould */
  const order = bits.map((_, i) => i).sort(() => rnd() - .5), GC = 28, GR = 27, PW = 1.34, PH = 1.0;
  order.forEach((bi, i) => { const c = i % GC, r = Math.floor(i / GC), x = ((c + .5) / GC - .5) * PW, y = ((r + .5) / GR - .5) * PH;
    bits[bi].s.push({ x, y, a: (rnd() - .5) * .7, w: PW / GC * 1.05, h: PH / GR * 1.05 }, { x, y, a: 0, w: PW / GC * 1.25, h: PH / GR * 1.25 }); });
  /* 4: the products */
  const made = [
    { x: -.44, y: .02, w: .74, h: .98, a: -.1, col: '#dcd4ec', kind: 'book' }, { x: .3, y: -.38, w: .2, h: .62, a: .22, col: '#efc9be', kind: 'mark' },
    { x: .62, y: -.34, w: .2, h: .62, a: -.08, col: '#d5dfcf', kind: 'mark' }, { x: .46, y: .42, w: .72, h: .46, a: .08, col: '#e8e2f2', kind: 'env' }];
  const area = made.reduce((s, m) => s + m.w * m.h, 0); let at = 0;
  made.forEach((m, k) => { const n = k === made.length - 1 ? N - at : Math.round(N * m.w * m.h / area), nc = Math.max(1, Math.round(Math.sqrt(n * m.w / m.h))), nr = Math.ceil(n / nc);
    for (let i = 0; i < n; i++) { const [x, y] = rot(((i % nc + .5) / nc - .5) * m.w * .96, ((Math.floor(i / nc) + .5) / nr - .5) * m.h * .96, m.a); bits[order[at + i]].s.push({ x: x + m.x, y: y + m.y, a: m.a, w: m.w / nc, h: m.h / nr }); } at += n; });

  /* A deckled outline, the same every frame. */
  function deckle(w, h, amp = .012, step = .035) { const p = [], push = (x, y) => p.push([x + (rnd() - .5) * amp * 2, y + (rnd() - .5) * amp * 2]);
    for (let x = -w / 2; x < w / 2; x += step) push(x, -h / 2); for (let y = -h / 2; y < h / 2; y += step) push(w / 2, y);
    for (let x = w / 2; x > -w / 2; x -= step) push(x, h / 2); for (let y = h / 2; y > -h / 2; y -= step) push(-w / 2, y); return p; }
  const trace = p => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const sheetEdge = deckle(PW * 1.03, PH * 1.04, .014); made.forEach(m => m.edge = deckle(m.w, m.h, m.kind === 'env' ? .004 : .009));
  const petals = Array.from({ length: 9 }, () => ({ x: (rnd() - .5) * PW * .82, y: (rnd() - .5) * PH * .78, a: rnd() * 6, s: .03 + rnd() * .025, leaf: rnd() > .55 }));
  const fibres = Array.from({ length: 70 }, () => ({ x: (rnd() - .5) * PW * .94, y: (rnd() - .5) * PH * .92, a: rnd() * 6, l: .02 + rnd() * .04 }));

  function flower(s) { /* line drawing in the style of the ReLeaf covers */
    g.beginPath(); g.moveTo(0, .34 * s); g.bezierCurveTo(.05 * s, .1 * s, -.06 * s, 0, .02 * s, -.18 * s);
    for (const [x, y, a] of [[.02, .16, .7], [-.01, .06, -.8], [.0, -.02, .8]]) { g.moveTo(x * s, y * s); const c = Math.sin(a) * .13 * s, d = -Math.cos(a) * .11 * s; g.quadraticCurveTo(x * s + c * .1, y * s + d, x * s + c, y * s + d); g.quadraticCurveTo(x * s + c, y * s + d * .1, x * s, y * s); }
    for (let i = 0; i < 6; i++) { const a = i * 1.047, x = .02 * s, y = -.26 * s; g.moveTo(x, y); g.bezierCurveTo(x + Math.cos(a - .5) * .13 * s, y + Math.sin(a - .5) * .13 * s, x + Math.cos(a + .5) * .13 * s, y + Math.sin(a + .5) * .13 * s, x, y); } g.stroke(); }

  let W = 0, H = 0, U = 1, cx = 0, cy = 0, dpr = 1, on = false, P = 0;
  function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
    const small = W <= 800; U = small ? Math.min(W * .46, H * .27) : Math.min(W * .25, H * .4); cx = small ? W / 2 : W * .67; cy = small ? H * .36 : H * .5; }
  const pos = (b, k, t) => { const s = b.s[k]; if (!s.vat) return s; const th = s.th + t * (.55 - s.rad * .25), dip = Math.sin(t * 1.3 + b.r1 * 9) * .012;
    return { x: Math.cos(th) * s.rad * .9, y: Math.sin(th) * s.rad * .52 + .06 + dip, a: s.a + t * .4, w: s.w, h: s.h }; };
  const near = (k, w = .5) => clamp(1 - (Math.abs(P - k) - (1 - w)) / w * 1, 0, 1); /* 1 around stage k, fading out */

  function draw(ms) {
    const t = still.matches ? 0 : ms / 1000, k = Math.min(3, Math.floor(P)), raw = clamp((P - k - .22) / .56);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(dpr * U, 0, 0, dpr * U, dpr * cx, dpr * cy); g.lineCap = g.lineJoin = 'round';

    /* vat */
    const v = ease(clamp(1.35 - Math.abs(P - 1) * 1.7)); if (v > 0) { g.globalAlpha = v; g.fillStyle = '#7a5733'; g.beginPath(); g.ellipse(0, .1, 1.05, .66, 0, 0, 7); g.fill(); g.fillStyle = '#1d5a45'; g.beginPath(); g.ellipse(0, .07, .98, .59, 0, 0, 7); g.fill();
      g.strokeStyle = '#ffffff30'; g.lineWidth = .008; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(0, .07, .3 + i * .19, .16 + i * .125, 0, t * .5 + i, t * .5 + i + 2.2); g.stroke(); } }
    /* mould: wooden frame and mesh */
    const m = ease(clamp(1.4 - Math.abs(P - 2) * 1.9)), lift = (1 - m) * .25; if (m > 0) { g.globalAlpha = m; g.save(); g.translate(0, lift); g.fillStyle = '#b98a52'; g.fillRect(-.8, -.63, 1.6, 1.26); g.fillStyle = '#17463460'; g.fillStyle = '#184a38'; g.fillRect(-.71, -.54, 1.42, 1.08);
      g.strokeStyle = '#e3c79d55'; g.lineWidth = .003; g.beginPath(); for (let x = -.7; x < .71; x += .035) { g.moveTo(x, -.54); g.lineTo(x, .54); } for (let y = -.53; y < .54; y += .035) { g.moveTo(-.71, y); g.lineTo(.71, y); } g.stroke();
      g.fillStyle = '#a9d2dd'; for (let i = 0; i < 26; i++) { const q = (t * .7 + i * .377) % 1, x = -.76 + ((i * .618) % 1) * 1.52; g.globalAlpha = m * (1 - q) * .9; g.beginPath(); g.ellipse(x, .64 + q * q * .5, .006, .016, 0, 0, 7); g.fill(); } g.restore(); }

    /* scraps */
    const solid = ease(clamp((P - 2.75) / .35)) * (1 - ease(clamp((P - 3.2) / .15))), done = ease(clamp((P - 3.78) / .2));
    if (solid < 1 && done < 1) for (const b of bits) {
      const lag = (b.r2 - .5) * .35, e = ease(clamp(raw * 1.35 - .175 + lag * (raw > 0 && raw < 1 ? 1 : 0))), A = pos(b, k, t), B = pos(b, k + 1, t), arc = Math.sin(e * Math.PI) * (k === 0 ? .35 : .12);
      const x = mix(A.x, B.x, e) + (b.r1 - .5) * arc, y = mix(A.y, B.y, e) - b.r3 * arc, a = mix(A.a, B.a, e) + arc * (b.r1 - .5) * 9, w = mix(A.w, B.w, e), h = mix(A.h, B.h, e);
      const c = clamp((P - .3) / .6), wet = k === 1 ? mix(.85, .8, e) : k === 2 ? mix(.8, 1, e) : k === 0 ? mix(1, .85, e) : 1;
      g.globalAlpha = wet * (1 - done); g.save(); g.translate(x, y); g.rotate(a);
      g.fillStyle = `rgb(${mix(250, b.col[0], c) | 0},${mix(249, b.col[1], c) | 0},${mix(244, b.col[2], c) | 0})`; const pad = P < .3 ? .0035 : 0; g.fillRect(-w / 2 - pad / 2, -h / 2 - pad / 2, w + pad, h + pad);
      if (b.ink && P < 1.2) { g.globalAlpha *= 1 - clamp((P - .5) / .6); g.fillStyle = b.ink === 2 ? '#143d2e' : '#7d857f'; g.fillRect(-w / 2, -h * .16, w * (b.ink === 2 ? 1.02 : .86), h * (b.ink === 2 ? .5 : .26)); } g.restore();
    }
    /* dried sheet */
    if (solid > 0) { g.globalAlpha = solid; g.save(); g.shadowColor = '#0008'; g.shadowBlur = 26 * dpr; g.shadowOffsetY = 12 * dpr; g.fillStyle = '#dfd7ee'; trace(sheetEdge); g.fill(); g.restore();
      g.lineWidth = .004; fibres.forEach((f, i) => { g.strokeStyle = i % 3 ? '#ffffffa0' : '#b9a9d2a0'; g.beginPath(); g.moveTo(f.x, f.y); g.quadraticCurveTo(f.x + Math.cos(f.a) * f.l, f.y + Math.sin(f.a) * f.l * .4, f.x + Math.cos(f.a + .8) * f.l, f.y + Math.sin(f.a + .8) * f.l); g.stroke(); });
      for (const p of petals) { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.leaf ? '#6f8f4e' : '#b4476c'; for (let i = 0; i < (p.leaf ? 3 : 4); i++) { g.rotate(p.leaf ? 2.09 : 1.57); g.beginPath(); g.ellipse(p.s * .75, 0, p.s * .7, p.s * .45, 0, 0, 7); g.fill(); } g.restore(); } }
    /* products */
    if (done > 0) for (const p of made) { g.save(); g.globalAlpha = done; g.translate(p.x, p.y); g.rotate(p.a); g.save(); g.shadowColor = '#0007'; g.shadowBlur = 20 * dpr; g.shadowOffsetY = 10 * dpr; g.fillStyle = p.col; trace(p.edge); g.fill(); g.restore();
      g.strokeStyle = '#17261f'; g.lineWidth = .009;
      if (p.kind === 'book') { g.save(); g.translate(.05, .04); flower(1); g.restore(); g.strokeStyle = '#b98a52'; g.lineWidth = .02; g.beginPath(); g.moveTo(-.29, -.47); g.lineTo(-.29, .47); for (let i = 0; i < 5; i++) { const y = -.38 + i * .19; g.moveTo(-.38, y); g.lineTo(-.29, y); } g.stroke(); }
      if (p.kind === 'mark') { g.save(); g.translate(0, .06); flower(.52); g.restore(); g.strokeStyle = '#d9a441'; g.lineWidth = .012; g.beginPath(); g.arc(0, -.26, .014, 0, 7); g.moveTo(0, -.27); g.quadraticCurveTo(.06, -.38, .02, -.44); g.stroke(); }
      if (p.kind === 'env') { g.strokeStyle = '#8d80a8'; g.lineWidth = .007; g.beginPath(); g.moveTo(-.35, -.22); g.lineTo(0, .06); g.lineTo(.35, -.22); g.stroke(); g.fillStyle = '#ad4726'; g.beginPath(); g.arc(0, .05, .055, 0, 7); g.fill(); }
      g.restore(); }
    g.globalAlpha = 1;
  }
  function progress() { const r = box.getBoundingClientRect(); P = clamp(-r.top / (r.height - innerHeight)) * 4; }
  function frame(ms) { if (!on) return; progress(); draw(ms); requestAnimationFrame(frame); }
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(frame); }).observe(box);
  addEventListener('resize', size); size(); progress(); draw(0);
})();
