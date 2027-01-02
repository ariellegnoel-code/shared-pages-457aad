/* The A blooms once: one rose opens alone, then the flowers around it, until the letter is whole.
   After that a light breeze crosses it now and then: each flower stirs a little and settles back.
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
    /* the breeze: the same flowers, drawn over the finished letter, turning by a few degrees from left to right */
    function breeze() {
      var CROSS = 2.2, STIR = 2.6, REST = 7, seen = true, wait = 1400, W2 = [.8, 1, .65];
      if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(box);
      (function next() {
        setTimeout(function () {
          if (!seen || document.hidden) { g.clearRect(0, 0, w, h); return next(); }
          var g0 = 0;
          requestAnimationFrame(function gust(now) {
            g0 = g0 || now; var t = (now - g0) / 1000; g.clearRect(0, 0, w, h);
            F.forEach(function (f, n) {
              var q = (t - (f.x / w) * CROSS - f.s * .5) / STIR; if (q <= 0 || q >= 1) return;
              var e = Math.sin(Math.PI * q), a = e * e * Math.sin(q * 9) * .1 * W2[n % 3];
              g.save(); g.globalAlpha = Math.min(1, e * 4); g.translate(f.x + e * e * f.r * .05, f.y); g.rotate(a); g.drawImage(f.pic, -f.r, -f.r, f.r * 2, f.r * 2); g.restore();
            });
            if (t < CROSS + STIR + .6) requestAnimationFrame(gust); else { g.clearRect(0, 0, w, h); next(); }
          });
        }, wait); wait = REST * 1000;
      })();
    }
  }
  first.onload = ready; first.onerror = function () { img.style.opacity = ''; }; first.src = at[4];
  if (img.complete && img.naturalWidth) ready(); else img.addEventListener('load', ready);
})();
