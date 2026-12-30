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
const big=gl.getParameter(gl.MAX_TEXTURE_SIZE)>=4096;const tex=(src,clear)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!clear);const fm=clear?gl.RGBA:gl.RGB;gl.texImage2D(gl.TEXTURE_2D,0,fm,fm,gl.UNSIGNED_BYTE,i);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);if(g2){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameterf(gl.TEXTURE_2D,g2.TEXTURE_MIN_LOD,0)}ok({x,a:i.naturalWidth/i.naturalHeight})};i.onerror=()=>no(Error(src));i.src=src});
const sets={};
function load(tall){const k=tall?'P':'L';if(sets[k])return sets[k];const s=sets[k]={p:{},d:{}},f=n=>`a/${n}${tall?'-tall':''}.webp?v=${o.v}`;
 const get=(n,b)=>tex(f(n)).then(x=>b[n]=x);s.first=Promise.all([get('dusk',s.p),get('day-depth',s.d)]);s.all=s.first.then(()=>Promise.all([get('day',s.p)])).then(()=>Promise.all(['ridge'].map(n=>Promise.all([get(n,s.p),get(n+'-depth',s.d)]))));
 s.sky=s.first.then(()=>tex(f('sky')).then(x=>s.mask=x)).catch(e=>console.error(e));
 // big or very sharp screens then get the full size photographs, swapped in place
 s.full=s.all.then(async()=>{if(!tall&&big&&cv.width>1900)for(const n of['dusk','day']){const x=await tex(`a/${n}-4k.webp?v=${o.v}`),old=s.p[n];s.p[n]=x;gl.deleteTexture(old.x)}}).catch(e=>console.error(e));return s}
const bind=(n,x)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,x)};
// Clouds: one thin, high sheet seen in perspective, so it flattens toward the horizon as a real sky does. No puffs (Arielle, 2026-12-29: "not as fluffy. It gives off fake").
const CF=`precision highp float;varying vec2 v;uniform sampler2D M,Ad;uniform vec4 cam,f;uniform float asp,t,m,fade;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),w=fract(p);w=w*w*w*(w*(w*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),w.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),w.x),w.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.62,1.18,-1.18,1.62)*p+7.3;a*=.5;}return s;}
void main(){vec2 k=asp>f.z?vec2(1.,f.z/asp):vec2(asp/f.z,1.);vec2 q=(v-.5)*k/cam.z;vec2 room=.5-k*.5/cam.z;vec2 c0=.5+clamp(f.xy-.5,-room,room);float D=.35;vec2 u;
 for(int i=0;i<5;i++){u=c0+q/(1.+cam.w*(D-.25))+cam.xy*(D-.25);D=mix(D,texture2D(Ad,clamp(u,.002,.998)).r,.8);}
 float sky=texture2D(M,clamp(u,.001,.999)).r,up=u.y-HORIZON;if(sky<.01||up<.01)discard;
 vec2 P=vec2((u.x-.62)*f.z,.34)/(up+.13);P=mat2(.966,.259,-.259,.966)*P; // the sheet overhead, wind a little across the view
 P.x-=t*.017;vec2 S=P*vec2(.62,2.1); // drawn out along the wind
 vec2 w=vec2(fb(S*.9+3.1),fb(S*.9+vec2(11.7,t*.013)))-.5;
 float big=fb(P*vec2(.45,.80)+vec2(4.2,t*.009)),body=fb(S+w*1.5),hair=fb(P*vec2(1.5,9.)+w*3.2+vec2(-t*.010,2.));
 float d=body*.72+hair*.28+(big-.5)*.95;d=smoothstep(.46,.82,d);d*=smoothstep(.01,.09,up);
 float sun=clamp(1.-length((u-vec2(1.02,HORIZON+.03))*vec2(1.1,1.9)),0.,1.);
 vec3 lit=mix(vec3(.86,.61,.60),vec3(1.,.72,.52),sun),dim=mix(vec3(.43,.35,.43),vec3(.60,.42,.42),sun),dusk=mix(lit,dim,smoothstep(.45,1.,d)*.75);
 vec3 day=mix(vec3(.93,.94,.95),vec3(.78,.82,.87),smoothstep(.5,1.,d)*.6);
 vec3 col=mix(dusk,day,m)+(h(gl_FragCoord.xy+fract(t)*61.)-.5)*.02;float A=d*STRENGTH*sky*fade;gl_FragColor=vec4(col*A,A);}`.replace(/HORIZON/g,'.545').replace('STRENGTH','.80');
const Q=gl.createProgram();gl.attachShader(Q,sh(gl.VERTEX_SHADER,V));gl.attachShader(Q,sh(gl.FRAGMENT_SHADER,CF));gl.bindAttribLocation(Q,0,'p');gl.linkProgram(Q);if(!gl.getProgramParameter(Q,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(Q));
const y={},ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};['M','Ad','cam','f','asp','t','m','fade'].forEach(n=>y[n]=gl.getUniformLocation(Q,n));gl.useProgram(Q);gl.uniform1i(y.M,6);gl.uniform1i(y.Ad,1);gl.useProgram(P);
function sky(s,tall,cam,f,time,m,fade){if(fade<.005||!s.mask)return;gl.useProgram(Q);bind(6,s.mask.x);gl.uniform4f(y.cam,...cam);gl.uniform4f(y.f,...f,0);gl.uniform1f(y.asp,cv.width/cv.height);gl.uniform1f(y.t,time);gl.uniform1f(y.m,m);gl.uniform1f(y.fade,fade);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);gl.useProgram(P)}
const mixk=(k,T)=>{let i=0;while(i<k.length-2&&T>k[i+1][0])i++;const a=k[i],b=k[i+1];let x=Math.min(1,Math.max(0,(T-a[0])/(b[0]-a[0])));return a.slice(1).map((v,j)=>v+(b[j+1]-v)*x)};
let on=null;
return{load,draw(T,time,mx,my){const tall=cv.width/cv.height<.92,s=load(tall),K=tall?o.tall:o.wide;if(!s.d['day-depth']||!s.p.dusk)return false;
 // which picture, and how far into the next
 let a=K[0],b=null,m=0;for(let i=1;i<K.length;i++){const q=K[i];if(T>=q.from){a=q;b=null;m=0;if(T<q.to){a=K[i-1];b=q;m=(T-q.from)/(q.to-q.from);m=m*m*(3-2*m)}}}
 const ok=q=>s.p[q.pic]&&s.d[q.depth];if(b&&!ok(b)){b=null;m=0}if(!ok(a))a=[...K].reverse().find(q=>q.from<=a.from&&ok(q))||K[0];
 const set=(q,c,f,sn,n)=>{const g=mixk(q.cam,T);gl.uniform4f(c,g[0]+mx*.006,g[1]+my*.004,g[2],g[3]);gl.uniform4f(f,q.at[0],g[4]===undefined?q.at[1]:g[4],s.p[q.pic].a,q.near||0);gl.uniform3f(sn,...(q.sun||[9,9,.1]));bind(n,s.p[q.pic].x);bind(n+1,s.d[q.depth].x)};
 set(a,u.ca,u.fa,u.sa,0);set(b||a,u.cb,u.fb,u.sb,2);gl.viewport(0,0,cv.width,cv.height);gl.uniform1f(u.mx,m);gl.uniform1f(u.fog,b&&b.mist?1:0);gl.uniform1f(u.t,time);gl.uniform1f(u.asp,cv.width/cv.height);gl.drawArrays(gl.TRIANGLES,0,3);
 const g=mixk(a.cam,T),isDay=a.pic==='day'?1:b&&b.pic==='day'?m:0,left=a.pic==='ridge'?0:b&&b.mist?1-ease(m*3.2):1;sky(s,tall,[g[0]+mx*.006,g[1]+my*.004,g[2],g[3]],[a.at[0],g[4]===undefined?a.at[1]:g[4],s.p[a.pic].a],time,isDay,left);return true}}};
