(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],q=new URLSearchParams(location.search);
const WD=GOSHEN_WORD,svg=`<svg viewBox="44 -726 4162 744" aria-hidden="true">${WD.g.map(([x,p])=>`<path fill-rule="evenodd" transform="translate(${x}) scale(1,-1)" d="${p.join('')}"/>`).join('')}</svg>`;
$('.mark').innerHTML=svg;$('#hero .w').innerHTML=svg;
const hd=$('#hd'),nav=$('#nav'),menu=$('#menu'),track=$('#track'),stage=$('#stage'),cv=$('#gl'),cue=$('#cue'),shade=$('#shade'),hero=$('#hero'),close2=$('#close'),pics=$$('.ph');
const END=5.5,panels=$$('.p[data-in]').map(e=>({e,a:+e.dataset.in,b:+e.dataset.out,s:+e.dataset.shade||0,k:[...e.children]}));
const close=()=>{nav.classList.remove('open');hd.classList.remove('open');menu.textContent='Menu';menu.setAttribute('aria-expanded',false)};
menu.onclick=()=>{if(nav.classList.contains('open'))return close();nav.classList.add('open');hd.classList.add('open');menu.textContent='Close';menu.setAttribute('aria-expanded',true)};
addEventListener('keydown',e=>e.key==='Escape'&&close());
$('form').onsubmit=e=>{e.preventDefault();$('#said').textContent='This is a preview, so nothing was sent.'};
// over the closing photograph the menu turns white again
const ivory=$('.iv'),paperBar=()=>{const r=ivory.getBoundingClientRect();hd.classList.toggle('ivory',r.top<40&&r.bottom>40)};
const over=()=>{const r=close2.getBoundingClientRect();return r.top<34&&r.bottom>60};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches||q.has('still');
const still=()=>{document.documentElement.classList.add('still');const f=()=>{const w=over()||hero.getBoundingClientRect().bottom>60;hd.classList.toggle('logo',hero.getBoundingClientRect().bottom<innerHeight*.5);hd.classList.toggle('page',!w);hd.classList.toggle('on',w);paperBar()};addEventListener('scroll',f,{passive:true});f();nav.querySelectorAll('[data-b]').forEach(a=>{a.onclick=e=>{e.preventDefault();close();panels.find(p=>+a.dataset.b<=p.b).e.scrollIntoView()}})};
if(calm){nav.addEventListener('click',close);still();return}
const S=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
//  each picture: when it arrives, how it is framed, and a slow camera [beat, slide x, slide y, zoom, dolly]
const wide=[{pic:'dusk',depth:'day-depth',at:[.5,.56],cam:[[0,0,0,1.05,0,.62],[1.5,0,0,1.07,.015,.57],[3.3,.003,0,1.09,.035,.54],[4.8,.006,.001,1.10,.05,.53]],from:0,to:0},
 {pic:'day',depth:'day-depth',at:[.5,.56],cam:[[0,0,0,1.05,0,.62],[1.5,0,0,1.07,.015,.57],[3.3,.003,0,1.09,.035,.54],[4.8,.006,.001,1.10,.05,.53]],from:2.2,to:3.1},
 {pic:'ridge',depth:'ridge-depth',at:[.5,.55],cam:[[4.2,-.008,-.002,1.06,.02],[6.1,.007,.002,1.09,.045]],from:4.2,to:4.86,mist:1}];
const tall=wide.map(k=>({...k,at:[.5,.5],cam:k.cam.map(c=>[c[0],c[1]*.7,c[2],c[3],c[4],...(c.length>5?[c[0]<1?c[5]-.05:.5]:[])])}));
let sc=null,T=0,want=0,W=0,H=0,dpr=1,cap=2,mx=0,my=0,smx=0,smy=0,last=0,slow=0,n=0,shown=true,now=40;
function size(){const r=stage.getBoundingClientRect();if(Math.abs(r.width-W)<1&&Math.abs(r.height-H)<1)return;W=r.width;H=r.height;fit()}
function fit(){dpr=Math.min(devicePixelRatio||1,cap);cv.width=W*dpr;cv.height=H*dpr;}
function ui(){const hv=1-S(.12,.78,T);hero.style.opacity=hv;hero.style.visibility=hv>.01?'visible':'hidden';hero.style.transform=`translateY(${(1-hv)*-26}px)`;cue.style.opacity=1-S(.06,.26,T);let sh=[hv*.9,0];
 for(const p of panels){const v=S(p.a-.02,p.a+.26,T)*(1-S(p.b-.16,p.b+.02,T));p.e.style.visibility=v>.01?'visible':'hidden';p.e.style.opacity=v>.01?1:0;sh[p.s]=Math.max(sh[p.s],v);
  if(v>.01)p.k.forEach((c,i)=>{const w=S(p.a-.02+i*.07,p.a+.26+i*.07,T)*(1-S(p.b-.16,p.b+.02,T));c.style.opacity=w;c.style.transform=`translateY(${(1-S(p.a-.02+i*.07,p.a+.30+i*.07,T))*22}px)`})}
 shade.style.setProperty('--lo',sh[0]);shade.style.setProperty('--hi',sh[1]);
 const past=track.getBoundingClientRect().bottom<60,w=past&&over();hd.classList.toggle('page',past&&!w);hd.classList.toggle('on',!past||w);hd.classList.toggle('logo',past||T>.8);paperBar();
 for(const f of pics){const r=f.parentNode.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)f.style.transform=`translateY(${((r.top+r.height/2)/innerHeight-.5)*-7}%) scale(1.12)`}}
// The figures roll up like an odometer each time they come into view, and settle one after another.
const reels=[];$$('#num dt').forEach((d,di)=>{const s=d.textContent,U=['K','M','B'];d.innerHTML=`<span class="hid">${s}</span><span class="od" aria-hidden="true"></span>`;const box=d.lastChild;let k=0;
 for(const ch of s){const dig=/\d/.test(ch),unit=U.includes(ch),r=document.createElement('span');r.className='rl0';r.innerHTML=`<b>${ch}</b>`;box.append(r);if(!dig&&!unit)continue;
  const list=dig?[...Array(21+ +ch)].map((_,i)=>i%10):U.slice(0,U.indexOf(ch)+1),st=document.createElement('span');st.className='strip';st.innerHTML=list.map(c=>`<i>${c}</i>`).join('');r.append(st);
  reels.push({r,st,n:list.length-1,at:di*.22+k*.30,dur:dig?2.1:1.5,w:null});k++}});
let rolled=-1,rollOn=false;const measure=()=>reels.forEach(x=>{x.w=[...x.st.children].map(i=>i.getBoundingClientRect().width)});
function roll(p){for(const x of reels){const q=Math.min(1,Math.max(0,(p-x.at)/x.dur)),e=1-Math.pow(1-q,4),y=e*x.n,i=Math.min(x.n-1,Math.floor(y)),f=y-i;x.st.style.transform=`translate3d(0,${-y*100/(x.n+1)}%,0)`;x.r.style.width=q>=1?'':(x.w[i]+(x.w[i+1]-x.w[i])*f)+'px';x.r.classList.toggle('go',q<1)}}
function figures(t){const p=panels.find(p=>p.e.id==='num'),v=T>p.a+.04&&T<p.b;if(v&&!rollOn){rollOn=true;rolled=t;measure()}else if(!v&&rollOn&&(T<p.a-.02||T>p.b+.02)){rollOn=false;rolled=-1}if(rolled>=0){const s=(t-rolled)/1000;roll(s);if(s>4)rolled=-1}}
function target(){const r=track.getBoundingClientRect();want=Math.min(END,Math.max(0,-r.top/(track.offsetHeight-innerHeight)*END));shown=r.bottom>-50}
const go=b=>{const y=track.offsetTop+b/END*(track.offsetHeight-innerHeight);stage.style.transition='opacity .35s';stage.style.opacity=0;setTimeout(()=>{scrollTo({top:y,behavior:'auto'});target();T=want;vel=0;requestAnimationFrame(()=>requestAnimationFrame(()=>{stage.style.transition='opacity .8s';stage.style.opacity=1}))},360)};
nav.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;if(e.detail)a.blur();close();if(a.dataset.b){e.preventDefault();go(+a.dataset.b)}});$('.mark').onclick=e=>{e.preventDefault();go(0)};
addEventListener('scroll',target,{passive:true});addEventListener('resize',()=>{size();target()});
if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=1-e.clientY/innerHeight*2},{passive:true});
// The camera has weight: it eases into motion and settles.
let vel=0;function glide(dt){const s=Math.min(.05,dt/1000),k=4.4;for(let i=0;i<2;i++){const h=s/2;vel+=(k*k*(want-T)-2*k*vel)*h;vel=Math.max(-1.5,Math.min(1.5,vel));T+=vel*h}}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(100,t-last);last=t;if(document.hidden)return;glide(dt);if(Math.abs(want-T)<.0004&&Math.abs(vel)<.002){T=want;vel=0}figures(t);smx+=(mx-smx)*.018;smy+=(my-smy)*.018;now=t/1000+40;if(!shown){ui();return}
 if(sc){if(sc.draw(T,now,smx,smy))cv.classList.add('ready');if(n++>20){slow=slow*.95+dt*.05;if(n>70&&slow>42&&cap>1){cap*=.8;fit();n=0;slow=16}}}ui()}
size();target();T=want;
try{sc=GoshenPhoto(cv,{wide,tall,keep:q.has('shot'),v:GOSHEN_V})}catch(e){console.error(e);still();return}
const boot=()=>{const s=sc.load(W/H<.92);s.first.catch(e=>{console.error(e);still()});return Promise.all([s.all,s.sky,s.full])};const ready=boot();addEventListener('resize',boot);try{GoshenSea($('#how .pic .ph'),GOSHEN_V)}catch(e){console.error(e)}
ui();
window.__roll=s=>{measure();roll(s)};window.__shot=async(t,time)=>{await ready;size();T=want=t;now=time||40;await new Promise(r=>requestAnimationFrame(()=>{sc.draw(t,now,0,0);cv.classList.add('ready');ui();requestAnimationFrame(r)}))};
if(q.has('shot'))document.documentElement.classList.add('shot');else requestAnimationFrame(frame);
})();
