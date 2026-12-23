/* Version 3 (restructured): hero wave, word reveal, team, entrances. Meet, Try and Features run from orbit3.js (V4 motion). */
(function () {
  const { seg, easeIO, lerp, pin } = M;
  const MO = (!M.reduce && window.Motion) ? window.Motion : null;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- 01 HERO ---------- */
  const hero = document.getElementById('fhero'), silk = Silk(document.getElementById('silk'));
  /* the first white panel that slides over the pinned hero (the metrics, then the word reveal follows it) */
  const CUR = document.querySelector('.hstack > .curtain') || document.getElementById('story');
  const cards = [...document.querySelectorAll('#trail .tcard')], pills = [...document.querySelectorAll('#fsteps span')];
  const hint = document.getElementById('fhint'), letters = [...document.querySelectorAll('#wordmark span')];
  const touch = matchMedia('(hover: none)').matches;
  const P = { x: innerWidth / 2, y: innerHeight / 2, vx: 0, active: false, step: 0, over: false };
  const C = cards.map(() => ({ x: innerWidth / 2, y: innerHeight / 2, o: 0, s: .8, r: 0 }));
  let lastMove = 0, firstMove = false;
  const setStep = i => { if (i === P.step) return; P.step = i; pills.forEach((p, k) => p.classList.toggle('on', k === i)); };
  // no hover interaction on the hero: the wave simply flows
  // wordmark letters rise in on load
  if (MO && letters.length) MO.animate(letters, { y: ['105%', '0%'] }, { type: 'spring', stiffness: 120, damping: 20, delay: MO.stagger(.06, { startDelay: .35 }) });

  let last = performance.now(); const t0 = last;
  (function loop(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (CUR.getBoundingClientRect().top > -2) {   // the hero is pinned behind the curtain until it fully covers it
      const W = hero.clientWidth, H = hero.clientHeight;
      silk.st.t = M.reduce ? 2 : (now - t0) / 1000;
      silk.st.mx = lerp(silk.st.mx, P.active ? (P.x / W) * 2 - 1 : 0, .05); silk.st.my = lerp(silk.st.my, P.active ? (P.y / H) * 2 - 1 : 0, .05);
      silk.st.hover = lerp(silk.st.hover, P.active ? 1 : 0, .04); silk.st.energy = lerp(silk.st.energy, now - lastMove < 120 ? 1 : 0, .05);
      silk.draw();
      // scrolling away: the wordmark letters drift apart and rise
      const sy = clamp(scrollY / innerHeight);
      if (!M.reduce) letters.forEach((l, i) => { l.style.translate = `${((i - 3.5) * sy * 34).toFixed(1)}px ${(-sy * (60 + Math.abs(i - 3.5) * 14)).toFixed(1)}px`; });
    }
    requestAnimationFrame(loop);
  })(last);


  /* ---------- 02 CURTAIN + WORD REVEAL ----------
     The hero stays pinned. A white panel (#story) slides up over it: the hero copy drifts up slower than the
     scroll, shrinks a little and fades (parallax), the panel's top corners flatten as it covers the screen.
     The panel then holds while the sentence lights up word by word with the scroll. */
  (function () {
    const st = document.getElementById('story'), el = document.getElementById('wreveal'), bar = document.getElementById('wbar');
    const hc = hero.querySelector('.fh-center'), hf = hero.querySelector('.fh-foot');
    const green = /^(Scout|real|browser|root|cause|fix)/i;
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span${green.test(w) ? ' class="g"' : ''}>${w}</span>`).join(' ');
    const words = [...el.children];
    let lastN = -1;
    (function upd() {
      const r = CUR.getBoundingClientRect(), rs = st.getBoundingClientRect(), vh = innerHeight;
      const enter = M.reduce ? 1 : clamp(1 - r.top / vh);                       // 0: panel below the fold · 1: panel covers the screen
      const P = M.reduce ? 1 : clamp((vh - rs.top) / Math.max(1, rs.height));   // the sentence's own journey, entry + hold
      if (!M.reduce && r.top > -vh) {
        const e = easeIO(enter);
        hc.style.transform = `translate3d(0,${(-e * vh * .16).toFixed(1)}px,0) scale(${(1 - e * .08).toFixed(4)})`;
        hc.style.opacity = (1 - seg(enter, .15, .85)).toFixed(3);
        hc.style.filter = `blur(${(seg(enter, .35, 1) * 8).toFixed(1)}px)`;
        if (hf) hf.style.opacity = (1 - seg(enter, 0, .35)).toFixed(3);
        CUR.style.setProperty('--r', ((1 - e) * 48).toFixed(1) + 'px');
        if (CUR === st) el.style.transform = `translate3d(0,${((1 - e) * 90).toFixed(1)}px,0)`;
      }
      const q = M.reduce ? 1 : seg(P, .3, .88), n = Math.round(q * words.length);
      if (n !== lastN) { words.forEach((w, i) => w.classList.toggle('on', i < n)); lastN = n; }
      if (bar) bar.style.transform = `scaleX(${q.toFixed(3)})`;
      requestAnimationFrame(upd);
    })();
  })();

  /* ---------- 09 TEAM: reveal on hover, and on its own after a while ---------- */
  (function () {
    const acc = document.getElementById('acc'); const cs = [...acc.querySelectorAll('.acard')]; const D = 4.5;
    let cur = 0, hold = false, live = false, el = 0;
    const set = i => { if (i === cur) return; cur = i; el = 0;
      cs.forEach((c, k) => { const on = k === i; c.classList.toggle('on', on); c.setAttribute('aria-selected', on); c.querySelector('.atimer i').style.transform = 'scaleX(0)'; });
      if (MO) MO.animate(cs[i].querySelector('.abody').children, { opacity: [0, 1], y: [18, 0] }, { type: 'spring', stiffness: 220, damping: 26, delay: MO.stagger(.06, { startDelay: .2 }) }); };
    cs.forEach((c, i) => {
      c.addEventListener('pointerenter', () => { hold = true; set(i); });
      c.addEventListener('pointerleave', () => { hold = false; });
      c.addEventListener('focus', () => set(i)); c.addEventListener('click', () => set(i));
      c.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); cs[(i + 1) % cs.length].focus(); } if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); cs[(i + cs.length - 1) % cs.length].focus(); } });
    });
    new IntersectionObserver(es => es.forEach(e => { live = e.isIntersecting; }), { threshold: .35 }).observe(acc);
    let lt = performance.now();
    (function tick(now) { const dt = (now - lt) / 1000; lt = now;
      if (live && !hold && !M.reduce) { el += dt; if (el >= D) set((cur + 1) % cs.length); }
      cs[cur].querySelector('.atimer i').style.transform = `scaleX(${clamp(el / D)})`;
      requestAnimationFrame(tick); })(lt);
  })();

  /* ---------- section entrances ---------- */
  if (MO && MO.inView) {
    const once = (sel, fn, amount = .3) => document.querySelectorAll(sel).forEach(el => { const stop = MO.inView(el, () => { fn(el); stop && stop(); }, { amount }); });
    const sp = { type: 'spring', stiffness: 150, damping: 22 };
    once('.mgrid3', el => { el.querySelectorAll('.mi').forEach((m, i) => MO.animate(m, { clipPath: ['inset(100% 0 0 0 round 18px)', 'inset(0% 0 0 0 round 18px)'] }, { duration: 1.1, ease: [.2, .75, 0, 1], delay: .1 + i * .08 })); }, .15);
    once('.stmt p', el => MO.animate(el, { opacity: [0, 1], filter: ['blur(10px)', 'blur(0px)'], y: [30, 0] }, { duration: 1.1, ease: [.2, .75, 0, 1] }), .5);
  }
})();

/* module demo videos: play only while on screen (saves battery and keeps the loop in sync with what you see) */
(() => {
  const vids = [...document.querySelectorAll('video.demo')]; if (!vids.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;                                   // reduced motion: keep the poster frame
  const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target;
    if (e.isIntersecting) { v.play().catch(() => {}); } else v.pause(); }), { threshold: .35 });
  vids.forEach(v => io.observe(v));
})();
