/* The A blooms once: one rose opens alone, then the flowers around it, until the letter is whole.
   After that a gentle wind keeps rustling through it, settling and rising again.
   Without JavaScript, or when the visitor asks for less motion, the finished A is simply there. */
(function () {
  var box = document.querySelector('.a'), img = box.querySelector('img'), L = window.LETTER;
  if (!L || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ALONE = 1.05, SPREAD = 2.45, OPEN = 1.35;             /* seconds: the rose by itself, the spread, one flower opening */
  var b = box.dataset.box.split(' ').map(Number);        /* where the letter sits in its picture: left, top, right, bottom, as parts of 1 */
  var at = box.dataset.rose.split(' '), first = new Image(), left = 2; /* the rose: its place in the picture, then its own cutout */
  img.style.opacity = 0;
  function ready() { if (!--left) go(); }
  function go() {
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), W = img.naturalWidth, H = img.naturalHeight;
    var k = Math.min(1, img.clientWidth * Math.min(devicePixelRatio || 1, 2) / W), w = cv.width = Math.round(W * k), h = cv.height = Math.round(H * k);
    cv.setAttribute('aria-hidden', 'true'); box.appendChild(cv);
    var F = [], i, far = 0, C = L.cells, rose = [.548, .187];
    for (i = 0; i < C.length; i += 3) {
      var u = C[i], v = C[i + 1], dx = u - rose[0], dy = v - rose[1], d = Math.sqrt(dx * dx + dy * dy);
      F.push({ x: (b[0] + u * (b[2] - b[0])) * w, y: (b[1] + v / L.ratio * (b[3] - b[1])) * h, r: C[i + 2] * (b[2] - b[0]) * w * 1.35, d: d, s: (i * 37 % 11) / 11 }); far = Math.max(far, d);
    }
    F.sort(function (p, q) { return q.d - p.d; });        /* flowers nearest the rose lie on top */
    var rb = at.slice(0, 4).map(Number), lead = { x: (rb[0] + rb[2]) / 2 * w, y: (rb[1] + rb[3]) / 2 * h, r: (rb[2] - rb[0]) / 2 * w, s: .15, t: .35 };
    F.forEach(function (f) {
      var s = document.createElement('canvas'), c = s.getContext('2d'), z = s.width = s.height = Math.ceil(f.r * 2), m = c.createRadialGradient(f.r, f.r, f.r * .62, f.r, f.r, f.r);
      m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = m; c.fillRect(0, 0, z, z);
      c.globalCompositeOperation = 'source-in'; c.drawImage(img, (f.r - f.x), (f.r - f.y), w, h); f.pic = s;
      f.t = .35 + ALONE + Math.pow(f.d / far, .85) * SPREAD + f.s * .35;
    });
    lead.pic = first; F.push(lead);
    var t0 = 0, end = .35 + ALONE + SPREAD + .35 + OPEN;
    requestAnimationFrame(function step(now) {
      t0 = t0 || now; var t = (now - t0) / 1000; g.clearRect(0, 0, w, h);
      F.forEach(function (f) {
        var q = Math.min(1, Math.max(0, (t - f.t) / (f === lead ? 1.35 : OPEN))); if (!q) return; var e = 1 - Math.pow(1 - q, 4);
        g.save(); g.globalAlpha = Math.min(1, q * 3); g.translate(f.x, f.y); g.rotate((1 - e) * (f.s - .5) * 1.6); g.scale(.12 + .88 * e, .12 + .88 * e); g.drawImage(f.pic, -f.r, -f.r, f.r * 2, f.r * 2); g.restore();
      });
      if (t > end - .9) img.style.opacity = Math.min(1, (t - end + .9) / .9);
      if (t < end) requestAnimationFrame(step); else { img.style.opacity = ''; breeze(); }
    });
    /* the wind: the same flowers, drawn over the finished letter. It rustles from left to right, settles almost to nothing, then rises again.
       It rests while nobody can see it, and the Pause motion button in the footer lets it die down and stop. */
    function breeze() {
      var GUST = 11, CALM = .1, clock = 0, last = 0, level = 0, seen = true, turn = 0, button = document.querySelector('.motion');
      var on = true; try { on = localStorage.getItem('motion') !== 'off'; } catch (e) {}
      function frame(now) {
        var dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt; level += ((on ? 1 : 0) - level) * Math.min(1, dt * 1.5);
        g.clearRect(0, 0, w, h); turn = 0;
        if (!on && level < .01) return;
        F.forEach(function (f, n) {
          var t = clock - f.x / w * 1.7 - f.y / h * .4, p = Math.sin(Math.PI * t / GUST), wind = level * (CALM + (1 - CALM) * p * p * (.82 + .18 * Math.sin(t * .41)));
          var a = wind * (.052 * Math.sin(t * 1.9 + f.s * 6.3) + .03 * Math.sin(t * 3.1 + n * 1.7));
          g.save(); g.translate(f.x + wind * f.r * .045 * (1 + Math.sin(t * 1.3 + n)), f.y); g.rotate(a); g.drawImage(f.pic, -f.r, -f.r, f.r * 2, f.r * 2); g.restore();
        });
        if (seen && !document.hidden) turn = requestAnimationFrame(frame);
      }
      function go() { if (!turn && seen && !document.hidden) { last = performance.now(); turn = requestAnimationFrame(frame); } }
      function say() { button.textContent = on ? 'Pause motion' : 'Play motion'; }
      if (button) { button.hidden = false; say(); button.addEventListener('click', function () { on = !on; try { localStorage.setItem('motion', on ? 'on' : 'off'); } catch (e) {} say(); if (!on && !seen) { level = 0; g.clearRect(0, 0, w, h); } go(); }); } // paused from the foot of the page: already still when they scroll back up
      if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; go(); }).observe(box);
      document.addEventListener('visibilitychange', go); go();
    }
  }
  first.onload = ready; first.onerror = function () { img.style.opacity = ''; }; first.src = at[4];
  if (img.complete && img.naturalWidth) ready(); else img.addEventListener('load', ready);
})();
