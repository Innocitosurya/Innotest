/* Version 3 · sections after the features: integrations (Apple-style rail), AI models, clients, testimonials, FAQ, footer.
   Everything is read from the scroll position each frame, so it follows Lenis' smooth scroll.
   V3 change to the footer grid: the pass / fail cells now run on the top (ceiling) grid as well as the floor. */
;(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = () => innerWidth <= 1100;
  const prog = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };

  /* headings, leads and buttons rise once as their section enters */
  const rise = $$('#integrations .xh, #ai-models .xh, #ai-models .xlead, #clients .xh, #clients .xlead, #faq .xh, #faq .xlead, #faq .xfaq-side .btn');
  rise.forEach((el, i) => { el.classList.add('xrise'); el.style.setProperty('--d', (el.matches('.xlead') ? 120 : el.matches('.btn') ? 220 : 0) + 'ms'); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
  rise.forEach(el => io.observe(el));
  /* FAQ rows stagger in */
  const rows = $$('.xqa');
  rows.forEach((r, i) => { r.classList.add('xrise'); r.style.setProperty('--d', (i * 70) + 'ms'); io.observe(r); });
  /* AI model tiles and the three reasons stagger in */
  $$('.xmod-row li, .xmod-why li').forEach((r, i) => { r.classList.add('xrise'); r.style.setProperty('--d', ((i % 3) * 90 + (i > 2 ? 120 : 0)) + 'ms'); io.observe(r); });

  /* ---------- INTEGRATIONS (Apple-style): the Innotest tile waits on a thin rail; each tool comes forward out of a
     soft blur into its slot (inner two first), its part of the rail fills green, a pulse runs into Innotest and the
     caption crossfades. Progress is smoothed every frame, so the motion glides instead of stepping with the wheel. */
  const xin = $('#integrations'), xTiles = $$('.xin-tile'), xCore = $('.xin-core'), xRail = $('.xin-rail'), xCaps = $$('.xin-caps li');
  const fillL = $('.xin-fill.l'), fillR = $('.xin-fill.r'), dotL = $('.xin-dot.l'), dotR = $('.xin-dot.r');
  const ORDER = [1, 2, 0, 3];                     /* GitHub, Azure DevOps, then Jira, Zephyr Scale */
  const easeO = t => 1 - Math.pow(1 - t, 4), smooth = t => t * t * (3 - 2 * t);
  let xp = 0, geo = null;
  const staticX = () => narrow() || reduce;
  const measure = () => {                         /* where each tile sits along its half of the rail (0 at Innotest, 1 at the outer tile) */
    const rr = xRail.getBoundingClientRect(), mid = rr.left + rr.width / 2, half = rr.width / 2 || 1;
    geo = { half, pos: xTiles.map(t => { const b = t.getBoundingClientRect(); return Math.abs((b.left + b.width / 2) - mid) / half; }) };
  };
  const setX = (P, now) => {
    if (!geo) measure();
    xCore.style.setProperty('--cs', (.86 + .14 * easeO(seg(P, 0, .08))).toFixed(4));
    xCore.style.setProperty('--co', easeO(seg(P, 0, .06)).toFixed(3));
    let fl = 0, fr = 0, active = -1;
    ORDER.forEach((ti, k) => {
      const a = .1 + k * .19, t = xTiles[ti];
      const s = easeO(seg(P, a, a + .12));                        /* the focus pull: blur and scale settle together */
      t.style.setProperty('--o', smooth(seg(P, a, a + .07)).toFixed(3));
      t.style.setProperty('--sc', (1 + .45 * (1 - s)).toFixed(4));
      t.style.setProperty('--b', (14 * (1 - s)).toFixed(2) + 'px');
      t.style.setProperty('--y', (-26 * (1 - s)).toFixed(1) + 'px');
      const w = easeO(seg(P, a + .07, a + .15)) * geo.pos[ti];    /* rail fills from Innotest out to this tool */
      if (ti < 2) fl = Math.max(fl, w); else fr = Math.max(fr, w);
      if (P >= a) active = k;
    });
    fillL.style.setProperty('--f', fl.toFixed(4)); fillR.style.setProperty('--f', fr.toFixed(4));
    xTiles.forEach((t, i) => t.classList.toggle('on', active >= 0 && ORDER[active] === i));
    /* captions: the current tool's line comes into focus, the previous one blurs away */
    ORDER.forEach((ti, k) => {
      const a = .1 + k * .19, b = k < 3 ? .1 + (k + 1) * .19 : 9;
      const v = Math.min(smooth(seg(P, a + .02, a + .08)), 1 - smooth(seg(P, b - .02, b + .03)));
      xCaps[ti].style.setProperty('--v', v.toFixed(3));
    });
    /* pulses: one per side, from the outermost lit point into Innotest */
    [[dotL, fl, -1, 0], [dotR, fr, 1, .5]].forEach(([d, f, dir, off]) => {
      if (f < .2 || reduce) { d.style.opacity = 0; return; }
      const k = ((now / 1500) + off) % 1, x = geo.half + dir * geo.half * f * (1 - k);
      d.style.transform = `translateX(${x.toFixed(1)}px)`; d.style.opacity = Math.sin(k * Math.PI).toFixed(2);
    });
  };
  const layoutX = () => {
    const st = staticX(); xin.classList.toggle('static', st); geo = null;
    if (st) {   /* no pin: clear every scroll value so the CSS shows the finished row and all four captions */
      [...xTiles, xCore, fillL, fillR, dotL, dotR, ...xCaps].forEach(el => el.removeAttribute('style'));
      xTiles.forEach(t => t.classList.remove('on')); xp = 1;
    }
  };
  layoutX(); addEventListener('resize', layoutX);

  /* ---------- TESTIMONIALS: title tilts back, cards rise in a staircase, the row slides; drag adds to it ---------- */
  const xvo = $('#voices'), vTitle = $('.xvo-title'), track = $('.xvo-track'), cards = $$('.xq');
  let dragX = 0, dragging = false, dx0 = 0, px0 = 0;
  const maxShift = () => Math.max(0, track.scrollWidth - innerWidth);
  track.addEventListener('pointerdown', e => { if (narrow() || e.button) return; dragging = true; px0 = e.clientX; dx0 = dragX; track.classList.add('drag'); track.setPointerCapture(e.pointerId); });
  track.addEventListener('pointermove', e => { if (dragging) dragX = dx0 + (e.clientX - px0); });
  const endDrag = () => { dragging = false; track.classList.remove('drag'); };
  track.addEventListener('pointerup', endDrag); track.addEventListener('pointercancel', endDrag);
  track.addEventListener('keydown', e => { if (narrow()) return; if (e.key === 'ArrowRight') { dragX -= 360; e.preventDefault(); } if (e.key === 'ArrowLeft') { dragX += 360; e.preventDefault(); } });
  let vx = 0;

  /* ---------- CLIENTS: two rows drift; scrolling pushes them faster ---------- */
  const rowsMq = $$('.xmq').map(m => { const inner = $('.xmq-in', m); inner.innerHTML += inner.innerHTML; inner.innerHTML += inner.innerHTML; return { inner, dir: +m.dataset.dir, x: 0 }; });
  let lastY = scrollY;

  /* ---------- FOOTER: wire grid (ceiling + floor) drifting toward you; floor cells flash pass (green) / fail (coral) ---------- */
  const foot = $('.xfoot'), panel = $('.xf-panel'), cv = $('.xgrid'), cx = cv.getContext('2d');
  let gw = 0, gh = 0, drift = 0, vpx = 0;
  const cells = [], ceil = [];
  /* cell tones: passed (brand green), passed on a retry (light green), failed (coral red) */
  const TONE = { pass: ['1,120,48', .5], soft: ['92,192,128', .55], fail: ['229,83,75', .7] };
  const pick = () => { const r = Math.random(); return r < .15 ? 'fail' : r < .45 ? 'soft' : 'pass'; };
  /* c0/cn: columns to use, rn: rows from the near edge. The top grid keeps to the near, on-screen cells so they read clearly. */
  const spawn = (list, now, max, c0 = 0, cn = 26, rn = 6) => { if (list.length < max) list.push({ c: c0 + Math.floor(Math.random() * cn), r: Math.floor(Math.random() * rn), t: now, d: 1600 + Math.random() * 1400, k: pick() }); };
  const sizeGrid = () => { const d = Math.min(2, devicePixelRatio || 1); gw = foot.clientWidth; gh = foot.clientHeight; cv.width = gw * d; cv.height = gh * d; cx.setTransform(d, 0, 0, d, 0, 0); };
  sizeGrid(); new ResizeObserver(sizeGrid).observe(foot);
  function drawGrid(now, dt) {
    if (!reduce) drift = (drift + dt * .006) % 1;
    const mo = window.M && M.mouse; vpx += (((mo ? mo.x : 0) * gw * .08) - vpx) * .04;
    cx.clearRect(0, 0, gw, gh);
    const COLS = 26, ROWS = 16, cxm = gw / 2 + vpx;
    const plane = (hy, ey, floor) => {
      const span = ey - hy, depthAt = z => hy + span / z;
      const zs = []; for (let r = 0; r < ROWS; r++) zs.push(1 + (r + drift) * .55);
      const xAt = (c, y) => { const k = (y - hy) / span; return cxm + (c - COLS / 2) * (gw * 2.2 / COLS) * k; };
      (floor ? cells : ceil).forEach(cl => {
        const z1 = 1 + (cl.r + drift) * .55, z2 = z1 + .55;
        const y1 = depthAt(z1), y2 = depthAt(z2);
        const a = Math.sin(Math.min(1, (now - cl.t) / cl.d) * Math.PI) * TONE[cl.k][1];
        cx.fillStyle = `rgba(${TONE[cl.k][0]},${a.toFixed(3)})`;
        cx.beginPath(); cx.moveTo(xAt(cl.c, y1), y1); cx.lineTo(xAt(cl.c + 1, y1), y1); cx.lineTo(xAt(cl.c + 1, y2), y2); cx.lineTo(xAt(cl.c, y2), y2); cx.closePath(); cx.fill();
      });
      cx.lineWidth = 1;
      zs.forEach(z => { const y = depthAt(z), f = Math.min(1, 1.6 / z); cx.strokeStyle = `rgba(1,120,48,${(.45 * f).toFixed(3)})`; cx.beginPath(); cx.moveTo(0, y); cx.lineTo(gw, y); cx.stroke(); });
      for (let c = 0; c <= COLS; c++) {
        const g = cx.createLinearGradient(0, ey, 0, hy); g.addColorStop(0, "rgba(1,120,48,.4)"); g.addColorStop(1, 'rgba(1,120,48,0)');
        cx.strokeStyle = g; cx.beginPath(); cx.moveTo(xAt(c, ey), ey); cx.lineTo(xAt(c, hy), hy); cx.stroke();
      }
    };
    plane(gh * .26, -gh * .02, false);
    const pb = panel.offsetTop + panel.offsetHeight + 36;   /* the floor starts under the links */
    plane(pb, gh * 1.02, true);
    if (!reduce && Math.random() < dt * .08) spawn(cells, now, 14);
    if (!reduce && Math.random() < dt * .1) spawn(ceil, now, 12, 7, 12, 3);
    [cells, ceil].forEach(L => { for (let i = L.length - 1; i >= 0; i--) if (!reduce && now - L[i].t > L[i].d) L.splice(i, 1); });
  }
  if (reduce) for (let i = 0; i < 10; i++) {
    cells.push({ c: (i * 7) % 26, r: i % 5, t: 0, d: 2, k: i === 3 ? 'fail' : i % 3 ? 'pass' : 'soft' });
    ceil.push({ c: 7 + (i * 5) % 12, r: i % 3, t: 0, d: 2, k: i === 6 ? 'fail' : i % 2 ? 'pass' : 'soft' });
  }

  let last = performance.now();
  (function frame(now) {
    const dt = Math.min(50, now - last) / 16.67; last = now;
    const vh = innerHeight;

    /* integrations */
    const r1 = xin.getBoundingClientRect();
    if (!staticX() && r1.bottom > -50 && r1.top < vh + 50) {
      const target = prog(xin);
      xp += (target - xp) * Math.min(1, .14 * dt);
      if (Math.abs(target - xp) < .0005) xp = target;
      setX(xp, now);
    }

    /* clients */
    const y = scrollY, v = y - lastY; lastY = y;
    rowsMq.forEach(m => {
      const half = m.inner.scrollWidth / 2;
      if (!reduce) m.x -= m.dir * (0.45 + Math.min(14, Math.abs(v) * .35)) * dt * (v < 0 ? -1 : 1);
      if (m.x <= -half) m.x += half; if (m.x > 0) m.x -= half;
      m.inner.style.transform = `translate3d(${m.x.toFixed(1)}px,0,0)`;
    });

    /* testimonials */
    const r2 = xvo.getBoundingClientRect();
    if (!narrow() && r2.bottom > -50 && r2.top < vh + 50) {
      const P = prog(xvo);
      const k = ease(seg(P, .02, .3));
      vTitle.style.setProperty('--rot', (-9 * k).toFixed(2) + 'deg');
      vTitle.style.setProperty('--ty', (-vh * .2 * k).toFixed(1) + 'px');
      vTitle.style.setProperty('--sc', (1 - .12 * k).toFixed(3));
      vTitle.style.setProperty('--op', (1 - .88 * k).toFixed(3));
      cards.forEach((c, i) => c.style.setProperty('--rise', ((1 - ease(seg(P, .06 + i * .05, .3 + i * .05))) * vh).toFixed(1) + 'px'));
      const ms = maxShift(), slide = ease(seg(P, .32, .96)) * ms;
      if (!dragging) dragX *= .94;
      const target = clamp(-slide + dragX, -ms, 0);
      vx += (target - vx) * .18;
      track.style.setProperty('--tx', vx.toFixed(1) + 'px');
    } else if (narrow()) { cards.forEach(c => c.style.removeProperty('--rise')); }

    /* footer grid */
    const r3 = foot.getBoundingClientRect();
    if (r3.top < vh && r3.bottom > 0) drawGrid(reduce ? 1 : now, dt);

    requestAnimationFrame(frame);
  })(last);

  /* ---------- FAQ: one answer open at a time ---------- */
  rows.forEach((row, i) => {
    const b = $('button', row);
    b.addEventListener('click', () => {
      const open = !row.classList.contains('open');
      rows.forEach(o => { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); });
      if (open) { row.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
    });
    if (i === 0) { row.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
  });
})();

