/* Book a demo pop-up (V3). Any [data-demo] link opens it; Esc, the × button or a click outside closes it.
   Page scroll pauses while it is open. Not connected to a backend: a valid submit shows the thank-you state only. */
(() => {
  const dlg = document.getElementById('demo'); if (!dlg || !dlg.showModal) return;
  const form = dlg.querySelector('form'), main = dlg.querySelector('.demo-form'), done = dlg.querySelector('.demo-done');
  let opener = null;
  const L = () => (window.M && M.lenis) || null;
  const open = e => {
    e.preventDefault(); opener = e.currentTarget;
    form.reset(); main.hidden = false; done.hidden = true; form.querySelectorAll('.bad').forEach(f => f.classList.remove('bad'));
    dlg.showModal(); document.documentElement.classList.add('demo-open'); L()?.stop?.();
    requestAnimationFrame(() => dlg.querySelector('#d-name').focus());
  };
  const close = () => { dlg.classList.add('closing');
    setTimeout(() => { dlg.classList.remove('closing'); dlg.close(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180); };
  dlg.addEventListener('close', () => { document.documentElement.classList.remove('demo-open'); L()?.start?.(); opener?.focus(); });
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });   // click on the frosted backdrop
  dlg.querySelectorAll('[data-demo-close]').forEach(b => b.addEventListener('click', close));
  document.querySelectorAll('[data-demo]').forEach(a => a.addEventListener('click', open));

  // validation: messages sit under each field, shown after submit, cleared as you type
  const msg = (el) => {
    if (el.validity.valueMissing) return el.type === 'email' ? 'Enter your work email.' : `Enter your ${el.labels[0].textContent.toLowerCase().replace(/ \/.*$/, '').replace(/^your /, '')}.`;
    if (el.validity.typeMismatch) return 'Enter an email address like you@company.com.';
    return '';
  };
  const check = el => { const m = msg(el), f = el.closest('.dfield'), out = f.querySelector('.derr');
    f.classList.toggle('bad', !!m); out.textContent = m; el.setAttribute('aria-invalid', m ? 'true' : 'false');
    if (m) el.setAttribute('aria-describedby', out.id); else el.removeAttribute('aria-describedby'); return !m; };
  const req = [...form.querySelectorAll('[required]')];
  req.forEach(el => el.addEventListener('input', () => { if (el.closest('.dfield').classList.contains('bad')) check(el); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = req.filter(el => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    main.hidden = true; done.hidden = false; done.querySelector('h2').focus();
  });
})();
