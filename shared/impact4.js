// V4 impact strip: scroll-scrubbed. The row rises into place and each number counts up with the scroll,
// pulling from blur into focus (staggered left to right).
;(() => {
  const sec = document.getElementById('impact'); if (!sec) return;
  const panel = sec.querySelector('.oi-panel'), ms = [...sec.querySelectorAll('.oim')];
  const clamp = v => Math.max(0, Math.min(1, v)), ease = t => 1 - Math.pow(1 - t, 3);
  const fmt = (v, to, f) => f === '%' ? Math.round(v) + '%' : f === 'h' ? Math.round(v) + ' h' : (v >= to - .001 ? to : v.toFixed(1)) + '×';
  const done = () => { panel.style.setProperty('--lift', 0); panel.style.setProperty('--sheen', 1.2);
    ms.forEach(m => { m.style.setProperty('--f', 0); m.querySelector('b').textContent = fmt(+m.dataset.to, +m.dataset.to, m.dataset.fmt); }); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
  let raf = 0;
  const tick = () => { raf = 0;
    const r = sec.getBoundingClientRect(), vh = innerHeight;
    const p = clamp((vh - r.top) / (vh * .55));            // 0 when the section top meets the fold, 1 once it is well in view
    panel.style.setProperty('--lift', (1 - ease(clamp(p / .45))).toFixed(3));
    
    ms.forEach((m, i) => { const q = ease(clamp((p - .25 - i * .08) / .5)), to = +m.dataset.to;
      m.style.setProperty('--f', (1 - q).toFixed(3)); m.querySelector('b').textContent = fmt(to * q, to, m.dataset.fmt); });
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); tick();
})();
