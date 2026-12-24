(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const m of document.querySelectorAll('link[rel="modulepreload"]'))p(m);new MutationObserver(m=>{for(const s of m)if(s.type==="childList")for(const g of s.addedNodes)g.tagName==="LINK"&&g.rel==="modulepreload"&&p(g)}).observe(document,{childList:!0,subtree:!0});function h(m){const s={};return m.integrity&&(s.integrity=m.integrity),m.referrerPolicy&&(s.referrerPolicy=m.referrerPolicy),m.crossOrigin==="use-credentials"?s.credentials="include":m.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function p(m){if(m.ep)return;m.ep=!0;const s=h(m);fetch(m.href,s)}})();const oe=[[0,7,16],[-3,7,14],[-5,4,12],[-8,0,7]],ae=t=>146.83*2**(t/12);function ke(t){const e=t.createGain();e.gain.value=0,e.connect(t.destination);const h=t.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,.28,.17,.07,.04]));function p(i,c,l,u,d,o,f){const x=t.createOscillator();f&&x.setPeriodicWave(f),x.frequency.value=i;const r=t.createGain();r.gain.setValueAtTime(0,l),r.gain.linearRampToValueAtTime(o,l+u),r.gain.exponentialRampToValueAtTime(1e-5,l+u+d);const k=t.createStereoPanner();k.pan.value=c,x.connect(r).connect(k).connect(e),x.start(l),x.stop(l+u+d)}const m=[-.75,.75].map(i=>{const c=t.createBufferSource();c.buffer=t.createBuffer(1,t.sampleRate*7,t.sampleRate);const l=c.buffer.getChannelData(0);for(let f=0;f<l.length;f++)l[f]=Math.random()*2-1;c.loop=!0;const u=t.createBiquadFilter();u.Q.value=-6;const d=t.createGain();d.gain.value=.04;const o=t.createStereoPanner();return o.pan.value=i,c.connect(u).connect(d).connect(o).connect(e),c.start(),u.frequency});let s,g=0,E=0;function w(){const i=t.currentTime,c=7+Math.random()*4;if(m.forEach((l,u)=>{const d=i+u*.65;l.setValueAtTime(320,d),l.exponentialRampToValueAtTime(1100+Math.random()*1100,d+c*.39),l.exponentialRampToValueAtTime(320,d+c*.9)}),oe[g].forEach((l,u)=>{const d=ae(l),o=[.058,.033,.021][u],f=c*(.32+Math.random()*.22);p(d,-.38,i,f,c*1.5,o,h),p(d*1.002,.38,i,f+.6,c*1.6,o,h)}),E++%3===0){const l=ae(oe[g][2]+12);p(l,0,i,.32,7,.04),p(l*2.01,0,i,.15,3,.009),p(l*1.5,.33,i+1.15,.45,6,.016)}g=(g+(Math.random()<.72?1:3))%oe.length,s=setTimeout(w,c*1e3)}return{start(){e.gain.setTargetAtTime(.55,t.currentTime,.32),w()},ring(i,c){const u=[0,2,4,7,9,12,14,16,19,21][Math.min(9,Math.max(0,Math.floor(i*10)))],d=ae(u+12),o=t.currentTime,f=i*1.4-.7;p(d,f,o,.012,5,.085),p(d*2.76,f,o,.006,1.4,.014),p(d/2,0,o,.25,4.5,.06*(1.2-c)),p(d*1.5,-f,o+.34,.05,4,.022)},stop(){clearTimeout(s),e.gain.setTargetAtTime(0,t.currentTime,.045),setTimeout(()=>t.close(),350)}}}const Pe=`#version 300 es
void main() {
  gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1)*4.-1., 0., 1.);
}`,ie=`#version 300 es
precision highp float;
uniform vec2 res, C, sun;
uniform float R, power;
uniform sampler2D mask;
out vec4 color;

// The first morning: fire by the sun, then rose, then violet, over deep blue.
const vec3 GOLD = vec3(1.,.55,.06), EMBER = vec3(1.,.25,.04), ROSE = vec3(1.,.11,.37),
  VIOLET = vec3(.40,.13,1.), AZURE = vec3(.05,.36,1.), AQUA = vec3(.03,.86,.86);

// The color of sunlight that has crossed this much air
vec3 dawn(float d) {
  vec3 c = mix(GOLD,EMBER,smoothstep(.05,.5,d));
  c = mix(c,ROSE,smoothstep(.35,.95,d));
  return mix(c,VIOLET,smoothstep(.8,1.9,d));
}
`,De=`${ie}
void main() {
  vec2 uv = gl_FragCoord.xy/res;
  vec2 p = (uv*2.-1.)*vec2(res.x/res.y,1.);
  float d = length(p-sun);
  vec3 glow = vec3(2.8,1.5,.30)*exp(-d*d*150.) + GOLD*.9*exp(-d*7.) + EMBER*.18*exp(-d*2.);
  float sky = smoothstep(-.004,.004,length(p-C)-R);
  float open = 1.-texture(mask,uv).r;
  color = vec4(glow*sky*open*power,1.);
}`,Fe=`${ie}
uniform sampler2D source;
uniform float reach;
void main() {
  vec2 uv = gl_FragCoord.xy/res;
  vec2 toward = sun/vec2(res.x/res.y,1.)*.5+.5-uv;
  vec3 sum = vec3(0.);
  float total = 0.;
  for (int i = 0; i < 14; i++) {
    float s = float(i)/14.;
    float w = exp(-s*reach*1.7);
    sum += texture(source,uv+toward*s*reach).rgb*w;
    total += w;
  }
  color = vec4(sum/total,1.);
}`,Ie=`${ie}
uniform sampler2D night, rays;
uniform vec4 beam;      // point on the unit sphere, strength
uniform vec4 waves[4];  // origin in p units relative to C, age in seconds
uniform vec3 crests[4], wakes[4];  // the color of each wave, and what it leaves behind
uniform float time, lon, words, flood, px;

const float PI = 3.14159265;

float hash(vec2 v) {
  vec3 q = fract(vec3(v.xyx)*.1031);
  q += dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float hash3(vec3 v) {
  v = fract(v*.1031);
  v += dot(v,v.zyx+31.32);
  return fract((v.x+v.y)*v.z);
}
float noise(vec3 v) {
  vec3 i = floor(v), f = fract(v);
  f = f*f*(3.-2.*f);
  return mix(
    mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float fbm(vec3 v) {
  float sum = 0., a = .5;
  for (int i = 0; i < 5; i++) { sum += a*noise(v); v = v*2.07+7.3; a *= .5; }
  return sum;
}
vec3 stars(vec2 p, float cell, float rare) {
  vec2 g = p/cell, id = floor(g);
  float seed = hash(id);
  if (seed < rare) return vec3(0.);
  vec2 at = .2+.6*vec2(hash(id+17.),hash(id+43.));
  float d = length(g-id-at)*cell/px;
  float twinkle = .72+.28*sin(time*(.6+2.*hash(id+9.))+seed*90.);
  float kind = hash(id+71.);
  vec3 hue = kind < .45 ? vec3(.55,.78,1.25) : kind < .7 ? vec3(1.2,.86,.5) : kind < .87 ? vec3(1.25,.5,.8) : vec3(.5,1.15,1.1);
  return hue*exp(-d*d*.9)*twinkle*pow((seed-rare)/(1.-rare),3.);
}

void main() {
  vec2 uv = gl_FragCoord.xy/res;
  float aspect = res.x/res.y;
  vec2 p = (uv*2.-1.)*vec2(aspect,1.);
  vec2 q = (p-C)/R;
  float r2 = dot(q,q);
  float h = (sqrt(r2)-1.)*R;                    // height above the horizon
  vec3 n = vec3(q,sqrt(max(0.,1.-r2)));
  float ground = smoothstep(px,-px,h);

  // Each wave is an expanding shell. Cut by the globe it hugs the ground, and
  // it carries on into the sky without a break at the horizon.
  vec3 crest = vec3(0.), wake = vec3(0.);
  vec2 bend = vec2(0.);
  for (int i = 0; i < 4; i++) {
    float age = waves[i].w;
    if (age < 0.) continue;
    vec3 away = n*R*vec3(1.,1.,ground)+vec3(p-C-q*R,0.)-waves[i].xyz;
    float d = length(away), front = age*.62+.18*(1.-exp(-age*3.));
    float s = d-front, life = exp(-age*.62);
    crest += (crests[i]*exp(-s*s*900.)+wakes[i]*.55*exp(-pow(s+.055,2.)*1600.))*life;
    wake += mix(wakes[i],crests[i],exp(s*9.))*step(s,0.)*exp(s*3.2)*life;
    bend += away.xy/max(d,.001)*exp(-s*s*260.)*life*.014;
  }

  // A wave outshines what it crosses, so its color stays pure.
  float veil = 1.-.7*min(1.,max(crest.r,max(crest.g,crest.b)));

  vec2 ds = p-sun;
  float d = length(ds);
  float near = exp(-d*1.5);

  // Sky
  vec3 light = vec3(0.);
  if (ground < 1.) {
    vec2 far = p+bend*1.5+vec2(time*.0006,0.);
    float dust = fbm(vec3(far*2.2,3.));
    float band = exp(-pow((far.y-.55-far.x*.32)*2.6,2.));
    vec3 s = stars(far,.02,.80)*.5+stars(far+3.,.045,.72)*1.1+stars(far+9.,.15,.8)*2.2;
    vec3 cloud = mix(AZURE,ROSE,smoothstep(.3,.7,noise(vec3(far*1.3,9.))));
    light += (s*(.5+band)+cloud*(.08+band)*dust*dust*.55)*(1.-.85*power*near)*(.3+.7*power);
    float air = max(h,0.);
    // The deep, then the air in layers: fire at the sun, blue around the rest of the world
    light += power*mix(vec3(.010,.012,.050),vec3(.080,.010,.150),exp(-d*.9)*smoothstep(0.,.9,d));
    light += power*mix(vec3(.02,.42,.62),vec3(1.4,.62,.14),near)*(near*near+.6)*exp(-air*95.);
    light += power*(dawn(d*.9)*.42*near+AZURE*.34*(1.-near))*exp(-air*13.);
    light += power*VIOLET*.10*exp(-air*4.)*smoothstep(0.,.8,d);
    light += power*(vec3(9.,7.,4.)*exp(-d*d*2600.)+vec3(2.2,1.5,.55)*exp(-d*d*320.)+GOLD*.8*exp(-d*13.));
    light = light*veil+crest*.95+wake*(.06+.8*dust*dust);
    light *= 1.-ground;
  }

  // Earth
  if (ground > 0.) {
    vec3 up = vec3(0.,.8192,.5736);              // middle of the visible ground
    vec3 pole = normalize(up*.6018+vec3(-.7986,0.,0.));
    vec3 meridian = normalize(up-pole*dot(up,pole));
    vec3 east = cross(pole,meridian);
    vec3 g = vec3(dot(n,east),dot(n,pole),dot(n,meridian));
    float turn = atan(g.x,g.z)+lon;
    vec2 map = vec2(.5+turn/(2.*PI),.5+asin(clamp(g.y,-1.,1.))/PI);
    vec2 dx = dFdx(map), dy = dFdy(map);
    dx.x -= round(dx.x); dy.x -= round(dy.x);   // no seam at the date line
    float tex = textureGrad(night,map,dx*.6,dy*.6).r;
    float soft = textureGrad(night,map,dx*7.+vec2(.0012,0.),dy*7.+vec2(0.,.0024)).r;
    float land = smoothstep(.03,.2,soft);
    float cities = pow(max(0.,tex-.17),1.15)*smoothstep(.93,.88,g.y); // no cities on the ice
    float halo = max(0.,soft-.11);

    float ca = cos(lon), sa = sin(lon);
    vec3 fixedTo = vec3(g.x*ca+g.z*sa,g.y,g.z*ca-g.x*sa);
    float cloud = fbm(fixedTo*vec3(7.,11.,7.)+fbm(fixedTo*5.+time*.004)*1.6);
    cloud = smoothstep(.5,.82,cloud);
    float spark = .55+.9*noise(fixedTo*420.);

    float lamp = beam.w*exp(-dot(n-beam.xyz,n-beam.xyz)*26.);
    // What is really down there, waiting for light
    float dry = smoothstep(.16,.36,soft);
    vec3 sea = mix(vec3(.01,.13,.80),vec3(.01,.55,.82),noise(fixedTo*6.)*.8);
    vec3 soil = mix(vec3(.02,.70,.24),vec3(1.,.44,.08),dry);
    float polar = smoothstep(.86,.93,g.y);
    vec3 world = mix(sea,mix(soil,vec3(.10,.56,1.),polar),land);

    float depth = smoothstep(-1.05,-.1,p.y);
    float swept = dot(crest,vec3(.34))*3.6+dot(wake,vec3(.34))*1.5;
    vec3 fire = mix(EMBER,vec3(1.,.72,.28),clamp(.3+cities*spark*3.,0.,1.));
    vec3 s = cities*spark*2.7*(1.-.75*cloud)*(fire*(.75+.45*depth+lamp*3.2+swept*.5)+crest*3.+wake*1.2);
    s += halo*(1.-polar)*(vec3(1.,.36,.05)*.85*(.6+lamp*2.)+(crest+wake)*.8);
    // The lamp is a piece of day; a wave lights the ground in its own color
    s += world*(vec3(.17+.16*land)*(1.-min(1.,cities*6.+halo*(1.-polar)))+lamp*vec3(.80,.72,.62)+crest*.35+wake*.12);
    s = s*veil+(crest*.9+wake*.15)*(.7+.6*land);
    s += cloud*(VIOLET*.10+lamp*vec3(.52,.16,.30)+crest*.25+wake*.12);
    s += lamp*vec3(.05,.03,.012);

    // Dawn skims the ground: cloud tops and sea catch it close to the sun.
    float graze = exp(h*8.)*near*near*power;
    s += graze*(dawn(d*1.2)*(.20+.12*land)+mix(GOLD,ROSE,smoothstep(.1,.8,d))*1.5*cloud);
    s += power*exp(h*60.)*(vec3(1.,.50,.10)*near*near+vec3(.02,.42,.62)*.30);
    s += power*exp(h*7.)*mix(AZURE*.24,ROSE*.22,near);
    light += s*mix(.02,1.,power)*ground;
  }

  // Light in the air, in front of everything
  vec3 shafts = texture(rays,uv+bend*.5).rgb;
  float shade = shafts.r;
  shafts = mix(shafts,shafts.r*dawn(d),smoothstep(.1,.7,d))*exp(-d*mix(.45,1.9,ground))*1.3;

  // The name is white: every color of the light, together. It stands in front of
  // the sun, dims the glare around itself, and takes the color of a passing wave.
  vec2 at = uv+bend*vec2(1./aspect,1.)*.5;
  float m = texture(mask,at).r*words;
  vec3 stone = vec3(0.);
  if (m > 0.) {
    // Light caught just inside the edges, strongest on the side that faces the sun
    vec2 e = 1.4/res*max(1.,res.y/900.);
    vec2 slope = vec2(
      texture(mask,at+vec2(e.x,0.)).r-texture(mask,at-vec2(e.x,0.)).r,
      texture(mask,at+vec2(0.,e.y)).r-texture(mask,at-vec2(0.,e.y)).r);
    float facing = max(0.,dot(-slope/max(.001,length(slope)),normalize(-ds)));
    float edge = min(1.,length(slope)*1.2);
    vec3 rim = mix(dawn(d*.85),AQUA,.55*smoothstep(1.1,2.2,d));
    vec3 white = vec3(2.5)*(.08+.92*power);
    stone = white;
    vec3 passing = crest+wake*.2;
    float hit = max(passing.r,max(passing.g,passing.b));
    stone = mix(stone,passing/max(.001,hit)*1.7+.25,min(.85,hit*1.6));
  }
  light += shafts;
  light *= 1.-.55*words*textureLod(mask,at,log2(res.y/90.)).r;

  // Let there be light: the sun takes the whole screen
  float bloom = flood*flood*(3.-2.*flood);
  vec3 day = vec3(1.,.62,.30)*bloom*7.*exp(-d*mix(9.,.05,bloom));

  // Blend the letters after exposure, so their edges stay smooth against the sun.
  vec3 tone = mix(
    pow(1.-exp(-(light+day)*1.35),vec3(.92)),
    pow(1.-exp(-(stone+day)*1.35),vec3(.92)),m);

  // Full daylight: the same dawn, bright enough to read by, with the shadow of
  // the name still moving through it.
  if (flood > .5) {
    float far = d/length(vec2(aspect,1.));
    vec3 morning = mix(vec3(1.,.97,.76),vec3(1.,.83,.30),smoothstep(0.,.32,far));
    morning = mix(morning,vec3(1.,.62,.42),smoothstep(.22,.58,far));
    morning = mix(morning,vec3(1.,.55,.72),smoothstep(.45,.85,far));
    morning = mix(morning,vec3(.60,.72,1.),smoothstep(.75,1.15,far));
    morning *= 1.-vec3(.02,.17,.05)*exp(-shade*5.);
    tone = mix(tone,morning,smoothstep(.6,1.,flood));
  }
  tone += (hash(gl_FragCoord.xy+fract(time)*61.)-.5)*.014;
  color = vec4(tone,1.);
}`;function ne(t,e){const h=t.createProgram();for(const[s,g]of[[t.VERTEX_SHADER,Pe],[t.FRAGMENT_SHADER,e]]){const E=t.createShader(s);t.shaderSource(E,g),t.compileShader(E),t.attachShader(h,E)}if(t.linkProgram(h),!t.getProgramParameter(h,t.LINK_STATUS))throw new Error(t.getAttachedShaders(h).map(s=>t.getShaderInfoLog(s)).join(`
`)||"Link failed");const p={},m=t.getProgramParameter(h,t.ACTIVE_UNIFORMS);for(let s=0;s<m;s++){const g=t.getActiveUniform(h,s).name.replace("[0]","");p[g]=t.getUniformLocation(h,g)}return{id:h,at:p}}async function Ue(t){const e=t.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"});if(!e)throw new Error("WebGL 2 unavailable");const h=new Image;h.src="night.webp",await h.decode();const p=ne(e,De),m=ne(e,Fe),s=ne(e,Ie);e.bindVertexArray(e.createVertexArray());const g=e.getExtension("EXT_color_buffer_float");function E(o,f,x){const r=e.createTexture();return e.activeTexture(e.TEXTURE0+o),e.bindTexture(e.TEXTURE_2D,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,f),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,x),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),r}e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),E(0,e.LINEAR_MIPMAP_LINEAR,e.REPEAT),e.texImage2D(e.TEXTURE_2D,0,e.R8,e.RED,e.UNSIGNED_BYTE,h),e.generateMipmap(e.TEXTURE_2D);const w=e.getExtension("EXT_texture_filter_anisotropic");w&&e.texParameterf(e.TEXTURE_2D,w.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,e.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),E(1,e.LINEAR_MIPMAP_LINEAR,e.CLAMP_TO_EDGE);const i=[2,3].map(o=>({unit:o,texture:E(o,e.LINEAR,e.CLAMP_TO_EDGE),buffer:e.createFramebuffer()}));let c,l,u,d;return{resize(o,f,x,r){c=t.width=Math.round(o*x),l=t.height=Math.round(f*x);const k=Math.min(1,720/Math.max(c,l));u=Math.round(c*k),d=Math.round(l*k),e.activeTexture(e.TEXTURE1),e.texImage2D(e.TEXTURE_2D,0,e.R8,e.RED,e.UNSIGNED_BYTE,r),e.generateMipmap(e.TEXTURE_2D);for(const T of i)e.activeTexture(e.TEXTURE0+T.unit),g?e.texImage2D(e.TEXTURE_2D,0,e.R11F_G11F_B10F,u,d,0,e.RGB,e.HALF_FLOAT,null):e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,u,d,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,T.buffer),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,T.texture,0)},draw(o){function f({id:k,at:T},U,I,_){return e.useProgram(k),e.bindFramebuffer(e.FRAMEBUFFER,U),e.viewport(0,0,I,_),e.uniform2f(T.res,I,_),e.uniform2f(T.C,o.cx,o.cy),e.uniform2f(T.sun,o.sunX,o.sunY),e.uniform1f(T.R,o.radius),e.uniform1f(T.power,o.power),e.uniform1i(T.mask,1),T}const x=()=>e.drawArrays(e.TRIANGLES,0,3);f(p,i[0].buffer,u,d),x();let r=f(m,i[1].buffer,u,d);e.uniform1i(r.source,2),e.uniform1f(r.reach,.07),x(),r=f(m,i[0].buffer,u,d),e.uniform1i(r.source,3),e.uniform1f(r.reach,1),x(),r=f(s,null,c,l),e.uniform1i(r.night,0),e.uniform1i(r.rays,2),e.uniform4fv(r.beam,o.beam),e.uniform4fv(r.waves,o.waves),e.uniform3fv(r.crests,o.crests),e.uniform3fv(r.wakes,o.wakes),e.uniform1f(r.time,o.time),e.uniform1f(r.lon,o.lon),e.uniform1f(r.words,o.words),e.uniform1f(r.flood,o.flood),e.uniform1f(r.px,2/l),x()}}}const O=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t)),re=Math.PI/180,xe=[[[1,.6,.1],[1,.16,.2]],[[.04,.8,1],[.1,.22,1]],[[1,.14,.52],[.52,.12,1]],[[.16,1,.34],[.02,.62,.72]],[[.52,.24,1],[1,.16,.56]],[[1,.36,.12],[1,.66,.12]]];async function Xe({onWave:t}={}){const e=document.querySelector("main"),h=document.querySelector("#sky"),p=document.querySelector("h1"),m=[...document.querySelectorAll("#verse,#open,#sound")],s=matchMedia("(prefers-reduced-motion: reduce)");let g;try{[g]=await Promise.all([Ue(h),document.fonts.load("400 80px GodWaveName","GODWAVE")])}catch(n){return console.warn(n),e.classList.add("fallback","spoken","lit"),{flood(){}}}const E=document.createElement("canvas");let w,i,c,l,u,d=2,o,f=0,x=0,r=0,k=!1,T,U,I,_=0,K=-98*re,M,B=0,X=0,Q=0,j=0;const N=[];let Re=0;const a={beam:[0,0,1,0],waves:new Float32Array(16),crests:new Float32Array(12),wakes:new Float32Array(12),flood:0,power:0,words:0,sunX:0,sunY:0},ce=n=>(n/w*2-1)*c,V=n=>1-n/i*2;function be(){E.width=Math.round(w*o),E.height=Math.round(i*o);const n=E.getContext("2d");n.fillRect(0,0,E.width,E.height),n.scale(o,o);const v=getComputedStyle(p);n.font=`${v.fontWeight} ${v.fontSize} ${v.fontFamily}`,n.fillStyle="#fff";const A=document.createRange();let y=1/0,L=0;for(const P of p.children){const F=P.firstChild;for(let D=0;D<F.length;D++){A.setStart(F,D),A.setEnd(F,D+1);const z=A.getBoundingClientRect(),C=n.measureText(F.data[D]),q=z.top+C.fontBoundingBoxAscent;n.fillText(F.data[D],z.left,q),y=Math.min(y,q-C.actualBoundingBoxAscent),L=Math.max(L,q)}}return{top:y,base:L}}function Y(){w=innerWidth,i=e.clientHeight,c=w/i,o=Math.min(devicePixelRatio,d,Math.sqrt(36e5/(w*i)));const{top:n,base:v}=be(),A=V(v+i*.07);a.radius=.72+.95*c,a.cx=0,a.cy=A-a.radius,u=V(n)-A,l=m.map(y=>y.getBoundingClientRect()),g.resize(w,i,o,E),W()}function J(n,v,A=!0){const y=ce(n)-a.cx,L=V(v)-a.cy,P=Math.sqrt(Math.max(0,a.radius**2-y*y-L*L));N.unshift({x:y,y:L,z:P,born:_,hues:xe[Re++%xe.length]}),N.length=Math.min(4,N.length),Q=0,A&&(t==null||t(n/w,v/i))}function le(n){const v=s.matches,A=n-U,y=Math.min(.1,A/1e3);if(U=n,_+=v?0:y,Q+=y,!k&&!v&&_-I>1&&A<500&&(x+=A,++f===45)){const R=x/f;if(f=x=0,r&&R>r*.9)return d=o/.75,k=!0,Y();if(R>24&&o>.8)return r=R,d=o*.75,Y();r=0}const L=v?99:_-I;L>1.5&&!e.classList.contains("lit")&&(e.classList.add("lit"),J(w/2,i*.74,!1)),a.power=O((L-1.3)/2.6),a.words=O((L-1.4)/1.6);const P=M&&!v?B?Math.exp(-(n-B)/1400):1:0;P<.01&&(M=null);const F=v?1:1-Math.exp(-y*2.6),D=Math.min(c*.82,a.radius*.8),z=v?.16*c:Math.sin(_*.13+.5)*c*.4,C=M?ce(M.x):0,q=M?V(M.y):0,fe=z+(Math.max(-D,Math.min(D,C))-z)*P,me=R=>a.cy+Math.sqrt(a.radius**2-R*R),Me=Math.min(1,Math.max(0,(q-me(fe))/u))*P;a.sunX+=(fe-a.sunX)*F,j+=(u*(.1+.62*Me)-j)*F,a.sunY=me(a.sunX)-.05*(1-a.power)+j*a.power;const ee=(C-a.cx)/a.radius,te=(q-a.cy)/a.radius,he=ee*ee+te*te,ue=M&&he<1?P*a.power:0;ue&&(a.beam=[ee,te,Math.sqrt(1-he),a.beam[3]]),a.beam[3]+=(ue-a.beam[3])*(v?1:1-Math.exp(-y*7));const H=((K/re+180)%360+360)%360-180,Ae=Math.max(O((H+72)/20)*O((-18-H)/20),O((H-128)/25),O((-128-H)/25));v||(K+=y*re*1.3*(1+3*Ae)),Q>9&&!v&&!X&&J(w*(.2+.6*Math.random()),i*(.62+.3*Math.random()),!1);for(let R=0;R<4;R++){const S=N[R],Z=S?_-S.born:-1;a.waves.set(S&&Z<8?[S.x,S.y,S.z,Z]:[0,0,0,-1],R*4),S&&(a.crests.set(S.hues[0],R*3),a.wakes.set(S.hues[1],R*3))}const pe=y/(X?1.5:1.15);a.flood=v?X:Math.max(0,Math.min(1,a.flood+(X?pe:-pe))),a.time=_,a.lon=K,g.draw(a),l.forEach(({left:R,right:S,top:Z,bottom:_e},Le)=>{const ve=M?M.x:-999,ge=M?M.y:-999,Se=Math.hypot(Math.max(R-ve,0,ve-S),Math.max(Z-ge,0,ge-_e));m[Le].classList.toggle("near",Se<90*P)}),v||(T=requestAnimationFrame(le))}function W(){cancelAnimationFrame(T),!document.hidden&&(U=performance.now(),le(U))}function de(n){M={x:n.clientX,y:n.clientY},B=0}const $=()=>{B||(B=performance.now())};return addEventListener("pointermove",de),addEventListener("pointerdown",n=>{de(n),!(s.matches||X||_-I<1.5)&&(n.target.closest("button,a,dialog")||J(n.clientX,n.clientY))}),addEventListener("pointerup",n=>{n.pointerType!=="mouse"&&$()}),addEventListener("pointercancel",$),document.documentElement.addEventListener("pointerleave",$),addEventListener("blur",$),addEventListener("resize",Y),document.addEventListener("visibilitychange",W),s.addEventListener("change",W),h.addEventListener("webglcontextlost",()=>{cancelAnimationFrame(T),e.classList.add("fallback")}),I=0,e.classList.add("spoken"),s.matches&&e.classList.add("lit"),Y(),{flood(n){X=n?1:0,W()}}}const qe=document.querySelector("main"),G=document.querySelector("dialog"),Ee=document.querySelector("#sound"),we=document.querySelector("#status"),Oe=document.querySelector("meta[name=theme-color]");let b;const ze=Xe({onWave:(t,e)=>b==null?void 0:b.ring(t,e)});async function ye(t){qe.classList.toggle("day",t),Oe.content=t?"#ffa98f":"#04020f",(await ze).flood(t)}document.querySelector("#open").onclick=()=>{G.showModal(),ye(!0),b==null||b.ring(.5,.2)};G.addEventListener("close",()=>ye(!1));G.onclick=t=>{t.target===G&&G.close()};function se(t){Ee.setAttribute("aria-pressed",String(t)),we.textContent=t?"Sound on":"Sound off"}function Te(){b==null||b.stop(),b=void 0,se(!1)}Ee.onclick=async()=>{if(b)return Te();let t;try{t=new AudioContext;const e=t.resume(),h=ke(t);b=h,se(!0),await e,b===h&&h.start()}catch{t==null||t.close(),b=void 0,se(!1),we.textContent="Unavailable"}};document.addEventListener("visibilitychange",()=>{document.hidden&&Te()});
