// The two forms: a conversation, and case studies and updates. Both go to Netlify Forms, which emails the Goshen inbox.
(function(){
const FAIL='That did not send. Please try again in a few minutes.';
const wire=(form,kind,done)=>{if(!form)return;const said=form.querySelector('[role=status]'),btn=form.querySelector('.btn'),label=btn.textContent;let sending=false;
 const say=(t,bad)=>{said.textContent=t;said.classList.toggle('bad',!!bad)},box=[...form.querySelectorAll('input[required]')];
 box.forEach(x=>{x.addEventListener('invalid',()=>x.setAttribute('aria-invalid',true));x.addEventListener('input',()=>x.validity.valid&&x.removeAttribute('aria-invalid'))});
 form.addEventListener('input',()=>said.classList.contains('bad')&&say(''));
 form.addEventListener('submit',async e=>{e.preventDefault();if(sending)return;const f=new FormData(form),one=k=>String(f.get(k)||'').replace(/\s+/g,' ').trim();
  if(kind==='updates'){const w=f.getAll('topics');if(!w.length){say('Please choose at least one.',true);form.querySelector('[name=topics]').focus();return}f.delete('topics');f.set('wants',w.join(', '));f.set('subject','Website sign-up: '+w.join(', '))}
  else f.set('subject','Website inquiry: '+one('name')+(one('org')?', '+one('org'):''));
  sending=true;btn.setAttribute('aria-disabled','true');btn.textContent='Sending';say('');
  const stop=new AbortController(),t=setTimeout(()=>stop.abort(),25000);
  try{const r=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(f).toString(),signal:stop.signal});
   if(r.ok){form.reset();say(done)}else say(FAIL,true)}
  catch(err){say(FAIL,true)}
  clearTimeout(t);sending=false;btn.removeAttribute('aria-disabled');btn.textContent=label})};
wire(document.querySelector('#talk form'),'inquiry','Thank you. We have your note and will reply by email.');
wire(document.querySelector('#news form'),'updates','Thank you. You are on the list.');
})();
