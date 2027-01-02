// The Inquiries form. On the live site it goes to Netlify Forms; anywhere else it says it is a draft and sends nothing.
(() => {
  const form = document.querySelector('form[name=hello]'); if (!form) return;
  const said = form.querySelector('[role=status]'), button = form.querySelector('button');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!/(^|\.)ariellenoel\.com$/.test(location.hostname)) { said.textContent = 'This is a draft page, so nothing was sent. The form works once the site is live.'; return; }
    button.disabled = true; said.textContent = 'Sending…';
    try {
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)) });
      if (!r.ok) throw r.status;
      form.reset(); said.textContent = 'Thank you. Your note is on its way to Arielle.';
    } catch { said.textContent = 'That did not send. Please try again.'; }
    button.disabled = false;
  });
})();
