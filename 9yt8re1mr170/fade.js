/* Each piece fades in slowly, once, as it comes into view. */
(function () {
  var items = document.querySelectorAll('.ease');
  if (!('IntersectionObserver' in window)) { items.forEach(function (e) { e.classList.add('in'); }); return; }
  var watch = new IntersectionObserver(function (seen) {
    seen.forEach(function (s) { if (s.isIntersecting) { s.target.classList.add('in'); watch.unobserve(s.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (e) { watch.observe(e); });
})();
