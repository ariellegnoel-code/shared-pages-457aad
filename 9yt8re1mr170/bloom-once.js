/* The A blooms once: one rose opens alone, then the flowers around it, until the letter is whole.
   From then on the wind never stops (Arielle, 2027-01-02: "it should never be in one spot ... always slightly moving").
   The whole letter is one soft sheet: it sways from its feet, a rustle rolls through it, and each flower turns and nods on its own.
   Nothing stands still behind it, so no flower shows twice. Without WebGL the cut out flowers move over the picture, more gently.
   Without JavaScript, or when the visitor asks for less motion, the finished A is simply there. */
(function () {
  var box = document.querySelector('.a'), img = box.querySelector('img'), L = window.LETTER;
  if (!L || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ALONE = 1.05, SPREAD = 2.45, OPEN = 1.35;          /* seconds: the rose by itself, the spread, one flower opening */
  var SWAY = 1, RUSTLE = 1.2, TURN = 1.3, PACE = 1;          /* the wind: how far the letter sways, how far the rustle moves it, how far each flower turns, how fast */
  var b = box.dataset.box.split(' ').map(Number);        /* where the letter sits in its picture: left, top, right, bottom, as parts of 1 */
  var at = box.dataset.rose.split(' '), first = new Image(), left = 2; /* the rose: its place in the picture, then its own cutout */
  var sin = Math.sin, cos = Math.cos;
  img.style.opacity = 0;
  function ready() { if (!--left) go(); }

  /* ---------- the wind. x and y are parts of the picture; every answer is in parts of its width ---------- */
  /* each wave pairs a sine across with a cosine up, so a point travels in a small loop and is never at rest */
  function gust(x, y, t) { var p = t * .8 - x * 2.6 - y * .7; return .72 + .2 * sin(p) + .08 * sin(p * 2.3 + 1); }
  function wind(x, y, t, o) {
    var g = gust(x, y, t), lean = .35 + .65 * (1 - y), s = t * 1.05 - y * 1.1, r = t * 2.3 - x * 8 - y * 4, q = t * 3.4 + x * 5 - y * 9;
    o[0] = SWAY * lean * (.0085 * sin(s) + .005 * g) + RUSTLE * g * (.0042 * sin(r) + .0018 * sin(q));
    o[1] = SWAY * lean * .0028 * cos(s) + RUSTLE * g * (.0036 * cos(r) + .0016 * cos(q));
  }
  function turn(f, t) {                                  /* one flower on its stem: how far it is turned, moved and tipped */
    var g = gust(f.u, f.v, t), p = f.p;
    f.a = TURN * g * (.085 * sin(t * f.w + p) + .04 * sin(t * f.w * 1.73 + p * 2.1));
    f.sx = TURN * g * f.e * .07 * sin(t * f.w * .9 + p * 1.3); f.sy = TURN * g * f.e * .07 * cos(t * f.w * .9 + p * 1.3);
    f.z = TURN * g * .035 * sin(t * f.w * 1.2 + p * 3);
  }

  function go() {
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), W = img.naturalWidth, H = img.naturalHeight;
    var k = Math.min(1.5, img.clientWidth * Math.min(devicePixelRatio || 1, 2) / W), w = cv.width = Math.round(W * k), h = cv.height = Math.round(H * k);
    cv.setAttribute('aria-hidden', 'true');
    var F = [], i, far = 0, C = L.cells, rose = [.548, .187];
    for (i = 0; i < C.length; i += 3) {
      var u = C[i], v = C[i + 1], dx = u - rose[0], dy = v - rose[1], d = Math.sqrt(dx * dx + dy * dy), n = i / 3;
      var f = { u: b[0] + u * (b[2] - b[0]), v: b[1] + v / L.ratio * (b[3] - b[1]), e: C[i + 2] * (b[2] - b[0]), d: d, s: (i * 37 % 11) / 11, p: n * 2.399, w: 1.5 + (n * 29 % 17) / 17 };
      f.x = f.u * w; f.y = f.v * h; f.r = f.e * w * 1.35; F.push(f); far = Math.max(far, d);
    }
    F.sort(function (p, q) { return q.d - p.d; });       /* flowers nearest the rose lie on top */
    var near = F[F.length - 1], rb = at.slice(0, 4).map(Number), lead = { s: .15, t: .35, p: near.p, w: near.w, e: near.e };
    lead.u = (rb[0] + rb[2]) / 2; lead.v = (rb[1] + rb[3]) / 2; lead.x = lead.u * w; lead.y = lead.v * h; lead.r = (rb[2] - rb[0]) / 2 * w;
    F.forEach(function (f) {
      var s = document.createElement('canvas'), c = s.getContext('2d'), z = s.width = s.height = Math.ceil(f.r * 2), m = c.createRadialGradient(f.r, f.r, f.r * .62, f.r, f.r, f.r);
      m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = m; c.fillRect(0, 0, z, z);
      c.globalCompositeOperation = 'source-in'; c.drawImage(img, (f.r - f.x), (f.r - f.y), w, h); f.pic = s;
      f.t = .35 + ALONE + Math.pow(f.d / far, .85) * SPREAD + f.s * .35;
    });
    lead.pic = first;
    var live = sheet(F, w, h); box.appendChild(cv);      /* the sheet lies under the opening flowers */
    F.push(lead);

    var end = .35 + ALONE + SPREAD + .35 + OPEN, t = 0, clock = 0, last = 0, level = 0, seen = true, next = 0, o = [0, 0], button = document.querySelector('.motion');
    var on = true; try { on = localStorage.getItem('motion') !== 'off'; } catch (e) {}

    /* the cut out flowers, moving on the same wind as the sheet */
    function flowers(much) {
      g.clearRect(0, 0, w, h);
      F.forEach(function (f) {
        var q = Math.min(1, Math.max(0, (t - f.t) / OPEN)); if (!q) return; var e = 1 - Math.pow(1 - q, 4), z = .12 + .88 * e, m = much * e;
        wind(f.u, f.v, clock, o); turn(f, clock);
        g.save(); g.globalAlpha = Math.min(1, q * 3); g.translate(f.x + (o[0] + f.sx) * m * w, f.y + (o[1] + f.sy) * m * w); g.rotate((1 - e) * (f.s - .5) * 1.6 + f.a * m); g.scale(z, z); g.drawImage(f.pic, -f.r, -f.r, f.r * 2, f.r * 2); g.restore();
      });
    }
    function frame(now) {
      var dt = Math.min(.05, (now - last) / 1000); last = now; next = 0; t += dt; clock += dt * PACE;
      level += ((on ? 1 : 0) - level) * Math.min(1, dt * 1.5);
      var whole = Math.min(1, Math.max(0, (t - end + .9) / .9)), gone = Math.min(1, Math.max(0, (t - end) / .7));
      if (live) {
        if (whole) { live.draw(clock, level); live.canvas.style.opacity = whole; }
        if (gone < 1) { flowers(level); cv.style.opacity = 1 - gone; } else if (cv.parentNode) box.removeChild(cv);
      } else { img.style.opacity = whole; flowers(level * (1 - .6 * whole)); }
      if (t > end + .7 && !on && level < .004) { if (live) live.draw(clock, 0); return; }   /* paused: the finished letter, still */
      wake();
    }
    function wake() { if (!next && seen && !document.hidden) next = requestAnimationFrame(frame); }
    function start() { if (!next) { last = performance.now(); wake(); } }
    function say() { button.textContent = on ? 'Pause motion' : 'Play motion'; }
    /* it rests while nobody can see it, and the Pause motion button at the foot of the page lets it die down and stop */
    if (button) { button.hidden = false; say(); button.addEventListener('click', function () { on = !on; try { localStorage.setItem('motion', on ? 'on' : 'off'); } catch (e) {} say(); if (!on && !seen) { level = 0; if (live) live.draw(clock, 0); } start(); }); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; start(); }).observe(box);
    document.addEventListener('visibilitychange', start);
    if (live) live.canvas.addEventListener('webglcontextlost', function () { live = null; img.style.opacity = ''; if (!cv.parentNode) box.appendChild(cv); cv.style.opacity = 1; start(); });
    start();
  }

  /* ---------- the letter as one soft sheet of small squares that the wind bends ---------- */
  function sheet(F, w, h) {
    var NX = 100, NY = 102, PAD = .05, cv = document.createElement('canvas'), gl = null, i, j, n = 0;
    try { gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); } catch (e) {}
    if (!gl) return null;
    cv.width = Math.round(w * (1 + 2 * PAD)); cv.height = Math.round(h * (1 + 2 * PAD)); cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'opacity:0;inset:auto;left:' + -PAD * 100 + '%;top:' + -PAD * 100 + '%;width:' + (1 + 2 * PAD) * 100 + '%;height:' + (1 + 2 * PAD) * 100 + '%';
    function shader(type, code) { var s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return s; }
    var P = gl.createProgram();
    gl.attachShader(P, shader(gl.VERTEX_SHADER, 'attribute vec2 r;attribute vec3 p;varying vec2 v;varying float l;void main(){v=r;l=p.z;gl_Position=vec4((p.xy*2.-1.)*vec2(1.,-1.)/' + (1 + 2 * PAD).toFixed(4) + ',0.,1.);}'));
    gl.attachShader(P, shader(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D s;varying vec2 v;varying float l;void main(){vec4 c=texture2D(s,v);gl_FragColor=vec4(min(c.rgb*l,vec3(c.a)),c.a);}'));
    gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return null; gl.useProgram(P);
    var count = (NX + 1) * (NY + 1), rest = new Float32Array(count * 2), now = new Float32Array(count * 3), who = [], ids = new Uint16Array(NX * NY * 6), high = h / w;
    for (j = 0; j <= NY; j++) for (i = 0; i <= NX; i++, n++) {
      var x = rest[n * 2] = i / NX, y = rest[n * 2 + 1] = j / NY, sum = 0, mine = [];
      F.forEach(function (f) { var R = f.e * 1.45, dx = x - f.u, dy = (y - f.v) * high, q = 1 - (dx * dx + dy * dy) / (R * R); if (q > 0) { q *= q; sum += q; mine.push(f, q, dx, dy); } });
      if (sum > 1) for (var m = 1; m < mine.length; m += 4) mine[m] /= sum;
      who.push(mine);
    }
    for (j = 0, n = 0; j < NY; j++) for (i = 0; i < NX; i++) { var a = j * (NX + 1) + i, c = a + NX + 1; ids[n++] = a; ids[n++] = c; ids[n++] = a + 1; ids[n++] = a + 1; ids[n++] = c; ids[n++] = c + 1; }
    function buffer(name, size, data, use) { var B = gl.createBuffer(), p = gl.getAttribLocation(P, name); gl.bindBuffer(gl.ARRAY_BUFFER, B); gl.bufferData(gl.ARRAY_BUFFER, data, use); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, size, gl.FLOAT, false, 0, 0); }
    buffer('r', 2, rest, gl.STATIC_DRAW); buffer('p', 3, now, gl.DYNAMIC_DRAW);   /* the moving one stays bound */
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ids, gl.STATIC_DRAW);
    var flat = document.createElement('canvas'), fc = flat.getContext('2d'); flat.width = w; flat.height = h; fc.imageSmoothingQuality = 'high'; fc.drawImage(img, 0, 0, w, h);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, flat);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (s) { gl.texParameteri(gl.TEXTURE_2D, s[0], s[1]); });
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); box.appendChild(cv);
    var o = [0, 0];
    function draw(t, level) {
      F.forEach(function (f) { turn(f, t); f.c = cos(f.a) * (1 + f.z) - 1; f.q = sin(f.a) * (1 + f.z); });
      for (var n = 0; n < count; n++) {
        var x = rest[n * 2], y = rest[n * 2 + 1], X = 0, Y = 0, l = 0, mine = who[n];
        wind(x, y, t, o); X = o[0]; Y = o[1];
        for (var m = 0; m < mine.length; m += 4) { var f = mine[m], q = mine[m + 1], dx = mine[m + 2], dy = mine[m + 3]; X += q * (f.c * dx - f.q * dy + f.sx); Y += q * (f.q * dx + f.c * dy + f.sy); l += q * f.z; }
        now[n * 3] = x + X * level; now[n * 3 + 1] = y + Y * level / high; now[n * 3 + 2] = 1 + l * level * 3;   /* a flower that tips toward the light is a little brighter */
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, now); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, ids.length, gl.UNSIGNED_SHORT, 0);
    }
    return { canvas: cv, draw: draw };
  }

  first.onload = ready; first.onerror = function () { img.style.opacity = ''; }; first.src = at[4];
  if (img.complete && img.naturalWidth) ready(); else img.addEventListener('load', ready);
})();
