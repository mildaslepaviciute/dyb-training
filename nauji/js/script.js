// DYB Training – pradžios puslapio elgsena
(function () {
  'use strict';

  // Didelio fono logotipo paralaksas: juda lėčiau nei turinys.
  var layers = document.querySelectorAll('.plx');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ticking = false;

  function update() {
    ticking = false;
    var vh = window.innerHeight || 800;
    layers.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      var d = (r.top + r.height / 2 - vh / 2) * -0.22;
      el.style.transform = 'translate3d(0,' + Math.max(-260, Math.min(260, d)).toFixed(1) + 'px,0)';
    });
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }

  if (layers.length && !reduce) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  // Mobilus meniu: užsidaro paspaudus nuorodą arba šalia jo.
  var menu = document.querySelector('.mm');
  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) menu.removeAttribute('open');
    });
    document.addEventListener('click', function (e) {
      if (menu.hasAttribute('open') && !menu.contains(e.target)) menu.removeAttribute('open');
    });
  }
})();
