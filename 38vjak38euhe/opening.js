(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const u of document.querySelectorAll('link[rel="modulepreload"]'))p(u);new MutationObserver(u=>{for(const s of u)if(s.type==="childList")for(const x of s.addedNodes)x.tagName==="LINK"&&x.rel==="modulepreload"&&p(x)}).observe(document,{childList:!0,subtree:!0});function m(u){const s={};return u.integrity&&(s.integrity=u.integrity),u.referrerPolicy&&(s.referrerPolicy=u.referrerPolicy),u.crossOrigin==="use-credentials"?s.credentials="include":u.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function p(u){if(u.ep)return;u.ep=!0;const s=m(u);fetch(u.href,s)}})();const oe=[[0,7,16],[-3,7,14],[-5,4,12],[-8,0,7]],ae=t=>146.83*2**(t/12);function Le(t){const e=t.createGain();e.gain.value=0,e.connect(t.destination);const m=t.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,.28,.17,.07,.04]));function p(i,c,l,h,f,o,d){const v=t.createOscillator();d&&v.setPeriodicWave(d),v.frequency.value=i;const r=t.createGain();r.gain.setValueAtTime(0,l),r.gain.linearRampToValueAtTime(o,l+h),r.gain.exponentialRampToValueAtTime(1e-5,l+h+f);const S=t.createStereoPanner();S.pan.value=c,v.connect(r).connect(S).connect(e),v.start(l),v.stop(l+h+f)}const u=[-.75,.75].map(i=>{const c=t.createBufferSource();c.buffer=t.createBuffer(1,t.sampleRate*7,t.sampleRate);const l=c.buffer.getChannelData(0);for(let d=0;d<l.length;d++)l[d]=Math.random()*2-1;c.loop=!0;const h=t.createBiquadFilter();h.Q.value=-6;const f=t.createGain();f.gain.value=.04;const o=t.createStereoPanner();return o.pan.value=i,c.connect(h).connect(f).connect(o).connect(e),c.start(),h.frequency});let s,x=0,E=0;function y(){const i=t.currentTime,c=7+Math.random()*4;if(u.forEach((l,h)=>{const f=i+h*.65;l.setValueAtTime(320,f),l.exponentialRampToValueAtTime(1100+Math.random()*1100,f+c*.39),l.exponentialRampToValueAtTime(320,f+c*.9)}),oe[x].forEach((l,h)=>{const f=ae(l),o=[.058,.033,.021][h],d=c*(.32+Math.random()*.22);p(f,-.38,i,d,c*1.5,o,m),p(f*1.002,.38,i,d+.6,c*1.6,o,m)}),E++%3===0){const l=ae(oe[x][2]+12);p(l,0,i,.32,7,.04),p(l*2.01,0,i,.15,3,.009),p(l*1.5,.33,i+1.15,.45,6,.016)}x=(x+(Math.random()<.72?1:3))%oe.length,s=setTimeout(y,c*1e3)}return{start(){e.gain.setTargetAtTime(.55,t.currentTime,.32),y()},ring(i,c){const h=[0,2,4,7,9,12,14,16,19,21][Math.min(9,Math.max(0,Math.floor(i*10)))],f=ae(h+12),o=t.currentTime,d=i*1.4-.7;p(f,d,o,.012,5,.085),p(f*2.76,d,o,.006,1.4,.014),p(f/2,0,o,.25,4.5,.06*(1.2-c)),p(f*1.5,-d,o+.34,.05,4,.022)},stop(){clearTimeout(s),e.gain.setTargetAtTime(0,t.currentTime,.045),setTimeout(()=>t.close(),350)}}}const Se=`#version 300 es
void main() {
  gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1)*4.-1., 0., 1.);
}`,ie=`#version 300 es
precision highp float;
uniform vec2 res, C, sun;
uniform float R, power;
uniform sampler2D mask;
out vec4 color;
`,Pe=`${ie}
void main() {
  vec2 uv = gl_FragCoord.xy/res;
  vec2 p = (uv*2.-1.)*vec2(res.x/res.y,1.);
  float d = length(p-sun);
  float glow = 2.6*exp(-d*d*150.) + .8*exp(-d*7.) + .1*exp(-d*2.);
  float sky = smoothstep(-.004,.004,length(p-C)-R);
  float open = 1.-texture(mask,uv).r;
  color = vec4(glow*sky*open*power);
}`,Xe=`${ie}
uniform sampler2D source;
uniform float reach;
void main() {
  vec2 uv = gl_FragCoord.xy/res;
  vec2 toward = sun/vec2(res.x/res.y,1.)*.5+.5-uv;
  float sum = 0., total = 0.;
  for (int i = 0; i < 14; i++) {
    float s = float(i)/14.;
    float w = exp(-s*reach*1.7);
    sum += texture(source,uv+toward*s*reach).r*w;
    total += w;
  }
  color = vec4(sum/total);
}`,De=`${ie}
uniform sampler2D night, rays;
uniform vec4 beam;      // point on the unit sphere, strength
uniform vec4 waves[4];  // origin in p units relative to C, age in seconds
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
float stars(vec2 p, float cell, float rare) {
  vec2 g = p/cell, id = floor(g);
  float seed = hash(id);
  if (seed < rare) return 0.;
  vec2 at = .2+.6*vec2(hash(id+17.),hash(id+43.));
  float d = length(g-id-at)*cell/px;
  float twinkle = .72+.28*sin(time*(.6+2.*hash(id+9.))+seed*90.);
  return exp(-d*d*.9)*twinkle*pow((seed-rare)/(1.-rare),3.);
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
  float crest = 0., wake = 0.;
  vec2 bend = vec2(0.);
  for (int i = 0; i < 4; i++) {
    float age = waves[i].w;
    if (age < 0.) continue;
    vec3 away = n*R*vec3(1.,1.,ground)+vec3(p-C-q*R,0.)-waves[i].xyz;
    float d = length(away), front = age*.62+.18*(1.-exp(-age*3.));
    float s = d-front, life = exp(-age*.62);
    float ring = exp(-s*s*900.)+.3*exp(-pow(s+.055,2.)*1600.);
    crest += ring*life;
    wake += step(s,0.)*exp(s*3.2)*life;
    bend += away.xy/max(d,.001)*exp(-s*s*260.)*life*.014;
  }

  vec2 ds = p-sun;
  float d = length(ds);
  float near = exp(-d*1.5);

  // Sky
  float light = 0.;
  if (ground < 1.) {
    vec2 far = p+bend*1.5+vec2(time*.0006,0.);
    float dust = fbm(vec3(far*2.2,3.));
    float band = exp(-pow((far.y-.55-far.x*.32)*2.6,2.));
    float s = stars(far,.02,.80)*.5+stars(far+3.,.045,.72)*1.1+stars(far+9.,.15,.8)*2.2;
    light += (s*(.5+band)+band*dust*dust*.11)*(1.-.85*power*near)*(.3+.7*power);
    float air = max(h,0.);
    light += power*(.95*near*near+.05)*exp(-air*95.);
    light += power*(.30*near+.012)*exp(-air*13.);
    light += power*(9.*exp(-d*d*2600.)+.7*exp(-d*13.));
    light += crest*.16;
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
    float excite = lamp*3.2+crest*3.6+wake*1.5;
    float depth = smoothstep(-1.05,-.1,p.y);
    float s = cities*spark*2.7*(1.-.75*cloud)*(.55+.45*depth+excite);
    s += halo*.34*(.6+excite);
    s += land*(.011+.10*lamp+.05*crest);
    s += cloud*(.008+.13*lamp+.09*crest);
    s += crest*.13+lamp*.022;

    // Dawn skims the ground: cloud tops and sea catch it close to the sun.
    float graze = exp(h*8.)*near*near*power;
    s += graze*(.10+1.15*cloud+.10*land);
    s += power*exp(h*60.)*(.8*near*near+.035);
    light += s*mix(.02,1.,power)*ground;
  }

  // Light in the air, in front of everything
  float shafts = texture(rays,uv+bend*.5).r;
  float shade = shafts;
  shafts *= exp(-d*mix(.55,1.9,ground))*1.15;

  // The name: dark stone, lit from behind, with the light catching its edges
  vec2 at = uv+bend*vec2(1./aspect,1.)*.5;
  float m = texture(mask,at).r*words, stone = 0.;
  if (m > 0.) {
    vec2 e = 1.1/res*max(1.,res.y/900.);
    vec2 slope = vec2(
      texture(mask,at+vec2(e.x,0.)).r-texture(mask,at-vec2(e.x,0.)).r,
      texture(mask,at+vec2(0.,e.y)).r-texture(mask,at-vec2(0.,e.y)).r);
    float edge = min(1.,length(slope)*1.1);
    float facing = max(0.,dot(-slope/max(.001,length(slope)),normalize(-ds)));
    float rim = edge*(.42+facing*(.5+1.6*near))*(.1+.9*power);
    float face = .012+.05*(1.-near)*power;
    stone = rim+face+crest*.9+shafts*.1;
  }
  light += shafts;

  // Let there be light: the sun takes the whole screen
  float bloom = flood*flood*(3.-2.*flood);
  float day = bloom*7.*exp(-d*mix(9.,.05,bloom));

  // Blend the letters after exposure, so their edges stay smooth against the sun.
  vec2 exposed = pow(1.-exp(-(vec2(light,stone)+day)*1.35),vec2(.92));
  float tone = mix(exposed.x,exposed.y,m);
  // Full daylight, with the shadow of the name still moving through it
  tone = mix(tone,1.-.17*exp(-shade*5.),smoothstep(.6,1.,flood));
  tone += (hash(gl_FragCoord.xy+fract(time)*61.)-.5)*.014;
  color = vec4(vec3(tone),1.);
}`;function ne(t,e){const m=t.createProgram();for(const[s,x]of[[t.VERTEX_SHADER,Se],[t.FRAGMENT_SHADER,e]]){const E=t.createShader(s);t.shaderSource(E,x),t.compileShader(E),t.attachShader(m,E)}if(t.linkProgram(m),!t.getProgramParameter(m,t.LINK_STATUS))throw new Error(t.getAttachedShaders(m).map(s=>t.getShaderInfoLog(s)).join(`
`)||"Link failed");const p={},u=t.getProgramParameter(m,t.ACTIVE_UNIFORMS);for(let s=0;s<u;s++){const x=t.getActiveUniform(m,s).name.replace("[0]","");p[x]=t.getUniformLocation(m,x)}return{id:m,at:p}}async function Fe(t){const e=t.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"});if(!e)throw new Error("WebGL 2 unavailable");const m=new Image;m.src="night.webp",await m.decode();const p=ne(e,Pe),u=ne(e,Xe),s=ne(e,De);e.bindVertexArray(e.createVertexArray());const x=e.getExtension("EXT_color_buffer_float");function E(o,d,v){const r=e.createTexture();return e.activeTexture(e.TEXTURE0+o),e.bindTexture(e.TEXTURE_2D,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,d),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,v),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),r}e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),E(0,e.LINEAR_MIPMAP_LINEAR,e.REPEAT),e.texImage2D(e.TEXTURE_2D,0,e.R8,e.RED,e.UNSIGNED_BYTE,m),e.generateMipmap(e.TEXTURE_2D);const y=e.getExtension("EXT_texture_filter_anisotropic");y&&e.texParameterf(e.TEXTURE_2D,y.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,e.getParameter(y.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),E(1,e.LINEAR_MIPMAP_LINEAR,e.CLAMP_TO_EDGE);const i=[2,3].map(o=>({unit:o,texture:E(o,e.LINEAR,e.CLAMP_TO_EDGE),buffer:e.createFramebuffer()}));let c,l,h,f;return{resize(o,d,v,r){c=t.width=Math.round(o*v),l=t.height=Math.round(d*v);const S=Math.min(1,720/Math.max(c,l));h=Math.round(c*S),f=Math.round(l*S),e.activeTexture(e.TEXTURE1),e.texImage2D(e.TEXTURE_2D,0,e.R8,e.RED,e.UNSIGNED_BYTE,r),e.generateMipmap(e.TEXTURE_2D);for(const w of i)e.activeTexture(e.TEXTURE0+w.unit),x?e.texImage2D(e.TEXTURE_2D,0,e.R16F,h,f,0,e.RED,e.HALF_FLOAT,null):e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,h,f,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,w.buffer),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,w.texture,0)},draw(o){function d({id:S,at:w},q,I,A){return e.useProgram(S),e.bindFramebuffer(e.FRAMEBUFFER,q),e.viewport(0,0,I,A),e.uniform2f(w.res,I,A),e.uniform2f(w.C,o.cx,o.cy),e.uniform2f(w.sun,o.sunX,o.sunY),e.uniform1f(w.R,o.radius),e.uniform1f(w.power,o.power),e.uniform1i(w.mask,1),w}const v=()=>e.drawArrays(e.TRIANGLES,0,3);d(p,i[0].buffer,h,f),v();let r=d(u,i[1].buffer,h,f);e.uniform1i(r.source,2),e.uniform1f(r.reach,.07),v(),r=d(u,i[0].buffer,h,f),e.uniform1i(r.source,3),e.uniform1f(r.reach,1),v(),r=d(s,null,c,l),e.uniform1i(r.night,0),e.uniform1i(r.rays,2),e.uniform4fv(r.beam,o.beam),e.uniform4fv(r.waves,o.waves),e.uniform1f(r.time,o.time),e.uniform1f(r.lon,o.lon),e.uniform1f(r.words,o.words),e.uniform1f(r.flood,o.flood),e.uniform1f(r.px,2/l),v()}}}const C=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t)),re=Math.PI/180;async function Ie({onWave:t}={}){const e=document.querySelector("main"),m=document.querySelector("#sky"),p=document.querySelector("h1"),u=[...document.querySelectorAll("#verse,#open,#sound")],s=matchMedia("(prefers-reduced-motion: reduce)");let x;try{[x]=await Promise.all([Fe(m),document.fonts.load("400 80px GodWaveName","GODWAVE")])}catch(n){return console.warn(n),e.classList.add("fallback","spoken","lit"),{flood(){}}}const E=document.createElement("canvas");let y,i,c,l,h,f=2,o,d=0,v=0,r=0,S=!1,w,q,I,A=0,j=-98*re,M,G=0,U=0,J=0,Q=0;const O=[],a={beam:[0,0,1,0],waves:new Float32Array(16),flood:0,power:0,words:0,sunX:0,sunY:0},ce=n=>(n/y*2-1)*c,V=n=>1-n/i*2;function we(){E.width=Math.round(y*o),E.height=Math.round(i*o);const n=E.getContext("2d");n.fillRect(0,0,E.width,E.height),n.scale(o,o);const g=getComputedStyle(p);n.font=`${g.fontWeight} ${g.fontSize} ${g.fontFamily}`,n.fillStyle="#fff";const _=document.createRange();let T=1/0,L=0;for(const P of p.children){const D=P.firstChild;for(let X=0;X<D.length;X++){_.setStart(D,X),_.setEnd(D,X+1);const k=_.getBoundingClientRect(),N=n.measureText(D.data[X]),z=k.top+N.fontBoundingBoxAscent;n.fillText(D.data[X],k.left,z),T=Math.min(T,z-N.actualBoundingBoxAscent),L=Math.max(L,z)}}return{top:T,base:L}}function Y(){y=innerWidth,i=e.clientHeight,c=y/i,o=Math.min(devicePixelRatio,f,Math.sqrt(36e5/(y*i)));const{top:n,base:g}=we(),_=V(g+i*.022);a.radius=.72+.95*c,a.cx=0,a.cy=_-a.radius,h=V(n)-_,l=u.map(T=>T.getBoundingClientRect()),x.resize(y,i,o,E),W()}function Z(n,g,_=!0){const T=ce(n)-a.cx,L=V(g)-a.cy,P=Math.sqrt(Math.max(0,a.radius**2-T*T-L*L));O.unshift({x:T,y:L,z:P,born:A}),O.length=Math.min(4,O.length),J=0,_&&(t==null||t(n/y,g/i))}function le(n){const g=s.matches,_=n-q,T=Math.min(.1,_/1e3);if(q=n,A+=g?0:T,J+=T,!S&&!g&&A-I>1&&_<500&&(v+=_,++d===45)){const b=v/d;if(d=v=0,r&&b>r*.9)return f=o/.75,S=!0,Y();if(b>24&&o>.8)return r=b,f=o*.75,Y();r=0}const L=g?99:A-I;L>1.5&&!e.classList.contains("lit")&&(e.classList.add("lit"),Z(y/2,i*.74,!1)),a.power=C((L-1.3)/2.6),a.words=C((L-1.4)/1.6);const P=M&&!g?G?Math.exp(-(n-G)/1400):1:0;P<.01&&(M=null);const D=g?1:1-Math.exp(-T*2.6),X=Math.min(c*.82,a.radius*.8),k=g?.16*c:Math.sin(A*.13+.5)*c*.4,N=M?ce(M.x):0,z=M?V(M.y):0,de=k+(Math.max(-X,Math.min(X,N))-k)*P,ue=b=>a.cy+Math.sqrt(a.radius**2-b*b),Re=Math.min(1,Math.max(0,(z-ue(de))/h))*P;a.sunX+=(de-a.sunX)*D,Q+=(h*(.1+.62*Re)-Q)*D,a.sunY=ue(a.sunX)-.05*(1-a.power)+Q*a.power;const ee=(N-a.cx)/a.radius,te=(z-a.cy)/a.radius,me=ee*ee+te*te,he=M&&me<1?P*a.power:0;he&&(a.beam=[ee,te,Math.sqrt(1-me),a.beam[3]]),a.beam[3]+=(he-a.beam[3])*(g?1:1-Math.exp(-T*7));const H=((j/re+180)%360+360)%360-180,be=Math.max(C((H+72)/20)*C((-18-H)/20),C((H-128)/25),C((-128-H)/25));g||(j+=T*re*1.3*(1+3*be)),J>9&&!g&&!U&&Z(y*(.2+.6*Math.random()),i*(.62+.3*Math.random()),!1);for(let b=0;b<4;b++){const F=O[b],K=F?A-F.born:-1;a.waves.set(F&&K<8?[F.x,F.y,F.z,K]:[0,0,0,-1],b*4)}const pe=T/(U?1.5:1.15);a.flood=g?U:Math.max(0,Math.min(1,a.flood+(U?pe:-pe))),a.time=A,a.lon=j,x.draw(a),l.forEach(({left:b,right:F,top:K,bottom:Me},_e)=>{const ge=M?M.x:-999,xe=M?M.y:-999,Ae=Math.hypot(Math.max(b-ge,0,ge-F),Math.max(K-xe,0,xe-Me));u[_e].classList.toggle("near",Ae<90*P)}),g||(w=requestAnimationFrame(le))}function W(){cancelAnimationFrame(w),!document.hidden&&(q=performance.now(),le(q))}function fe(n){M={x:n.clientX,y:n.clientY},G=0}const $=()=>{G||(G=performance.now())};return addEventListener("pointermove",fe),addEventListener("pointerdown",n=>{fe(n),!(s.matches||U||A-I<1.5)&&(n.target.closest("button,a,dialog")||Z(n.clientX,n.clientY))}),addEventListener("pointerup",n=>{n.pointerType!=="mouse"&&$()}),addEventListener("pointercancel",$),document.documentElement.addEventListener("pointerleave",$),addEventListener("blur",$),addEventListener("resize",Y),document.addEventListener("visibilitychange",W),s.addEventListener("change",W),m.addEventListener("webglcontextlost",()=>{cancelAnimationFrame(w),e.classList.add("fallback")}),I=0,e.classList.add("spoken"),s.matches&&e.classList.add("lit"),Y(),{flood(n){U=n?1:0,W()}}}const qe=document.querySelector("main"),B=document.querySelector("dialog"),ve=document.querySelector("#sound"),Ee=document.querySelector("#status"),Ue=document.querySelector("meta[name=theme-color]");let R;const ze=Ie({onWave:(t,e)=>R==null?void 0:R.ring(t,e)});async function ye(t){qe.classList.toggle("day",t),Ue.content=t?"#ffffff":"#000000",(await ze).flood(t)}document.querySelector("#open").onclick=()=>{B.showModal(),ye(!0),R==null||R.ring(.5,.2)};B.addEventListener("close",()=>ye(!1));B.onclick=t=>{t.target===B&&B.close()};function se(t){ve.setAttribute("aria-pressed",String(t)),Ee.textContent=t?"Sound on":"Sound off"}function Te(){R==null||R.stop(),R=void 0,se(!1)}ve.onclick=async()=>{if(R)return Te();let t;try{t=new AudioContext;const e=t.resume(),m=Le(t);R=m,se(!0),await e,R===m&&m.start()}catch{t==null||t.close(),R=void 0,se(!1),Ee.textContent="Unavailable"}};document.addEventListener("visibilitychange",()=>{document.hidden&&Te()});
