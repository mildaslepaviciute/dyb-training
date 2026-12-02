/* =========================================================
   DYB Training – home v2 motion layer
   Runs only when <html> has the "fx" class, which the inline head script adds
   unless the visitor prefers reduced motion. Everything animates transform /
   opacity / clip-path, and scroll work is batched into one rAF per frame.
   ========================================================= */
(function () {

    var root = document.documentElement;
    if (!root.classList.contains('fx')) return;

    var hasIO = 'IntersectionObserver' in window;

    // HERO INTRO – starts once the photo is decoded (or after 1.2s at the latest)

    var heroImg = document.querySelector('.hero__figure');
    var started = false;

    function startIntro() {
        if (started) return;
        started = true;
        requestAnimationFrame(function () { root.classList.add('is-loaded'); });
    }

    // choreography: eyebrow, then the three title lines, then lead text, buttons, ticker
    [['.hero__copy .eyebrow', 0.1], ['.hero__lead', 0.75], ['.hero__actions', 0.9]].forEach(function (d) {
        var el = document.querySelector(d[0]);
        if (el) el.style.transitionDelay = d[1] + 's';
    });
    document.querySelectorAll('.hero__title > span').forEach(function (line, i) {
        line.style.transitionDelay = (0.25 + i * 0.12) + 's';
    });

    if (heroImg && heroImg.decode) {
        heroImg.decode().then(startIntro, startIntro);
    } else {
        window.addEventListener('load', startIntro);
    }
    setTimeout(startIntro, 1200);

    // STATS – count up from 0 when they scroll into view

    function formatNum(n) {
        return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    }

    var counters = [];
    document.querySelectorAll('.stat__n').forEach(function (el) {
        var node = el.firstChild;
        if (!node || node.nodeType !== 3) return;
        var target = parseInt(node.nodeValue.replace(/\D/g, ''), 10);
        if (!target) return;
        counters.push({ el: el, node: node, target: target, started: false });
    });

    // once the web font is in, lock each number's final width (in em, so it scales with the
    // vw-based font size) and only then reset it to 0, so the row doesn't shift while counting
    function prepCounters() {
        counters.forEach(function (c) {
            if (c.started) return;
            var fs = parseFloat(getComputedStyle(c.el).fontSize) || 1;
            c.el.style.minWidth = (c.el.getBoundingClientRect().width / fs).toFixed(3) + 'em';
            c.node.nodeValue = '0';
        });
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(prepCounters);
    else prepCounters();

    function countUp(c) {
        var t0 = null, dur = 1800;
        c.started = true;
        function tick(t) {
            if (t0 === null) t0 = t;
            var p = Math.min((t - t0) / dur, 1);
            var e = 1 - Math.pow(1 - p, 4);
            c.node.nodeValue = formatNum(Math.round(c.target * e));
            if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    }

    if (hasIO) {
        var countIO = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                counters.forEach(function (c) { if (c.el === entry.target) countUp(c); });
                countIO.unobserve(entry.target);
            });
        }, { threshold: 0.6 });
        counters.forEach(function (c) { countIO.observe(c.el); });
    } else {
        counters.forEach(function (c) { c.node.nodeValue = formatNum(c.target); });
    }

    // FOOTER MARK – the big DYB wordmark rises into place

    var mark = document.querySelector('.footer__mark');
    if (mark && hasIO) {
        var markIO = new IntersectionObserver(function (entries) {
            if (!entries[0].isIntersecting) return;
            mark.classList.add('is-in');
            markIO.disconnect();
        }, { threshold: 0.25 });
        markIO.observe(mark);
    } else if (mark) {
        mark.classList.add('is-in');
    }

    // TICKER – drifts on its own, speeds up with scrolling and follows the scroll direction

    var ticker = document.querySelector('.ticker');
    var track = ticker && ticker.querySelector('.ticker__track');
    var tickerOn = !hasIO;
    var hovered = false;
    var x = 0, dir = 1, boost = 0, half = 0, base = 0, speed = 0, last = null, running = false;

    function measure() { half = track.scrollWidth / 2; }

    function loop(t) {
        if (!tickerOn) { running = false; last = null; return; }
        var dt = last === null ? 0 : Math.min((t - last) / 1000, 0.05);
        last = t;
        base = half / 50;                           // same pace as the CSS version: half the track in 50s
        var target = hovered ? 0 : (base + boost) * dir;
        boost *= Math.pow(0.2, dt);                // scroll boost fades out over about a second
        speed += (target - speed) * Math.min(dt * 6, 1);   // ease towards the target, no jumps
        x -= speed * dt;
        if (x <= -half) x += half;
        if (x > 0) x -= half;
        track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
        requestAnimationFrame(loop);
    }

    function kick() {
        if (running || !tickerOn) return;
        running = true;
        requestAnimationFrame(loop);
    }

    if (track) {
        measure();
        window.addEventListener('resize', measure);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
        ticker.addEventListener('mouseenter', function () { hovered = true; });
        ticker.addEventListener('mouseleave', function () { hovered = false; });
        if (hasIO) {
            new IntersectionObserver(function (entries) {
                tickerOn = entries[0].isIntersecting;
                kick();
            }).observe(ticker);
        }
        kick();
    }

    // SCROLL – hero photo parallax, ticker boost, progress line

    var stage = document.querySelector('.hero__stage');
    var hero = document.querySelector('.hero');
    var bar = document.createElement('div');
    bar.className = 'fx-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    var lastY = window.scrollY;
    var queued = false;

    function frame() {
        queued = false;
        var y = window.scrollY;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0).toFixed(4) + ')';
        if (stage && hero && y < hero.offsetHeight) {
            stage.style.transform = 'translate3d(0,' + (y * 0.28).toFixed(1) + 'px,0)';
        }
    }

    window.addEventListener('scroll', function () {
        var y = window.scrollY;
        var dy = y - lastY;
        lastY = y;
        if (dy !== 0) {
            dir = dy > 0 ? 1 : -1;
            boost = Math.min(boost + Math.abs(dy) * 2, base * 5);   // at most 6x the resting pace
        }
        if (!queued) { queued = true; requestAnimationFrame(frame); }
    }, { passive: true });
    frame();

})();
