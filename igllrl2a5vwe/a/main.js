(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],q=new URLSearchParams(location.search);
const art=m=>`<svg viewBox="${m.view.join(' ')}" aria-hidden="true">${m.g.map(([x,p,s=1,y=0])=>`<path fill-rule="evenodd" transform="translate(${x} ${-y}) scale(${s},${-s})" d="${p}"/>`).join('')}</svg>`;
// the opening carries the whole word; the top left carries the small logo, G to the third power
$('#intro .w').innerHTML=art(GOSHEN_WORD.word);$('.mark').innerHTML=art(GOSHEN_WORD.g3);
const hd=$('#hd'),nav=$('#nav'),menu=$('#menu'),track=$('#track'),stage=$('#stage'),cv=$('#gl'),cue=$('#cue'),shade=$('#shade'),hero=$('#hero'),close2=$('#close'),pics=$$('.ph');
const END=5.25,LEAD=2.2,sheet=$('#sheet'),panels=$$('.p[data-in]').map(e=>({e,a:+e.dataset.in,b:+e.dataset.out,s:+e.dataset.shade||0,k:[...e.children]}));
const rest=$$('body>main,body>footer,body>.skip,#still');  // behind the open phone menu nothing can be reached
const close=()=>{const was=nav.classList.contains('open')&&nav.contains(document.activeElement);rest.forEach(e=>e.inert=false);nav.classList.remove('open');hd.classList.remove('open');menu.textContent='Menu';menu.setAttribute('aria-expanded',false);return was};
menu.onclick=()=>{if(nav.classList.contains('open'))return close();nav.classList.add('open');hd.classList.add('open');menu.textContent='Close';menu.setAttribute('aria-expanded',true);rest.forEach(e=>e.inert=true)};
addEventListener('keydown',e=>e.key==='Escape'&&close()&&menu.focus());matchMedia('(max-width:860px)').addEventListener('change',close);
// after a menu choice, the keyboard and the screen reader carry on from that screen
const land=e=>{e.tabIndex=-1;e.focus({preventScroll:true})};
// over the closing photograph the menu turns white again
const ivory=[...document.querySelectorAll('.iv')],paperBar=()=>hd.classList.toggle('ivory',ivory.some(e=>{const r=e.getBoundingClientRect();return r.top<40&&r.bottom>40}));
const talkH=$('#talk h2'),over=()=>{const r=close2.getBoundingClientRect();return r.top<34&&r.bottom>60&&talkH.getBoundingClientRect().top>74};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches||q.has('still');
const still=()=>{document.documentElement.classList.add('still');document.documentElement.classList.remove('op');hd.classList.remove('start');const f=()=>{const w=over()||hero.getBoundingClientRect().bottom>60;hd.classList.toggle('logo',hero.getBoundingClientRect().bottom<innerHeight*.5);hd.classList.toggle('page',!w);hd.classList.toggle('on',w);paperBar()};addEventListener('scroll',f,{passive:true});f();nav.querySelectorAll('[data-b]').forEach(a=>{a.onclick=e=>{e.preventDefault();close();const p=a.hash==='#hero'?hero:panels.find(p=>+a.dataset.b<=p.b).e;p.scrollIntoView();land(p)}})};
const tight=()=>panels.some(p=>p.e.offsetTop<TOP)||hero.lastElementChild.offsetTop<TOP,TOP=52;let off=false;
if(calm||tight()){nav.addEventListener('click',close);still();return}
// the logos wait until they are reached, then rise in from left to right, once
const lg=$('.lg');if(lg&&'IntersectionObserver'in window){const io=new IntersectionObserver(es=>{const cols=getComputedStyle(lg).gridTemplateColumns.split(' ').length;es.forEach(x=>{if(!x.isIntersecting)return;x.target.style.setProperty('--i',[...lg.children].indexOf(x.target)%cols);x.target.classList.add('in');io.unobserve(x.target)})},{rootMargin:'0px 0px -8% 0px'});lg.classList.add('wait');[...lg.children].forEach(l=>io.observe(l))}
// How We Serve comes in the same calm way: both headings, then row by row across the two columns
const sv=$$('.sv');if(sv.length&&'IntersectionObserver'in window){const at=new Map();sv.forEach((s,c)=>[...s.querySelectorAll('.hx,.rw,.fn')].forEach((e,r)=>at.set(e,r*2+c)));const io=new IntersectionObserver(es=>es.filter(x=>x.isIntersecting).sort((a,b)=>at.get(a.target)-at.get(b.target)).forEach((x,i)=>{x.target.style.setProperty('--i',i);x.target.classList.add('in');io.unobserve(x.target)}),{rootMargin:'0px 0px -8% 0px'});at.forEach((_,e)=>{e.classList.add('wait');io.observe(e)})}
const S=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
//  each picture: when it arrives, how it is framed, and a slow camera [beat, slide x, slide y, zoom, dolly]
// the light of one day, each change slow: morning blue through the Scripture line, orange, purple behind the numbers, then all of Who We Serve to reach blue hour for Point of View
const wide=[['day',0,0],['gold',.70,1.20],['pink',2.48,3.10],['blue',4.22,99,[4.75,98,.5]]].map(([pic,from,to,hold])=>({pic,from,to,hold,depth:'day-depth',at:[.5,.56],cam:[[0,0,0,1.05,0,.62],[.9,0,0,1.07,.015,.57],[2.45,.003,0,1.09,.035,.54],[5.25,.006,.001,1.105,.052,.53]]}));
const tall=wide.map(k=>({...k,at:[.5,.5],cam:[[-LEAD,0,0,1.5,0,.555],[-.98,0,0,1.05,0,.57],...k.cam.map(c=>[c[0],c[1]*.7,c[2],c[3],c[4],...(c.length>5?[c[0]<1?c[5]-.05:.5]:[])])]}));
const settle=()=>{if(off||!tight())return;const on=panels.find(p=>p.e.classList.contains('show'));off=true;roll(1e9);for(const e of[hero,hd,stage,sheet,cue,...panels.flatMap(p=>[p.e,...p.k])])e.style.cssText=e.style.cssText.replace(/(opacity|visibility|transform|transition|pointer-events)[^;]*;?/g,'');still();if(on)on.e.scrollIntoView()};
if('ResizeObserver'in window){const ro=new ResizeObserver(settle);panels.forEach(p=>ro.observe(p.e));ro.observe(hero.lastElementChild)}
let sc=null,T=0,want=0,W=0,H=0,dpr=1,cap=2,mx=0,my=0,smx=0,smy=0,last=0,slow=0,n=0,shown=true,now=40;
function size(){const r=stage.getBoundingClientRect();if(Math.abs(r.width-W)<1&&Math.abs(r.height-H)<1)return;W=r.width;H=r.height;fit()}
function fit(){dpr=Math.min(devicePixelRatio||1,cap);cv.width=W*dpr;cv.height=H*dpr;}
// The opening: a white sheet with GOSHEN cut out of it. The moving mountains show through the letters, and very faintly through the white; scrolling moves through the O and into them.
const VEIL='rgba(255,255,255,.94)',WV=GOSHEN_WORD.word.view,LT=GOSHEN_WORD.word.g.map(([x,p])=>[x,new Path2D(p)]),OX=GOSHEN_WORD.word.g[1][0],AX=OX+424.5,AY=-354,HOLE=new Path2D('M'+GOSHEN_WORD.word.g[1][1].split('M')[2]);   // the middle of the O
let sx=null,sw=0,sh0=0,sd=0,drawn=-9;
const pass=()=>S(-LEAD+.04,-.98,T),drift=()=>(1-pass())*(W/H<.92?6:2.8)*Math.sin(now*.16);   // a slow look from side to side, only on the opening
// phones: the letters are a small window, so the camera glides around the summit behind them and never comes to rest
const glideBy=()=>W/H<.92?[(1-pass())*.11*Math.sin(now*.125+1),(1-pass())*(-.045*Math.sin(now*.125+1)+.012*Math.cos(now*.125+1))]:[0,0];
function opening(t){const e=pass(),done=e>=.9995;sheet.style.visibility=done?'hidden':'visible';hd.classList.toggle('start',e<.6);hd.style.opacity=done?1:Math.max(1-S(.10,.34,e),S(.93,1,e));hd.style.pointerEvents=e>.3&&e<.93?'none':'';
 cue.style.opacity=1-S(.02,.16,e);const w=sheet.clientWidth,h=sheet.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!w||!h)return;
 const k0=Math.min(w*(w>860?.90:.92),2300)/WV[2],bw=WV[2]*k0,bh=WV[3]*k0,vh=innerHeight,x0=(w-bw)/2,y0=(vh-bh)/2;
 if(sw!==w||sh0!==h||sd!==d){sw=w;sh0=h;sd=d;sheet.width=Math.round(w*d);sheet.height=Math.round(h*d);sx=sheet.getContext('2d');drawn=-9}
 if(done||Math.abs(e-drawn)<1e-5)return;drawn=e;
 const big=1.2*Math.hypot(w/2/(380*k0),h/2/(372*k0)),k=k0*Math.exp(Math.log(big)*e),ax0=x0+(AX-WV[0])*k0,ay0=y0+(AY-WV[1])*k0,m=S(0,.7,e),ax=ax0+(w/2-ax0)*m,ay=ay0+(h/2-ay0)*m;
 sx.setTransform(1,0,0,1,0,0);sx.globalCompositeOperation='source-over';sx.fillStyle=VEIL;sx.clearRect(0,0,sheet.width,sheet.height);sx.fillRect(0,0,sheet.width,sheet.height);sx.globalCompositeOperation='destination-out';sx.fillStyle='#000';
 for(const[x,p]of LT){sx.setTransform(k*d,0,0,-k*d,(ax+(x-AX)*k)*d,(ay-AY*k)*d);sx.fill(p,'evenodd')}
 sx.globalAlpha=S(.03,.5,e);sx.setTransform(k*d,0,0,-k*d,(ax+(OX-AX)*k)*d,(ay-AY*k)*d);sx.fill(HOLE);sx.lineWidth=3;sx.stroke(HOLE);sx.globalAlpha=1}
function ui(){const hv=S(-.95,-.60,T)*(1-S(.66,.96,T));hero.style.opacity=hv;hero.style.visibility='visible';hero.classList.toggle('show',hv>.01);hero.style.transform=`translateY(${T<.1?0:(1-hv)*-26}px)`;let sh=[hv*.9,0];
 for(const p of panels){const v=S(p.a-.02,p.a+.26,T)*(1-S(p.b-.16,p.b+.02,T));p.e.style.visibility='visible';p.e.classList.toggle('show',v>.01);p.e.style.opacity=v>.01?1:0;sh[p.s]=Math.max(sh[p.s],v);
  if(v>.01)p.k.forEach((c,i)=>{const a=c.dataset.in?+c.dataset.in:p.a+i*.07,w=S(a-.02,a+.26,T)*(1-S(p.b-.16,p.b+.02,T));c.style.opacity=w;c.style.transform=`translateY(${(1-S(a-.02,a+.30,T))*22}px)`})}
 shade.style.setProperty('--lo',sh[0]);shade.style.setProperty('--hi',sh[1]);shade.style.setProperty('--why',S(1.05,1.35,T)*(1-S(2.40,2.58,T)));shade.style.setProperty('--mid',Math.max(W/H<.92?.72*S(3.03,3.31,T):0,W/H<.92?.8*S(1.05,1.35,T)*(1-S(2.45,2.6,T)):0));
 const past=track.getBoundingClientRect().bottom<60,w=past&&over();hd.classList.toggle('page',past&&!w);hd.classList.toggle('on',!past||w);hd.classList.toggle('logo',past||T>-.9);paperBar();
 for(const f of pics){const r=f.parentNode.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)f.style.transform=`translateY(${((r.top+r.height/2)/innerHeight-.5)*-7}%) scale(1.12)`}}
// The numbers run up each time their screen arrives, fast and then slower, and all three land at the same moment.
// Someone who scrolls on early still leaves with the final numbers. A screen reader only ever hears the final ones.
const reels=[[2000,2.4,e=>`$${Math.floor(1+e*999)}M`],[2000,2.4,e=>`${Math.floor(1+e*999)}K`],[2000,1.15,e=>`${Math.floor(1+e*5)}`]].map(([ms,p,at],i)=>{const d=$$('#num dt')[i],end=d.textContent;d.innerHTML=`<span class="hid">${end}</span><span aria-hidden="true">${end}</span>`;return{ms,p,at,end,s:d.lastChild}});
const roll=ms=>{for(const r of reels){const t=ms/r.ms,x=t>=1?r.end:r.at(1-Math.pow(1-t,r.p));if(r.s.textContent!==x)r.s.textContent=x}};let ran=0;
function figures(t){const p=panels.find(p=>p.e.id==='num'),v=S(p.a-.02,p.a+.26,T)*(1-S(p.b-.16,p.b+.02,T)),out=v<.9&&(T<(p.a+p.b)/2)===(vel<0)&&Math.abs(vel)>.002;if(v<=.01)ran=0;else if(!ran&&v>.2)ran=t;if(out&&ran)ran=-1e9;roll(ran?t-ran:0)}
function target(){const r=track.getBoundingClientRect();want=Math.min(END,Math.max(-LEAD,-r.top/(track.offsetHeight-innerHeight)*(END+LEAD)-LEAD));shown=r.bottom>-50}
const go=(b,e)=>{if(off)return;const y=track.offsetTop+(b+LEAD)/(END+LEAD)*(track.offsetHeight-innerHeight);stage.style.transition='opacity .35s';stage.style.opacity=0;setTimeout(()=>{scrollTo({top:y,behavior:'auto'});target();T=want;vel=0;requestAnimationFrame(()=>requestAnimationFrame(()=>{stage.style.transition='opacity .8s';stage.style.opacity=1}));if(e)land(e)},360)};
nav.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;if(e.detail)a.blur();close();if(a.dataset.b&&!off){e.preventDefault();go(+a.dataset.b,$(a.hash))}});$('.mark').onclick=e=>{close();if(off)return;e.preventDefault();go(-LEAD,$('#top'))};
// the pause button shows while a moving picture is on screen, and the choice holds for the visit
const pb=$('#still'),moving=[track,$('#why'),$('#tm')],hold=s=>{window.GOSHEN_STILL=s;pb.classList.toggle('off',s);pb.setAttribute('aria-label',s?'Play moving pictures':'Pause moving pictures')};
try{hold(sessionStorage.goshenStill==='1')}catch(e){hold(false)}pb.onclick=()=>{hold(!window.GOSHEN_STILL);try{sessionStorage.goshenStill=window.GOSHEN_STILL?'1':'0'}catch(e){}};
const seen=()=>{const e=moving.find((e,i)=>{if(!i&&off)return false;const r=e.getBoundingClientRect();return Math.min(r.bottom,innerHeight)-Math.max(r.top,65)>90});pb.hidden=!e;if(e)pb.style.transform=`translateY(${Math.min(0,e.getBoundingClientRect().bottom-innerHeight)}px)`};addEventListener('scroll',seen,{passive:true});addEventListener('resize',seen);seen();
addEventListener('scroll',target,{passive:true});addEventListener('resize',()=>{settle();if(off)return;size();target()});
if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=1-e.clientY/innerHeight*2},{passive:true});
// The camera has weight: it eases into motion and settles.
let vel=0;function glide(dt){const s=Math.min(.05,dt/1000),k=4.4;for(let i=0;i<2;i++){const h=s/2;vel+=(k*k*(want-T)-2*k*vel)*h;vel=Math.max(-1.9,Math.min(1.9,vel));T+=vel*h}}
function frame(t){if(off)return;requestAnimationFrame(frame);const dt=Math.min(100,t-last);last=t;if(document.hidden)return;glide(dt);if(Math.abs(want-T)<.0004&&Math.abs(vel)<.002){T=want;vel=0}figures(t);if(!window.GOSHEN_STILL){smx+=(mx-smx)*.018;smy+=(my-smy)*.018}opening(t);const op=1-pass();if(!window.GOSHEN_STILL)now+=dt/1000*(1+(W/H<.92?2.2:1.6)*op);if(!shown){ui();return}
 if(sc){if(sc.draw(T,now,smx+drift(),smy,glideBy()))cv.classList.add('ready');if(n++>20){slow=slow*.95+dt*.05;if(n>70&&slow>42&&cap>1){cap*=.8;fit();n=0;slow=16}}}ui()}
size();target();T=want;
try{sc=GoshenPhoto(cv,{wide,tall,keep:q.has('shot'),v:GOSHEN_V})}catch(e){console.error(e);still();return}
const boot=()=>{const s=sc.load(W/H<.92);s.first.catch(e=>{console.error(e);still()});return Promise.all([s.all,s.sky,s.full])};const ready=boot();addEventListener('resize',boot);try{const sea=GoshenSea($('#why .ph'),GOSHEN_V);if(sea)ready.then(sea)}catch(e){console.error(e)}try{const dawn=GoshenDawn($('#tm'),GOSHEN_V);if(dawn)ready.then(dawn)}catch(e){console.error(e)}
ui();opening(0);document.documentElement.classList.remove('op');
window.__roll=s=>roll(s*1000);window.__shot=async(t,time,ms)=>{await ready;size();T=want=t;now=time||40;await new Promise(r=>requestAnimationFrame(()=>{sc.draw(t,now,drift(),0,glideBy());cv.classList.add('ready');ui();opening(ms||0);requestAnimationFrame(r)}))};
if(q.has('shot'))document.documentElement.classList.add('shot');else requestAnimationFrame(frame);
// a link such as /#who opens on that screen
const to=location.hash&&[...nav.querySelectorAll('[data-b]')].find(a=>a.getAttribute('href')===location.hash);if(to)requestAnimationFrame(()=>to.click());else if(location.hash==='#view')requestAnimationFrame(()=>go(5.1));
})();
