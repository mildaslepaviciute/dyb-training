// DYB Training – užklausos formos maketas: kol nėra serverio pusės, forma niekur nesiunčiama
// (naršyklė vis tiek patikrina privalomus laukus).
(function () {
  'use strict';
  document.querySelectorAll('form[data-demo-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) { e.preventDefault(); });
  });
})();
