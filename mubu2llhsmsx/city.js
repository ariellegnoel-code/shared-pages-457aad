/* The street, drawn in code. Each building is its own small SVG with the ground at the bottom edge. */
(function(){
const r=(x,y,w,h,f,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${x2}/>`;
const p=(d,f,x2='')=>`<path d="${d}" fill="${f}" ${x2}/>`;
const c=(x,y,q,f,x2='')=>`<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${x2}/>`;
const win=(x,y,w,h,t,on)=>`<rect class="w" x="${x}" y="${y}" width="${w}" height="${h}" data-t="${t}"${on?` style="--on:${on}"`:''}/>`;
const ogee=(cx,b,hw,h)=>`M${cx-hw} ${b}V${b-h*.55}C${cx-hw} ${b-h*.86} ${cx-hw*.28} ${b-h*.84} ${cx} ${b-h}C${cx+hw*.28} ${b-h*.84} ${cx+hw} ${b-h*.86} ${cx+hw} ${b-h*.55}V${b}Z`;
const svg=(w,h,s,off)=>`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="--off:${off}">${s}</svg>`;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

const B=[];

/* 0. Her house: one window is on, and she is home */
(()=>{let s='';
 s+=r(20,44,340,516,'#27307e')+r(8,24,364,24,'#4150b4')+r(20,48,340,8,'#1b2264');
 [44,113,217,286].forEach((x,i)=>s+=win(x,76,50,72,.5+i*.12));
 [[34,206],[34,300],[300,206],[300,300]].forEach((a,i)=>s+=win(a[0],a[1],46,68,.55+i*.1));
 s+=p('M92 424V262C92 196 134 166 190 166S288 196 288 262V424Z','#4150b4');
 s+=`<clipPath id="bay"><path d="M102 414V264C102 204 140 176 190 176S278 204 278 264V414Z"/></clipPath><g clip-path="url(#bay)">${r(102,176,176,240,'#ffc245')}<image href="assets/aarti.webp" x="68" y="192" width="238" height="245"/></g>`;
 s+=r(84,414,212,14,'#6a78d8');
 s+=r(60,448,72,112,'#151b55')+r(68,456,56,104,'#e23b36')+c(114,512,4,'#ffc245')+r(50,548,92,12,'#6a78d8');
 [162,222,282].forEach((x,i)=>s+=win(x,452,46,76,.45+i*.1));
 B.push({w:380,h:560,s:svg(380,560,s,'#151b55')});})();

/* 1. Courthouse: eleven windows above the door */
(()=>{let s='';
 s+=r(56,286,328,214,'#232a78')+p('M28 246L220 128L412 246Z','#6671cf')+p('M78 232L220 146L362 232Z','#4b56b6');
 s+=`<g stroke="#ffc245" stroke-width="5" fill="none"><path d="M220 168V222M190 180H250M198 222H242"/></g><g fill="#ffc245"><path d="M174 206H206A16 14 0 0 1 174 206ZM234 206H266A16 14 0 0 1 234 206Z"/></g><path d="M190 180L176 206M190 180L204 206M250 180L236 206M250 180L264 206" stroke="#ffc245" stroke-width="2"/>`;
 s+=r(28,246,384,58,'#4b56b6')+r(28,246,384,8,'#8791e6');
 for(let i=0;i<11;i++) s+=win(42+i*33,262,24,32,(.3+i*.045).toFixed(3),i==10?'#ff5a45':'#ffc245');
 s+=r(180,344,80,156,'#10154a')+`<g class="beam"><path d="M182 500H258L330 540H110Z" fill="#ffc245" opacity=".55"/>${r(186,350,68,150,'#ffe3a1')}</g>`;
 [66,124,284,342].forEach(x=>{s+=r(x-4,304,40,12,'#8791e6')+r(x,316,32,172,'#6671cf')+r(x+5,316,5,172,'#8791e6')+r(x-6,488,44,12,'#8791e6')});
 s+=r(36,500,368,14,'#8791e6')+r(20,514,400,14,'#6671cf')+r(4,528,432,12,'#4b56b6');
 B.push({w:440,h:540,s:svg(440,540,s,'#0f1444')});})();

/* 2. Music palace: an ogee stage, and the tour bus rolls in */
(()=>{let s='';const dome=(x,y,q,f)=>p(`M${x-q} ${y}C${x-q*1.35} ${y-q*.9} ${x-q*.3} ${y-q*1.1} ${x} ${y-q*1.9}C${x+q*.3} ${y-q*1.1} ${x+q*1.35} ${y-q*.9} ${x+q} ${y}Z`,f)+r(x-1.5,y-q*2.35,3,q*.5,'#ffc245')+c(x,y-q*2.4,4,'#ffc245');
 s+=r(16,190,62,360,'#8d2b86')+r(362,190,62,360,'#8d2b86')+dome(47,186,30,'#1fb5ad')+dome(393,186,30,'#1fb5ad')+r(10,184,74,12,'#ff8f3f')+r(356,184,74,12,'#ff8f3f');
 s+=r(70,160,300,390,'#73206f')+dome(220,150,62,'#e0387f')+r(60,148,320,16,'#ff8f3f');
 for(let i=0;i<13;i++) s+=`<circle class="w" cx="${76+i*24}" cy="156" r="5" data-t="${(.25+i*.02).toFixed(2)}" style="--on:#fff3c4"/>`;
 [[228,'#3a0d3b'],[330,0]].forEach(()=>{});
 [0,1,2,3].forEach(i=>{s+=`<path class="w" d="${ogee(47,250+i*72,16,48)}" data-t="${.3+i*.1}"/><path class="w" d="${ogee(393,250+i*72,16,48)}" data-t="${.35+i*.1}"/>`});
 const cols=['#1fb5ad','#ff8f3f','#e0387f','#ffc245','#fff3c4'];
 cols.forEach((k,i)=>s+=`<path class="w" d="${ogee(220,550,132-i*25,350-i*58)}" data-t="${(.3+i*.09).toFixed(2)}" style="--on:${k};--off:${['#4f1350','#43104a','#380c42','#2d093a','#220632'][i]}"/>`);
 s+=`<g id="bus">${r(0,0,214,84,'#1fb5ad','rx="12"')}${r(0,54,214,10,'#ffc245')}${[14,54,94,134].map(x=>r(x,14,32,28,'#fff3c4','rx="3"')).join('')}${r(176,14,30,40,'#fff3c4','rx="4"')}${c(44,84,15,'#1b0826')}${c(44,84,6,'#fff')}${c(168,84,15,'#1b0826')}${c(168,84,6,'#fff')}</g>`;
 B.push({w:440,h:550,s:svg(440,550,s,'#42103f')});})();

/* 3. Cinema: the marquee changes its own letters */
(()=>{let s='';
 s+=`<linearGradient id="rg" x1="1" x2="0" y1="0" y2="0"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient><path class="ray" d="M118 70L-330 -330L-150 -400Z" fill="url(#rg)"/>`;
 s+=r(20,92,330,468,'#6e1f4f')+r(20,92,330,14,'#a83268')+r(92,50,56,42,'#a83268')+c(120,71,13,'#fff3c4');
 for(let j=0;j<2;j++)for(let i=0;i<5;i++) s+=win(42+i*58,132+j*84,38,58,(.3+((i*3+j*2)%7)*.06).toFixed(2));
 s+=r(352,20,70,300,'#e23b36')+r(346,14,82,312,'none','stroke="#ffc245" stroke-width="5"');
 'FILM'.split('').forEach((l,i)=>s+=`<text x="387" y="${86+i*70}" font-size="66" font-weight="800" fill="#fff" text-anchor="middle">${l}</text>`);
 s+=r(0,310,440,122,'#a83268')+`<g id="marquee" cursor="pointer">${r(12,322,416,98,'#fff3dc')}<text id="m1" x="220" y="364" font-size="42" font-weight="800" text-anchor="middle" fill="#15163a">CATCHING</text><text id="m2" x="220" y="404" font-size="42" font-weight="800" text-anchor="middle" fill="#15163a">THE SUN</text></g>`;
 for(let i=0;i<19;i++) s+=`<circle class="w" cx="${14+i*23}" cy="436" r="5" data-t="${(.2+i*.012).toFixed(3)}" style="--on:#ffe08a"/>`;
 s+=r(46,452,64,90,'#fff3dc')+r(52,458,52,78,'#1fb5ad')+c(78,490,17,'#ffc245')+r(260,452,64,90,'#fff3dc')+r(266,458,52,78,'#e23b36')+p('M276 528L292 476L308 528Z','#15163a');
 s+=r(128,450,114,110,'#3b0d2b')+win(136,458,46,102,.3)+win(188,458,46,102,.34);
 B.push({w:440,h:560,s:svg(440,560,s,'#3b0d2b')});})();

/* 4. The studio: the front wall is a screen */
(()=>{let s='';
 s+=r(20,40,380,540,'#4a2aa8')+r(20,40,380,14,'#7a55e0')+r(200,0,6,40,'#7a55e0')+c(203,0,8,'#ff5a8a');
 s+=r(40,72,340,388,'#1d0f52')+'<g id="led">';
 for(let y=0;y<13;y++)for(let x=0;x<12;x++) s+=`<rect x="${50+x*27}" y="${84+y*28.6}" width="22" height="23" fill="#2c1a70"/>`;
 s+='</g>'+r(170,484,80,96,'#1d0f52')+win(176,490,32,90,.3)+win(212,490,32,90,.34);
 [40,100,268,328].forEach((x,i)=>s+=win(x,490,46,60,.25+i*.06));
 B.push({w:420,h:580,s:svg(420,580,s,'#1d0f52')});})();

/* 5. The hall: it fills with people */
(()=>{let s='';const palm=(x,h)=>{let t=p(`M${x-5} 500C${x-4} ${500-h*.5} ${x+2} ${500-h*.8} ${x} ${500-h}H${x+7}C${x+10} ${500-h*.7} ${x+4} ${500-h*.4} ${x+7} 500Z`,'#5a2c4f');[-150,-115,-65,-30,5,175].forEach(a=>t+=`<path transform="translate(${x+3} ${500-h}) rotate(${a})" d="M0 0C26 -16 54 -12 76 12C50 0 24 4 0 0Z" fill="#157a5c"/>`);return t};
 s+=p('M0 196C120 118 320 118 440 196V224H0Z','#1fa37a')+r(14,224,412,276,'#0f5c46')+r(24,232,392,262,'#ffd58a');
 s+=r(24,312,392,7,'#0f5c46')+r(24,400,392,7,'#0f5c46')+`<text x="220" y="203" font-size="31" font-weight="800" text-anchor="middle" fill="#fff">TOMORROW.CITY USA</text>`;
 const cs=['#e23b36','#27307e','#157a5c','#e0387f','#7a3f1d','#1fb5ad','#ff7a2f','#5a2c8f'];let k=0;
 [312,400,494].forEach((y,row)=>{for(let i=0;i<13;i++){const x=42+i*29.6,h=44+rnd()*16,t=(.18+rnd()*.4).toFixed(3),col=cs[Math.floor(rnd()*8)];s+=`<g class="body" data-t="${t}" data-y="${k++}"><path d="M${x-11} ${y}V${y-h+24}C${x-11} ${y-h+8} ${x+11} ${y-h+8} ${x+11} ${y-h+24}V${y}Z" fill="${col}"/><circle cx="${x}" cy="${y-h+4}" r="8.5" fill="${['#5a3320','#8a5434','#c98d63','#f0c39b'][Math.floor(rnd()*4)]}"/></g>`}});
 [122,220,318].forEach(x=>s+=r(x-2.5,224,5,270,'#0f5c46'));
 s+=palm(-34,300)+palm(470,250);
 B.push({w:440,h:500,s:svg(440,500,s,'#0f5c46')});})();

/* 6. Hotel and banyan: a sofa on its way up */
(()=>{let s='';
 s+=r(150,40,280,520,'#fff3dc')+r(140,26,300,18,'#c26a3a')+r(150,44,280,8,'#eed9b4');
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){if(i==0&&j==1)continue;const x=186+i*80,y=78+j*100;s+=win(x,y,50,62,(.35+((i+j*2)%5)*.07).toFixed(2),'#ffb347')+r(x-8,y+50,66,5,'#8a5a34')+[0,1,2,3,4].map(n=>r(x-6+n*15,y+52,3,20,'#8a5a34')).join('')+r(x-8,y+70,66,6,'#8a5a34')}
 s+=r(178,172,66,84,'#6b4023')+r(182,176,58,76,'#ffd58a');
 s+=`<path id="rope" d="M210 0V300" stroke="#15163a" stroke-width="2.5"/><path d="M204 30V-14H250" stroke="#15163a" stroke-width="7" fill="none"/>`;
 s+=`<g id="sofa"><path d="M-30 0V-12L0 -40L30 -12V0" stroke="#15163a" stroke-width="2" fill="none"/>${r(-34,0,68,26,'#e23b36','rx="9"')}${r(-42,10,16,30,'#b92a27','rx="7"')}${r(26,10,16,30,'#b92a27','rx="7"')}${r(-28,22,56,16,'#ff6a5e','rx="5"')}</g>`;
 s+=r(262,478,76,82,'#6b4023')+win(268,484,30,76,.3)+win(302,484,30,76,.3)+p('M244 478H356L340 450H260Z','#e23b36')+p('M266 478L274 450H290L288 478ZM312 478L310 450H326L334 478Z','#fff');
 const roots=[];for(let i=0;i<11;i++){const x=-70+i*25;roots.push(`<path d="M${x} ${262+((i*37)%50)}C${x+6} 380 ${x-6} 460 ${x+3} 560" stroke="#7a4a2a" stroke-width="${3+(i%3)*2}" fill="none"/>`)}
 s+=roots.join('')+p('M22 560C40 470 30 400 8 330H92C72 400 66 480 96 560Z','#8a5a34');
 [[-60,270,66],[10,220,84],[96,236,74],[154,290,48],[-104,300,42],[46,290,70]].forEach((a,i)=>s+=c(a[0],a[1],a[2],i%2?'#2f8f5a':'#23774a'));
 [[-70,240,26],[30,180,30],[104,206,24]].forEach(a=>s+=c(a[0],a[1],a[2],'#57b06f'));
 B.push({w:440,h:560,s:svg(440,560,s,'#a86a3c')});})();

/* 7. Morning: low roofs so she can rise behind them */
(()=>{let s='';const cols=['#e23b36','#27307e','#1fa37a','#8a5a34','#e0387f','#5a2c8f'];
 for(let i=0;i<9;i++){const x=i*110-90,h=52+((i*53)%44),f=cols[i%6];s+=r(x,150-h,104,h,f)+p(`M${x-6} ${150-h}L${x+52} ${150-h-30}L${x+110} ${150-h}Z`,'#fff3dc');for(let n=0;n<3;n++)s+=win(x+12+n*30,150-h+14,20,26,.1,'#ffe08a')}
 B.push({w:800,h:150,s:svg(800,150,s,'#15163a')});})();

/* small things between the stops */
const F=[];const pal=[['#1d2568','#3b47a5','#11174a'],['#33206e','#5b3aa6','#1b1048'],['#4f1c60','#8a3186','#2a0c38'],['#5b2259','#a03f74','#300f33'],['#3d3a90','#6a62cc','#201c5c'],['#1b6a5c','#35a085','#0d3f37'],['#c2683f','#ffe3b8','#7a3a20']];
pal.forEach((k,i)=>{let s='';const hs=[170+((i*61)%70),120+((i*43)%50),210-((i*37)%70)];
 hs.forEach((h,j)=>{const x=40+j*118;s+=r(x,300-h,110,h,k[0])+(j%2?p(`M${x-8} ${300-h}L${x+55} ${300-h-38}L${x+118} ${300-h}Z`,k[1]):r(x-5,300-h-8,120,12,k[1]));
  for(let y=300-h+20;y<250;y+=46)for(let n=0;n<3;n++)s+=win(x+13+n*32,y,20,28,((n*7+j*3+y)%10/12+.12).toFixed(2))});
 s+=r(10,150,7,150,k[1])+c(13.5,142,13,'#ffe08a')+r(424,150,7,150,k[1])+c(427.5,142,13,'#ffe08a');
 F.push({w:440,h:300,s:svg(440,300,s,k[2])})});

/* skylines behind */
function skyline(w,min,max,bw,glow,clear){let d='',g='',x=-400;while(x<w){const q=bw*(.55+rnd()),h=min+rnd()*(max-min),k=rnd();
 d+=k<.16?`M${x} 1000V${1000-h}L${x+q/2} ${1000-h-q*.6}L${x+q} ${1000-h}V1000Z`:k<.24?`M${x} 1000V${1000-h}A${q/2} ${q/2} 0 0 1 ${x+q} ${1000-h}V1000Z`:`M${x} 1000V${1000-h}H${x+q}V1000Z`;
 if(k>.8)d+=`M${x+q/2-2} ${1000-h}V${1000-h-46}H${x+q/2+2}V${1000-h}Z`;
 for(let n=0;n<glow;n++)if(rnd()<.5&&x>clear&&h<(min+max)/1.75)g+=`<rect class="glow" x="${(x+8+rnd()*(q-22)).toFixed(0)}" y="${(1000-h+14+rnd()*(h-170)).toFixed(0)}" width="6" height="9"/>`;
 x+=q+(rnd()<.3?rnd()*26:0)}
 return `<svg viewBox="0 0 ${w} 1000" width="${w}" height="1000"><path d="${d}"/>${g}</svg>`}
window.CITY={B,F,far:skyline(6400,250,560,86,3,260),mid:skyline(10800,170,360,120,2,430)};
})();
