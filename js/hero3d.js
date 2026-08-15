/* ============================================================
   MONISHKA — 3D HERO (WebGL)
   The brush, pen and laptop as real 3D objects floating around
   MONISHKA. The 2D line-art illustration remains the fallback
   whenever WebGL / THREE is unavailable or motion is reduced.

   Integration notes:
   - The canvas (#hero3d) covers the whole hero at z-index 0.
   - html.webgl is added only once the scene is built; CSS then
     hides .hero-svg and pins .hero-figure-wrap, whose .hotspot
     and .otag children are moved each frame to track the 3D
     objects (so all existing hover/label/cursor CSS keeps working).
   ============================================================ */
(() => {
  'use strict';

  // the preview build inlines this file alongside its <script src> tag,
  // so guard against double boot (two renderers on one canvas)
  if (window.__MONISHKA_HERO3D__) return;
  window.__MONISHKA_HERO3D__ = true;

  const boot = () => {
    const hero = document.querySelector('.hero');
    const canvas = document.getElementById('hero3d');
    const wrap = document.querySelector('.hero-figure-wrap');
    if (!hero || !canvas || !wrap) return;
    if (!window.THREE) return;
    if (window.MONISHKA.reduced) return; // reduced motion keeps the static illustration

    /* ---- WebGL capability check (before committing to 3D) ---- */
    let ok = false;
    try {
      const t = document.createElement('canvas');
      ok = !!(t.getContext('webgl') || t.getContext('experimental-webgl'));
    } catch (e) { ok = false; }
    if (!ok) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (e) { return; }

    const T = THREE;
    const SMOOTH = window.MONISHKA.smooth;
    const now = () => performance.now();
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const ease01 = (p, a, b) => {
      if (p <= a) return 0;
      if (p >= b) return 1;
      const t = (p - a) / (b - a);
      return 1 - Math.pow(1 - t, 3);
    };

    /* ============================================================
       SCENE / CAMERA / LIGHTS
       ============================================================ */
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 16);
    camera.lookAt(0, 0, 0);

    scene.add(new T.AmbientLight(0xf3ebdd, 0.75));
    const key = new T.DirectionalLight(0xfff3e0, 0.9);
    key.position.set(4, 6, 7);
    scene.add(key);
    const rim = new T.DirectionalLight(0xff5a5f, 0.4);
    rim.position.set(-6, -3, 4);
    scene.add(rim);
    const glow = new T.PointLight(0xff5a5f, 0, 7);
    glow.position.set(0, 0, 3);
    scene.add(glow);

    renderer.setClearColor(0x000000, 0); // transparent over the paper background

    /* ============================================================
       TEXTURES
       ============================================================ */
    function makeCodeTexture() {
      const c = document.createElement('canvas');
      c.width = 640; c.height = 400;
      const x = c.getContext('2d');
      x.fillStyle = '#0B111D';
      x.fillRect(0, 0, 640, 400);
      x.font = '20px "Space Mono", Menlo, Consolas, monospace';
      const lines = [
        ['const brush = () => {', '#F3EBDD', 0.9],
        ['  paint(ideas, color: coral)', '#7C9FFF', 0.85],
        ['  ship(them)', '#D8FF3E', 0.9],
        ['}', '#F3EBDD', 0.9],
        ['brush()', '#FF5A5F', 0.95]
      ];
      lines.forEach(([txt, col, o], i) => {
        x.globalAlpha = o;
        x.fillStyle = col;
        x.fillText(txt, 30, 56 + i * 52);
      });
      x.globalAlpha = 1;
      x.fillStyle = '#D8FF3E';
      x.fillRect(470, 260, 13, 25); // blinking caret
      return c;
    }

    function makeShadowTexture() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const x = c.getContext('2d');
      const g = x.createRadialGradient(128, 128, 6, 128, 128, 122);
      g.addColorStop(0, 'rgba(22, 19, 15, 0.55)');
      g.addColorStop(1, 'rgba(22, 19, 15, 0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 256, 256);
      return new T.CanvasTexture(c);
    }

    function makeSprite(text, color, opacity, px) {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 96;
      const x = c.getContext('2d');
      x.font = (px || 40) + 'px "Space Mono", Menlo, Consolas, monospace';
      x.fillStyle = color;
      x.fillText(text, 8, 64);
      const tex = new T.CanvasTexture(c);
      const m = new T.SpriteMaterial({ map: tex, transparent: true, opacity, depthWrite: false });
      const s = new T.Sprite(m);
      s.scale.set(4.4, 0.41, 1);
      return s;
    }

    const shadowTex = makeShadowTexture();

    /* ============================================================
       OBJECT BUILDERS — brush / pen / laptop
       (all built pointing along +Y, then rotated into place)
       ============================================================ */
    function buildBrush() {
      const g = new T.Group();
      const green = new T.MeshStandardMaterial({ color: 0x3d4336, roughness: 0.72, metalness: 0.12, transparent: true });
      const wear = new T.MeshStandardMaterial({ color: 0x2c3127, roughness: 0.8, metalness: 0.05, transparent: true });
      const silver = new T.MeshStandardMaterial({ color: 0xb8b2a4, roughness: 0.32, metalness: 0.7, transparent: true });
      const bristle = new T.MeshStandardMaterial({ color: 0x8a8272, roughness: 0.95, metalness: 0, transparent: true });
      const paint = new T.MeshStandardMaterial({ color: 0xff5a5f, roughness: 0.7, metalness: 0.05, transparent: true });

      const handle = new T.Mesh(new T.CylinderGeometry(0.16, 0.2, 2.2, 18), green);
      handle.position.y = 1.1;
      const r1 = new T.Mesh(new T.CylinderGeometry(0.165, 0.165, 0.05, 14), wear);
      r1.position.y = 0.55;
      const r2 = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.04, 14), wear);
      r2.position.y = 1.72;
      const smudge = new T.Mesh(new T.SphereGeometry(0.12, 12, 10), paint);
      smudge.position.set(0.07, 1.28, 0.09);
      smudge.scale.set(1, 0.55, 0.75);
      const ferrule = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 0.42, 16), silver);
      ferrule.position.y = 2.36;
      const bristles = new T.Mesh(new T.CylinderGeometry(0.072, 0.13, 0.8, 14), bristle);
      bristles.position.y = 2.92;
      const tip = new T.Mesh(new T.ConeGeometry(0.055, 0.3, 12), paint);
      tip.position.y = 3.44;
      const d1 = new T.Mesh(new T.SphereGeometry(0.045, 8, 8), paint);
      d1.position.set(0.09, 2.52, 0.13);
      const d2 = new T.Mesh(new T.SphereGeometry(0.03, 8, 8), paint);
      d2.position.set(-0.08, 2.48, -0.1);

      g.add(handle, r1, r2, smudge, ferrule, bristles, tip, d1, d2);
      return g;
    }

    function buildPen() {
      const g = new T.Group();
      const maroon = new T.MeshStandardMaterial({ color: 0x54211d, roughness: 0.5, metalness: 0.18, transparent: true });
      const gold = new T.MeshStandardMaterial({ color: 0xa8844f, roughness: 0.28, metalness: 0.85, transparent: true });
      const dark = new T.MeshStandardMaterial({ color: 0x46536b, roughness: 0.6, metalness: 0.1, transparent: true });
      const ink = new T.MeshStandardMaterial({ color: 0xff5a5f, roughness: 0.6, metalness: 0.05, transparent: true });

      const barrel = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 2.1, 18), maroon);
      barrel.position.y = 0.15;
      const cap = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 0.92, 18), maroon);
      cap.position.y = -1.16;
      const band = new T.Mesh(new T.CylinderGeometry(0.152, 0.152, 0.09, 18), gold);
      band.position.y = -0.72;
      const fin = new T.Mesh(new T.SphereGeometry(0.15, 14, 10), gold);
      fin.position.y = -1.64;
      const clip = new T.Mesh(new T.BoxGeometry(0.03, 0.56, 0.05), gold);
      clip.position.set(0.17, -1.02, 0);
      const nib = new T.Mesh(new T.ConeGeometry(0.055, 0.55, 10), gold);
      nib.position.y = 1.62;
      nib.scale.z = 0.55;
      const grip = new T.Mesh(new T.CylinderGeometry(0.115, 0.125, 0.34, 16), dark);
      grip.position.y = 1.02;
      const drop = new T.Mesh(new T.SphereGeometry(0.035, 8, 8), ink);
      drop.position.set(0.1, -0.85, 0.12);

      g.add(barrel, cap, band, fin, clip, nib, grip, drop);
      return g;
    }

    function buildLaptop() {
      const g = new T.Group();
      const body = new T.MeshStandardMaterial({ color: 0x101827, roughness: 0.5, metalness: 0.3, transparent: true });
      const screenBack = new T.MeshStandardMaterial({ color: 0x0b111d, roughness: 0.42, metalness: 0.25, transparent: true });
      const deckMat = new T.MeshStandardMaterial({ color: 0x26324a, roughness: 0.7, metalness: 0.1, transparent: true });

      // base
      const base = new T.Mesh(new T.BoxGeometry(2.7, 0.1, 1.85), body);
      const deck = new T.Mesh(new T.BoxGeometry(2.05, 0.016, 0.9), deckMat);
      deck.position.set(0, 0.062, 0.18);
      const tp = new T.Mesh(new T.BoxGeometry(0.5, 0.014, 0.34), deckMat);
      tp.position.set(0, 0.062, -0.46);
      // stickers on the deck (nod to the reference laptop)
      const s1 = new T.Mesh(new T.BoxGeometry(0.26, 0.016, 0.2), new T.MeshStandardMaterial({ color: 0xf3ebdd, roughness: 0.6, transparent: true }));
      s1.position.set(-0.92, 0.064, 0.58);
      const s2 = new T.Mesh(new T.BoxGeometry(0.18, 0.016, 0.18), new T.MeshStandardMaterial({ color: 0xff5a5f, roughness: 0.7, transparent: true }));
      s2.position.set(0.88, 0.064, 0.62);

      // screen — hinged at the back edge, tilted open
      const hinge = new T.Group();
      hinge.position.set(0, 0.05, 0.92);
      const scr = new T.Mesh(new T.BoxGeometry(2.6, 1.7, 0.07), screenBack);
      scr.position.y = 0.85;
      hinge.add(scr);
      const codeMat = new T.MeshBasicMaterial({ map: new T.CanvasTexture(makeCodeTexture()), transparent: true, opacity: 0.88 });
      const code = new T.Mesh(new T.PlaneGeometry(2.45, 1.55), codeMat);
      code.position.set(0, 0.85, 0.05);
      hinge.add(code);
      hinge.rotation.x = -1.12;

      g.add(base, deck, tp, s1, s2, hinge);
      return g;
    }

    /* ---- blueprint background (drifts opposite to the mouse) ---- */
    function buildBlueprint() {
      const g = new T.Group();
      const ink = () => new T.MeshBasicMaterial({ color: 0x7c9fff, transparent: true, opacity: 0.12 });
      const r1 = new T.Mesh(new T.TorusGeometry(3.7, 0.012, 6, 120), ink());
      const r2 = new T.Mesh(new T.TorusGeometry(2.65, 0.01, 6, 100), ink());
      const r3 = new T.Mesh(new T.TorusGeometry(1.62, 0.012, 6, 90), ink());
      r1.rotation.x = Math.PI / 2;
      r2.rotation.x = Math.PI / 2;
      r3.rotation.x = Math.PI / 2;
      r3.rotation.z = 0.45;
      const l1 = new T.MeshBasicMaterial({ color: 0x7c9fff, transparent: true, opacity: 0.1 });
      const h = new T.Mesh(new T.BoxGeometry(8.4, 0.009, 0.009), l1);
      const v = new T.Mesh(new T.BoxGeometry(0.009, 6.2, 0.009), l1);
      const diag = new T.Mesh(new T.BoxGeometry(11, 0.006, 0.006), l1.clone());
      diag.material.opacity = 0.08;
      diag.rotation.z = 0.785;
      g.add(r1, r2, r3, h, v, diag);
      g.position.z = -3.2;
      return g;
    }

    function buildParticles() {
      const N = 130;
      const pos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const r = 2.4 + Math.random() * 5.6;
        const a = Math.random() * Math.PI * 2;
        const b = Math.acos(2 * Math.random() - 1);
        pos[i * 3] = r * Math.sin(b) * Math.cos(a) * 1.4;
        pos[i * 3 + 1] = r * Math.cos(b) * 0.9;
        pos[i * 3 + 2] = -3.5 + Math.random() * 5;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      const mat = new T.PointsMaterial({ color: 0x16130f, size: 0.035, transparent: true, opacity: 0.42, sizeAttenuation: true });
      return new T.Points(geo, mat);
    }

    /* ============================================================
       ASSEMBLE THE SCENE
       ============================================================ */
    const blueprint = buildBlueprint();
    const particles = buildParticles();
    const spriteCode = makeSprite('const ideas = () => { return reality.map(imagination => experience) }', '#101827', 0.13, 34);
    spriteCode.position.set(4.4, -2.4, -2.6);
    const spriteFig = makeSprite('FIG. 01 — THE CREATIVE CYCLE', '#101827', 0.2, 30);
    spriteFig.position.set(-4.6, 3.15, -2.2);
    spriteFig.scale.set(3.6, 0.34, 1);
    const spriteScale = makeSprite('SCALE 1:1', '#101827', 0.14, 26);
    spriteScale.position.set(4.8, 3.2, -2.8);
    spriteScale.scale.set(2.2, 0.21, 1);

    const brush = buildBrush();
    const pen = buildPen();
    const laptop = buildLaptop();

    const makeShadow = (w, d) => {
      const s = new T.Mesh(
        new T.PlaneGeometry(w, d),
        new T.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0, depthWrite: false })
      );
      s.rotation.x = -Math.PI / 2;
      s.renderOrder = 1;
      scene.add(s);
      return s;
    };

    scene.add(blueprint, particles, spriteCode, spriteFig, spriteScale, brush, pen, laptop);

    /* ============================================================
       OBJECT STATE / CONFIG
       ============================================================ */
    const HOMES = {
      desktop: {
        brush: new T.Vector3(-3.35, -1.15, 1.3),
        pen: new T.Vector3(-0.75, 2.15, 2.5),
        laptop: new T.Vector3(3.3, -1.5, 1.1)
      },
      mobile: {
        brush: new T.Vector3(-2.05, -2.0, 2.1),
        pen: new T.Vector3(0, 1.6, 2.7),
        laptop: new T.Vector3(2.35, -1.6, 2.0)
      }
    };

    let mobile = false;
    const st = {
      mx: 0, my: 0, tx: 0, ty: 0,
      hover: { brush: 0, pen: 0, laptop: 0 },
      scroll: { brush: { x: 0, y: 0, rot: 0, fade: 0 }, pen: { x: 0, y: 0, rot: 0, fade: 0 }, laptop: { x: 0, y: 0, rot: 0, fade: 0 } }
    };

    const objs = {
      brush: {
        name: 'brush',
        group: brush, hot: document.querySelector('.hs-brush'), tag: document.querySelector('.otag-brush'),
        shadow: makeShadow(2.9, 1.8), shadowY: -2.6,
        home: HOMES.desktop.brush, depth: 0.35, scale: 1.18, rotZ: -0.42, rotY: 0.1,
        hoverRot: 0.22, hoverRotY: 0.12, orbit: 0.3, speed: 0.16, bob: 0.9, phase: 0.4,
        opacity: 1
      },
      pen: {
        name: 'pen',
        group: pen, hot: document.querySelector('.hs-pen'), tag: document.querySelector('.otag-pen'),
        shadow: makeShadow(2.5, 1.5), shadowY: -2.3,
        home: HOMES.desktop.pen, depth: 0.5, scale: 1.08, rotZ: 2.2, rotY: -0.15,
        hoverRot: -0.12, hoverRotY: -0.2, orbit: 0.22, speed: 0.13, bob: 0.75, phase: 2.1,
        opacity: 1
      },
      laptop: {
        name: 'laptop',
        group: laptop, hot: document.querySelector('.hs-laptop'), tag: document.querySelector('.otag-laptop'),
        shadow: makeShadow(3.2, 2.2), shadowY: -1.8,
        home: HOMES.desktop.laptop, depth: 0.7, scale: 1, rotZ: 0.06, rotY: 0,
        hoverRot: 0.06, hoverRotY: 0.2, orbit: 0.18, speed: 0.11, bob: 0.6, phase: 3.9,
        opacity: 1
      }
    };
    const objList = Object.keys(objs).map((k) => objs[k]);

    /* ---- entrance choreography — objects fly in staggered after
       the MONISHKA reveal, each from its own direction ---- */
    const bootT = performance.now();
    const intro = {
      brush: { start: 1.15, dur: 1.25, from: new T.Vector3(-7.5, -1.8, 3), rot: -0.9 },
      pen: { start: 2.15, dur: 1.2, from: new T.Vector3(0.2, 5.8, 3.4), rot: 1.6 },
      laptop: { start: 3.0, dur: 1.15, from: new T.Vector3(7.6, -0.4, 2.8), rot: 0.5 }
    };

    /* ---- shared helpers on the scene ---- */
    const setOpacity = (g, o) => {
      g.traverse((c) => {
        if (!c.material) return;
        const mats = Array.isArray(c.material) ? c.material : [c.material];
        mats.forEach((m) => { if (m.transparent) m.opacity = o; });
      });
    };

    const codeMat = (() => {
      let m = null;
      laptop.traverse((c) => { if (c.material && c.material.map && c.material.transparent) m = c.material; });
      return m;
    })();

    /* ============================================================
       RESIZE / HOMES
       ============================================================ */
    const resize = () => {
      const w = hero.clientWidth, h = hero.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      mobile = w < 760;
      const homes = mobile ? HOMES.mobile : HOMES.desktop;
      objList.forEach((o) => { o.home = homes[o.name]; });
      const camZ = mobile ? 20 : 16;
      camera.position.z = camZ;
      objList.forEach((o) => { o.shadowY = o.home.y - (mobile ? 1.1 : 1.0); });
    };
    window.addEventListener('resize', resize, { passive: true });
    resize();

    /* ============================================================
       SCROLL CHOREOGRAPHY — objects fan out toward their worlds
       (mirrors the 2D choreography in index.js)
       ============================================================ */
    if (SMOOTH) {
      const W = (vhPx) => vhPx * 0.11; // viewport px -> world units
      SMOOTH.addFx({
        el: hero,
        from: () => 0,
        to: () => window.innerHeight * 1.2,
        update: (p) => {
          const vh = window.innerHeight;
          st.scroll.brush.x = -W(ease01(p, 0.18, 0.9) * vh * 0.4);
          st.scroll.brush.y = W(ease01(p, 0.18, 0.9) * vh * 0.2);
          st.scroll.brush.rot = -ease01(p, 0.18, 0.9) * 0.24;
          st.scroll.brush.fade = ease01(p, 0.6, 0.95);
          st.scroll.pen.x = -W(ease01(p, 0.2, 0.9) * vh * 0.06);
          st.scroll.pen.y = W(ease01(p, 0.2, 0.9) * vh * 0.34);
          st.scroll.pen.rot = ease01(p, 0.2, 0.9) * 0.14;
          st.scroll.pen.fade = ease01(p, 0.6, 0.95);
          st.scroll.laptop.x = W(ease01(p, 0.22, 0.9) * vh * 0.42);
          st.scroll.laptop.y = W(ease01(p, 0.22, 0.9) * vh * 0.18);
          st.scroll.laptop.rot = ease01(p, 0.22, 0.9) * 0.1;
          st.scroll.laptop.fade = ease01(p, 0.6, 0.95);
        }
      });
    }

    /* ---- mouse parallax ---- */
    if (window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener('mousemove', (e) => {
        st.tx = (e.clientX / window.innerWidth - 0.5) * 2;
        st.ty = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
    }

    /* ============================================================
       FRAME LOOP
       ============================================================ */
    const v = new T.Vector3();
    let paused = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => {
        es.forEach((e) => { paused = !e.isIntersecting; });
      }, { threshold: 0 }).observe(hero);
    }

    const project = (o) => {
      o.group.getWorldPosition(v);
      v.project(camera);
      if (v.z > 1 || v.z < -1) return null;
      const rect = wrap.getBoundingClientRect();
      const x = (v.x * 0.5 + 0.5) * rect.width;
      const y = (0.5 - v.y * 0.5) * rect.height;
      return { x, y, dist: camera.position.distanceTo(o.group.position) };
    };

    const updateHotspots = () => {
      objList.forEach((o) => {
        const pt = project(o);
        const fade = 1 - st.scroll[o.name].fade;
        if (!pt) {
          o.hot.style.opacity = '0';
          o.tag.style.opacity = '0';
          return;
        }
        const k = clamp(2.3 - pt.dist * 0.1, 0.55, 1.3);
        o.hot.style.left = pt.x + 'px';
        o.hot.style.top = pt.y + 'px';
        o.hot.style.transform = `translate(-50%, -50%) scale(${k})`;
        o.hot.style.opacity = String(fade);
        o.hot.style.pointerEvents = fade > 0.12 ? 'auto' : 'none';
        o.tag.style.left = pt.x + 'px';
        o.tag.style.top = (pt.y - 30) + 'px';
        o.tag.style.transform = 'translate(-50%, -50%)';
        o.tag.style.opacity = String(fade);
      });
    };

    const place = (o, t) => {
      const h = o.home;
      const orbitX = Math.cos(t * o.speed + o.phase) * o.orbit;
      const orbitY = Math.sin(t * o.speed * 0.83 + o.phase * 1.31) * o.orbit * 0.7;
      const bobY = Math.sin(t * o.bob + o.phase) * 0.06;
      const sc = st.scroll[o.name];
      const hv = st.hover[o.name];
      const px = st.mx * o.depth;
      const py = st.my * o.depth;

      // entrance tween: 0 → 1 with a slight overshoot pop
      const cfg = intro[o.name];
      let ip = 1;
      if (cfg) {
        const it = (performance.now() - bootT) * 0.001;
        if (it < cfg.start) ip = 0;
        else if (it < cfg.start + cfg.dur) {
          const r = (it - cfg.start) / cfg.dur;
          ip = 1 - Math.pow(1 - r, 3) + Math.sin(r * Math.PI) * 0.1;
        }
      }
      const ix = cfg ? lerp(cfg.from.x, h.x, ip) : h.x;
      const iy = cfg ? lerp(cfg.from.y, h.y, ip) : h.y;
      const iz = cfg ? lerp(cfg.from.z, h.z, ip) : h.z;
      const iRot = cfg ? lerp(cfg.rot, o.rotZ, Math.min(1, ip * 1.4)) : o.rotZ;

      o.group.position.set(ix + orbitX + px + sc.x, iy + orbitY + bobY + py + sc.y, iz);
      o.group.rotation.z = iRot + Math.sin(t * 0.5 + o.phase) * 0.035 + sc.rot + hv * o.hoverRot;
      o.group.rotation.y = o.rotY + Math.sin(t * 0.4 + o.phase) * 0.02 + hv * o.hoverRotY;
      const s = o.scale * (1 + hv * 0.07) * Math.min(1, ip * 1.06);
      o.group.scale.set(s, s, s);
      setOpacity(o.group, o.opacity * (1 - sc.fade) * Math.min(1, ip * 1.15));

      o.shadow.position.set(o.group.position.x, o.shadowY, o.group.position.z);
      o.shadow.material.opacity = 0.16 * (1 - sc.fade) * Math.min(1, ip);
    };

    const frame = () => {
      if (paused || document.hidden) {
        requestAnimationFrame(frame);
        return;
      }
      const t = now() * 0.001;
      st.mx = lerp(st.mx, st.tx, 0.06);
      st.my = lerp(st.my, st.ty, 0.06);

      // hover targets from the existing hotspot classes
      const hot = {
        brush: hero.classList.contains('is-hot-brush') ? 1 : 0,
        pen: hero.classList.contains('is-hot-pen') ? 1 : 0,
        laptop: hero.classList.contains('is-hot-laptop') ? 1 : 0
      };
      st.hover.brush = lerp(st.hover.brush, hot.brush, 0.12);
      st.hover.pen = lerp(st.hover.pen, hot.pen, 0.12);
      st.hover.laptop = lerp(st.hover.laptop, hot.laptop, 0.12);
      const hotAny = Math.max(st.hover.brush, st.hover.pen, st.hover.laptop);
      glow.intensity += (hotAny * 0.5 - glow.intensity) * 0.1;

      // ambient drift
      blueprint.rotation.z = t * 0.05;
      blueprint.position.x = st.mx * -0.5;
      blueprint.position.y = st.my * -0.38;
      particles.rotation.y = t * 0.02;
      particles.rotation.x = Math.sin(t * 0.01) * 0.05;
      particles.position.x = st.mx * 0.2;

      // the three tools
      place(objs.brush, t);
      place(objs.pen, t);
      place(objs.laptop, t);

      // laptop screen stays alive; hovering brightens it
      if (codeMat) {
        codeMat.opacity = Math.min(1, 0.84 + Math.sin(t * 1.4) * 0.1 + st.hover.laptop * 0.14);
      }

      // camera drift (subtle, opposite to objects)
      camera.position.x = st.mx * -0.3;
      camera.position.y = st.my * -0.22;
      camera.lookAt(0, 0, 0);

      updateHotspots();
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    };

    /* ============================================================
       GO — flip to 3D only once the scene is ready
       ============================================================ */
    resize();
    renderer.render(scene, camera); // one static frame, no flash
    document.documentElement.classList.add('webgl');
    frame();

    // debug/test handle (used by the preview harness)
    window.__HERO3D__ = {
      get positions() {
        const out = {};
        objList.forEach((o) => {
          out[o.name] = {
            x: +o.group.position.x.toFixed(2),
            y: +o.group.position.y.toFixed(2),
            z: +o.group.position.z.toFixed(2),
            s: +o.group.scale.x.toFixed(3),
            rotZ: +o.group.rotation.z.toFixed(2),
            op: +o.group.children[0].material.opacity.toFixed(2)
          };
        });
        return out;
      },
      hover: st.hover,
      scroll: st.scroll,
      canvas: renderer.domElement
    };
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
