/* Photographs with depth: a slow camera moves through real-looking pictures, near ground faster than far ridges, and the sky's own clouds drift. */
window.GoshenPhoto=function(cv,o){
const gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:!!o.keep,powerPreference:'high-performance'});if(!gl)throw Error('no webgl');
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
const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,V));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,F));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(P,n),u={};['A','Ad','B','Bd','mx','t','asp','fog','ca','cb','fa','fb','sa','sb'].forEach(n=>u[n]=U(n));gl.uniform1i(u.A,0);gl.uniform1i(u.Ad,1);gl.uniform1i(u.B,2);gl.uniform1i(u.Bd,3);
gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
const tex=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);ok({x,a:i.naturalWidth/i.naturalHeight})};i.onerror=()=>no(Error(src));i.src=src});
const sets={};
function load(tall){const k=tall?'P':'L';if(sets[k])return sets[k];const s=sets[k]={p:{},d:{}},f=n=>`a/${n}${tall?'-tall':''}.webp?v=${o.v}`;
 const get=(n,b)=>tex(f(n)).then(x=>b[n]=x);s.first=Promise.all([get('dusk',s.p),get('day-depth',s.d)]);s.all=s.first.then(()=>Promise.all([get('day',s.p)])).then(()=>Promise.all(['ridge'].map(n=>Promise.all([get(n,s.p),get(n+'-depth',s.d)]))));return s}
const bind=(n,x)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,x)};
const mixk=(k,T)=>{let i=0;while(i<k.length-2&&T>k[i+1][0])i++;const a=k[i],b=k[i+1];let x=Math.min(1,Math.max(0,(T-a[0])/(b[0]-a[0])));return a.slice(1).map((v,j)=>v+(b[j+1]-v)*x)};
let on=null;
return{load,draw(T,time,mx,my){const tall=cv.width/cv.height<.92,s=load(tall),K=tall?o.tall:o.wide;if(!s.d['day-depth']||!s.p.dusk)return false;
 // which picture, and how far into the next
 let a=K[0],b=null,m=0;for(let i=1;i<K.length;i++){const q=K[i];if(T>=q.from){a=q;b=null;m=0;if(T<q.to){a=K[i-1];b=q;m=(T-q.from)/(q.to-q.from);m=m*m*(3-2*m)}}}
 const ok=q=>s.p[q.pic]&&s.d[q.depth];if(b&&!ok(b)){b=null;m=0}if(!ok(a))a=[...K].reverse().find(q=>q.from<=a.from&&ok(q))||K[0];
 const set=(q,c,f,sn,n)=>{const g=mixk(q.cam,T);gl.uniform4f(c,g[0]+mx*.006,g[1]+my*.004,g[2],g[3]);gl.uniform4f(f,q.at[0],g[4]===undefined?q.at[1]:g[4],s.p[q.pic].a,q.near||0);gl.uniform3f(sn,...(q.sun||[9,9,.1]));bind(n,s.p[q.pic].x);bind(n+1,s.d[q.depth].x)};
 set(a,u.ca,u.fa,u.sa,0);set(b||a,u.cb,u.fb,u.sb,2);gl.viewport(0,0,cv.width,cv.height);gl.uniform1f(u.mx,m);gl.uniform1f(u.fog,b&&b.mist?1:0);gl.uniform1f(u.t,time);gl.uniform1f(u.asp,cv.width/cv.height);gl.drawArrays(gl.TRIANGLES,0,3);return true}}};
