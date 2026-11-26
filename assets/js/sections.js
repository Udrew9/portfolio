/* ==========================================================================
   SECTIONS — révélations, manifeste mot à mot, showreel qui s'ouvre au
   scroll, marquee réactif à la vitesse, timeline de montage, cartes à
   faisceau, objets flottants, compteurs, reflet du logotype, copie e-mail
   ========================================================================== */
(function () {
  'use strict';

  var Site = window.Site;
  var qs = Site.qs;
  var qsa = Site.qsa;
  var vh = window.innerHeight;
  window.addEventListener('resize', function () { vh = window.innerHeight; });

  /* ---- Révélations au scroll ----------------------------------------------- */
  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add('is-in');
      revealObs.unobserve(el);
      qsa('.chrome-text', el).forEach(function (c) {
        setTimeout(function () { c.classList.add('is-swept'); }, 650);
      });
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  Site.observeReveals = function (root) {
    qsa('[data-reveal]:not(.is-in)', root).forEach(function (el) { revealObs.observe(el); });
  };
  Site.observeReveals(document);

  /* ---- Manifeste : les mots s'allument au fil du scroll ---------------------- */
  var manifesto = qs('[data-words]');
  var words = manifesto ? Site.splitWords(manifesto) : [];
  var lit = -1;

  function updateManifesto() {
    if (!words.length) return;
    var r = manifesto.getBoundingClientRect();
    var start = vh * 0.88;
    var end = vh * 0.38;
    var p = Site.clamp((start - r.top) / (start - end + r.height * 0.6), 0, 1);
    var n = Math.round(p * words.length);
    if (n === lit) return;
    lit = n;
    for (var i = 0; i < words.length; i++) words[i].classList.toggle('is-on', i < n);
  }

  /* ---- Showreel : le cadre s'agrandit en entrant dans l'écran --------------- */
  var reelStage = qs('[data-reel-stage]');
  var reelFrame = reelStage ? qs('.reel__frame', reelStage) : null;
  var reelP = 0;

  function updateReel(dt) {
    if (!reelFrame) return;
    var r = reelStage.getBoundingClientRect();
    if (r.top > vh || r.bottom < 0) return;
    var target = Site.reduceMotion ? 1 : Site.clamp((vh - r.top) / (vh * 0.9), 0, 1);
    reelP = Site.damp(reelP, target, 7, dt);
    reelFrame.style.setProperty('--p', reelP.toFixed(4));
  }

  /* ---- Marquee : boucle infinie, accélère et s'incline avec le scroll ------- */
  var track = qs('[data-marquee]');
  var mq = { x: 0, w: 0, dir: -1, skew: 0, slow: 1 };

  function buildMarquee() {
    if (!track) return;
    var group = qs('.marquee__group', track);
    qsa('.marquee__group[aria-hidden]', track).forEach(function (n) { n.remove(); });
    mq.w = group.getBoundingClientRect().width;
    var copies = Math.max(1, Math.ceil((window.innerWidth * 2) / Math.max(mq.w, 1)));
    for (var i = 0; i < copies; i++) {
      var c = group.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      track.appendChild(c);
    }
  }

  if (track) {
    track.addEventListener('pointerenter', function () { mq.slow = 0.25; });
    track.addEventListener('pointerleave', function () { mq.slow = 1; });
  }

  function updateMarquee(dt) {
    if (!track || !mq.w || Site.reduceMotion) return;
    var v = Site.scroll ? Site.scroll.velocity() : 0;
    if (Math.abs(v) > 30) mq.dir = v > 0 ? -1 : 1;
    var speed = (60 + Math.min(Math.abs(v) * 0.5, 1600)) * mq.slow;
    mq.x += mq.dir * speed * dt;
    if (mq.x <= -mq.w) mq.x += mq.w;
    if (mq.x > 0) mq.x -= mq.w;
    mq.skew = Site.damp(mq.skew, Site.clamp(v * -0.004, -9, 9), 6, dt);
    track.style.transform = 'translate3d(' + mq.x.toFixed(2) + 'px,0,0) skewX(' + mq.skew.toFixed(2) + 'deg)';
  }

  /* ---- Process : timeline pilotée par le scroll ------------------------------ */
  var proc = qs('[data-process]');
  var steps = proc ? qsa('.pstep', proc) : [];
  var procTc = qs('[data-process-tc]');
  var clips = proc ? qsa('.clip', proc).map(function (c) {
    var x = parseFloat(c.style.getPropertyValue('--x')) || 0;
    var w = parseFloat(c.style.getPropertyValue('--w')) || 0;
    return { el: c, a: x, b: x + w };
  }) : [];
  var procP = 0;
  var activeStep = -1;

  var ruler = qs('[data-nle-ruler]');
  if (ruler) {
    for (var k = 0; k <= 6; k++) {
      var s = document.createElement('span');
      s.style.left = (k / 6) * 100 + '%';
      s.textContent = Site.timecode(k * 25).slice(3, 8);
      if (k === 6) s.style.transform = 'translateX(-110%)';
      ruler.appendChild(s);
    }
  }

  function updateProcess(dt) {
    if (!proc) return;
    var r = proc.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    var target = Site.clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
    procP = Site.reduceMotion ? target : Site.damp(procP, target, 10, dt);
    proc.style.setProperty('--p', procP.toFixed(4));
    if (procTc) procTc.textContent = Site.timecode(procP * 150);

    var idx = Math.min(steps.length - 1, Math.floor(procP * steps.length * 0.999));
    if (idx !== activeStep) {
      activeStep = idx;
      steps.forEach(function (st, i) {
        st.classList.toggle('is-active', i === idx);
        st.classList.toggle('is-past', i < idx);
      });
    }
    var pc = procP * 100;
    clips.forEach(function (c) { c.el.classList.toggle('is-lit', pc >= c.a && pc <= c.b); });
  }

  /* ---- Objets flottants (profondeur) ----------------------------------------- */
  var about = qs('.about');
  var floaters = qsa('[data-depth]');
  var pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  window.addEventListener('pointermove', function (e) {
    pointer.x = e.clientX / window.innerWidth - 0.5;
    pointer.y = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  function updateFloaters(dt) {
    if (!about || Site.reduceMotion) return;
    var r = about.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    pointer.sx = Site.damp(pointer.sx, pointer.x, 3, dt);
    pointer.sy = Site.damp(pointer.sy, pointer.y, 3, dt);
    var p = (r.top + r.height / 2 - vh / 2) / vh;
    floaters.forEach(function (f) {
      var d = parseFloat(f.dataset.depth) || 0.5;
      var y = p * d * -160 + pointer.sy * d * 40;
      var x = pointer.sx * d * 50;
      f.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + (p * d * 30).toFixed(2) + 'deg)';
    });
  }

  /* ---- Boucle partagée ------------------------------------------------------- */
  Site.ticker.add(function (dt) {
    updateManifesto();
    updateReel(dt);
    updateMarquee(dt);
    updateProcess(dt);
    updateFloaters(dt);
  });

  /* ---- Savoir-faire : faisceau + glyphe en parallaxe --------------------------- */
  qsa('[data-spotlight]').forEach(function (card) {
    var glyph = qs('.glyph', card);
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var x = e.clientX - r.left;
      var y = e.clientY - r.top;
      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');
      if (glyph && !Site.reduceMotion) {
        glyph.style.setProperty('--gx', ((x / r.width - 0.5) * 22).toFixed(1) + 'px');
        glyph.style.setProperty('--gy', ((y / r.height - 0.5) * 22).toFixed(1) + 'px');
      }
    });
    card.addEventListener('pointerleave', function () {
      if (!glyph) return;
      glyph.style.setProperty('--gx', '0px');
      glyph.style.setProperty('--gy', '0px');
    });
  });

  /* ---- Compteurs --------------------------------------------------------------- */
  var countObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      countObs.unobserve(el);
      var to = parseInt(el.dataset.count, 10) || 0;
      if (Site.reduceMotion) { el.textContent = to; return; }
      var t0 = performance.now();
      var dur = 1800;
      (function step(now) {
        var t = Math.min(1, (now - t0) / dur);
        var e = t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
        el.textContent = Math.round(to * e);
        if (t < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: 0.6 });
  qsa('[data-count]').forEach(function (el) { countObs.observe(el); });

  /* ---- Logotype du footer : reflet qui suit la souris --------------------------- */
  var spec = qs('[data-spec]');
  if (spec && Site.finePointer) {
    var specText = qs('.chrome-text', spec);
    qs('.footer').addEventListener('pointermove', function (e) {
      var r = specText.getBoundingClientRect();
      specText.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      specText.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  }

  /* ---- Copie de l'adresse e-mail ------------------------------------------------- */
  qsa('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.dataset.copy;
      function done() { Site.toast('Adresse copiée — à très vite ✦'); }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        ta.remove();
        if (ok) done();
        else window.location.href = 'mailto:' + text;
      }
    });
  });

  /* ---- Horloge (heure française) ----------------------------------------------------- */
  var clockEl = qs('[data-clock]');
  if (clockEl) {
    var fmt;
    try {
      fmt = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch (err) {
      fmt = null;
    }
    var tickClock = function () {
      clockEl.textContent = fmt ? fmt.format(new Date()) : new Date().toLocaleTimeString('fr-FR');
    };
    tickClock();
    setInterval(tickClock, 1000);
  }

  /* ---- Init différée (polices chargées = mesures justes) ---------------------- */
  function measure() {
    buildMarquee();
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  else measure();

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(measure, 200);
  });
})();
