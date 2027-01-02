(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const h of document.querySelectorAll('link[rel="modulepreload"]'))l(h);new MutationObserver(h=>{for(const d of h)if(d.type==="childList")for(const E of d.addedNodes)E.tagName==="LINK"&&E.rel==="modulepreload"&&l(E)}).observe(document,{childList:!0,subtree:!0});function u(h){const d={};return h.integrity&&(d.integrity=h.integrity),h.referrerPolicy&&(d.referrerPolicy=h.referrerPolicy),h.crossOrigin==="use-credentials"?d.credentials="include":h.crossOrigin==="anonymous"?d.credentials="omit":d.credentials="same-origin",d}function l(h){if(h.ep)return;h.ep=!0;const d=u(h);fetch(h.href,d)}})();const ye=[[0,7,16],[-3,7,14],[-5,4,12],[-8,0,7]],O=t=>146.83*2**(t/12);function je(t){const e=t.createGain();e.gain.value=0,e.connect(t.destination);const u=t.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,.28,.17,.07,.04]));function l(a,c,s,n,f,m,r){const R=t.createOscillator();r&&R.setPeriodicWave(r),R.frequency.value=a;const x=t.createGain();x.gain.setValueAtTime(0,s),x.gain.linearRampToValueAtTime(m,s+n),x.gain.exponentialRampToValueAtTime(1e-5,s+n+f);const S=t.createStereoPanner();S.pan.value=c,R.connect(x).connect(S).connect(e),R.start(s),R.stop(s+n+f)}const h=[-.75,.75].map(a=>{const c=t.createBufferSource();c.buffer=t.createBuffer(1,t.sampleRate*7,t.sampleRate);const s=c.buffer.getChannelData(0);for(let r=0;r<s.length;r++)s[r]=Math.random()*2-1;c.loop=!0;const n=t.createBiquadFilter();n.Q.value=-6;const f=t.createGain();f.gain.value=.04;const m=t.createStereoPanner();return m.pan.value=a,c.connect(n).connect(f).connect(m).connect(e),c.start(),n.frequency});let d,E,T,g=0,b=0;function I(){if(t.state!=="running")return void(d=setTimeout(I,500));const a=t.currentTime,c=7+Math.random()*4;if(h.forEach((s,n)=>{const f=a+n*.65;s.setValueAtTime(320,f),s.exponentialRampToValueAtTime(1100+Math.random()*1100,f+c*.39),s.exponentialRampToValueAtTime(320,f+c*.9)}),ye[g].forEach((s,n)=>{const f=O(s),m=[.058,.033,.021][n],r=c*(.32+Math.random()*.22);l(f,-.38,a,r,c*1.5,m,u),l(f*1.002,.38,a,r+.6,c*1.6,m,u)}),b++%3===0){const s=O(ye[g][2]+12);l(s,0,a,.32,7,.04),l(s*2.01,0,a,.15,3,.009),l(s*1.5,.33,a+1.15,.45,6,.016)}g=(g+(Math.random()<.72?1:3))%ye.length,d=setTimeout(I,c*1e3)}return{scan(){if(E||T)return;E=!0;const a=t.currentTime;e.gain.setTargetAtTime(.55,a,.12),l(O(-12),0,a,1.1,.9,.12,u),l(O(-5),0,a+.3,.9,.8,.05,u),[0,4,7,9,12].forEach((c,s)=>l(O(c+12),s%2?.3:-.3,a+.1+s*.2,.01,.35,.03))},start(){if(T)return;T=!0;const a=t.currentTime;e.gain.setTargetAtTime(.55,a,.03),l(O(-12),0,a,.02,5,.3),[0,7,12,16,19].forEach((c,s)=>l(O(c),s%2?.4:-.4,a+s*.07,.05,5,.06,u)),I()},ring(a,c){const n=[0,2,4,7,9,12,14,16,19,21][Math.min(9,Math.max(0,Math.floor(a*10)))],f=O(n+12),m=t.currentTime,r=a*1.4-.7;l(f,r,m,.012,5,.085),l(f*2.76,r,m,.006,1.4,.014),l(f/2,0,m,.25,4.5,.06*(1.2-c)),l(f*1.5,-r,m+.34,.05,4,.022)},stop(){clearTimeout(d),e.gain.setTargetAtTime(0,t.currentTime,.045),setTimeout(()=>t.close(),350)}}}const Je=`#version 300 es
void main() {
  gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1)*4.-1., 0., 1.);
}`,Me=`#version 300 es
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
`,et=`${Me}
void main() {
  vec2 uv = gl_FragCoord.xy/res;
  vec2 p = (uv*2.-1.)*vec2(res.x/res.y,1.);
  float d = length(p-sun);
  vec3 glow = vec3(2.8,1.5,.30)*exp(-d*d*150.) + GOLD*.9*exp(-d*7.) + EMBER*.18*exp(-d*2.);
  float sky = smoothstep(-.004,.004,length(p-C)-R);
  float open = 1.-texture(mask,uv).r;
  color = vec4(glow*sky*open*power,1.);
}`,tt=`${Me}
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
}`,ot=`${Me}
uniform sampler2D night, rays;
uniform vec4 beam;      // point on the unit sphere, strength
uniform vec4 waves[4];  // origin in p units relative to C, age in seconds
uniform vec3 crests[4], wakes[4];  // the color of each wave, and what it leaves behind
uniform float time, lon, words, flood, px;
uniform vec4 hints[2];  // center, radius, strength: a glimpse of color before the first touch
uniform vec4 waking;    // where the first touch landed, how far its color has spread, how much is left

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
    light += (s*(.5+band)+cloud*(.08+band)*dust*dust*.55)*(1.-.85*power*near)*(.07+.93*power);
    float air = max(h,0.);
    // The deep, then the air in layers: fire at the sun, blue around the rest of the world
    light += power*mix(vec3(.010,.012,.050),vec3(.080,.010,.150),exp(-d*.9)*smoothstep(0.,.9,d));
    light += power*mix(vec3(.02,.42,.62),vec3(1.4,.62,.14),near)*(near*near+.6)*exp(-air*95.);
    light += power*(dawn(d*.9)*.42*near+AZURE*.34*(1.-near))*exp(-air*13.);
    light += power*VIOLET*.10*exp(-air*4.)*smoothstep(0.,.8,d);
    light += power*(vec3(9.,7.,4.)*exp(-d*d*2600.)+vec3(2.2,1.5,.55)*exp(-d*d*320.)+GOLD*.8*exp(-d*13.));
    // In the dark, only a breath of light shows where the planet is
    light += (1.-power)*(.010+.030*exp(-air*16.)+.055*exp(-air*110.));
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
    light += s*mix(.004,1.,power)*ground;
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
    stone = mix(white,(rim*1.5+.42)*power,edge*(.3+.6*facing));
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
  // Black and white until someone touches it; then the color arrives as a widening ring.
  float awake = smoothstep(0.,.5,waking.z-length(p-waking.xy))*smoothstep(0.,1.,waking.w);
  for (int i = 0; i < 2; i++) awake = max(awake,hints[i].w*(1.-smoothstep(hints[i].z*.2,hints[i].z,length(p-hints[i].xy))));
  tone = mix(vec3(dot(tone,vec3(.36,.52,.12))),tone,awake);
  tone += (hash(gl_FragCoord.xy+fract(time)*61.)-.5)*.014;
  color = vec4(tone,1.);
}`;function Ee(t,e){const u=t.createProgram();for(const[d,E]of[[t.VERTEX_SHADER,Je],[t.FRAGMENT_SHADER,e]]){const T=t.createShader(d);t.shaderSource(T,E),t.compileShader(T),t.attachShader(u,T)}if(t.linkProgram(u),!t.getProgramParameter(u,t.LINK_STATUS))throw new Error(t.getAttachedShaders(u).map(d=>t.getShaderInfoLog(d)).join(`
`)||"Link failed");const l={},h=t.getProgramParameter(u,t.ACTIVE_UNIFORMS);for(let d=0;d<h;d++){const E=t.getActiveUniform(u,d).name.replace("[0]","");l[E]=t.getUniformLocation(u,E)}return{id:u,at:l}}async function at(t){const e=t.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"});if(!e)throw new Error("WebGL 2 unavailable");const u=new Image;u.src="night.webp",await u.decode();const l=Ee(e,et),h=Ee(e,tt),d=Ee(e,ot);e.bindVertexArray(e.createVertexArray());const E=e.getExtension("EXT_color_buffer_float");function T(n,f,m){const r=e.createTexture();return e.activeTexture(e.TEXTURE0+n),e.bindTexture(e.TEXTURE_2D,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,f),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,m),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),r}e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),T(0,e.LINEAR_MIPMAP_LINEAR,e.REPEAT),e.texImage2D(e.TEXTURE_2D,0,e.R8,e.RED,e.UNSIGNED_BYTE,u),e.generateMipmap(e.TEXTURE_2D);const g=e.getExtension("EXT_texture_filter_anisotropic");g&&e.texParameterf(e.TEXTURE_2D,g.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,e.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),T(1,e.LINEAR_MIPMAP_LINEAR,e.CLAMP_TO_EDGE);const b=[2,3].map(n=>({unit:n,texture:T(n,e.LINEAR,e.CLAMP_TO_EDGE),buffer:e.createFramebuffer()}));let I,a,c,s;return{resize(n,f,m,r){I=t.width=Math.round(n*m),a=t.height=Math.round(f*m);const R=Math.min(1,720/Math.max(I,a));c=Math.round(I*R),s=Math.round(a*R),e.activeTexture(e.TEXTURE1),e.texImage2D(e.TEXTURE_2D,0,e.R8,e.RED,e.UNSIGNED_BYTE,r),e.generateMipmap(e.TEXTURE_2D);for(const x of b)e.activeTexture(e.TEXTURE0+x.unit),E?e.texImage2D(e.TEXTURE_2D,0,e.R11F_G11F_B10F,c,s,0,e.RGB,e.HALF_FLOAT,null):e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,c,s,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,x.buffer),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,x.texture,0)},draw(n){function f({id:R,at:x},S,L,M){return e.useProgram(R),e.bindFramebuffer(e.FRAMEBUFFER,S),e.viewport(0,0,L,M),e.uniform2f(x.res,L,M),e.uniform2f(x.C,n.cx,n.cy-n.lift),e.uniform2f(x.sun,n.sunX,n.sunY-n.lift),e.uniform1f(x.R,n.radius),e.uniform1f(x.power,n.power),e.uniform1i(x.mask,1),x}const m=()=>e.drawArrays(e.TRIANGLES,0,3);f(l,b[0].buffer,c,s),m();let r=f(h,b[1].buffer,c,s);e.uniform1i(r.source,2),e.uniform1f(r.reach,.07),m(),r=f(h,b[0].buffer,c,s),e.uniform1i(r.source,3),e.uniform1f(r.reach,1),m(),r=f(d,null,I,a),e.uniform1i(r.night,0),e.uniform1i(r.rays,2),e.uniform4fv(r.beam,n.beam),e.uniform4fv(r.waves,n.waves),e.uniform3fv(r.crests,n.crests),e.uniform3fv(r.wakes,n.wakes),e.uniform4fv(r.waking,n.dawn),e.uniform4fv(r.hints,n.hints),e.uniform1f(r.time,n.time),e.uniform1f(r.lon,n.lon),e.uniform1f(r.words,n.words*(1-n.rise)),e.uniform1f(r.flood,LOOK.lift?0:n.flood),e.uniform1f(r.px,2/a),m()}}}const N=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t)),Te=Math.PI/180,Oe=[[[1,.6,.1],[1,.16,.2]],[[.04,.8,1],[.1,.22,1]],[[1,.14,.52],[.52,.12,1]],[[.16,1,.34],[.02,.62,.72]],[[.52,.24,1],[1,.16,.56]],[[1,.36,.12],[1,.66,.12]]];const LOOK={lift:.66,bar:"#0a0620"},zT=document.querySelector("#touch");async function nt({onWave:t}={}){const e=document.querySelector("main"),u=document.querySelector("#sky"),l=document.querySelector("h1"),h=[...document.querySelectorAll("#open")],d=matchMedia("(prefers-reduced-motion: reduce)");let E=0,T=e.dataset.entry==="print",g=0,b=T?1/0:-1;const I=new URLSearchParams(location.search).has("mono");let a,c=!1,s,n=0,f=()=>{};function m(o){T||!a&&(o==null?void 0:o.type)==="pointerdown"&&o.pointerType!=="mouse"||(clearTimeout(s),s=setTimeout(r,1e4),!c&&(b===1/0&&(b=g-1.3),!I&&(c=!0,e.classList.add("awake"),!a&&(E=0,a=o!=null&&o.clientX||o!=null&&o.clientY?{x:o.clientX,y:o.clientY}:{x:innerWidth/2,y:innerHeight/2}),f())))}function r(){if(n)return void(s=setTimeout(r,1e4));c=!1,e.classList.remove("awake"),f()}addEventListener("pointerdown",m,!0),addEventListener("click",m,!0);function R(o){T=!1,m({clientX:o.clientX,clientY:o.clientY}),f()}let x;try{[x]=await Promise.all([at(u),document.fonts.load('700 80px "Godwave Title"',"GODWAVE")])}catch(o){return console.warn(o),e.classList.add("fallback","ready","lit"),{enter:R,flood(p){n=p?1:0,m()}}}const S=document.createElement("canvas");let L,M,C,Le,ce,le=2,D,de=0,fe=0,j=0,ke=!1,ue,J,me=-98*Te,k,ee=0,he=0,pe=0;let zH=0,zL=0,zA=0,zC={x:0,y:0};const te=[],i={beam:[0,0,1,0],waves:new Float32Array(16),crests:new Float32Array(12),wakes:new Float32Array(12),flood:0,power:0,words:0,sunX:0,sunY:0,dawn:[0,0,0,0],hints:new Float32Array(8),lift:0,rise:0},ge=o=>(o/L*2-1)*C,W=o=>1-o/M*2;function We(){S.width=Math.round(L*D),S.height=Math.round(M*D);const o=S.getContext("2d");o.fillRect(0,0,S.width,S.height),o.scale(D,D);const p=getComputedStyle(l);o.font=`${p.fontWeight} ${p.fontSize} ${p.fontFamily}`,o.fillStyle="#fff";const P=document.createRange();let w=1/0,A=0;for(const F of l.children){const q=F.firstChild;for(let U=0;U<q.length;U++){P.setStart(q,U),P.setEnd(q,U+1);const $=P.getBoundingClientRect(),H=o.measureText(q.data[U]),G=$.top+H.fontBoundingBoxAscent;o.fillText(q.data[U],$.left,G),w=Math.min(w,G-H.actualBoundingBoxAscent),A=Math.max(A,G)}}return{top:w,base:A}}function oe(){L=innerWidth,M=e.clientHeight,C=L/M,D=Math.min(devicePixelRatio,le,Math.sqrt(36e5/(L*M)));const{top:o,base:p}=We(),P=parseFloat(getComputedStyle(l).marginBottom)||0,w=W(p+P+M*.022);i.radius=.72+.95*C,i.cx=0,i.cy=w-i.radius,ce=W(o)-w,Le=h.map(A=>A.getBoundingClientRect()),zC=(A=>({x:A.x+A.width/2,y:A.y+A.height/2}))(document.querySelector(".ring").getBoundingClientRect()),x.resize(L,M,D,S),B()}function ve(o,p,P=!0){const w=ge(o)-i.cx,A=W(p)-i.cy,F=Math.sqrt(Math.max(0,i.radius**2-w*w-A*A));te.unshift({x:w,y:A,z:F,born:g,hues:Oe[E++%Oe.length]}),te.length=Math.min(4,te.length),he=0,P&&(t==null||t(o/L,p/M))}function _e(o){const p=d.matches,P=o-J,w=Math.min(.1,P/1e3);if(J=o,g+=p?0:w,he+=w,!ke&&!p&&g-b>1&&P<500&&(fe+=P,++de===45)){const y=fe/de;if(de=fe=0,j&&y>j*.9)return le=D/.75,ke=!0,oe();if(y>24&&D>.8)return j=y,le=D*.75,oe();j=0}if(a){a.at===void 0&&(a.at=Math.max(g,b+1.5),i.dawn[3]=1);const y=Math.max(0,g-a.at);i.dawn=[ge(a.x),W(a.y),p?99:y*.9+y*y*.7,p?+c:Math.max(0,Math.min(1,i.dawn[3]+(c?w/.8:-w/3)))],!c&&!i.dawn[3]&&(a=void 0)}const A=b===1/0?0:p?99:g-b;A>1.5&&!e.classList.contains("lit")&&(e.classList.add("lit"),p||ve((a==null?void 0:a.x)??L/2,(a==null?void 0:a.y)??M*.74,!1)),i.power=N((A-1.3)/2),i.words=N((A-1.4)/1.6);const F=k&&!p?ee?Math.exp(-(o-ee)/1400):1:0;F<.01&&(k=null);const q=p?1:1-Math.exp(-w*2.6),U=Math.min(C*.82,i.radius*.8),$=p?.16*C:Math.sin(g*.13+.5)*C*.4,H=k?ge(k.x):0,G=k?W(k.y):0,Pe=$+(Math.max(-U,Math.min(U,H))-$)*F,Xe=y=>i.cy+Math.sqrt(i.radius**2-y*y),$e=Math.min(1,Math.max(0,(G-Xe(Pe))/ce))*F;i.sunX+=(Pe-i.sunX)*q,pe+=(ce*(.1+.62*$e)-pe)*q,i.sunY=Xe(i.sunX)-.05*(1-i.power)+pe*i.power;const xe=(H-i.cx)/i.radius,we=(G-i.cy)/i.radius,Ie=xe*xe+we*we,De=k&&Ie<1?F*i.power:0;De&&(i.beam=[xe,we,Math.sqrt(1-Ie),i.beam[3]]),i.beam[3]+=(De-i.beam[3])*(p?1:1-Math.exp(-w*7));const ne=((me/Te+180)%360+360)%360-180,He=Math.max(N((ne+72)/20)*N((-18-ne)/20),N((ne-128)/25),N((-128-ne)/25));p||(me+=w*Te*1.3*(1+3*He)),b<g&&he>9&&!p&&!n&&ve(L*(.2+.6*Math.random()),M*(.62+.3*Math.random()),!1);for(let y=0;y<4;y++){const X=te[y],re=X?g-X.born:-1;i.waves.set(X&&re<8?[X.x,X.y,X.z,re]:[0,0,0,-1],y*4),X&&(i.crests.set(X.hues[0],y*3),i.wakes.set(X.hues[1],y*3))}const Fe=w/(n?1.5:1.15);i.flood=p?n:Math.max(0,Math.min(1,i.flood+(n?Fe:-Fe))),zH+=((c||n||A<3?0:1)-zH)*(p?1:1-Math.exp(-w*(c?6:1.5))),zL+=((k?F:0)-zL)*(p?1:1-Math.exp(-w*5)),zA=p?.7:Math.sin(Math.PI*(g/6%1))**2,i.hints.set([ge(zC.x),W(zC.y),.12+zA*1.05,zH*Math.min(1,zA*1.5),k?ge(k.x):0,k?W(k.y):0,.5,zH*zL]),zT.style.setProperty("--breath",zA.toFixed(3)),i.rise=LOOK.lift?N(i.flood):0,i.lift=Math.min(.95,LOOK.lift*Math.max(1,900/M))*i.rise,i.time=g,i.lon=me,x.draw(i),Le.forEach(({left:y,right:X,top:re,bottom:Ke},Ze)=>{const Ue=k?k.x:-999,qe=k?k.y:-999,Qe=Math.hypot(Math.max(y-Ue,0,Ue-X),Math.max(re-qe,0,qe-Ke));h[Ze].classList.toggle("near",Qe<90*F)}),p||(ue=requestAnimationFrame(_e))}function B(){cancelAnimationFrame(ue),!document.hidden&&(J=performance.now(),_e(J))}function Se(o){k={x:o.clientX,y:o.clientY},ee=0}const ae=()=>{ee||(ee=performance.now())};return addEventListener("pointermove",Se),addEventListener("pointerdown",o=>{if(Se(o),d.matches)return B();n||g-b<1.5||o.target.closest("button:not(#touch),a,dialog")||ve(o.clientX,o.clientY)}),addEventListener("pointerup",o=>{o.pointerType!=="mouse"&&ae()}),addEventListener("pointercancel",ae),document.documentElement.addEventListener("pointerleave",ae),addEventListener("blur",ae),addEventListener("resize",oe),document.addEventListener("visibilitychange",B),d.addEventListener("change",B),u.addEventListener("webglcontextlost",()=>{cancelAnimationFrame(ue),e.classList.add("fallback")}),f=()=>{d.matches&&B()},oe(),e.classList.add("ready"),{enter:R,flood(o){n=o?1:0,m(),B()}}}const V=document.querySelector("main"),K=document.querySelector("dialog"),rt=document.querySelector("meta[name=theme-color]"),ie=nt({onWave:(t,e)=>Ne(t,e)});async function Ce(t){V.classList.toggle("day",t),rt.content=t?LOOK.bar:"#000000",(await ie).flood(t)}document.querySelector("#open").onclick=()=>{K.showModal(),Ce(!0),Ne(.5,.2)};K.addEventListener("close",()=>Ce(!1));K.onclick=t=>{t.target===K&&K.close()};let v,z,Z,be,Re;const _=document.querySelector("#print");let Q=!_,ze,se,Y;function Be(){if(document.hidden||!window.AudioContext)return;navigator.audioSession&&(navigator.audioSession.type="playback");const t=performance.now();v&&v.currentTime!==be?(be=v.currentTime,Re=t):v&&t-Re>1e3&&Ye(),v||(v=new AudioContext,z=je(v),be=v.currentTime,Re=t,v.onstatechange=Ge),v.state!=="running"&&v.resume().catch(()=>{})}function Ge(){if(v.state==="running"){if(se)return Ae();if(!Q)return z.scan();z.start(),Z&&z.ring(...Z),Z=void 0}}function Ne(t,e){Q&&(v==null?void 0:v.state)==="running"?z.ring(t,e):Z=[t,e]}function Ye(){v&&(v.onstatechange=null,z.stop(),v=z=void 0)}function Ve(t){var u,l;const e=t.type==="touchend"||t.type.startsWith("pointer")&&t.pointerType!=="mouse";if(Q)e||V.classList.add("begun");else if(se)t.type==="click"&&setTimeout(Ae,500);else if((l=(u=t.target).closest)!=null&&l.call(u,"#print"))it(t);else return void(t.type==="pointerdown"&&st());Be()}for(const t of["pointerdown","pointerup","touchend","click"])V.addEventListener(t,Ve,!0);_||addEventListener("keydown",async t=>{V.classList.contains("begun")||t.metaKey||t.ctrlKey||t.altKey||(Ve(t),(await ie).enter(t))});async function it(t){var u;if(ze)return;ze=!0;const e=_.getBoundingClientRect();if(Y=t.clientX||t.clientY?t:{clientX:e.x+e.width/2,clientY:e.y+e.height/2},_.style.setProperty("--x",`${Y.clientX-e.x}px`),_.style.setProperty("--y",`${Y.clientY-e.y}px`),_.classList.add("reading"),(u=navigator.vibrate)==null||u.call(navigator,15),await Promise.all([ie,new Promise(l=>setTimeout(l,1250))]),!v||v.state==="running")return Ae();se=!0,_.classList.add("waiting"),_.ariaLabel="Tap to enter Godwave"}async function Ae(){var t;Q||(Q=!0,se=!1,V.classList.add("begun"),(t=navigator.vibrate)==null||t.call(navigator,[14,60,30]),Z=[Y.clientX/innerWidth,Y.clientY/innerHeight],(await ie).enter(Y),v&&Ge())}function st(){_.getAnimations({subtree:!0}).filter(t=>t.id==="beckon").forEach(t=>t.cancel()),_.animate({scale:[1,1.07,1],filter:["brightness(1)","brightness(1.9)","brightness(1)"]},{id:"beckon",duration:700,easing:"ease-out"})}_&&(_.oncontextmenu=t=>t.preventDefault());document.addEventListener("visibilitychange",()=>{document.hidden?Ye():V.classList.contains("begun")&&Be()});
