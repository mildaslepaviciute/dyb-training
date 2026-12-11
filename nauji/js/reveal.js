// DYB Training – vidiniai puslapiai: blokai (.rv) atsiranda slenkant.
// Veikia tik kai <html> turi „rv-on“ (galvoje įjungiama, jei lankytojas neprašo mažiau judesio).
(function () {
  'use strict';

  var root = document.documentElement;
  if (!root.classList.contains('rv-on')) return;

  var items = document.querySelectorAll('.rv');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      el.classList.add('is-in');
      io.unobserve(el);
      // atsiradimui pasibaigus – greiti užvedimo efektai be eilės vėlavimo
      setTimeout(function () { el.classList.add('rv-done'); }, 1300);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  items.forEach(function (el) { io.observe(el); });
})();
