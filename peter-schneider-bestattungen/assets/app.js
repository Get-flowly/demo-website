(() => {
  document.documentElement.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const burger = $('.burger'), menu = $('#menu');
  const setMenu = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  const tabs = $$('[role=tab]');
  const select = tab => tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus(); }
    });
  });
  if (tabs.length) select(tabs[0]);

  const boxes = $$('.checklist input'), count = $('.count');
  const update = () => { if (count) count.textContent = `${boxes.filter(b => b.checked).length} von ${boxes.length} vorhanden`; };
  boxes.forEach(b => b.addEventListener('change', update)); update();
  $('.print')?.addEventListener('click', () => print());

  const dialog = $('.light');
  $$('.zoom').forEach(z => z.addEventListener('click', () => {
    const img = $('img', dialog);
    img.src = z.dataset.src; img.alt = $('img', z).alt; dialog.showModal();
  }));
  dialog?.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
})();
