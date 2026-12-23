/* Innotest V7 "Focus", round 4: calm SaaS.
   1. Hero (CSS only): a centred header over a soft drifting colour field, after Version 4.
   2. Features: timeline steps; a laptop sticks beside the six steps, each step's screen wipes in on a diagonal,
      opens with the module's name card, then its film; the last one breaks out to full screen.
   3. How it works: a wave that fills with the scroll.  4. Integrations: logo discs fall into a tray (Matter.js).
   5. Reviews drift a little at different speeds. */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, k) => a + (b - a) * k;
  const eOut = x => 1 - Math.pow(1 - x, 4);
  const eIO = x => (x < .5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2);

  requestAnimationFrame(() => document.body.classList.add('ready'));

  /* ---------- nav: tucks into a pill once the hero copy has scrolled away ---------- */
  (function () {
    const nav = $('.nav'); if (!nav) return;
    const on = () => nav.classList.toggle('pill', scrollY > 120);
    addEventListener('scroll', on, { passive: true }); on();
  })();

  /* ---------- menu ---------- */
  (function () {
    const nav = $('.nav'), btn = $('.menu'), panel = $('#v7-links'); if (!btn) return;
    const set = o => { nav.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); if (o) panel.querySelector('a').focus(); };
    btn.addEventListener('click', () => set(!nav.classList.contains('open')));
    panel.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', e => {
      if (!nav.classList.contains('open')) return;
      if (e.key === 'Escape') { set(false); btn.focus(); }
      if (e.key === 'Tab') { const f = [btn, ...panel.querySelectorAll('a')], i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
    document.addEventListener('click', e => { if (nav.classList.contains('open') && !nav.contains(e.target)) set(false); });
  })();

  /* ================= Scout replay (ported from Version 4, "One sentence in. A tested page out.") =================
     The real run on the Innotest sign-in page: the objective is typed, the cursor clicks Launch, then Planning,
     Authoring, Executing and Analytics, each with that stage's real screen. Here it plays by itself and loops. */
  (function () {
    const $i = id => document.getElementById(id), scr = $i('tscr'); if (!scr) return;
    const OBJ = 'Verify the Innotest sign-in page: check the email and password fields, the error messages for an empty form and an invalid email address, and the forgot password link.';
    const SC = [['Browser back from Forgot Password does not return to sign-in', 3], ['Forgot Password link opens reset page with disabled submit', 3],
      ['Invalid email address shows a validation error on sign-in', 3], ['Sign-in and forgot password pages reachable signed out', 3],
      ['Empty email field shows required message and blocks sign-in', 3], ['End-to-end sign-in form validation and forgot password journey', 1]];
    const EXP = ['Exploring · Opening https://dev.innotest.ai/', 'Exploring · Typing an invalid email address', 'Exploring · Leaving the password empty', 'Exploring · Clicking “Forgot Password?”', 'Exploring · Going back to sign in'];
    const obj = $i('tobj'), go = $i('trun'), sui = $i('tsui'), caret = sui.querySelector('.sui-caret'), tabs = [...$i('tst').children];
    const lst = $i('tlst'), time = $i('ttime'), pass = $i('tpass'), fail = $i('tfail'), done = $i('tdone'), prog = $i('tprog'), live = $i('tlive'), cur = $i('tcur'), clk = $i('tclk');
    const shots = [...scr.querySelectorAll('.tshots img')], W = [[0, .1], [.1, .32], [.32, .52], [.52, .76], [.76, 1]], HOPW = .05;
    const DUR = [5.2, 2.8, 2.0, 2.4, 1.6], HOLD = 3.2;
    const BW = 1200, fit = () => {
      const w = scr.clientWidth, h = scr.clientHeight; if (!w || !h) return;
      let k = w / BW;
      for (let n = 0; n < 3; n++) {
        sui.style.width = (w / k) + 'px'; sui.style.height = (h / k) + 'px'; sui.style.transform = `scale(${k})`;
        const need = (live.getBoundingClientRect().bottom - sui.getBoundingClientRect().top) / k + 24;
        k = Math.min(w / BW, h / need);
      }
      sui.style.width = (w / k) + 'px'; sui.style.height = (h / k) + 'px'; sui.style.transform = `scale(${k})`;
    };
    new ResizeObserver(fit).observe(scr); if (document.fonts) document.fonts.ready.then(fit);
    let lastStage = -2, lastLine = '';
    function render(p) {
      shots.forEach(im => { const k = +im.dataset.k, o = seg(p, W[k][0], W[k][0] + HOPW);
        im.style.opacity = o.toFixed(3); im.style.transform = `scale(${(1.025 - .025 * eIO(o)).toFixed(4)})`; });
      const u = seg(p, W[0][0], W[0][1]);
      const typed = Math.round(seg(u, 0, .6) * OBJ.length); if (obj.textContent.length !== typed) obj.textContent = OBJ.slice(0, typed);
      const stg = p < W[1][0] ? 0 : p < W[2][0] ? 1 : p < W[3][0] ? 2 : p < W[4][0] ? 3 : 4, running = u >= .9;
      if (stg !== lastStage) { lastStage = stg; tabs.forEach((t, k) => { t.classList.toggle('on', k === stg - 1); t.classList.toggle('done', k < stg - 1); }); }
      sui.classList.toggle('run', running);
      caret.style.opacity = u < .62 ? 1 : 0;
      go.classList.toggle('ready', u >= .6 && !running);
      const press = seg(u, .8, .84) - seg(u, .84, .9); go.classList.toggle('press', press > .2);
      const R = scr.getBoundingClientRect(), g = go.getBoundingClientRect(), gx = g.left - R.left + g.width / 2, gy = g.top - R.top + g.height / 2;
      const fly = eIO(seg(u, .62, .8)), cx = lerp(R.width * .9, gx, fly), cy = lerp(R.height * 1.02, gy, fly);
      cur.style.opacity = (seg(u, .6, .66) * (1 - seg(u, .9, .96))).toFixed(3);
      cur.style.transform = `translate(${(cx - 5).toFixed(1)}px,${(cy - 3).toFixed(1)}px) scale(${(1 - press * .18).toFixed(3)})`;
      const ring = seg(u, .83, .98); clk.style.opacity = ring > 0 && ring < 1 ? (1 - ring).toFixed(3) : 0;
      clk.style.transform = `translate(${gx.toFixed(1)}px,${gy.toFixed(1)}px) scale(${(.4 + ring * 1.3).toFixed(3)})`;
      const pl = seg(p, W[1][0], W[1][1] - .01), planned = Math.round(seg(pl, .6, 1) * SC.length);
      const tc = Math.round(seg(p, W[2][0], W[2][1] - .03) * 16), ran = seg(p, W[3][0], W[3][1] - .02) * SC.length;
      let d = 0; for (let i = 0; i < Math.floor(ran); i++) d += SC[i][1];
      const pv = Math.round(10 * d / 16); pass.textContent = pv; fail.textContent = d - pv; done.textContent = d; prog.style.transform = `scaleX(${d / 16})`;
      const secs = Math.round(169 * seg(p, W[1][0], W[3][1])); time.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
      const line = stg === 0 ? 'Starting Scout on dev.innotest.ai'
        : stg === 1 ? (pl < .6 ? EXP[Math.min(EXP.length - 1, Math.floor(pl / .6 * EXP.length))] : `Planning · ${planned} of 6 test scenarios`)
        : stg === 2 ? `Authoring · ${tc} of 16 test cases written`
        : stg === 3 ? `Executing ${Math.min(6, Math.floor(ran) + 1)} of 6 · ${SC[Math.min(5, Math.floor(ran))][0]}`
        : '2 of 6 scenarios passed · Root cause: no sign-in persona was assigned (95% confidence)';
      if (line !== lastLine) { lastLine = line; lst.textContent = line; }
    }
    // time → progress: each stage plays at its own pace, then the result holds and the replay starts again
    const TOTAL = DUR.reduce((a, b) => a + b, 0);
    const pAt = s => { let acc = 0; for (let j = 0; j < W.length; j++) { if (s < acc + DUR[j]) return W[j][0] + (W[j][1] - W[j][0]) * (s - acc) / DUR[j]; acc += DUR[j]; } return 1; };
    let on = false, clock = 0, last = 0;
    render(reduce ? 1 : 0);
    (function loop(now) {
      const dt = Math.min(.1, (now - last) / 1000); last = now;
      if (on && !reduce) { clock += dt; if (clock > TOTAL + HOLD) clock = 0; render(pAt(clock)); }
      requestAnimationFrame(loop);
    })(performance.now());
    window.__scout = { active(a) { if (a && !on) { clock = 0; fit(); } on = a; }, seek(s) { clock = s; render(pAt(s)); } };
  })();

  /* ================= 2. features: timeline steps (after annnimate "Timeline Steps") =================
     A laptop sticks beside the six steps. The scroll only decides which step you are on (the one whose text has
     passed the middle of the screen); its screen then wipes in on a diagonal on its own clock (CSS transitions), opens
     with the module's name card and then plays its film (Scout AI: the replay of a real run). After the last step the
     laptop grows until its screen fills the window: the one part tied straight to the scroll. */
  (function () {
    const sec = $('#features'); if (!sec) return;
    const steps = $$('.tstep', sec), N = steps.length, stage = $('#fpStage'), stick = $('#tlStick'), mac = $('#tMac'),
      scr = $('.scr', mac), list = $('#tsteps'), tail = $('.tl-tail', sec), tpl = $('#fIntroT');
    const WIPE = 1000, INTRO = 1800;
    const wide = () => innerWidth > 900;
    // one slide a step; the first (Scout) is already in the page
    const slides = steps.map((st, i) => {
      let sl = i === 0 ? $('.slide', stage) : null;
      if (!sl) {
        sl = document.createElement('div'); sl.className = 'slide';
        const v = document.createElement('video');
        v.className = 'lay'; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
        v.setAttribute('aria-hidden', 'true'); v.poster = st.dataset.poster; v.dataset.src = st.dataset.src;
        sl.appendChild(v); stage.appendChild(sl);
      }
      const card = tpl.content.firstElementChild.cloneNode(true);
      card.querySelector('b').textContent = $('.tname', st).textContent;
      card.querySelector('span').textContent = $('p', st).textContent;
      card.style.setProperty('--fi', INTRO + 'ms');
      sl.appendChild(card);
      const v = $('video', sl);
      // while the frame is full screen, loop the film before its own closing title so it never clashes with ours
      if (v && st.dataset.end) v.addEventListener('timeupdate', () => { if (stick.classList.contains('out') && v.currentTime > +st.dataset.end) v.currentTime = 0; });
      return { sl, card, v };
    });
    const load = i => { const v = slides[i] && slides[i].v; if (v && !v.src) { v.src = v.dataset.src; v.preload = 'auto'; } };
    let cur = -1, inView = false, timer = 0;
    function stopAll() {
      clearTimeout(timer);
      slides.forEach(o => { if (o.v) o.v.pause(); o.card.classList.remove('on'); });
      if (window.__scout) window.__scout.active(false);
    }
    // name card while the wipe lands, then the film
    function start() {
      stopAll(); if (cur < 0 || !inView) return;
      const o = slides[cur];
      const play = () => {
        o.card.classList.remove('on');
        if (o.v) { load(cur); o.v.currentTime = 0; if (!reduce) o.v.play().catch(() => {}); }
        if (window.__scout) window.__scout.active(cur === 0);
      };
      if (reduce) return play();
      o.card.classList.add('on'); timer = setTimeout(play, INTRO);
    }
    function show(i) {
      if (i === cur) return; cur = i;
      steps.forEach((st, k) => st.classList.toggle('on', k === i));
      slides.forEach((o, k) => o.sl.classList.toggle('in', k <= i));
      load(i); if (i + 1 < N) load(i + 1);
      start();
    }
    // the steps start level with the top of the laptop
    function place() {
      mac.style.transform = '';
      list.style.setProperty('--ft', wide() ? Math.max(0, (innerHeight - mac.offsetHeight) / 2) + 'px' : '');
    }
    function breakout() {
      if (!wide() || reduce) { mac.style.transform = ''; stick.classList.remove('out'); stick.style.removeProperty('--o'); stick.style.removeProperty('--e'); return; }
      const H = innerHeight, W = document.documentElement.clientWidth, t = tail.getBoundingClientRect().top;
      const p = clamp((H - t) / (H * .85));
      if (p <= 0) { if (stick.classList.contains('out')) { mac.style.transform = ''; stick.classList.remove('out'); stick.style.setProperty('--o', 0); stick.style.setProperty('--e', 0); } return; }
      mac.style.transform = '';
      const m = mac.getBoundingClientRect(), r = scr.getBoundingClientRect();
      const k = Math.min(W / r.width, H / r.height), e = eIO(p);
      const ox = r.left - m.left + r.width / 2, oy = r.top - m.top + r.height / 2;
      mac.style.transformOrigin = `${ox}px ${oy}px`;
      mac.style.transform = `translate(${((W / 2 - (r.left + r.width / 2)) * e).toFixed(1)}px,${((H / 2 - (r.top + r.height / 2)) * e).toFixed(1)}px) scale(${(1 + (k - 1) * e).toFixed(4)})`;
      stick.classList.add('out');
      stick.style.setProperty('--o', e.toFixed(3));
      stick.style.setProperty('--e', seg(p, .78, 1).toFixed(3));
    }
    function pick() {
      const line = innerHeight * (wide() ? .5 : .7); let best = 0;
      steps.forEach((st, k) => { if (st.getBoundingClientRect().top < line) best = k; });
      show(best); breakout();
    }
    new IntersectionObserver(es => es.forEach(e => {
      const was = inView; inView = e.isIntersecting;
      if (inView && !was) start();
      if (!inView) stopAll();
    }), { threshold: .1 }).observe(sec);
    addEventListener('scroll', pick, { passive: true });
    addEventListener('resize', () => { place(); pick(); });
    if (document.fonts) document.fonts.ready.then(() => { place(); pick(); });
    place(); pick();
  })();

  /* ================= how it works: a wave that fills with the scroll =================
     The path is drawn through the numbered points, so it always meets them at any width. The green
     fill follows the scroll with a little lag, like liquid finding its level; a faint highlight keeps
     flowing inside the filled part. */
  (function () {
    const wave = $('#steps'); if (!wave) return;
    const svg = $('.wsvg', wave), track = $('.wtrack', svg), fill = $('.wfill', svg), mpath = $('.wm', svg),
      sheen = $('.wsheen', svg), head = $('.whead', svg), lis = $$('.ws', wave), nodes = lis.map(li => $('.node', li));
    let L = 1, table = [], nodeLen = [], cur = 0, live = false, maxY = 0;

    function build() {
      const wr = wave.getBoundingClientRect(), W = wr.width, narrow = innerWidth <= 900;
      const pts = nodes.map(n => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2 - wr.left, r.top + r.height / 2 - wr.top]; });
      const first = pts[0], last = pts[pts.length - 1];
      const start = narrow ? [pts[1][0], first[1] - 70] : [W * .5, first[1] - 150];
      const all = [start, ...pts];
      let d = `M${start[0].toFixed(1)} ${start[1].toFixed(1)}`;
      for (let i = 1; i < all.length; i++) {
        const [x0, y0] = all[i - 1], [x1, y1] = all[i], k = (y1 - y0) * .62;
        d += ` C${x0.toFixed(1)} ${(y0 + k).toFixed(1)} ${x1.toFixed(1)} ${(y1 - k).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      }
      // the tail: flows out to the side on wide screens, settles straight down on narrow ones
      if (narrow) d += ` L${last[0].toFixed(1)} ${(last[1] + 60).toFixed(1)}`;
      else { const pad = parseFloat(getComputedStyle(document.body).getPropertyValue('--pad')) || 48;
        const out = last[0] > W / 2 ? -pad : W + pad, bend = last[0] > W / 2 ? W * .2 : W * .8;   // away from the last step's text
        d += ` C${last[0].toFixed(1)} ${(last[1] + 120).toFixed(1)} ${bend.toFixed(1)} ${(last[1] + 150).toFixed(1)} ${out.toFixed(1)} ${(last[1] + 150).toFixed(1)}`; }
      [track, fill, mpath, sheen].forEach(p => p.setAttribute('d', d));
      L = fill.getTotalLength();
      fill.style.strokeDasharray = mpath.style.strokeDasharray = `${L} ${L}`;
      table = []; const N = 360;
      for (let i = 0; i <= N; i++) { const l = L * i / N; table.push([l, fill.getPointAtLength(l).y]); }
      maxY = table[N][1];
      nodeLen = pts.map(([, y]) => lenAtY(y));
      if (reduce) cur = L;
      paint(true);
    }
    function lenAtY(y) {
      if (y <= table[0][1]) return 0;
      if (y >= maxY) return L;
      let lo = 0, hi = table.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (table[m][1] < y) lo = m; else hi = m; }
      const [l0, y0] = table[lo], [l1, y1] = table[hi];
      return l0 + (l1 - l0) * (y1 === y0 ? 1 : (y - y0) / (y1 - y0));
    }
    function paint(force) {
      const target = reduce ? L : lenAtY(innerHeight * .6 - wave.getBoundingClientRect().top);
      const next = Math.abs(target - cur) < .5 ? target : cur + (target - cur) * .085;
      if (!force && next === cur) return;
      cur = next;
      fill.style.strokeDashoffset = mpath.style.strokeDashoffset = (L - cur).toFixed(1);
      const show = cur > 2 && cur < L - 2;
      head.classList.toggle('show', show && !reduce);
      if (show) { const pt = fill.getPointAtLength(cur); head.setAttribute('cx', pt.x.toFixed(1)); head.setAttribute('cy', pt.y.toFixed(1)); }
      lis.forEach((li, i) => li.classList.toggle('on', cur >= nodeLen[i] - 3));
    }
    (function loop() { if (live) paint(false); requestAnimationFrame(loop); })();
    new IntersectionObserver(es => es.forEach(e => { live = e.isIntersecting; }), { rootMargin: '200px 0px' }).observe(wave);
    new ResizeObserver(() => build()).observe(wave);
    if (document.fonts) document.fonts.ready.then(build);
    build();
  })();

  /* ================= reviews: a slight drift at different speeds ================= */
  (function () {
    const cs = $$('.vc[data-drift]'); if (!cs.length || reduce) return;
    (function loop() {
      const vh = innerHeight;
      if (innerWidth > 900) cs.forEach(c => { const r = c.parentNode.getBoundingClientRect(); const k = clamp((vh - r.top) / (vh + r.height)) - .5; c.style.transform = `translate3d(0,${(k * c.dataset.drift * 2).toFixed(1)}px,0)`; });
      else if (cs[0].style.transform) cs.forEach(c => { c.style.transform = ''; });
      requestAnimationFrame(loop);
    })();
  })();

  /* ================= 3. integrations: falling discs ================= */
  function drop() {
    const sec = $('#tray'), pit = $('#pit'); if (!sec || !window.Matter) return;
    const { Engine, Bodies, Composite, Body, Mouse, MouseConstraint, Events } = Matter;
    const LOGOS = [
      ['https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jira/jira-original.svg', 'Jira'],
      ['https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg', 'GitHub'],
      ['https://cdn.jsdelivr.net/gh/devicons/devicon/icons/azuredevops/azuredevops-original.svg', 'Azure DevOps'],
      ['Z', 'Zephyr Scale']
    ];
    const engine = Engine.create(); engine.gravity.y = 1.15;
    let statics = [], discs = [], started = false, inView = false, W = 0, H = 0;

    function shelves() {
      Composite.remove(engine.world, statics); statics = [];
      const sr = sec.getBoundingClientRect(); W = sr.width; H = sr.height;
      const T = 200;
      statics.push(Bodies.rectangle(W / 2, H + T / 2, W * 3, T, { isStatic: true }));          // floor
      statics.push(Bodies.rectangle(-T / 2, H / 2 - 2000, T, H * 2 + 4000, { isStatic: true }));  // walls, tall enough for discs entering from above
      statics.push(Bodies.rectangle(W + T / 2, H / 2 - 2000, T, H * 2 + 4000, { isStatic: true }));
      Composite.add(engine.world, statics);
    }

    function spawn() {
      started = true;
      const small = W < 480, count = small ? 9 : 14;
      for (let i = 0; i < count; i++) {
        const d = Math.round(small ? 56 + Math.random() * 18 : 68 + Math.random() * 26), [src, name] = LOGOS[i % 4];
        const el = document.createElement('div'); el.className = 'disc' + (i % 3 === 2 ? ' gr' : ''); el.style.width = el.style.height = d + 'px'; el.style.setProperty('--d', d + 'px');
        el.innerHTML = src === 'Z' ? '<span class="zmark">Z</span>' : `<img src="${src}" alt="" draggable="false">`;
        el.title = name; pit.appendChild(el);
        const x = d / 2 + 10 + Math.random() * (W - d - 20), y = -d - Math.random() * 160 - i * 55;
        const b = Bodies.circle(x, y, d / 2, { restitution: .38, friction: .06, frictionAir: .012, density: .0018 });
        Body.setAngularVelocity(b, (Math.random() - .5) * .2);
        discs.push({ b, el, d }); Composite.add(engine.world, b);
      }
    }
    const draw = () => discs.forEach(({ b, el, d }) => { el.style.transform = `translate3d(${(b.position.x - d / 2).toFixed(1)}px,${(b.position.y - d / 2).toFixed(1)}px,0) rotate(${b.angle.toFixed(3)}rad)`; });

    shelves();
    let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { shelves(); discs.forEach(({ b, d }) => { if (b.position.x > W - d / 2) Body.setPosition(b, { x: W - d / 2 - 4, y: b.position.y - 40 }); }); }, 150); }).observe(sec);

    // grab and throw them with a mouse; touch keeps scrolling the page
    if (matchMedia('(hover:hover) and (pointer:fine)').matches && !reduce) {
      const mouse = Mouse.create(sec);
      mouse.element.removeEventListener('mousewheel', mouse.mousewheel); mouse.element.removeEventListener('DOMMouseScroll', mouse.mousewheel); mouse.element.removeEventListener('wheel', mouse.mousewheel);
      const mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: .2, damping: .1, render: { visible: false } } });
      Composite.add(engine.world, mc); sec.classList.add('grab');
      Events.on(mc, 'startdrag', () => sec.classList.add('grabbing')); Events.on(mc, 'enddrag', () => sec.classList.remove('grabbing'));
    }

    if (reduce) { spawn(); for (let i = 0; i < 700; i++) Engine.update(engine, 1000 / 60); draw(); return; }   // reduced motion: they are already resting
    new IntersectionObserver(es => { inView = es[0].isIntersecting; if (inView && !started) spawn(); }, { threshold: .35 }).observe(sec);
    let last = performance.now();
    (function loop(now) {
      const dt = Math.min(1000 / 30, now - last); last = now;
      if (inView && started) { Engine.update(engine, dt); draw(); }
      requestAnimationFrame(loop);
    })(last);
  }
  if (window.Matter) drop(); else addEventListener('load', drop);

  /* ---------- FAQ ---------- */
  (function () {
    const qs = $$('#qa .q');
    qs.forEach(q => { const b = q.querySelector('button');
      b.addEventListener('click', () => { const open = b.getAttribute('aria-expanded') !== 'true';
        qs.forEach(o => { o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded', 'false'); });
        if (open) { q.classList.add('open'); b.setAttribute('aria-expanded', 'true'); } }); });
  })();
})();
