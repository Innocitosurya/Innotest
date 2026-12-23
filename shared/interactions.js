/* Innotest landing — smooth micro-interactions on every interactive element (Motion springs).
   Load after motion.js and SECTIONS_WIRE(). Skipped under prefers-reduced-motion; hover effects only on hover-capable pointers. */
(function () {
  const MO = window.Motion;
  if (!MO || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { animate, hover, press } = MO;
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const soft = { type: 'spring', stiffness: 260, damping: 24 };   // hover in/out
  const snap = { type: 'spring', stiffness: 520, damping: 30 };   // press feedback (faster than hover)
  const $ = s => [...document.querySelectorAll(s)];
  document.documentElement.classList.add('ix');

  /* 1. Buttons: lift on hover, squash on press, primary ones lean toward the cursor */
  if (!document.body.classList.contains('op')) $('.btn').forEach(b => {   // V3 (body.op) uses a calm CSS hover instead
    if (canHover) hover(b, () => { animate(b, { y: -2, scale: 1.02 }, soft); return () => animate(b, { y: 0, x: 0, scale: 1 }, soft); });
    press(b, () => { animate(b, { scale: .95 }, snap); return () => animate(b, { scale: canHover ? 1.02 : 1 }, snap); });
    if (canHover && b.classList.contains('g')) {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); animate(b, { x: (e.clientX - r.left - r.width / 2) * .18, y: -2 + (e.clientY - r.top - r.height / 2) * .22 }, soft); });
    }
  });

  /* 2. Cards: lift, and photos inside zoom gently (uses the CSS `scale` property so it stacks with scroll parallax) */
  const lift = (sel, y, zoomSel) => $(sel).forEach(c => {
    if (!canHover) return;
    hover(c, () => {
      animate(c, { y }, soft);
      const z = zoomSel && c.querySelector(zoomSel); if (z) animate(z, { '--hz': 1.06 }, soft);
      return () => { animate(c, { y: 0 }, soft); if (z) animate(z, { '--hz': 1 }, soft); };
    });
    press(c, () => { animate(c, { scale: .985 }, snap); return () => animate(c, { scale: 1 }, snap); });
  });
  lift('.mcard', -8, '.viz img');
  lift('.way', -5);
  lift('.cap', -5);
  lift('.wphoto', -4, 'img');

  /* 3. List rows: slide a little and tint (integrations, roles, FAQ questions) */
  $('.irow,.role').forEach(r => { if (canHover) hover(r, () => { animate(r, { x: 6 }, soft); return () => animate(r, { x: 0 }, soft); }); });

  /* 4. FAQ: open and close with a measured height spring instead of a jump */
  $('.qs details').forEach(d => {
    const s = d.querySelector('summary'), body = d.querySelector('p'); if (!s || !body) return;
    if (d.open) d.classList.add('on');
    s.addEventListener('click', e => {
      e.preventDefault();
      if (d.open) {
        animate(body, { height: [body.offsetHeight, 0], opacity: [1, 0] }, { type: 'spring', stiffness: 320, damping: 32 }).finished.then(() => { d.open = false; body.style.height = ''; });
        d.classList.remove('on');
      } else {
        d.open = true; d.classList.add('on'); const h = body.scrollHeight;
        animate(body, { height: [0, h], opacity: [0, 1] }, { type: 'spring', stiffness: 220, damping: 28 }).finished.then(() => { body.style.height = 'auto'; });
      }
    });
  });

  /* 5. In-page links glide to their section */
  $('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) { e.preventDefault(); return; }
    const t = document.querySelector(id); if (!t) return;
    e.preventDefault(); t.setAttribute('tabindex', '-1');
    if (window.M && M.lenis) { M.lenis.scrollTo(t, { duration: 1.1, easing: x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2), force: true, onComplete: () => t.focus({ preventScroll: true }) }); return; }
    animate(scrollY, t.getBoundingClientRect().top + scrollY - (id === '#main' ? 0 : 0), { duration: 1.1, ease: [.65, 0, .35, 1], onUpdate: v => scrollTo(0, v) }).finished.then(() => t.focus({ preventScroll: true }));
  }));

  /* 6. Hero module chips (Variation 1) and the variant switcher respond to hover */
  $('.vswitch a').forEach(a => { if (canHover) hover(a, () => { animate(a, { scale: 1.06 }, soft); return () => animate(a, { scale: 1 }, soft); }); });
  const logo = document.querySelector('.nav .logo svg');
  if (logo && canHover) hover(document.querySelector('.nav .logo'), () => { animate(logo, { rotate: -8, scale: 1.08 }, soft); return () => animate(logo, { rotate: 0, scale: 1 }, soft); });

  /* 8. Fold-to-fold transitions: each section rises in as a rounded panel that scales to full width,
        while the section it replaces sinks back and fades. Scroll-linked, so it follows the scroll exactly. */
  if (MO.scroll) {
    const folds = $('body > header.hero, body > section, main > section, body > footer').filter(el => !el.hasAttribute('data-nofold'));   // data-nofold: pinned sections that run their own scroll motion
    folds.forEach((el, i) => {
      el.classList.add('fold');
      if (i > 0) {
        el.style.transformOrigin = '50% 0';
        MO.scroll(animate(el, { scale: [.92, 1], borderTopLeftRadius: ['44px', '0px'], borderTopRightRadius: ['44px', '0px'] }, { ease: 'linear' }),
          { target: el, offset: ['start end', 'start 0.15'] });
      }
      if (i < folds.length - 1) {
        const kids = [...el.children].filter(k => !k.matches('canvas#matrix, .lens, .ring, .dot, .lchip'));
        MO.scroll(animate(kids, { y: [0, -40] }, { ease: 'linear' }),
          { target: el, offset: ['end end', 'end start'] });
      }
    });
  }

  /* 9. Section motion: every section gets its own entrance, played once when it comes into view */
  if (MO.inView) {
    const once = (sel, fn, amount = .35) => $(sel).forEach(el => { const stop = MO.inView(el, () => { fn(el); stop && stop(); }, { amount }); });
    const springIn = { type: 'spring', stiffness: 150, damping: 22 };
    // section labels decode letter by letter
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    once('.sh .mono, .cgrid .mono, .fqgrid .mono', el => {
      const final = el.textContent; let f = 0; const N = 16;
      (function step() { f++; el.textContent = final.split('').map((c, i) => c === ' ' || i < (f / N) * final.length ? c : glyphs[(Math.random() * glyphs.length) | 0]).join(''); if (f < N) setTimeout(step, 32); else el.textContent = final; })();
    }, .8);
    // "four ways": a line draws through the cards and the numbers tick up
    once('.ways', el => {
      if (!el.querySelector('.wline')) { const l = document.createElement('i'); l.className = 'wline'; el.prepend(l); animate(l, { scaleX: [0, 1] }, { duration: 1.2, ease: [.2, .75, 0, 1], delay: .2 }); }
      el.querySelectorAll('.wn').forEach((n, i) => { const to = +n.textContent; animate(0, to, { duration: .8, delay: .25 + i * .12, ease: 'easeOut', onUpdate: v => { n.textContent = String(Math.round(v)).padStart(2, '0'); } }); });
    });
    // capability icons draw themselves
    once('.caps', el => {
      el.querySelectorAll('.ci svg').forEach((svg, i) => { svg.querySelectorAll('path,rect,ellipse,circle,line,polyline').forEach(p => { p.setAttribute('pathLength', '1'); p.style.strokeDasharray = '1'; p.style.strokeDashoffset = '1'; animate(p, { strokeDashoffset: [1, 0] }, { duration: 1, delay: .25 + i * .12, ease: [.2, .75, 0, 1] }); }); });
    });
    // integration blocks drop into place, the core last
    once('.iso', el => { const b = [...el.querySelectorAll('.blk:not(.core)'), el.querySelector('.blk.core')].filter(Boolean);
      b.forEach((k, i) => animate(k, { opacity: [0, 1], translate: ['0 0 140px', '0 0 0px'] }, { ...springIn, delay: .1 + i * .12 })); });
    // module cards sweep in from the right before the side-scroll takes over
    once('#mods', el => { animate([...el.querySelectorAll('.mcard')], { x: [140, 0], opacity: [0, 1] }, { ...springIn, delay: MO.stagger(.07) }); }, .15);
    // role cards rise in one after another
    once('.acc', el => { animate([...el.children], { y: [60, 0], opacity: [0, 1] }, { ...springIn, delay: MO.stagger(.1) }); }, .2);
    // FAQ rows and footer columns
    once('.qs', el => { animate([...el.querySelectorAll('details')], { y: [24, 0], opacity: [0, 1] }, { ...springIn, delay: MO.stagger(.07) }); }, .25);
    once('footer', el => { const cols = [...el.querySelectorAll('.wrap > *')]; animate(cols, { y: [26, 0], opacity: [0, 1] }, { ...springIn, delay: MO.stagger(.08) }); }, .2);
    // the CTA panel opens from a smaller rounded window as it scrolls in
    const ctab = document.querySelector('.ctab');
    if (ctab && MO.scroll) MO.scroll(animate(ctab, { clipPath: ['inset(9% 11% round 40px)', 'inset(0% 0% round 32px)'] }, { ease: 'linear' }), { target: ctab, offset: ['start end', 'center center'] });
  }

  /* 7. Walkthrough screens tilt slightly toward the cursor */
  $('.wvis .frame').forEach(f => {
    if (!canHover) return;
    f.addEventListener('pointermove', e => { const r = f.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      animate(f, { rotateY: px * 4, rotateX: -py * 4 }, soft); });
    f.addEventListener('pointerleave', () => animate(f, { rotateY: 0, rotateX: 0 }, soft));
  });
})();
