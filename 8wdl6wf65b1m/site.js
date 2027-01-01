/* microdot. site: shared nav, footer and content lists.
   To change a world, a price or a nav link, edit the lists below. */
const SITE={
  nav:[["index.html","Home"],["worlds.html","Experience Worlds"],["sphere.html","Sphere",true],["compass-xr.html","Compass XR"],["reels.html","Reels"]],
  email:"michael.noel@compassdx.com"
};
const SPHERE_WORLDS=[
 {name:"Capital Bloom",tex:"assets/sphere-capital-bloom.webp",img:"assets/capital-bloom.webp",c:[52,52,34],blurb:"Cherry blossoms over the Tidal Basin gather into your logo.",k:"Spring 2027"},
 {name:"Orbit",tex:"assets/sphere-orbit.webp",img:"assets/orbit.webp",c:[50,54,32],blurb:"Earth from orbit, your logo as a constellation.",k:"Aerospace & tech"},
 {name:"Living Logo",tex:"assets/sphere-living-logo.webp",img:"assets/living-logo.webp",c:[51,46,30],blurb:"Your logo built from millions of particles.",k:"Launches & booths"},
 {name:"Monument Light",tex:"assets/sphere-monument-light.webp",img:"assets/monument-light.webp",c:[50,48,34],blurb:"DC at night, your logo rising from the reflecting pool.",k:"Galas"},
 {name:"Bioluminescence",tex:"assets/sphere-bioluminescence.webp",img:"assets/sphere-bioluminescence-reef-atrium.webp",c:[50,42,46],blurb:"A glowing reef and drifting jellyfish.",k:"Signature"},
 {name:"Liquid Light",tex:"assets/sphere-liquid-light.webp",img:"assets/sphere-liquid-light-jellyfish-atrium.webp",c:[50,48,46],blurb:"Ribbons of living color.",k:"Signature"}
];
const PACKAGES=[
 {id:"Hero",price:"$11,500",unit:"per day",for:"Lobbies, receptions and booths",img:"assets/sphere-bioluminescence-reef-atrium.webp",items:["One 5 ft LED sphere","Your logo inside a microdot. world","Loops all day","Delivery, setup, technician and teardown"]},
 {id:"Live",price:"$22,500",unit:"per day",for:"Launches, kickoffs and parties",img:"assets/sphere-live-performer-bioluminescence.webp",items:["Everything in Hero","A world built for your event","A live set where the music drives the visuals","A program that follows your run of show"]},
 {id:"World",price:"$45,000",unit:"per event",for:"Galas and main stages",img:"assets/sphere-world-with-led-floor.webp",items:["Everything in Live","A reactive LED floor or wall","The scene fills the whole room","Full production planning with your team"]}
];

(function(){
  const here=location.pathname.split('/').pop()||'index.html';
  const links=SITE.nav.map(([h,t,n])=>`<li><a href="${h}" class="${h===here?'on':''} ${n?'new':''}">${t}</a></li>`).join('');
  document.body.insertAdjacentHTML('afterbegin',`<header class="nav" id="nav"><a class="mark" href="index.html">microd<i>o</i>t.</a><ul>${links}<li class="mp"><a href="partner.html">Partner</a></li></ul><a class="btn" href="partner.html">Partner</a><button class="burger" aria-label="Menu" onclick="document.getElementById('nav').classList.toggle('open')"><span></span><span></span><span></span></button></header>`);
  document.body.insertAdjacentHTML('beforeend',`<section class="signup" id="signup"><div><div class="eyebrow">Stay in the loop</div><h2 class="display">Be first to new worlds.</h2><p>New worlds, tour dates and early booking windows for the microdot. Sphere. A few emails a season, never more.</p></div><form name="signup" data-netlify="true" onsubmit="return joinList(this)"><input name="name" placeholder="Name"><input name="email" type="email" required placeholder="Email"><select name="interest"><option value="">I'm interested in…</option><option>Corporate events &amp; brands</option><option>Hotels &amp; resorts</option><option>Festivals</option><option>Churches</option><option>Museums &amp; cultural institutions</option><option>Private events</option><option>Just the shows</option></select><button class="btn cy" type="submit">Sign up</button></form></section><footer><a class="mark" href="index.html">microd<i>o</i>t.</a><nav>${SITE.nav.map(([h,t])=>`<a href="${h}">${t}</a>`).join('')}<a href="partner.html">Partner</a></nav><span>microdot. by Compass XR Studios · Washington, DC · Los Angeles</span></footer><div class="toast" id="toast"></div>`);
  const nav=document.getElementById('nav');addEventListener('scroll',()=>nav.classList.toggle('solid',scrollY>60));
  const reveal=()=>document.querySelectorAll('.reveal:not(.in-view)').forEach(el=>{if(el.getBoundingClientRect().top<innerHeight*0.92)el.classList.add('in-view')});
  addEventListener('scroll',reveal,{passive:true});addEventListener('load',reveal);setTimeout(reveal,150);
})();
function joinList(f){const d=Object.fromEntries(new FormData(f));const body=new URLSearchParams({'form-name':'signup',...d}).toString();
fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body}).catch(()=>{});
f.reset();toast('You are on the list. Thank you, '+(d.name||'friend')+'.');return false}
function sendForm(f,msg){fetch('/',{method:'POST',body:new FormData(f)}).catch(()=>{});f.reset();toast(msg);return false}
function toast(t){const e=document.getElementById('toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),3200)}

/* videos below the first screen start when they come near, and rest when they leave */
(function(){const v=document.querySelectorAll('video[data-near]');if(!v.length)return;const go=e=>{e.preload='auto';e.play().catch(()=>{})};if(!('IntersectionObserver' in window)){v.forEach(go);return}
const o=new IntersectionObserver(l=>l.forEach(x=>x.isIntersecting?go(x.target):x.target.pause()),{rootMargin:'500px 0px'});v.forEach(e=>o.observe(e))})();
