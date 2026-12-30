// The opening: a field of lights gathers into Marcus Garvey, a gold ring paints itself, his words arrive.
// Everything is a function of T (seconds). ?t=9 holds one moment; a tap plays it again.
(async()=>{
const $=s=>document.querySelector(s), cv=$('#c'), q=$('#q'), p=q.querySelector('p'), cite=q.querySelector('cite');
const LINES=['none but ourselves','can free the mind'];
p.innerHTML=LINES.map((l,i)=>`<i aria-hidden="true">${l.split(' ').map((w,j,a)=>`<span>${i===0&&j===0?'<b>“</b>':''}${w}${i===1&&j===a.length-1?'”':j<a.length-1?' ':''}</span>`).join('')}</i>`).join('');
const words=[...p.querySelectorAll('span')];
const load=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=s});
const [por,ring]=await Promise.all([load('portrait.png'),load('ring.png'),Promise.race([document.fonts.load('40px "League Gothic"').catch(()=>0),new Promise(r=>setTimeout(r,2500))])]);
const hold=new URLSearchParams(location.search).get('t'), still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const look=1; // 1 = Flag, Arielle's pick 2026-12-29 (0 original, 2 flag + warm portrait, 3 gold)
const WARM=['1.,.985,.965','1.,.985,.965','1.,.83,.64','1.,.87,.66'][look], AUR=[0,1,1,0][look];
const phone=Math.min(innerWidth,innerHeight)<600;

// Portrait placed in ring units: 1 = 450 source pixels, ring centre = 0,0.
const PS=.93/450, PX=300, PY=418;
const pc=document.createElement('canvas');pc.width=por.width;pc.height=por.height;
const px=pc.getContext('2d',{willReadFrequently:true});px.drawImage(por,0,0);
const pd=px.getImageData(0,0,por.width,por.height).data, W=por.width,H=por.height;
const lum=(x,y)=>{x=Math.max(0,Math.min(W-1.001,x));y=Math.max(0,Math.min(H-1.001,y));const a=x|0,b=y|0,f=x-a,g=y-b,k=(i,j)=>pd[(j*W+i)*4];
  return ((k(a,b)*(1-f)+k(a+1,b)*f)*(1-g)+(k(a,b+1)*(1-f)+k(a+1,b+1)*f)*g)/255};
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const sw=innerWidth,sh=innerHeight,sr=sw/sh>1.15?Math.min(sh*.435,sw*.255):Math.min(sw*.455,sh*.36);
const step=Math.max(phone?2.0:1.6,1.85/(PS*sr*Math.min(devicePixelRatio||1,2))), data=[];let n=0;
for(let y=0,row=0;y<H;y+=step*.866,row++)for(let x=(row&1)*step/2;x<W;x+=step){
  const jx=x+(R()-.5)*step*.8, jy=y+(R()-.5)*step*.8;let v=lum(jx,jy);
  if(v<.018)continue;
  const tx=(jx-PX)*PS, ty=-(jy-PY)*PS, rr=Math.hypot(tx,ty);
  // the shoulders loosen into single lights before they reach the ring or the photo's cut edge
  let keep=1-ss(.68,.84,rr)*ss(.1,-.25,ty);
  if(ty<-.12)keep*=ss(4,95,jx)*ss(696,560,jx);
  if(R()>keep*1.15)continue;
  const eye=Math.min(Math.hypot((jx-226)/230,(jy-318)/300),Math.hypot((jx-402)/230,(jy-326)/300));
  data.push(tx,ty,v*(.35+.65*keep),1-keep, R(),R(),R(),Math.min(1,eye*.55)); n++;
}
const FREE=phone?1400:2600;
for(let i=0;i<FREE;i++){data.push(0,0,0,2,R(),R(),R(),R());n++}

const gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:hold!==null});
if(!gl){cv.remove();const im=new Image;im.src='still.jpg';im.alt='Marcus Garvey';im.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain';$('#stage').prepend(im);layout();words.forEach(w=>w.style.opacity=1);cite.style.opacity=1;return}
const prog=(v,f)=>{const P=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(([t,s])=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(P,h)});gl.linkProgram(P);
  return {P,u:k=>gl.getUniformLocation(P,k),a:k=>gl.getAttribLocation(P,k)}};

const AU=prog(`attribute vec2 A;varying vec2 uv;void main(){uv=A;gl_Position=vec4(A*2.-1.,0.,1.);}`,
`precision highp float;varying vec2 uv;uniform vec2 res,cen;uniform float rad,g;
// the banner's folded sheets of light: green sky, red ground, black between
float sheet(float x,float y,float t,float i){
  float e=.30+.07*i+.075*sin(x*(1.7+i*.55)+t*.5+i*2.1)+.035*sin(x*(4.3-i*.6)-t*.37+i*1.3);
  float d=e-y; float body=smoothstep(0.,.012,d)*(.25+.75*exp(-d*7.)); float fold=.72+.28*sin(x*(7.+i*3.)+d*9.+i*4.+t*.3);
  return body*fold;}
void main(){float T=g;float x=uv.x*max(1.,res.x/res.y)*1.35;float on=smoothstep(.2,2.6,T);
  float up=0.,dn=0.;for(int k=0;k<4;k++){float i=float(k);up+=sheet(x,1.-uv.y,T,i)*(.36-.05*i);dn+=sheet(x+3.7,uv.y,T+9.,i)*(.36-.05*i);}
  float away=smoothstep(1.,1.55,length(gl_FragCoord.xy-cen)/rad);away=mix(1.,away,smoothstep(3.4,5.4,T)); // nothing tints his face or the ring
 
  vec3 c=vec3(.043,.608,.353)*up*1.0+vec3(.62,.03,.12)*dn*.95;
  float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)/255.;
  gl_FragColor=vec4(c*on*away+n,1.);}`);
const PT=prog(`precision highp float;
#define LOAD ${(5200/n*1.6).toFixed(4)}
#define GAIN .215
attribute vec4 A,B;uniform vec2 res,cen;uniform float rad,T,step_,dpr;varying vec3 col;varying float soft;
// the rolling field of dots from the site's own banner: green sky above, red ground below
vec2 field(vec3 s,float sgn,float t,out float z){
  float cols=78.,rows=46.;
  float a=(floor(s.x*cols)+.5)/cols, b=fract((floor(s.y*rows)+.5)/rows-t*.006);
  z=1.05+8.5*b*b; float x=(a*2.-1.)*9.5/z*max(1.,res.x/res.y*.62);
  float w=sin(x*z*.42+t*.55+sgn)*.5+sin(z*1.7-t*.42+x*.8)*.5;
  return vec2(x, sgn*(.05+1.12/z)+w*.30/z);
}
void main(){
  float sgn=B.x>.5?1.:-1., z; vec3 s=vec3(fract(B.x*2.),B.y,B.z);
  vec2 f=field(s,sgn,T,z); vec2 fp=vec2(f.x*min(1.,res.y/res.x*1.),f.y*.98);
  fp.x=f.x/ max(1.,res.x/res.y*.62) ; // clip space
  vec2 base=sgn>0.?vec2(0.):vec2(0.);
  vec3 tint=${look===3?'mix(vec3(.96,.66,.20),sgn>0.?vec3(.043,.608,.353):vec3(.933,.192,.231),step(.62,s.x)*.9)':'sgn>0.?vec3(.043,.608,.353):vec3(.933,.192,.231)'};
  tint=mix(tint*1.25,vec3(1.,.93,.92),.10+.45*step(.86,B.z));
  float born=smoothstep(0.,1.3,T-B.z*.5);
  float depth=clamp(1.25-z*.11,.12,1.);
  float fs=mix(1.8,8.5,1./z)*dpr*clamp(res.x/dpr/900.,.85,1.7)*(res.y/dpr<620.?.75:1.);
  if(A.w>1.5){ // lights that stay free
    float q=mix(1.,${look?'.85':'.42'},smoothstep(3.,6.5,T));
    q*=mix(1.,smoothstep(1.02,1.2,length((fp*.5+.5)*res-cen)/rad),smoothstep(3.5,5.,T));
    gl_Position=vec4(fp,0.,1.);gl_PointSize=fs;col=tint*depth*born*q*.75;soft=1.;return;}
  // each light leaves when its turn comes: his eyes first, then outward
  float d=1.5+B.w*2.1+B.z*.75, dur=2.3+s.x*.7;
  float e=clamp((T-d)/dur,0.,1.);
  // a few keep arriving for as long as the page is open
  float live=step(.93,s.y)*step(.3,A.w)*step(8.,T); // only at the loose edge, never on his face
  float cyc=fract((T-8.)/11.+B.z);
  e=mix(e,clamp(cyc*2.4,0.,1.),live);
  float k=e<.5?8.*e*e*e*e:1.-pow(-2.*e+2.,4.)/2.;
  vec2 loose=vec2(sin(T*.5+B.y*40.),cos(T*.43+B.z*40.))*A.w*A.w*.07;
  vec2 tp=(cen+(A.xy+loose+vec2(A.x,-abs(A.x)*.2)*A.w*.12)*rad)/res*2.-1.;
  vec2 dl=tp-fp; vec2 side=vec2(-dl.y,dl.x);
  vec2 pos=mix(fp,tp,k)+side*sin(k*3.14159)*(.10+.30*(B.z-.5)*sgn)+vec2(0.,.05*sin(k*3.14159));
  gl_Position=vec4(pos,0.,1.);
  float tw=1.+.10*sin(T*(1.+B.y*2.)+B.z*50.);
  float ts=step_*rad*1.55;
  gl_PointSize=max(mix(fs,ts,smoothstep(.25,.95,k)),1.);
  float v=A.z;
  col=mix(tint*depth*born*LOAD, vec3(${WARM})*v*tw*mix(.95,GAIN,smoothstep(3.6,6.4,T)), smoothstep(.45,1.,k));
  col+=tint*.42*sin(k*3.14159);
  soft=smoothstep(.2,1.,1.-k);
}`,`precision mediump float;varying vec3 col;varying float soft;
void main(){float r=length(gl_PointCoord-.5)*2.;float a=mix(1.-smoothstep(.62,1.,r),1.-smoothstep(.1,1.,r),soft);gl_FragColor=vec4(col*a,1.);}`);
const RG=prog(`attribute vec2 A;uniform vec2 res,cen;uniform float rad;varying vec2 uv;
void main(){vec2 c=vec2(484.,487.)/970.;uv=A;vec2 o=(A-c)*970./450.;gl_Position=vec4((cen+vec2(o.x,-o.y)*rad)/res*2.-1.,0.,1.);}`,
`precision highp float;varying vec2 uv;uniform sampler2D tx;uniform float g;
float h(float x){return fract(sin(x*91.7)*4375.5);}
void main(){vec2 o=(uv-vec2(484.,487.)/970.)*970./450.;float r=length(o);
  // the brush lands at nine o'clock and travels clockwise, as the original stroke does
  float a=fract((atan(o.y,o.x)+3.14159+.02)/6.28318);
  float lane=floor(r*95.);float br=mix(h(lane),h(lane+1.),smoothstep(0.,1.,fract(r*95.)));
  float lead=g*1.12-br*.055*(.4+g);
  float on=smoothstep(0.,.006,lead-a);
  float wet=1.+.35*exp(-max(0.,lead-a)*28.)*(1.-step(1.,g));
  float c=texture2D(tx,uv).r*on;gl_FragColor=vec4(vec3(.86,.66,.29)*wet*c,1.);}`);

const PH=prog(`attribute vec2 A;uniform vec2 res,cen;uniform float rad;varying vec2 uv;
void main(){uv=A;vec2 o=(A*vec2(${W}.,${H}.)-vec2(${PX}.,${PY}.))*${PS.toFixed(8)};gl_Position=vec4((cen+vec2(o.x,-o.y)*rad)/res*2.-1.,0.,1.);}`,
`precision highp float;varying vec2 uv;uniform sampler2D tx;uniform float g;
void main(){vec2 s=uv*vec2(${W}.,${H}.),o=(s-vec2(${PX}.,${PY}.))*${PS.toFixed(8)};float ty=-o.y,r=length(o);
float k=1.-smoothstep(.62,.80,r)*(1.-smoothstep(-.25,.1,ty));if(ty<-.12)k*=smoothstep(10.,120.,s.x)*(1.-smoothstep(540.,680.,s.x));
gl_FragColor=vec4(vec3(${WARM})*texture2D(tx,uv).r*k*g,1.);}`);
const buf=(d)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);return b};
const PB=buf(data), QB=buf([0,0,1,0,0,1,1,1]);
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
const rc=document.createElement('canvas');rc.width=rc.height=1024;rc.getContext('2d').drawImage(ring,0,0,1024,1024);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,rc);gl.generateMipmap(gl.TEXTURE_2D);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
const RT=gl.getParameter(gl.TEXTURE_BINDING_2D),FT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,FT);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pc);
[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(([a,b])=>gl.texParameteri(gl.TEXTURE_2D,a,b));
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(0,0,0,1);

let L={};
function layout(){
  const w=$('#stage').clientWidth,h=$('#stage').clientHeight,dpr=Math.min(devicePixelRatio||1,2),wide=w/h>1.15;
  let rad,cx,cy,fs;
  if(wide){rad=Math.min(h*.435,w*.255);cx=Math.max(rad*1.12,w*.30);cy=h*.5;
    const x=cx+rad*1.16;fs=Math.min((w-x-w*.05)/7.6,h*.12)*1.12;
    q.style.cssText=`left:${x}px;top:50%;transform:translateY(-50%);font-size:${fs}px;text-align:left`;
  }else{fs=Math.min(w*.84/7.15,h*.075)*1.06;rad=Math.min(w*.455,(h-fs*4.6)*.44);cx=w/2;
    const block=rad*2.06+fs*3.9,top=Math.max(h*.03,(h-block)/2);cy=top+rad*1.03;
    q.style.cssText=`left:0;right:0;top:${cy+rad*1.03+fs*.75}px;font-size:${fs}px;text-align:center`;}
  cite.style.cssText=`font-size:${Math.max(15,fs*.36)}px;margin-top:${fs*.45}px;opacity:${cite.style.opacity||0}`;
  if(gl){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  L={w,h,dpr,rad,cx,cy};
}
const io=x=>x<0?0:x>1?1:x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2, out=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
const END=10.2;
function draw(T){
  const {w,h,dpr,rad,cx,cy}=L;gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT);
  const set=o=>{gl.useProgram(o.P);gl.uniform2f(o.u('res'),cv.width,cv.height);gl.uniform2f(o.u('cen'),cx*dpr,(h-cy)*dpr);gl.uniform1f(o.u('rad'),rad*dpr)};
  const g=io((T-4.5)/2.5);
  const quad=(o,tex,v)=>{set(o);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1f(o.u('g'),v);gl.bindBuffer(gl.ARRAY_BUFFER,QB);const a=o.a('A');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disableVertexAttribArray(a)};
  if(AUR)quad(AU,FT,T);
  const f=io((T-4.2)/2.4)*.68;if(f>0)quad(PH,FT,f);
  if(g>0)quad(RG,RT,g);
  set(PT);gl.uniform1f(PT.u('T'),T);gl.uniform1f(PT.u('dpr'),dpr);gl.uniform1f(PT.u('step_'),step*PS);
  gl.bindBuffer(gl.ARRAY_BUFFER,PB);[['A',0],['B',16]].forEach(([k,o])=>{const a=PT.a(k);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,32,o)});
  gl.drawArrays(gl.POINTS,0,n);
  words.forEach((s,i)=>{const k=out((T-6.7-i*.24)/.9);s.style.opacity=k;s.style.transform=`translateY(${(1-k)*.22}em)`;s.style.filter=k<1?`blur(${(1-k)*.12}em)`:''});
  cite.style.opacity=out((T-8.9)/1.1);
}
layout();
let T=0,last=0;
if(hold!==null||still){T=hold!==null?+hold:END+2;draw(T);addEventListener('resize',()=>{layout();draw(T)});document.documentElement.dataset.ready=n;return}
addEventListener('resize',layout);
addEventListener('click',()=>{if(T>END)T=0});
addEventListener('keydown',e=>{if(e.key===' '&&T>END)T=0});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});
document.documentElement.dataset.ready=n;
requestAnimationFrame(function f(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;T+=dt;draw(T);requestAnimationFrame(f)});
})();
