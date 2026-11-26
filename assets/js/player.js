/* ==========================================================================
   SHOWREEL — aperçu muet dans le cadre + lecteur plein écran
   (fichier vidéo avec contrôles personnalisés, ou intégration Vimeo/YouTube)
   ========================================================================== */
(function () {
  'use strict';

  var Site = window.Site;
  var qs = Site.qs;
  var qsa = Site.qsa;
  var C = (window.SITE_CONTENT && window.SITE_CONTENT.showreel) || {};

  var player = qs('[data-player]');
  if (!player) return;

  var stage = qs('.player__stage', player);
  var video = qs('[data-player-video]', player);
  var controls = qs('[data-player-controls]', player);
  var btnToggle = qs('[data-player-toggle]', player);
  var btnMute = qs('[data-player-mute]', player);
  var btnFs = qs('[data-player-fs]', player);
  var scrub = qs('[data-player-scrub]', player);
  var bar = qs('[data-player-progress]', player);
  var buffer = qs('[data-player-buffer]', player);
  var time = qs('[data-player-time]', player);
  var btnClose = qs('[data-player-close]', player);
  var lastFocus = null;

  /* ---- Cadre du showreel dans la page ---------------------------------------- */
  var durationEl = qs('[data-reel-duration]');
  if (durationEl && C.duration) durationEl.textContent = C.duration;

  var frameVideo = qs('.reel__video');
  if (frameVideo && C.preview) {
    frameVideo.src = C.preview;
    frameVideo.addEventListener('canplay', function () { frameVideo.classList.add('is-ready'); });
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) frameVideo.play().catch(function () {});
      else frameVideo.pause();
    }, { threshold: 0.2 }).observe(frameVideo);
  }

  if (!C.src && !C.embed && controls) controls.hidden = true;

  /* ---- Ouverture / fermeture --------------------------------------------------- */
  function open() {
    lastFocus = document.activeElement;
    player.classList.add('is-open');
    player.setAttribute('aria-hidden', 'false');
    Site.lockScroll(true);
    document.dispatchEvent(new CustomEvent('site:cursor-reset'));

    if (C.embed) {
      player.classList.add('has-embed');
      if (!qs('iframe', stage)) {
        var f = document.createElement('iframe');
        f.src = Site.toEmbed(C.embed, true);
        f.title = 'Showreel';
        f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
        f.setAttribute('allowfullscreen', '');
        stage.appendChild(f);
      }
    } else if (C.src) {
      player.classList.add('has-video');
      if (!video.getAttribute('src')) video.src = C.src;
      video.currentTime = 0;
      setTimeout(function () { video.play().catch(function () {}); }, 650);
    }
    setTimeout(function () { btnClose.focus({ preventScroll: true }); }, 80);
  }

  function close() {
    if (!player.classList.contains('is-open')) return;
    player.classList.remove('is-open');
    player.setAttribute('aria-hidden', 'true');
    video.pause();
    var f = qs('iframe', stage);
    if (f) f.remove();
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    Site.lockScroll(false);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  qsa('[data-reel-open]').forEach(function (b) {
    b.addEventListener('click', open);
  });
  btnClose.addEventListener('click', close);

  // showreel pas encore en ligne : on renvoie vers les projets
  var toWork = qs('[data-player-to-work]', player);
  if (toWork) {
    toWork.addEventListener('click', function () {
      close();
      var target = qs('#travaux');
      if (target && Site.scroll) setTimeout(function () { Site.scroll.scrollTo(target); }, 60);
    });
  }

  /* ---- Contrôles --------------------------------------------------------------- */
  function toggle() {
    if (!video.getAttribute('src')) return;
    if (video.paused) video.play().catch(function () {});
    else video.pause();
  }

  function seekTo(ratio) {
    if (!video.duration) return;
    video.currentTime = Site.clamp(ratio, 0, 1) * video.duration;
  }

  btnToggle.addEventListener('click', toggle);
  video.addEventListener('click', toggle);
  btnMute.addEventListener('click', function () { video.muted = !video.muted; });
  btnFs.addEventListener('click', function () {
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    else if (stage.requestFullscreen) stage.requestFullscreen().catch(function () {});
  });

  video.addEventListener('play', function () { player.classList.add('is-playing'); });
  video.addEventListener('pause', function () { player.classList.remove('is-playing'); });
  video.addEventListener('volumechange', function () { player.classList.toggle('is-muted', video.muted); });

  video.addEventListener('timeupdate', function () {
    var d = video.duration || 0;
    var r = d ? video.currentTime / d : 0;
    bar.style.transform = 'scaleX(' + r + ')';
    time.textContent = Site.clock(video.currentTime) + ' / ' + Site.clock(d);
    scrub.setAttribute('aria-valuenow', Math.round(r * 100));
  });

  video.addEventListener('progress', function () {
    if (!video.duration || !video.buffered.length) return;
    buffer.style.transform = 'scaleX(' + video.buffered.end(video.buffered.length - 1) / video.duration + ')';
  });

  var dragging = false;
  function scrubAt(e) {
    var r = scrub.getBoundingClientRect();
    seekTo((e.clientX - r.left) / r.width);
  }
  scrub.addEventListener('pointerdown', function (e) {
    dragging = true;
    scrub.setPointerCapture(e.pointerId);
    scrubAt(e);
  });
  scrub.addEventListener('pointermove', function (e) { if (dragging) scrubAt(e); });
  scrub.addEventListener('pointerup', function () { dragging = false; });

  /* ---- Clavier ----------------------------------------------------------------- */
  document.addEventListener('keydown', function (e) {
    if (!player.classList.contains('is-open')) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    Site.trapFocus(player, e);
    if (!video.getAttribute('src')) return;
    var k = e.key.toLowerCase();
    if (k === ' ' || k === 'k') {
      if (e.target.tagName === 'BUTTON' && k === ' ') return;
      e.preventDefault();
      toggle();
    } else if (k === 'm') {
      video.muted = !video.muted;
    } else if (k === 'f') {
      btnFs.click();
    } else if (k === 'arrowright') {
      video.currentTime = Math.min(video.duration || 0, video.currentTime + 5);
    } else if (k === 'arrowleft') {
      video.currentTime = Math.max(0, video.currentTime - 5);
    }
  });

  Site.player = { open: open, close: close };
})();
