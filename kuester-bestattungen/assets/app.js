(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* Menue */
  const burger = $('.burger'), menu = $('#menu');
  const setMenu = o => { root.classList.toggle('menu-open', o); burger.setAttribute('aria-expanded', o); };
  burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

  /* Seitenwechsel: das Bild der angeklickten Karte waechst in die neue Seite hinein */
  $$('.way').forEach(a => a.addEventListener('click', () => {
    if (calm.matches) return;
    $('img', a).style.viewTransitionName = 'bild';
  }));
  addEventListener('pageshow', () => $$('.way img').forEach(i => { i.style.viewTransitionName = ''; }));

  /* Einblenden beim Scrollen */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rise').forEach(el => io.observe(el));

  /* 3D-Neigung zur Maus */
  $$('.tilt').forEach(el => {
    const max = +el.dataset.max || 8;
    el.addEventListener('pointermove', e => {
      if (!fine.matches || calm.matches) return;
      const r = el.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width, 0, 1), y = clamp((e.clientY - r.top) / r.height, 0, 1);
      el.classList.add('live');
      el.style.setProperty('--ry', ((x - .5) * 2 * max).toFixed(2) + 'deg'); el.style.setProperty('--rx', ((.5 - y) * 2 * max).toFixed(2) + 'deg');
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    });
    el.addEventListener('pointerleave', () => { el.classList.remove('live'); ['--rx', '--ry'].forEach(p => el.style.removeProperty(p)); });
  });

  /* Bluetenblaetter mit Tiefe, sie weichen der Maus aus */
  $$('.petals').forEach(cv => {
    const c = cv.getContext('2d'), n = Math.round(+cv.dataset.petals * (innerWidth < 720 ? .5 : 1)), P = [];
    let W, H, raf = 0, last = 0, on = false, mx = -999, my = -999;
    const fit = () => { const r = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); };
    const make = first => { const z = Math.random(); return { z, x: Math.random() * 1.2 - .1, y: first ? Math.random() : -.08, s: 5 + z * z * 17, vy: .03 + z * .05, vx: .012 + Math.random() * .02, a: Math.random() * 6.3, b: Math.random() * 6.3, va: .5 + Math.random(), vb: .6 + Math.random() * 1.2, hue: Math.random(), px: 0, py: 0 }; };
    fit(); for (let i = 0; i < n; i++) P.push(make(true)); P.sort((a, b) => a.z - b.z);
    const paint = t => {
      const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; c.clearRect(0, 0, W, H);
      P.forEach((p, i) => {
        p.y += p.vy * dt; p.x += (p.vx + Math.sin(t / 1900 + p.a) * .012) * dt; p.a += p.va * dt; p.b += p.vb * dt;
        const x = p.x * W + p.px, y = p.y * H + p.py, dx = x - mx, dy = y - my, d = Math.hypot(dx, dy);
        if (d < 150 && d > 1) { const f = (150 - d) * dt * 2.2 * (.4 + p.z); p.px += dx / d * f; p.py += dy / d * f; p.a += f * .04; }
        if (p.y > 1.1 || x > W * 1.15 || x < -W * .15) { P[i] = Object.assign(make(false), { z: p.z, s: p.s }); return; }
        c.save(); c.translate(x, y); c.rotate(p.a * .6); c.scale(1, .25 + .75 * Math.abs(Math.cos(p.b)));
        c.globalAlpha = .45 + p.z * .5;
        const g = c.createLinearGradient(-p.s, 0, p.s, 0); g.addColorStop(0, p.hue > .5 ? '#e28d9f' : '#eeb2bd'); g.addColorStop(1, '#fff0f2'); c.fillStyle = g;
        c.beginPath(); c.moveTo(-p.s, 0); c.bezierCurveTo(-p.s * .5, -p.s, p.s * .7, -p.s * .9, p.s, -p.s * .12); c.lineTo(p.s * .82, 0); c.lineTo(p.s, p.s * .12); c.bezierCurveTo(p.s * .7, p.s * .9, -p.s * .5, p.s, -p.s, 0); c.fill(); c.restore();
      });
      raf = on && !document.hidden && !calm.matches ? requestAnimationFrame(paint) : 0;
    };
    const wake = () => { if (on && !raf && !document.hidden && !calm.matches) { last = 0; raf = requestAnimationFrame(paint); } };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; wake(); }).observe(cv);
    document.addEventListener('visibilitychange', wake); calm.addEventListener('change', () => { if (calm.matches) c.clearRect(0, 0, W, H); wake(); });
    addEventListener('resize', fit);
    cv.parentElement.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    cv.parentElement.addEventListener('pointerleave', () => { mx = my = -999; });
  });

  /* Startseite: beim Scrollen geht es auf die Lambertikirche zu */
  /* Landschaft: erst nur das Bild, beim Scrollen kommt der Satz, danach geht es zur Hauptseite */
  const vista = $('.vista');
  if (vista) {
    const vs = $('.vista-stage');
    let q = 0, vraf = 0;
    const vwant = () => { const d = vista.offsetHeight - innerHeight; return d > 40 ? clamp(scrollY / d, 0, 1) : 0; };
    const vput = () => { vs.style.setProperty('--q', q.toFixed(4)); $('.vista-call').inert = q < .16 || q > .74; };
    const vtick = () => { const t = vwant(); q += (t - q) * .16; if (Math.abs(t - q) < .0005) { q = t; vraf = 0; } else vraf = requestAnimationFrame(vtick); vput(); };
    addEventListener('scroll', () => { if (!vraf) vraf = requestAnimationFrame(vtick); }, { passive: true });
    q = vwant(); vput();
  }

  const journey = $('.journey');
  if (journey) {
    const stage = $('.stage'), b1 = $('.beat1');
    let shown = 0, raf = 0, last = 0;
    const want = () => { const d = journey.offsetHeight - innerHeight; return d > 40 ? clamp((scrollY - journey.offsetTop) / d, 0, 1) : 0; };
    const put = () => {
      const o1 = 1 - smooth(.38, .5, shown), still = journey.offsetHeight - innerHeight <= 40;
      stage.style.setProperty('--p', shown.toFixed(4)); stage.style.setProperty('--o1', still ? 1 : o1.toFixed(3));
      stage.style.setProperty('--o2', still ? 1 : smooth(.5, .62, shown).toFixed(3));
      b1.inert = !still && o1 < .05;
    };
    const tick = now => {
      const dt = Math.min(100, now - (last || now - 16)); last = now; const t = want();
      shown += (t - shown) * (1 - Math.pow(.84, dt / 16.667));
      if (Math.abs(t - shown) < .0005) { shown = t; raf = 0; last = 0; } else raf = requestAnimationFrame(tick);
      put();
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); shown = want(); put();
  }

  /* Reiter (Ort des Todesfalls, Art der Rede) */
  $$('[role=tablist]').forEach(list => {
    const tabs = $$('[role=tab]', list);
    const pick = (t, f) => { tabs.forEach(x => { const on = x === t, p = document.getElementById(x.getAttribute('aria-controls')); x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; p.hidden = !on; }); list.dataset.at = tabs.indexOf(t); if (f) t.focus(); };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(t));
      t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); } });
    });
    pick(tabs[0]);
  });

  /* Karten umdrehen */
  $$('.flip').forEach(f => {
    const [a, b] = $$('.face', f); b.inert = true;
    $$('button', f).forEach(x => x.addEventListener('click', () => {
      const on = f.classList.toggle('turned'); a.inert = on; b.inert = !on; $('button', on ? b : a).focus({ preventScroll: true });
    }));
  });

  /* Unterlagenliste */
  const boxes = $$('.checks input');
  if (boxes.length) {
    const ring = $('.ring-on'), num = $('.ring b');
    const upd = () => { const k = boxes.filter(b => b.checked).length; num.textContent = k; ring.style.strokeDashoffset = 327 * (1 - k / boxes.length); };
    boxes.forEach(b => b.addEventListener('change', upd)); upd();
    $('.print').addEventListener('click', () => print());
  }

  /* 3D-Karussell (Raeume, Geschichte) */
  $$('.flow').forEach(fl => {
    const items = $$('.item', fl), label = $('.flow-nav p', fl), track = $('.flow-track', fl), prev = $('.prev', fl), next = $('.next', fl);
    const N = items.length, ring = fl.classList.contains('rooms');   // Raeume laufen im Kreis
    let at = 0, x0 = null, moved = false;
    const show = i => {
      at = ring ? (i + N) % N : clamp(i, 0, N - 1);
      items.forEach((el, k) => {
        let o = k - at; if (ring) { if (o > N / 2) o -= N; if (o < -N / 2) o += N; } const a = Math.abs(o);
        el.style.transform = `translate(-50%,-50%) translateX(${clamp(o, -3, 3) * 62}%) translateZ(${-Math.min(a, 3) * 210}px) rotateY(${clamp(o, -1, 1) * -38}deg)`;
        el.style.opacity = a > (ring ? 1 : 2) ? 0 : 1; el.style.zIndex = 20 - a; el.setAttribute('aria-hidden', a > 0); el.classList.toggle('now', !a);
      });
      label.textContent = `${items[at].dataset.name} (${at + 1} von ${items.length})`;
      prev.disabled = !ring && at === 0; next.disabled = !ring && at === N - 1;
    };
    prev.addEventListener('click', () => show(at - 1)); next.addEventListener('click', () => show(at + 1));
    track.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; });
    addEventListener('pointermove', e => { if (x0 === null) return; const d = e.clientX - x0; if (Math.abs(d) > 70) { show(at + (d < 0 ? 1 : -1)); x0 = e.clientX; moved = true; } });
    addEventListener('pointerup', () => { x0 = null; }); addEventListener('pointercancel', () => { x0 = null; });
    items.forEach((el, k) => { el.addEventListener('click', () => { if (!moved) show(k); }); el.addEventListener('dragstart', e => e.preventDefault()); });
    fl.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
    show(0);
  });

  /* Zeitreise: Regler durch die Firmengeschichte */
  const range = $('.time-range input');
  if (range) {
    const years = $$('.time-list li'), pics = $$('.time-pics img'), yr = $('.time-year');
    const go = () => {
      const k = +range.value, l = years[k];
      years.forEach((x, i) => x.classList.toggle('on', i === k)); pics.forEach((p, i) => p.classList.toggle('on', i === k));
      yr.textContent = l.dataset.year; range.setAttribute('aria-valuetext', l.dataset.year + ': ' + $('span', l).textContent);
    };
    range.addEventListener('input', go); go();
  }

  /* Vorsorge: Auswahl wird zur E-Mail */
  const mail = $('.plan-mail');
  if (mail) {
    const base = mail.href.split('?')[0], W = $$('.wish');
    W.forEach(w => w.addEventListener('click', () => {
      w.setAttribute('aria-pressed', w.getAttribute('aria-pressed') !== 'true');
      const on = W.filter(x => x.getAttribute('aria-pressed') === 'true').map(x => '- ' + x.textContent);
      const body = 'Guten Tag,\r\n\r\nich möchte mich zur Bestattungsvorsorge beraten lassen.' + (on.length ? ' Mich interessiert:\r\n' + on.join('\r\n') : '') + '\r\n\r\nBitte melden Sie sich bei mir.\r\n\r\nName:\r\nTelefon:';
      mail.href = `${base}?subject=${encodeURIComponent('Beratung zur Bestattungsvorsorge')}&body=${encodeURIComponent(body)}`;
      mail.textContent = on.length ? `E-Mail mit ${on.length} ${on.length === 1 ? 'Thema' : 'Themen'} öffnen` : 'E-Mail vorbereiten';
    }));
  }
})();
