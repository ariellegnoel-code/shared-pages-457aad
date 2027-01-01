/* Pictures are unpacked away from the page's own work, then handed to the graphics chip one at a time, so scrolling never waits on them.
   A browser that would turn or tint a picture on that path fails the two-pixel check and gets the ordinary one. */
window.GoshenRest=(()=>{let last=-1e9;addEventListener('scroll',()=>last=performance.now(),{passive:true});return now=>new Promise(r=>(function f(){now?.()||performance.now()-last>400?r():setTimeout(f,120)})())})();
window.GoshenPic=(()=>{let ok,line=Promise.resolve();
const test=()=>ok??=(async()=>{if(!self.createImageBitmap||!self.fetch)return false;const c=document.createElement('canvas');c.width=1;c.height=2;const x=c.getContext('2d');x.fillStyle='rgba(255,0,0,.5)';x.fillRect(0,0,1,1);x.fillStyle='#00f';x.fillRect(0,1,1,1);
 const b=await createImageBitmap(await new Promise(r=>c.toBlob(r)),{imageOrientation:'flipY',premultiplyAlpha:'premultiply'}),g=document.createElement('canvas').getContext('webgl');g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,b);for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);
 const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,g.getParameter(g.TEXTURE_BINDING_2D),0);const p=new Uint8Array(8);g.readPixels(0,0,1,2,g.RGBA,g.UNSIGNED_BYTE,p);g.getExtension('WEBGL_lose_context')?.loseContext();
 return[0,0,255,255,128,0,0,128].every((v,i)=>Math.abs(v-p[i])<4)})().catch(()=>false);
const plain=src=>new Promise((y,n)=>{const i=new Image();i.onload=()=>y({pic:i,w:i.naturalWidth,h:i.naturalHeight});i.onerror=()=>n(Error(src));i.src=src});
const turn=()=>line=line.then(()=>new Promise(r=>setTimeout(r,0)));
const light=self.CSS&&CSS.supports('background-image','image-set(url("a") type("image/avif"))');
const load=async(src,clear)=>{let a;if(await test())try{const r=await fetch(src);if(!r.ok)throw Error(src);const b=await createImageBitmap(await r.blob(),{imageOrientation:'flipY',premultiplyAlpha:clear?'premultiply':'none'});a={pic:b,w:b.width,h:b.height,done:()=>b.close()}}catch(e){}a??=await plain(src);await turn();return a};
return(src,clear)=>light&&/a\/(day|gold|pink|blue|above|team)(-tall|-4k|-m)?\.webp/.test(src)?load(src.replace('.webp','.avif'),clear).catch(()=>load(src,clear)):load(src,clear)})();
/* Photographs with depth: a slow camera moves through real-looking pictures, near ground faster than far ridges, and the sky's own clouds drift. */
window.GoshenPhoto=function(cv,o){
const at={alpha:false,antialias:false,preserveDrawingBuffer:!!o.keep,powerPreference:'high-performance'},g2=cv.getContext('webgl2',at),gl=g2||cv.getContext('webgl',at);if(!gl)throw Error('no webgl');
const V='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const F=`precision highp float;varying vec2 v;uniform sampler2D A,Ad,B,Bd;uniform float mx,t,asp,fog;float Z;uniform vec4 ca,cb;uniform vec4 fa,fb;uniform vec3 sa,sb;
float dep(sampler2D d,vec2 u){return texture2D(d,clamp(u,.002,.998)).r;}
vec3 shot(sampler2D c,sampler2D d,vec4 cam,vec4 f,vec3 sun){ // cam: slide x, slide y, zoom, dolly   f: focus x, focus y, image aspect, drift near
 vec2 k=asp>f.z?vec2(1.,f.z/asp):vec2(asp/f.z,1.);vec2 q=(v-.5)*k/cam.z;vec2 room=.5-k*.5/cam.z;vec2 c0=.5+clamp(f.xy-.5,-room,room);
 float D=.35;vec2 g;vec2 u=c0+q;for(int i=0;i<5;i++){u=c0+q/(1.+cam.w*(D-.25))+cam.xy*(D-.25);D=mix(D,dep(d,u),.8);}
 Z=D;g=texture2D(d,clamp(u,.002,.998)).rg;float away=smoothstep(sun.z*.45,sun.z,length((u-sun.xy)*vec2(f.z,1.)));
 vec2 w=vec2(.030,.0)*g.g*away;
 float a=fract(t/46.),b=fract(t/46.+.5);vec3 x=texture2D(c,clamp(u-w*(a-.5),.001,.999)).rgb,y=texture2D(c,clamp(u-w*(b-.5),.001,.999)).rgb;
 return mix(x,y,abs(a*2.-1.));}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c;if(fog<.5){c=mx<.999?shot(A,Ad,ca,fa,sa):vec3(0.);if(mx>.001)c=mix(c,shot(B,Bd,cb,fb,sb),mx);}
 else{vec3 air=mix(vec3(.66,.70,.74),vec3(.47,.59,.72),smoothstep(.15,1.,v.y)); // mist closes from the far ridges forward, then clears from the near ground back
  if(mx<.5){c=shot(A,Ad,ca,fa,sa);c=mix(c,air,smoothstep(0.,1.,clamp(mx*3.2-Z*.6,0.,1.)));}
  else{c=shot(B,Bd,cb,fb,sb);c=mix(c,air,smoothstep(0.,1.,clamp((1.-mx)*3.2-Z*.6,0.,1.)));}}
 c+=(h(gl_FragCoord.xy+fract(t)*61.)-.5)*.020;gl_FragColor=vec4(c,1.);}`;
const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,V));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,F));gl.bindAttribLocation(P,0,'p');gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3, -1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(P,n),u={};['A','Ad','B','Bd','mx','t','asp','fog','ca','cb','fa','fb','sa','sb'].forEach(n=>u[n]=U(n));gl.uniform1i(u.A,0);gl.uniform1i(u.Ad,1);gl.uniform1i(u.B,2);gl.uniform1i(u.Bd,3);
gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
const big=gl.getParameter(gl.MAX_TEXTURE_SIZE)>=4096;const tex=(src,clear,wait)=>GoshenPic(src,clear).then(async i=>{if(wait)await GoshenRest();const x=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!clear);const fm=clear?gl.RGBA:gl.RGB;gl.texImage2D(gl.TEXTURE_2D,0,fm,fm,gl.UNSIGNED_BYTE,i.pic);i.done?.();for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);if(g2){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameterf(gl.TEXTURE_2D,g2.TEXTURE_MIN_LOD,0)}return{x,a:i.w/i.h}});
const sets={};
function load(tall){const k=tall?'P':'L';if(sets[k])return sets[k];const s=sets[k]={p:{},d:{}},f=n=>`a/${n}${tall?'-tall':''}.webp?v=${o.v}`;
 const get=(n,b)=>tex(f(n)).then(x=>b[n]=x);s.first=Promise.all([get('day',s.p),get('day-depth',s.d)]);s.all=s.first.then(()=>get('gold',s.p)).then(()=>get('pink',s.p)).then(()=>get('blue',s.p));
 s.sky=s.first.then(()=>Promise.all([tex(f('sky')).then(x=>s.mask=x),tex(`a/clouds.webp?v=${o.v}`,1).then(x=>s.sheet=x),tex(`a/clouds-in.webp?v=${o.v}`).then(x=>s.inn=x)])).catch(e=>console.error(e));
 // big or very sharp screens then get the full size photographs, swapped in place
 s.full=s.all.then(async()=>{if(!tall&&big&&cv.width>1900)for(const n of['day','gold','pink','blue']){const x=await tex(`a/${n}-4k.webp?v=${o.v}`,0,1),old=s.p[n];s.p[n]=x;gl.deleteTexture(old.x)}}).catch(e=>console.error(e));return s}
const bind=(n,x)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,x)};
// Clouds, time-lapse style: each one gathers, billows, drifts behind the mountain and thins away, then gathers again somewhere new.
const CV=`attribute vec2 p;uniform vec4 at,cam,f;uniform float asp;varying vec2 l,v;void main(){vec2 k=asp>f.z?vec2(1.,f.z/asp):vec2(asp/f.z,1.);vec2 room=.5-k*.5/cam.z;vec2 c0=.5+clamp(f.xy-.5,-room,room);
 vec2 e=clamp(p,-1.,1.);l=e*.56+.5;vec2 P=at.xy+e*.56*at.zw;vec2 q=(P-c0+cam.xy*.25)*(1.-cam.w*.25);v=q*cam.z/k+.5;gl_Position=vec4(v*2.-1.,0.,1.);}`;
const CF=`precision highp float;varying vec2 l,v;uniform sampler2D S,I,M,Ad;uniform vec4 r,cam,f,at;uniform float asp,t,grow,seed,m,warm,night,fade,thin;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),w=fract(p);w=w*w*(3.-2.*w);return mix(mix(h(i),h(i+vec2(1,0)),w.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),w.x),w.y);}
vec2 n2(vec2 p){return vec2(n(p),n(p+37.7))-.5;}
vec4 at4(vec2 q){vec2 e=smoothstep(vec2(0.),vec2(.015),q)*smoothstep(vec2(0.),vec2(.015),1.-q);q=clamp(q,0.,1.);return texture2D(S,vec2(r.x+q.x*r.z,r.y+q.y*r.w))*e.x*e.y;}
void main(){ // the land in front, moved by the same camera as the photograph
 vec2 k=asp>f.z?vec2(1.,f.z/asp):vec2(asp/f.z,1.);vec2 q=(v-.5)*k/cam.z;vec2 room=.5-k*.5/cam.z;vec2 c0=.5+clamp(f.xy-.5,-room,room);float D=.35;vec2 u;
 for(int i=0;i<5;i++){u=c0+q/(1.+cam.w*(D-.25))+cam.xy*(D-.25);D=mix(D,texture2D(Ad,clamp(u,.002,.998)).r,.8);}
 float sky=texture2D(M,clamp(u,.001,.999)).r;if(sky<.01)discard;
 vec2 w=vec2(at.z*f.z,at.w)*3.2; // the same grain of movement whatever the cloud's size
 vec2 x=l+n2(l*w*5.+vec2(seed,t*.16))*.030/w+n2(l*w*15.+vec2(-t*.22,seed))*.012/w;
 vec2 rise=vec2((l.x-.5)*.55,.18+l.y*.75)*.115+n2(l*w*2.6+seed*3.+t*.03)*.085; // billows swell up and outward
 float off=n(l*w*3.+seed)*.6,a=fract(t/11.+off),b=fract(a+.5);
 vec4 c=mix(at4(x-rise*(a-.5)),at4(x-rise*(b-.5)),abs(a*2.-1.));
 float th=texture2D(I,vec2(r.x+clamp(l.x,0.,1.)*r.z,r.y+clamp(l.y,0.,1.)*r.w)).r,e=1.12-grow*1.34+(n(l*w*6.+vec2(seed,-t*.10))-.5)*.42+(n(l*w*19.+vec2(t*.13,seed))-.5)*.16;
 float o=smoothstep(e-.10,e+.16,th);if(c.a<.003)discard;vec3 col=c.rgb/c.a;float L=dot(col,vec3(.3,.59,.11));
 vec3 dusk=mix(vec3(L),col,.86)*vec3(.83,.70,.715);dusk=mix(dusk,vec3(.80,.52,.45),(1.-smoothstep(.52,.72,at.y))*.38);
 vec3 day=mix(vec3(L)*vec3(1.05,1.03,1.02),col,.34)*1.06;day=mix(day,vec3(.80,.84,.88),(1.-smoothstep(.52,.72,at.y))*.35);
 vec3 gold=mix(vec3(L),col,.70)*vec3(1.02,.80,.64);gold=mix(gold,vec3(.93,.62,.38),(1.-smoothstep(.52,.72,at.y))*.42);
 vec3 blue=mix(vec3(L),col,.30)*vec3(.34,.44,.68);
 col=mix(mix(mix(dusk,day,m),gold,warm),blue,night)+(h(gl_FragCoord.xy+fract(t)*61.)-.5)*.02;float A=c.a*o*sky*fade*thin;gl_FragColor=vec4(col*A,A);}`;
const Q=gl.createProgram();gl.attachShader(Q,sh(gl.VERTEX_SHADER,CV));gl.attachShader(Q,sh(gl.FRAGMENT_SHADER,CF));gl.bindAttribLocation(Q,0,'p');gl.linkProgram(Q);if(!gl.getProgramParameter(Q,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(Q));
const y={};['S','I','M','Ad','r','cam','f','at','asp','t','grow','seed','m','warm','night','fade','thin'].forEach(n=>y[n]=gl.getUniformLocation(Q,n));gl.useProgram(Q);gl.uniform1i(y.S,4);gl.uniform1i(y.I,5);gl.uniform1i(y.M,6);gl.uniform1i(y.Ad,1);gl.useProgram(P);
const SH={"w":2048,"h":1840,"r":{"c2":[0,0,1472,645],"c1":[0,645,1535,481],"c4":[0,1126,863,470],"c30":[863,1126,757,381],"c32":[1620,1126,362,273],"c31":[0,1596,658,242],"c33":[658,1596,358,216]}},rnd=(a,b)=>{const x=Math.sin(a*91.7+b*37.3)*43758.5453;return x-Math.floor(x)},ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
//  kind, center x, height from the top, width (all in parts of the photograph), drift a second, seconds from first wisp to last, start, strength
const SKY={L:[['c4',.40,.13,.50,.0030,64,.35,.42],['c31',.84,.405,.13,.0030,44,.55,.80],['c33',.60,.365,.085,.0032,38,.15,.80],['c1',.13,.235,.40,.0058,46,.85,.96],['c32',.52,.255,.095,.0062,34,.30,.92],['c30',.45,.085,.21,.0070,40,.45,.94],['c2',.74,.205,.37,.0064,48,.41,.96],['c33',.95,.10,.12,.0078,36,.80,.92]],
 P:[['c4',.42,.10,.85,.0030,64,.35,.42],['c31',.84,.395,.24,.0034,44,.55,.80],['c1',.16,.300,.72,.0062,46,.85,.96],['c30',.24,.070,.38,.0070,40,.45,.94],['c2',.74,.205,.70,.0066,48,.41,.96],['c33',.50,.355,.15,.0040,36,.80,.85]]};
function sky(s,tall,cam,f,time,m,warm,night,fade){time=40+(time-40)*1.55;if(fade<.005||!s.sheet||!s.inn||!s.mask)return;gl.useProgram(Q);bind(4,s.sheet.x);bind(5,s.inn.x);bind(6,s.mask.x);gl.uniform4f(y.cam,...cam);gl.uniform4f(y.f,...f,0);gl.uniform1f(y.asp,cv.width/cv.height);gl.uniform1f(y.t,time);gl.uniform1f(y.m,m);gl.uniform1f(y.warm,warm);gl.uniform1f(y.night,night);gl.uniform1f(y.fade,fade);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 (tall?SKY.P:SKY.L).forEach(([k,x,top,w,v,L,s0,st],i)=>{const c=time/L+s0,n=Math.floor(c),a=c-n,g=ease(a/.27)*ease((1-a)/.27),R=SH.r[k],z=.92+rnd(n,i)*.2;w*=z;
  const X=x+(rnd(n,i+9)-.5)*.10+v*L*(a-.5),Y=1-top-(rnd(n,i+5)-.5)*.03+a*.006;gl.uniform4f(y.r,R[0]/SH.w,1-(R[1]+R[3])/SH.h,R[2]/SH.w,R[3]/SH.h);gl.uniform4f(y.at,X,Y,w,w*R[3]/R[2]*f[2]);gl.uniform1f(y.grow,g);gl.uniform1f(y.seed,i*7.3+(n%50)*1.7);gl.uniform1f(y.thin,st);gl.drawArrays(gl.TRIANGLE_STRIP,3,4)});
 gl.disable(gl.BLEND);gl.useProgram(P)}
const mixk=(k,T)=>{let i=0;while(i<k.length-2&&T>k[i+1][0])i++;const a=k[i],b=k[i+1];let x=Math.min(1,Math.max(0,(T-a[0])/(b[0]-a[0])));return a.slice(1).map((v,j)=>v+(b[j+1]-v)*x)};
let on=null;
return{load,draw(T,time,mx,my,by=[0,0]){const tall=cv.width/cv.height<.92,s=load(tall),K=tall?o.tall:o.wide;if(!s.d['day-depth']||!s.p.day)return false;
 // which picture, and how far into the next
 let a=K[0],b=null,m=0;for(let i=1;i<K.length;i++){const q=K[i];if(T>=q.from){a=q;b=null;m=0;if(T<q.to){a=K[i-1];b=q;const z=(x,y)=>{const e=Math.min(1,Math.max(0,(T-x)/(y-x)));return e*e*(3-2*e)},h=q.hold;m=h?h[2]*z(q.from,h[0])+(1-h[2])*z(h[1],q.to):z(q.from,q.to)}}}
 const ok=q=>s.p[q.pic]&&s.d[q.depth];if(b&&!ok(b)){b=null;m=0}if(!ok(a))a=[...K].reverse().find(q=>q.from<=a.from&&ok(q))||K[0];
 const set=(q,c,f,sn,n)=>{const g=mixk(q.cam,T);gl.uniform4f(c,g[0]+mx*.006,g[1]+my*.004,g[2],g[3]);gl.uniform4f(f,q.at[0]+by[0],(g[4]===undefined?q.at[1]:g[4])+by[1],s.p[q.pic].a,q.near||0);gl.uniform3f(sn,...(q.sun||[9,9,.1]));bind(n,s.p[q.pic].x);bind(n+1,s.d[q.depth].x)};
 set(a,u.ca,u.fa,u.sa,0);set(b||a,u.cb,u.fb,u.sb,2);gl.viewport(0,0,cv.width,cv.height);gl.uniform1f(u.mx,m);gl.uniform1f(u.fog,b&&b.mist?1:0);gl.uniform1f(u.t,time);gl.uniform1f(u.asp,cv.width/cv.height);gl.drawArrays(gl.TRIANGLES,0,3);
 const g=mixk(a.cam,T),is=n=>(a.pic===n?1-(b&&!b.mist?m:0):0)+(b&&b.pic===n?m:0),left=a.pic==='ridge'?0:b&&b.mist?1-ease(m*3.2):1;sky(s,tall,[g[0]+mx*.006,g[1]+my*.004,g[2],g[3]],[a.at[0]+by[0],(g[4]===undefined?a.at[1]:g[4])+by[1],s.p[a.pic].a],time,is('day')/Math.max(.001,1-is('gold')),is('gold'),is('blue'),left*(1-.35*is('blue')));return true}}};
