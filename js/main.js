/* ahrdn.com. Vanilla JS, no dependencies. */

/* Mobile nav */
function toggleNav(btn) {
  var open = btn.getAttribute('aria-expanded') === 'true';
  btn.setAttribute('aria-expanded', String(!open));
  document.getElementById('nav-links').classList.toggle('open');
}

/* Masthead: stays put. Past the hero, the name folds down to AHRDN. */
(function () {
  var nav = document.getElementById('masthead-wrap');
  if (!nav) return;
  var ticking = false;
  function update() {
    var y = window.scrollY;
    nav.classList.toggle('scrolled', y > 60);
    nav.classList.toggle('compact', y > 120);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  });
  update();
})();

/* Scroll reveal */
(function () {
  var els = document.querySelectorAll('.reveal');
  if (!els.length || !('IntersectionObserver' in window)) return;
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  els.forEach(function (el) { observer.observe(el); });
})();

/* Back to top */
(function () {
  var btn = document.getElementById('back-to-top');
  if (!btn) return;
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      btn.classList.toggle('visible', window.scrollY > 400);
      ticking = false;
    });
  });
})();

/* Case-study scrollytelling (Green America, Get a Better Bank).
   The last step whose heading (or the step itself, if it has none) has passed the reading line sets the stage's
   data-step; CSS handles all the motion. */
(function () {
  var wrap = document.querySelector('[data-scrolly]');
  if (!wrap) return;
  var stage = wrap.querySelector('.scrolly__stage');
  var steps = wrap.querySelectorAll('.scrolly__step');
  var count = wrap.querySelector('.scrolly__count');
  var title = wrap.querySelector('.scrolly__title');
  var mast = document.getElementById('masthead-wrap');
  var intro = title ? title.textContent : '';
  var current = -1, ticking = false;

  function setMast() {
    if (mast) wrap.style.setProperty('--mast-h', mast.offsetHeight + 'px');
  }
  function update() {
    ticking = false;
    var r = stage.getBoundingClientRect();
    var stacked = r.width > wrap.clientWidth * 0.8; /* phone/tablet: stage sits above the text */
    var line = stacked ? r.bottom + (window.innerHeight - r.bottom) * 0.3 : window.innerHeight * 0.42;
    var active = 0;
    for (var i = 0; i < steps.length; i++) {
      if ((steps[i].querySelector('h3') || steps[i]).getBoundingClientRect().top < line) active = i + 1;
    }
    if (active === current) return;
    current = active;
    stage.setAttribute('data-step', active);
    steps.forEach(function (s, i) { s.classList.toggle('is-active', i + 1 === active); });
    if (count) count.textContent = active ? active + ' / ' + steps.length : '';
    if (title) {
      var step = steps[active - 1];
      title.textContent = !active ? intro : (step.getAttribute('data-caption') || step.querySelector('h3').textContent);
    }
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }
  setMast();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { setMast(); onScroll(); });
  update();
})();

/* Homepage lead art: each diagram plays once when its card is mostly on screen. */
(function () {
  var arts = document.querySelectorAll('.story__art');
  if (!arts.length) return;
  if (!('IntersectionObserver' in window)) {
    arts.forEach(function (a) { a.classList.add('is-played'); });
    return;
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-played');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  arts.forEach(function (a) { observer.observe(a); });
})();


/* Email links: open mail app, copy address into an editorial press-slip toast,
   and bloom a tiny evergreen print starburst at the click point. */
(function () {
  var toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  var timer;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function spawnBurst(x, y) {
    if (reduceMotion) return;
    var burst = document.createElement('span');
    burst.className = 'burst';
    burst.setAttribute('aria-hidden', 'true');
    burst.style.left = x + 'px';
    burst.style.top = y + 'px';
    for (var i = 0; i < 8; i++) {
      var ray = document.createElement('span');
      ray.className = i % 2 ? 'burst__ray burst__ray--short' : 'burst__ray';
      ray.style.setProperty('--a', (i * 45) + 'deg');
      burst.appendChild(ray);
    }
    document.body.appendChild(burst);
    setTimeout(function () { if (burst.parentNode) burst.parentNode.removeChild(burst); }, 560);
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a) return;
    var rect = a.getBoundingClientRect();
    var bx = e.clientX || (rect.left + rect.width / 2);
    var by = e.clientY || (rect.top + rect.height / 2);
    spawnBurst(bx, by);
    if (!navigator.clipboard) return;
    var address = a.getAttribute('href').slice(7).split('?')[0];
    navigator.clipboard.writeText(address).then(function () {
      toast.textContent = '';
      var lead = document.createElement('span');
      lead.className = 'toast__lead';
      lead.textContent = 'Copied \u2014 ';
      var addr = document.createElement('span');
      addr.className = 'toast__addr';
      addr.textContent = address;
      toast.appendChild(lead);
      toast.appendChild(addr);
      toast.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(function () { toast.classList.remove('show'); }, 4000);
    }, function () {});
  });
})();

/* Case-study reading progress: fills the masthead's lower hairline in evergreen as you read. */
(function () {
  if (!document.querySelector('.cs-hero')) return;
  var mast = document.querySelector('.masthead');
  if (!mast) return;
  var bar = document.createElement('span');
  bar.className = 'read-progress';
  bar.setAttribute('aria-hidden', 'true');
  mast.appendChild(bar);
  var ticking = false;
  function update() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
})();

/* Scroll-linked depth on framed figures & portrait (desktop only, never body text). */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));
  var portrait = document.querySelector('.portrait img');
  var portraitFigure = document.querySelector('.portrait');
  if (!shots.length && !portrait) return;

  if (portrait && !portrait.parentElement.classList.contains('portrait__frame')) {
    var wrap = document.createElement('div');
    wrap.className = 'portrait__frame';
    portrait.parentNode.insertBefore(wrap, portrait);
    wrap.appendChild(portrait);
  }

  var ticking = false;
  function update() {
    ticking = false;
    var wide = window.innerWidth >= 700;
    var vh = window.innerHeight || 800;
    if (portrait && portraitFigure) {
      if (!wide) {
        portrait.style.removeProperty('--py');
        portraitFigure.style.removeProperty('--frame-y');
      } else {
        /* Portrait sits near the top of about.html, so anchor travel from scrollY 0..420 */
        var t = Math.max(0, Math.min(1, window.scrollY / 420));
        portrait.style.setProperty('--py', (-14 + t * 28).toFixed(2) + 'px');
        portraitFigure.style.setProperty('--frame-y', (t * -18).toFixed(2) + 'px');
      }
    }
    for (var i = 0; i < shots.length; i++) {
      var el = shots[i];
      var cap = el.querySelector('figcaption');
      var phone = el.querySelector('.shot__phone');
      if (!wide) {
        el.style.removeProperty('--py');
        if (cap) cap.style.removeProperty('--cy');
        if (phone) phone.style.removeProperty('--phone-y');
        continue;
      }
      var r = el.getBoundingClientRect();
      if (r.bottom < -160 || r.top > vh + 160) continue;
      var p = Math.max(-1, Math.min(1, ((r.top + r.height / 2) - vh / 2) / (vh * 0.65)));
      el.style.setProperty('--py', (p * 26).toFixed(2) + 'px');
      if (cap) cap.style.setProperty('--cy', (p * -8).toFixed(2) + 'px');
      if (phone) phone.style.setProperty('--phone-y', Math.min(4, p * -24).toFixed(2) + 'px');
    }
  }
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
})();
