// Impact metrics: odometer-style rolling digits, played when the row enters view.
;(() => {
  const grid = document.querySelector('.imp-grid'); if (!grid) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GR = [['#F5A623', '#ED4582'], ['#ED4582', '#C04FD8'], ['#C04FD8', '#8A5CFF'], ['#8A5CFF', '#3BA8F5']];
  const items = [...grid.querySelectorAll('.imc')];
  const metrics = items.map((it, mi) => {
    const b = it.querySelector('b'), txt = b.textContent.trim();
    b.classList.add('odo'); b.setAttribute('aria-label', txt); b.textContent = '';
    const cols = [];
    [...txt].forEach((ch, ci) => {
      const w = document.createElement('span'); w.className = 'od'; w.setAttribute('aria-hidden', 'true');
      const s = document.createElement('span');
      if (/\d/.test(ch)) {
        const d = +ch, seq = []; for (let k = 0; k < 20 + d + 1; k++) seq.push(k % 10);
        s.className = 'ods'; s.innerHTML = seq.join('<br>'); cols.push({ s, idx: 20 + d, ci });
      } else { s.className = 'oc'; s.textContent = ch === ' ' ? ' ' : ch; s.style.transitionDelay = (0.9 + mi * .12) + 's'; if (ch !== ' ') w.classList.add('ocw'); }
      w.appendChild(s); b.appendChild(w);
    });
    const paint = () => { const W = b.getBoundingClientRect().width || 1, L = b.getBoundingClientRect().left; const [c1, c2] = GR[mi % 4];
      b.querySelectorAll('.ods,.oc').forEach(el => { const x = el.parentElement.getBoundingClientRect().left - L;
        el.style.backgroundImage = `linear-gradient(90deg,${c1},${c2})`; el.style.backgroundSize = `${W}px 100%`; el.style.backgroundPosition = `${-x}px 0`; }); };
    const set = (on, instant, delay = 0) => cols.forEach(({ s, idx }, k) => {
      s.style.transition = instant ? 'none' : `transform ${1.5 + k * .35}s cubic-bezier(.16,1,.3,1) ${delay + k * .08}s`;
      s.style.transform = on ? `translateY(${-idx}em)` : 'translateY(0)'; });
    return { it, mi, paint, set };
  });
  const paintAll = () => metrics.forEach(m => m.paint());
  document.fonts?.ready.then(paintAll); addEventListener('resize', paintAll); paintAll();
  if (reduce) { grid.classList.add('in'); metrics.forEach(m => m.set(true, true)); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return;
    grid.classList.add('in'); metrics.forEach(m => m.set(true, false, m.mi * .12)); io.disconnect(); }), { threshold: .35 });
  io.observe(grid);
})();
