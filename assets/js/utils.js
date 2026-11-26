/* ==========================================================================
   UTILS — boucle d'animation partagée, helpers DOM, découpe de texte,
   timecode, médias provisoires
   ========================================================================== */
(function () {
  'use strict';

  var Site = (window.Site = window.Site || {});

  Site.qs = function (sel, ctx) {
    return (ctx || document).querySelector(sel);
  };

  Site.qsa = function (sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  };

  Site.lerp = function (a, b, t) {
    return a + (b - a) * t;
  };

  Site.clamp = function (v, min, max) {
    return Math.min(max, Math.max(min, v));
  };

  /* lissage indépendant du framerate */
  Site.damp = function (a, b, lambda, dt) {
    return Site.lerp(a, b, 1 - Math.exp(-lambda * dt));
  };

  Site.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  Site.finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---- Boucle RAF unique -------------------------------------------------- */
  var subs = [];
  var rafId = null;
  var last = 0;

  function tick(now) {
    var dt = Math.min(0.1, (now - last) / 1000 || 0.016);
    last = now;
    for (var i = 0; i < subs.length; i++) subs[i](dt, now);
    rafId = subs.length ? requestAnimationFrame(tick) : null;
  }

  Site.ticker = {
    add: function (fn) {
      if (subs.indexOf(fn) === -1) subs.push(fn);
      if (!rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    },
    remove: function (fn) {
      var i = subs.indexOf(fn);
      if (i > -1) subs.splice(i, 1);
    }
  };

  /* ---- Timecode HH:MM:SS:FF (25 i/s) --------------------------------------- */
  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }

  Site.pad = pad;

  Site.timecode = function (seconds, fps) {
    fps = fps || 25;
    var total = Math.max(0, Math.floor(seconds * fps));
    var f = total % fps;
    var s = Math.floor(total / fps);
    return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60) + ':' + pad(f);
  };

  Site.clock = function (seconds) {
    var s = Math.max(0, Math.floor(seconds || 0));
    return pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  };

  /* ---- Découpe "roll" lettre à lettre --------------------------------------- */
  Site.splitRoll = function (root) {
    Site.qsa('[data-roll]', root).forEach(function (el) {
      if (el.dataset.rolled) return;
      var host = el.closest('a, button');
      if (host && !host.hasAttribute('aria-label')) {
        host.setAttribute('aria-label', host.textContent.trim().replace(/\s+/g, ' '));
      }
      var text = el.textContent;
      el.textContent = '';
      el.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < text.length; i++) {
        var span = document.createElement('span');
        span.className = 'rc';
        span.style.setProperty('--i', i);
        span.textContent = text[i];
        el.appendChild(span);
      }
      el.dataset.rolled = '1';
    });
  };

  /* ---- Découpe en mots (manifeste) ------------------------------------------ */
  Site.splitWords = function (el) {
    var words = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(' '));
            } else {
              var w = document.createElement('span');
              w.className = 'w';
              w.textContent = part;
              words.push(w);
              frag.appendChild(w);
            }
          });
          child.parentNode.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    })(el);
    return words;
  };

  /* ---- Lien YouTube / Vimeo -> URL d'intégration ------------------------------ */
  /* Accepte youtu.be/ID, youtube.com/watch?v=ID, /shorts/ID, vimeo.com/123(/hash) */
  Site.toEmbed = function (url, autoplay) {
    if (!url) return '';
    var m = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(url);
    if (m) {
      return 'https://www.youtube-nocookie.com/embed/' + m[1] +
        '?rel=0&modestbranding=1&playsinline=1&color=white' + (autoplay ? '&autoplay=1' : '');
    }
    m = /vimeo\.com\/(?:video\/)?(\d+)(?:\/([\da-f]+))?/.exec(url);
    if (m) {
      return 'https://player.vimeo.com/video/' + m[1] + '?' + (m[2] ? 'h=' + m[2] + '&' : '') +
        'title=0&byline=0&portrait=0&dnt=1' + (autoplay ? '&autoplay=1' : '');
    }
    return url;
  };

  /* ---- Visuel provisoire (si aucun poster / vidéo) --------------------------- */
  Site.mediaPlaceholder = function (variant, palette, glyph) {
    var p = palette || ['#a0e0ab', '#ffac2e', '#a52d25'];
    var g = glyph ? ' data-glyph="' + glyph + '"' : '';
    return '<span class="media-ph media-ph--' + (variant || 'liquid') + '"' + g +
      ' style="--c1:' + p[0] + ';--c2:' + p[1] + ';--c3:' + p[2] + '" aria-hidden="true"><i></i><i></i><i></i></span>';
  };

  /* ---- Toast ------------------------------------------------------------------ */
  var toastTimer;
  Site.toast = function (msg) {
    var el = Site.qs('[data-toast]');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2200);
  };

  /* ---- Verrou de défilement (overlays) ---------------------------------------- */
  var locks = 0;
  Site.lockScroll = function (on) {
    locks = Math.max(0, locks + (on ? 1 : -1));
    document.body.classList.toggle('is-locked', locks > 0);
    if (Site.scroll) Site.scroll[locks > 0 ? 'stop' : 'start']();
  };

  /* ---- Piège de focus pour les dialogues --------------------------------------- */
  Site.trapFocus = function (container, e) {
    if (e.key !== 'Tab') return;
    var f = Site.qsa('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"]), iframe, video[controls]', container)
      .filter(function (n) { return n.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0];
    var lastEl = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      lastEl.focus();
    } else if (!e.shiftKey && document.activeElement === lastEl) {
      e.preventDefault();
      first.focus();
    }
  };
})();
