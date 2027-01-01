(function(){
const $=s=>document.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=v=>v*v*(3-2*v),lerp=(a,b,t)=>a+(b-a)*t;
const walk=$('#walk'),stage=$('#stage'),street=$('#street'),N=8;let GAP=1100;

/* build */
const items=[];
CITY.B.forEach((b,i)=>{const d=document.createElement('div');d.innerHTML=b.s;const el=d.firstChild;street.append(el);items.push({el,w:b.w,h:b.h,at:i,ws:$$('.w',el)})});
CITY.F.forEach((b,i)=>{const d=document.createElement('div');d.innerHTML=b.s;const el=d.firstChild;street.prepend(el);items.push({el,w:b.w,h:b.h,at:i+.5,ws:$$('.w',el)})});
$('#far').innerHTML=CITY.far;$('#mid').innerHTML=CITY.mid;
const far=$('#far svg'),mid=$('#mid svg');
items.forEach(it=>it.ws.forEach(w=>w.t=+w.dataset.t));
const bodies=$$('.body').map(b=>({el:b,t:+b.dataset.t})),led=$$('#led rect'),beam=$('.beam'),ray=$('.ray'),bus=$('#bus'),sofa=$('#sofa'),rope=$('#rope');
let st='';for(let i=0;i<(innerWidth<820?34:80);i++){const a=(i*61.80339)%100,b=(i*i*3.7+i*17.3)%46;if(innerWidth<820?b>7&&b<42:(a<46&&b>17))continue;st+=(st?',':'')+`${a}vw ${b}vh 0 ${i%5?-.5:.6}px #fff`}$('#stars').style.boxShadow=st;

/* sky, by stop */
const SKY=[['#070b2b','#141a5c','#2a2f8c'],['#0a0d36','#1c1e6c','#3b3aa0'],['#150f48','#38208a','#6c3bb0'],['#241055','#5c2590','#a8409a'],['#33156a','#8a3192','#dd5585'],['#4a2478','#c34a80','#ff8a5c'],['#ffb070','#ffcf8f','#ffe9bf'],['#ffd983','#ffe7ad','#fff3dc']];
const FAR=['#1a2068','#23247a','#3c2788','#5a2a8c','#8a3a8c','#b04a80','#f5a56a','#ffc77a'],MID=['#10154c','#15185a','#271868','#3d1a68','#5a2274','#7d2f70','#e58a58','#f6a95f'],ROAD=['#080b2a','#0a0d33','#130b38','#1c0a38','#200e48','#2a1446','#5c2f2a','#15163a'];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>{a=hex(a);b=hex(b);return`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],t)))})`};
const at=(arr,t,k)=>{const i=Math.min(N-2,Math.floor(t)),f=t-i,g=a=>k==null?a:a[k];return mix(g(arr[i]),g(arr[i+1]),f)};

/* marquee */
const FILMS=[['CATCHING','THE SUN'],['THE','UNCONDEMNED'],['SURVIVORS GUIDE','TO PRISON'],['OG*','THE FILM']];let film=-1,bump=0;
function setFilm(i){if(i===film)return;film=i;[['#m1',0],['#m2',1]].forEach(([q,k])=>{const e=$(q),t=FILMS[i][k];e.textContent=t;e.setAttribute('font-size',FILMS[i][1]?(t.length>12?40:44):62);if(!k)e.setAttribute('y',FILMS[i][1]?364:392)})}
FILMS[3]=['OG*',''];

/* wall screen: bottle, headphones, voice */
const BOT=['....####....','....####....','.....##.....','....####....','...######...','..########..','..########..','..##oooo##..','..##oooo##..','..########..','..########..','..########..','...######...'];
const HEAD=['............','...######...','..##....##..','.##......##.','.#........#.','.#........#.','##........##','###......###','###......###','###......###','##........##','............','............'];
let ledKey='';
function setLed(l,now){const m=l<.5?0:l<.72?1:2,key=m+'|'+(m==2?Math.floor(now/110):0);if(key===ledKey)return;ledKey=key;
 for(let y=0;y<13;y++)for(let x=0;x<12;x++){let f='#2c1a70';if(m<2){const ch=(m?HEAD:BOT)[y][x];if(ch=='#')f=m?'#ffc245':'#ff5a45';if(ch=='o')f='#fff'}
 else{const k=Math.floor(now/110),a=1+Math.abs(Math.sin(x*1.3+k*.42)*Math.cos(x*.47-k*.23))*5.6;if(Math.abs(y-6)<a)f=['#1fe0c8','#ffc245','#ff5a8a'][(x+Math.floor(k/9))%3]}
 led[y*12+x].setAttribute('fill',f)}}

let W,H,U,GH,fx,phone;
function size(){W=stage.clientWidth;H=stage.clientHeight;phone=W<=820;GH=phone?Math.max(78,H*.1):H*.1;U=phone?clamp((H-GH-300)/585,.45,W/445):H/1000;fx=phone?W/2:W*.66;GAP=phone?1100:Math.max(1250,fx/U+235);
 stage.style.setProperty('--gh',GH+'px');stage.style.setProperty('--herotop',(H-GH-560*U*.88-104)+'px');
 const hs=phone?.88:1;items[0].k=hs;
 const qf=clamp(W*.12,40,57.6),pw=phone?Math.min(W*.98,(H-GH-62-qf*3.76-58)*1127/1160):Math.min((H-GH)*.8,W*.5);$('#rise').style.width=pw+'px';size.pw=pw;size.ph=pw*1160/1127;
 const sd=phone?W*1.04:H*.86;$('#sun').style.width=$('#sun').style.height=sd+'px';size.sd=sd}

const caps=$$('.cap'),route=$('#route');
const STOPS=['Home','Justice','Music','Film','Technology','Cities','Spaces','Tomorrow'];
STOPS.forEach((n,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Go to '+n);b.title=n;b.onclick=()=>scrollTo({top:walk.offsetTop+i/(N-1)*(walk.offsetHeight-H),behavior:still?'auto':'smooth'});route.append(b)});
const dots=$$('button',route);let cur=-1;

function T(raw){const i=Math.min(N-2,Math.floor(raw)),f=raw-i;return still?Math.round(raw):i+smooth(clamp((f-.22)/.56))}
function render(raw,now){
 const t=T(raw),cam=t*GAP,base=H-GH;
 const set=(k,v)=>stage.style.setProperty(k,v);
 set('--s1',at(SKY,t,0));set('--s2',at(SKY,t,1));set('--s3',at(SKY,t,2));set('--far',at(FAR,t));set('--mid',at(MID,t));set('--road',at(ROAD,t));set('--glow',clamp(1-(t-4.6)));
 $('#stars').style.opacity=clamp(1-t/4.6);
 far.style.transform=`translate3d(${fx*.3-cam*.27*U}px,${base-1000*U}px,0) scale(${U})`;
 mid.style.transform=`translate3d(${fx*.2-cam*.55*U}px,${base-1000*U}px,0) scale(${U})`;
 items.forEach(it=>{const k=U*(it.k||1),x=fx+(it.at*GAP-cam)*U-it.w/2*k,vis=x<W+260*U&&x+it.w*k>-260*U;
  if(vis!==it.vis){it.vis=vis;it.el.style.visibility=vis?'visible':'hidden'}
  if(!vis)return;it.el.style.transform=`translate3d(${x}px,${base-it.h*k}px,0) scale(${k})`;
  const l=still?(raw>=it.at-.5?1:0):clamp((raw-it.at+.62)/.74);it.ws.forEach(w=>{const on=w.tap!=null?w.tap:l>=w.t;if(on!==w.on){w.on=on;w.classList.toggle('on',on)}});it.l=l});
 const L=i=>still?1:clamp((raw-i+.62)/.74);
 beam.style.opacity=smooth(clamp((L(1)-.45)/.25));
 bus.setAttribute('transform',`translate(${lerp(-420,8,smooth(clamp((L(2)-.1)/.5)))} 451)`);
 ray.style.opacity=.5*clamp((L(3)-.2)*4);
 setFilm((Math.floor(clamp((raw-2.66)/.68,0,.999)*4)+bump)%4);
 if(items[4].vis)setLed(L(4),still?900:now);
 if(items[5].vis)bodies.forEach(b=>{const q=smooth(clamp((L(5)-b.t)/.14));if(q!==b.q){b.q=q;b.el.style.opacity=q?1:0;b.el.setAttribute('transform',`translate(0 ${(1-q)*22})`)}});
 const sy=lerp(500,214,smooth(clamp((L(6)-.2)/.5)));sofa.setAttribute('transform',`translate(211 ${sy})`);rope.setAttribute('d',`M211 -14V${sy-40}`);
 /* name drifts off behind the roofs */
 const nx=-smooth(clamp(t/.8))*W*1.12;$('#name').style.transform=`translate3d(${nx}px,${phone?H*.085:H*.115}px,0)`;$('#name').style.visibility=t>.82?'hidden':'visible';
 /* sunrise, then she rises */
 const sr=smooth(clamp((t-4.7)/2.3)),sd=size.sd;$('#sun').style.transform=`translate3d(${fx-sd/2}px,${lerp(base+20,phone?base-size.ph*1.06:base-size.ph*1.02,sr)}px,0)`;
 const pr=smooth(clamp((t-6.62)/.38));$('#rise').style.transform=`translate3d(${fx-size.pw/2}px,${lerp(H,base-size.ph+2,pr)}px,0)`;$('#rise').style.visibility=pr?'visible':'hidden';
 const i=Math.round(raw),near=Math.abs(raw-i)<.33||still;
 caps.forEach((c,k)=>c.classList.toggle('show',k===i&&near));
 $('#hint').classList.toggle('gone',raw>.12);
 if(i!==cur){cur=i;dots.forEach((d,k)=>{d.classList.toggle('lit',k<=i);k===i?d.setAttribute('aria-current','step'):d.removeAttribute('aria-current')})}
 $('#top').classList.toggle('named',t>.8);
 nav(t)}
let solid;
function nav(t){const end=walk.getBoundingClientRect().bottom<=60;if(end!==solid){solid=end;$('#top').classList.toggle('solid',end)}$('#top').style.setProperty('--nav',t>5.55?'#15163a':'#fff')}

const target=()=>clamp((scrollY-walk.offsetTop)/(walk.offsetHeight-H))*(N-1);
let pos=0,last=0,then=0;
function loop(now){const dt=Math.min(100,now-then);then=now;const g=target(),inView=walk.getBoundingClientRect().bottom>-50;if(inView){pos=still?g:Math.abs(g-pos)<.0006?g:lerp(pos,g,1-Math.exp(-dt/95));if(pos!==last||now<1500||items[4].vis){render(pos,now);last=pos}}else nav(7);requestAnimationFrame(loop)}
size();addEventListener('resize',()=>{size();last=-1});pos=target();render(pos,0);requestAnimationFrame(loop);
window.WALK={go:r=>scrollTo({top:walk.offsetTop+r/(N-1)*(walk.offsetHeight-H),behavior:'instant'})};

street.addEventListener('click',e=>{const m=e.target.closest('#marquee'),l=e.target.closest('#led');if(m){bump++;last=-1;return}
 const w=e.target.closest('.w');if(w){w.tap=!w.on;last=-1}});

/* doors */
const cards=$$('.door-card');
cards.forEach(c=>{const b=$('.doorway',c)||c.querySelector('.doorway');b.onclick=()=>{const o=c.classList.toggle('open');b.setAttribute('aria-pressed',o)}});
const openAll=()=>cards.forEach((c,i)=>setTimeout(()=>{c.classList.add('open');c.querySelector('.doorway').setAttribute('aria-pressed','true')},still?0:250+i*260));
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();openAll()}},{threshold:.35}).observe(cards[0]);

/* the building of 165 */
const tower=$('#tower'),tint=['#ffc245','#ffd98a','#ff9f45','#ffe9b8','#8fe3b5'];
SPEAKERS.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',s[0]+', '+s[1]);b.style.setProperty('--c',tint[(i*7)%5]);b.tabIndex=i?-1:0;tower.append(b)});
const tw=[...tower.children];let now=tw[0];
function show(b){now.classList.remove('now');now.tabIndex=-1;now=b;b.tabIndex=0;b.classList.add('on','now');const s=SPEAKERS[tw.indexOf(b)];$('#who').innerHTML='';const a=document.createElement('strong'),c=document.createElement('span');a.textContent=s[0];c.textContent=s[1];$('#who').append(a,c)}
tower.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b)});
tower.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'){const b=e.target.closest('button');if(b)show(b)}});
tower.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1,ArrowDown:11,ArrowUp:-11}[e.key];if(!d)return;e.preventDefault();const b=tw[tw.indexOf(now)+d];if(b){show(b);b.focus()}});
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();show(tw[SPEAKERS.findIndex(s=>s[0]==='Aarti Tandon')]);tw.forEach((b,i)=>setTimeout(()=>b.classList.add('on'),still?0:((i*67)%165)*13))}},{threshold:.15}).observe(tower);

/* bios */
const BIO=[
["Aarti Tandon is a lawyer, filmmaker and city builder. She is CEO of Tomorrow.City USA and Citizen Eight, and Co-CEO of Banyan and Bay."],
["Aarti Tandon has worked where entertainment, technology and justice meet for two decades. She is CEO of Tomorrow.City USA, the American flagship of Smart City Expo World Congress, and of the advisory firm Citizen Eight.","In 2008 she helped secure a presidential commutation for a client serving a 14-year federal sentence. She is a producer of Catching the Sun (Netflix) and an Aspen Institute Civil Society Fellow."],
["Aarti Tandon is a lawyer, filmmaker and event producer who has worked where entertainment, technology and justice meet for two decades. She is CEO of Tomorrow.City USA and Citizen Eight, and Co-CEO of Banyan and Bay.","She began as a technology lawyer, then spent a decade in entertainment representing Grammy-nominated artists and filmmakers, and oversaw tours for Bollywood stars. In 2008 she helped secure a presidential commutation for a client serving a 14-year federal sentence, one of 11 granted during President George W. Bush's eight years in office.","Her film credits include OG* and Catching the Sun, executive produced by Leonardo DiCaprio, as well as The Uncondemned and Survivors Guide to Prison. She holds degrees from Emory University and Cardozo School of Law, where she received the Jacob Burns Medal, and is an Aspen Institute Civil Society Fellow. She lives in New York City."]];
const tabs=$$('.tabs button');let bi=0;
function bio(i){bi=i;tabs.forEach((t,k)=>{t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1});const el=$('#bio');el.setAttribute('aria-labelledby','t'+i);el.innerHTML='';BIO[i].forEach(t=>{const p=document.createElement('p');p.textContent=t;el.append(p)});$('#copy').textContent='Copy this bio'}
tabs.forEach((t,i)=>{t.onclick=()=>bio(i);t.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const k=(i+d+3)%3;bio(k);tabs[k].focus()}}});bio(0);
$('#copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(BIO[bi].join('\n\n'))}catch(e){ok=false}$('#copy').textContent=ok?'Copied':'Select the text to copy it'};

/* hello */
const ASK=[['invite you to speak','Speaking'],['talk about my city','Cities'],['work on a film','Film'],['furnish a space','Banyan and Bay'],['just say hello','Hello']];
const LINES=['Our event, the date and the audience','My city, and what we are trying to fix','The film, and where it stands','The space, the size and the opening date','Hello, Aarti'];
$('#note').onsubmit=e=>{e.preventDefault();$('#reply').textContent='This is a concept, so nothing was sent. On the finished site this note reaches Aarti, sorted by reason.'};
ASK.forEach((a,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked','false');b.textContent=a[0]+'.';b.onclick=()=>{$$('#pick button').forEach(x=>x.setAttribute('aria-checked',x===b));$('#note').hidden=false;$('#msg').placeholder=LINES[i];$('#reply').textContent=''};$('#pick').append(b)});
})();
