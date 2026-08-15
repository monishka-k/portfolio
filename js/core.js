/* ============================================================
   MONISHKA — cursor, magnetic, menu, nav
   ============================================================ */
(() => {
  'use strict';
  const { reduced } = window.MONISHKA;

  const finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------- custom cursor ---------- */
  function initCursor(smooth) {
    if (!finePointer || reduced) return;
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    if (!dot || !ring) return;

    document.documentElement.classList.add('has-cursor');

    let mx = -100, my = -100;
    let rx = mx, ry = my;
    let hoverTarget = null;
    let labelShown = false;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    }, { passive: true });

    // hover detection via delegation
    const setState = (el) => {
      ring.classList.toggle('is-label', !!el);
      labelShown = !!el;
      if (el && el.dataset.cursor) {
        ring.querySelector('.cursor-label').textContent = el.dataset.cursor;
      }
    };

    document.addEventListener('mouseover', (e) => {
      const t = e.target.closest('[data-cursor], a, button');
      if (!t) { setState(null); return; }
      const c = t.dataset ? (t.dataset.cursor || '') : '';
      if (t.closest('[data-cursor]') && c) { setState(t.closest('[data-cursor]')); return; }
      if (t.closest('a') || t.closest('button')) setState(t.closest('[data-cursor]') || null);
    });
    document.addEventListener('mouseout', (e) => {
      const t = e.target.closest('[data-cursor], a, button');
      if (t && !t.contains(e.relatedTarget)) setState(null);
    });

    // dark sections -> lighter ring
    const darkObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        document.documentElement.classList.toggle('on-dark', en.isIntersecting);
      });
    }, { threshold: 0.4 });
    document.querySelectorAll('[data-cursor-dark]').forEach((el) => darkObserver.observe(el));

    // ring follows with lag
    (function loop() {
      rx = window.MONISHKA.lerp(rx, mx, 0.16);
      ry = window.MONISHKA.lerp(ry, my, 0.16);
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- magnetic elements ---------- */
  function initMagnetic() {
    if (!finePointer || reduced) return;
    const els = document.querySelectorAll('[data-magnetic]');
    if (!els.length) return;
    els.forEach((el) => {
      let tx = 0, ty = 0, cx = 0, cy = 0, active = false;
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const strength = parseFloat(el.dataset.magnetic || '0.3');
        tx = (e.clientX - (r.left + r.width / 2)) * strength;
        ty = (e.clientY - (r.top + r.height / 2)) * strength;
        active = true;
      });
      el.addEventListener('mouseleave', () => { tx = 0; ty = 0; active = false; });
      (function loop() {
        cx = window.MONISHKA.lerp(cx, tx, 0.16);
        cy = window.MONISHKA.lerp(cy, ty, 0.16);
        if (Math.abs(cx) > 0.05 || Math.abs(cy) > 0.05) {
          el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        }
        requestAnimationFrame(loop);
      })();
    });
  }

  /* ---------- menu overlay ---------- */
  function initMenu(smooth) {
    const btn = document.querySelector('[data-menu-open]');
    const close = document.querySelector('[data-menu-close]');
    const overlay = document.querySelector('.menu-overlay');
    if (!btn || !overlay) return;

    const open = () => {
      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      document.documentElement.classList.add('menu-open');
      btn.setAttribute('aria-expanded', 'true');
      btn.classList.add('is-active');
      if (smooth) smooth.lock();
      document.body.classList.add('no-scroll');
      window.MONISHKA.initSplits(overlay);
    };
    const closeMenu = () => {
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
      document.documentElement.classList.remove('menu-open');
      btn.classList.remove('is-active');
      btn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('no-scroll');
      if (smooth) smooth.unlock();
    };

    btn.addEventListener('click', () => {
      overlay.classList.contains('is-open') ? closeMenu() : open();
    });
    if (close) close.addEventListener('click', closeMenu);

    // menu links navigate to anchors then close
    overlay.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        closeMenu();
        const id = a.getAttribute('href');
        const target = document.querySelector(id);
        if (target && smooth) {
          setTimeout(() => smooth.scrollToEl(target, 0), 60);
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) closeMenu();
    });
  }

  /* ---------- nav shrink on scroll ---------- */
  function initNav() {
    const nav = document.querySelector('.nav');
    if (!nav) return;
    const onScroll = () => {
      nav.classList.toggle('is-scrolled', (window.scrollY || 0) > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- page transition overlay (index -> project) ---------- */
  function initTransitions() {
    document.querySelectorAll('[data-transition]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        e.preventDefault();
        const href = el.getAttribute('href');
        const veil = document.querySelector('.page-veil');
        veil.classList.add('is-up');
        setTimeout(() => { window.location.href = href; }, 700);
      });
    });
  }

  /* ---------- boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    const wrap = document.getElementById('scroll-wrap');
    const smooth = new window.MONISHKA.SmoothScroll(wrap);
    window.MONISHKA.smooth = smooth;
    initCursor(smooth);
    initMagnetic();
    initMenu(smooth);
    initNav();
    initTransitions();

    if (reduced) {
      // native anchor behavior
      document.querySelectorAll('a[href^="#"]').forEach((a) => {
        a.addEventListener('click', (e) => {
          const id = a.getAttribute('href');
          const t = document.querySelector(id);
          if (t) { e.preventDefault(); t.scrollIntoView(); }
        });
      });
      return;
    }
    smooth.start();
  });
})();
