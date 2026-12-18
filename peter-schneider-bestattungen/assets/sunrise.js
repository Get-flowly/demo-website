// Begruessung: Aus der Nacht geht ueber stillem Wasser die Sonne auf.
// Sie endet genau dort, wo sie im Foto des Bluetenbaums steht, dann blendet die Seite ein.
(() => {
  const root = document.documentElement, night = document.querySelector('.night');
  if (!night || !root.classList.contains('intro')) return;
  const cv = night.querySelector('.night-sun'), tree = document.querySelector('.tree');
  const DUR = 5600;
  let start = 0, raf = 0, done = false;

  const behind = [...document.querySelectorAll('main,.top,.foot,.callbar')];
  behind.forEach(e => { e.inert = true; });
  const finish = () => {
    if (done) return; done = true;
    cancelAnimationFrame(raf);
    try { sessionStorage.setItem('begruessung', '1'); } catch (e) { /* egal */ }
    night.classList.add('gone'); behind.forEach(e => { e.inert = false; });
    setTimeout(() => root.classList.remove('intro'), 500);
  };
  night.querySelector('.night-skip').addEventListener('click', finish);
  addEventListener('keydown', e => { if (e.key === 'Escape') finish(); });
  addEventListener('wheel', finish, { passive: true, once: true });
  setTimeout(finish, DUR + 2000);   // Sicherheitsnetz

  // Wo steht die Sonne im Foto? (Anteil am Bild, auf den sichtbaren Ausschnitt umgerechnet)
  const target = () => {
    const r = tree.getBoundingClientRect(), w = tree.clientWidth, h = tree.clientHeight, nw = tree.naturalWidth, nh = tree.naturalHeight;
    if (!nw || !w) return [.5, .6];
    const s = Math.max(w / nw, h / nh), [px, py] = getComputedStyle(tree).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    const tall = nh > nw, x = (w - nw * s) * px + nw * s * (tall ? .5 : .476), y = (h - nh * s) * py + nh * s * (tall ? .711 : .703);
    return [Math.min(.8, Math.max(.2, (r.left + x * r.width / w) / innerWidth)), Math.min(.74, Math.max(.4, (r.top + y * r.height / h) / innerHeight))];
  };

  const FS = `precision highp float;
  uniform vec2 res, sun; uniform float t, k;
  float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0., a = .5; for(int i=0;i<4;i++){ s += a*n2(p); p = p*2.03 + 7.1; a *= .5; } return s; }
  float asp, hy, up; vec2 sp;
  vec3 sky(vec2 p){                                   // p: x in Bildhoehen, y 0 oben, 1 unten
    float a = clamp((hy - p.y) / hy, 0., 1.);         // 0 am Horizont, 1 ganz oben
    vec3 nacht = mix(vec3(.075,.035,.085), vec3(.012,.008,.02), smoothstep(0., .5, a));
    vec3 tag = mix(vec3(1.,.83,.62), vec3(.95,.62,.56), smoothstep(0., .32, a));
    tag = mix(tag, vec3(.66,.44,.58), smoothstep(.25, .95, a));
    vec3 c = mix(nacht, tag, smoothstep(.12, 1., up * (1.25 - a * .35)));
    vec2 q = p - sp; float d = length(q * vec2(.8, 1.));
    float an = smoothstep(.04, .3, k);
    c += vec3(1.,.5,.26) * exp(-d * mix(9., 3., up)) * .75 * an;            // warmer Schein
    c += vec3(1.,.72,.42) * exp(-abs(p.y - hy) * 26.) * exp(-abs(q.x) * mix(4.5, 1.1, up)) * .6 * an;  // Lichtstreif
    float cl = fbm(vec2(p.x * 1.5 - t * .012, p.y * 7.5 + 3.)) ;             // ruhige Wolkenbaenke
    cl = smoothstep(.46, .82, cl) * smoothstep(0., .12, a) * smoothstep(1., .4, a);
    vec3 licht = mix(vec3(.10,.05,.11), mix(vec3(.62,.36,.50), vec3(1.,.80,.62), exp(-d * 2.1)), up);
    c = mix(c, licht, cl * .5);
    vec2 g = p * 34., id = floor(g), o = vec2(h2(id + 3.), h2(id + 8.)) * .7 + .15; float s1 = h2(id);
    float st = step(.86, s1) * smoothstep(.055 * (.5 + s1 * .5), 0., length(fract(g) - o)) * (.65 + .35 * sin(t * 1.6 + s1 * 90.));
    c += st * .85 * (1. - smoothstep(.0, .4, up)) * smoothstep(.15, .5, a) * smoothstep(0., .12, k);
    return c;
  }
  void main(){
    vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) / res.y; asp = res.x / res.y;
    hy = sun.y + .115; up = smoothstep(.2, .86, k);
    sp = vec2(sun.x * asp, mix(hy + .07, sun.y, 1. - pow(1. - up, 1.6)));
    float R = .052, scheibe = 0.; vec3 c;
    if (p.y < hy) {
      c = sky(p);
      float d = length(p - sp);
      scheibe = smoothstep(R + .003, R - .003, d) * smoothstep(.14, .3, k);
      c += vec3(1.,.74,.52) * exp(-max(0., d - R) * 15.) * .42 * smoothstep(.2, .5, k);
    } else {
      float z = (p.y - hy) / (1. - hy) + .012, far = 1. / z;                 // Tiefe des Wassers
      vec2 w = vec2((p.x - sp.x) * (1.2 + far * .55), far * 2.4 + t * .55);
      float r1 = n2(w * vec2(3., 2.2)) - .5, r2 = n2(w * vec2(8., 5.) + 9.) - .5;
      float wave = r1 * .65 + r2 * .35;
      vec2 m = vec2(p.x + wave * .10 * (.25 + z), hy - (p.y - hy) * .85 + wave * .16 * (.12 + z));
      m.y = min(m.y, hy - .002);
      c = sky(m) * mix(vec3(.62,.55,.68), vec3(.86,.78,.80), up) * (1. - z * .38);
      float br = .018 + z * .105, gl = exp(-pow((p.x - sp.x + wave * .12 * (.2 + z)) / br, 2.));   // Sonnenweg
      float gk = smoothstep(-.12, .34, wave + .10);
      c += vec3(1.,.80,.52) * gl * gk * (1. - z * .55) * smoothstep(.16, .7, k) * 1.05;
      c += vec3(1.,.8,.6) * exp(-(p.y - hy) * 120.) * .28 * smoothstep(.05, .3, k);
    }
    float mx = max(c.r, max(c.g, c.b));                                      // helles Licht bleibt warm statt gelb
    float weich = mx < .6 ? mx : .6 + .4 * (1. - exp(-(mx - .6) / .4));
    c = mix(c * weich / max(mx, .001), vec3(1.,.95,.86), smoothstep(.9, 2.6, mx) * .85);
    c = mix(c, vec3(1.,.985,.935), scheibe);
    c *= smoothstep(0., .07, k);
    float hell = smoothstep(.70, .97, k);                                    // Licht flutet die Seite
    c = mix(c, vec3(1.,.95,.90), hell * mix(.45, 1., exp(-length(p - sp) * 1.1)) );
    c += (h2(gl_FragCoord.xy + fract(t)) - .5) / 160.;                       // gegen Farbstufen
    float al = 1. - smoothstep(.76, 1., k);
    gl_FragColor = vec4(clamp(c, 0., 1.) * al, al);
  }`;

  let draw = null;
  try {
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) throw Error('kein WebGL');
    const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error('Programm'); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = n => gl.getUniformLocation(pr, n), U = { res: u('res'), sun: u('sun'), t: u('t'), k: u('k') };
    let q = Math.min(1.5, devicePixelRatio || 1), slow = 0, last = 0;
    const fit = () => { cv.width = Math.round(innerWidth * q); cv.height = Math.round(innerHeight * q); gl.viewport(0, 0, cv.width, cv.height); };
    fit(); addEventListener('resize', fit);
    draw = (k, ms) => {
      if (last && ms - last > 40 && ++slow > 5 && q > .5) { q *= .7; slow = 0; fit(); }   // schwaches Geraet: groeber rechnen
      last = ms;
      gl.uniform2f(U.res, cv.width, cv.height); gl.uniform2f(U.sun, ...target()); gl.uniform1f(U.t, ms / 1000); gl.uniform1f(U.k, k);
      gl.drawArrays(gl.TRIANGLES, 0, 3); night.classList.add('live');
    };
  } catch (e) { night.classList.add('plain'); setTimeout(finish, 2600); return; }   // Ersatz: ruhiger Farbverlauf per CSS

  const frame = now => {
    if (done) return;
    if (!start) start = now;
    const ms = now - start, k = Math.min(1, ms / DUR);
    draw(k, ms);
    night.style.setProperty('--ui', Math.max(0, 1 - Math.max(0, k - .7) * 9).toFixed(2));
    if (k < 1) raf = requestAnimationFrame(frame); else finish();
  };
  raf = requestAnimationFrame(frame);
})();
