/* Innotest V5 "Inspector"
   1. Hero: each box draws its outline, shows its real size, then its content fills in (after the Framer product film).
      Then Scout checks the hero. The numbers are measured live on this page: text contrast from the computed colours,
      the image's alt text from the DOM. The primary button starts pale on purpose, fails, and is fixed in view.
   2. How it works: a scroll-scrubbed film of one real Scout run, a highlight box follows the key part of each screen.
   3. Modules play their videos in view, integrations draw their wires, quotes scroll, FAQ opens one at a time. */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- menu (phones) ---------- */
  (function () {
    const nav = $('.nav'), btn = $('.menu'), panel = $('#v5-links'); if (!btn) return;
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

  /* ---------- contrast, measured ---------- */
  const rgb = s => (s.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const fmt = r => (Math.floor(r * 10) / 10).toFixed(1) + ':1';

  /* ---------- 01 hero build + check ---------- */
  const hero = $('#hero'), boxes = $$('.ib', hero), cur = $('#cursor'), verdict = $('#verdict'), vText = $('#verdictText'), cta = $('#heroCta');
  const TAG = { eyebrow: 'span', h1: 'h1', p: 'p', buttons: 'div', img: 'figure' };
  boxes.forEach(b => { b.insertAdjacentHTML('beforeend', '<i class="hd tl" aria-hidden="true"></i><i class="hd tr" aria-hidden="true"></i><i class="hd bl" aria-hidden="true"></i><i class="hd br" aria-hidden="true"></i><span class="lb" aria-hidden="true"></span>'); });
  const lb = b => b.querySelector('.lb');
  const size = b => { const r = b.getBoundingClientRect(); return `${TAG[b.dataset.ib]} · ${Math.round(r.width)} × ${Math.round(r.height)}`; };
  const moveCur = (b, fast) => {
    const h = hero.getBoundingClientRect(), r = b.getBoundingClientRect();
    const x = Math.min(r.right - h.left - 6, h.width - 30), y = Math.min(r.top - h.top + Math.min(r.height, 120) * .5, h.height - 30);
    cur.style.transition = fast ? 'none' : 'transform .65s cubic-bezier(.65,0,.35,1), opacity .3s';
    cur.style.transform = `translate(${x}px,${y}px)`;
  };
  function checks() {
    const out = [];
    boxes.filter(b => b.dataset.check).forEach(b => {
      const k = b.dataset.check;
      if (k === 'contrast') { const cs = getComputedStyle(b); out.push({ b, ok: ratio(rgb(cs.color), [255, 255, 255]) >= 4.5, text: r => `Contrast ${fmt(r)}`, r: ratio(rgb(cs.color), [255, 255, 255]) }); }
      if (k === 'button') { const cs = getComputedStyle(cta); const r = ratio(rgb(cs.color), rgb(cs.backgroundColor)); out.push({ b, ok: r >= 4.5, r, button: true }); }
      if (k === 'alt') { const img = b.querySelector('img'); out.push({ b, ok: !!(img && img.alt.trim().length > 10), alt: true }); }
    });
    return out;
  }
  let runId = 0;
  async function play() {
    const id = ++runId, live = () => id === runId;
    verdict.classList.remove('on');
    if (reduce) { verdict.classList.add('on'); return; }
    document.body.classList.add('building');
    cta.classList.add('pale');
    boxes.forEach(b => { b.classList.remove('sel', 'fail', 'done'); b.classList.add('wait'); });
    await sleep(500); if (!live()) return;
    moveCur(boxes[0], true); await sleep(30); cur.style.opacity = 1;
    /* build: draw, measure, fill */
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i]; moveCur(b); await sleep(560); if (!live()) return;
      if (i) boxes[i - 1].classList.remove('sel');
      lb(b).textContent = size(b); b.classList.add('sel');
      await sleep(420); if (!live()) return;
      b.classList.remove('wait');
      await sleep(380); if (!live()) return;
    }
    boxes[boxes.length - 1].classList.remove('sel');
    cur.style.opacity = 0;
    await sleep(500); if (!live()) return;
    /* check: Scout reads every checkable box */
    const list = checks();
    for (const c of list) { lb(c.b).textContent = 'Checking…'; c.b.classList.add('sel'); await sleep(140); }
    await sleep(700); if (!live()) return;
    let fixed = 0;
    for (const c of list) {
      if (c.alt) lb(c.b).textContent = '✓ Alt text present';
      else if (c.button && !c.ok) {
        c.b.classList.add('fail'); lb(c.b).textContent = `✗ Contrast ${fmt(c.r)} · needs 4.5:1`;
        await sleep(1500); if (!live()) return;
        lb(c.b).textContent = 'Applying fix…'; cta.classList.remove('pale');
        await sleep(700); if (!live()) return;
        const cs = getComputedStyle(cta), r = ratio(rgb(cs.color), rgb(cs.backgroundColor));
        c.b.classList.remove('fail'); lb(c.b).textContent = `✓ Contrast ${fmt(r)} · fixed`; fixed++;
      } else lb(c.b).textContent = (c.ok ? '✓ ' : '✗ ') + (c.button ? `Contrast ${fmt(c.r)}` : c.text(c.r));
      await sleep(320); if (!live()) return;
    }
    await sleep(1600); if (!live()) return;
    list.forEach(c => c.b.classList.add('done'));
    await sleep(650); if (!live()) return;
    boxes.forEach(b => b.classList.remove('sel', 'done'));
    document.body.classList.remove('building');
    vText.textContent = `Scout checked this hero: ${list.length} of ${list.length} checks passed` + (fixed ? `, ${fixed} fixed` : '');
    verdict.classList.add('on');
  }
  $('#replay').addEventListener('click', () => { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); if (window.M && M.lenis) M.lenis.scrollTo(0); play(); });
  const go = () => (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(play, 150));
  if (document.readyState === 'complete') go(); else addEventListener('load', go);

  /* hero window lifts flat as you start to scroll */
  const hwin = $('.hwin');
  (function tilt() { if (!reduce) hwin.style.setProperty('--tilt', clamp(1 - scrollY / (innerHeight * .55)).toFixed(3)); requestAnimationFrame(tilt); })();

  /* ---------- 04 how it works ---------- */
  (function () {
    const sec = $('#how'); if (!sec || !window.M) return;
    const imgs = $$('.fscreens img', sec), chaps = $$('#chaps li'), hl = $('#hl'), hlT = $('#hlT'), bars = $$('#sbar i'), tm = $('#stime'), mcap = $('#mcap');
    const HL = [[26, 40, 52.1, 51.9, 'One-sentence objective'], [5.3, 30.8, 28, 63, '6 scenarios generated'], [34.7, 34.7, 62.6, 61, '16 test cases, readable steps'],
      [5, 42.5, 26, 7.5, '10 passed · 6 failed'], [37.1, 55, 30, 33, '33% scenario pass rate']];
    const CAP = chaps.map(li => `<b>${li.querySelector('strong').textContent}</b> · ${li.querySelector('span').lastChild.textContent}`);
    let last = -1;
    const set = k => {
      imgs.forEach((im, i) => im.classList.toggle('on', i === k));
      chaps.forEach((li, i) => { li.classList.toggle('on', i === k); li.classList.toggle('done', i < k); });
      const [l, t, w, h, txt] = HL[k]; hl.style.cssText = `--l:${l}%;--t:${t}%;--w:${w}%;--h:${h}%`; hl.classList.toggle('below', t < 12); hlT.textContent = txt;
      if (mcap) mcap.innerHTML = CAP[k];
    };
    set(0);
    M.pin(sec, p => {
      const q = clamp(p * 1.04) * 5, k = Math.min(4, Math.floor(q));
      if (k !== last) { last = k; set(k); }
      bars.forEach((b, i) => b.style.setProperty('--w', clamp(q - i).toFixed(3)));
      const s = Math.round(clamp(p * 1.04) * 169); tm.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    });
  })();

  /* ---------- 05 module videos play only in view ---------- */
  if (!reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }), { threshold: .35 });
    $$('.tile video').forEach(v => io.observe(v));
  }

  /* ---------- 06 integration wires ---------- */
  (function () {
    const board = $('#board'), svg = $('#wires'); if (!board) return;
    const hub = $('.hub', board), cards = $$('.icard', board), NS = 'http://www.w3.org/2000/svg';
    const draw = () => {
      if (getComputedStyle(svg).display === 'none') return;
      const B = board.getBoundingClientRect(), H = hub.getBoundingClientRect(); let html = '';
      cards.forEach((c, i) => {
        const r = c.getBoundingClientRect(), left = c.dataset.side === 'l';
        const x1 = (left ? r.right : r.left) - B.left, y1 = r.top + r.height / 2 - B.top;
        const x2 = (left ? H.left : H.right) - B.left, y2 = H.top + H.height * (.3 + (i % 2) * .4) - B.top, mx = (x1 + x2) / 2;
        const d = `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
        html += `<path id="w${i}" d="${d}"/>` + (reduce ? '' : `<circle r="3.5"><animateMotion dur="${2.6 + i * .3}s" repeatCount="indefinite" ${i % 2 ? 'keyPoints="1;0" keyTimes="0;1"' : ''}><mpath href="#w${i}"/></animateMotion></circle>`);
      });
      svg.innerHTML = html;
    };
    new ResizeObserver(draw).observe(board); addEventListener('load', draw);
  })();

  /* ---------- 07 quotes ---------- */
  (function () {
    const tr = $('#vtrack'); if (!tr) return;
    const step = () => (tr.querySelector('.cmt').getBoundingClientRect().width + 20);
    $('#vPrev').addEventListener('click', () => tr.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
    $('#vNext').addEventListener('click', () => tr.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
    tr.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); tr.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * step(), behavior: reduce ? 'auto' : 'smooth' }); } });
  })();

  /* ---------- 08 FAQ: one open at a time ---------- */
  (function () {
    const qs = $$('#qa .q');
    qs.forEach(q => { const b = q.querySelector('button'); q.classList.toggle('open', b.getAttribute('aria-expanded') === 'true');
      b.addEventListener('click', () => { const open = b.getAttribute('aria-expanded') !== 'true';
        qs.forEach(o => { o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded', 'false'); });
        if (open) { q.classList.add('open'); b.setAttribute('aria-expanded', 'true'); } }); });
  })();
})();
