/* ============================================================
   MONISHKA — animation core
   Smooth weighted scrolling + scroll-linked animation registry
   ============================================================ */
(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- helpers ---------- */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const map = (v, a, b, c, d) => (v - a) / (b - a) * (d - c) + c;

  // ease a scroll progress value
  const easeOut = (p) => 1 - Math.pow(1 - p, 3);

  /* ---------- smooth scroll ---------- */
  class SmoothScroll {
    constructor(wrap) {
      this.wrap = wrap;
      this.target = window.scrollY || window.pageYOffset || 0;
      this.current = this.target;
      this.lerp = 0.082;
      this.running = false;
      this.locked = false;
      this.reduced = reduced;
      this.docs = new Map(); // element -> document Y (cached)
      this.fx = [];          // registered scroll-linked animations
      this.mouseX = 0;
      this.mouseY = 0;
      this.ready = false;

      if (!this.reduced) {
        this.resizeBody();
        this.observer = new ResizeObserver(() => this.refresh());
        this.observer.observe(this.wrap);
        window.addEventListener('resize', () => this.refresh(), { passive: true });
        window.addEventListener('scroll', () => this.onScroll(), { passive: true });
      }
      window.addEventListener('mousemove', (e) => {
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
      }, { passive: true });

      // fonts can shift layout after load
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => this.refresh());
      }
      window.addEventListener('load', () => this.refresh());
    }

    onScroll() {
      if (this.locked) return;
      this.target = window.scrollY || window.pageYOffset || 0;
      if (this.reduced) this.current = this.target;
    }

    get maxScroll() {
      return Math.max(0, this.wrap.scrollHeight - window.innerHeight);
    }

    scrollTo(y, opts = {}) {
      const max = this.maxScroll;
      const to = clamp(y, 0, max);
      if (this.reduced) {
        window.scrollTo({ top: to, behavior: 'auto' });
        return;
      }
      if (opts.instant) { this.target = to; this.current = to; return; }
      // tween target
      const from = this.target;
      const dur = opts.duration || 1400;
      const t0 = performance.now();
      const step = (now) => {
        const p = clamp((now - t0) / dur, 0, 1);
        this.target = lerp(from, to, easeOut(p));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }

    scrollToEl(el, offset = 0) {
      const top = this.docY(el) || 0;
      this.scrollTo(top - offset);
    }

    lock() { this.locked = true; }
    unlock() { this.locked = false; this.target = this.current; }

    /* document Y of an element (cached) */
    docY(el) {
      if (el == null) return 0;
      if (this.docs.has(el)) return this.docs.get(el);
      let y = 0;
      let node = el;
      while (node && node !== this.wrap) {
        y += node.offsetTop || 0;
        node = node.offsetParent;
      }
      this.docs.set(el, y);
      return y;
    }

    refresh() {
      if (this.reduced) return;
      this.docs.clear();
      // body height = content height so the browser gives us scroll
      const h = this.wrap.scrollHeight;
      const body = document.body;
      body.style.height = h + 'px';
      const max = this.maxScroll;
      if (this.target > max) { this.target = max; this.current = max; }
    }

    resizeBody() { this.refresh(); }

    /* register a scroll-linked animation.
       opts:
         el          element that defines the range (uses its docY)
         from, to    docY range override (numbers), or 'enter'/'leave' relative to el
         update(p, current)  called each frame, p in [0,1] clamped, eased=false
         ease        apply easeOut to p
         once        only run update while p in [0,1]
    */
    addFx(opts) {
      this.fx.push(opts);
      return opts;
    }

    /* standard "pin" — element stays glued to viewport while its section scrolls */
    pin(el, section, opts = {}) {
      const dur = opts.duration || (() => window.innerHeight);
      return this.addFx({
        el: section,
        from: () => this.docY(section),
        to: () => this.docY(section) + (typeof dur === 'function' ? dur() : dur),
        update: (p, current) => {
          const top = this.docY(section);
          const end = top + (typeof dur === 'function' ? dur() : dur);
          if (current < top || current >= end) { el.style.transform = 'none'; return; }
          el.style.transform = `translate3d(0, ${current - top}px, 0)`;
        }
      });
    }

    /* progress of el in viewport: 0 when entering, 1 when leaving */
    progress(el, pad = 0) {
      const top = this.docY(el);
      const vh = window.innerHeight;
      const start = top - vh + pad;
      const end = top + el.offsetHeight - pad;
      return clamp((this.current - start) / (end - start), 0, 1);
    }

    frame() {
      if (!this.reduced) {
        this.current = lerp(this.current, this.target, this.lerp);
        if (Math.abs(this.target - this.current) < 0.05) this.current = this.target;
        this.wrap.style.transform = `translate3d(0, ${-this.current}px, 0)`;
      }
      const vh = window.innerHeight;
      const cur = this.current;
      for (let i = 0; i < this.fx.length; i++) {
        const f = this.fx[i];
        let start, end;
        if (typeof f.from === 'function') start = f.from();
        else if (typeof f.from === 'number') start = f.from;
        else {
          const elTop = this.docY(f.el);
          start = elTop + (f.from === 'enter' ? -vh : 0);
        }
        if (typeof f.to === 'function') end = f.to();
        else if (typeof f.to === 'number') end = f.to;
        else {
          const elTop = this.docY(f.el);
          end = elTop + (f.to === 'leave' ? (f.el.offsetHeight || vh) : vh);
        }
        let p = clamp((cur - start) / Math.max(end - start, 1), 0, 1);
        if (f.ease) p = easeOut(p);
        f.update(p, cur);
      }
      this.raf = requestAnimationFrame(() => this.frame());
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.raf = requestAnimationFrame(() => this.frame());
    }
  }

  /* ---------- split text ---------- */
  function splitWords(el, opts = {}) {
    const mode = opts.mode || 'word'; // 'word' | 'char'
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (n.nodeValue.trim()) textNodes.push(n);
    }
    textNodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      const words = node.nodeValue.split(/(\s+)/);
      words.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        const w = document.createElement('span');
        w.className = 'w';
        if (mode === 'char') {
          [...part].forEach((c) => {
            const ch = document.createElement('span');
            ch.className = 'char';
            ch.textContent = c;
            w.appendChild(ch);
          });
        } else {
          const wi = document.createElement('span');
          wi.className = 'wi';
          wi.textContent = part;
          w.appendChild(wi);
        }
        frag.appendChild(w);
      });
      node.parentNode.replaceChild(frag, node);
    });
    return el;
  }

  /* reveal-on-scroll via IntersectionObserver (content stays for no-JS / reduced motion) */
  function initReveals(root = document) {
    if (reduced) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    root.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  }

  /* split headings + reveal their lines with IO */
  function initSplits(root = document, opts = {}) {
    if (reduced) return;
    root.querySelectorAll('.split').forEach((el) => {
      if (el.dataset.splitDone) return;
      el.dataset.splitDone = '1';
      splitWords(el, opts);
      el.classList.add('split-ready');
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.querySelectorAll('.wi, .char').forEach((c) => c.classList.add('is-in'));
        io.unobserve(en.target);
      });
    }, { threshold: 0.25 });
    root.querySelectorAll('.split').forEach((el) => io.observe(el));
  }

  window.MONISHKA = {
    SmoothScroll, reduced, clamp, lerp, map, easeOut,
    splitWords, initReveals, initSplits
  };
})();
