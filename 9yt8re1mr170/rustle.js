/* The A blooms when the page opens: one rose first, then the flowers around it, until the letter is whole.
   Then the letter stays planted and the wind rustles its flowers, and never stops (Arielle, 2027-01-02: "more grounded ... a soft rustling
   ... you see sudden movements in some of them, but it's constantly moving").
   Every flower is one solid cutout held at its stem. It swings like a real one: small ones quick and light, large ones slow and heavy.
   Nothing is bent or stretched like cloth; that looked slimy. Without JavaScript, or with less motion asked for, the finished A is simply there. */
(function () {
  var box = document.querySelector('.a'), img = box.querySelector('img'), D = window.FLOWERS;
  if (!D || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ALONE = 1.05, SPREAD = 2.45, OPEN = 1.35;          /* seconds: the rose by itself, the spread, one flower opening */
  var BREEZE = 1, FLICK = 1, EVERY = .34;                /* how far the constant rustle moves them, how far a sudden flick does, and seconds between flicks */
  var sin = Math.sin, rnd = Math.random, src = box.dataset.flowers.split(' '), sheet = new Image(), under = new Image(), left = 3;
  img.style.opacity = 0;
  function ready() { if (!--left) go(); }
  function plain() { img.style.opacity = ''; left = -1; }

  function go() {
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), k = Math.min(1.5, img.clientWidth * Math.min(devicePixelRatio || 1, 2) / D.w);
    cv.width = Math.round(D.w * k); cv.height = Math.round(D.h * k); cv.setAttribute('aria-hidden', 'true'); under.alt = ''; under.setAttribute('aria-hidden', 'true');
    under.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0'; box.appendChild(under); box.appendChild(cv);
    g.imageSmoothingQuality = 'high';
    var F = [], P = D.p, i, far = 0, rose = null, gusts = [], nextGust = 0, nextFlick = 0;
    for (i = 0; i < P.length; i += 12) F.push({ sx: P[i], sy: P[i + 1], w: P[i + 2], h: P[i + 3], x: P[i + 4], y: P[i + 5], px: P[i + 6], py: P[i + 7], cx: P[i + 8], cy: P[i + 9], r: P[i + 10], e: P[i + 11] });
    F.forEach(function (f) { if (!rose || Math.hypot(f.cx - 547, f.cy - 212) < Math.hypot(rose.cx - 547, rose.cy - 212)) rose = f; });
    F.forEach(function (f) {
      var light = Math.max(0, Math.min(1, (48 - f.r) / 38));                       /* 1 is a tiny blossom, 0 a great open flower */
      f.d = Math.hypot(f.cx - rose.cx, f.cy - rose.cy); far = Math.max(far, f.d);
      f.s = rnd(); f.hz = 6.283 * (1.15 + 1.5 * light + .5 * rnd()); f.damp = .13 + .07 * rnd();
      f.far = (.034 + .062 * light) * (1 + .35 * f.e);                              /* its reach in the breeze, in radians */
      f.q = [0, 1, 2, 3, 4].map(function () { return rnd() * 6.283; }); f.v = [.7 + .5 * rnd(), 1.5 + .9 * rnd(), 2.9 + 1.6 * rnd()];
      f.a = f.va = f.t = f.vt = 0;
    });
    F.forEach(function (f) { f.at = f === rose ? .35 : .35 + ALONE + Math.pow(f.d / far, .85) * SPREAD + f.s * .35; });
    var end = .35 + ALONE + SPREAD + .35 + OPEN, t = 0, clock = rnd() * 50, last = 0, level = 0, seen = true, next = 0, button = document.querySelector('.motion');
    var on = true; try { on = localStorage.getItem('motion') !== 'off'; } catch (e) {}

    function push(f, much) { f.va += much * f.hz * f.far * 2.6 * FLICK; f.vt += Math.abs(much) * f.hz * .05 * FLICK; }   /* one sudden touch of wind; its stem brings it back */
    function wind(dt) {
      if (clock > nextFlick) { nextFlick = clock + EVERY * (.3 + 1.4 * rnd()); push(F[rnd() * F.length | 0], (rnd() < .5 ? -1 : 1) * (.7 + .8 * rnd())); }
      if (clock > nextGust) { nextGust = clock + 2.6 + 3.4 * rnd(); gusts.push({ x: -80, v: 420 + 260 * rnd(), y: rnd() * D.h, tall: 190 + 260 * rnd(), much: .45 + .5 * rnd() }); }
      gusts = gusts.filter(function (u) { var was = u.x; u.x += u.v * dt; F.forEach(function (f) { if (f.cx > was && f.cx <= u.x) { var z = Math.exp(-Math.pow((f.cy - u.y) / u.tall, 2)); if (rnd() < .75) push(f, u.much * z * (.5 + rnd())); } }); return u.x < D.w + 80; });
      F.forEach(function (f) {
        var c = clock, swell = .8 + .3 * sin(c * .55 - f.cx * .006 + f.cy * .002);
        var to = BREEZE * swell * f.far * (.55 * sin(c * f.v[0] * 2 + f.q[0]) + .5 * sin(c * f.v[1] * 2 + f.q[1]) + .3 * sin(c * f.v[2] * 2 + f.q[2]));
        var tip = BREEZE * swell * (.012 + .5 * f.far) * (.6 * sin(c * f.v[1] * 1.7 + f.q[3]) + .4 * sin(c * f.v[2] * 1.6 + f.q[4]));
        for (var n = 0; n < 2; n++) { var h = dt / 2; f.va += (f.hz * f.hz * (to - f.a) - 2 * f.damp * f.hz * f.va) * h; f.a += f.va * h; f.vt += (f.hz * f.hz * (tip - f.t) - 2 * f.damp * f.hz * f.vt) * h; f.t += f.vt * h; }
      });
    }
    function draw() {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
      F.forEach(function (f) {
        var q = Math.min(1, Math.max(0, (t - f.at) / OPEN)); if (!q) return;
        var e = 1 - Math.pow(1 - q, 4), z = .12 + .88 * e, a = f.a * level * e + (1 - e) * (f.s - .5) * 1.6, tip = Math.max(-.12, Math.min(.12, f.t * level * e)), hx = f.cx + (f.px - f.cx) * e, hy = f.cy + (f.py - f.cy) * e, c = Math.cos(a) * k, s = sin(a) * k;
        /* held at (hx, hy): turned by a, and tipped toward or away from us by a few hundredths */
        var zx = z * (1 - Math.abs(tip) * .35), zy = z * (1 + tip); g.globalAlpha = Math.min(1, q * 3);
        g.setTransform(c * zx, s * zx, -s * zy, c * zy, hx * k, hy * k); g.drawImage(sheet, f.sx, f.sy, f.w, f.h, f.x - hx, f.y - hy, f.w, f.h);
      });
      g.globalAlpha = 1;
    }
    function frame(now) {
      var dt = Math.min(.04, (now - last) / 1000); last = now; next = 0; t += dt; clock += dt; level += ((on ? 1 : 0) - level) * Math.min(1, dt * 2);
      wind(dt); draw(); if (t < end + .1) under.style.opacity = Math.min(1, Math.max(0, (t - end + 1.9) / 1.6));
      if (t > end + .1 && !on && level < .004) { level = 0; draw(); return; }       /* paused: the finished letter, still */
      wake();
    }
    function wake() { if (!next && seen && !document.hidden) next = requestAnimationFrame(frame); }
    function start() { if (!next) { last = performance.now(); wake(); } }
    function say() { button.textContent = on ? 'Pause motion' : 'Play motion'; }
    /* it rests while nobody can see it, and the Pause motion button at the foot of the page lets it die down and stop */
    if (button) { button.hidden = false; say(); button.addEventListener('click', function () { on = !on; try { localStorage.setItem('motion', on ? 'on' : 'off'); } catch (e) {} say(); if (!on && !seen) { level = 0; draw(); } start(); }); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; start(); }).observe(box);
    document.addEventListener('visibilitychange', start); start();
  }
  sheet.onload = under.onload = ready; sheet.onerror = under.onerror = plain; sheet.src = src[0]; under.src = src[1];
  if (img.complete && img.naturalWidth) ready(); else { img.addEventListener('load', ready); img.addEventListener('error', plain); }
})();
