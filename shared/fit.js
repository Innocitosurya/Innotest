// Fit every image whole in its frame. Near-match (<2.5%) => fill; otherwise contain, padded
// with a blurred copy (photos) or a light fill (product screenshots).
;(() => {
  const PHOTO = /magnific|unsplash|stills\/|figma-export|team-|mod-/;
  const skip = i => i.classList.contains('fitbg') || i.closest('.tshots') || /\.svg(\?|$)/.test(i.src) || i.width < 2;
  const fit = i => {
    if (skip(i) || !i.naturalWidth) return;
    const w = i.clientWidth, h = i.clientHeight; if (w < 8 || h < 8) return;
    const cs = getComputedStyle(i);
    if (!i.dataset.fit) { if (cs.objectFit !== 'cover' && cs.objectFit !== 'fill') return; i.dataset.fit = 1; }
    const d = Math.abs((i.naturalWidth / i.naturalHeight) / (w / h) - 1);
    if (d < .025) { i.classList.add('fitf'); i.classList.remove('fitc'); return; }
    i.classList.add('fitc'); i.classList.remove('fitf');
    if (PHOTO.test(i.src)) {
      const p = i.parentElement;
      if (!p.querySelector(':scope > img.fitbg')) {
        if (getComputedStyle(p).position === 'static') p.style.position = 'relative';
        const b = document.createElement('img'); b.className = 'fitbg'; b.alt = ''; b.setAttribute('aria-hidden', 'true');
        b.src = i.currentSrc || i.src; p.insertBefore(b, i);
        if (getComputedStyle(i).position === 'static') i.style.position = 'relative';
      }
    } else i.classList.add('shotpad');
  };
  const imgs = [...document.querySelectorAll('img')];
  const ro = new ResizeObserver(es => es.forEach(e => fit(e.target)));
  imgs.forEach(i => { i.complete ? fit(i) : i.addEventListener('load', () => fit(i)); ro.observe(i); });
  addEventListener('load', () => imgs.forEach(fit));
})();
