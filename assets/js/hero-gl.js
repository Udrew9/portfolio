/* ==========================================================================
   HERO WEBGL — métal liquide chromé (metaballs en raymarching)
   - environnement "studio" procédural : softbox, horizon, reflets irisés
   - interaction : la souris attire une goutte, excite la surface, le clic
     déclenche une impulsion ; le scroll fait dériver la forme
   - qualité adaptative, pause hors écran, repli CSS si WebGL indisponible
   ========================================================================== */
(function () {
  'use strict';

  var hero = document.querySelector('.hero');
  var canvas = document.querySelector('.hero__gl');
  if (!hero || !canvas) return;

  var gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance'
  });
  if (!gl) return;

  var VERT = 'attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}';

  var FRAG = [
    'precision highp float;',
    'uniform vec2 uRes;',
    'uniform float uTime;',
    'uniform vec2 uMouse;',
    'uniform float uScroll;',
    'uniform float uIntro;',
    'uniform float uEnergy;',
    'uniform float uPulse;',
    'uniform vec3 uFrame;', // x: décalage x, y: décalage y, z: distance caméra
    '#define PI 3.14159265',

    // Palette irisée de la référence : argent -> sauge -> ambre -> sang-de-bœuf
    'vec3 iri(float x){',
    '  vec3 c0=vec3(0.86,0.88,0.93);',
    '  vec3 c1=vec3(0.627,0.878,0.671);',
    '  vec3 c2=vec3(1.0,0.675,0.18);',
    '  vec3 c3=vec3(0.647,0.176,0.145);',
    '  x=fract(x)*4.0;',
    '  float f=smoothstep(0.0,1.0,fract(x));',
    '  if(x<1.0) return mix(c0,c1,f);',
    '  if(x<2.0) return mix(c1,c2,f);',
    '  if(x<3.0) return mix(c2,c3,f);',
    '  return mix(c3,c0,f);',
    '}',

    'mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}',

    'float smin(float a,float b,float k){',
    '  float h=clamp(0.5+0.5*(b-a)/k,0.0,1.0);',
    '  return mix(b,a,h)-k*h*(1.0-h);',
    '}',

    'float map(vec3 p){',
    '  float t=uTime*0.32;',
    '  float spread=1.0+uPulse*0.55+uScroll*0.7;',
    '  p.y-=uScroll*0.9;',
    '  float s=mix(0.15,1.0,uIntro);',
    '  p/=s;',
    '  vec3 a=vec3(sin(t*1.1)*0.85,cos(t*0.9)*0.5,sin(t*0.7)*0.35)*spread;',
    '  vec3 b=vec3(cos(t*0.8)*-0.8,sin(t*1.3)*0.55,cos(t*0.6)*0.45)*spread;',
    '  vec3 c=vec3(sin(t*0.6+2.0)*0.35,sin(t*0.9+1.0)*-0.85,cos(t*0.5)*0.3)*spread;',
    '  vec3 m=vec3(uMouse.x*1.3,uMouse.y*0.85,0.7);',
    '  float d=length(p)-0.9;',
    '  d=smin(d,length(p-a)-0.5,0.55);',
    '  d=smin(d,length(p-b)-0.42,0.55);',
    '  d=smin(d,length(p-c)-0.33,0.5);',
    '  d=smin(d,length(p-m)-0.25,0.65);',
    '  float amp=0.026+uEnergy*0.05+uPulse*0.07;',
    '  d+=amp*sin(p.x*3.7+t*2.1)*sin(p.y*4.1-t*1.7)*sin(p.z*3.3+t*1.3);',
    '  return d*s;',
    '}',

    'vec3 calcNormal(vec3 p){',
    '  const vec2 k=vec2(1.0,-1.0);',
    '  const float h=0.0015;',
    '  return normalize(k.xyy*map(p+k.xyy*h)+k.yyx*map(p+k.yyx*h)+k.yxy*map(p+k.yxy*h)+k.xxx*map(p+k.xxx*h));',
    '}',

    // Environnement de studio : c'est lui qui "fait" le chrome
    'vec3 env(vec3 r){',
    '  r.xz*=rot(uTime*0.06+uMouse.x*0.5);',
    '  r.yz*=rot(uMouse.y*0.15);',
    '  float y=r.y;',
    '  float ang=atan(r.x,r.z)/PI;',
    '  vec3 col=y>0.0',
    '    ? mix(vec3(0.03,0.03,0.035),vec3(0.2,0.205,0.225),smoothstep(0.0,1.0,y))',
    '    : mix(vec3(0.05,0.05,0.055),vec3(0.01),smoothstep(0.0,-0.6,y));',
    '  vec3 tint=iri(ang*0.5+uTime*0.015);',
    '  col+=tint*exp(-abs(y)*14.0)*0.75;',
    '  col+=vec3(1.0)*exp(-abs(y-0.015)*160.0)*0.55;',
    '  col+=vec3(1.25)*smoothstep(0.72,0.78,y)*smoothstep(0.55,0.25,abs(r.x));',
    '  float s1=smoothstep(0.075,0.05,abs(ang+0.42))*smoothstep(-0.05,0.15,y)*smoothstep(0.9,0.55,y);',
    '  float s2=smoothstep(0.03,0.018,abs(ang-0.28))*smoothstep(0.05,0.25,y)*smoothstep(0.95,0.6,y);',
    '  float s3=smoothstep(0.05,0.03,abs(abs(ang)-0.86))*smoothstep(-0.1,0.2,y)*smoothstep(0.8,0.4,y);',
    '  col+=vec3(1.5)*s1+vec3(1.15)*s2+tint*0.9*s3;',
    '  col+=vec3(0.12,0.12,0.13)*smoothstep(-0.2,-0.6,y)*smoothstep(0.6,0.0,abs(r.x));',
    '  return col;',
    '}',

    'void main(){',
    '  vec2 uv=(gl_FragCoord.xy-0.5*uRes)/uRes.y;',
    '  uv-=uFrame.xy;',
    '  vec3 ro=vec3(0.0,0.0,uFrame.z);',
    '  vec3 rd=normalize(vec3(uv,-1.75));',
    '  float yaw=uMouse.x*0.12;',
    '  float pitch=uMouse.y*0.08;',
    '  ro.xz*=rot(yaw); rd.xz*=rot(yaw);',
    '  ro.yz*=rot(pitch); rd.yz*=rot(pitch);',

    '  vec3 col=vec3(0.0);',
    '  float alpha=0.0;',
    '  float minD=10.0;',

    // sphère englobante : on ne marche que là où la forme peut exister
    '  vec3 center=vec3(0.0,uScroll*0.9,0.0);',
    '  vec3 oc=ro-center;',
    '  float R=2.9;',
    '  float b=dot(oc,rd);',
    '  float c=dot(oc,oc)-R*R;',
    '  float h=b*b-c;',
    '  if(h>0.0){',
    '    h=sqrt(h);',
    '    float t=max(-b-h,0.0);',
    '    float tMax=-b+h;',
    '    bool hit=false;',
    '    for(int i=0;i<80;i++){',
    '      vec3 p=ro+rd*t;',
    '      float d=map(p);',
    '      minD=min(minD,d);',
    '      if(d<0.001*t){hit=true;break;}',
    '      t+=d*0.8;',
    '      if(t>tMax) break;',
    '    }',
    '    if(hit){',
    '      vec3 p=ro+rd*t;',
    '      vec3 n=calcNormal(p);',
    '      vec3 r=reflect(rd,n);',
    '      float ndv=max(dot(n,-rd),0.0);',
    '      float fres=pow(1.0-ndv,3.0);',
    '      vec3 refl=env(r);',
    '      float ao=clamp(map(p+n*0.3)/0.3,0.0,1.0);',
    '      vec3 base=refl*mix(0.35,1.0,ao);',
    '      vec3 film=iri(fres*0.9+n.y*0.25+uTime*0.02);',
    '      base=mix(base,base*film*1.5+film*0.08,clamp(fres*0.85,0.0,1.0));',
    '      base*=vec3(0.95,0.965,1.0);',
    '      col=1.0-exp(-base*1.35);',
    '      alpha=1.0;',
    '    }',
    '  }',

    // halo + nébuleuse irisée très discrète (composition prémultipliée)
    '  float halo=exp(-max(minD,0.0)*3.5)*0.32*uIntro;',
    '  vec2 bc=uv-vec2(0.0,uScroll*0.25);',
    '  float neb=exp(-dot(bc,bc)*2.2)*0.2*uIntro;',
    '  float g=clamp(halo+neb,0.0,1.0);',
    '  vec3 glow=iri(atan(uv.y,uv.x)/(2.0*PI)+uTime*0.02)*g;',
    '  col=col*alpha+glow*(1.0-alpha);',
    '  alpha=alpha+g*(1.0-alpha);',
    '  gl_FragColor=vec4(col,alpha);',
    '}'
  ].join('\n');

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('[hero-gl] shader:', gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }

  var vs = compile(gl.VERTEX_SHADER, VERT);
  var fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;

  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('[hero-gl] link:', gl.getProgramInfoLog(prog));
    return;
  }
  gl.useProgram(prog);

  // triangle plein écran
  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  var U = {};
  ['uRes', 'uTime', 'uMouse', 'uScroll', 'uIntro', 'uEnergy', 'uPulse', 'uFrame'].forEach(function (n) {
    U[n] = gl.getUniformLocation(prog, n);
  });

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  var quality = coarse ? 0.55 : 0.8;
  var aspect = 1;
  var frameCfg = [0, 0, 5.2];

  function resize() {
    var rect = hero.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var k = dpr * quality;
    var w = Math.max(2, Math.round(rect.width * k));
    var h = Math.max(2, Math.round(rect.height * k));
    var maxPx = coarse ? 7e5 : 1.5e6;
    if (w * h > maxPx) {
      var f = Math.sqrt(maxPx / (w * h));
      w = Math.round(w * f);
      h = Math.round(h * f);
    }
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    aspect = rect.width / Math.max(1, rect.height);

    // cadrage : forme à droite sur grand écran, centrée et reculée en portrait
    if (aspect > 1.15) {
      frameCfg = [0.3 * Math.min(aspect, 2.1) / 1.78, 0.02, 5.2];
    } else {
      var portrait = Math.min(1, aspect * 1.25);
      frameCfg = [0, 0.16, 5.2 / Math.max(portrait, 0.55)];
    }
    if (reduceMotion) draw(performance.now());
  }

  // ---- État interactif -------------------------------------------------------
  var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  var energy = 0;
  var pulse = 0;
  var intro = reduceMotion ? 1 : 0;
  var introStart = null;
  var t0 = performance.now();

  window.addEventListener('pointermove', function (e) {
    var nx = (e.clientX / window.innerWidth) * 2 - 1;
    var ny = -((e.clientY / window.innerHeight) * 2 - 1);
    energy = Math.min(1, energy + Math.hypot(nx - mouse.tx, ny - mouse.ty) * 1.8);
    mouse.tx = nx;
    mouse.ty = ny;
  }, { passive: true });

  hero.addEventListener('pointerdown', function (e) {
    if (e.target.closest('a, button')) return;
    pulse = 1;
    energy = 1;
  });

  document.addEventListener('site:loaded', function () {
    introStart = performance.now();
  });

  function easeOutExpo(x) {
    return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
  }

  function draw(now) {
    var time = (now - t0) / 1000;
    var scroll = Math.min(1, Math.max(0, window.scrollY / Math.max(1, hero.offsetHeight)));
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform1f(U.uTime, reduceMotion ? 12.0 : time);
    gl.uniform2f(U.uMouse, mouse.x, mouse.y);
    gl.uniform1f(U.uScroll, scroll);
    gl.uniform1f(U.uIntro, intro);
    gl.uniform1f(U.uEnergy, energy);
    gl.uniform1f(U.uPulse, pulse);
    gl.uniform3f(U.uFrame, frameCfg[0], frameCfg[1], frameCfg[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ---- Boucle ----------------------------------------------------------------
  var visible = true;
  var running = false;
  var last = 0;
  var acc = 0;
  var frames = 0;
  var first = true;

  function loop(now) {
    if (!visible || document.hidden) {
      running = false;
      return;
    }
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;

    var k = 1 - Math.exp(-dt * 3.2);
    mouse.x += (mouse.tx - mouse.x) * k;
    mouse.y += (mouse.ty - mouse.y) * k;
    energy *= Math.exp(-dt * 1.5);
    pulse *= Math.exp(-dt * 1.7);
    if (introStart !== null) intro = easeOutExpo(Math.min(1, (now - introStart) / 2600));

    draw(now);

    if (first) {
      first = false;
      hero.classList.add('is-gl');
    }

    // qualité adaptative : si le GPU peine, on baisse la résolution interne
    acc += dt;
    frames++;
    if (acc > 1.2) {
      var avg = acc / frames;
      if (avg > 1 / 42 && quality > 0.4) {
        quality *= 0.84;
        resize();
      }
      acc = 0;
      frames = 0;
    }
    requestAnimationFrame(loop);
  }

  function start() {
    if (running || reduceMotion) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(loop);
  }

  new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
    if (visible) start();
  }).observe(hero);

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) start();
  });

  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault();
    running = false;
    visible = false;
    hero.classList.remove('is-gl');
  });

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 120);
  });

  resize();
  if (reduceMotion) {
    draw(performance.now());
    hero.classList.add('is-gl');
  } else {
    start();
  }
})();
