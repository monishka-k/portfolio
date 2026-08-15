/* ============================================================
   MONISHKA — index page interactions
   The motion system: everything is tied to scroll progress via
   the smooth-scroll fx registry. transform/opacity only.
   ============================================================ */
(() => {
  'use strict';

  const boot = () => {
    const { smooth, reduced } = window.MONISHKA;
    if (!smooth) return;

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const vh = () => window.innerHeight;

    // eased segment: returns 0 before a, 1 after b
    const ease01 = (p, a, b) => {
      if (p <= a) return 0;
      if (p >= b) return 1;
      const t = (p - a) / (b - a);
      return 1 - Math.pow(1 - t, 3);
    };

    /* ============================================================
       HERO — scroll choreography + mouse parallax
       ============================================================ */
    const hero = document.querySelector('.hero');
    const title = document.querySelector('.hero-title');
    const fig = document.querySelector('.hero-figure-wrap');
    const bg = document.querySelector('.bg-layer');
    const brush = document.querySelector('.brush-group');
    const pen = document.querySelector('.pen-group');
    const lap = document.querySelector('.laptop-group');
    const iws = Array.from(document.querySelectorAll('.iword'));
    const intro = document.querySelector('.hero-intro');
    const hint = document.querySelector('.hero-scroll-hint');
    const meta = document.querySelector('.hero-meta');
    const foot = document.querySelector('.hero-foot');
    const hotspots = Array.from(document.querySelectorAll('.hotspot'));

    if (hero) {
      const S = {
        titleY: 0, titleS: 1, titleO: 1, titleB: 0,
        figY: 0, figS: 1, figO: 1,
        bgX: 0, bgY: 0,
        brushX: 0, brushY: 0, brushR: 0, brushO: 1,
        penX: 0, penY: 0, penR: 0, penO: 1,
        lapX: 0, lapY: 0, lapR: 0, lapO: 1,
        introO: 1, footO: 1, hintO: 1, metaO: 1,
        words: new Map()
      };
      iws.forEach((el, i) => S.words.set(el, { depth: parseFloat(el.dataset.depth || '1.5') + i * 0.03, y: 0 }));

      hotspots.forEach((h) => {
        const hot = h.dataset.hot;
        if (!hot) return;
        h.addEventListener('mouseenter', () => hero.classList.add(hot));
        h.addEventListener('mouseleave', () => hero.classList.remove(hot));
      });

      if (!reduced) {
        const R = () => vh() * 1.2;
        smooth.addFx({
          el: hero,
          from: () => 0,
          to: R,
          update: (p, cur) => {
            // title: lingers, grows huge, then blurs away
            S.titleY = cur * 0.32;
            S.titleS = 1 + ease01(p, 0.05, 0.62) * 2.6;
            S.titleO = 1 - ease01(p, 0.5, 0.92);
            S.titleB = ease01(p, 0.72, 0.95) * 10;
            // figure: lingers + slight grow
            S.figY = cur * 0.16;
            S.figS = 1 + ease01(p, 0.1, 0.7) * 0.12;
            S.figO = 1 - ease01(p, 0.55, 0.95);
            // the three objects fall toward their worlds below:
            // brush → design (left), pen → research (center), laptop → web dev (right)
            S.brushX = -ease01(p, 0.18, 0.9) * vh() * 0.4;
            S.brushY = ease01(p, 0.18, 0.9) * vh() * 0.2;
            S.brushR = -ease01(p, 0.18, 0.9) * 14;
            S.brushO = 1 - ease01(p, 0.6, 0.95);
            S.penX = -ease01(p, 0.2, 0.9) * vh() * 0.06;
            S.penY = ease01(p, 0.2, 0.9) * vh() * 0.34;
            S.penR = ease01(p, 0.2, 0.9) * 8;
            S.penO = 1 - ease01(p, 0.6, 0.95);
            S.lapX = ease01(p, 0.22, 0.9) * vh() * 0.42;
            S.lapY = ease01(p, 0.22, 0.9) * vh() * 0.18;
            S.lapR = ease01(p, 0.22, 0.9) * 6;
            S.lapO = 1 - ease01(p, 0.6, 0.95);
            // copy + metadata fade early
            S.introO = 1 - ease01(p, 0.02, 0.2);
            S.footO = 1 - ease01(p, 0.02, 0.16);
            S.hintO = 1 - ease01(p, 0.02, 0.14);
            S.metaO = 1 - ease01(p, 0.02, 0.16);
            S.words.forEach((w) => { w.y = cur * 0.05 * w.depth; });
          }
        });
      }

      // mouse parallax (runs always — mouse stays 0 on touch)
      let mx = 0, my = 0, tx = 0, ty = 0;
      if (finePointer && !reduced) {
        window.addEventListener('mousemove', (e) => {
          tx = (e.clientX / window.innerWidth - 0.5) * 2;
          ty = (e.clientY / window.innerHeight - 0.5) * 2;
        }, { passive: true });
      }

      const apply = () => {
        mx += (tx - mx) * 0.07;
        my += (ty - my) * 0.07;
        const M = mx, N = my;
        if (title) {
          title.style.transform = `translate3d(calc(-50% + ${M * 10}px), calc(-50% + ${S.titleY + N * 8}px), 0) scale(${S.titleS})`;
          title.style.opacity = S.titleO;
          title.style.filter = `blur(${S.titleB}px)`;
        }
        if (bg) {
          bg.style.transform = `translate3d(${S.bgX + M * -14}px, ${S.bgY + N * -10}px, 0)`;
        }
        if (fig) {
          fig.style.transform = `translate3d(calc(-50% + ${M * 12}px), calc(-50% + ${S.figY + N * 9}px), 0) scale(${S.figS})`;
          fig.style.opacity = S.figO;
        }
        if (brush) {
          brush.style.transform = `translate3d(${S.brushX + M * 20}px, ${S.brushY + N * 14}px, 0) rotate(${S.brushR}deg)`;
          brush.style.opacity = S.brushO;
        }
        if (pen) {
          pen.style.transform = `translate3d(${S.penX + M * 26}px, ${S.penY + N * 18}px, 0) rotate(${S.penR}deg)`;
          pen.style.opacity = S.penO;
        }
        if (lap) {
          lap.style.transform = `translate3d(${S.lapX + M * 34}px, ${S.lapY + N * 22}px, 0) rotate(${S.lapR}deg)`;
          lap.style.opacity = S.lapO;
        }
        iws.forEach((el) => {
          const w = S.words.get(el);
          const rot = parseFloat(el.dataset.rot || '0');
          el.style.transform = `translate3d(${M * 26 * w.depth}px, ${w.y + N * 18 * w.depth}px, 0) rotate(${rot}deg)`;
          el.style.opacity = '1';
        });
        if (intro) intro.style.opacity = S.introO;
        if (foot) foot.style.opacity = S.footO;
        if (hint) hint.style.opacity = S.hintO;
        if (meta) meta.style.opacity = S.metaO;
        requestAnimationFrame(apply);
      };
      apply();
    }

    /* ============================================================
       NAV — section-aware colors
       ============================================================ */
    const nav = document.querySelector('.nav');
    if (nav && 'IntersectionObserver' in window) {
      const darkSecs = document.querySelectorAll('.design-section, .build-section, .experiments-section, .footer, [data-cursor-dark]');
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) nav.classList.add('on-dark');
        });
        // recompute: if none of the dark sections is currently visible, drop it
        let any = false;
        io.takeRecords().forEach(() => {});
        document.querySelectorAll('.design-section, .build-section, .experiments-section, .footer').forEach((s) => {
          const r = s.getBoundingClientRect();
          if (r.bottom > 0 && r.top < vh()) any = true;
        });
        if (!any) nav.classList.remove('on-dark');
      }, { threshold: 0 });
      darkSecs.forEach((s) => io.observe(s));
    }

    /* ============================================================
       01 · DESIGN — sticky multi-state presentation
       ============================================================ */
    const designSection = document.querySelector('.design-section');
    if (designSection && !reduced) {
      const stage = designSection.querySelector('.design-stage');
      const dB = designSection.querySelector('.design-brush');
      const dStroke = designSection.querySelector('.design-stroke path');
      const dKicker = designSection.querySelector('.design-kicker');
      const dTitle = designSection.querySelector('.design-title');
      const dState = designSection.querySelector('.design-statement');
      const dRows = Array.from(designSection.querySelectorAll('.drow'));
      const dOutro = designSection.querySelector('.design-outro');
      let len = 1200;
      try { if (dStroke && dStroke.getTotalLength) len = dStroke.getTotalLength(); } catch (e) {}
      if (dStroke) dStroke.style.strokeDasharray = String(len);
      if (dStroke) dStroke.style.strokeDashoffset = String(len);

      const H = () => designSection.offsetHeight;
      smooth.addFx({
        el: designSection,
        from: () => smooth.docY(designSection),
        to: () => smooth.docY(designSection) + H(),
        update: (p, cur) => {
          // manual pin: the stage is glued to the viewport while the section scrolls
          const dTop = smooth.docY(designSection);
          const maxPin = Math.max(0, H() - vh());
          stage.style.transform = `translate3d(0, ${Math.min(Math.max(0, cur - dTop), maxPin)}px, 0)`;
          // brush travels across the section, drawing the stroke
          if (dB) {
            const b = ease01(p, 0.03, 0.3);
            const out = ease01(p, 0.8, 0.95);
            dB.style.opacity = String(b * (1 - out));
            dB.style.transform = `translate3d(${b * 64}vw, ${Math.sin(b * Math.PI) * 26}px, 0) rotate(${b * -24}deg)`;
          }
          if (dStroke) {
            dStroke.style.strokeDashoffset = String(len * (1 - ease01(p, 0.03, 0.3)));
          }
          if (dKicker) {
            dKicker.style.opacity = String(ease01(p, 0.02, 0.1));
          }
          if (dTitle) {
            const t = ease01(p, 0.12, 0.3);
            dTitle.style.opacity = String(t);
            dTitle.style.transform = `scale(${0.86 + t * 0.14}) translateY(${(1 - t) * 40}px)`;
          }
          if (dState) {
            const t = ease01(p, 0.26, 0.42);
            dState.style.opacity = String(t);
            dState.style.transform = `translateY(${(1 - t) * 34}px)`;
          }
          dRows.forEach((row, i) => {
            const t = ease01(p, 0.4 + i * 0.09, 0.52 + i * 0.09);
            row.style.opacity = String(t);
            row.style.transform = `translateY(${(1 - t) * 56}px)`;
          });
          if (dOutro) {
            const t = ease01(p, 0.82, 0.92);
            dOutro.style.opacity = String(t);
            dOutro.style.transform = `translateY(${(1 - t) * 30}px)`;
          }
          if (stage) {
            stage.style.opacity = String(1 - ease01(p, 0.94, 1) * 0.85);
          }
        }
      });
    }

    /* ============================================================
       02 · RESEARCH — pen travels, drawing a diagram
       ============================================================ */
    const researchSection = document.querySelector('.research-section');
    if (researchSection && !reduced) {
      const wire = researchSection.querySelector('.research-wire');
      const wireEls = wire ? Array.from(wire.querySelectorAll('path, circle')) : [];
      const anns = Array.from(researchSection.querySelectorAll('.ann'));
      let wireLen = 1600;
      try { if (wireEls[0]) wireLen = wireEls[0].getTotalLength(); } catch (e) {}
      wireEls.forEach((el) => {
        try {
          const L = el.getTotalLength();
          el.style.strokeDasharray = String(L);
          el.style.strokeDashoffset = String(L);
        } catch (e) {}
      });

      const board = researchSection.querySelector('.research-board');
      const boardH = () => board ? board.offsetHeight : vh();
      smooth.addFx({
        el: researchSection,
        from: () => smooth.docY(board),
        to: () => smooth.docY(board) + boardH(),
        update: (p) => {
          const d = ease01(p, 0.05, 0.62);
          wireEls.forEach((el) => {
            let L = wireLen;
            try { L = el.getTotalLength(); } catch (e) {}
            el.style.strokeDashoffset = String(L * (1 - d));
          });
          anns.forEach((a, i) => {
            const t = ease01(p, 0.22 + i * 0.13, 0.34 + i * 0.13);
            a.style.opacity = String(t * (1 - ease01(p, 0.9, 1)));
            a.style.transform = `translateY(${(1 - t) * 14}px) rotate(var(--ann-r, 0deg))`;
          });
        }
      });

      // the pen follows the cursor inside the board
      const pf = researchSection.querySelector('.pen-follower');
      if (pf && finePointer) {
        let cx = 0, cy = 0, tx = 0, ty = 0, inBoard = false;
        window.addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
        (function penLoop() {
          const r = board ? board.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
          inBoard = tx > r.left && tx < r.left + r.width && ty > r.top && ty < r.top + r.height;
          cx += (tx - r.left - cx) * 0.12;
          cy += (ty - r.top - cy) * 0.12;
          pf.style.transform = `translate3d(${cx}px, ${cy}px, 0) rotate(12deg)`;
          pf.style.opacity = String(inBoard ? 1 : 0);
          requestAnimationFrame(penLoop);
        })();
      }
    }

    /* ============================================================
       03 · WEB DEV — sticky laptop, screen states
       ============================================================ */
    const buildSection = document.querySelector('.build-section');
    if (buildSection && !reduced) {
      const laptop = buildSection.querySelector('.laptop-big');
      const bKicker = buildSection.querySelector('.build-kicker');
      const bTitle = buildSection.querySelector('.build-title');
      const bSub = buildSection.querySelector('.build-sub');
      const scBoot = buildSection.querySelector('.sc-boot');
      const scCode = buildSection.querySelector('.sc-code');
      const scSite = buildSection.querySelector('.sc-site');
      const bootBar = buildSection.querySelector('.boot-bar');
      const burst = buildSection.querySelector('.screen-burst');
      const burstInner = burst ? burst.querySelector('.burst-inner') : null;
      const maxR = () => Math.hypot(vh(), window.innerWidth) * 0.75;

      const H = () => buildSection.offsetHeight;
      smooth.addFx({
        el: buildSection,
        from: () => smooth.docY(buildSection),
        to: () => smooth.docY(buildSection) + H(),
        update: (p, cur) => {
          // manual pin: the stage is glued to the viewport while the section scrolls
          const bTop = smooth.docY(buildSection);
          const bMaxPin = Math.max(0, H() - vh());
          const bStage = document.querySelector('.build-stage');
          if (bStage) bStage.style.transform = `translate3d(0, ${Math.min(Math.max(0, cur - bTop), bMaxPin)}px, 0)`;
          // laptop enters + settles
          const lIn = ease01(p, 0.02, 0.16);
          const lOut = ease01(p, 0.84, 0.95);
          if (laptop) {
            laptop.style.opacity = String(lIn * (1 - lOut));
            laptop.style.transform = `translate(-50%, -50%) translate3d(${Math.sin(p * 6) * 8}px, ${(1 - lIn) * 60}px, 0) scale(${0.86 + lIn * 0.14})`;
          }
          // titles behind the laptop
          if (bKicker) bKicker.style.opacity = String(ease01(p, 0.02, 0.1) * (1 - ease01(p, 0.8, 0.9)));
          if (bTitle) {
            const t = ease01(p, 0.08, 0.24);
            bTitle.style.opacity = String(t * (1 - ease01(p, 0.8, 0.9)));
            bTitle.style.transform = `translate(-50%, -50%) scale(${0.9 + t * 0.1})`;
          }
          if (bSub) bSub.style.opacity = String(ease01(p, 0.26, 0.4) * (1 - ease01(p, 0.8, 0.9)));

          // STATE 01→02: boot
          const bootP = ease01(p, 0.16, 0.34);
          const codeP = ease01(p, 0.3, 0.52);
          const siteP = ease01(p, 0.48, 0.66);
          if (scBoot) scBoot.style.opacity = String(bootP * (1 - codeP));
          if (bootBar) bootBar.style.width = String(bootP * 100 + '%');
          if (scCode) scCode.style.opacity = String(codeP * (1 - siteP));
          if (scSite) scSite.style.opacity = String(siteP);

          // STATE 05: the website breaks out of the screen
          const burstP = ease01(p, 0.66, 0.8);
          const burstOut = ease01(p, 0.88, 0.97);
          if (burst) {
            burst.style.clipPath = `circle(${burstP * maxR()}px at 50% 46%)`;
            burst.style.opacity = String(burstP * (1 - burstOut));
            burst.style.pointerEvents = burstP > 0.5 && burstOut < 0.5 ? 'auto' : 'none';
          }
          if (burstInner) burstInner.style.transform = `scale(${0.9 + burstP * 0.1})`;
        }
      });
    }

    /* ============================================================
       WORK — parallax nudge on rows (previews follow the cursor)
       ============================================================ */
    const workRows = Array.from(document.querySelectorAll('.work-row'));
    if (workRows.length && finePointer && !reduced) {
      workRows.forEach((row) => {
        const prev = row.querySelector('.work-preview');
        if (!prev) return;
        row.addEventListener('mousemove', (e) => {
          const r = row.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          prev.style.setProperty('--px', (nx * 22).toFixed(1) + 'px');
          prev.style.setProperty('--py', (ny * 14).toFixed(1) + 'px');
        });
      });
    }

    /* ============================================================
       ABOUT — statement lines move at their own speeds
       ============================================================ */
    const aboutSection = document.querySelector('.about-section');
    if (aboutSection && !reduced) {
      const lines = Array.from(aboutSection.querySelectorAll('.al'));
      const words = Array.from(aboutSection.querySelectorAll('.about-words span'));
      const factors = [0.14, -0.2, 0.1, -0.16];
      smooth.addFx({
        el: aboutSection,
        from: 'enter',
        to: 'leave',
        update: (p, cur) => {
          const top = smooth.docY(aboutSection);
          const dy = cur - top;
          lines.forEach((l, i) => {
            const f = factors[i % factors.length];
            l.style.transform = `translate3d(${dy * f}px, ${(1 - Math.min(1, Math.max(0, (p - i * 0.06) / 0.5))) * 70}px, 0)`;
            l.style.opacity = String(1 - ease01(p, 0.92, 1));
          });
          words.forEach((w, i) => {
            const dir = i % 2 === 0 ? 1 : -1;
            w.style.transform = `translate3d(${dy * 0.06 * dir}px, ${Math.sin(p * 6 + i) * 8}px, 0) rotate(${dir * (i % 3)}deg)`;
          });
        }
      });
    }

    /* ============================================================
       EXPERIMENTS — oversized words drift + collide gently
       ============================================================ */
    const expSection = document.querySelector('.experiments-section');
    const expWords = Array.from(document.querySelectorAll('.expw'));
    if (expSection && expWords.length && !reduced) {
      const fxs = [0.16, -0.12, 0.2, -0.18, 0.1, -0.14, 0.08];
      smooth.addFx({
        el: expSection,
        from: 'enter',
        to: 'leave',
        update: (p, cur) => {
          const top = smooth.docY(expSection);
          const dy = cur - top;
          expWords.forEach((w, i) => {
            const f = fxs[i % fxs.length];
            const rot = (i % 2 === 0 ? 1 : -1) * (i % 3) * 1.2;
            w.style.transform = `translate3d(${dy * f}px, ${Math.sin(p * 4 + i * 1.7) * 10}px, 0) rotate(${rot + (i % 2 ? -1 : 1) * p * 4}deg)`;
          });
        }
      });
    }

    /* ============================================================
       CONTACT — the three tools return
       ============================================================ */
    const footer = document.querySelector('.footer');
    const ctools = Array.from(document.querySelectorAll('.ct'));
    if (footer && ctools.length && !reduced) {
      const homes = [
        { x: 0, y: 0, r: -14 },
        { x: 0, y: 0, r: 10 },
        { x: 0, y: 0, r: -4 }
      ];
      smooth.addFx({
        el: footer,
        from: 'enter',
        to: 'leave',
        update: (p) => {
          ctools.forEach((c, i) => {
            const t = ease01(p, 0.1 + i * 0.1, 0.3 + i * 0.1);
            const h = homes[i];
            const inX = i === 0 ? -1 : (i === 1 ? 1 : 0);
            const inY = i === 2 ? 1 : 0;
            c.style.opacity = String(t * 0.55);
            c.style.transform = `translate3d(${(1 - t) * inX * 120 + Math.sin(p * 5 + i) * 6 + h.x}px, ${(1 - t) * inY * 120 + Math.cos(p * 4 + i) * 6 + h.y}px, 0) rotate(${h.r + t * (i - 1) * 6}deg)`;
          });
        }
      });
    }

    /* ============================================================
       REVEALS + SPLITS
       ============================================================ */
    window.MONISHKA.initReveals(document);
    window.MONISHKA.initSplits(document);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
