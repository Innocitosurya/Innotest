/* Version 3 copy of V4 Orbit motion (Meet, Try, Features; no orbit hero). Needs motion.js (M) and scout-mark-3d.js (ScoutMark).
   01 hero: headline reveals → cards fade in closed → open out → orbit slowly. Hover = gentle scale-up.
   02 Meet Scout AI: words rise when seen; scroll opens the pill and Scout pops in.
   03 One sentence in: Scout falls out of the pill, hops along the steps while the laptop replays a real run. */
(function () {
  const { lerp, easeIO, seg, reduce, pin } = M;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const back = t => { const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };   // soft overshoot
  const page = document.body;
  const seen = (el, cls = 'seen', th = .35) => new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { el.classList.add(cls); o.disconnect(); } }), { threshold: th }).observe(el);
  const splitWords = el => { let i = 0; el.innerHTML = el.innerHTML.split(/<br\s*\/?>/).map(part => part.trim().split(/\s+/).map(w => `<span class="w"><span style="--i:${i++}">${w}</span></span>`).join(' ')).join('<br>'); };


  /* ---------- 02 MEET SCOUT AI ---------- */
  const PILL = {};
  (function () {
    const sec = document.getElementById('meet'), pill = sec.querySelector('[data-pill]'), img = sec.querySelector('[data-pimg]'), sub = sec.querySelector('[data-psub]');
    PILL.img = img; PILL.sec = sec;
    seen(sec, 'seen', .12);
    /* The reveal plays on its own once the section settles in view (about 2 s), and rewinds when you
       scroll back above it, so a slow scroll never leaves the pill half open. */
    const o = pin(sec, null); let q = 0, lt = performance.now();
    const draw = p => {
      const fs = parseFloat(getComputedStyle(pill.parentElement).fontSize);
      const op = easeIO(seg(p, 0, .5));
      pill.style.width = (op * 2.15 * fs) + 'px';
      img.style.setProperty('--ps', (.5 + .5 * back(seg(p, .22, .6))).toFixed(3));
      img.style.setProperty('--po', ease(seg(p, .2, .38)).toFixed(3));
      if (!sub) return; const sb = ease(seg(p, .6, .9)); sub.style.opacity = sb; sub.style.transform = `translateY(${((1 - sb) * 16).toFixed(1)}px)`;
    };
    draw(0);
    (function tick(now) {
      const dt = Math.min(.25, (now - lt) / 1000); lt = now;
      const r = sec.getBoundingClientRect(), want = r.top < innerHeight * .25 && r.bottom > innerHeight * .4 ? 1 : (r.top > innerHeight * .6 ? 0 : (o.t > 0 ? 1 : q > .5 ? 1 : 0));
      if (q !== want) { q = reduce ? want : (want > q ? Math.min(1, q + dt / 2) : Math.max(0, q - dt / 1)); draw(q); }
      requestAnimationFrame(tick);
    })(lt);
  })();

  /* ---------- 03 ONE SENTENCE IN ---------- */
  (function () {
    const sec = document.getElementById('try'), cv = document.getElementById('scoutfly'); if (!sec || !cv || !window.ScoutMark) return;
    splitWords(sec.querySelector('.tsplit')); seen(sec, 'seen', .05);
    const OBJ = 'Verify the Innotest sign-in page: check the email and password fields, the error messages for an empty form and an invalid email address, and the forgot password link.';
    const SC = [['Browser back from Forgot Password does not return to sign-in', 3, '1m 00s', 1], ['Forgot Password link opens reset page with disabled submit', 3, '46s', 1],
      ['Invalid email address shows a validation error on sign-in', 3, '35s', 0], ['Sign-in and forgot password pages reachable signed out', 3, '24s', 0],
      ['Empty email field shows required message and blocks sign-in', 3, '2s', 0], ['End-to-end sign-in form validation and forgot password journey', 1, '1s', 0]];
    const $ = id => document.getElementById(id);
    const obj = $('tobj'), go = $('trun'), sui = $('tsui'), scr = $('tscr'), caret = sui.querySelector('.sui-caret');
    const steps = [...$('tsteps').children], tabs = [...$('tst').children];
    const lst = $('tlst'), time = $('ttime'), pass = $('tpass'), fail = $('tfail'), done = $('tdone'), prog = $('tprog');
    // the prompt screen is drawn at 1200px wide and scaled to the laptop
    // fit both ways: scale so the whole screen, down to the status strip, sits inside the laptop
    const BW = 1200, live = $('tlive'), fit = () => {
      const w = scr.clientWidth, h = scr.clientHeight; if (!w || !h) return;
      let k = w / BW;
      for (let n = 0; n < 3; n++) {
        sui.style.width = (w / k) + 'px'; sui.style.height = (h / k) + 'px'; sui.style.transform = `scale(${k})`;
        const need = (live.getBoundingClientRect().bottom - sui.getBoundingClientRect().top) / k + 24;   // screen height the content needs, in its own px
        k = Math.min(w / BW, h / need);
      }
      sui.style.width = (w / k) + 'px'; sui.style.height = (h / k) + 'px'; sui.style.transform = `scale(${k})`;
    };
    fit(); addEventListener('resize', fit); if (document.fonts) document.fonts.ready.then(fit);
    /* five steps, one per label: 01 you describe it (plays on its own once Scout lands: typing, then the cursor clicks Launch),
       then Scout's own stages as the product names them: Planning, Authoring, Executing, Analytics */
    const W = [[0, .1], [.1, .32], [.32, .52], [.52, .76], [.76, 1]];
    const cur = $('tcur'), clk = $('tclk');
    // what Scout did on the sign-in page, in order (from the real run)
    const EXP = ['Exploring · Opening https://dev.innotest.ai/', 'Exploring · Typing an invalid email address', 'Exploring · Leaving the password empty', 'Exploring · Clicking “Forgot Password?”', 'Exploring · Going back to sign in'];
    let lastStage = -2, lastLine = '';
    const shots = [...document.querySelectorAll('#tshots img')], HOPW = .05;   // HOPW: the part of each step's window Scout spends hopping
    function render(p) {
      // the screen for stage k fades in exactly while Scout is in the air between the step labels, both ways
      shots.forEach(im => { const k = +im.dataset.k, o = seg(p, W[k][0], W[k][0] + HOPW);
        im.style.opacity = o.toFixed(3); im.style.transform = `scale(${(1.025 - .025 * easeIO(o)).toFixed(4)})`; });
      const u = seg(p, W[0][0], W[0][1]);                           // 01: type, cursor flies in, clicks Launch, the run starts
      const typed = Math.round(seg(u, 0, .6) * OBJ.length); if (obj.textContent.length !== typed) obj.textContent = OBJ.slice(0, typed);
      const stg = p < W[1][0] ? 0 : p < W[2][0] ? 1 : p < W[3][0] ? 2 : p < W[4][0] ? 3 : 4, running = u >= .9;
      if (stg !== lastStage) { lastStage = stg;
        steps.forEach((l, k) => { l.classList.toggle('on', k === stg); l.classList.toggle('done', k < stg); });
        tabs.forEach((t, k) => { t.classList.toggle('on', k === stg - 1); t.classList.toggle('done', k < stg - 1); }); }
      sui.classList.toggle('run', running);
      caret.style.opacity = u < .62 ? 1 : 0;
      go.classList.toggle('ready', u >= .6 && !running);
      const press = seg(u, .8, .84) - seg(u, .84, .9); go.classList.toggle('press', press > .2);
      // the cursor: from the lower right of the screen to the Launch button
      const R = scr.getBoundingClientRect(), g = go.getBoundingClientRect(), gx = g.left - R.left + g.width / 2, gy = g.top - R.top + g.height / 2;
      const fly = easeIO(seg(u, .62, .8)), cx = lerp(R.width * .9, gx, fly), cy = lerp(R.height * 1.02, gy, fly);
      cur.style.opacity = (seg(u, .6, .66) * (1 - seg(u, .9, .96))).toFixed(3);
      cur.style.transform = `translate(${(cx - 5).toFixed(1)}px,${(cy - 3).toFixed(1)}px) scale(${(1 - press * .18).toFixed(3)})`;
      const ring = seg(u, .83, .98); clk.style.opacity = ring > 0 && ring < 1 ? (1 - ring).toFixed(3) : 0;
      clk.style.transform = `translate(${gx.toFixed(1)}px,${gy.toFixed(1)}px) scale(${(.4 + ring * 1.3).toFixed(3)})`;
      // planning finds the six scenarios, authoring writes 16 test cases, executing runs them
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
    /* Step playback: scrolling into a step plays that whole step on its own, at a steady pace,
       so a slow scroll never leaves the replay half-way. A fast scroll catches up faster. */
    const DUR = [5.2, 2.8, 2.0, 2.4, 1.6];                           // seconds per step: describe + Launch, planning, authoring, executing, analytics
    const win = p => { for (let j = 0; j < W.length; j++) if (p < W[j][1]) return j; return W.length - 1; };
    const po = pin(sec, null);
    let pinP = 0, vel = 0, lastT = performance.now(); render(0);
    (function play(now) {
      const dt = Math.min(.25, (now - lastT) / 1000); lastT = now;   // time-based, so slow frames don't slow the replay
      const raw = po.t, j = win(raw);
      const target = sec.getBoundingClientRect().top > 2 ? 0 : (j === W.length - 1 ? 1 : W[j][1] - .002);   // typing starts as soon as the section settles
      if (Math.abs(target - pinP) > .0005) {
        // base pace of the step it is in; further behind = gently faster (up to 3x), easing out at the end
        const jd = win(pinP), len = W[jd][1] - W[jd][0], gap = Math.abs(target - pinP);
        const want = len / DUR[jd] * (1 + 2 * ease(clamp(gap / len - .9, 0, 1.5) / 1.5)) * (target < pinP ? 2 : 1);
        vel = lerp(vel, want, 1 - Math.exp(-dt * 5));
        const v = Math.min(vel, Math.max(gap * 4, len / DUR[jd] * .35));
        pinP = reduce ? target : (target > pinP ? Math.min(target, pinP + v * dt) : Math.max(target, pinP - v * dt));
        render(pinP);
      } else vel = 0;
      requestAnimationFrame(play);
    })(lastT);

    // the flying Scout
    const size = () => innerWidth < 600 ? Math.max(76, Math.min(96, innerWidth * .24)) : innerWidth <= 1100 ? 116 : Math.max(130, Math.min(180, innerWidth * .12));   // smaller Scout on tablets and phones, so it fits on the step labels
    const mk = ScoutMark(cv, { transparent: true, zoom: 1.1, dpr: Math.min(2, devicePixelRatio || 1) }); mk.st.bob = 0;
    const center = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; };
    const bump = (t, a, b) => { const m = (a + b) / 2; return t <= a || t >= b ? 0 : (t < m ? (t - a) / (m - a) : (b - t) / (b - m)); };
    /* 04 features: after the replay, Scout falls from "Explains failures" into each feature's text, standing on
       its label. The fall is tied to scroll (smoothed), so it glides exactly as fast as you scroll, both ways. */
    const frows = [...document.querySelectorAll('.frow')], flab = frows.map(r => r.querySelector('.flab'));
    const fland = (i, S) => { const r = flab[i].getBoundingClientRect(); return { x: r.left + S * .42, y: r.top - S * .5 }; };
    let sm = scrollY, fLast = performance.now();
    (function loop(now) {
      const S = size(); cv.style.width = S + 'px'; cv.style.height = S * .84 + 'px';
      const meet = PILL.sec, sy = scrollY, vh = innerHeight;
      const fdt = Math.min(.1, (now - fLast) / 1000); fLast = now;
      sm = reduce || M.lenis || Math.abs(sy - sm) > vh * 3 ? sy : lerp(sm, sy, 1 - Math.exp(-fdt * 10));   // feature falls: Lenis already eases the scroll; without it, smooth here
      const Y0 = meet.offsetTop + meet.offsetHeight - vh, T0 = sec.offsetTop;
      let x, y, spin = 0, roll = 0, sx = 1, syy = 1, vis = 1;
      const land = k => { const c = center(steps[k]); return { x: c.x, y: c.y - S * .2 }; };
      if (sy <= Y0 + 1) { vis = 0; PILL.img.style.visibility = 'visible'; }
      else {
        PILL.img.style.visibility = 'hidden';
        if (sy < T0) {
          const t = clamp((sy - Y0) / (T0 - Y0));
          const r = PILL.img.getBoundingClientRect(), a = { x: r.left + r.width / 2, y: r.top + r.height / 2 }, b = land(0);
          const hop = Math.sin(Math.min(t * 3, 1) * Math.PI) * 50 * (1 - t);
          x = lerp(a.x, b.x, easeIO(t)); y = lerp(a.y, b.y, easeIO(t)) - hop;
          spin = Math.sin(t * Math.PI) * 1.1; roll = Math.sin(t * Math.PI) * -8;
          const sq = bump(t, .9, 1); syy = 1 - sq * .14; sx = 1 + sq * .1;
        } else {
          // Scout hops to the next step label at the start of each step's window, then stands on it
          const p = pinP, j = win(p), st = j, HOP = .05;
          const from = land(Math.max(0, st - 1)), to = land(st), into = p - W[j][0];
          if (st >= 1 && into < HOP) {
            const t = clamp(into / HOP), crouch = bump(t, 0, .22);
            x = lerp(from.x, to.x, easeIO(t)); y = lerp(from.y, to.y, t) - Math.sin(t * Math.PI) * 110;
            spin = Math.sin(t * Math.PI) * .8; roll = Math.sin(t * Math.PI) * 8;
            syy = 1 - crouch * .14 + Math.sin(t * Math.PI) * .05; sx = 1 + crouch * .1 - Math.sin(t * Math.PI) * .03;
          } else {
            x = to.x; y = to.y;
            const sq = st >= 1 ? bump(clamp((into - HOP) / .025), 0, 1) : 0; syy = 1 - sq * .12; sx = 1 + sq * .09;
            y += Math.sin(now / 650) * 3;
          }
        }
        // row k's fall runs over the last 45% of a screen of scroll before its label reaches mid-screen
        if (frows.length) {
          const D = vh * .45; let k = -1, t = 0;
          for (let i = 0; i < frows.length; i++) {
            const Yi = flab[i].getBoundingClientRect().top + sy - vh * .5;
            if (sm >= Yi) { k = i; t = 1; } else { if (sm > Yi - D) { k = i; t = (sm - (Yi - D)) / D; } break; }
          }
          if (k >= 0) {
            const b = fland(k, S), a = k === 0 ? { x, y } : fland(k - 1, S);
            if (t >= 1) { x = b.x; y = b.y + Math.sin(now / 650) * 3; spin = 0; roll = 0; syy = 1; sx = 1; }
            else {
              const dir = b.x > a.x ? 1 : -1, arc = Math.sin(t * Math.PI), sq = bump(t, .86, 1) + bump(t, 0, .1) * .6;
              x = lerp(a.x, b.x, easeIO(t)); y = lerp(a.y, b.y, t * t * (3 - 2 * t)) - arc * 80;
              spin = arc * 1.1 * dir; roll = arc * 9 * dir; syy = 1 - sq * .13 + arc * .04; sx = 1 + sq * .1 - arc * .03;
            }
          }
        }
      }
      cv.style.opacity = vis;
      if (vis) {
        cv.style.transformOrigin = '50% 90%';
        cv.style.transform = `translate3d(${(x - S / 2).toFixed(1)}px,${(y - S * .42).toFixed(1)}px,0) rotate(${roll.toFixed(2)}deg) scale(${sx.toFixed(3)},${syy.toFixed(3)})`;
        mk.st.spin = spin; mk.st.t = now / 1000; mk.draw();
      }
      requestAnimationFrame(loop);
    })(performance.now());
  })();
  /* ---------- 04 FEATURES ----------
     Words rise, each row eases in as it comes up, and the product window drifts a little against its backdrop. */
  (function () {
    const sec = document.getElementById('features'); if (!sec) return;
    splitWords(sec.querySelector('.fsplit')); seen(sec, 'seen', .15);
    const rows = [...sec.querySelectorAll('.frow')], wins = rows.map(r => r.querySelector('.fwin')).filter(Boolean);   // frames with a demo video have no .fwin
    rows.forEach(r => seen(r, 'in', .22));
    if (reduce) return;
    (function par() {
      const vh = innerHeight;
      wins.forEach(w => { const r = w.parentElement.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
        const k = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1); w.style.setProperty('--py', (k * 26).toFixed(1) + 'px'); });
      requestAnimationFrame(par);
    })();
  })();

  /* ---------- SMOOTH SCROLL ----------
     The page scrolls through Lenis (motion.js, same settings as mayprosperi.com).
     Between the end of Meet Scout AI and the replay there is one stop: if you stop scrolling part-way,
     the page eases on to the next stop in the direction you were going, so Scout always lands on
     "Explores the page". In-page links glide too. Keyboard, scrollbar and touch stay native. */
  (function () {
    const L = M.lenis; if (!L) return;
    const meet = document.getElementById('meet'), tr = document.getElementById('try');
    let dir = 1, lastIn = performance.now(), settling = false;
    const zone = () => [meet.offsetTop + meet.offsetHeight - innerHeight, tr.offsetTop];
    M.wheelHooks.push(({ deltaY, event }) => { if (event.type.includes('wheel') && deltaY) { dir = Math.sign(deltaY); lastIn = performance.now(); settling = false; } return true; });
    L.on('scroll', l => { if (settling) return; lastIn = performance.now(); if (l.direction) dir = l.direction; });   // touch, keys and scrollbar count as scrolling too
    (function step(now) {
      if (!settling && !L.isTouching && now - lastIn > 160) {   // the page has been still for a moment
        const [a, b] = zone(), y = L.targetScroll;
        if (y > a + 2 && y < b - 2) { settling = true; L.scrollTo(dir > 0 ? b : a, { onComplete: () => { settling = false; } }); }
      }
      requestAnimationFrame(step);
    })(performance.now());
  })();
})();

/* module demo videos: autoplay from the start as each row enters the view, pause when it leaves;
   keep the poster under reduced motion */
;(() => {
  const vids = [...document.querySelectorAll('video.fvid')];
  if (!vids.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const on = new Set();
  const start = v => { const p = v.play(); if (p) p.catch(() => {}); };
  vids.forEach(v => { v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.addEventListener('canplay', () => { if (on.has(v) && v.paused) start(v); }); });
  const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target;
    if (e.isIntersecting && e.intersectionRatio >= .25) { if (!on.has(v)) { on.add(v); v.currentTime = 0; } start(v); }
    else if (on.has(v)) { on.delete(v); v.pause(); } }), { threshold: [0, .25, .5] });
  vids.forEach(v => io.observe(v));
})();
