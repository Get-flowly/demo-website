// Laeuft vor dem ersten Bild: entscheidet, ob die Begruessung (Sonnenaufgang) gezeigt wird.
(() => {
  const h = document.documentElement;
  h.classList.add('js');
  if (!('home' in h.dataset)) return;
  let seen = false;
  try { seen = sessionStorage.getItem('begruessung') === '1'; } catch (e) { /* Speicher gesperrt */ }
  const again = location.hash === '#intro';
  if ((seen && !again) || (location.hash && !again) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  h.classList.add('intro');
  // Sicherheitsnetz: die Seite wird in jedem Fall frei, auch wenn die Animation haengt.
  setTimeout(() => h.classList.remove('intro'), 9000);
})();
