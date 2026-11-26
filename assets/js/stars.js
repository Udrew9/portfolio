/* ==========================================================================
   CHAMP D'ÉTOILES — 3 profondeurs, parallaxe souris/scroll, traînées
   quand on défile vite (effet "vitesse lumière" discret), étoiles filantes
   ========================================================================== */
(function () {
  'use strict';

  var Site = window.Site;
  var canvas = Site.qs('canvas.stars');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');

  var W = 0;
  var H = 0;
  var dpr = 1;
  var stars = [];
  var shooting = null;
  var nextShoot = 6 + Math.random() * 8;
  var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  var time = 0;

  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var count = Math.round((W * H) / 5600);
    stars = [];
    for (var i = 0; i < count; i++) {
      var z = Math.pow(Math.random(), 2.2) * 0.85 + 0.15; // majorité lointaine
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H * 3,
        z: z,
        r: 0.35 + z * 1.05,
        a: 0.18 + z * 0.62,
        tw: Math.random() * Math.PI * 2,
        ts: 0.6 + Math.random() * 1.8
      });
    }
    if (Site.reduceMotion) draw(0);
  }

  window.addEventListener('pointermove', function (e) {
    mouse.tx = (e.clientX / W) * 2 - 1;
    mouse.ty = (e.clientY / H) * 2 - 1;
  }, { passive: true });

  function draw(dt) {
    time += dt;
    mouse.x = Site.damp(mouse.x, mouse.tx, 2.2, dt || 0.016);
    mouse.y = Site.damp(mouse.y, mouse.ty, 2.2, dt || 0.016);

    var sy = window.scrollY;
    var vel = Site.scroll ? Site.scroll.velocity() : 0;
    var span = H * 3;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffffff';

    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var y = s.y - sy * s.z * 0.14 + mouse.y * s.z * 10;
      y = ((y % span) + span) % span;
      if (y > H + 20) continue;
      var x = s.x + mouse.x * s.z * 16;
      var tw = Site.reduceMotion ? 1 : 0.72 + 0.28 * Math.sin(time * s.ts + s.tw);
      var alpha = s.a * tw;
      var streak = Math.min(42, Math.abs(vel) * s.z * 0.018);

      ctx.globalAlpha = alpha;
      if (streak > 1.5) {
        ctx.lineWidth = s.r;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + (vel > 0 ? streak : -streak));
        ctx.stroke();
      } else if (s.r < 0.9) {
        ctx.fillRect(x, y, s.r * 1.4, s.r * 1.4);
      } else {
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // étoile filante occasionnelle
    if (!Site.reduceMotion) {
      nextShoot -= dt;
      if (!shooting && nextShoot <= 0) {
        var ang = (Math.PI / 180) * (155 + Math.random() * 20);
        shooting = {
          x: W * (0.45 + Math.random() * 0.55),
          y: H * Math.random() * 0.4,
          vx: Math.cos(ang) * 900,
          vy: -Math.sin(ang) * 900 * -1,
          life: 0,
          max: 0.9 + Math.random() * 0.5
        };
        nextShoot = 9 + Math.random() * 12;
      }
      if (shooting) {
        shooting.life += dt;
        shooting.x += shooting.vx * dt;
        shooting.y += shooting.vy * dt;
        var k = shooting.life / shooting.max;
        var len = 120;
        var nx = shooting.vx / 900;
        var ny = shooting.vy / 900;
        var grad = ctx.createLinearGradient(shooting.x, shooting.y, shooting.x - nx * len, shooting.y - ny * len);
        grad.addColorStop(0, 'rgba(255,255,255,0.9)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = Math.sin(Math.min(1, k) * Math.PI);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(shooting.x, shooting.y);
        ctx.lineTo(shooting.x - nx * len, shooting.y - ny * len);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        if (k >= 1) shooting = null;
      }
    }
    ctx.globalAlpha = 1;
  }

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(build, 150);
  });

  build();

  if (!Site.reduceMotion) {
    Site.ticker.add(function (dt) {
      if (!document.hidden) draw(dt);
    });
  }
})();
