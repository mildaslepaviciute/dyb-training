/* DYB Training – „Stovyklos“ puslapis
   1) ?tuscia – parodo būseną „kai stovyklų nėra“ (peržiūrai, kol nėra turinio valdymo);
   2) „Stovyklų akimirkos“ slankiklis: mygtukai, eigos juosta, tempimas pele (telefone – natūralus braukimas);
   3) nuotraukų peržiūra <dialog> lange: ankstesnė / kita (mygtukai, ← →, braukimas), skaitiklis, Esc uždaro. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1) Tuščia būsena ---------- */
  if (/[?&]tuscia\b/.test(location.search)) {
    var list = document.querySelector('.cmp-list');
    var empty = document.querySelector('.cmp-empty');
    if (list && empty) {
      list.hidden = true;
      empty.hidden = false;
    }
  }

  /* ---------- 2) Slankiklis ---------- */
  var slider = document.querySelector('.cmp-slider');
  var track = slider && slider.querySelector('.cmp-slider__track');
  var dragged = false;

  if (track) {
    var progress = slider.querySelector('.cmp-slider__progress');
    var prev = slider.querySelector('.cmp-slider__btn[data-dir="-1"]');
    var next = slider.querySelector('.cmp-slider__btn[data-dir="1"]');

    var update = function () {
      var max = track.scrollWidth - track.clientWidth;
      // juostos ilgis = kiek nuotraukų juostos jau parodyta
      var shown = track.scrollWidth ? (track.scrollLeft + track.clientWidth) / track.scrollWidth : 1;
      progress.style.setProperty('--p', Math.min(1, shown).toFixed(3));
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max - 2;
    };

    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    track.querySelectorAll('img').forEach(function (img) {
      if (!img.complete) img.addEventListener('load', update);
    });
    update();

    [prev, next].forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dir = +btn.getAttribute('data-dir');
        track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' });
      });
    });

    // tempimas pele
    var down = false, startX = 0, startLeft = 0;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true;
      dragged = false;
      startX = e.clientX;
      startLeft = track.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (!dragged && Math.abs(dx) > 6) {
        dragged = true;
        track.classList.add('is-drag');
      }
      if (dragged) track.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false;
      // grąžinus pritraukimą, juosta prisitraukia prie artimiausios nuotraukos
      track.classList.remove('is-drag');
    });
    // po tempimo paspaudimas neatidaro peržiūros
    track.addEventListener('click', function (e) {
      if (dragged) {
        e.preventDefault();
        e.stopPropagation();
        dragged = false;
      }
    }, true);
  }

  /* ---------- 3) Peržiūra ---------- */
  var box = document.querySelector('.cmp-lightbox');
  if (!box || typeof box.showModal !== 'function') return;

  var shots = Array.prototype.slice.call(document.querySelectorAll('.cmp-shot'));
  var img = box.querySelector('.cmp-lightbox__fig img');
  var count = box.querySelector('.cmp-lightbox__count');
  var current = 0;

  var preload = function (n) {
    var s = shots[(n + shots.length) % shots.length];
    if (s) (new Image()).src = s.getAttribute('data-full');
  };

  var show = function (n) {
    current = (n + shots.length) % shots.length;
    var shot = shots[current];
    var thumb = shot.querySelector('img');
    img.classList.add('is-loading');
    img.onload = function () { img.classList.remove('is-loading'); };
    img.src = shot.getAttribute('data-full');
    img.alt = thumb ? thumb.alt : '';
    if (img.complete) img.classList.remove('is-loading');
    count.textContent = (current + 1) + ' / ' + shots.length;
    preload(current + 1);
    preload(current - 1);
  };

  shots.forEach(function (shot, n) {
    shot.addEventListener('click', function () {
      show(n);
      box.showModal();
    });
  });

  box.querySelector('.cmp-lightbox__btn--prev').addEventListener('click', function () { show(current - 1); });
  box.querySelector('.cmp-lightbox__btn--next').addEventListener('click', function () { show(current + 1); });
  box.querySelector('.cmp-lightbox__close').addEventListener('click', function () { box.close(); });

  // paspaudus fone (ne ant nuotraukos ar mygtuko) – uždaryti
  box.addEventListener('click', function (e) {
    if (e.target === box) box.close();
  });

  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
  });

  // braukimas per nuotrauką
  var fig = box.querySelector('.cmp-lightbox__fig');
  var sx = null;
  fig.addEventListener('pointerdown', function (e) { sx = e.clientX; });
  fig.addEventListener('pointerup', function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx;
    sx = null;
    if (Math.abs(dx) > 40) show(dx < 0 ? current + 1 : current - 1);
  });

  // uždarius – juostoje parodoma paskutinė žiūrėta nuotrauka
  box.addEventListener('close', function () {
    var slide = shots[current] && shots[current].parentElement;
    if (slide && track) {
      var left = slide.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft); // juosta pozicionuota (position: relative)
      if (left < track.scrollLeft || left + slide.offsetWidth > track.scrollLeft + track.clientWidth) {
        track.scrollTo({ left: left, behavior: reduce ? 'auto' : 'smooth' });
      }
    }
  });
})();
