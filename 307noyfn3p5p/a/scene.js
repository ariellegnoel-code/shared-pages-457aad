// The Goshen landscape. draw(T) is a pure function of one number (the scroll beat) plus a slow ambient clock.
(function(){
const LO=1.7178598642349243,HI=24.562410354614258,W=120,X0=-60,Z0=-90;
const COMMON=`#version 300 es
precision highp float;precision highp sampler2D;
uniform vec3 uCam,uSun,uDisc;uniform float uL,uTime,uCloud,uDrift,uHome,uBlue,uGold;uniform sampler2D uH,uN,uD,uG;
const float LO=${LO},HI=${HI};
const float SNOW=0.;
vec2 muv(vec2 p){return (p-vec2(-60.,-90.))/120.;}
float hgt(vec2 p){vec2 u=muv(p);vec2 e=smoothstep(vec2(0.),vec2(.04),u)*smoothstep(vec2(0.),vec2(.04),1.-u);return mix(LO,texture(uH,clamp(u,.001,.999)).r,e.x*e.y);}
vec3 lerp3(vec3 a,vec3 b,vec3 c,float t){return t<.5?mix(a,b,smoothstep(0.,1.,t*2.)):mix(b,c,smoothstep(0.,1.,t*2.-1.));}
vec3 zen(){return lerp3(vec3(.022,.028,.105),vec3(.060,.150,.31),vec3(.060,.170,.40),uL);}
vec3 hor(){return lerp3(vec3(.150,.062,.165),mix(vec3(.66,.50,.40),vec3(.60,.42,.62),smoothstep(.09,.20,uL)),vec3(.50,.61,.72),mix(uL,1.,uBlue));}
vec3 sunC(){return lerp3(vec3(.95,.34,.20),vec3(2.35,1.52,.86),vec3(2.62,2.22,1.66),uL);}
vec3 skyc(vec3 d){float y=max(d.y,0.);vec3 c=mix(hor(),zen(),1.-exp(-y*4.2));float s=max(dot(d,uDisc),0.);
 c+=sunC()*(pow(s,6.)*.16+pow(s,48.)*.30+pow(s,900.)*2.2)*mix(1.,.20,smoothstep(.2,.6,uL));return c;}
vec3 haze(vec3 d){vec3 c=mix(hor(),zen(),.42);float s=max(dot(d,normalize(vec3(uDisc.x,.02,uDisc.z))),0.);return c+sunC()*pow(s,5.)*mix(.13,.08,uL);}
vec3 tone(vec3 c){c*=1.02;float lu=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(lu),c,mix(1.14,1.0,smoothstep(.10,.42,uL))),0.);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
// film: fine grain and a gentle fall-off at the corners, only once we are inside the scene
vec3 film(vec3 c,vec2 fc){float k=smoothstep(.10,.40,uL);float g=fract(sin(dot(fc+fract(uTime)*61.7,vec2(12.9898,78.233)))*43758.5453)-.5;return c+g*.015*k;}
float sm(vec2 u){u=u*256.+.5;vec2 i=floor(u),f=u-i;f=f*f*f*(f*(f*6.-15.)+10.);return textureLod(uD,(i+f-.5)/256.,0.).r;}
float bil(float x){x=abs(x*2.-1.);return 1.-x;}
float cloudH(vec2 p){float t=uTime*.004;p.x-=uDrift*1.1;return sm(p*.0125+vec2(t,t*.4))*3.0+bil(sm(p*.026+vec2(-t*1.2,t)))*1.25+bil(sm(p*.071+vec2(t*2.,-t)))*.42-.6;}
float cloudY(vec2 p){float d=length(p-uCam.xz);float h=cloudH(p);h=mix(2.4+(h-2.4)*.22,h,smoothstep(55.,120.,d));return uCloud+h-2.5-smoothstep(120.,320.,d)*2.;}
`;
const SH={
sky:[`#version 300 es
precision highp float;layout(location=0)in vec2 p;uniform vec3 uR,uU,uF;uniform vec4 uP;out vec3 d;void main(){d=uF+uR*(p.x-uP.z)*uP.x+uU*(p.y-uP.w)*uP.y;gl_Position=vec4(p,.9999,1.);}`,
COMMON+`in vec3 d;out vec4 o;uniform float uDeep;
float rdg(float a,float s,float f){return texture(uD,vec2(a*f+s,s*.37)).r;}
void main(){vec3 v=normalize(d);vec3 c=skyc(v);
 float day=smoothstep(.12,.42,uL);if(day<1.){float cir=texture(uD,v.xz/(v.y+.16)*.11+uTime*.0006-vec2(uDrift*.0045,0.)).r*texture(uD,v.xz/(v.y+.16)*.31-vec2(uDrift*.0085,0.)).r;c=mix(c,mix(hor()*1.15,sunC()*.55,.3),smoothstep(.22,.55,cir)*smoothstep(.02,.22,v.y)*.55*(1.-day));}
 if(day>0.){vec2 q=v.xz/(v.y+.20);vec2 wq=vec2(texture(uD,q*.045+uTime*.0004).r,texture(uD,q*.045+.37).r)-.5;vec2 q2=vec2(q.x*.050+q.y*.018,q.y*.115)+wq*.30;
  float n=texture(uD,q2+uTime*.0005).r*.60+texture(uD,q2*3.1).r*.27+texture(uD,q2*8.3).r*.13;float ci=smoothstep(.43,.80,n);c=mix(c,mix(hor()*1.22,vec3(dot(sunC(),vec3(.33)))*.46,.5),ci*smoothstep(.03,.30,v.y)*.62*day);}
 {float g=acos(clamp(dot(v,uDisc),-1.,1.));c=mix(c,vec3(.050,.122,.235)+c*.10,uDeep*smoothstep(-.09,.0,v.y)*(1.-.92*exp(-g*g*70.)));   // deeper blue overhead, clear of the sun
  float k=smoothstep(.16,.40,uL);     // the sun: bright disc, soft halo, warm air around it
  c=mix(c,mix(c*vec3(1.,.86,.62)+vec3(.10,.05,.0),vec3(1.25,.45,.05),uGold),k*mix(.75,1.,uGold)*exp(-g*(3.4+5.*max(uDeep-.22,0.)+uGold*(4.+10.*g))));c+=k*(mix(vec3(1.0,.80,.45),vec3(.95,.26,.015),uGold)*exp(-g*g*620.)*mix(1.5,1.1,uGold)+mix(vec3(1.0,.70,.32),vec3(.75,.24,.02),uGold)*exp(-g*11.)*.62);c*=mix(vec3(1.),vec3(1.18,.74,.30),k*uGold*exp(-g*g*10.));c=mix(c,exp(mix(log(vec3(9.,8.4,7.)),log(vec3(9.,3.0,.75)),uGold)),k*smoothstep(.034,.010,g));}
 float a0=atan(v.x,-v.z);vec3 hz=haze(v);
 for(int i=0;i<3;i++){float f=float(i);float a=a0-uDrift*(.010+.007*f);float h=.020+.050*rdg(a,.13+f*.31,.55+f*.25)+.012*rdg(a,.7+f*.2,2.6)-.012*f+uCam.y*-.0004;
  float day=smoothstep(.12,.42,uL);h+=day*(.006*rdg(a,.9+f*.3,9.)-.003);
  vec3 rc=mix(mix(vec3(.05,.10,.16),mix(vec3(.09,.20,.24),vec3(.15,.19,.24),day),uL),hz,.80-f*.16);rc=mix(rc,hz,day*(.22+.55*smoothstep(0.,-.030,v.y-h)));rc=mix(rc,mix(vec3(.105,.185,.285),vec3(.070,.135,.205),f*.5),max(uDeep-.10,0.)*.95*smoothstep(-.075,-.005,v.y-h));c=mix(c,rc,smoothstep(.0015,-.0015,v.y-h));}
 c=mix(c,hz,smoothstep(.022,-.03,v.y));
 if(uHome>0.)for(int i=0;i<2;i++){float f=float(i);vec2 q=vec2(a0*(.75+.45*f)-uDrift*(.022+.020*f)+f*.37,v.y*(3.6+1.4*f)+f*.53);
  float n=texture(uD,q).r*.68+texture(uD,q*2.7+vec2(-uDrift*.008,0.)).r*.32;
  c=mix(c,mix(hor()*(1.5+.5*f),sunC()*.75,.30),smoothstep(.47,.74,n)*(.62-.14*f)*uHome*smoothstep(.34,.12,v.y));}
 o=vec4(film(tone(c),gl_FragCoord.xy),1.);}`],
land:[COMMON+`layout(location=0)in vec2 p;uniform mat4 uVP;out vec3 w;void main(){vec2 q=vec2(-60.,-90.)+p*120.;w=vec3(q.x,hgt(q),q.y);gl_Position=uVP*vec4(w,1.);}`,
COMMON+`in vec3 w;out vec4 o;uniform int uSteps;const float LANDK=1.;
float nz(vec2 q){return texture(uD,q).r;}
// noise value and its slope, projected on three planes so nothing stretches on a cliff
vec4 tri(vec3 p,vec3 b){vec3 y=texture(uG,p.xz).rgb,x=texture(uG,p.zy+.27).rgb,z=texture(uG,p.xy+.61).rgb;return vec4(vec3(y.g,0.,y.b)*b.y+vec3(0.,x.b,x.g)*b.x+vec3(z.g,z.b,0.)*b.z,y.r*b.y+x.r*b.x+z.r*b.z);}
void main(){vec2 uv=muv(w.xz);vec3 t=texture(uN,uv).rgb;vec3 n=vec3((t.rg*255.-127.5)/127.,0.);n=vec3(n.x,sqrt(max(.02,1.-dot(n.xy,n.xy))),n.y);float cav=t.b;
 float dist=length(w-uCam);vec3 n0=n;float up0=n.y;
 vec3 bl=pow(abs(n0),vec3(3.));bl/=bl.x+bl.y+bl.z;
 float a1=nz(w.xz*.017+.3),a2=nz(w.xz*.063);vec4 t3=tri(w*.19,bl),t4=tri(w*.67,bl),t5=tri(w*2.3,bl);float a3=t3.a,a4=t4.a,a5=t5.a;
 float nearK=smoothstep(95.,18.,dist);
 float steep=smoothstep(.80,.60,up0+(a3-.5)*.36+(a4-.5)*.22-smoothstep(9.,22.,w.y)*.08-(cav-.5)*.18);
 vec3 bump=t3.xyz*.075+t4.xyz*.070+t5.xyz*.050*nearK;bump-=n0*dot(bump,n0);
 n=normalize(n-bump*mix(.55,1.15,steep));float up=n.y;
 // lush, rain-fed ground: between emerald and forest green, darker woods in the folds, a little dark wet rock on the steepest ribs
 vec3 moss=vec3(.0195,.0540,.0240),dry=vec3(.0350,.0800,.0320),forest=vec3(.0085,.0265,.0135),rockA=vec3(.0300,.0500,.0290),rockB=vec3(.0140,.0240,.0150);
 vec3 al=mix(moss,dry,smoothstep(.34,.74,a1*.50+a2*.30+a3*.20+(w.y-6.)*.010));
 al=mix(al,moss*.74,smoothstep(.44,.74,a3*.55+a4*.45)*.6);
 float wood=smoothstep(.44,.64,a2*.34+a3*.22+a4*.16+a5*.10+(.5-cav)*.75+.09+.10*smoothstep(.97,.86,up0)-smoothstep(6.,14.,w.y)*.26);wood*=1.-steep*.8;
 al=mix(al,forest*(.70+.75*a5),wood*.92);
 float strata=nz(vec2(w.y*.075+a3*.22,.31+a2*.3));vec3 rock=mix(rockB,rockA,smoothstep(.32,.68,strata*.45+a4*.35+a5*.20));rock=mix(rock,moss*1.05,smoothstep(.46,.70,a3*.6+a4*.4)*.55*smoothstep(24.,8.,w.y));
 al=mix(al,rock,steep*.62*smoothstep(.76,.56,up0+(a4-.5)*.3));al*=(.76+.48*mix(.5,a5,nearK*.8+.2));
 float sh=1.;float s=.5;for(int i=0;i<uSteps;i++){vec3 p=w+uSun*s+vec3(0.,.12,0.);sh=min(sh,1.-clamp((hgt(p.xz)-p.y)*2.2/(s*.12+.35),0.,1.));s*=1.52;}
 float day=smoothstep(.12,.42,uL);
 sh*=1.-.55*day*smoothstep(.50,.66,nz(w.xz*.0085+vec2(uTime*.0011,uTime*.0005))*.75+nz(w.xz*.031+uTime*.0012)*.25);   // shadows of passing clouds
 float nl=max(dot(n,uSun),0.);vec3 V=(uCam-w)/dist;float ao=mix(.42,1.05,cav)*(1.-wood*.18);
 vec3 amb=mix(zen(),hor(),.45);amb=mix(amb,vec3(dot(amb,vec3(.3,.5,.2))),.30*day)*(.45+.55*max(n0.y,0.))*ao;
 vec3 c=al*1.18*(sunC()*nl*sh*2.45+amb*1.70+sunC()*vec3(.9,.95,.8)*.045*(1.-n0.y)*sh);
 float mist=exp(-max(w.y-uCloud+.4,0.)*.8)*mix(.34,.11,smoothstep(.05,.5,uL))*smoothstep(4.,30.,dist);
 vec3 hz=haze(-V);float fg=(1.-exp(-pow(dist*mix(.0084,.0050,uL),2.0)))*.90;c=mix(c,hz,clamp(fg+mist*(1.-fg),0.,1.));
 vec2 eg=min(uv,1.-uv);c=mix(hz,c,smoothstep(0.,.05,min(eg.x,eg.y)));
 o=vec4(film(tone(c),gl_FragCoord.xy),1.);}`],
cloud:[COMMON+`layout(location=0)in vec2 p;uniform mat4 uVP;out vec3 w;void main(){float z=mix(-330.,34.,pow(p.y,.36));float hw=mix(70.,330.,1.-p.y);float x=(p.x*2.-1.);x=x*(.55+.45*abs(x))*mix(hw,70.,smoothstep(.75,1.,p.y));w=vec3(x,0.,z);w.y=cloudY(w.xz);gl_Position=uVP*vec4(w,1.);}`,
COMMON+`in vec3 w;out vec4 o;void main(){vec2 p=w.xz;float dist=length(w-uCam);float e=1.5+dist*.012;float h=cloudH(p);vec3 n=normalize(vec3(h-cloudH(p+vec2(e,0.)),e*1.15,h-cloudH(p+vec2(0.,e))));
 float th=w.y-hgt(p);float wisp=sm(p*.15+uTime*.006)*.8+sm(p*.37-uTime*.005)*.45;
 float a=smoothstep(.15,2.7,th+(wisp-.62)*2.1);a*=smoothstep(1.5,9.,dist);float far=smoothstep(55.,120.,dist);a*=mix(mix(.13,.17,uL)*smoothstep(.10,1.15,wisp)*(1.-.5*smoothstep(.12,.3,uL)*smoothstep(.62,.42,uL)),1.,far);
 vec3 V=(w-uCam)/dist;float nl=dot(n,uSun)*.5+.5;float back=pow(max(dot(V,uDisc),0.),3.);
 float cre=smoothstep(1.0,3.6,h);
 vec3 c=mix(zen(),hor(),.45)*(.50+.55*cre)*1.0+sunC()*(pow(nl,2.4)*.36+back*.20)*mix(.42,1.,cre);
 vec3 hz=haze(V);float fg=1.-exp(-pow(dist*.0072,1.6));c=mix(c,hz,fg);o=vec4(tone(c),a*.97);}`],
dots:[COMMON+`layout(location=0)in vec4 a;layout(location=1)in vec4 b;uniform mat4 uVP;uniform float uPx,uDoor,uFin;uniform vec3 uTr,uR,uU,uC;uniform float uRad;out float al;out float hd;
void main(){vec3 w;float sz=b.x;al=0.;hd=0.;
 if(b.y<3.){int i=int(b.y);float r=i==0?uTr.x:(i==1?uTr.y:uTr.z);w=a.xyz;float t=a.w;al=smoothstep(t-.004,t+.03,r)*(r>0.?1.:0.);hd=exp(-abs(t-r*1.02)*26.)*step(r,.999);hd=0.;sz*=.42;al*=.72;}
 else if(b.y<4.){w=a.xyz;al=uDoor*b.z;sz*=1.;}
 else{float an=a.x,rr=a.y*uRad;w=uC+(uR*sin(an)+uU*cos(an))*rr;float k=an/6.28318;al=smoothstep(k*.8,k*.8+.2,uFin)*b.z;sz*=uRad;}
 gl_Position=uVP*vec4(w,1.);gl_PointSize=clamp(sz*uPx/gl_Position.w,1.2,90.);if(al<.003)gl_Position=vec4(2.,2.,2.,1.);}`,
`#version 300 es
precision highp float;in float al;in float hd;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.80,r);o=vec4(mix(vec3(.97,.985,1.),vec3(1.,.90,.68),hd*.6),a*al);}`]};

window.GoshenScene=async function(cv,opt){
 const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!opt.keep});if(!gl)throw Error('no webgl2');
 const img=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
 const [hi,ni]=await Promise.all([img('a/height.png?v=20'),img('a/normal.webp?v=20')]);
 const c2=document.createElement('canvas');c2.width=c2.height=512;const x2=c2.getContext('2d',{willReadFrequently:true});x2.drawImage(hi,0,0);const px=x2.getImageData(0,0,512,512).data,H=new Float32Array(512*512);for(let i=0;i<H.length;i++)H[i]=LO+(px[i*4]*256+px[i*4+1])/65535*(HI-LO);
 const hAt=(x,z)=>{let u=(x-X0)/W*511,v=(z-Z0)/W*511;if(u<0||v<0||u>510||v>510)return LO;const i=u|0,j=v|0;u-=i;v-=j;const k=j*512+i;return(H[k]*(1-u)+H[k+1]*u)*(1-v)+(H[k+512]*(1-u)+H[k+513]*u)*v};
 // tiling noise, shared by clouds, grass and far ridges
 const D=256,dn=new Float32Array(D*D);{let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;let amp=1,tot=0;for(const f of[4,8,16,32,64,128]){const g=[];for(let i=0;i<f*f;i++){const a=r()*6.2832;g.push(Math.cos(a),Math.sin(a))}const gr=(i,j,x,y)=>{const k=((j%f)*f+(i%f))*2;return g[k]*x+g[k+1]*y};
  for(let y=0;y<D;y++)for(let x=0;x<D;x++){const u=x/D*f,v=y/D*f,i=u|0,j=v|0,a=u-i,b=v-j,p=a*a*a*(a*(a*6-15)+10),q=b*b*b*(b*(b*6-15)+10);const n=gr(i,j,a,b)*(1-p)*(1-q)+gr(i+1,j,a-1,b)*p*(1-q)+gr(i,j+1,a,b-1)*(1-p)*q+gr(i+1,j+1,a-1,b-1)*p*q;dn[y*D+x]+=amp*n}tot+=amp;amp*=.5}for(let i=0;i<dn.length;i++)dn[i]=Math.min(1,Math.max(0,.5+dn[i]*.95))}
 const tex=(u,wrap,f)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);f();for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t};
 gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
 tex(0,gl.CLAMP_TO_EDGE,()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,512,512,0,gl.RED,gl.FLOAT,H);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)});
 const an=gl.getExtension('EXT_texture_filter_anisotropic');
 tex(1,gl.CLAMP_TO_EDGE,()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ni);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8)});
 tex(2,gl.REPEAT,()=>{let m=dn,n=D,l=0;for(;;){gl.texImage2D(gl.TEXTURE_2D,l++,gl.R16F,n,n,0,gl.RED,gl.FLOAT,m);if(n<2)break;const k=n>>1,o=new Float32Array(k*k);for(let y=0;y<k;y++)for(let x=0;x<k;x++)o[y*k+x]=(m[2*y*n+2*x]+m[2*y*n+2*x+1]+m[(2*y+1)*n+2*x]+m[(2*y+1)*n+2*x+1])/4;m=o;n=k}gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)});
 tex(3,gl.REPEAT,()=>{let m=new Float32Array(D*D*4),n=D,l=0;const at=(x,y)=>dn[((y+D)%D)*D+(x+D)%D];for(let y=0;y<D;y++)for(let x=0;x<D;x++){const k=(y*D+x)*4;m[k]=at(x,y);m[k+1]=(at(x+1,y)-at(x-1,y))*D/2;m[k+2]=(at(x,y+1)-at(x,y-1))*D/2;m[k+3]=1}
  for(;;){gl.texImage2D(gl.TEXTURE_2D,l++,gl.RGBA16F,n,n,0,gl.RGBA,gl.FLOAT,m);if(n<2)break;const k=n>>1,o=new Float32Array(k*k*4);for(let y=0;y<k;y++)for(let x=0;x<k;x++)for(let c=0;c<4;c++)o[(y*k+x)*4+c]=(m[(2*y*n+2*x)*4+c]+m[(2*y*n+2*x+1)*4+c]+m[((2*y+1)*n+2*x)*4+c]+m[((2*y+1)*n+2*x+1)*4+c])/4;m=o;n=k}gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4)});
 const prog={};for(const k in SH){const p=gl.createProgram();SH[k].forEach((s,i)=>{const o=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(k+i+gl.getShaderInfoLog(o));gl.attachShader(p,o)});gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(k+gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}prog[k]={p,u}}
 const grid=(n,m)=>{const v=new Float32Array((n+1)*(m+1)*2),ix=new Uint32Array(n*m*6);let a=0,b=0;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){v[a++]=i/n;v[a++]=j/m}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i;ix.set([k,k+n+1,k+1,k+1,k+n+1,k+n+2],b);b+=6}const o=gl.createVertexArray();gl.bindVertexArray(o);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);return{o,n:ix.length}};
 const small=opt.small,land=grid(small?320:460,small?320:460),cloud=grid(small?130:200,small?150:220);
 const quad=gl.createVertexArray();gl.bindVertexArray(quad);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 // dots: three paths over the land, the doorway, and the ring from the logo
 const pt=[],RING=[[1,.012,.7],[.90,.034,1],[.80,.030,1],[.70,.021,1],[.605,.013,.9],[.52,.006,.6]];
 const path=[[[-27,4],[-21,-6],[-15,-15],[-11,-24],[-4.5,-28.5],[.5,-33.5]],[[3,6],[0,-5],[3,-14],[-1,-23],[1.6,-28.5],[.5,-33.5]],[[28,2],[23,-8],[16,-15],[12,-25],[5.5,-28.5],[.5,-33.5]]];
 path.forEach((P,id)=>{const cr=(t)=>{t*=P.length-1;const i=Math.min(P.length-2,t|0),f=t-i,g=k=>P[Math.min(P.length-1,Math.max(0,k))];return[0,1].map(d=>{const a=g(i-1)[d],b=g(i)[d],c=g(i+1)[d],e=g(i+2)[d];return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-e)*f*f+(3*b-a-3*c+e)*f*f*f)})};for(let i=0;i<=74;i++){const t=i/74,[x,z]=cr(t);let h=0;for(const[a,b]of[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]])h=Math.max(h,hAt(x+a,z+b));pt.push(x,h+.42,z,t,.27,id,1,0)}});
 for(let k=0;k<7;k++)for(const[r,s,al]of RING)for(let i=0;i<40;i++){const a=(i+.5*(k%2))/40*6.28318;const R=3.3+r*2.2;pt.push(Math.sin(a)*R,12.6+Math.cos(a)*R-k*.10,25-k*2.6,0,s*4.2,3,al*(1-k*.11),0)}
 for(const[r,s,al]of RING)for(let i=0;i<40;i++)pt.push((i+.5)/40*6.28318,r,0,0,s*2.1,4,al,0);
 const dv=gl.createVertexArray();gl.bindVertexArray(dv);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pt),gl.STATIC_DRAW);for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16)}
 const top=(x0,z0)=>{let b=[0,-1,0];for(let x=x0-7;x<x0+7;x+=.25)for(let z=z0-7;z<z0+7;z+=.25){const h=hAt(x,z);if(h>b[1])b=[x,h,z]}return b};const peaks=[top(-9.5,-60),top(10,-55)];
 const st={d:0,t:null};
 // key: beat, cam xyz, look xyz, fov(landscape), light, cloud level, screen shift x,y (landscape), then phone overrides
 const K=opt.keys;const S=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 const key=T=>{let i=0;while(i<K.length-2&&T>K[i+1][0])i++;const a=K[i],b=K[i+1],t=Math.min(1,Math.max(0,(T-a[0])/(b[0]-a[0]))),p=K[Math.max(0,i-1)],q=K[Math.min(K.length-1,i+2)];return a.map((_,d)=>{if(!d)return T;const h=b[0]-a[0],m0=i?(b[d]-p[d])/(b[0]-p[0])*h:0,m1=i<K.length-2?(q[d]-a[d])/(q[0]-a[0])*h:0,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[d]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[d]+(t3-t2)*m1})};
 const norm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 let vp,eye;
 function draw(T,time,mx,my){
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,as=w/h,por=Math.min(1,Math.max(0,(1.25-as)/.75)),k=key(T);
  const home=1-S(.2,1.4,T);if(st.t!==null)st.d+=Math.min(.1,Math.max(0,time-st.t))*home*1.5;st.t=time;
  const fin=S(8.9,9.7,T);let cam=[k[1]+mx*.28+Math.sin(time*.11)*1.1*home,k[2]+my*.14,k[3]+por*fin*27+por*S(6.2,7,T)*(1-S(7.8,8.4,T))*13],look=[k[4],k[5],k[6]];cam[1]=Math.max(cam[1],hAt(cam[0],cam[2])+2.6);
  let ty=Math.tan(k[7]*Math.PI/360);ty=ty*(1+por*.52);const tx=ty*as,sx=k[10]*(1-por),sy=k[11]*(1-por)+por*k[12];
  const f=norm(look.map((v,i)=>v-cam[i])),r=norm(cross(f,[0,1,0])),u=cross(r,f),n=.4,fr=700;eye={f,r,u,tx,ty,sx,sy};
  const L=Math.min(1,Math.max(0,k[8])),az=.30+1.50*S(.12,.60,L),el=.05+.50*Math.pow(L,1.2);const sun=norm([Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)]);
  const dk=S(.13,.36,L),dx=(.74-.10*por-sx)*tx,dy=(.66+.02*por-sy)*ty,aim=norm(f.map((v,i)=>v+r[i]*dx+u[i]*dy)),disc=norm(sun.map((v,i)=>v*(1-dk)+aim[i]*dk));
  const P=[1/tx,0,0,0,0,1/ty,0,0,-sx,-sy,-(fr+n)/(fr-n),-1,0,0,-2*fr*n/(fr-n),0],V=[r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,cam),-dot(u,cam),dot(f,cam),1];
  vp=new Float32Array(16);for(let c=0;c<4;c++)for(let q=0;q<4;q++){let s=0;for(let i=0;i<4;i++)s+=P[i*4+q]*V[c*4+i];vp[c*4+q]=s}
  gl.viewport(0,0,w,h);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
  const use=q=>{const{p,u:U}=prog[q];gl.useProgram(p);const s=(n,fn,...a)=>{if(U[n])gl[fn](U[n],...a)};s('uH','uniform1i',0);s('uN','uniform1i',1);s('uD','uniform1i',2);s('uG','uniform1i',3);s('uCam','uniform3fv',cam);s('uSun','uniform3fv',sun);s('uDisc','uniform3fv',disc);s('uL','uniform1f',L);s('uTime','uniform1f',time);s('uCloud','uniform1f',k[9]);s('uDrift','uniform1f',st.d);s('uHome','uniform1f',home);s('uBlue','uniform1f',.9*S(1.6,2.6,T));s('uGold','uniform1f',.50*S(1.9,3.1,T)+.50*S(3.1,9.0,T));s('uVP','uniformMatrix4fv',false,vp);s('uR','uniform3fv',r);s('uU','uniform3fv',u);s('uF','uniform3fv',f);return s};
  gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);
  let s=use('land');s('uSteps','uniform1i',small?8:12);gl.bindVertexArray(land.o);gl.drawElements(gl.TRIANGLES,land.n,gl.UNSIGNED_INT,0);
  s=use('sky');s('uP','uniform4f',tx,ty,sx,sy);s('uDeep','uniform1f',.96*S(1.7,2.7,T));gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  use('cloud');gl.bindVertexArray(cloud.o);gl.drawElements(gl.TRIANGLES,cloud.n,gl.UNSIGNED_INT,0);
  s=use('dots');s('uPx','uniform1f',h/(2*ty)*1);const vis=S(3.3,3.5,T)*(1-S(6.5,6.9,T));s('uTr','uniform3f',S(3.45,4.2,T)*vis,S(4.4,5.1,T)*vis,S(5.3,6,T)*vis);s('uDoor','uniform1f',0);s('uFin','uniform1f',S(9.0,9.75,T));s('uRad','uniform1f',30);s('uC','uniform3f',-.5,11.8,-57);
  gl.bindVertexArray(dv);gl.drawArrays(gl.POINTS,0,225);gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.POINTS,225,pt.length/8-225);
 }
 const project=v=>{const q=[0,1,3].map(i=>vp[i]*v[0]+vp[4+i]*v[1]+vp[8+i]*v[2]+vp[12+i]);return[(q[0]/q[2]+1)/2,(1-q[1]/q[2])/2]};
 // The clouds seen inside the letters, carried on across the white: same noise, same view, same drift, as a faint tint.
 const nz=(x,y)=>{x=(x-Math.floor(x))*D;y=(y-Math.floor(y))*D;const i=x|0,j=y|0,a=x-i,b=y-j,i1=(i+1)%D,j0=(j%D)*D,j1=((j+1)%D)*D,q=i%D;return(dn[j0+q]*(1-a)+dn[j0+i1]*a)*(1-b)+(dn[j1+q]*(1-a)+dn[j1+i1]*a)*b};
 const TINT=[[112,84,158,.13],[214,146,122,.115]];
 function paper(im){if(!eye)return false;const{width:w,height:h,data:o}=im,{f,r,u,tx,ty,sx,sy}=eye;let k=0;
  for(let y=0;y<h;y++){const py=(1-2*(y+.5)/h-sy)*ty;for(let x=0;x<w;x++,k+=4){const qx=(2*(x+.5)/w-1-sx)*tx,a=f[0]+r[0]*qx+u[0]*py,b=f[1]+r[1]*qx+u[1]*py,c=f[2]+r[2]*qx+u[2]*py,vy=b/Math.hypot(a,b,c),an=Math.atan2(a,-c);let R=255,G=255,B=255;
   for(let i=0;i<2;i++){const X=an*(.75+.45*i)-st.d*(.022+.020*i)+i*.37,Y=vy*(3.6+1.4*i)+i*.53,m=S(.42,.86,nz(X,Y)*.80+nz(X*2.7-st.d*.008,Y*2.7)*.20)*TINT[i][3];R+=(TINT[i][0]-R)*m;G+=(TINT[i][1]-G)*m;B+=(TINT[i][2]-B)*m}
   o[k]=R;o[k+1]=G;o[k+2]=B;o[k+3]=255}}return true}
 const ring=()=>{const C=[-.5,11.8,-57],a=project(C),b=project(C.map((v,i)=>v+eye.r[i]*30));return{x:a[0],y:a[1],r:Math.abs(b[0]-a[0])}};return{draw,project,peaks,gl,paper,ring};
};
})();
