/* ==========================================================================
   SCROLL — défilement inertiel (molette), ancres animées, navigation
   qui se masque, HUD timecode et suivi de section
   ========================================================================== */
(function () {
  'use strict';

  var Site = window.Site;
  var qs = Site.qs;
  var qsa = Site.qsa;
  var root = document.documentElement;

  var smooth = Site.finePointer && !Site.reduceMotion;
  if (smooth) root.classList.add('has-smooth-scroll');

  var state = {
    current: window.scrollY,
    target: window.scrollY,
    wheeling: false,
    tween: null,
    stopped: false,
    velocity: 0,
    lastY: window.scrollY
  };

  function maxScroll() {
    return Math.max(0, root.scrollHeight - window.innerHeight);
  }

  function easeInOutQuart(t) {
    return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
  }

  /* ---- Molette : inertie maison, le reste (clavier, barre) reste natif ---- */
  if (smooth) {
    window.addEventListener('wheel', function (e) {
      if (state.stopped || e.ctrlKey) return;
      if (e.target.closest && e.target.closest('[data-native-scroll]')) return;
      e.preventDefault();
      var d = e.deltaY;
      if (e.deltaMode === 1) d *= 40;
      else if (e.deltaMode === 2) d *= window.innerHeight;
      if (state.tween) {
        state.tween = null;
        state.current = window.scrollY;
        state.target = state.current;
      }
      if (!state.wheeling) {
        state.current = window.scrollY;
        state.target = state.current;
      }
      state.target = Site.clamp(state.target + d, 0, maxScroll());
      state.wheeling = true;
    }, { passive: false });
  }

  window.addEventListener('scroll', function () {
    if (!state.wheeling && !state.tween) {
      state.current = state.target = window.scrollY;
    }
  }, { passive: true });

  function scrollTo(dest) {
    var y = typeof dest === 'number' ? dest : dest.getBoundingClientRect().top + window.scrollY;
    y = Site.clamp(y, 0, maxScroll());
    if (!smooth) {
      window.scrollTo({ top: y, behavior: Site.reduceMotion ? 'auto' : 'smooth' });
      return;
    }
    var from = window.scrollY;
    var dist = Math.abs(y - from);
    state.wheeling = false;
    state.tween = {
      from: from,
      to: y,
      start: performance.now(),
      dur: Site.clamp(800 + dist * 0.18, 900, 1900)
    };
  }

  /* ---- Éléments pilotés par le scroll ------------------------------------- */
  var nav = qs('[data-nav]');
  var hero = qs('.hero');
  var hudTc = qs('[data-hud-tc]');
  var hudBar = qs('[data-hud-bar]');
  var heroTc = qs('[data-timecode]');
  var REEL_LENGTH = 150; // la page "dure" 00:02:30:00
  var lastDir = 0;
  var accDir = 0;
  var startTime = performance.now();

  Site.ticker.add(function (dt, now) {
    // animation d'ancre
    if (state.tween) {
      var t = Math.min(1, (now - state.tween.start) / state.tween.dur);
      var y = Site.lerp(state.tween.from, state.tween.to, easeInOutQuart(t));
      window.scrollTo(0, y);
      state.current = state.target = y;
      if (t >= 1) state.tween = null;
    } else if (state.wheeling) {
      state.current = Site.damp(state.current, state.target, 8.5, dt);
      if (Math.abs(state.target - state.current) < 0.4) {
        state.current = state.target;
        state.wheeling = false;
      }
      window.scrollTo(0, state.current);
    }

    var sy = window.scrollY;
    var delta = sy - state.lastY;
    state.lastY = sy;
    state.velocity = Site.damp(state.velocity, delta / Math.max(dt, 0.001), 10, dt);

    // navigation : fond au scroll, masquée en descente, visible en remontée
    if (nav && !nav.classList.contains('is-menu-open')) {
      nav.classList.toggle('is-scrolled', sy > 40);
      var dir = delta > 0 ? 1 : delta < 0 ? -1 : 0;
      if (dir !== 0) {
        accDir = dir === lastDir ? accDir + Math.abs(delta) : Math.abs(delta);
        lastDir = dir;
        if (accDir > 24) nav.classList.toggle('is-hidden', dir > 0 && sy > 240);
      }
      if (sy < 120) nav.classList.remove('is-hidden');
    }

    // HUD : la progression de la page s'affiche comme un timecode
    var max = maxScroll();
    var p = max > 0 ? sy / max : 0;
    if (hudTc) hudTc.textContent = Site.timecode(p * REEL_LENGTH);
    if (hudBar) hudBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (hero) document.body.classList.toggle('is-past-hero', sy > hero.offsetHeight * 0.6 && p < 0.985);

    // timecode "live" du hero
    if (heroTc && sy < window.innerHeight) heroTc.textContent = Site.timecode((now - startTime) / 1000);
  });

  /* ---- Section courante : HUD + lien actif ---------------------------------- */
  var hudSection = qs('[data-hud-section]');
  var navLinks = qsa('.nav__link');
  var sectionObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      if (hudSection) hudSection.textContent = el.dataset.section;
      navLinks.forEach(function (a) {
        a.classList.toggle('is-active', a.getAttribute('href') === '#' + el.id);
      });
    });
  }, { rootMargin: '-50% 0px -50% 0px' });
  qsa('[data-section]').forEach(function (s) { sectionObs.observe(s); });

  /* ---- Ancres internes -------------------------------------------------------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id.length < 2 || id.indexOf('#projet/') === 0) return;
    var target = id === '#top' ? 0 : qs(id);
    if (target === null) return;
    e.preventDefault();
    document.dispatchEvent(new CustomEvent('site:navigate'));
    scrollTo(target);
    if (history.replaceState) history.replaceState(null, '', id === '#top' ? location.pathname : id);
  });

  qsa('[data-scroll-top]').forEach(function (b) {
    b.addEventListener('click', function () { scrollTo(0); });
  });

  Site.scroll = {
    scrollTo: scrollTo,
    velocity: function () { return state.velocity; },
    stop: function () {
      state.stopped = true;
      state.wheeling = false;
      state.tween = null;
    },
    start: function () {
      state.stopped = false;
      state.current = state.target = window.scrollY;
    }
  };
})();
