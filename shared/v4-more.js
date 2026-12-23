/* Version 4 · closing sections (integrations, clients, testimonials, FAQ, footer).
   Everything is read from the scroll position each frame, so it follows Lenis' smooth scroll. */
;(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = () => innerWidth <= 1100;
  const prog = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };

  /* headings, leads and buttons rise once as their section enters */
  const rise = $$('#integrations .xh, #integrations .xlead, #clients .xh, #clients .xlead, #voices .xh, #faq .xh, #faq .xlead, #faq .xfaq-side .btn');
  rise.forEach((el, i) => { el.classList.add('xrise'); el.style.setProperty('--d', (el.matches('.xlead') ? 120 : el.matches('.btn') ? 220 : 0) + 'ms'); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
  rise.forEach(el => io.observe(el));
  /* FAQ rows stagger in */
  const rows = $$('.xqa');
  rows.forEach((r, i) => { r.classList.add('xrise'); r.style.setProperty('--d', (i * 70) + 'ms'); io.observe(r); });

  /* ---------- INTEGRATIONS: tiles dock onto the hub, lines draw, pulses run to the core ---------- */
  const xint = $('#integrations'), tiles = $$('.xtile'), wires = $$('.xwires path'), items = $$('.xint-list li');
  const svg = $('.xwires'), NS = 'http://www.w3.org/2000/svg';
  const lens = wires.map(p => { const l = p.getTotalLength(); p.style.setProperty('--len', l.toFixed(1)); return l; });
  const dots = wires.map(() => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', '4.5'); c.style.opacity = 0; svg.appendChild(c); return c; });
  const away = [[-1, -1], [1, -1], [-1, 1], [1, 1]];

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
  const cells = [];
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
      if (floor) cells.forEach(cl => {
        const z1 = 1 + (cl.r + drift) * .55, z2 = z1 + .55;
        const y1 = depthAt(z1), y2 = depthAt(z2);
        const a = Math.sin(Math.min(1, (now - cl.t) / cl.d) * Math.PI) * (cl.fail ? .7 : .5);
        cx.fillStyle = cl.fail ? `rgba(229,83,75,${a})` : `rgba(1,120,48,${a})`;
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
    if (!reduce && Math.random() < dt * .08 && cells.length < 14) cells.push({ c: Math.floor(Math.random() * COLS), r: Math.floor(Math.random() * 6), t: now, d: 1600 + Math.random() * 1400, fail: Math.random() < .15 });
    for (let i = cells.length - 1; i >= 0; i--) if (!reduce && now - cells[i].t > cells[i].d) cells.splice(i, 1);
  }
  if (reduce) for (let i = 0; i < 10; i++) cells.push({ c: (i * 7) % 26, r: i % 5, t: 0, d: 2, fail: i === 3 });

  let last = performance.now();
  (function frame(now) {
    const dt = Math.min(50, now - last) / 16.67; last = now;
    const vh = innerHeight;

    /* integrations */
    const r1 = xint.getBoundingClientRect();
    if (r1.bottom > -50 && r1.top < vh + 50) {
      const P = narrow() ? 1 : prog(xint);
      tiles.forEach((t, i) => {
        const s = narrow() ? 1 : ease(seg(P, .05 + i * .18, .2 + i * .18));
        const [ax, ay] = away[i];
        t.style.setProperty('--tx', (ax * 90 * (1 - s)).toFixed(1) + 'px');
        t.style.setProperty('--ty', (ay * 90 * (1 - s)).toFixed(1) + 'px');
        t.style.setProperty('--ts', (.72 + .28 * s).toFixed(3));
        t.style.setProperty('--to', s.toFixed(3));
        const w = narrow() ? 1 : seg(P, .12 + i * .18, .24 + i * .18);
        wires[i].style.setProperty('--p', w.toFixed(3));
        const on = w > .98;
        wires[i].classList.toggle('on', on); t.classList.toggle('on', on); items[i].classList.toggle('on', narrow() || s > .5);
        /* a pulse runs from the tool into Innotest, each line offset so they don't arrive together */
        if (on && !reduce) {
          const k = ((now / 1600) + i * .27) % 1, pt = wires[i].getPointAtLength(lens[i] * k);
          dots[i].setAttribute('cx', pt.x); dots[i].setAttribute('cy', pt.y);
          dots[i].style.opacity = Math.sin(k * Math.PI).toFixed(2);
        } else dots[i].style.opacity = 0;
      });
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

/* ---------- PHONE MENU (≤767px): toggle, Esc, close on link tap, focus kept inside ---------- */
(function () {
  const nav = document.querySelector('.nav'), btn = nav && nav.querySelector('.xmenu'), panel = document.getElementById('xnav-links');
  if (!btn || !panel) return;
  const items = () => [btn, ...panel.querySelectorAll('a')];
  const set = open => {
    nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) { nav.classList.remove('hide'); panel.querySelector('a').focus(); }
  };
  btn.addEventListener('click', () => set(!nav.classList.contains('open')));
  panel.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', e => {
    if (!nav.classList.contains('open')) return;
    if (e.key === 'Escape') { set(false); btn.focus(); return; }
    if (e.key === 'Tab') { const f = items(), i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
  });
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !nav.contains(e.target)) set(false); });
  matchMedia('(min-width:768px)').addEventListener('change', m => { if (m.matches) set(false); });
})();
