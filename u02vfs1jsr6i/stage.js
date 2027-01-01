/* microdot. v5: the soul version. The whole page is one swarm of dots, as in v4.
   Every section has a SCENE (a picture with depth, or a sphere). Scrolling breaks one scene into dots and the same dots become the next.
   ROOTS plays four original rhythms, and the picture, the dots and the words move to the beat.
   To change a picture, a motion, a rhythm or an order: edit SCENES, FLOW, LISTS and RHYTHM. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const q=new URLSearchParams(location.search),calm=matchMedia('(prefers-reduced-motion:reduce)').matches||q.has('calm');
const phone=()=>innerWidth<=820&&innerHeight>innerWidth;

/* ---------- content ---------- */
// fx = which motion lives in the picture; at = [part of the picture, where it sits on screen] left to right; pz = picture height on a phone
const SCENES={
 hero:{ball:'tree',tint:[1,.66,.26]},
 griot:{pic:'griot',fx:12,tint:[1,.72,.3],pz:.66,at:[.48,.68]},funk:{pic:'funk',fx:11,tint:[.9,.4,1],pz:.66,at:[.56,.68]},horn:{pic:'horn',fx:10,tint:[1,.7,.3],pz:.66,at:[.67,.70]},singer:{pic:'singer',fx:13,tint:[1,.5,.25],pz:.66,at:[.53,.68]},
 dome:{pic:'dome',fx:1,tint:[.7,.4,1],pz:.74},
 circle:{pic:'elder',fx:9,tint:[1,.6,.3],pz:.74},
 word:{pic:'word',fx:3,tint:[.45,.8,.85],pz:.76},
 ship:{pic:'ship',fx:4,tint:[.5,.6,1],pz:.7},
 block:{pic:'block',fx:14,tint:[1,.7,.3],pz:.6},
 fire:{pic:'fire',fx:5,tint:[1,.4,.2],pz:.6},museum:{pic:'museum',fx:8,tint:[.6,.6,1],pz:.6},drum:{pic:'drum',fx:2,tint:[1,.55,.2],pz:.6},
 studio:{pic:'studio',video:'studio.mp4',fx:0,tint:[.8,.6,1],pz:.66},
 mine:{ball:'tree',tint:[1,.66,.26]},dot:{red:1,tint:[.88,.03,0]}};
// one row per section: scene, and how the dots travel INTO it (0 burst, 1 vortex, 2 wave, 3 fall, 4 collapse)
const FLOW=[['hero',0],['roots',0],['dome',0],['circle',1],['word',2],['ship',3],['who',1],['studio',2],['mine',4]];
// a list section: picture, name, words. ROOTS also has a rhythm.
const LISTS={roots:{box:'#rootList',out:'#rootText',i:0,from:0,m:1,items:[
 ['griot','The Afrodiaspora','Drum, bell and kora. Music that carried memory across an ocean and kept it alive.','afro'],
 ['funk','P-Funk','Cosmic, outrageous and free. The mothership lands on the one.','funk'],
 ['horn','Jazz-fusion','Every night played once. The visuals improvise with the band.','fusion'],
 ['singer','Neo-soul','Warm, slow and close. Light that breathes with a voice.','soul']]},
 who:{box:'#list',out:'#whoText',i:0,from:0,m:1,items:[
 ['block','Neighborhoods','A wall on the block becomes the reason to come outside after dark, with the people who live there in the picture.'],
 ['fire','Festivals','Stage visuals, dome experiences, Frequenseers preview environments, and spatial audio stages that become the most talked-about moment of your event.'],
 ['word','Churches','The Word touring experience brings biblical cinema and immersive live worship to your existing stage, audience, and production infrastructure.'],
 ['museum','Museums & cultural institutions','Immersive cinema, educational dome programming, heritage projection mapping, and public art installations. Grants and commissions.'],
 ['drum','Private ceremonies','Sacred Drum Circle retreats, private immersive ceremonies, destination event design, and bespoke worlds built around your vision.']]}};
const listAt=k=>LISTS[FLOW[k]?.[0]],DRUM=3;

/* ---------- drawing ---------- */
const NOISE=`float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
// what moves inside each picture, shared by the picture and by the dots
const FX=`uniform float time,beat;uniform vec4 hits;
float ring(float r,float h){return h<0.?0.:exp(-pow((r-h*.8)/.05,2.))*exp(-h*1.7);}
float still(float k,vec2 u){vec4 s=k==10.?vec4(.70,.55,.20,.62):k==11.?vec4(.58,.70,.17,.42):k==12.?vec4(.47,.86,.18,.34):k==13.?vec4(.54,.60,.17,.60):vec4(.5,.95,.9,.50);return smoothstep(.75,1.25,length((u-s.xy)/s.zw));}
vec2 fxuv(float k,vec2 u,float p){
 if(k>=10.){float w=still(k,u),n=vn(u*3.+time*.15);u=.5+(u-.5)*(1.-.016*beat*w);u+=w*(.006+.010*beat)*vec2(sin(u.y*13.+time*1.2+n*6.),cos(u.x*11.-time*1.+n*5.));return u;}
 if(k==1.){vec2 c=(u-vec2(.5,.27))*vec2(1.78,1.);float r=length(c),b=smoothstep(.12,.16,r)*(1.-smoothstep(.23,.28,r)),a=b*.22*sin(time*.35);c=mat2(cos(a),-sin(a),sin(a),cos(a))*c;
   u=c/vec2(1.78,1.)+vec2(.5,.27);float w=smoothstep(.62,.5,u.y);u+=w*(1.-b)*.0055*vec2(sin(u.y*24.+time*1.1),cos(u.x*21.-time*.9));}
 else if(k==2.){float r=length((u-vec2(.5,.72))*vec2(1.,2.5)),t=smoothstep(.54,.6,u.y);u.y-=t*.022*(ring(r,hits.x)+ring(r,hits.y)+ring(r,hits.z));
   float s=smoothstep(.16,.26,abs(u.x-.5))*(1.-t);u+=s*.011*vec2(sin(u.y*11.+time*.7),cos(u.x*9.+time*.5));}
 else if(k==3.){float h=abs(u.x-.5),o=smoothstep(0.,.75,p);h+=(1.-o)*.2*smoothstep(0.,.07,h)*(1.-h*2.);u.x=.5+sign(u.x-.5)*h;
   float w=smoothstep(.1,.22,h)*smoothstep(.12,.3,u.y);u+=w*.0075*vec2(sin(u.y*17.+time*1.3+h*20.),cos(h*30.-time*1.5));u.y+=.006*(1.-w)*sin(time*.2);}
 else if(k==4.){vec2 c=(u-vec2(.5,.42))/vec2(.33,.24);float m=1.-smoothstep(.45,1.15,length(c));u.y+=m*(.085*(1.-smoothstep(0.,.8,p))*1.7+.013*sin(time*.9));u.x+=m*.009*sin(time*.6);}
 else if(k==9.){float r=length((u-vec2(.5,1.06))*vec2(1.5,1.)),w=(ring(r,hits.x)+ring(r,hits.y)+ring(r,hits.z))*hits.w;u+=w*.014*normalize(u-vec2(.5,1.06));float e=smoothstep(.16,.34,abs(u.x-.48));u+=e*.004*vec2(sin(u.y*15.+time*.9),cos(u.x*13.-time*.7));}
 else if(k==5.){float w=smoothstep(.75,.55,u.y);u+=w*.006*vec2(sin(u.y*22.+time*2.2),cos(u.x*18.-time*1.7));}
 return u;}
vec3 fxcol(float k,vec2 u,vec3 c,vec3 tint){
 float l=max(c.r,max(c.g,c.b)),o=clamp((c.r-c.b)*1.7,0.,1.)*l;
 if(k>=10.){float w=still(k,u),n=vn(u*4.+time*.2);if(k==12.){float tw=.5+.5*sin(time*2.2+h1(floor(u*vec2(150.,84.)))*40.);c*=1.+w*(l*1.5*tw+1.2*beat*o*pow(.5+.5*sin(length(u-vec2(.47,.95))*26.-time*3.),2.));}
  else c*=1.+w*(1.5*l*pow(.5+.5*sin((u.x+u.y*.4)*17.-time*2.3+n*7.),4.)+.9*beat*l);c+=w*beat*.05*tint;c*=1.+.10*beat;}
 else if(k==1.){float r=length((u-vec2(.5,.27))*vec2(1.78,1.));c*=1.+1.5*pow(.5+.5*sin(r*21.-time*2.3),7.)*l*smoothstep(.75,.6,u.y);}
 else if(k==2.){float r=length((u-vec2(.5,.72))*vec2(1.,2.5)),t=smoothstep(.5,.58,u.y),w=(ring(r,hits.x)+ring(r,hits.y)+ring(r,hits.z))*hits.w;c+=t*o*vec3(1.,.55,.18)*(.35+.35*sin(time*1.5)+w*5.)+t*w*vec3(.32,.13,.03);}
 else if(k==3.){float f=step(.93,h1(vec2(floor(time*7.),3.)))*step(.7,h1(vec2(floor(time*.45),9.)));c*=1.3+1.3*f*smoothstep(.45,.0,u.y);c+=.10*l*l*vec3(.6,1.,1.)*(.5+.5*sin(time*1.4+u.x*14.));}
 else if(k==4.){float a=atan(u.x-.5,u.y+.25);c*=1.+(pow(.5+.5*sin(a*19.+time*1.5),3.)-.3)*1.2*smoothstep(.42,.12,u.y);c*=1.+.45*l*(.5+.5*sin(time*2.6))*smoothstep(.55,.7,u.y);}
 else if(k==5.){c*=.95+.55*l*vn(u*vec2(9.,7.)+vec2(0.,time*1.5));}
 else if(k==6.){float f=smoothstep(.66,.74,u.y)*smoothstep(.25,.12,abs(u.x-.507));c=mix(c,l*tint*1.25,f);}
 else if(k==7.){c*=.82+.5*vn(u*3.+vec2(time*.25,time*.12));}
 else if(k==8.){c*=1.+.35*l*sin(time*1.3+u.x*6.);}
 else if(k==9.){float r=length((u-vec2(.5,1.06))*vec2(1.5,1.)),w=(ring(r,hits.x)+ring(r,hits.y)+ring(r,hits.z))*hits.w,e=max(0.,max(exp(-max(hits.x,0.)*2.6),0.))*step(0.,hits.x)*hits.w;c*=.9+.55*w+.18*e;c+=o*vec3(1.,.5,.12)*(w*2.2+e*.55)+w*vec3(.22,.10,.03);}
 return c;}`;
const SHAPE=`uniform float asp,C,over;uniform vec3 cam;uniform vec4 ptr,shock;
vec3 pic(vec2 a,vec4 r,vec4 v,sampler2D dep,out vec2 u){u=mix(v.xy,v.zw,a);vec3 b=vec3(mix(r.xy,r.zw,a),0.);
  float s=mix(.62,1.75,texture2D(dep,u).r);vec3 e=vec3(0.,0.,C);return e+(b-e)*s;}
vec3 orb(vec2 a,vec4 o,vec2 q,out vec3 n,out vec3 w){float y=1.-2.*a.y,l=a.x*6.28318,k=sqrt(max(0.,1.-y*y));n=vec3(k*sin(l),y,k*cos(l));
  w=vec3(n.x*cos(q.x)+n.z*sin(q.x),n.y,n.z*cos(q.x)-n.x*sin(q.x));w=vec3(w.x,w.y*cos(q.y)-w.z*sin(q.y),w.y*sin(q.y)+w.z*cos(q.y));return o.xyz+o.w*w;}
vec2 orbuv(vec3 n){float a=acos(clamp(abs(n.z),0.,1.))/1.5708;vec2 v=length(n.xy)>1e-4?normalize(n.xy):vec2(0.);return vec2(v.x*sign(n.z+1e-5),-v.y)*a*.485+.5;}
vec4 clip(vec3 p){p-=cam;float w=-p.z;return vec4(p.x*C/asp,p.y*C,w*(w-10.)/10.,w);}
float delay(vec2 a,float st){float r=length(a-.5)*1.35,n=vn(a*7.)*.65+vn(a*31.)*.35;float d=st==0.?r:st==1.?abs(a.y-.5)*1.7:st==2.?a.x:st==3.?1.-a.y:1.-r;return clamp(mix(d,n,.42),0.,1.);}
float prog(float m,float d){return clamp((m-d*.42)/.58,0.,1.);}
float melt(vec2 s,vec2 a){float n=vn(a*26.)*.09;float m=ptr.w*(1.-smoothstep(.0,ptr.z,length(s-ptr.xy)+n));
  float k=shock.z;if(k>=0.&&k<2.){float b=exp(-pow((length(s-shock.xy)-k*1.7)/.13,2.))*exp(-k*1.5)*shock.w;m=max(m,b);}return clamp(m,0.,1.);}`;
const MV=`precision highp float;attribute vec2 a;uniform vec4 r,v,o;uniform vec2 rot;uniform float part;uniform sampler2D dep;varying vec2 A,U;varying vec3 N;varying vec2 S;varying float F;
${NOISE}${SHAPE}
void main(){A=a;N=vec3(0.);U=vec2(0.);F=1.;vec3 p;if(part<.5)p=pic(a,r,v,dep,U);else{vec3 w;p=orb(a,o,rot,N,w);F=dot(w,normalize(cam-p));}
 gl_Position=clip(p);S=gl_Position.xy/gl_Position.w*vec2(asp,1.);}`;
const MF=`precision highp float;varying vec2 A,U;varying vec3 N;varying vec2 S;varying float F;uniform sampler2D tex;uniform float part,kind,pr,m,dir,st,fade,dpr,calm,dim;uniform vec3 tint;uniform vec4 slot;uniform vec2 res;
${NOISE}${SHAPE}${FX}
void main(){
 if(slot.z>0.){vec2 d=abs(vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)-slot.xy)-vec2(0.,slot.w-slot.z);d.y=max(d.y,0.);if(length(d)<slot.z)discard;}
 float al=1.;if(calm>.5)al=dir>0.?m:1.;else if(m>0.&&dir!=0.){float t=prog(m,delay(A,st));al=dir>0.?smoothstep(.86,1.,t):1.-smoothstep(0.,.07,t);}
 vec3 c;
 if(part<.5){vec2 u=fxuv(kind,U,pr);c=fxcol(kind,u,texture2D(tex,u).rgb,tint);if(fade>0.)c*=1.-smoothstep(1.-fade,1.,U.y);if(kind==6.)c*=smoothstep(0.,.1,U.x)*smoothstep(1.,.9,U.x);}
 else{if(F<0.)discard;vec2 u=orbuv(normalize(N));u+=.006*vec2(sin(u.y*17.+time*.9),cos(u.x*15.-time*.8));c=texture2D(tex,u).rgb;
  vec2 g=fract(gl_FragCoord.xy/dpr/2.8);c*=(.8+.2*step(.3,g.x)*step(.3,g.y))*1.15;float rim=pow(1.-F,2.6);c=c*(1.-.35*rim)+tint*rim*.95;}
 float me=melt(S,A);al*=1.-.8*smoothstep(.06,.5,me);
 al*=1.;c*=dim;gl_FragColor=vec4(c*al,al);}`;
const PV=`precision highp float;attribute vec4 a,b;varying vec4 K;
uniform sampler2D tA,dA,bA,tB,dB,bB;uniform vec4 rA,vA,oA,rB,vB,oB,iA,iB;uniform vec2 qA,qB;uniform vec3 nA,nB;uniform float m,st,sz,H,only,dim;uniform vec2 fadeAB;
${NOISE}${SHAPE}${FX}
// i = kind, share of dots on the sphere, progress, flags (1 red dot, 2 empty sky around the sphere)
vec3 put(vec4 i,vec4 r,vec4 v,vec4 o,vec2 q,vec3 n,sampler2D t,sampler2D d,sampler2D bt,float fade,out vec3 c,out float vis){
 vis=1.;if(b.x<i.y){vec3 N,w;vec3 p=orb(a.xy,o,q,N,w);vis=smoothstep(-.1,.25,dot(w,normalize(cam-p)));c=i.w==1.?vec3(1.,.05,.02):texture2D(bt,orbuv(N)).rgb*1.1;return p;}
 vec2 u;vec3 p=pic(a.xy,r,v,d,u);vec2 w=fxuv(i.x,u,i.z);c=fxcol(i.x,w,texture2D(t,w).rgb,n);if(fade>0.)c*=1.-smoothstep(1.-fade,1.,u.y);return p;}
void main(){
 vec3 ca,cb;float va,vb;vec3 p0=put(iA,rA,vA,oA,qA,nA,tA,dA,bA,fadeAB.x,ca,va),p1=p0;cb=ca;vb=va;
 float t=0.;if(m>0.){p1=put(iB,rB,vB,oB,qB,nB,tB,dB,bB,fadeAB.y,cb,vb);t=prog(m,delay(a.xy,st));}
 float e=t*t*(3.-2.*t),f=sin(3.14159*t);vec3 p=mix(p0,p1,e),c=mix(ca,cb,smoothstep(.25,.8,t));
 vec3 mid=mix(oA.w>0.&&iA.y>.99?oA.xyz:vec3(0.),oB.w>0.&&iB.y>.99?oB.xyz:vec3(0.),e);
 if(f>0.){
  vec3 fl=vec3(vn(a.xy*3.2+time*.07),vn(a.xy*3.2+7.3),vn(a.xy*2.6+13.1-time*.05)),rn=b.yzw-.5;float strand=vn(vec2(a.x*2.,a.y*34.));
  if(st==0.)p+=(normalize(vec3((p.xy-mid.xy)*1.1+(fl.xy-.5)*2.4,.35+fl.z))*(.25+1.05*fl.z)+rn*.16)*f;
  else if(st==1.){float g=f*(1.3+2.4*fl.z+.25*b.y);p.xy=mat2(cos(g),sin(g),-sin(g),cos(g))*p.xy*(1.+f*(strand-.62)*.9);p.z+=f*((fl.y-.45)*1.9+rn.x*.18);}
  else if(st==2.){p.y+=f*(sin(a.x*7.+fl.x*4.+time*.6)*.42+(fl.y-.5)*.5+rn.x*.1);p.z+=f*(fl.z*1.5-.15+rn.y*.16);p.x+=f*(strand-.5)*.5;}
  else if(st==3.){float cl=vn(vec2(a.x*42.,a.y*1.5));p.y+=f*(-.15+1.25*cl+rn.x*.12);p.z+=f*((fl.z-.35)*1.3+rn.y*.12);p.x+=f*(fl.x-.5)*.4;}
  else{float g=pow(f,.6);vec3 s=mid+normalize(b.yzw-.5)*(.05+.22*b.y);float h=f*3.*(1.+b.z);vec3 k=mix(p,s,g*.96)-mid;k.xz=mat2(cos(h),sin(h),-sin(h),cos(h))*k.xz;p=mid+k;}
  p+=f*.07*vec3(sin(p.y*4.+time*1.2+b.y*6.),cos(p.x*4.-time+b.z*6.),sin(p.x*3.+time*.8+b.w*6.));}
 if(iA.x>=10.)p.z+=beat*.05*(b.y-.3);
 float al=smoothstep(0.,.05,t)*(1.-smoothstep(.95,1.,t))*mix(va,vb,e),size=mix(1.,1.02,f);
 if(only>.5&&b.x>=iA.y)al=0.;
 vec4 s=clip(p);
 if(b.w>.978){ // loose dots: always in the air
  float k=fract(b.y+time*(.02+.03*b.z)),n=1.-abs(2.*k-1.);vec4 i=t<.5?iA:iB;
  if(i.w>0.){p=vec3((b.y-.5)*asp*4.2+.1*sin(time*.2+b.z*9.),(b.z-.5)*4.+.1*cos(time*.17+b.y*9.),-1.6+2.6*a.z);c=mix(vec3(.75,.85,.9),t<.5?nA:nB,.4)*.8;n=.55+.45*sin(time*1.2+b.y*40.);}
  else{p+=vec3(.12*sin(time*.6+b.z*20.),.1*sin(time*.5+b.y*30.)+k*.22,k*.95);c*=1.25;n*=.75;}
  al=max(al,n*.75);s=clip(p);size*=1.25;}
 else{float me=melt(s.xy/max(s.w,.01)*vec2(asp,1.),a.xy);if(me>.03){float z=me*(1.-f);p.z+=z*(.04+b.z*.5);p.xy+=z*.05*(b.yw-.5);s=clip(p);al=max(al,smoothstep(.03,.2,me)*mix(va,vb,step(.5,t)));float hi=max(c.r,max(c.g,c.b)),gy=1.-clamp((hi-min(c.r,min(c.g,c.b)))/max(hi,.02)*2.2,0.,1.);c*=mix(vec3(1.),mix(vec3(.25,.75,1.35),vec3(1.1,.3,.95),b.w),z*gy*.85)*(1.+z*1.1);}}
 if(b.z>.993){size*=1.+5.*f;al*=mix(1.,.22,f);} // a few big soft ones up close
 al*=smoothstep(.12,.5,s.w);if(al<.01){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=0.;return;}
 gl_Position=s;gl_PointSize=clamp(sz*size*C/s.w,1.,90.);c=max(mix(vec3(dot(c,vec3(.3,.5,.2))),c,1.+.45*f),0.);K=vec4(c*(1.+f*.4)*dim,al);}`;
const PF=`precision highp float;varying vec4 K;uniform vec4 slot;uniform vec2 res;
void main(){if(slot.z>0.){vec2 d=abs(vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)-slot.xy)-vec2(0.,slot.w-slot.z);d.y=max(d.y,0.);if(length(d)<slot.z)discard;}
 float r=length(gl_PointCoord-.5)*2.,al=K.a*(1.-smoothstep(.72,1.,r));gl_FragColor=vec4(K.rgb*al,al*.8);}`;
// glow behind a sphere (mode 0), the red o or red dot (mode 1)
const OF=`precision highp float;uniform vec2 res;uniform float mode,amt,time,k;uniform vec4 at,inn;uniform vec3 tint;
float cap(vec2 p,vec2 h){float r=min(h.x,h.y);vec2 d=abs(p)-(h-r);return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
void main(){vec2 f=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),p=f-at.xy;
 if(mode<.5){float r=length(p)/at.z;gl_FragColor=vec4(tint*(exp(-max(r-1.,0.)*5.5)*.8*smoothstep(.9,1.,r)+.05*exp(-r))*amt,0.);return;}
 float u=max(at.z,1.),o=cap(p,at.zw),i=inn.x>0.?cap(p,inn.xy):1e5,d=max(o,-i),w=max((at.z-max(inn.x,0.)),2.);
 float body=1.-smoothstep(-1.,1.,d),e=clamp(-d/(w*.5),0.,1.);
 vec3 c=mix(vec3(.62,.01,0.),vec3(1.,.10,.05),smoothstep(0.,.8,e))+vec3(1.,.55,.4)*pow(e,4.)*.35;
 float big=smoothstep(3.,9.,k);if(big>0.){vec2 g=fract(p/9.)-.5;c*=mix(1.,.35+1.1*(1.-smoothstep(.22,.42,length(g))),big);}
 float gl=exp(-max(d,0.)/(w*1.1))*.55*(1.+.12*sin(time*2.4));
 gl_FragColor=vec4((c*body+vec3(.95,.05,.01)*gl*(1.-body))*amt,body*amt);}`;
const FV='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

const cv=$('#gl'),gl=cv.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'});
let P={},buf={},tex={},NP=0,count=0,W=1,H=1,D=1,A=1;const Ccam=1/Math.tan(Math.PI/180*25),GX=220,GY=124;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);gl.attachShader(p,o)}
 gl.bindAttribLocation(p,0,'a');gl.bindAttribLocation(p,1,'b');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw gl.getProgramInfoLog(p);
 const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const x=gl.getActiveUniform(p,i),l=gl.getUniformLocation(p,x.name),T=x.type;
  u[x.name]=T===gl.FLOAT?v=>gl.uniform1f(l,v):T===gl.FLOAT_VEC2?v=>gl.uniform2fv(l,v):T===gl.FLOAT_VEC3?v=>gl.uniform3fv(l,v):T===gl.FLOAT_VEC4?v=>gl.uniform4fv(l,v):v=>gl.uniform1i(l,v)}
 return{p,set(o){gl.useProgram(p);for(const n in o)u[n]&&u[n](o[n])}}}
function init(){
 P.mesh=prog(MV,MF);P.pts=prog(PV,PF);P.over=prog(FV,OF);
 const mk=(t,d)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};
 const g=new Float32Array((GX+1)*(GY+1)*2),ix=new Uint16Array(GX*GY*6);let n=0;for(let y=0;y<=GY;y++)for(let x=0;x<=GX;x++){g[n++]=x/GX;g[n++]=y/GY}
 n=0;for(let y=0;y<GY;y++)for(let x=0;x<GX;x++){const i=y*(GX+1)+x,j=i+GX+1;ix[n++]=i;ix[n++]=j;ix[n++]=i+1;ix[n++]=i+1;ix[n++]=j;ix[n++]=j+1}
 buf.grid=mk(gl.ARRAY_BUFFER,g);buf.ix=mk(gl.ELEMENT_ARRAY_BUFFER,ix);buf.tri=mk(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]));
 // the swarm, shuffled so that any first part of it still covers the whole picture
 const small=Math.min(innerWidth,innerHeight)<600,cols=small?360:512,rows=small?250:300;NP=cols*rows;if(!count)count=NP;let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const id=new Uint32Array(NP).map((_,i)=>i);for(let i=NP-1;i>0;i--){const j=Math.floor(R()*(i+1)),t=id[i];id[i]=id[j];id[j]=t}
 const d=new Float32Array(NP*8);for(let i=0;i<NP;i++){const x=id[i]%cols,y=(id[i]/cols)|0;d.set([(x+.5+(R()-.5)*.5)/cols,(y+.5+(R()-.5)*.5)/rows,R(),0,R(),R(),R(),R()],i*8)}
 buf.pts=mk(gl.ARRAY_BUFFER,d);gl.enableVertexAttribArray(0);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);
}
function texture(src,im,old){const t=old||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
 for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);if(src)tex[src]=t;return t}
const imgs={},wait={};
const image=src=>wait[src]||(wait[src]=new Promise(ok=>{const im=new Image;im.onload=()=>{imgs[src]=im;ok(im)};im.onerror=()=>{delete wait[src];ok(null)};im.src='assets/'+src}));
async function need(k){const s=SCENES[k],l=[];if(!s||!gl)return;if(s.pic)l.push(s.pic+'.webp',s.pic+'-depth.png');if(s.ball)l.push(`ball-${s.ball}.webp`);
 await Promise.all(l.map(async f=>{const im=await image(f);if(im&&!tex[f])texture(f,im)}))}
const has=k=>{const s=SCENES[k];return(!s.pic||(tex[s.pic+'.webp']&&tex[s.pic+'-depth.png']))&&(!s.ball||tex[`ball-${s.ball}.webp`])};

let pulse=0,yaw=0,vyaw=0,ptr={x:0,y:0,tx:0,ty:0,on:0,to:0,t:-9},shock={x:0,y:0,t:-9,w:0},hits=[-9,-9,-9],hitW=1,cam=[0,0],clock=0;
// turn a scene and a camera into numbers for the shaders
function setup(k,o){const s=SCENES[k],ph=phone(),OV=1.1;let r=[0,0,0,0],v=[0,0,1,1],ball=[0,0,0,0],split=0,face=0;
 if(s.pic){const h=ph?2*(o.pz||s.pz||.7)*1.06:2*OV*Math.max(1,A*9/16)*(o.zoom||1),w=h*16/9,[fx,px]=o.at||[.5,.5];
  let cx=(px*2-1)*A-(fx-.5)*w;const lim=Math.max(0,w/2-A*OV);if(!o.free)cx=clamp(cx,-lim,lim);const cy=ph?1.06-h/2:0;
  const x0=Math.max(cx-w/2,-A*OV),x1=Math.min(cx+w/2,A*OV),y1=Math.min(cy+h/2,OV),y0=Math.max(cy-h/2,-OV);
  r=[x0,y1,x1,y0];v=[(x0-cx)/w+.5,.5-(y1-cy)/h,(x1-cx)/w+.5,.5-(y0-cy)/h];
  if(s.ball){const[bx,by,br]=s.in,R=br*h;ball=[cx+(bx-.5)*w,cy+(.5-by)*h,0,R/Math.sqrt(1+(R/Ccam)**2)];split=.5;face=-Math.atan2(ball[0]-cam[0],Ccam)}}
 else if(o.pos){ball=o.pos;split=1;face=-Math.atan2(ball[0]-cam[0],Ccam)}
 else if(s.ball){ball=[0,o.by||0,0,(ph?A*1.02:Math.min(.86,A*.8))*(o.scale||1)];split=1}
 else{ball=[...(o.dot||[0,0]),0,.02];split=1}
 const bt=s.red?null:s.ball&&tex[`ball-${s.ball}.webp`];
 return{s,r,v,o:ball,i:[s.fx||0,split,o.p||0,s.red?1:s.pic?0:2],q:[yaw+(calm?0:(s.pic?.12:.32)*Math.sin(clock*.25))+(o.yaw||0)+face,o.pitch||.08],n:o.tint||s.tint,t:s.pic&&tex[s.pic+'.webp'],d:s.pic&&tex[s.pic+'-depth.png'],b:bt,fade:s.pic&&ph?.2:0}}
let blank;const bind=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t||blank)};
const base=()=>({asp:A,C:Ccam,time:clock,beat:calm?0:pulse,hits:[...hits.map(h=>clock-h).map(h=>h>3?-1:h),hitW],ptr:[ptr.x,ptr.y,phone()?.34:.42,ptr.on],shock:[shock.x,shock.y,clock-shock.t,shock.w],dpr:D,res:[cv.width,cv.height],calm:calm?1:0});
function mesh(S,part,m,dir,st,c,slot,dim){if(part?!S.b:!S.t)return;gl.disableVertexAttribArray(1);gl.bindBuffer(gl.ARRAY_BUFFER,buf.grid);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf.ix);
 bind(0,part?S.b:S.t);bind(1,S.d);P.mesh.set({...base(),cam:c,r:S.r,v:S.v,o:S.o,rot:S.q,part,kind:S.i[0],pr:S.i[2],m,dir,st,fade:S.fade,tint:S.n,tex:0,dep:1,slot,dim});
 gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,GX*GY*6,gl.UNSIGNED_SHORT,0);gl.disable(gl.DEPTH_TEST)}
function points(S,T,m,st,c,slot,only,dim){gl.bindBuffer(gl.ARRAY_BUFFER,buf.pts);gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);
 [S.t,S.d,S.b,T.t,T.d,T.b].forEach((t,i)=>bind(i,t));const area=4*A*1.2*(phone()?.7:1);
 P.pts.set({...base(),cam:c,tA:0,dA:1,bA:2,tB:3,dB:4,bB:5,rA:S.r,vA:S.v,oA:S.o,iA:S.i,qA:S.q,nA:S.n,rB:T.r,vB:T.v,oB:T.o,iB:T.i,qB:T.q,nB:T.n,m,st,sz:Math.sqrt(area/count)*(phone()?1.5:1.3)*H/2*D,H,only,slot,fadeAB:[S.fade,T.fade],dim});
 gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.POINTS,0,count)}
function over(o,add){gl.disableVertexAttribArray(1);gl.bindBuffer(gl.ARRAY_BUFFER,buf.tri);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);P.over.set({res:[cv.width,cv.height],time:clock,k:1,inn:[0,0,0,0],...o});gl.blendFunc(gl.ONE,add?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,0,3)}
const px=(x,y)=>[(x/A*.5+.5)*cv.width,(.5-y*.5)*cv.height];
function glow(S,amt,c){if(!S.b||S.o[3]<.05)return;const d=c[2],r=S.o[3],q=d*d-r*r,[x,y]=px((S.o[0]-c[0])*Ccam*d/q,(S.o[1]-c[1])*Ccam*d/q);over({mode:0,at:[x,y,r*Ccam/Math.sqrt(q)*cv.height/2,0],tint:S.n,amt},1)}
/* one picture: scene a turning into scene b by m (0 to 1) */
function render(a,b,m,st,c,opt={}){const slot=opt.slot||[0,0,0,0],dim=opt.dim??1,S=setup(a[0],a[1]),T=m>0?setup(b[0],b[1]):S;
 if(opt.only){mesh(T,0,0,0,st,c,slot,dim);glow(T,.3,c);mesh(S,1,m,-1,st,c,slot,dim);mesh(T,1,m,1,st,c,slot,dim)}
 else{glow(S,(S.t?.3:.9)*(1-ss(0,.5,m)),c);mesh(S,0,m,-1,st,c,slot,dim);mesh(S,1,m,-1,st,c,slot,dim);if(m>0){glow(T,(T.t?.3:.9)*ss(.6,1,m),c);mesh(T,0,m,1,st,c,slot,dim);mesh(T,1,m,1,st,c,slot,dim)}}
 if(!calm)points(S,T,m,st,c,slot,opt.only?1:0,dim)}

/* ---------- where the visitor is ---------- */
const secs=$$('main>section'),word=$('#word'),oEl=$('.o',word);let tops=[],sy=scrollY,cur=-1,jump=null,intro=calm||q.has('s')||scrollY>40?1:0;
const TT=secs.length;
function size(){W=innerWidth;H=cv.clientHeight||innerHeight;D=Math.min(devicePixelRatio||1,W<820?2:1.5)*quality;cv.width=Math.round(W*D);cv.height=Math.round(H*D);A=W/H;tops=secs.map(s=>[s.offsetTop,s.offsetHeight]);glyph()}
let quality=1,O={w:.2,h:.4,iw:.06,ih:.26};
function glyph(){ // measure the real letter o, so that the drawn ring sits exactly on it
 const c=document.createElement('canvas');c.width=c.height=400;const x=c.getContext('2d',{willReadFrequently:true});x.font='400 300px Anton,Impact,sans-serif';x.fillText('o',60,330);const d=x.getImageData(0,0,400,400).data,on=(i,j)=>d[(j*400+i)*4+3]>127;
 let x0=400,x1=0,y0=400,y1=0;for(let j=0;j<400;j++)for(let i=0;i<400;i++)if(on(i,j)){x0=Math.min(x0,i);x1=Math.max(x1,i);y0=Math.min(y0,j);y1=Math.max(y1,j)}if(x1<=x0)return;
 const cx=(x0+x1)>>1,cy=(y0+y1)>>1;let a=cx,b=cx,t=cy,u=cy;while(a>x0&&!on(a,cy))a--;while(b<x1&&!on(b,cy))b++;while(t>y0&&!on(cx,t))t--;while(u<y1&&!on(cx,u))u++;
 O={w:(x1-x0)/600,h:(y1-y0)/600,iw:Math.max((b-a)/600,.02),ih:Math.max((u-t)/600,.05),cx:(cx-60)/300,base:(cy-330)/300}}
function oRect(){ // centre of the o in page pixels, before any zoom
 const r=oEl.getBoundingClientRect();return r}
const where=()=>{let k=0;while(k<TT-1&&sy>=tops[k+1][0])k++;const vh=innerHeight,end=tops[k][0]+tops[k][1]-vh,hold=Math.max(1,end-tops[k][0]);
 return{k,p:clamp((sy-tops[k][0])/hold),m:k<TT-1?clamp((sy-end)/Math.max(1,tops[k+1][0]-end)):0}};
let gone=0;
const sceneOf=(k,p)=>{const n=k<0?'dot':FLOW[k][0];if(LISTS[n]){const L=LISTS[n],c=L.items[L.i][0],at=SCENES[c].at;return[c,{p:1,...(at?phone()?{at:[at[0],.5],free:1}:{at,free:1,zoom:1.05}:{})}]}
 if(n==='mine'){const r=$('#mine').getBoundingClientRect(),d=sceneOf(-1)[1],R=r.width/H*.9,q=R/Math.sqrt(1+(R/Ccam)**2),f=1-(q/Ccam)**2;return['mine',{...d,pos:[((r.left+r.width/2)-W/2)/(H/2)*f,(H/2-(r.top+r.height/2))/(H/2)*f,0,q],pitch:.05}]}
 if(n==='dot'){const d=$('#last .dot'),r=d.getBoundingClientRect(),f=parseFloat(getComputedStyle(d).fontSize);return['dot',{dot:[((r.left+r.width/2)-W/2)/(H/2),(H/2-(d.firstElementChild.getBoundingClientRect().bottom-f*.085))/(H/2)],r:f*.085}]}
 if(n==='hero')return['hero',{pitch:.32,by:phone()?.02:0}];
 return[n,{p}]};
const chars=secs.map(s=>{const h=$('h2',s);if(!h)return[];const out=[],walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w.trim()){f.append(w?' ':'');return}const ws=document.createElement('span');ws.className='w';[...w].forEach(ch=>{const e=document.createElement('span');e.className='c';e.textContent=ch;ws.append(e);out.push(e)});f.append(ws)});c.replaceWith(f)}else if(!c.classList.contains('dot'))walk(c)})};
 h.setAttribute('aria-label',h.textContent);walk(h);return out});
let shownState=[];
function text(k,m){secs.forEach((s,i)=>{if(i===0)return;const on=i===k?(k===TT-1?1:1-ss(.0,.32,m)):i===k+1?ss(.62,1,m):0,v=Math.round(on*200)/200;if(shownState[i]===v)return;shownState[i]=v;
  const box=s.firstElementChild,leave=i===k;box.style.setProperty('--on',v);box.classList.toggle('off',v<.5);
  [...box.children].forEach(e=>{if(e.tagName!=='H2'&&!e.contains(chars[i][0]))e.style.opacity=ss(.35,1,v)});
  if(!calm)chars[i].forEach((c,j)=>{const n=chars[i].length,d=(j*.618%1)*.45,t=ss(d,d+.55,v),z=1-t;c.style.opacity=t;c.style.transform=z<.002?'':leave?`translate3d(${(j/n-.5)*z*160}px,${-z*50}px,${z*420}px) rotateY(${(j/n-.5)*z*90}deg)`:`translate3d(${(j/n-.5)*z*-60}px,${z*70}px,${-z*500}px) rotateX(${-z*95}deg)`;});
  else box.style.opacity=v})}

/* ---------- each frame ---------- */
let last=0,slow=[],still=false,ready=false,heroIn=0,lastHit=0;
function frame(t){requestAnimationFrame(frame);const dt=Math.min((t-last)/1000,.05);last=t;if(document.hidden)return;
 const y=scrollY;sy+=(y-sy)*(1-Math.exp(-dt*(calm?60:7.5)));if(Math.abs(y-sy)<.3)sy=y;if(q.has('s')&&!frame.go){frame.go=1}
 const{k,p,m}=where();if(k!==cur){cur=k;mark(k)}
 text(k,jump?0:m);if(!ready)return;if(!still)clock+=dt;
 // pointer: the picture melts back into dots around it
 ptr.x+=(ptr.tx-ptr.x)*Math.min(1,dt*9);ptr.y+=(ptr.ty-ptr.y)*Math.min(1,dt*9);ptr.to=t/1000-ptr.t<.9?1:0;ptr.on+=(ptr.to-ptr.on)*Math.min(1,dt*(ptr.to?5:1.8));if(ptr.on<.004||calm)ptr.on=0;
 cam[0]+=((calm?0:ptr.tx*.09/Math.max(1,A*.7)+.018*Math.sin(clock*.31))-cam[0])*Math.min(1,dt*2.5);cam[1]+=((calm?0:ptr.ty*.05+.012*Math.sin(clock*.23))-cam[1])*Math.min(1,dt*2.5);
 yaw+=vyaw;vyaw*=.95;yaw-=Math.sin(yaw)*.01;
 if(k===DRUM&&m<.3&&clock-lastHit>2.4&&!still){lastHit=clock;hits=[clock,hits[0],hits[1]];hitW=.55}
 const L=listAt(k);if(L){const i=Math.min(L.items.length-1,Math.floor(p*L.items.length*.9999));if(i!==L.i)setItem(L,i)}
 for(const n in LISTS)LISTS[n].m=Math.min(1,LISTS[n].m+dt/1.25);
 pulseNow(dt,k===1||(k===0&&m>.5),k);
 [k,k+1].forEach(i=>{const s=SCENES[FLOW[i]?.[0]];if(s?.video)video(s,i===k||m>.05)});
 const cz=(pp,mm=0)=>[cam[0],cam[1],Ccam-(calm?0:.05+pp*.3+mm*.25)];
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
 const ok=n=>has(n[0])?n:['dot',{dot:[0,9]}];
 word.style.visibility=k===0?'':'hidden';if(k)word.style.transform='';
 if(intro<1&&k===0&&m===0){intro=Math.min(1,intro+dt/3.1);open(intro,cz)}
 else if(jump){jump.m=Math.min(1,jump.m+dt/1.5);const to=ok(sceneOf(k,p));render(ok(jump.from),to,jump.m,jump.st,cz(p*jump.m));if(k===0)wordAt(0,jump.m);if(k===TT-1)period(sceneOf(k),ss(.5,1,jump.m));if(jump.m===1)jump=null}
 else if(k===0){intro=1;if(calm){render(ok(sceneOf(0,p)),ok(sceneOf(1,0)),m,0,cz(0));wordAt(0,1-ss(0,.3,m))}else dive(clamp((sy-tops[0][0])/(tops[1][0]-tops[0][0])),cz,ok)}
 else if(m>0){const b=sceneOf(k+1,0);render(ok(sceneOf(k,k===4?p*(1-ss(0,.4,m)):p)),ok(b),calm?ss(0,1,m):m,FLOW[k+1][1],cz(mix(p,0,ss(.4,1,m)),Math.sin(Math.PI*m)));if(k+1===TT-1)period(b,ss(.75,1,m))}
 else if(L&&L.m<1&&has(L.items[L.from][0])&&has(L.items[L.i][0])){const now=L.i,b=sceneOf(k);L.i=L.from;const a=sceneOf(k);L.i=now;render(a,b,L.m,calm?0:now%4,cz(.3))}
 else if(k===TT-1&&gone){gone=Math.min(1,gone+dt/1.7);const s=sceneOf(k,p);if(gone<1)render(ok(s),sceneOf(-1),gone,4,cz(0));else render(sceneOf(-1),0,0,0,cz(0));period(s,1)}
 else{render(ok(sceneOf(k,p)),0,0,0,cz(L?.3:p));if(k===TT-1)period(sceneOf(k),1)}
 wind(m>0&&k<TT-1?Math.sin(Math.PI*m):jump?Math.sin(Math.PI*jump.m):0);
 if(document.visibilityState==='visible'&&!q.has('s')){slow.push(dt);if(slow.length>=45){const a=slow.reduce((x,y)=>x+y)/45;slow=[];if(a>.027&&quality>.55){quality*=.85;count=Math.max(20000,Math.round(count*.72));size()}}}
}
let oBase=null;
function wordAt(m,op=1){word.style.transform='';word.style.opacity=op;oBase=oRect();const f=parseFloat(getComputedStyle(word).fontSize),cx=oBase.left+oBase.width/2,cy=baseline()+O.base*f;ring(cx,cy,f,1,op)}
let baseEl;function baseline(){if(!baseEl){baseEl=document.createElement('i');baseEl.style.cssText='display:inline-block;width:0;height:0;vertical-align:baseline';baseEl.setAttribute('aria-hidden','true');word.append(baseEl)}return baseEl.getBoundingClientRect().bottom}
const open2=k=>{const e=ss(1.3,7,k);return[mix(O.iw,O.w*.8,e),mix(O.ih,O.h*.86,e)]};
function ring(cx,cy,s,k,amt){const[a,b]=open2(k);over({mode:1,at:[cx*D,cy*D,O.w*s*D,O.h*s*D],inn:[a*s*D,b*s*D,0,0],amt,k})}
function under(op){const u=$('.under');u.style.opacity=op;u.style.pointerEvents=op<.5?'none':''}
/* arrival: a red dot beats twice, bursts into the sphere, and the name slides out of it */
function open(t,cz){word.style.transform='';word.style.opacity=1;const r=oRect(),f=parseFloat(getComputedStyle(word).fontSize),cx=r.left+r.width/2,cy=baseline()+O.base*f,at=[(cx-W/2)/(H/2),(H/2-cy)/(H/2)];
 const m=ss(.24,.92,t);render(['dot',{dot:at}],sceneOf(0,0),m,0,cz(0));
 const g=ss(.36,.62,t),beat=t<.3?1+.5*Math.exp(-Math.pow((t-.09)*32,2))+.9*Math.exp(-Math.pow((t-.2)*30,2)):1,d=.075*f*beat*ss(0,.05,t);
 over({mode:1,at:[cx*D,cy*D,mix(d,O.w*f,g)*D,mix(d,O.h*f,g)*D],inn:[Math.max(0,O.iw*f*ss(.45,1,g))*D,Math.max(0,O.ih*f*ss(.45,1,g))*D,0,0],amt:1,k:1});
 $$('span',word).forEach((e,i)=>{if(e===oEl)return;const j=Math.abs(i-6),v=ss(.42+j*.035,.68+j*.035,t);e.style.transform=v<1?`translateX(${(6-i)*(1-v)*.36}em) scale(${mix(.2,1,v)})`:'';e.style.opacity=v});under(ss(.86,1,t))}
/* the dive: the o grows until it is the way into the first world */
function dive(t,cz,ok){$$('span',word).forEach(e=>{if(e.style.transform||e.style.opacity){e.style.transform='';e.style.opacity=''}});
 word.style.transform='';const r=oRect(),f=parseFloat(getComputedStyle(word).fontSize),pin=0,cx=r.left+r.width/2,cy=baseline()+O.base*f;
 const e=ss(0,1,clamp(t/.96))*.35+clamp(t/.96)*.65,far=Math.max(W*.56/(O.w*.8*f),H*.75/(O.h*.86*f)),k=Math.exp(Math.pow(e,1.25)*Math.log(far)),c=ss(0,.5,t),nx=mix(cx,W/2,c),fixed=clamp(cy,0,H),ny=mix(cy,H/2,c),B=ok(sceneOf(1,0));
 under(1-ss(.02,.16,t));word.style.opacity=1-ss(1.7,4.2,k);if(k>1.001&&k<18){word.style.transformOrigin=`${cx-word.getBoundingClientRect().left}px ${cy-word.getBoundingClientRect().top}px`;word.style.transform=`translate(${nx-cx}px,${ny-cy}px) scale(${k})`}
 if(t<.985){render(B,0,0,0,cz(0,-.9*(1-ss(.1,1,t))));if(t<.94)hero(k,ok,[nx*D,ny*D,open2(k)[0]*f*k*D,open2(k)[1]*f*k*D],cz);ring(nx,ny,f*k,k,1-ss(.9,.985,t))}else render(B,0,0,0,cz(0))}
function hero(k,ok,slot,cz){const s=sceneOf(0,0);s[1].scale=Math.pow(k,.42);const z=[slot[0],slot[1],slot[2],slot[3]];
 // black out what is outside the o first, then draw the sphere there
 P.black=P.black||prog(FV,`precision highp float;uniform vec4 slot;uniform vec2 res;void main(){vec2 d=abs(vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)-slot.xy)-vec2(0.,slot.w-slot.z);d.y=max(d.y,0.);if(length(d)<slot.z)discard;gl_FragColor=vec4(0.,0.,0.,1.);}`);
 gl.disableVertexAttribArray(1);gl.bindBuffer(gl.ARRAY_BUFFER,buf.tri);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);P.black.set({slot:z,res:[cv.width,cv.height]});gl.blendFunc(gl.ONE,gl.ZERO);gl.drawArrays(gl.TRIANGLES,0,3);
 render(ok(s),0,0,0,cz(0),{slot:z,dim:mix(.86,.5,ss(3,20,k))})}
function period(s,a){if(!s||a<=0)return;const o=s[1],r=o.r*(1+.10*Math.sin(clock*2.4));over({mode:1,at:[(o.dot[0]*H/2+W/2)*D,(H/2-o.dot[1]*H/2)*D,r*D,r*D],amt:a,k:1})}
let vid;function video(s,on){if(!on){vid&&!vid.paused&&vid.pause();return}if(!vid){vid=document.createElement('video');Object.assign(vid,{src:'assets/'+s.video,muted:true,loop:true,playsInline:true,preload:'auto'});vid.setAttribute('playsinline','')}
 if(calm||still)return;if(vid.paused)vid.play().catch(()=>{});if(vid.readyState>=2&&tex[s.pic+'.webp']){texture(0,vid,tex[s.pic+'.webp'])}}

/* ---------- moving around ---------- */
function go(k){const top=listAt(k)?tops[k][0]+4:tops[k][0]+(k?Math.min(60,innerHeight*.06):0),s=where();$('#more').open&&$('#more').close();if(ready&&k!==s.k){const from=sceneOf(s.k,s.p);if(from[0]==='hero')under(0);jump={from,m:0,st:k===TT-1?4:k%4};if(k===0)under(1);intro=1}
 scrollTo({top,behavior:'instant'});sy=top;if(k===TT-1)setTimeout(()=>$('#want').focus({preventScroll:true}),900)}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]'),o=e.target.closest('[data-more]');
 if(g){e.preventDefault();if(g.dataset.want){$('#want').value=g.dataset.want;}gone=0;if(+g.dataset.go===1&&where().k===0&&!calm){scrollTo({top:tops[1][0]+40,behavior:'smooth'});return}go(+g.dataset.go)}
 if(o){$('#moreBody').replaceChildren($('#'+o.dataset.more).content.cloneNode(true));$('#more').showModal();$('#more').scrollTop=0}});
$('#more').addEventListener('click',e=>{if(e.target.id==='more'||e.target.closest('.x'))$('#more').close()});
secs.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.dataset.go=i;b.setAttribute('aria-label',s.dataset.name);b.innerHTML=`<span>${s.dataset.name}</span>`;$('#rail').append(b)});
function mark(k){$$('#rail button').forEach((b,i)=>b.setAttribute('aria-current',i===k));$$('.nav nav a').forEach(a=>{const g=+a.dataset.go;a.setAttribute('aria-current',g===2?k>1&&k<6:g===k)});$('#nav').classList.toggle('first',k===0);document.body.classList.toggle('art',k>0&&k<8);tone(k);
 [k,k+1,k+2,k-1].forEach(i=>{const f=FLOW[i];if(f)LISTS[f[0]]?LISTS[f[0]].items.forEach(w=>need(w[0])):need(f[0])});if(k!==1&&playing)play(0)}
function setItem(L,i,first){L.from=L.i;L.i=i;if(!first)L.m=0;$(L.out).textContent=L.items[i][2];$$('button',$(L.box)).forEach((b,j)=>b.setAttribute('aria-current',i===j));if(L===LISTS.roots&&!first&&playing)start(L.items[i][3])}
Object.entries(LISTS).forEach(([n,L])=>{const k=FLOW.findIndex(f=>f[0]===n);L.items.forEach(([,name],i)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{const[t,h]=tops[k],top=t+(h-innerHeight)*(i+.5)/L.items.length;scrollTo({top,behavior:'instant'});sy=top};$(L.box).append(b)});setItem(L,0,1)});
addEventListener('keydown',e=>{if(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||$('#more').open)return;const k=where().k;if(e.key==='ArrowRight'&&k<TT-1){e.preventDefault();go(k+1)}if(e.key==='ArrowLeft'&&k){e.preventDefault();go(k-1)}});
let rest,dirn=1,ly=scrollY,touching=0;addEventListener('touchstart',()=>touching=1,{passive:true});addEventListener('touchend',()=>{touching=0;settle()},{passive:true});
function settle(){clearTimeout(rest);rest=setTimeout(()=>{if(calm||touching||q.has('s')||jump||$('#more').open)return;const{k,m}=where(),dive0=k===0&&scrollY>12;if(!dive0&&(m<=.01||m>=.99))return;
 const next=tops[k+1][0]+2,back=k?tops[k][0]+tops[k][1]-innerHeight-2:0,f=k?m:clamp(scrollY/tops[1][0]),fwd=dirn>0?f>.12:f>.88;scrollTo({top:fwd?next:back,behavior:'smooth'})},420)}
addEventListener('scroll',()=>{if(scrollY!==ly)dirn=scrollY>ly?1:-1;ly=scrollY;settle()},{passive:true});
// keyboard: moving to a control brings its picture with it
addEventListener('focusin',e=>{const s=e.target.closest('main>section');if(!s||!e.target.matches(':focus-visible')||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const i=secs.indexOf(s),w=where();if(w.k!==i||w.m>.05){const top=tops[i][0]+(i?4:0);scrollTo({top,behavior:'instant'});sy=top}});
const aim=e=>{ptr.tx=(e.clientX-W/2)/(H/2);ptr.ty=(H/2-e.clientY)/(H/2);ptr.t=performance.now()/1000};
let drag=null;addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){aim(e);if(drag!==null){vyaw=(e.clientX-drag)*.004;yaw+=vyaw;drag=e.clientX}}},{passive:true});
addEventListener('pointerdown',e=>{if(e.target.closest('a,button,input,select,textarea,label,dialog,form'))return;if(e.pointerType==='mouse')drag=e.clientX;const k=where().k;if(calm)return;aim(e);if(e.pointerType!=='mouse'){ptr.x=ptr.tx;ptr.y=ptr.ty}shock={x:ptr.tx,y:ptr.ty,t:clock,w:.9};if(k===DRUM)drum()},{passive:true});
addEventListener('pointerup',()=>drag=null);addEventListener('pointercancel',()=>drag=null);

$('#form').onsubmit=e=>{e.preventDefault();$('#sent').textContent='This is a preview, so nothing was sent.';if(!calm&&!gone)gone=.001;shock={x:0,y:0,t:clock,w:.4}};
$('#pause').onclick=e=>{still=!still;if(still&&vid)vid.pause();e.currentTarget.textContent=still?'Play Motion':'Pause Motion'};

/* ---------- sound, only when asked for ---------- */
let ac,pad,pf,windG,osc=[],soundOn=false;const ROOT=[55,55,65.4,49,58.3,51.9,61.7,55,55];
function audio(){if(ac)return ac;const X=window.AudioContext||window.webkitAudioContext;if(!X)return null;ac=new X;return ac}
function bed(){pad=ac.createGain();pad.gain.value=0;pf=ac.createBiquadFilter();pf.type='lowpass';pf.frequency.value=420;pf.Q.value=1;pad.connect(ac.destination);pf.connect(pad);
 osc=[1,1.5,2,3.01].map((r,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=i<2?'sine':'triangle';o.detune.value=(i-1.5)*5;g.gain.value=[.5,.28,.16,.06][i];o.connect(g).connect(pf);o.start();o.r=r;return o});
 const n=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource();s.buffer=n;s.loop=true;const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=600;b.Q.value=.7;windG=ac.createGain();windG.gain.value=0;s.connect(b).connect(windG).connect(ac.destination);s.start();windG.b=b;tone(where().k)}
function tone(k){if(osc.length)osc.forEach(o=>o.frequency.setTargetAtTime(ROOT[k]*2*o.r,ac.currentTime,.7))}
function wind(v){if(windG&&soundOn){windG.gain.setTargetAtTime(v*.09,ac.currentTime,.08);windG.b.frequency.setTargetAtTime(300+v*1300,ac.currentTime,.1)}}
$('#sound').onclick=e=>{if(!audio())return;ac.resume();if(!pad)bed();soundOn=!soundOn;pad.gain.setTargetAtTime(soundOn?.16:0,ac.currentTime,.5);if(!soundOn)windG.gain.setTargetAtTime(0,ac.currentTime,.2);e.currentTarget.textContent=soundOn?'Sound On':'Sound Off';e.currentTarget.setAttribute('aria-pressed',soundOn)};
function drum(){lastHit=clock;hits=[clock,hits[0],hits[1]];hitW=1;const c=audio();if(!c)return;c.resume();const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(46,t+.22);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.8,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+1.1);o.connect(g).connect(c.destination);o.start(t);o.stop(t+1.2);
 const k=c.createOscillator(),h=c.createGain();k.type='triangle';k.frequency.setValueAtTime(320,t);k.frequency.exponentialRampToValueAtTime(110,t+.05);h.gain.setValueAtTime(.3,t);h.gain.exponentialRampToValueAtTime(.0001,t+.07);k.connect(h).connect(c.destination);k.start(t);k.stop(t+.1)}
$('#hit').onclick=()=>{drum();if(!calm)shock={x:0,y:-1,t:clock,w:.5}};

/* ---------- four rhythms, made here note by note ---------- */
// 1 to 9 = how hard. bass, chords and kora are notes in half steps above the root; null is a rest
const RHYTHM={
 afro:{bpm:118,steps:12,per:3,root:55,swing:0,bell:'9.7.79.7.7.7',tone:'..5..7..5.67',slap:'9..6..9..6..',low:'9.....8.....',kora:[24,null,27,null,31,29,null,27,null,24,22,null,24,null,31,null,34,31,null,29,null,27,24,null]},
 funk:{bpm:102,steps:16,per:4,root:41.2,swing:.06,kick:'9.....6...7.....',snare:'....8..2....8..3',hat:'6.5.6.5.6.5.6.57',bass:[0,null,null,12,null,null,0,3,null,null,5,6,null,7,null,10],chord:[null,null,null,null,null,null,1,null,null,null,null,null,null,null,1,null],notes:[22,28,31,36]},
 fusion:{bpm:126,steps:16,per:4,root:46.2,swing:.22,ride:'8...7.6.8...7.6.',foot:'....6.......6...',kick:'5.........4.....',snare:'......2....3....',bass:[0,null,null,null,3,null,null,null,7,null,null,null,10,null,9,null],chord:[null,null,null,1,null,null,null,null,null,null,1,null,null,null,null,null],notes:[22,27,31,34,38]},
 soul:{bpm:78,steps:16,per:4,root:43.65,swing:.16,late:.022,kick:'9......5..8.....',snare:'....7.......7..2',hat:'4.5.4.5.4.5.4.53',bass:[0,null,null,null,null,null,null,0,null,null,5,null,null,7,null,null],chord:[1,null,null,null,null,null,null,null,null,null,1,null,null,null,null,null],notes:[24,27,31,34,38]}};
let playing=null,step=0,nextT=0,clockT,bus,pan,noiseB,beats=[],ghost=0;
function startBus(){bus=ac.createGain();bus.gain.value=.55;const c=ac.createDynamicsCompressor();pan=ac.createPanner();pan.panningModel='HRTF';pan.distanceModel='linear';pan.rolloffFactor=.25;pan.maxDistance=12;bus.connect(pan).connect(c).connect(ac.destination);const n=noiseB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
function osc1(type,f,t,len,v,f2,lp){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+Math.min(.16,len*.6));g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(v,.0002),t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+len);let x=o.connect(g);if(lp){const l=ac.createBiquadFilter();l.type='lowpass';l.Q.value=6;l.frequency.setValueAtTime(lp,t);l.frequency.exponentialRampToValueAtTime(lp*.22,t+len*.8);x=g.connect(l)}x.connect(bus);o.start(t);o.stop(t+len+.05)}
function hiss(t,len,v,type,f,q=.8){const s=ac.createBufferSource(),g=ac.createGain(),b=ac.createBiquadFilter();s.buffer=noiseB;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(bus);s.start(t,Math.random()*.5,len+.05)}
const hz=(r,n)=>r*Math.pow(2,n/12),lv=(s,i)=>s&&s[i]!=='.'?+s[i]/9:0;
function keys(t,R,n,len,v){n.forEach((x,i)=>{osc1('sine',hz(R.root,x),t+i*.006,len,v*.13);osc1('sine',hz(R.root,x)*2,t+i*.006,len*.5,v*.035);osc1('triangle',hz(R.root,x)*7,t,.07,v*.008)})}
function hit1(R,i,t){let v,a=0;const n=i%R.steps;
 if(v=lv(R.kick,n)){osc1('sine',140,t,.32,.8*v,44);a=Math.max(a,v)}if(v=lv(R.low,n)){osc1('sine',110,t,.5,.8*v,58);a=Math.max(a,v)}
 if(v=lv(R.snare,n)){const q=t+(R.late||0);hiss(q,.16,.34*v,'bandpass',1900,.6);osc1('triangle',210,q,.11,.28*v,150);a=Math.max(a,v*.7)}
 if(v=lv(R.hat,n))hiss(t,.045,.13*v,'highpass',7500);if(v=lv(R.foot,n))hiss(t,.06,.12*v,'highpass',6000);if(v=lv(R.ride,n)){hiss(t,.4,.07*v,'bandpass',8200,1.4);osc1('triangle',3120,t,.3,.014*v)}
 if(v=lv(R.bell,n)){osc1('square',1180,t,.14,.035*v);osc1('sine',1775,t,.3,.07*v);a=Math.max(a,v*.35)}if(v=lv(R.tone,n))osc1('sine',250,t,.2,.34*v,182);if(v=lv(R.slap,n)){hiss(t,.07,.28*v,'bandpass',2500,1.2);osc1('sine',340,t,.1,.25*v,260);a=Math.max(a,v*.6)}
 const b=R.bass&&R.bass[n];if(b!=null)osc1('sawtooth',hz(R.root,b),t,R===RHYTHM.fusion?.4:.34,.30,0,R===RHYTHM.soul?420:900);if(R.chord&&R.chord[n])keys(t,R,R.notes,R===RHYTHM.funk?.22:1.7,1);
 if(R.kora){const k=R.kora[i%R.kora.length];if(k!=null){osc1('triangle',hz(R.root,k),t,.75,.15);osc1('sine',hz(R.root,k)*2,t,.3,.05)}}return a}
const span=R=>60/R.bpm/R.per;
function start(id){playing=id;step=0;nextT=ac.currentTime+.08;beats=[];if(!clockT)clockT=setInterval(feed,50)}
function feed(){if(!playing)return;const R=RHYTHM[playing],d=span(R);if(nextT<ac.currentTime-.3)nextT=ac.currentTime+.05;while(nextT<ac.currentTime+.22){const a=hit1(R,step,nextT+(step%2?d*R.swing*2:0));if(a)beats.push([nextT,a]);step++;nextT+=d}
 const w=ptr.on>.05?[ptr.tx/Math.max(A,1)*3.2,ptr.ty*1.6]:[Math.sin(ac.currentTime*.35)*2.2,.3],z=-1.1-.9*Math.cos(w[0]*.6);if(pan.positionX){pan.positionX.setTargetAtTime(w[0],ac.currentTime,.08);pan.positionY.setTargetAtTime(w[1],ac.currentTime,.08);pan.positionZ.setTargetAtTime(z,ac.currentTime,.08)}else pan.setPosition(w[0],w[1],z)}
function play(on){if(on){if(!audio())return;ac.resume();if(!bus)startBus();bus.gain.setTargetAtTime(.55,ac.currentTime,.02);start(LISTS.roots.items[LISTS.roots.i][3])}else if(playing){playing=null;clearInterval(clockT);clockT=0;bus.gain.setTargetAtTime(0,ac.currentTime,.05)}const b=$('#beat');b.textContent=on?'Stop The Rhythm':'Play The Rhythm';b.setAttribute('aria-pressed',!!on)}
$('#beat').onclick=()=>play(!playing);document.addEventListener('visibilitychange',()=>document.hidden&&playing&&play(0));
// the picture moves to the beat: with the sound when it plays, by itself when it does not
function pulseNow(dt,here,k){pulse*=Math.exp(-dt*5.5);if(playing){while(beats.length&&beats[0][0]<=ac.currentTime)pulse=Math.max(pulse,beats.shift()[1])}else if(here&&!still&&!calm){const R=RHYTHM[LISTS.roots.items[LISTS.roots.i][3]],n=Math.floor(clock/span(R));if(n!==ghost){ghost=n;const i=n%R.steps,a=Math.max(lv(R.kick,i),lv(R.low,i),lv(R.snare,i)*.6,lv(R.slap,i)*.5);pulse=Math.max(pulse,a*.8)}}else if(!here)pulse*=.9;
 if(k===1&&!calm){const b=$('#rootList [aria-current=true]');if(b)b.style.setProperty('--b',pulse.toFixed(3))}}

/* ---------- start ---------- */
if(calm)$('#pause').hidden=true;
async function begin(){try{init()}catch(e){console.error(e);document.body.classList.add('nogl');return}
 blank=texture(0,(()=>{const c=document.createElement('canvas');c.width=c.height=2;return c})());size();await Promise.race([document.fonts?document.fonts.load('400 100px Anton').then(()=>document.fonts.ready):0,new Promise(r=>setTimeout(r,2500))]);size();
 const k0=where().k;await need(listAt(k0)?listAt(k0).items[0][0]:FLOW[k0][0]);ready=true;document.body.dataset.ready=1;
 await need('griot');mark(k0);document.body.dataset.ready=2;
 if(innerWidth>820){for(const n of[...LISTS.roots.items.map(w=>w[0]),'dome','circle','word','ship','studio',...LISTS.who.items.map(w=>w[0])])await need(n)}document.body.dataset.ready=3}
if(!gl||!gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)||gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)<6){document.body.classList.add('nogl');tops=secs.map(s=>[s.offsetTop,s.offsetHeight])}else begin();
addEventListener('resize',()=>{size();shownState=[]});new ResizeObserver(()=>{tops=secs.map(s=>[s.offsetTop,s.offsetHeight])}).observe($('main'));
tops=secs.map(s=>[s.offsetTop,s.offsetHeight]);requestAnimationFrame(frame);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false});
cv.addEventListener('webglcontextrestored',async()=>{tex={};P={};init();blank=texture(0,Object.assign(document.createElement('canvas'),{width:2,height:2}));for(const f in imgs)texture(f,imgs[f]);ready=true});

{const n=$('#nav'),b=$('#menu'),set=o=>{n.classList.toggle('open',o);b.setAttribute('aria-expanded',o)};b.onclick=()=>set(!n.classList.contains('open'));n.querySelector('nav').addEventListener('click',()=>set(false));addEventListener('keydown',e=>e.key==='Escape'&&set(false))}
