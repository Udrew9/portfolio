/* ==========================================================================
   CURSEUR & MAGNÉTISME — point + anneau avec inertie, bulle "Voir /
   Lecture / Copier", éléments qui s'aimantent au pointeur
   ========================================================================== */
(function () {
  'use strict';

  var Site = window.Site;
  if (!Site.finePointer) return;

  var qs = Site.qs;
  var qsa = Site.qsa;

  var pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, active: false };

  window.addEventListener('pointermove', function (e) {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  }, { passive: true });

  /* ---- Curseur personnalisé ---------------------------------------------------- */
  var cursor = qs('.cursor');
  if (cursor && !Site.reduceMotion) {
    document.documentElement.classList.add('has-cursor');

    var dot = qs('.cursor__dot', cursor);
    var ring = qs('.cursor__ring', cursor);
    var label = qs('[data-cursor-text]', cursor);
    var dotPos = { x: pointer.x, y: pointer.y };
    var ringPos = { x: pointer.x, y: pointer.y };
    var state = '';

    cursor.classList.add('is-hidden');

    var HOVERABLE = '[data-cursor], a, button, [role="button"], [role="slider"], label, summary';

    function setState(el) {
      var next = '';
      var text = '';
      if (el) {
        var mode = el.getAttribute('data-cursor');
        if (mode === 'view') {
          next = 'view';
          text = el.getAttribute('data-cursor-label') || 'Voir';
        } else {
          next = 'hover';
        }
      }
      if (text && label) label.textContent = text;
      if (next === state) return;
      cursor.classList.toggle('is-hover', next === 'hover');
      cursor.classList.toggle('is-view', next === 'view');
      state = next;
    }

    document.addEventListener('pointerover', function (e) {
      setState(e.target.closest ? e.target.closest(HOVERABLE) : null);
    });

    document.addEventListener('pointerout', function (e) {
      if (!e.relatedTarget) cursor.classList.add('is-hidden');
    });

    document.addEventListener('pointerover', function () {
      cursor.classList.remove('is-hidden');
    }, { once: false, passive: true });

    window.addEventListener('pointerdown', function () { cursor.classList.add('is-down'); });
    window.addEventListener('pointerup', function () { cursor.classList.remove('is-down'); });

    // l'état est réévalué quand un overlay s'ouvre ou que le DOM change
    document.addEventListener('site:cursor-reset', function () { setState(null); });

    Site.ticker.add(function (dt) {
      dotPos.x = Site.damp(dotPos.x, pointer.x, 38, dt);
      dotPos.y = Site.damp(dotPos.y, pointer.y, 38, dt);
      ringPos.x = Site.damp(ringPos.x, pointer.x, 13, dt);
      ringPos.y = Site.damp(ringPos.y, pointer.y, 13, dt);
      dot.style.transform = 'translate3d(' + dotPos.x.toFixed(1) + 'px,' + dotPos.y.toFixed(1) + 'px,0)';
      ring.style.transform = 'translate3d(' + ringPos.x.toFixed(1) + 'px,' + ringPos.y.toFixed(1) + 'px,0)';
    });
  }

  /* ---- Éléments magnétiques ------------------------------------------------------ */
  var magnets = [];

  function registerMagnets(rootEl) {
    qsa('[data-magnetic]', rootEl).forEach(function (el) {
      if (el._magnet) return;
      var strength = parseFloat(el.getAttribute('data-magnetic')) || 0.28;
      el._magnet = { el: el, inner: el.querySelector('.roll, .contact__orb-label'), s: strength, x: 0, y: 0, tx: 0, ty: 0 };
      magnets.push(el._magnet);
    });
  }

  registerMagnets(document);
  Site.registerMagnets = registerMagnets;

  if (Site.reduceMotion) return;

  Site.ticker.add(function (dt) {
    for (var i = 0; i < magnets.length; i++) {
      var m = magnets[i];
      var r = m.el.getBoundingClientRect();
      if (r.width === 0) continue;
      var cx = r.left + r.width / 2 - m.x;
      var cy = r.top + r.height / 2 - m.y;
      var dx = pointer.x - cx;
      var dy = pointer.y - cy;
      var reach = Math.max(r.width, r.height) * 0.5 + 46;
      var inside = pointer.active && Math.abs(dx) < r.width / 2 + 46 && Math.abs(dy) < r.height / 2 + 46;
      if (inside) {
        var falloff = 1 - Math.min(1, Math.hypot(dx, dy) / (reach * 1.6));
        m.tx = dx * m.s * (0.6 + falloff * 0.4);
        m.ty = dy * m.s * (0.6 + falloff * 0.4);
      } else {
        m.tx = 0;
        m.ty = 0;
      }
      m.x = Site.damp(m.x, m.tx, 9, dt);
      m.y = Site.damp(m.y, m.ty, 9, dt);
      if (Math.abs(m.x) < 0.01 && Math.abs(m.y) < 0.01 && m.tx === 0) {
        if (m.el.style.translate) {
          m.el.style.translate = '';
          if (m.inner) m.inner.style.translate = '';
        }
        continue;
      }
      m.el.style.translate = m.x.toFixed(2) + 'px ' + m.y.toFixed(2) + 'px';
      if (m.inner) m.inner.style.translate = (m.x * 0.35).toFixed(2) + 'px ' + (m.y * 0.35).toFixed(2) + 'px';
    }
  });
})();
