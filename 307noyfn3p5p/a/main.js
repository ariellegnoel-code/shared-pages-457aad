(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],q=new URLSearchParams(location.search);
const WD=GOSHEN_WORD,svg=`<svg viewBox="44 -726 4162 744" aria-hidden="true">${WD.g.map(([x,p])=>`<path fill-rule="evenodd" transform="translate(${x}) scale(1,-1)" d="${p.join('')}"/>`).join('')}</svg>`;
$('.mark').innerHTML=svg;const cue=$('#cue');
const hd=$('#hd'),nav=$('#nav'),menu=$('#menu'),track=$('#track'),stage=$('#stage'),cv=$('#gl'),pl=$('#plate'),hero=$('#hero'),shade=$('#shade'),endS=$('#endshade'),tags=$$('#pk .tag'),pk=$('#pk');
const END=10.1,panels=$$('.p[data-in]').map(e=>({e,a:+e.dataset.in,b:+e.dataset.out}));
const close=()=>{nav.classList.remove('open');hd.classList.remove('open');menu.textContent='Menu';menu.setAttribute('aria-expanded',false)};
menu.onclick=()=>{if(nav.classList.contains('open'))return close();nav.classList.add('open');hd.classList.add('open');menu.textContent='Close';menu.setAttribute('aria-expanded',true)};
addEventListener('keydown',e=>e.key==='Escape'&&close());
$('form').onsubmit=e=>{e.preventDefault();$('#said').textContent='This is a preview, so nothing was sent.'};
// The logo's dot rings, drawn around GOSHEN: six rings, each holding more dots than the last, sized as in the logo.
const HC=[2125,354],RINGS=[.05,.14,.235,.32,.31,.045];
function rings(a,b,n,step){const out=[],e=2/n,N=1440,sg=v=>Math.sign(v)*Math.pow(Math.abs(v),e),base=[];
 for(let i=0;i<N;i++){const t=i/N*Math.PI*2,c=Math.cos(t),s=Math.sin(t),x=a*sg(c),y=b*sg(s);let nx=Math.sign(x)*Math.pow(Math.abs(x)/a,n-1)/a,ny=Math.sign(y)*Math.pow(Math.abs(y)/b,n-1)/b;const l=Math.hypot(nx,ny)||1;base.push([x,y,nx/l,ny/l])}
 RINGS.forEach((r,k)=>{const q=base.map(p=>[p[0]+p[2]*k*step,p[1]+p[3]*k*step]),L=[0];for(let i=0;i<N;i++){const u=q[i],v=q[(i+1)%N];L.push(L[i]+Math.hypot(v[0]-u[0],v[1]-u[1]))}
  const cnt=Math.round(L[N]/(step*1.25)/4)*4;let j=0;for(let i=0;i<cnt;i++){const d=(i+(k%2)*.5)/cnt*L[N];while(L[j+1]<d)j++;const f=(d-L[j])/(L[j+1]-L[j]),u=q[j%N],v=q[(j+1)%N];out.push([HC[0]+u[0]+(v[0]-u[0])*f,HC[1]+u[1]+(v[1]-u[1])*f,r*step,k])}});return out}
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches||q.has('still');
const still=()=>{const h=rings(2230,500,4,62);$('#hero .w').innerHTML=svg.replace('viewBox="44 -726 4162 744"','viewBox="-450 -1190 5150 1672"').replace('<svg','<svg fill="#5b3a72" style="width:100%"').replace('</svg>',h.map(d=>`<circle cx="${d[0]|0}" cy="${-d[1]|0}" r="${d[2].toFixed(1)}"/>`).join('')+'</svg>');document.documentElement.classList.add('still');hd.classList.add('page','logo');nav.querySelectorAll('[data-b]').forEach(a=>{a.onclick=e=>{e.preventDefault();close();const b=+a.dataset.b,t=b>7&&b<8?pk:panels.find(p=>b<=p.b).e;t.scrollIntoView()}})};
if(calm){nav.addEventListener('click',close);still();return}
const S=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const small=Math.min(innerWidth,innerHeight)<700;
//        beat  camera          look at         fov  light cloud shiftX shiftY phoneY
const keys=[[0,   0,12.6,30,   0,9.5,-40,   44, .03, 4.2,  0,   0,   0],
            [1.4, 0,12.4,22,   0,8.8,-46,   43, .09, 4.6,  0,   0,   .10],
            [2.2,-1,12.6,15,   0,9,-55,     41, .22, 4.9,  .16, 0,   .26],
            [3.1,-1,13.4,12,   0,8.2,-55,   40, .47, 4.4,  .18, 0,   .26],
            [4.0,-2.2,14.4,12,-3.5,10.2,-30, 40, .54, 3.8,  .30, .02, .30],
            [4.95,-.4,15.2,12,  .5,10.4,-30,  40, .59, 3.7,  .28, .02, .30],
            [5.9, 1.6,15.4,11, 4.5,10.4,-30, 40, .64, 3.6,  .30, .02, .30],
            [7.3, 0,17,2,      0,12.5,-57,  39, .76, 5.0,  0,   -.17,-.06],
            [8.5,-9,21,9,      0,11.5,-56,   39, .88, 5.0,  .24, -.02,.30],
            [10.1,0,16,26,    -.5,11.8,-57, 39, 1,   5.2,  0,   -.13,-.16]];
let sc=null,T=0,want=0,W=0,H=0,dpr=1,cap=1.6,mx=0,my=0,smx=0,smy=0,last=0,slow=0,n=0,shown=true;
let halo=[],born=0;
const px=pl.getContext('2d'),paths=WD.g.map(([x,p])=>[x,p.map(d=>new Path2D(d))]);
const O={x:WD.g[1][0]+424.5,y:354};
function size(){const r=stage.getBoundingClientRect();if(Math.abs(r.width-W)<1&&Math.abs(r.height-H)<1)return;W=r.width;H=r.height;fit()}
function fit(){dpr=Math.min(devicePixelRatio||1,cap);cv.width=W*dpr;cv.height=H*dpr;const d=Math.min(devicePixelRatio||1,2);pl.width=W*d;pl.height=H*d;const vis=Math.min(H,innerHeight),ww=Math.min(W*(W<700?.79:.815),1560,vis*2.08);word={s:ww/4162,d,vis};word.x=(W-ww)/2-44*word.s;const ph=W<700,S1=word.s,room=(W-ww)/2,step=(ph?room*.125:Math.min(vis*.0185,room*.115))/S1,ga=(ph?room*.24:Math.min(room*.26,vis*.045))/S1,a=2081+ga,b=354+(ph?W*.115:vis*.048)/S1;halo=rings(a,b,ph?2.6:4,step);
 const reach=(b+step*5.2)*S1,mid=Math.max(vis*(ph?.33:.355),(ph?66:62)+reach);word.y=mid+354*S1;hero.style.top=(mid+reach+vis*(ph?.045:.03))+'px'}
let word;
const sky=document.createElement('canvas'),sx2=sky.getContext('2d');let skyI=null,skyA=0,skyN=0;
// The white around the letters: pure white with the sunset's own clouds drifting across it, very faint.
function paper(){px.setTransform(1,0,0,1,0,0);px.globalAlpha=1;px.fillStyle='#fff';px.fillRect(0,0,pl.width,pl.height);if(skyA>0){px.globalAlpha=skyA;px.imageSmoothingQuality='high';px.drawImage(sky,0,0,pl.width,pl.height);px.globalAlpha=1}}
function clouds(){if(!sc)return;const w=Math.round(Math.sqrt(15000*W/H)),h=Math.round(15000/w);if(!skyI||sky.width!==w||sky.height!==h){sky.width=w;sky.height=h;skyI=sx2.createImageData(w,h);skyN=0}
 if(skyN++%2===0&&sc.paper(skyI))sx2.putImageData(skyI,0,0);skyA=q.has('shot')?1:Math.min(1,skyA+.015)}
function plate(){const k=Math.min(1,Math.max(0,(T-.22)/1.2)),on=k<1;pl.style.display=on?'block':'none';if(!on)return;
 const z=Math.exp(Math.pow(k,1.35)*Math.log(1.35*Math.hypot(W,H)/(word.s*640))),m=S(0,.55,k),o=[word.x+O.x*word.s,word.y-O.y*word.s],c=[o[0]+(W/2-o[0])*m,o[1]+(word.vis/2-o[1])*m],s=word.s*z,d=word.d;
 clouds();px.globalCompositeOperation='source-over';paper();
 const at=x=>px.setTransform(s*d,0,0,-s*d,(c[0]+(x-O.x)*s)*d,(c[1]+O.y*s)*d);
 px.globalCompositeOperation='destination-out';paths.forEach(([x,p],i)=>{at(x);px.fill(p[0])});
 // the halo is cut from the same sunset; it opens ring by ring, then breathes outward very slowly
 at(0);const now=performance.now()/1000;if(!born&&sc)born=now;const age=q.has('shot')?99:born?now-born:0,x0=O.x+(-c[0]-40)/s,x1=O.x+(W-c[0]+40)/s,y0=O.y-(H-c[1]+40)/s,y1=O.y+(c[1]+40)/s;px.beginPath();
 for(const[x,y,r,k]of halo){if(x<x0||x>x1||y<y0||y>y1)continue;const g=S(k*.16,k*.16+1.1,age)*(1+.16*Math.sin(now*.9-k*.85));const g2=g*(T>0?S(56,92,(c[1]+(O.y-y)*s)):1);if(g2>.01){px.moveTo(x+r*g2,y);px.arc(x,y,r*g2,0,6.2832)}}px.fill();
 const r=1-S(.02,.60,k);if(r>0){px.globalCompositeOperation='source-over';px.setTransform(s*r*d,0,0,-s*r*d,(c[0]-424.5*s*r)*d,(c[1]+O.y*s*r)*d);px.save();px.clip(paths[1][1][1]);paper();px.restore()}}
function ui(){const phone=W<=860;const h=1-S(.10,.34,T);hero.style.opacity=h;hero.style.visibility=h>0?'visible':'hidden';hero.style.transform=`translateY(${-(1-h)*24}px)`;cue.style.opacity=h;let sh=0;
 for(const p of panels){const v=S(p.a-.10,p.a+.10,T)*(1-S(p.b-.08,p.b+.10,T));p.e.style.opacity=v;p.e.style.visibility=v>.01?'visible':'hidden';if(p.e.id!=='end'){sh=Math.max(sh,v);p.e.style.transform=phone?`translateY(${(p.a+.1-T)*14}px)`:`translateY(calc(-50% + ${((p.a+p.b)/2-T)*46}px))`}}
 shade.style.opacity=sh;endS.style.opacity=S(9.3,9.8,T);
 const v=S(6.75,7.05,T)*(1-S(7.65,7.9,T));pk.style.visibility=v>.01?'visible':'hidden';if(v>.01&&sc)tags.forEach((t,i)=>{const a=sc.project(sc.peaks[i]);t.style.opacity=S(i*.25,.6+i*.4,v);t.style.transform=`translate(${a[0]*W}px,${a[1]*H}px)`});
 const past=track.getBoundingClientRect().bottom<60;hd.classList.toggle('page',past);hd.classList.toggle('on',!past&&T>1.28);hd.classList.toggle('logo',past||(T>1.5&&T<9.2))}
function target(){const r=track.getBoundingClientRect();want=Math.min(END,Math.max(0,-r.top/(track.offsetHeight-innerHeight)*END));shown=r.bottom>-50}
const go=b=>{const y=track.offsetTop+b/END*(track.offsetHeight-innerHeight);stage.style.transition='opacity .35s';stage.style.opacity=0;setTimeout(()=>{scrollTo({top:y,behavior:'auto'});target();T=want;vel=0;requestAnimationFrame(()=>requestAnimationFrame(()=>{stage.style.transition='opacity .8s';stage.style.opacity=1}))},360)};
nav.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;close();if(a.dataset.b){e.preventDefault();go(+a.dataset.b)}});$('.mark').onclick=e=>{e.preventDefault();go(0)};
addEventListener('scroll',target,{passive:true});addEventListener('resize',()=>{size();target()});
if(!small)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=1-e.clientY/innerHeight*2},{passive:true});
// The camera has weight: it eases into motion and settles, and never runs faster than an aerial shot would.
let vel=0;function glide(dt){const s=Math.min(.05,dt/1000),k=T<1.3&&want<1.3?7:4.2;for(let i=0;i<2;i++){const h=s/2;vel+=(k*k*(want-T)-2*k*vel)*h;vel=Math.max(-1.7,Math.min(1.7,vel));T+=vel*h}}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(100,t-last);last=t;if(document.hidden)return;glide(dt);if(Math.abs(want-T)<.0004&&Math.abs(vel)<.002){T=want;vel=0}smx+=(mx-smx)*.018;smy+=(my-smy)*.018;if(!shown){ui();return}
 if(sc){sc.draw(T,t/1000+40,smx,smy);if(n++>20){slow=slow*.95+dt*.05;if(n>70&&slow>42&&cap>1.1){cap*=.85;fit();n=0;slow=16}}}plate();ui()}
size();target();T=want;plate();ui();
const boot=GoshenScene(cv,{keys,small,keep:q.has('shot')}).then(s=>{sc=s;s.draw(T,40,0,0);cv.classList.add('ready')});
window.__draw=t=>sc.draw(t,40,0,0);window.__now=async t=>{await boot;T=want=t;sc.draw(t,40,0,0);plate();ui()};window.__shot=async(t,time)=>{await boot;T=want=t;await new Promise(r=>requestAnimationFrame(()=>{sc.draw(t,time||40,0,0);plate();ui();requestAnimationFrame(r)}))};
boot.catch(e=>{console.error(e);still()});
if(q.has('shot'))document.documentElement.classList.add('shot');
if(q.has('bare'))document.documentElement.classList.add('bare');
if(!q.has('shot'))requestAnimationFrame(frame);
})();
