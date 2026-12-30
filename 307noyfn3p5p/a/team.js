(function(){
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,E='cubic-bezier(.2,.75,.2,1)',btns=[...document.querySelectorAll('.who button')],bio=b=>document.getElementById(b.getAttribute('aria-controls'));
const row=b=>Math.round(b.getBoundingClientRect().top+scrollY);
function shut(b,fast){const p=bio(b);b.setAttribute('aria-expanded',false);p.getAnimations().forEach(a=>a.cancel());if(calm||fast){p.hidden=true;return}
 const h=p.offsetHeight;p.animate([{height:h+'px',opacity:1},{height:'0px',opacity:0}],{duration:420,easing:E}).onfinish=()=>p.hidden=true}
function open(b){const p=bio(b),was=btns.find(x=>x!==b&&x.getAttribute('aria-expanded')==='true'),top=b.getBoundingClientRect().top;let from=0;
 if(was){const same=row(was)===row(b);if(same)from=bio(was).offsetHeight;shut(was,true);scrollBy(0,b.getBoundingClientRect().top-top)}
 b.setAttribute('aria-expanded',true);p.getAnimations().forEach(a=>a.cancel());p.hidden=false;const r=p.firstElementChild.getBoundingClientRect(),f=b.querySelector('.face').getBoundingClientRect();p.style.setProperty('--nx',f.left+f.width/2-r.left+'px');
 const h=p.offsetHeight;if(!calm){p.animate([{height:from+'px'},{height:h+'px'}],{duration:620,easing:E});p.querySelectorAll('.hd2,.ld,.more,.shut').forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:600,delay:120+i*80,easing:E,fill:'backwards'}))}
 // bring the portrait and the start of the bio into view together, only when the bio would open off screen
 const y=b.getBoundingClientRect(),need=p.getBoundingClientRect().top+Math.min(h,innerHeight*.55)-innerHeight;if(need>0)scrollBy({top:Math.min(need,y.top-84),behavior:calm?'auto':'smooth'})}
document.querySelectorAll('.who .tap').forEach((b,i)=>b.style.setProperty('--i',i<3?i:i-3));
btns.forEach(b=>{b.onclick=()=>b.getAttribute('aria-expanded')==='true'?shut(b):open(b);bio(b).querySelector('.shut').onclick=()=>{shut(b);b.focus({preventScroll:true});const t=b.getBoundingClientRect().top;if(t<84)scrollBy({top:t-84,behavior:calm?'auto':'smooth'})}});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;const b=btns.find(x=>x.getAttribute('aria-expanded')==='true');if(b){shut(b);if(bio(b).contains(document.activeElement))b.focus()}});
addEventListener('resize',()=>{const b=btns.find(x=>x.getAttribute('aria-expanded')==='true');if(b){const r=bio(b).firstElementChild.getBoundingClientRect(),f=b.querySelector('.face').getBoundingClientRect();bio(b).style.setProperty('--nx',f.left+f.width/2-r.left+'px')}});
// the dot rings open out around each portrait the first time the row is seen
if(!calm&&'IntersectionObserver'in window&&!/[?&]shot/.test(location.search)){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){o.unobserve(e.target);e.target.classList.add('rise');requestAnimationFrame(()=>requestAnimationFrame(()=>e.target.classList.remove('wait')));setTimeout(()=>e.target.classList.remove('rise'),2400)}}),{threshold:.15});document.querySelectorAll('.team').forEach(t=>{t.classList.add('wait');o.observe(t)})}
// the network logos wait until they are reached, then rise in from left to right, once
const lg=document.querySelector('.lg');if(lg&&!calm&&'IntersectionObserver'in window&&!/[?&]shot/.test(location.search)){const io=new IntersectionObserver(es=>{const cols=getComputedStyle(lg).gridTemplateColumns.split(' ').length;es.forEach(x=>{if(!x.isIntersecting)return;x.target.style.setProperty('--i',[...lg.children].indexOf(x.target)%cols);x.target.classList.add('in');io.unobserve(x.target)})},{rootMargin:'0px 0px -8% 0px'});lg.classList.add('wait');[...lg.children].forEach(l=>io.observe(l))}
})();
