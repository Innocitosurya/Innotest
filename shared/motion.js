/* Innotest landing — tiny motion engine (no libraries)
   - data-split="words|chars"   text enters word/char by word when its section is seen
   - .reveal                    gets .in when it enters the viewport
   - data-depth="n"             follows the mouse (parallax), n = px at the edge
   - data-speed="n"             scroll parallax, n = fraction of offset
   - data-type="text"           types itself when seen
   - data-count="n"             counts up when seen
   - M.pin(el, fn)              el is a tall wrapper with a sticky child; fn(p) gets 0..1 (eased with inertia)
   - M.drag(el)                 horizontal drag / wheel scroller with inertia
*/
(function () {
  // every page load starts at the top (no half-way restore into a pinned section); links with a #hash still jump
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) { window.scrollTo(0, 0); addEventListener('load', () => window.scrollTo(0, 0)); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const easeIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const M = { clamp, lerp, seg, ease, easeIO, reduce, pins: [], mouse: { x: 0, y: 0, tx: 0, ty: 0 }, wheelHooks: [] };

  /* Smooth scroll: Lenis, set up exactly like mayprosperi.com — default options (lerp 0.1: each frame closes 10% of the
     gap to where the wheel is aiming, wheel x1, touch stays native). Only on pages that load shared/vendor/lenis.min.js.
     It is stepped from the one frame loop below, so the scroll and every scroll-linked visual move in the same frame.
     Page scripts can add M.wheelHooks: fn({deltaY, event}) — return false to take a wheel gesture over (scroll stops). */
  if (!reduce && window.Lenis) {
    M.lenis = new Lenis({ autoRaf: false, virtualScroll: d => M.wheelHooks.every(h => h(d) !== false) });
  }

  /* split text */
  function split(el) {
    const mode = el.dataset.split || 'words';
    const nodes = [...el.childNodes];
    el.textContent = '';
    let i = 0;
    nodes.forEach(n => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(tok => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { el.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'sw';
          if (mode === 'chars') {
            [...tok].forEach(ch => { const c = document.createElement('span'); c.className = 'si'; c.style.setProperty('--i', i++); c.textContent = ch; w.appendChild(c); });
          } else { const c = document.createElement('span'); c.className = 'si'; c.style.setProperty('--i', i++); c.textContent = tok; w.appendChild(c); }
          el.appendChild(w);
        });
      } else if (n.nodeName === 'BR') { el.appendChild(n); }
      else { // keep styled inline elements (em, b, span.accent) but split their text too
        const wrap = n.cloneNode(false); el.appendChild(wrap);
        n.textContent.split(/(\s+)/).forEach(tok => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { wrap.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'sw';
          const c = document.createElement('span'); c.className = 'si'; c.style.setProperty('--i', i++); c.textContent = tok; w.appendChild(c); wrap.appendChild(w);
        });
      }
    });
    el.classList.add('split');
  }
  document.querySelectorAll('[data-split]').forEach(split);

  /* Motion (Framer Motion's vanilla build, shared/vendor/motion.js) drives entrances with springs.
     Falls back to the CSS transitions in base.css if it is missing; skipped entirely under reduced motion. */
  const MO = (!reduce && window.Motion) ? window.Motion : null;
  if (MO) document.documentElement.classList.add('mo');
  const SPRING = { type: 'spring', stiffness: 140, damping: 22, mass: 1 };
  const dly = el => (parseFloat(el.style.getPropertyValue('--d')) || 0) / 1000;
  function enter(el) {
    if (el.classList.contains('split')) {
      MO.animate(el.querySelectorAll('.si'), { y: ['110%', '0%'] }, { ...SPRING, stiffness: 170, damping: 26, delay: MO.stagger(el.dataset.split === 'chars' ? 0.016 : 0.045, { startDelay: dly(el) }) });
    } else if (el.hasAttribute('data-stagger')) {
      MO.animate([...el.children], { opacity: [0, 1], y: [36, 0] }, { ...SPRING, delay: MO.stagger(0.08, { startDelay: dly(el) }) });
    } else {
      MO.animate(el, { opacity: [0, 1], y: [26, 0] }, { ...SPRING, delay: dly(el) });
    }
  }
  M.MO = MO; M.SPRING = SPRING;

  /* reveal on enter */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      if (MO && !e.target.hasAttribute('data-repeat') && (e.target.classList.contains('reveal') || e.target.classList.contains('split') || e.target.hasAttribute('data-stagger'))) { e.target.classList.add('in-mo'); enter(e.target); }
      else e.target.classList.add('in');
      if (e.target.dataset.type != null && !e.target._typed) type(e.target);
      if (e.target.dataset.count != null && !e.target._counted) count(e.target);
      if (!e.target.hasAttribute('data-repeat')) io.unobserve(e.target);
    } else if (e.target.hasAttribute('data-repeat')) e.target.classList.remove('in');
  }), { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal,[data-split],[data-type],[data-count],[data-stagger]').forEach(el => io.observe(el));

  function type(el) {
    el._typed = true; const txt = el.dataset.type; el.textContent = ''; let k = 0;
    const d = +(el.dataset.delay || 300);
    if (reduce) { el.textContent = txt; el.classList.add('typed'); return; }
    setTimeout(function step() {
      el.textContent = txt.slice(0, ++k);
      if (k < txt.length) setTimeout(step, 28 + Math.random() * 40); else el.classList.add('typed');
    }, d);
  }
  M.type = type;
  function count(el) {
    el._counted = true; const to = +el.dataset.count; const t0 = performance.now(); const dur = 1200;
    (function f(t) { const k = clamp((t - t0) / dur); el.textContent = Math.round(ease(k) * to); if (k < 1) requestAnimationFrame(f); })(t0);
  }

  /* pinned, scroll-scrubbed sections */
  M.pin = (el, fn) => { const o = { el, fn, p: 0, t: 0 }; M.pins.push(o); return o; };
  function measure() {
    const vh = innerHeight;
    M.pins.forEach(o => { const r = o.el.getBoundingClientRect(); const total = o.el.offsetHeight - vh; o.t = total > 0 ? clamp(-r.top / total) : 0; });
  }

  /* drag scrollers */
  M.drag = el => {
    let down = false, x0 = 0, s0 = 0, v = 0, last = 0, target = el.scrollLeft;
    el.addEventListener('pointerdown', e => { down = true; x0 = e.clientX; s0 = el.scrollLeft; last = e.clientX; v = 0; el.classList.add('dragging'); el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - x0; el.scrollLeft = s0 - dx; v = e.clientX - last; last = e.clientX; });
    const up = () => { if (!down) return; down = false; el.classList.remove('dragging');
      (function glide() { v *= 0.93; el.scrollLeft -= v; if (Math.abs(v) > 0.4) requestAnimationFrame(glide); })(); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && el.dataset.wheel === 'x') { /* leave vertical scroll alone */ } }, { passive: true });
  };
  document.querySelectorAll('[data-drag]').forEach(M.drag);

  addEventListener('mousemove', e => { M.mouse.tx = (e.clientX / innerWidth) * 2 - 1; M.mouse.ty = (e.clientY / innerHeight) * 2 - 1; });

  const depthEls = [...document.querySelectorAll('[data-depth]')];
  const speedEls = [...document.querySelectorAll('[data-speed]')];

  let lastT = performance.now();
  function frame(now) {
    now = now || performance.now(); const dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    const kS = 1 - Math.exp(-dt * 9), kM = 1 - Math.exp(-dt * 4.5); // time-based smoothing: same feel at any frame rate
    if (M.lenis) M.lenis.raf(now);   // move the page first, then read it
    measure();
    const m = M.mouse; m.x = lerp(m.x, m.tx, kM); m.y = lerp(m.y, m.ty, kM);
    if (!reduce) {
      depthEls.forEach(el => { const d = +el.dataset.depth; el.style.translate = `${(m.x * d).toFixed(2)}px ${(m.y * d * .7).toFixed(2)}px`; });
      const vh = innerHeight;
      speedEls.forEach(el => { const r = el.parentElement.getBoundingClientRect(); const off = (r.top + r.height / 2 - vh / 2); el.style.transform = `translate3d(0,${(-off * +el.dataset.speed).toFixed(1)}px,0)`; });
    }
    M.pins.forEach(o => {
      // with Lenis the scroll itself is already eased, so pins follow it exactly (no second, floaty layer of easing)
      const np = (reduce || M.lenis) ? o.t : (Math.abs(o.t - o.p) < 0.0005 ? o.t : lerp(o.p, o.t, o.k ? 1 - Math.exp(-dt * o.k) : kS));
      if (Math.abs(np - o.p) > 0.0002 || o.first !== true) { o.p = np; o.first = true; o.el.style.setProperty('--p', np.toFixed(4)); o.fn && o.fn(np); }
    });
    document.documentElement.style.setProperty('--mx', m.x.toFixed(3));
    document.documentElement.style.setProperty('--my', m.y.toFixed(3));
    requestAnimationFrame(frame);
  }
  M.snap = () => { measure(); M.pins.forEach(o => { o.p = o.t; o.el.style.setProperty('--p', o.p.toFixed(4)); o.fn && o.fn(o.p); }); }; // QA helper: jump to the scrolled state
  window.M = M;
  let started = false; const start = () => { if (started) return; started = true; requestAnimationFrame(frame); };
  addEventListener('load', start); if (document.readyState === 'complete') start();

  /* nav: hide on scroll down, show on up */
  let lastY = scrollY; const nav = document.querySelector('.nav');
  addEventListener('scroll', () => { if (!nav) return; const y = scrollY; nav.classList.toggle('hide', y > lastY && y > 200); nav.classList.toggle('scrolled', y > 20); lastY = y; }, { passive: true });
})();
