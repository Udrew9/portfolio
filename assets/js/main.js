/* ==========================================================================
   MAIN — préchargement (compteur + timecode), menu plein écran,
   orchestration de l'entrée en scène
   ========================================================================== */
(function () {
  'use strict';

  var Site = window.Site;
  var qs = Site.qs;
  var qsa = Site.qsa;
  var body = document.body;

  /* ---- Préchargement ------------------------------------------------------ */
  var countEl = qs('[data-loader-count]');
  var barEl = qs('[data-loader-bar]');
  var tcEl = qs('[data-loader-tc]');

  var seen = false;
  try { seen = sessionStorage.getItem('site:seen') === '1'; } catch (e) { seen = false; }

  var MIN = Site.reduceMotion ? 0 : seen ? 700 : 1900;
  var MAX = 4500;
  var start = performance.now();
  var ready = false;
  var finished = false;
  var shown = 0;

  function markReady() { ready = true; }

  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  var pageLoaded = new Promise(function (res) {
    if (document.readyState === 'complete') res();
    else window.addEventListener('load', res, { once: true });
  });
  Promise.all([fontsReady, pageLoaded]).then(markReady, markReady);

  function finish() {
    if (finished) return;
    finished = true;
    body.classList.add('is-loaded');
    try { sessionStorage.setItem('site:seen', '1'); } catch (e) { /* navigation privée */ }
    document.dispatchEvent(new CustomEvent('site:loaded'));
    setTimeout(function () {
      qsa('.hero .chrome-text').forEach(function (c) { c.classList.add('is-swept'); });
    }, 1500);
  }

  function loaderStep(now) {
    var elapsed = now - start;
    var t = Math.min(1, elapsed / Math.max(MIN, 1));
    // le compteur ralentit vers 90 tant que la page n'est pas prête
    var target = ready ? t : Math.min(t, 0.9);
    if (elapsed > MAX) target = 1;
    shown = Site.lerp(shown, target, 0.12);
    if (target === 1 && shown > 0.995) shown = 1;
    var pct = Math.round(shown * 100);
    if (countEl) countEl.textContent = ('00' + pct).slice(-3);
    if (barEl) barEl.style.transform = 'scaleX(' + shown.toFixed(3) + ')';
    if (tcEl) tcEl.textContent = Site.timecode(elapsed / 1000);
    if (shown >= 1) {
      setTimeout(finish, 180);
      return;
    }
    requestAnimationFrame(loaderStep);
  }

  if (Site.reduceMotion) {
    finish();
  } else {
    requestAnimationFrame(loaderStep);
  }

  /* ---- Menu plein écran ----------------------------------------------------- */
  var menu = qs('[data-menu]');
  var toggle = qs('[data-menu-toggle]');
  var nav = qs('[data-nav]');
  var menuOpen = false;

  function setMenu(open) {
    if (!menu || open === menuOpen) return;
    menuOpen = open;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    nav.classList.toggle('is-menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    qs('.sr-only', toggle).textContent = open ? 'Fermer le menu' : 'Ouvrir le menu';
    Site.lockScroll(open);
  }

  if (toggle) {
    toggle.addEventListener('click', function () { setMenu(!menuOpen); });
  }

  // un lien du menu : on ferme d'abord, puis le défilement se fait
  document.addEventListener('site:navigate', function () { setMenu(false); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuOpen) setMenu(false);
  });

  window.addEventListener('resize', function () {
    if (menuOpen && window.innerWidth > 960) setMenu(false);
  });

  /* ---- E-mail assemblé à la volée (anti-robots) -------------------------------- */
  var contact = window.SITE_CONTENT && window.SITE_CONTENT.contact;
  if (contact && contact.user && contact.domain) {
    var email = contact.user + '@' + contact.domain;
    qsa('[data-email-text]').forEach(function (el) { el.textContent = email; });
    qsa('[data-email-link]').forEach(function (a) { a.href = 'mailto:' + email; });
    qsa('[data-copy-email]').forEach(function (b) { b.setAttribute('data-copy', email); });
  }

  /* ---- Réseaux sociaux (renseignés dans content.js) ------------------------------ */
  var socialsEl = qs('[data-socials]');
  var socials = ((window.SITE_CONTENT && window.SITE_CONTENT.socials) || []).filter(function (s) {
    return s && s.label && /^https?:\/\//.test(s.url || '');
  });
  if (socialsEl && socials.length) {
    var SVG_NS = 'http://www.w3.org/2000/svg';
    socials.forEach(function (s) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.className = 'arrow-link';
      a.href = s.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = s.label + ' ';
      var svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('viewBox', '0 0 16 16');
      svg.setAttribute('aria-hidden', 'true');
      var path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', 'M4 12 12 4M5 4h7v7');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '1.2');
      svg.appendChild(path);
      a.appendChild(svg);
      li.appendChild(a);
      socialsEl.appendChild(li);
    });
    socialsEl.hidden = false;
  }
})();
