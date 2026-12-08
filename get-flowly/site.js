// Get Flowly: the reference deck, the price builder and the form's small helpers
(() => {
  // ---- reference deck: a tap or the button brings the next card forward ----
  const deck = document.querySelector('[data-deck]');
  if (deck) {
    const cards = [...deck.querySelectorAll('.gf-deck__card')];
    const idx = document.querySelector('[data-deck-index]');
    const total = document.querySelector('[data-deck-total]');
    const title = document.querySelector('[data-deck-title]');
    const text = document.querySelector('[data-deck-text]');
    let top = 0;
    if (total) total.textContent = cards.length;
    const lay = () => {
      cards.forEach((c, i) => {
        const p = (i - top + cards.length) % cards.length;
        c.dataset.pos = p < 3 ? String(p) : 'hide';
        c.tabIndex = p === 0 ? 0 : -1;
        c.setAttribute('aria-hidden', p === 0 ? 'false' : 'true');
        if (p === 0) c.setAttribute('aria-label', `Nächstes Design zeigen. Jetzt zu sehen: ${c.dataset.title}`);
      });
      const c = cards[top];
      if (idx) idx.textContent = top + 1;
      if (title) title.textContent = c.dataset.title;
      if (text) text.textContent = c.dataset.text;
    };
    const next = () => {
      const leaving = cards[top];
      leaving.dataset.pos = 'out';
      top = (top + 1) % cards.length;
      setTimeout(lay, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260);
      // keep the order visible right away for the cards behind
      cards.forEach((c, i) => { if (c !== leaving) { const p = (i - top + cards.length) % cards.length; c.dataset.pos = p < 3 ? String(p) : 'hide'; } });
    };
    cards.forEach(c => c.addEventListener('click', () => { if (c.dataset.pos === '0') next(); }));
    document.querySelector('[data-deck-next]')?.addEventListener('click', next);
    lay();
  }

  // ---- form: pre-tick services, show the platform field for social media ----
  const tick = (keys) => {
    keys.forEach(k => { const box = document.querySelector(`.gf-checks input[data-svc="${k}"]`); if (box) box.checked = true; });
  };
  document.querySelectorAll('[data-pick]').forEach(a => a.addEventListener('click', () => {
    const map = { webseite: ['webseite'], hosting: ['hosting'], ki: ['ki', 'email'] };
    tick(map[a.dataset.pick] || []);
  }));
  const source = document.getElementById('f-source');
  const social = document.querySelector('[data-social]');
  if (source && social) {
    const sync = () => { social.hidden = source.value !== 'Social Media'; };
    source.addEventListener('change', sync); sync();
  }

  // ---- price builder ----
  const opts = [...document.querySelectorAll('.gf-builder__opts input')];
  const month = document.querySelector('[data-sum-month]');
  const rest = document.querySelector('[data-sum-rest]');
  const sum = () => {
    const on = opts.filter(o => o.checked);
    const m = on.reduce((s, o) => s + (Number(o.dataset.month) || 0), 0);
    if (month) month.textContent = `${m} €`;
    const once = on.filter(o => o.dataset.once).map(o => o.dataset.once);
    if (rest) rest.textContent = !on.length ? 'Wählen Sie links aus, was Sie brauchen.'
      : once.length ? `Dazu auf Anfrage: ${once.join(', ')}.` : 'Mehr kommt nicht dazu.';
  };
  opts.forEach(o => o.addEventListener('change', sum)); sum();
  document.querySelector('[data-pick-selection]')?.addEventListener('click', () => tick(opts.filter(o => o.checked).map(o => o.value)));
})();
