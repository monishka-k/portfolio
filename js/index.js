/* ============================================================
   MAYA — index page interactions
   ============================================================ */
(() => {
  'use strict';

  const boot = () => {
    const { smooth, reduced } = window.MAYA;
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
    const pen = document.querySelector('.pen-group');
    const sword = document.querySelector('.sword-group');
    const lap = document.querySelector('.laptop-group');
    const iws = Array.from(document.querySelectorAll('.iword'));
    const intro = document.querySelector('.hero-intro');
    const hint = document.querySelector('.hero-scroll-hint');
    const meta = document.querySelector('.hero-meta');

    if (hero) {
      const S = {
        titleY: 0, titleS: 1, titleO: 1, titleB: 0,
        figY: 0, figS: 1, figO: 1,
        penX: 0, penY: 0, penR: 0, penO: 1,
        swX: 0, swY: 0, swR: 0, swO: 1,
        lapX: 0, lapY: 0, lapR: 0, lapO: 1,
        introO: 1, hintO: 1, metaO: 1,
        words: new Map()
      };
      iws.forEach((el, i) => S.words.set(el, { depth: parseFloat(el.dataset.depth || '1.5') + i * 0.03, y: 0 }));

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
            // objects fly off in three directions
            S.penX = -ease01(p, 0.2, 0.85) * vh() * 0.8;
            S.penY = -ease01(p, 0.2, 0.85) * vh() * 0.55;
            S.penR = -ease01(p, 0.2, 0.85) * 38;
            S.penO = 1 - ease01(p, 0.55, 0.9);
            S.swX = ease01(p, 0.2, 0.85) * vh() * 0.9;
            S.swY = ease01(p, 0.2, 0.85) * vh() * 0.2;
            S.swR = ease01(p, 0.2, 0.85) * 22;
            S.swO = 1 - ease01(p, 0.55, 0.9);
            S.lapX = -ease01(p, 0.2, 0.85) * vh() * 0.5;
            S.lapY = ease01(p, 0.2, 0.85) * vh() * 0.7;
            S.lapR = ease01(p, 0.2, 0.85) * 12;
            S.lapO = 1 - ease01(p, 0.58, 0.93);
            // copy fades early
            S.introO = 1 - ease01(p, 0.02, 0.22);
            S.hintO = 1 - ease01(p, 0.02, 0.14);
            S.metaO = 1 - ease01(p, 0.02, 0.16);
            // identity words drift down at different speeds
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
        if (fig) {
          fig.style.transform = `translate3d(calc(-50% + ${M * -22}px), calc(-50% + ${S.figY + N * -16}px), 0) scale(${S.figS})`;
          fig.style.opacity = S.figO;
        }
        if (pen) {
          pen.style.transform = `translate3d(${S.penX + M * -34}px, ${S.penY + N * -26}px, 0) rotate(${S.penR}deg)`;
          pen.style.opacity = S.penO;
        }
        if (sword) {
          sword.style.transform = `translate3d(${S.swX + M * 38}px, ${S.swY + N * -30}px, 0) rotate(${S.swR}deg)`;
          sword.style.opacity = S.swO;
        }
        if (lap) {
          lap.style.transform = `translate3d(${S.lapX + M * -24}px, ${S.lapY + N * 22}px, 0) rotate(${S.lapR}deg)`;
          lap.style.opacity = S.lapO;
        }
        iws.forEach((el) => {
          const w = S.words.get(el);
          const rot = parseFloat(el.dataset.rot || '0');
          el.style.transform = `translate3d(${M * 26 * w.depth}px, ${w.y + N * 18 * w.depth}px, 0) rotate(${rot}deg)`;
          el.style.opacity = '1';
        });
        if (intro) intro.style.opacity = S.introO;
        if (hint) hint.style.opacity = S.hintO;
        if (meta) meta.style.opacity = S.metaO;
        requestAnimationFrame(apply);
      };
      apply();
    }

    /* ============================================================
       SWORD — horizontal track driven by vertical scroll
       ============================================================ */
    const track = document.querySelector('.sword-track');
    const trackWrap = document.querySelector('.sword-scroll-wrap');
    if (track && trackWrap && !reduced) {
      const maxX = () => Math.max(0, track.scrollWidth - window.innerWidth);
      smooth.addFx({
        el: trackWrap,
        from: 'enter',
        to: 'leave',
        update: (p) => {
          track.style.transform = `translate3d(${-p * maxX()}px, 0, 0)`;
        }
      });
    }

    /* ============================================================
       WHO IS MAYA? — pinned statement with soft release
       ============================================================ */
    const aboutSection = document.querySelector('.about-section');
    const aboutPin = document.querySelector('.about-pin');
    const phrases = Array.from(document.querySelectorAll('.phrase'));
    if (aboutSection && aboutPin && !reduced) {
      const D = () => vh() * 1.1;                       // pin duration
      const E = () => aboutPin.offsetHeight;            // element height
      smooth.addFx({
        el: aboutSection,
        from: () => smooth.docY(aboutSection),
        to: () => smooth.docY(aboutSection) + D() + E(),
        update: (p, cur) => {
          const top = smooth.docY(aboutSection);
          const d = D(), e = E();
          if (cur < top) {
            aboutPin.style.transform = 'none';
          } else if (cur < top + d) {
            aboutPin.style.transform = `translate3d(0, ${cur - top}px, 0)`;
          } else if (cur < top + d + e) {
            const t = (cur - top - d) / e;
            aboutPin.style.transform = `translate3d(0, ${d * (1 - t)}px, 0)`;
          } else {
            aboutPin.style.transform = 'none';
          }
          aboutPin.style.opacity = String(1 - ease01((cur - top) / (d * 1.2), 0.75, 1.1));
        }
      });
      // phrases drift at their own speeds
      smooth.addFx({
        el: aboutSection,
        from: () => smooth.docY(aboutSection),
        to: () => smooth.docY(aboutSection) + vh() * 2.4,
        update: (p, cur) => {
          const top = smooth.docY(aboutSection);
          phrases.forEach((ph, i) => {
            const f = [0.22, -0.18, 0.3, -0.26, 0.14][i % 5];
            const y = (cur - top) * f;
            ph.style.transform = `translate3d(0, ${y}px, 0)`;
            ph.style.opacity = String(Math.min(1, 0.35 + 0.55 * (cur - top) / (vh() * 1.2)));
          });
        }
      });
    }

    /* ============================================================
       TOOLKIT — words drift in layers while scrolling
       ============================================================ */
    const tkWords = Array.from(document.querySelectorAll('.tk'));
    const toolkit = document.querySelector('.toolkit-words');
    if (tkWords.length && toolkit && !reduced) {
      smooth.addFx({
        el: toolkit,
        from: 'enter',
        to: 'leave',
        update: (p, cur) => {
          const top = smooth.docY(toolkit);
          tkWords.forEach((w, i) => {
            const dir = i % 2 === 0 ? 1 : -1;
            const y = (cur - top) * 0.04 * dir;
            const r = (i % 3) * 1.6 * dir;
            w.style.transform = `translate3d(0, ${y}px, 0) rotate(${r}deg)`;
          });
        }
      });
    }

    /* ============================================================
       WORLDS INTRO — words light up in sequence
       ============================================================ */
    const worldsIntro = document.querySelector('.worlds-intro');
    if (worldsIntro && !reduced) {
      const wPen = worldsIntro.querySelector('.worlds-word-pen');
      const wSword = worldsIntro.querySelector('.worlds-word-sword');
      const wLap = worldsIntro.querySelector('.worlds-word-laptop');
      const lit = (el, p, a, b) => {
        const t = Math.min(1, Math.max(0, (p - a) / (b - a)));
        el.style.color = t > 0 ? 'var(--accent)' : '';
        el.style.transform = t > 0 ? `translateY(${(1 - t) * -10}px)` : '';
      };
      smooth.addFx({
        el: worldsIntro,
        from: 'enter',
        to: 'leave',
        update: (p) => {
          lit(wPen, p, 0.15, 0.4);
          lit(wSword, p, 0.35, 0.6);
          lit(wLap, p, 0.55, 0.8);
        }
      });
    }

    /* ============================================================
       REVEALS + SPLITS
       ============================================================ */
    window.MAYA.initReveals(document);
    window.MAYA.initSplits(document);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
