// Begruessung: eine Rose wird Linie fuer Linie gezeichnet und blueht auf, danach oeffnet sich die Seite.
(() => {
  const h = document.documentElement;
  if (!h.classList.contains('intro')) return;
  const start = () => {
    const night = document.querySelector('.night');
    if (!night) return h.classList.remove('intro');
    const svg = night.querySelector('.rose'), line = night.querySelector('.night-line'), skip = night.querySelector('.night-skip');
    const NS = 'http://www.w3.org/2000/svg';
    const el = (n, a, p = svg) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
    const defs = el('defs', {});
    const grad = (id, kind, a, stops) => { const g = el(kind, Object.assign({ id }, a), defs); stops.forEach(([o, c, op = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': op }, g)); };
    grad('pet', 'linearGradient', { x1: 0, y1: 1, x2: 0, y2: 0 }, [[0, '#a8405d'], [.5, '#e58fa2'], [1, '#fcdde3']]);
    grad('pet2', 'linearGradient', { x1: 0, y1: 1, x2: 0, y2: 0 }, [[0, '#c45a75'], [.6, '#f2b3c0'], [1, '#fff0f2']]);
    grad('leaf', 'linearGradient', { x1: 0, y1: 0, x2: 1, y2: 1 }, [[0, '#4e9873'], [1, '#174a37']]);
    grad('glow', 'radialGradient', {}, [[0, '#f7c2cc', .55], [.45, '#e68fa3', .18], [1, '#e68fa3', 0]]);

    const glow = el('circle', { cx: 0, cy: -150, r: 260, fill: 'url(#glow)', opacity: 0 });
    const parts = [];   // alles, was gezeichnet wird: {path, t0, dur, fill}
    const draw = (d, cls, t0, dur, fill, g = svg) => { const p = el('path', { d, class: 'ln ' + cls, 'fill-opacity': 0 }, g); p.setAttribute('fill', fill || 'none'); parts.push({ p, t0, dur }); return p; };

    // Stiel und Blaetter
    draw('M2 -30C-6 40 18 120 6 250', 'leafln', 0, 1.3);
    draw('M5 70C40 34 104 40 136 70C102 92 46 96 5 70Z', 'leafln', .5, 1.1, 'url(#leaf)');
    draw('M5 70C48 66 90 66 132 70', 'leafln', .7, .8);
    draw('M8 150C-26 116 -92 118 -124 146C-90 170 -34 174 8 150Z', 'leafln', .75, 1.1, 'url(#leaf)');
    draw('M8 150C-34 145 -78 144 -120 146', 'leafln', .95, .8);

    // Bluetenblaetter: Fuss im Punkt 0,0, sie oeffnen sich um diesen Punkt
    const head = el('g', { transform: 'translate(0 -28)' });
    const P = (w, ht, c) => `M0 0C${-w * .95} ${-ht * .12} ${-w * 1.08} ${-ht * .72} ${-w * .52} ${-ht}Q0 ${-ht * 1.1 - c} ${w * .52} ${-ht}C${w * 1.08} ${-ht * .72} ${w * .95} ${-ht * .12} 0 0Z`;
    const petals = [];
    // [Breite, Hoehe, Woelbung, Versatz x, Winkel zu, Winkel offen, Start, Farbe]
    const layers = [[108, 150, 10, 30, 8, 48, .35, 'url(#pet)'], [94, 170, 8, 16, 4, 30, .25, 'url(#pet)'], [76, 182, 6, 6, 2, 14, .15, 'url(#pet2)']];
    layers.forEach(([w, ht, c, dx, a0, a1, t0, f]) => [-1, 1].forEach(s => {
      const g = el('g', {}, head); petals.push({ g, dx: dx * s, a0: a0 * s, a1: a1 * s, t0: t0 + .9 });
      draw(P(w, ht, c), '', t0, 1.4, f, g);
    }));
    const bud = el('g', {}, head);
    draw(P(56, 178, 4), '', .05, 1.4, 'url(#pet2)', bud);
    draw('M-20 -150C-32 -170 8 -186 24 -162C33 -146 6 -132 -6 -148C-12 -157 2 -163 9 -156', '', .5, 1.3, null, bud);
    [[98, 120, -8, 22, 6, 34, .65], [-98, 120, -8, -22, -6, -34, .65]].forEach(([w, ht, c, dx, a0, a1, t0]) => {
      const g = el('g', {}, head); petals.push({ g, dx, a0, a1, t0: t0 + .9 });
      draw(P(Math.abs(w), ht, c), '', t0, 1.3, 'url(#pet)', g);
    });
    const front = el('g', { transform: 'translate(0 8)' }, head);
    draw(`M0 0C-112 -8 -128 -70 -88 -96Q0 -70 88 -96C128 -70 112 -8 0 0Z`, '', .8, 1.3, 'url(#pet)', front);
    draw('M-70 -84Q0 -62 70 -84', '', 1.1, .9, null, front);

    parts.forEach(o => { const L = o.p.getTotalLength(); o.L = L; o.p.style.strokeDasharray = L; o.p.style.strokeDashoffset = L; });
    const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const T = 6.4, freeze = +(new URLSearchParams(location.search).get('rose') || 0);   // ?rose=2.5 zeigt ein Standbild zum Pruefen
    let t0 = 0, raf = 0, done = false;
    const frame = now => {
      if (!t0) t0 = now; const t = freeze || (now - t0) / 1000;
      parts.forEach(o => { const k = ease((t - o.t0) / o.dur); o.p.style.strokeDashoffset = o.L * (1 - k); o.p.setAttribute('fill-opacity', (ease((t - 2.1 - o.t0 * .4) / 1.6) * .93).toFixed(3)); });
      petals.forEach(o => { const k = ease((t - o.t0 - .9) / 2.2); o.g.setAttribute('transform', `translate(${(o.dx * k).toFixed(2)} 0) rotate(${(o.a0 + (o.a1 - o.a0) * k).toFixed(2)})`); });
      const b = ease((t - 2.4) / 2.4); head.setAttribute('transform', `translate(0 -28) scale(${(.94 + b * .06).toFixed(3)})`);
      glow.setAttribute('opacity', ease((t - 2) / 2.6).toFixed(3));
      if (t > 3.4) line.classList.add('on');
      if (freeze) return;
      if (t >= T) return end();
      raf = requestAnimationFrame(frame);
    };
    const end = () => {
      if (done) return; done = true; cancelAnimationFrame(raf);
      try { sessionStorage.setItem('begruessung', '1'); } catch (e) { /* Speicher gesperrt */ }
      night.classList.add('gone');
      setTimeout(() => { h.classList.remove('intro'); night.remove(); const m = document.getElementById('main'); if (m && document.activeElement && night.contains(document.activeElement)) m.focus({ preventScroll: true }); }, 900);
    };
    skip.addEventListener('click', end);
    addEventListener('keydown', e => { if (e.key === 'Escape') end(); });
    raf = requestAnimationFrame(frame);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
