/* Compass XR: one room, drawn in code. It is a blueprint on paper, then built, then switched on with microdot. art.
   Everything you see in the room comes from the state object S. Change S and the room follows. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const Q=new URLSearchParams(location.search),calm=matchMedia('(prefers-reduced-motion:reduce)').matches||Q.has('calm');
const phone=()=>innerWidth<=820;
// name, file, two light colors, what floats in the air (0 jellyfish, 1 petals, 2 sparks)
const ART=[['Undersea','reef',[.10,.78,.86],[.30,.42,1],0],['Liquid','liquid',[.62,.34,1],[1,.62,.34],2],['Cosmic','orbit',[.20,.46,1],[.75,.85,1],2],['Bloom','bloom',[1,.50,.72],[1,.74,.44],1]];

const FS=`#version 300 es
precision highp float;out vec4 O;
uniform vec2 R;uniform float T,draw,art,swap,foc,small,quiet;uniform vec3 C,cut;uniform vec2 look,off;uniform vec4 on;uniform sampler2D A,B,M,E,F0;uniform vec3 a1,a2,b1,b2;uniform vec2 fly;uniform float yaw,reveal;
const float PI=3.14159;const vec3 SP=vec3(0.,2.15,-.7);const float SR=1.42;
float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float ln(float d,float w){return 1.-smoothstep(w*.45,w*1.45,abs(d));}
float gr(float x,float w){float f=abs(fract(x-.5)-.5);return 1.-smoothstep(w*.45,w*1.45,f);}
vec2 orbuv(vec3 n){float a=acos(clamp(abs(n.z),0.,1.))/1.5708;vec2 v=length(n.xy)>1e-4?normalize(n.xy):vec2(0.);return vec2(v.x*sign(n.z+1e-5),-v.y)*a*.485+.5;}
vec3 tx(vec2 u){return mix(texture(B,u).rgb,texture(A,u).rgb,swap);}
vec3 t1(){return mix(b1,a1,swap);}vec3 t2(){return mix(b2,a2,swap);}
// the same art, spread over a wide surface
vec3 wide(vec2 u){u+=.012*vec2(sin(u.y*9.+T*.6),cos(u.x*8.-T*.5));vec2 m=abs(mod(u+1.,2.)-1.);vec2 q=.2+.6*m;return mix(texture(F0,q).rgb,texture(E,q).rgb,swap);}
vec2 PP(int i){return i==0?vec2(-3.5,-3.1):i==1?vec2(3.5,-3.1):i==2?vec2(-4.35,-.7):i==3?vec2(4.35,-.7):i==4?vec2(-5.1,2.2):vec2(5.1,2.2);}
float beat(float k){return .5+.5*sin(T*1.1+k);}
// one sound pillar. u across -1..1, y height
vec3 pillar(float u,float y,float H,float id,float g){
 float e=sqrt(max(0.,1.-u*u));float edge=.45+.55*pow(1.-e,.7);
 float m=.5+.5*sin((u*34.+sin(y*3.))*1.)*sin(y*46.);float moire=.82+.18*sin(u*u*40.+y*6.)*m;
 float strip=exp(-pow((u-.22)/.07,2.));float ring=0.;for(float k=1.;k<4.;k++)ring=max(ring,exp(-pow((y-H*k/4.)/.035,2.)));
 float bx=0.;for(float k=0.;k<2.;k++){float yy=y-H*(.33+k*.36)-u*.12;bx=max(bx,smoothstep(.62,.56,abs(u-.02))*smoothstep(.27,.23,abs(yy)));}
 float wv=.55+.45*sin(y*1.7-T*1.3+id*1.9);vec3 live=mix(t1(),t2(),.5+.5*sin(y*1.1+id*1.7+T*.35))*(edge*moire*(.45+.75*wv)+strip*1.1);
 vec3 work=vec3(.42,.45,.50)*(edge*moire*.95+.22)*(.55+.45*smoothstep(0.,4.,y))+vec3(.9,.92,1.)*strip*.10;
 vec3 c=mix(work,live,art);float cone=0.;for(float k=0.;k<2.;k++){vec2 q=vec2((u-.02)*.43,y-H*(.33+k*.36));float d=length(q);cone=max(cone,smoothstep(.21,.19,d)*(.35+.65*smoothstep(.07,.16,d)));}c*=1.-.86*bx;c+=bx*cone*mix(vec3(.10),t1()*.16,art);c*=1.-.9*ring;c+=bx*.03*mix(vec3(.5),t1(),art);
 return c*smoothstep(1.,.965,abs(u))*g;}
// everything above the floor, far to near. ink is the drawing, col is the room
void upper(vec3 ro,vec3 rd,float pw,bool refl,inout vec3 col,inout float ink,inout vec3 add){
 // back wall: curved LED
 {vec2 o=ro.xz-vec2(0.,2.4),d=rd.xz;float a=dot(d,d),b=dot(o,d),c=dot(o,o)-7.9*7.9,h=b*b-a*c;
 if(h>0.){float t=(-b+sqrt(h))/a;vec3 p=ro+rd*t;float th=atan(p.x,-(p.z-2.4));float L=.66,w=pw*t;
  vec2 u=vec2(th/L,(p.y-.35)/4.3);float g=on.x,sp=smoothstep(.0,1.,g);
  if(u.y>0.&&u.y<1.&&abs(u.x)<1.){float rl=smoothstep(.45,1.,g),shown=step(abs(u.x),mix(.0,1.02,sp));
   vec2 cell=vec2(th*7.9/.5,(p.y-.35)/.5375);float seam=max(gr(cell.x,w/.5),gr(cell.y,w/.5375));
   vec3 im=wide(vec2(th*1.05+.02*sin(T*.1),.95-u.y*.95)+vec2(0.,0.))*1.05;vec2 px=fract(vec2(th*7.9,p.y)*14.)-.5;im*=mix(1.,1.35*smoothstep(.55,.25,length(px)),clamp(.9-w*14.,0.,.7));
   float flow=vn(vec2(th*3.+T*.12,p.y*.8-T*.1));im=im*(.55+.7*flow)+mix(t1(),t2(),flow)*.06;
   vec3 off_=vec3(.115,.125,.15)*(1.-.6*seam)*(.6+.5*u.y)+.02*flow;vec3 k=mix(off_,im,art*rl)*(.35+.65*smoothstep(0.,.06,1.-abs(u.x)));
   col=mix(col,k,shown*rl);ink=max(ink,seam*.42*shown);add+=shown*vec3(.65,.92,.24)*seam*sp*(1.-rl)*.9;}
  float fr=max(ln(u.y*4.3,w)+ln((1.-u.y)*4.3,w),0.)*step(abs(u.x),1.)+max(ln((u.x-1.)*L*7.9,w),ln((u.x+1.)*L*7.9,w))*step(0.,u.y)*step(u.y,1.);
  ink=max(ink,clamp(fr,0.,1.)*step(.02,g));}}
 float rdl=length(rd.xz);vec2 rn=rd.xz/rdl;
 for(int i=0;i<6;i++){vec2 c=PP(i);vec2 o=ro.xz-c;float r=.43,H=mix(.0,4.35,smoothstep(0.,.6,on.z));float u=(o.x*rn.y-o.y*rn.x)/r;float tc=-dot(o,rn);
  if(tc<0.)continue;
  if(!refl&&i==0){ // the sphere sits between the back pair and the rest: drawn after them
  }
  float t=(tc-r*sqrt(max(0.,1.-min(u*u,1.))))/rdl,y=ro.y+rd.y*t,w=pw*t;float g=smoothstep(.5,1.,on.z);
  if(abs(u)<1.&&y>0.&&y<H){vec3 p=pillar(u,y,4.35,float(i),1.);col=mix(col,p,g);ink*=mix(1.,.25,1.);}
  float rim=max(ln((abs(u)-1.)*r,w)*step(0.,y)*step(y,H),0.);float tt=tc/rdl;float yy=ro.y+rd.y*tt;
  float ring=0.;for(float k=0.;k<5.;k++){float ht=4.35*k/4.;float ey=ro.y+rd.y*(tc+ -r*sqrt(max(0.,1.-u*u)))/rdl;ring=max(ring,ln(ey-ht,w)*step(abs(u),1.)*step(ht,H+.01));}
  float spk=0.;for(float k=0.;k<2.;k++){vec2 q=abs(vec2(u*r,y-4.35*(.33+k*.36)-u*.12))-vec2(.25,.25);spk=max(spk,ln(max(q.x,q.y),w));}
  float l=max(max(rim,ring),spk*.6*step(y,H))*step(.02,on.z);ink=max(ink,l);add+=l*vec3(.65,.92,.24)*smoothstep(0.,.25,on.z)*(1.-smoothstep(.55,1.,on.z))*.9;
  float gl=exp(-max(abs(u)-1.,0.)*r*2.6)*smoothstep(0.,.5,yy+.4)*smoothstep(5.2,3.9,yy)*step(1.,abs(u));add+=gl*mix(t1(),t2(),.5+.5*sin(yy+float(i)*1.7+T*.35))*.15*art*g;
  if(i==1||(refl&&i==1)){ // pedestal, then the sphere
   {vec2 o2=ro.xz-SP.xz;float r2=.86,u2=(o2.x*rn.y-o2.y*rn.x)/r2,tc2=-dot(o2,rn);float t2_=(tc2-r2*sqrt(max(0.,1.-min(u2*u2,1.))))/rdl,y2=ro.y+rd.y*t2_;float w2=pw*t2_;
    if(abs(u2)<1.&&y2>0.&&y2<.62){col=vec3(.03,.033,.04)+.05*pow(1.-abs(u2+.3),3.)+mix(vec3(.5),t1(),art)*exp(-pow((y2-.07)/.02,2.))*mix(.2,1.3,art);ink*=.2;}
    ink=max(ink,max(ln((abs(u2)-1.)*r2,w2)*step(0.,y2)*step(y2,.62),(ln(y2,w2)+ln(y2-.62,w2))*step(abs(u2),1.)));}
   vec3 q=ro-SP;float b=dot(q,rd),c2=dot(q,q)-SR*SR,h=b*b-c2;float cl=sqrt(max(0.,dot(q,q)-b*b));float w=pw*max(-b,0.);
   if(h>0.){float t=-b-sqrt(h);vec3 n=(q+rd*t)/SR;float F=clamp(-dot(n,rd),0.,1.);vec3 m=n;float cy=cos(yaw),sy=sin(yaw);m=vec3(n.x*cy+n.z*sy,n.y,n.z*cy-n.x*sy);
    float la=asin(clamp(m.y,-1.,1.))/PI*12.,lo=atan(m.x,m.z)/PI*12.;float wl=w/SR/PI*12./max(F,.25);float seam=max(gr(la,wl),gr(lo,wl/max(cos(la*PI/12.),.1)));
    vec2 uv=orbuv(m);uv+=.005*vec2(sin(uv.y*17.+T*.9),cos(uv.x*15.-T*.8));vec3 im=tx(uv);im*=1.18+.1*sin(T*.9+uv.y*6.);float rim=pow(1.-F,2.6);im=im*(1.-.3*rim)+t1()*rim*.95;
    vec3 sh=vec3(.24,.26,.30)*(.35+.65*max(0.,dot(n,normalize(vec3(-.5,.8,.6)))))+.35*pow(max(0.,dot(reflect(rd,n),normalize(vec3(-.5,.75,.35)))),22.);sh*=1.-.6*seam;
    col=mix(sh,im,art);ink=ink*.16+seam*.5*(.35+.65*F);ink=max(ink,ln(SR-cl,w*1.5));}
   else{ink=max(ink,ln(cl-SR,w*1.5)*step(b,0.));add+=t1()*(exp(-(cl-SR)*2.4)*.36+exp(-(cl-SR)*9.)*.35)*art*step(b,0.);}}
 }}
// people: a sheet of seven silhouettes, stored as distance. p in meters, feet at y 0
float person(vec2 p,float k){if(abs(p.x)>.62||p.y<-.04||p.y>2.06)return .12;vec2 u=vec2((floor(mod(k,8.))+.5+p.x/1.3)/8.,1.-(p.y+.06)/2.2);return (texture(M,u).r-.5)*.30;}
void jelly(vec2 p,float s,float id,inout vec3 add,float a){p/=s;p.x+=.08*sin(p.y*3.+T*1.1+id);if(abs(p.x)>1.3||p.y>1.2||p.y<-3.2)return;float pu=1.+.09*sin(T*1.9+id*2.);
 float b=length(vec2(p.x/pu,p.y<0.?p.y*3.2:p.y*1.15));float bell=smoothstep(1.,.93,b);float rim=smoothstep(.55,1.,b)*bell;float ribs=.5+.5*cos(p.x*17.);
 vec3 c=mix(t1(),vec3(.9,.97,1.),.35);add+=a*c*(bell*.16+rim*.75+bell*ribs*.14*(1.-b)+bell*exp(-b*b*7.)*.35);
 if(p.y<.1){float f=exp(p.y*.95)*smoothstep(.1,-.1,p.y);for(float k=-3.;k<4.;k++){float x=k*.25*(1.-.12*-p.y)+.13*sin(p.y*3.4+T*1.5+k*1.3+id);add+=a*c*f*.5*exp(-pow((p.x-x)/.028,2.));}}}
void main(){
 vec2 p=(gl_FragCoord.xy*2.-R)/R.y-off;vec3 rd=normalize(vec3(p,-foc));float cy=cos(look.x),sy=sin(look.x),cx=cos(look.y),sx=sin(look.y);rd=vec3(rd.x,rd.y*cx-rd.z*sx,rd.y*sx+rd.z*cx);rd=vec3(rd.x*cy+rd.z*sy,rd.y,rd.z*cy-rd.x*sy);
 float pw=2./R.y/foc*1.05;vec3 ro=C;
 vec2 s=(gl_FragCoord.xy*2.-R)/R.y;float e=dot(s,cut.xy)-cut.z+.05*(vn(s*2.5+T*.1)-.5);float rl=smoothstep(-.004,.004,e);
 vec3 col=vec3(.012,.014,.021),add=vec3(0.);float ink=0.,dist=12.;
 // the hall: dark drapes behind everything
 {float t=(-6.2-ro.z)/rd.z;vec3 q=ro+rd*t;if(t>0.)col+=vec3(.012,.014,.02)*(.5+.5*sin(q.x*5.+sin(q.x*1.7)*2.))*smoothstep(7.,1.,q.y)+mix(vec3(.10,.105,.125),t1()*.06,art)*exp(-dot(q.xy-vec2(0.,2.),q.xy-vec2(0.,2.))*.05);}
 if(rd.y<0.){float t=-ro.y/rd.y;vec3 q=ro+rd*t;dist=t;if(q.z>-6.2){float w=pw*t;float wy=w/max(-rd.y,.05);
   float gx=gr(q.x,w),gz=gr(q.z,wy);float fade=exp(-dot(q.xz,q.xz)*.018);ink=max(gx,gz)*.34*fade;
   float rr=length(q.xz-SP.xz);ink=max(ink,ln(rr-2.3,wy*.7)*.8*step(.5,fract(atan(q.x,q.z-SP.z)*9.)));
   vec3 r2=reflect(rd,vec3(0,1,0));vec2 j=(vec2(vn(q.xz*7.),vn(q.zx*7.+9.))-.5)*.014;r2=normalize(r2+vec3(j.x,0.,j.y));vec3 rc=vec3(.012,.014,.02),ra=vec3(0.);float ri=0.;upper(vec3(q.x,.001,q.z),r2,pw*1.5,true,rc,ri,ra);
   float fr=.24+.5*pow(1.-max(-rd.y,0.),4.);vec3 f=vec3(.016,.018,.024)+(rc+ra)*fr*(.55+.45*smoothstep(9.,1.,length(q.xz)));
   vec3 lit=t1()*.5/(1.+rr*rr*.55)+t2()*.05;f+=lit*art*.18;f+=vec3(.105,.11,.125)*(1.-art)/(1.+rr*rr*.06);
   // light floor
   float fl=on.y;if(fl>.01){vec2 a=abs(q.xz-vec2(0.,.5))-vec2(4.1,2.9)*smoothstep(0.,.7,fl);float in_=smoothstep(.01,-.01,max(a.x,a.y));float tile=max(gr(q.x*2.,w*2.),gr(q.z*2.,wy*2.));float g=smoothstep(.45,1.,fl);
     vec3 im=wide(vec2(q.x*.24+.05*sin(T*.1),q.z*.24+.03*T));float rip=.5+.5*sin(rr*5.-T*2.2);im*=.5+.6*rip*exp(-rr*.25);im=im*(1.-.5*tile)+(rc+ra)*fr*.5;vec3 o_=vec3(.085,.092,.11)*(1.-.6*tile)+(rc+ra)*fr;
     f=mix(f,mix(o_,im,art),in_*g);ink=max(ink,in_*tile*.45);add+=vec3(.65,.92,.24)*(ln(max(a.x,a.y),wy)+tile*in_*.5)*(1.-g)*smoothstep(0.,.2,fl)*.7;ink=max(ink,ln(max(a.x,a.y),wy)*in_);}
   col=f;}}
 upper(ro,rd,pw,false,col,ink,add);
 // the live set: one player at the keys, beside the sphere
 if(on.w>.01){float z=1.15;float t=(z-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*t;q.x-=1.5;float w=pw*t,g=smoothstep(.45,1.,on.w);
  float d=person(q,7.);float tb=max(abs(q.x-.02)-.62,abs(q.y-.93)-.045);tb=min(tb,max(abs(abs(q.x-.02)-.5)-.016,abs(q.y-.46)-.46));float keys=smoothstep(.03,.0,abs(q.y-.965))*step(abs(q.x-.02),.58)*step(.5,fract(q.x*16.));
  float in_=smoothstep(w,-w,min(d,tb));vec3 k=vec3(.008,.01,.014)+t1()*art*smoothstep(-.05,0.,d)*.28+keys*mix(vec3(.3),t2(),art)*(.4+.6*beat(q.x*9.));col=mix(col,k,in_*g);ink=mix(ink,.0,in_);ink=max(ink,max(ln(d,w),ln(tb,w))*step(.02,on.w));add+=vec3(.65,.92,.24)*max(ln(d,w),ln(tb,w))*(1.-g)*smoothstep(0.,.2,on.w);add*=mix(1.,.25,in_*g);}
 // what floats in the air
 {float a=art*fly.x;if(a>.01){for(int i=0;i<7;i++){float id=float(i),z=mix(-1.6,3.6,fract(id*.381+.13));float t=(z-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*t;float life=fract(T*.021+id*.37);vec2 at=vec2((fract(id*.618+.07)-.5)*9.+.5*sin(T*.25+id*2.),mix(1.2,5.2,life));
    if(fly.y<.5)jelly(q-at,mix(.16,.30,fract(id*.77)),id*1.7,add,a*smoothstep(0.,.15,life)*smoothstep(1.,.8,life)*.9);}
   if(fly.y>.5)for(float k=0.;k<5.;k++){float z=-1.5+k*1.25,t=(z-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*t;q*=1.25;q.y+=T*(fly.y<1.5?.16:-.10)+k*3.1;q.x+=.25*sin(q.y*1.3+k+T*.2);vec2 c=floor(q),f=fract(q)-.5;float r=h1(c+k*17.);if(r>.45){vec2 o=(vec2(h1(c+3.),h1(c+8.))-.5)*.6;f-=o;float an=T*(r-.7)*3.+r*40.;f=mat2(cos(an),-sin(an),sin(an),cos(an))*f;
      if(fly.y<1.5){float pt=length(f*vec2(1.,2.2+1.3*sin(an*1.7)))-.045;add+=a*smoothstep(.012,-.01,pt)*mix(t1(),vec3(1.,.9,.95),r)*.75;}else add+=a*mix(t1(),t2(),r)*(.0009/(dot(f,f)+.0009))*(.5+.5*sin(T*2.+r*50.));}}}}
 // people, for scale
 for(int i=0;i<7;i++){float id=float(i);float z=i<3?1.6+id*.35:2.4+fract(id*.37)*1.1;float x=i==0?-2.35:i==1?-1.75:i==2?2.75:i==3?3.45:i==4?-3.6:i==5?4.1:.62;if(i==6&&on.w>.5)x=-.5;if(small>.5&&i==4)continue;float t=(z-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*t-vec2(x,0.);if(abs(q.x)>.5||q.y>1.9)continue;float w=pw*t;float sc=.94+.1*fract(id*.53);q/=sc;float d=person(q,id)*sc;float in_=smoothstep(w*.7,-w*.7,d);
  vec3 k=vec3(.006,.007,.011)+(t1()*art*.34+vec3(.10)*(1.-art))*smoothstep(-.045,.0,d)*smoothstep(0.,1.2,q.y);col=mix(col,k,in_);add*=1.-in_;ink=mix(ink,0.,in_);ink=max(ink,max(ln(d,w),in_*.5*gr((q.x+q.y)*16.,w*16.)));}
 col+=add;col=col/(1.+.18*col);
 col*=1.-.25*dot(s*vec2(R.y/R.x,1.),s*vec2(R.y/R.x,1.));
 // the drawing appears from the sphere outward
 float q0=length(p-vec2(0.,.05));ink*=smoothstep(.35,0.,q0-draw*3.);ink*=mix(1.,.20,quiet*smoothstep(-.42*R.x/R.y+.78,-.42*R.x/R.y+.3,s.x)*smoothstep(-.72,-.6,s.y));
 vec3 paper=vec3(.957,.945,.918)-.012*vn(s*180.);vec3 pc=mix(paper,vec3(.063,.071,.118),clamp(ink,0.,1.)*.92);
 vec3 o=mix(pc,pow(max(col,0.),vec3(.94)),rl);o+=vec3(.65,.92,.24)*(exp(-abs(e)*90.)*.9+exp(-abs(e)*14.)*.20*rl)*reveal;
 O=vec4(o+(h1(gl_FragCoord.xy+fract(T))-.5)/255.,1.);}`;

const cv=$('#room'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:Q.has('shot')});
let prog,U={},W=1,H=1,D=1,A=1,quality=1,ready=false,tex=[],imgs={};
function build(){const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
 prog=gl.createProgram();gl.attachShader(prog,mk(gl.VERTEX_SHADER,'#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(prog,mk(gl.FRAGMENT_SHADER,FS));gl.bindAttribLocation(prog,0,'a');gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw gl.getProgramInfoLog(prog);gl.useProgram(prog);
 U={};for(let i=0,n=gl.getProgramParameter(prog,gl.ACTIVE_UNIFORMS);i<n;i++){const x=gl.getActiveUniform(prog,i);U[x.name]=[gl.getUniformLocation(prog,x.name),x.type]}
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 tex=[0,1,2,3].map(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([10,20,40,255]));
  for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t})}
function set(o){for(const n in o){const u=U[n];if(!u)continue;const[l,t]=u,v=o[n];t===gl.FLOAT?gl.uniform1f(l,v):t===gl.FLOAT_VEC2?gl.uniform2fv(l,v):t===gl.FLOAT_VEC3?gl.uniform3fv(l,v):t===gl.FLOAT_VEC4?gl.uniform4fv(l,v):gl.uniform1i(l,v)}}
async function crowd(){const i=await image('people.png');gl.activeTexture(gl.TEXTURE2);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
const image=f=>imgs[f]||(imgs[f]=new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src='assets/'+f}));

/* ---------- your name on the sphere ---------- */
let art=0,was=0,side=0,swap=1,logo=null;const face=Object.assign(document.createElement('canvas'),{width:900,height:900});
function send(unit,t){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,face)}
async function paint(anim,named){const im=await image(`ball-${ART[art][1]}.webp`),x=face.getContext('2d'),name=$('#brand').value.trim();x.shadowBlur=0;x.drawImage(im,0,0,900,900);if(!gl||!tex.length)return;side^=1;send(3+side,tex[2+side]);
 if(named&&(name||logo)){const g=x.createRadialGradient(450,450,40,450,450,330);g.addColorStop(0,'rgba(0,0,0,.72)');g.addColorStop(.6,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,900,900);x.shadowColor=`rgb(${ART[art][2].map(v=>v*255|0)})`;x.shadowBlur=46;
  if(logo&&!name){const s=Math.min(430/logo.width,330/logo.height),w=logo.width*s,h=logo.height*s;x.drawImage(logo,450-w/2,450-h/2,w,h)}
  else{x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';const ws=name.split(/\s+/),L=ws.length>1&&name.length>9?ws.reduce((l,w)=>{const z=l[l.length-1];(z+' '+w).trim().length<=Math.max(9,...ws.map(v=>v.length))?l[l.length-1]=(z+' '+w).trim():l.push(w);return l},['']):[name];
   let f=190;const F=()=>x.font=`800 ${f}px Syne,Arial,sans-serif`;F();const w=Math.max(...L.map(l=>x.measureText(l).width));f=Math.min(190,f*450/w,300/L.length);F();L.forEach((l,i)=>{const y=455+(i-(L.length-1)/2)*f*1.05;x.fillText(l,450,y);x.fillText(l,450,y)})}}
 send(side,tex[side]);swap=anim?0:1}

/* ---------- state ---------- */
const S={draw:0,cut:0,art:1,on:[1,1,1,0],cam:[0,1.62,8.6],off:[0,0],look:[0,0]},want={on:[0,0,0,0]};
let T=0,last=0,px=[0,0],pt=[0,0],slow=[],still=false,yaw=0,vy=0,drag=null,spin=0,tops={},sy=scrollY,inBuild=false;
const story=$('#story'),lab=$('#build');
function size(){W=innerWidth;H=cv.clientHeight||innerHeight;D=Math.min(devicePixelRatio||1,phone()?1.5:1.25)*quality;cv.width=Math.round(W*D);cv.height=Math.round(H*D);A=W/H;gl&&gl.viewport(0,0,cv.width,cv.height);tops={s:story.offsetTop,sh:story.offsetHeight,b:lab.offsetTop,bh:lab.offsetHeight}}
// turn a point in the room into a place on the page, for the callouts
function spot(x,y,z){const[cx,cy,cz]=S.cam,[lx,ly]=S.look;let d=[x-cx,y-cy,z-cz];const c=Math.cos(lx),s=Math.sin(lx);d=[d[0]*c-d[2]*s,d[1],d[2]*c+d[0]*s];const c2=Math.cos(ly),s2=Math.sin(ly);d=[d[0],d[1]*c2+d[2]*s2,d[2]*c2-d[1]*s2];const f=S.foc/-d[2];return[((d[0]*f+S.off[0])*H/2+W/2),(H/2-(d[1]*f+S.off[1])*H/2)]}
const notes=$$('.note');
function frame(t){requestAnimationFrame(frame);const dt=Math.min((t-last)/1000,.05);last=t;if(document.hidden||!ready)return;
 sy+=(scrollY-sy)*(1-Math.exp(-dt*(calm?60:9)));if(Math.abs(scrollY-sy)<.3)sy=scrollY;
 const end=tops.b+tops.bh;if(sy>end+40){cv.style.visibility='hidden';return}cv.style.visibility='';
 if(!still)T+=dt;const ph=phone(),q=clamp((sy-tops.s)/(tops.sh-innerHeight)),b=clamp((sy-(tops.b-innerHeight*.9))/(innerHeight*.9));
 S.draw=calm||Q.has('s')?1:Math.min(1,S.draw+dt/2.6);
 // story: 0 to .26 the drawing becomes the room; .30 to .40 the art goes off; .62 to .72 it comes back
 const sweep=ss(.03,.24,q),open=ss(.35,1,S.draw);
 const wide=A+.5;const c0=ph?mix(1.35,.06,open):mix(wide,mix(.0,-.1,clamp(A-1.4)),open),c1=ph?-1.3:-wide;
 S.cut=mix(c0,c1,sweep);S.art=1-ss(.30,.37,q)+ss(.60,.68,q);
 pt[0]+=(px[0]-pt[0])*Math.min(1,dt*3);pt[1]+=(px[1]-pt[1])*Math.min(1,dt*3);
 const nb=b>.5;if(nb!==inBuild){inBuild=nb;paint(!calm,inBuild)}
 const goal=b>.35?[...want.on]:[1,1,1,0];goal.forEach((g,i)=>{const d=dt/(calm?.01:1.5);S.on[i]+=clamp(g-S.on[i],-d*1.6,d)});
 const land=ph?0:1;S.foc=ph?2.05:2.5*clamp(A/1.5,.72,1.08);const drift=calm?0:1;
 const pull=Math.sin(Math.PI*clamp((q-.55)/.45))*.5;
 S.cam=[pt[0]*.35*drift+.12*Math.sin(T*.17)*drift,1.62+pt[1]*.12*drift,ph?mix(11.6,H<760?15.2:14,b):mix(9.1,8.5,ss(0,.3,q))-pull+b*.5];S.look=[-S.cam[0]*.07,ph?.0:.02];
 const ox=mix(mix(land*.62*clamp(A-.9,0,1),land*.34*clamp(A-.9,0,1),sweep),land*.58*clamp(A-.9,0,1),b);S.off=[ox,ph?mix(mix(-.52,-.02,sweep),H<760?.62:.56,b):mix(-.16,-.14,q)];
 if(drag===null){vy*=.95;yaw+=vy;yaw-=Math.sin(yaw)*.012}swap=Math.min(1,swap+dt/.9);
 const a=ART[art],o=ART[was],aA=side===0?a:o,aB=side===0?o:a,sw=side===0?ss(0,1,swap):1-ss(0,1,swap);
 set({R:[cv.width,cv.height],T,draw:S.draw,art:S.art,foc:S.foc,small:ph?1:0,C:S.cam,cut:ph?[.0,-1,S.cut]:[.985,.17,S.cut],look:S.look,off:S.off,on:S.on,A:0,B:1,M:2,E:3,F0:4,quiet:ph?0:1,swap:sw,a1:aA[2],a2:aA[3],b1:aB[2],b2:aB[3],fly:[mix(ss(.66,.8,q)*.95+.55*(1-ss(.24,.34,q)),0,b),(swap>.5?a:o)[4]],yaw:yaw+(calm?0:.16*Math.sin(T*.3)),reveal:(1-ss(.9,1,sweep))*ss(.35,.5,S.draw)});
 gl.drawArrays(gl.TRIANGLES,0,3);
 document.documentElement.style.setProperty('--q',q);$('#h0').style.opacity=1-ss(.03,.10,q);$('#h0').inert=q>.1;
 const v1=ss(.30,.36,q)*(1-ss(.54,.59,q)),v2=ss(.68,.75,q)*(1-ss(.97,1,q)*.0);[['#h1',v1],['#h2',v2]].forEach(([s,v])=>{const e=$(s);e.style.opacity=v;e.style.transform=`translateY(${(1-v)*24}px)`;e.inert=v<.5});
 document.body.classList.toggle('paper',b<.1&&(ph?S.cut>-.92:((S.cut-.158)/.985/A*.5+.5)*W>200));
 const nv=ss(.37,.42,q)*(1-ss(.54,.59,q));notes.forEach((n,i)=>{const[x0,y]=spot(...(ph&&n.dataset.ph||n.dataset.at).split(',').map(Number)),x=clamp(x0,ph?118:150,W-(ph?20:190));n.style.opacity=nv;n.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;n.style.visibility=nv<.02?'hidden':''});
 if(!Q.has('s')&&document.visibilityState==='visible'){slow.push(dt);if(slow.length>=40){const m=slow.reduce((x,y)=>x+y)/40;slow=[];if(m>.026&&quality>.45){quality*=.84;size()}}}}

/* ---------- build your room ---------- */
const PRICE=[['$11,500','per day','The Hero package: one 5 ft LED sphere with your logo in an original world, looping all day.'],['$22,500','per day','The Live package: the sphere, a world built for your event, and a live set where the music drives the visuals.'],['$45,000','per event','The World package: the sphere, the live set, an LED floor or wall, and full production planning with your team.']];
function total(){const[w,f,p,l]=want.on,i=w||f?2:l?1:0,[a,b,c]=PRICE[i];if(i===2&&!l)want.on[3]=1;$('#price').textContent=a;$('#per').textContent=b+', 5 ft sphere';$('#what').textContent=c+(w&&f?p?' Having both, and sound pillars, is quoted for your room.':' Having both is quoted for your room.':p?' Sound pillars are quoted for your room.':'');
 $$('[data-part]').forEach((e,i)=>{e.setAttribute('aria-pressed',!!want.on[i])});const n=['LED sphere',...$$('[data-part]').filter((e,i)=>want.on[i]).map(e=>e.dataset.name)];$('#sum').textContent=`Your room: ${n.join(', ')}${$('#brand').value.trim()?`, for ${$('#brand').value.trim()}`:''}, showing ${ART[art][0]}.`}
$$('[data-part]').forEach((e,i)=>e.onclick=()=>{want.on[i]=want.on[i]?0:1;if(i===3&&!want.on[3]){want.on[0]=want.on[1]=0}total()});
ART.forEach(([n,f],i)=>{const e=document.createElement('button');e.type='button';e.innerHTML=`<img src="assets/thumb-${f}.webp" alt=""><span>${n}</span>`;e.onclick=()=>{was=art;art=i;$$('#arts button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));paint(!calm,inBuild);total()};e.setAttribute('aria-pressed',i===0);$('#arts').append(e)});
let ty;$('#brand').oninput=()=>{total();clearTimeout(ty);ty=setTimeout(()=>{was=art;paint(!calm,true)},380)};$('#brand').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
// a logo on a box of one color loses the box; a dark logo turns white, so it glows
function knock(im){const s=Math.min(1,700/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,im.width*s);c.height=Math.max(1,im.height*s);const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);const w=c.width,h=c.height,d=x.getImageData(0,0,w,h),a=d.data,C=[a[0],a[1],a[2]],far=i=>Math.max(Math.abs(a[i]-C[0]),Math.abs(a[i+1]-C[1]),Math.abs(a[i+2]-C[2])),box=[0,(w-1)*4,(h-1)*w*4,(h*w-1)*4].every(i=>a[i+3]>250&&far(i)<18);let L=0,n=0,x0=w,x1=0,y0=h,y1=0;
 for(let i=0;i<a.length;i+=4){if(box)a[i+3]=Math.round(a[i+3]*clamp((far(i)-8)/52));if(a[i+3]>60){L+=a[i]*.3+a[i+1]*.59+a[i+2]*.11;n++;const p=(i/4)%w,r=(i/4/w)|0;x0=Math.min(x0,p);x1=Math.max(x1,p);y0=Math.min(y0,r);y1=Math.max(y1,r)}}
 if(!n)return im;if(L/n<105)for(let i=0;i<a.length;i+=4)a[i]=a[i+1]=a[i+2]=255;x.putImageData(d,0,0);const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,-x0,-y0);return o}
$('#logo').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image,u=URL.createObjectURL(f);im.onload=()=>{if(!im.width)im.width=im.height=400;logo=knock(im);$('#brand').value='';was=art;paint(!calm,true);total();$('#logoNote').textContent=f.name.slice(0,26)};im.onerror=()=>$('#logoNote').textContent='That file did not open. Try a PNG.';im.src=u};

/* ---------- places ---------- */
const pl=$$('#places li'),shots=$$('#frames img');let cur=-1;
function place(i){if(i===cur)return;cur=i;pl.forEach((l,j)=>l.classList.toggle('on',i===j));shots.forEach((m,j)=>m.classList.toggle('on',i===j));$('#frames').style.setProperty('--n',i)}
pl.forEach((l,i)=>{l.querySelector('button').onclick=()=>place(i);l.onpointerenter=e=>e.pointerType==='mouse'&&place(i)});place(0);

/* ---------- the rest ---------- */
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;px=[(e.clientX/innerWidth-.5)*2,(.5-e.clientY/innerHeight)*2];if(drag!==null){vy=(e.clientX-drag)*.004;yaw+=vy;drag=e.clientX}},{passive:true});
addEventListener('pointerdown',e=>{if(!e.target.closest('a,button,input,select,textarea,label,form')&&e.pointerType==='mouse')drag=e.clientX});addEventListener('pointerup',()=>drag=null);addEventListener('pointercancel',()=>drag=null);
$('#pause').onclick=e=>{still=!still;e.target.textContent=still?'Play Motion':'Pause Motion'};if(calm)$('#pause').hidden=true;
$('#form').onsubmit=e=>{e.preventDefault();$('#sent').textContent='This is a preview, so nothing was sent.'};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();scrollTo({top:t.getBoundingClientRect().top+scrollY,behavior:calm?'instant':'smooth'});$('#nav').classList.remove('open')});
$('#menu').onclick=()=>$('#nav').classList.toggle('open');
const see=new IntersectionObserver(l=>l.forEach(x=>x.isIntersecting&&x.target.classList.add('in')),{threshold:.18});$$('.rise').forEach(e=>see.observe(e));
const bands=[['.cream','cream'],['.lime-bg','on-lime'],['.ink','on-dark']],under=()=>bands.forEach(([q,c])=>document.body.classList.toggle(c,$$(q).some(e=>{const r=e.getBoundingClientRect();return e!==document.body&&r.top<36&&r.bottom>36})));addEventListener('scroll',under,{passive:true});addEventListener('resize',under);under();
total();
(async()=>{if(!gl){document.body.classList.add('nogl');return}try{build()}catch(e){console.error(e);document.body.classList.add('nogl');return}size();
 await Promise.race([Promise.all([document.fonts.load('800 60px Syne'),image('ball-reef.webp'),crowd()]),new Promise(r=>setTimeout(r,4000))]);await paint(false,false);ready=true;document.body.dataset.ready=1;requestAnimationFrame(frame);ART.forEach(a=>image(`ball-${a[1]}.webp`))})();
addEventListener('resize',size);new ResizeObserver(size).observe($('main'));
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false});cv.addEventListener('webglcontextrestored',async()=>{build();size();await crowd();await paint(false,inBuild);ready=true});
