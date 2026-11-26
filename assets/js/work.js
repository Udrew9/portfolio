/* ==========================================================================
   TRAVAUX — grille filtrable (FLIP), cartes 3D avec aperçu vidéo au
   survol, archives avec visuel qui suit le curseur, étude de cas qui
   s'ouvre depuis la carte cliquée
   ========================================================================== */
(function () {
  'use strict';

  var Site = window.Site;
  var qs = Site.qs;
  var qsa = Site.qsa;
  var DATA = window.SITE_CONTENT || { projects: [], archive: [], filters: [] };
  var EASE = 'cubic-bezier(0.19, 1, 0.22, 1)';

  var ARROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5 4h7v7" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';
  var ARROW_R = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 24h34M28 12l12 12-12 12" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function visual(item, cls) {
    if (item.poster) return '<img class="' + cls + '" src="' + esc(item.poster) + '" alt="" loading="lazy" decoding="async">';
    return Site.mediaPlaceholder(item.variant, item.palette, item.glyph).replace('class="media-ph', 'class="' + cls + ' media-ph');
  }

  /* ==========================================================================
     GRILLE
     ========================================================================== */
  var grid = qs('[data-work-grid]');
  var filtersEl = qs('[data-filters]');
  var pill = filtersEl ? qs('.filters__pill', filtersEl) : null;
  var projects = DATA.projects || [];

  function renderCards() {
    if (!grid) return;
    grid.innerHTML = projects.map(function (p, i) {
      var classes = ['card', 'card--' + (p.layout || 'w6')];
      if (p.drop) classes.push('card--drop');
      return (
        '<article class="' + classes.join(' ') + '" data-cat="' + esc(p.category) + '" data-index="' + i + '" data-reveal style="--d:' + (i % 2) * 0.08 + 's">' +
          '<a class="card__link" href="#projet/' + esc(p.id) + '" data-case-open="' + i + '" data-cursor="view" data-cursor-label="Ouvrir" aria-label="Ouvrir le projet ' + esc(p.title) + '">' +
            '<div class="card__media" style="--ratio:' + esc(p.ratio || '16 / 10') + '">' +
              visual(p, 'card__visual') +
              (p.video ? '<video class="card__video" muted loop playsinline preload="none" data-src="' + esc(p.video) + '"></video>' : '') +
              '<span class="card__shine" aria-hidden="true"></span>' +
              '<span class="card__badges" aria-hidden="true"><span class="tag">' + esc(p.categoryLabel) + '</span><span class="label card__tc">' + esc(p.duration) + '</span></span>' +
            '</div>' +
            '<div class="card__info">' +
              '<span class="label card__num">' + Site.pad(i + 1) + '</span>' +
              '<h3 class="card__title">' + esc(p.title) + ARROW + '</h3>' +
              '<span class="card__client">' + esc(p.client) + '</span>' +
              '<span class="label card__year">' + esc(p.year) + '</span>' +
            '</div>' +
          '</a>' +
        '</article>'
      );
    }).join('');
  }

  function renderFilters() {
    if (!filtersEl) return;
    (DATA.filters || []).forEach(function (f, i) {
      var count = f.id === 'all' ? projects.length : projects.filter(function (p) { return p.category === f.id; }).length;
      if (!count) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'filter' + (i === 0 ? ' is-active' : '');
      b.dataset.filter = f.id;
      b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
      b.innerHTML = esc(f.label) + '<sup>' + Site.pad(count) + '</sup>';
      filtersEl.appendChild(b);
    });
    filtersEl.addEventListener('click', function (e) {
      var b = e.target.closest('.filter');
      if (!b || b.classList.contains('is-active')) return;
      qsa('.filter', filtersEl).forEach(function (x) {
        x.classList.toggle('is-active', x === b);
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      movePill(b);
      applyFilter(b.dataset.filter);
    });
  }

  function movePill(btn) {
    if (!pill || !btn) return;
    pill.style.width = btn.offsetWidth + 'px';
    pill.style.height = btn.offsetHeight + 'px';
    pill.style.transform = 'translate(' + btn.offsetLeft + 'px,' + btn.offsetTop + 'px)';
  }

  function applyFilter(id) {
    var cards = qsa('.card', grid);
    var first = new Map();
    cards.forEach(function (c) {
      if (!c.classList.contains('is-hidden')) first.set(c, c.getBoundingClientRect());
    });
    cards.forEach(function (c) {
      c.classList.toggle('is-hidden', !(id === 'all' || c.dataset.cat === id));
    });
    var n = 0;
    cards.forEach(function (c) {
      if (c.classList.contains('is-hidden') || !c.animate) return;
      var last = c.getBoundingClientRect();
      var f = first.get(c);
      if (f) {
        c.animate([
          { transform: 'translate(' + (f.left - last.left) + 'px,' + (f.top - last.top) + 'px)' },
          { transform: 'none' }
        ], { duration: 1000, easing: EASE });
      } else {
        c.animate([
          { opacity: 0, transform: 'translateY(48px) scale(0.96)' },
          { opacity: 1, transform: 'none' }
        ], { duration: 1000, easing: EASE, delay: n * 70, fill: 'backwards' });
        n++;
      }
    });
  }

  /* ---- Survol des cartes : inclinaison 3D + aperçu vidéo ------------------------ */
  function bindCards() {
    if (!grid) return;
    qsa('.card', grid).forEach(function (card) {
      var media = qs('.card__media', card);
      var vid = qs('.card__video', card);

      function enter() {
        card.classList.add('is-hover');
        grid.classList.add('is-hovering');
        if (vid) {
          if (!vid.getAttribute('src')) vid.src = vid.dataset.src;
          var pr = vid.play();
          if (pr && pr.then) pr.then(function () { card.classList.add('is-playing'); }).catch(function () {});
        }
      }

      function leave() {
        card.classList.remove('is-hover', 'is-playing');
        grid.classList.remove('is-hovering');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
        if (vid) vid.pause();
      }

      card.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') enter(); });
      card.addEventListener('pointerleave', leave);
      card.addEventListener('focusin', enter);
      card.addEventListener('focusout', leave);

      if (Site.finePointer && !Site.reduceMotion) {
        media.addEventListener('pointermove', function (e) {
          var r = media.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width;
          var py = (e.clientY - r.top) / r.height;
          card.style.setProperty('--rx', ((0.5 - py) * 7).toFixed(2) + 'deg');
          card.style.setProperty('--ry', ((px - 0.5) * 9).toFixed(2) + 'deg');
        });
      }
    });
  }

  /* ==========================================================================
     ARCHIVES
     ========================================================================== */
  var list = qs('[data-archive]');
  var archive = DATA.archive || [];

  function renderArchive() {
    if (!list) return;
    list.innerHTML = archive.map(function (a, i) {
      return (
        '<li class="archive__row" data-reveal style="--d:' + (i * 0.04).toFixed(2) + 's">' +
          '<a class="archive__link" href="#projet/archive-' + i + '" data-archive-open="' + i + '" data-cursor="hover">' +
            '<span class="label">' + esc(a.year) + '</span>' +
            '<span class="archive__title">' + esc(a.title) + '</span>' +
            '<span class="archive__meta muted">' + esc(a.client) + '</span>' +
            '<span class="archive__meta label">' + esc(a.type) + '</span>' +
            '<svg class="archive__arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>' +
          '</a>' +
        '</li>'
      );
    }).join('');
  }

  function bindArchivePreview() {
    var preview = qs('[data-archive-preview]');
    var inner = qs('[data-archive-preview-inner]');
    if (!list || !preview || !inner || !Site.finePointer) return;

    var pos = { x: 0, y: 0, tx: 0, ty: 0 };
    var visible = false;
    var current = -1;

    list.addEventListener('pointermove', function (e) {
      pos.tx = e.clientX;
      pos.ty = e.clientY;
      if (!visible) {
        pos.x = pos.tx;
        pos.y = pos.ty;
      }
    });

    list.addEventListener('pointerover', function (e) {
      var link = e.target.closest('[data-archive-open]');
      if (!link) return;
      var i = +link.dataset.archiveOpen;
      if (i === current) return;
      current = i;
      var a = archive[i];
      var wrap = document.createElement('div');
      wrap.innerHTML = a.poster ? '<img class="media-ph" src="' + esc(a.poster) + '" alt="">' : Site.mediaPlaceholder(a.variant, a.palette, a.glyph);
      var el = wrap.firstChild;
      el.style.clipPath = 'inset(100% 0 0 0)';
      inner.appendChild(el);
      void el.offsetWidth;
      el.style.clipPath = 'inset(0 0 0 0)';
      while (inner.children.length > 2) inner.removeChild(inner.firstChild);
      visible = true;
      preview.classList.add('is-visible');
    });

    list.addEventListener('pointerleave', function () {
      visible = false;
      current = -1;
      preview.classList.remove('is-visible');
    });

    Site.ticker.add(function (dt) {
      if (!visible && !preview.classList.contains('is-visible')) return;
      pos.x = Site.damp(pos.x, pos.tx, 9, dt);
      pos.y = Site.damp(pos.y, pos.ty, 9, dt);
      var rot = Site.clamp((pos.tx - pos.x) * 0.05, -10, 10);
      preview.style.transform = 'translate3d(' + pos.x.toFixed(1) + 'px,' + pos.y.toFixed(1) + 'px,0)';
      inner.style.setProperty('--rot', rot.toFixed(2) + 'deg');
    });
  }

  /* ==========================================================================
     ÉTUDE DE CAS
     ========================================================================== */
  var caseEl = qs('[data-case]');
  var panel = qs('[data-case-panel]');
  var caseMedia = qs('[data-case-media]');
  var caseBody = qs('[data-case-body]');
  var caseIndex = qs('[data-case-index]');
  var closeBtn = qs('[data-case-close]');
  var outside = qsa('main, .nav, .footer');
  var openState = null; // { list: 'p' | 'a', index, source }

  function getItem(kind, i) {
    if (kind === 'p') return projects[i];
    var a = archive[i];
    return {
      id: 'archive-' + i,
      title: a.title,
      client: a.client,
      categoryLabel: a.type,
      year: a.year,
      role: a.role || a.type,
      format: a.format || '—',
      duration: a.duration || '',
      variant: a.variant,
      palette: a.palette,
      glyph: a.glyph,
      poster: a.poster,
      video: a.video,
      embed: a.embed,
      summary: a.summary || 'Projet d’archive. Ajoutez un résumé, des images et des crédits dans content.js.',
      body: a.body || ''
    };
  }

  function caseMediaHTML(p) {
    if (p.embed) {
      return '<iframe src="' + esc(Site.toEmbed(p.embed)) + '" title="' + esc(p.title) + '" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>';
    }
    if (p.video) return '<video src="' + esc(p.video) + '" controls playsinline preload="metadata"' + (p.poster ? ' poster="' + esc(p.poster) + '"' : '') + '></video>';
    return visual(p, 'case__visual') +
      '<div class="case__media-ui label label--light" aria-hidden="true"><span>' + esc(p.categoryLabel) + ' — ' + esc(p.year) + '</span><span>' + esc(p.duration) + '</span></div>';
  }

  function caseBodyHTML(p, kind, i) {
    var total = kind === 'p' ? projects.length : archive.length;
    var next = getItem(kind, (i + 1) % total);
    var stills = (p.stills || []).map(function (s) {
      return '<figure class="case__still">' + Site.mediaPlaceholder(s[0], s[1], s[2]) + '</figure>';
    }).join('');
    var credits = (p.credits || []).map(function (c) {
      return '<li><span>' + esc(c[0]) + '</span><span>' + esc(c[1]) + '</span></li>';
    }).join('');

    return (
      '<header class="case__head" style="--i:0">' +
        '<span class="label">' + esc(p.categoryLabel) + ' · ' + esc(p.year) + '</span>' +
        '<h2 class="case__title" id="case-title">' + esc(p.title) + '</h2>' +
        '<p class="case__client">' + esc(p.client) + '</p>' +
      '</header>' +
      '<dl class="case__meta" style="--i:1">' +
        '<div><dt class="label">Client</dt><dd>' + esc(p.client) + '</dd></div>' +
        '<div><dt class="label">Rôle</dt><dd>' + esc(p.role) + '</dd></div>' +
        '<div><dt class="label">Année</dt><dd>' + esc(p.year) + '</dd></div>' +
        '<div><dt class="label">Format · Durée</dt><dd>' + esc(p.format) + (p.duration ? ' — ' + esc(p.duration) : '') + '</dd></div>' +
      '</dl>' +
      '<section class="case__story" style="--i:2">' +
        '<span class="label">Le projet</span>' +
        '<div><p>' + esc(p.summary) + '</p>' + (p.body ? '<p>' + esc(p.body) + '</p>' : '') + '</div>' +
      '</section>' +
      (stills ? '<div class="case__gallery" style="--i:3">' + stills + '</div>' : '') +
      (credits ? '<section class="case__credits" style="--i:4"><span class="label">Crédits</span><ul>' + credits + '</ul></section>' : '') +
      '<button class="case__next" type="button" style="--i:5" data-case-next data-cursor="hover">' +
        '<span><span class="label">' + (kind === 'p' ? 'Projet suivant' : 'Archive suivante') + '</span>' +
        '<span class="case__next-title">' + esc(next.title) + '</span></span>' + ARROW_R +
      '</button>'
    );
  }

  function fill(kind, i) {
    var p = getItem(kind, i);
    var total = kind === 'p' ? projects.length : archive.length;
    caseMedia.innerHTML = caseMediaHTML(p);
    caseBody.innerHTML = caseBodyHTML(p, kind, i);
    caseIndex.textContent = (kind === 'p' ? 'Projet ' : 'Archive ') + Site.pad(i + 1) + ' / ' + Site.pad(total);
    if (history.replaceState) history.replaceState(null, '', '#projet/' + p.id);
  }

  function rectInsets(el) {
    if (!el) return null;
    var r = el.getBoundingClientRect();
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    if (r.bottom < 0 || r.top > vh || r.width === 0) return null;
    return {
      t: Math.max(0, r.top) + 'px',
      r: Math.max(0, vw - r.right) + 'px',
      b: Math.max(0, vh - r.bottom) + 'px',
      l: Math.max(0, r.left) + 'px'
    };
  }

  function setInsets(ins) {
    ins = ins || { t: '50%', r: '0%', b: '50%', l: '0%' };
    caseEl.style.setProperty('--ct', ins.t);
    caseEl.style.setProperty('--cr', ins.r);
    caseEl.style.setProperty('--cb', ins.b);
    caseEl.style.setProperty('--cl', ins.l);
  }

  var lastFocus = null;
  var readyTimer;

  function openCase(kind, i, source) {
    if (!caseEl) return;
    lastFocus = document.activeElement;
    openState = { kind: kind, index: i, source: source };
    fill(kind, i);
    panel.scrollTop = 0;
    setInsets(rectInsets(source));
    caseEl.classList.add('is-open');
    caseEl.setAttribute('aria-hidden', 'false');
    outside.forEach(function (n) { n.inert = true; });
    Site.lockScroll(true);
    document.dispatchEvent(new CustomEvent('site:cursor-reset'));
    void panel.offsetWidth;
    requestAnimationFrame(function () {
      caseEl.classList.add('is-expanded');
    });
    clearTimeout(readyTimer);
    readyTimer = setTimeout(function () {
      caseEl.classList.add('is-ready');
      closeBtn.focus({ preventScroll: true });
    }, Site.reduceMotion ? 0 : 650);
  }

  function closeCase() {
    if (!openState) return;
    var src = openState.kind === 'p'
      ? qs('.card[data-index="' + openState.index + '"] .card__media', grid)
      : openState.source;
    caseEl.classList.remove('is-ready');
    setInsets(rectInsets(src));
    caseEl.classList.remove('is-expanded');
    outside.forEach(function (n) { n.inert = false; });
    Site.lockScroll(false);
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    var v = qs('video', caseMedia);
    if (v) v.pause();
    openState = null;
    setTimeout(function () {
      if (openState) return;
      caseEl.classList.remove('is-open');
      caseEl.setAttribute('aria-hidden', 'true');
      caseMedia.innerHTML = '';
    }, Site.reduceMotion ? 0 : 1100);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  function nextCase() {
    if (!openState) return;
    var total = openState.kind === 'p' ? projects.length : archive.length;
    var i = (openState.index + 1) % total;
    openState.index = i;
    caseEl.classList.remove('is-ready');
    setTimeout(function () {
      fill(openState.kind, i);
      panel.scrollTo({ top: 0, behavior: 'auto' });
      requestAnimationFrame(function () { caseEl.classList.add('is-ready'); });
    }, 450);
  }

  document.addEventListener('click', function (e) {
    var card = e.target.closest('[data-case-open]');
    if (card) {
      e.preventDefault();
      openCase('p', +card.dataset.caseOpen, qs('.card__media', card));
      return;
    }
    var arch = e.target.closest('[data-archive-open]');
    if (arch) {
      e.preventDefault();
      openCase('a', +arch.dataset.archiveOpen, arch);
      return;
    }
    if (e.target.closest('[data-case-next]')) nextCase();
    if (e.target.closest('[data-case-close]')) closeCase();
  });

  document.addEventListener('keydown', function (e) {
    if (!openState) return;
    if (e.key === 'Escape') { e.preventDefault(); closeCase(); }
    else Site.trapFocus(caseEl, e);
  });

  // parallaxe de l'image d'en-tête dans l'étude de cas
  if (panel) {
    panel.addEventListener('scroll', function () {
      caseEl.classList.toggle('is-scrolled', panel.scrollTop > caseMedia.offsetHeight - 80);
      var m = caseMedia.firstElementChild;
      if (m && !Site.reduceMotion) m.style.translate = '0 ' + (panel.scrollTop * 0.35).toFixed(1) + 'px';
    }, { passive: true });
  }

  /* ---- Lien direct #projet/<id> ------------------------------------------------- */
  function openFromHash() {
    var m = /^#projet\/(.+)$/.exec(location.hash);
    if (!m) return;
    var id = decodeURIComponent(m[1]);
    var pi = projects.findIndex(function (p) { return p.id === id; });
    if (pi > -1) return openCase('p', pi, null);
    var am = /^archive-(\d+)$/.exec(id);
    if (am && archive[+am[1]]) openCase('a', +am[1], null);
  }

  /* ---- Init ---------------------------------------------------------------------- */
  renderCards();
  renderFilters();
  renderArchive();
  bindCards();
  bindArchivePreview();
  Site.splitRoll(document);

  function placePill() { movePill(qs('.filter.is-active', filtersEl)); }
  window.addEventListener('resize', placePill);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placePill);
  placePill();

  document.addEventListener('site:loaded', openFromHash);

  Site.work = { open: openCase, close: closeCase };
})();
