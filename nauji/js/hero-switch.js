// DYB Training – LAIKINAS vidinių puslapių hero palyginimas. Žr. css/hero-switch.css.
// Kraunamas <head> dalyje, kad pasirinktas variantas būtų uždėtas prieš pirmą piešimą (be mirgėjimo).
// Pasirinkimas saugomas localStorage (galioja visiems vidiniams puslapiams),
// nuoroda su ?hero=be-foto arba ?hero=foto atidaro konkretų variantą.
(() => {
  const KEY = 'dyb-hero';
  const VARIANTS = { foto: 'Su nuotrauka', 'be-foto': 'Be nuotraukos' };
  const root = document.documentElement;

  let current = 'foto';
  try {
    const fromUrl = new URLSearchParams(location.search).get('hero');
    const saved = localStorage.getItem(KEY);
    if (Object.hasOwn(VARIANTS, fromUrl || "")) current = fromUrl;
    else if (Object.hasOwn(VARIANTS, saved || "")) current = saved;
  } catch (e) { /* privatus režimas */ }
  root.setAttribute('data-hero', current);

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.querySelector('.pg-hero')) return;

    const box = document.createElement('div');
    box.className = 'hero-switch';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Hero versija');
    box.innerHTML = '<span class="hero-switch__label">Hero</span>' +
      Object.keys(VARIANTS).map((v) => `<button type="button" data-variant="${v}">${VARIANTS[v]}</button>`).join('');
    document.body.appendChild(box);

    const buttons = [...box.querySelectorAll('button')];
    const apply = (v) => {
      root.setAttribute('data-hero', v);
      buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.variant === v ? 'true' : 'false'));
      try { localStorage.setItem(KEY, v); } catch (e) { /* privatus režimas */ }
    };
    buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.variant)));
    apply(current);
  });
})();
