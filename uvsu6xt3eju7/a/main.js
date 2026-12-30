(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],q=new URLSearchParams(location.search);
const art=m=>`<svg viewBox="${m.view.join(' ')}" aria-hidden="true">${m.g.map(([x,p])=>`<path fill-rule="evenodd" transform="translate(${x}) scale(1,-1)" d="${p}"/>`).join('')}</svg>`;
// the opening carries the whole word; the top left carries the small logo, G3
$('#intro .w').innerHTML=art(GOSHEN_WORD.word);$('.mark').innerHTML=art(GOSHEN_WORD.g3);
const hd=$('#hd'),nav=$('#nav'),menu=$('#menu'),track=$('#track'),stage=$('#stage'),cv=$('#gl'),cue=$('#cue'),shade=$('#shade'),hero=$('#hero'),close2=$('#close'),pics=$$('.ph');
const END=6.6,LEAD=2.2,sheet=$('#sheet'),blink=$('#blink'),line=$('#intro p'),names=$$('#intro b'),panels=$$('.p[data-in]').map(e=>({e,a:+e.dataset.in,b:+e.dataset.out,s:+e.dataset.shade||0,k:[...e.children]}));
const close=()=>{nav.classList.remove('open');hd.classList.remove('open');menu.textContent='Menu';menu.setAttribute('aria-expanded',false)};
menu.onclick=()=>{if(nav.classList.contains('open'))return close();nav.classList.add('open');hd.classList.add('open');menu.textContent='Close';menu.setAttribute('aria-expanded',true)};
addEventListener('keydown',e=>e.key==='Escape'&&close());
$('form').onsubmit=e=>{e.preventDefault();$('#said').textContent='This is a preview, so nothing was sent.'};
// over the closing photograph the menu turns white again
const ivory=[...document.querySelectorAll('.iv')],paperBar=()=>hd.classList.toggle('ivory',ivory.some(e=>{const r=e.getBoundingClientRect();return r.top<40&&r.bottom>40}));
const over=()=>{const r=close2.getBoundingClientRect();return r.top<34&&r.bottom>60};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches||q.has('still');
const still=()=>{document.documentElement.classList.add('still');const f=()=>{const w=over()||hero.getBoundingClientRect().bottom>60;hd.classList.toggle('logo',hero.getBoundingClientRect().bottom<innerHeight*.5);hd.classList.toggle('page',!w);hd.classList.toggle('on',w);paperBar()};addEventListener('scroll',f,{passive:true});f();nav.querySelectorAll('[data-b]').forEach(a=>{a.onclick=e=>{e.preventDefault();close();panels.find(p=>+a.dataset.b<=p.b).e.scrollIntoView()}})};
if(calm){nav.addEventListener('click',close);still();return}
// the logos wait until they are reached, then rise in from left to right, once
const lg=$('.lg');if(lg&&'IntersectionObserver'in window){const io=new IntersectionObserver(es=>{const cols=getComputedStyle(lg).gridTemplateColumns.split(' ').length;es.forEach(x=>{if(!x.isIntersecting)return;x.target.style.setProperty('--i',[...lg.children].indexOf(x.target)%cols);x.target.classList.add('in');io.unobserve(x.target)})},{rootMargin:'0px 0px -8% 0px'});lg.classList.add('wait');[...lg.children].forEach(l=>io.observe(l))}
const S=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
//  each picture: when it arrives, how it is framed, and a slow camera [beat, slide x, slide y, zoom, dolly]
const wide=[{pic:'dusk',depth:'day-depth',at:[.5,.56],cam:[[0,0,0,1.05,0,.62],[1.5,0,0,1.07,.015,.57],[4.4,.003,0,1.09,.035,.54],[5.9,.006,.001,1.10,.05,.53]],from:0,to:0},
 {pic:'day',depth:'day-depth',at:[.5,.56],cam:[[0,0,0,1.05,0,.62],[1.5,0,0,1.07,.015,.57],[4.4,.003,0,1.09,.035,.54],[5.9,.006,.001,1.10,.05,.53]],from:2.2,to:3.1},
 {pic:'ridge',depth:'ridge-depth',at:[.5,.55],cam:[[5.3,-.008,-.002,1.06,.02],[7.2,.007,.002,1.09,.045]],from:5.3,to:5.96,mist:1}];
const tall=wide.map(k=>({...k,at:[.5,.5],cam:k.cam.map(c=>[c[0],c[1]*.7,c[2],c[3],c[4],...(c.length>5?[c[0]<1?c[5]-.05:.5]:[])])}));
let sc=null,T=0,want=0,W=0,H=0,dpr=1,cap=2,mx=0,my=0,smx=0,smy=0,last=0,slow=0,n=0,shown=true,now=40;
function size(){const r=stage.getBoundingClientRect();if(Math.abs(r.width-W)<1&&Math.abs(r.height-H)<1)return;W=r.width;H=r.height;fit()}
function fit(){dpr=Math.min(devicePixelRatio||1,cap);cv.width=W*dpr;cv.height=H*dpr;}
// The opening: a white sheet with GOSHEN cut out of it. One photograph for each of the six industries blinks inside the letters while its name lights up in the line below; scrolling moves through the H and into the mountains.
const shots=names.map(b=>b.textContent).map(i=>{const m=new Image();m.alt='';m.src=`a/blink/${i}.webp?v=1`;blink.append(m);return m}),WV=GOSHEN_WORD.word.view,LT=GOSHEN_WORD.word.g.map(([x,p])=>[x,new Path2D(p)]),AX=GOSHEN_WORD.word.g[3][0]+141,AY=-368;
let sx=null,sw=0,sh0=0,sd=0,drawn=-9,turn=-1,lh=0;
const pass=()=>S(-LEAD+.04,-.98,T);
function opening(t){const e=pass(),done=e>=.9995;sheet.style.visibility=done?'hidden':'visible';hd.classList.toggle('start',e<.6);hd.style.opacity=done?1:Math.max(1-S(.10,.34,e),S(.93,1,e));hd.style.pointerEvents=e>.3&&e<.93?'none':'';
 cue.style.opacity=line.style.opacity=1-S(.02,.16,e);line.style.visibility=e>.2?'hidden':'visible';const w=sheet.clientWidth,h=sheet.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!w||!h)return;
 const k0=Math.min(w*(w>860?.62:.86),1240)/WV[2],bw=WV[2]*k0,bh=WV[3]*k0,vh=innerHeight,x0=(w-bw)/2,gap=Math.max(26,bh*.36),y0=(vh-bh-gap-lh)/2;
 const still0=e<.0005;blink.style.visibility=still0?'visible':'hidden';
 if(still0){const n=Math.floor(t/620)%shots.length;if(n!==turn&&shots[n].complete&&shots[n].naturalWidth){turn=n;shots.forEach((m,i)=>{m.style.opacity=i===n?1:0;names[i].classList.toggle('on',i===n)})}}
 if(lh!==line.offsetHeight){lh=line.offsetHeight;sw=0;opening(t);return}
 if(sw!==w||sh0!==h||sd!==d){line.style.top=y0+bh+gap+'px';sw=w;sh0=h;sd=d;sheet.width=Math.round(w*d);sheet.height=Math.round(h*d);sx=sheet.getContext('2d');drawn=-9;blink.style.cssText+=`;left:${x0-1}px;top:${y0-1}px;width:${bw+2}px;height:${bh+2}px`}
 if(done||Math.abs(e-drawn)<1e-5)return;drawn=e;
 const big=1.12*Math.max(w/(126*k0),h/(708*k0)),k=k0*Math.exp(Math.log(big)*e),ax0=x0+(AX-WV[0])*k0,ay0=y0+(AY-WV[1])*k0,m=S(0,.7,e),ax=ax0+(w/2-ax0)*m,ay=ay0+(h/2-ay0)*m;
 sx.setTransform(1,0,0,1,0,0);sx.globalCompositeOperation='source-over';sx.fillStyle='#fff';sx.clearRect(0,0,sheet.width,sheet.height);sx.fillRect(0,0,sheet.width,sheet.height);sx.globalCompositeOperation='destination-out';
 for(const[x,p]of LT){sx.setTransform(k*d,0,0,-k*d,(ax+(x-AX)*k)*d,(ay-AY*k)*d);sx.fill(p,'evenodd')}}
function ui(){const hv=S(-.95,-.60,T)*(1-S(.16,.82,T));hero.style.opacity=hv;hero.style.visibility=hv>.01?'visible':'hidden';hero.style.transform=`translateY(${T<.1?0:(1-hv)*-26}px)`;let sh=[hv*.9,0];
 for(const p of panels){const v=S(p.a-.02,p.a+.26,T)*(1-S(p.b-.16,p.b+.02,T));p.e.style.visibility=v>.01?'visible':'hidden';p.e.style.opacity=v>.01?1:0;sh[p.s]=Math.max(sh[p.s],v);
  if(v>.01)p.k.forEach((c,i)=>{const w=S(p.a-.02+i*.07,p.a+.26+i*.07,T)*(1-S(p.b-.16,p.b+.02,T));c.style.opacity=w;c.style.transform=`translateY(${(1-S(p.a-.02+i*.07,p.a+.30+i*.07,T))*22}px)`})}
 shade.style.setProperty('--lo',sh[0]);shade.style.setProperty('--hi',sh[1]);shade.style.setProperty('--mid',S(5.74,6.02,T));
 const past=track.getBoundingClientRect().bottom<60,w=past&&over();hd.classList.toggle('page',past&&!w);hd.classList.toggle('on',!past||w);hd.classList.toggle('logo',past||T>-.9);paperBar();
 for(const f of pics){const r=f.parentNode.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)f.style.transform=`translateY(${((r.top+r.height/2)/innerHeight-.5)*-7}%) scale(1.12)`}}
// The numbers run up each time their screen arrives, fast and then slower, landing one after another: the same count as the first mockup.
// Someone who scrolls on early still leaves with the final numbers. A screen reader only ever hears the final ones.
const reels=[[1700,2.4,e=>`$${Math.floor(1+e*999)}M`],[2200,2.4,e=>`${Math.floor(1+e*999)}K`],[2700,1.6,e=>`${Math.floor(1+e*5)}`]].map(([ms,p,at],i)=>{const d=$$('#num dt')[i],end=d.textContent;d.innerHTML=`<span class="hid">${end}</span><span aria-hidden="true">${end}</span>`;return{ms,p,at,end,s:d.lastChild}});
const roll=ms=>{for(const r of reels){const t=ms/r.ms,x=t>=1?r.end:r.at(1-Math.pow(1-t,r.p));if(r.s.textContent!==x)r.s.textContent=x}};let ran=0;
function figures(t){const p=panels.find(p=>p.e.id==='num'),v=S(p.a-.02,p.a+.26,T)*(1-S(p.b-.16,p.b+.02,T)),out=v<.9&&(T<(p.a+p.b)/2)===(vel<0)&&Math.abs(vel)>.002;if(v<=.01)ran=0;else if(!ran&&v>.2)ran=t;if(out&&ran)ran=-1e9;roll(ran?t-ran:0)}
function target(){const r=track.getBoundingClientRect();want=Math.min(END,Math.max(-LEAD,-r.top/(track.offsetHeight-innerHeight)*(END+LEAD)-LEAD));shown=r.bottom>-50}
const go=b=>{const y=track.offsetTop+(b+LEAD)/(END+LEAD)*(track.offsetHeight-innerHeight);stage.style.transition='opacity .35s';stage.style.opacity=0;setTimeout(()=>{scrollTo({top:y,behavior:'auto'});target();T=want;vel=0;requestAnimationFrame(()=>requestAnimationFrame(()=>{stage.style.transition='opacity .8s';stage.style.opacity=1}))},360)};
nav.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;if(e.detail)a.blur();close();if(a.dataset.b){e.preventDefault();go(+a.dataset.b)}});$('.mark').onclick=e=>{e.preventDefault();go(-LEAD)};
addEventListener('scroll',target,{passive:true});addEventListener('resize',()=>{size();target()});
if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=1-e.clientY/innerHeight*2},{passive:true});
// The camera has weight: it eases into motion and settles.
let vel=0;function glide(dt){const s=Math.min(.05,dt/1000),k=4.4;for(let i=0;i<2;i++){const h=s/2;vel+=(k*k*(want-T)-2*k*vel)*h;vel=Math.max(-1.9,Math.min(1.9,vel));T+=vel*h}}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(100,t-last);last=t;if(document.hidden)return;glide(dt);if(Math.abs(want-T)<.0004&&Math.abs(vel)<.002){T=want;vel=0}figures(t);smx+=(mx-smx)*.018;smy+=(my-smy)*.018;opening(t);now=t/1000+40;if(!shown){ui();return}
 if(sc){if(sc.draw(T,now,smx,smy))cv.classList.add('ready');if(n++>20){slow=slow*.95+dt*.05;if(n>70&&slow>42&&cap>1){cap*=.8;fit();n=0;slow=16}}}ui()}
size();target();T=want;
try{sc=GoshenPhoto(cv,{wide,tall,keep:q.has('shot'),v:GOSHEN_V})}catch(e){console.error(e);still();return}
const boot=()=>{const s=sc.load(W/H<.92);s.first.catch(e=>{console.error(e);still()});return Promise.all([s.all,s.sky,s.full])};const ready=boot();addEventListener('resize',boot);try{GoshenSea($('#how .pic .ph'),GOSHEN_V)}catch(e){console.error(e)}
ui();opening(0);
window.__roll=s=>roll(s*1000);window.__shot=async(t,time,ms)=>{await ready;size();T=want=t;now=time||40;await new Promise(r=>requestAnimationFrame(()=>{sc.draw(t,now,0,0);cv.classList.add('ready');ui();opening(ms||0);requestAnimationFrame(r)}))};
if(q.has('shot'))document.documentElement.classList.add('shot');else requestAnimationFrame(frame);
})();
