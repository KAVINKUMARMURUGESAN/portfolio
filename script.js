/* ═══════════════════════════════════════════════════════════
   MS GAMING — PORTFOLIO  ·  script.js
   Modules: AOS · Particles · Typing · Navbar · Skill Bars · Misc
═══════════════════════════════════════════════════════════ */

'use strict';

/* ────────────────────────────────────────────────────────
   1.  AOS (Animate On Scroll) init
──────────────────────────────────────────────────────── */
AOS.init({
  duration : 650,
  easing   : 'ease-out-cubic',
  once     : true,
  offset   : 55,
});

/* ────────────────────────────────────────────────────────
   2.  Canvas Particle Network
──────────────────────────────────────────────────────── */
(function Particles() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const CONFIG = {
    count   : 110,
    maxDist : 145,
    speed   : 0.45,
    colors  : ['#22d3a0', '#06e6e6', '#4ade80', '#fef08a'],
    radius  : { min: 0.8, max: 2.5 },
  };

  let W, H, pts;

  /* Resize */
  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  /* Particle class */
  class Pt {
    constructor() { this.init(); }
    init(fullRand = true) {
      this.x  = Math.random() * W;
      this.y  = fullRand ? Math.random() * H : -10;
      this.vx = (Math.random() - 0.5) * CONFIG.speed;
      this.vy = (Math.random() - 0.5) * CONFIG.speed;
      this.r  = CONFIG.radius.min + Math.random() * (CONFIG.radius.max - CONFIG.radius.min);
      this.color = CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)];
      this.alpha = 0.2 + Math.random() * 0.55;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W) this.vx *= -1;
      if (this.y < 0 || this.y > H) this.vy *= -1;
    }
    draw() {
      ctx.globalAlpha = this.alpha;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
  }

  /* Build */
  pts = Array.from({ length: CONFIG.count }, () => new Pt());

  /* Connect nearby particles */
  function connect() {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx   = pts[i].x - pts[j].x;
        const dy   = pts[i].y - pts[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < CONFIG.maxDist) {
          const alpha = (1 - dist / CONFIG.maxDist) * 0.22;
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = pts[i].color;
          ctx.lineWidth   = 0.7;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  /* Loop */
  function loop() {
    ctx.clearRect(0, 0, W, H);
    pts.forEach(p => { p.update(); p.draw(); });
    connect();
    requestAnimationFrame(loop);
  }
  loop();
}());

/* ────────────────────────────────────────────────────────
   3.  Typing Animation
──────────────────────────────────────────────────────── */
(function Typer() {
  const el = document.getElementById('typedText');
  if (!el) return;

  const PHRASES = [
    'Python Developer',
    'Django Architect',
    'Java Engineer',
    'Full-Stack Builder',
    'AI Enthusiast',
    'Problem Solver',
  ];

  let pi = 0, ci = 0, deleting = false;
  const TYPE = 75, DELETE = 42, PAUSE = 1900;

  function tick() {
    const phrase = PHRASES[pi];
    if (!deleting) {
      ci++;
      el.textContent = phrase.slice(0, ci);
      if (ci === phrase.length) {
        deleting = true;
        return setTimeout(tick, PAUSE);
      }
      setTimeout(tick, TYPE);
    } else {
      ci--;
      el.textContent = phrase.slice(0, ci);
      if (ci === 0) {
        deleting = false;
        pi = (pi + 1) % PHRASES.length;
        return setTimeout(tick, 380);
      }
      setTimeout(tick, DELETE);
    }
  }
  setTimeout(tick, 700);
}());

/* ────────────────────────────────────────────────────────
   4.  Navbar — scroll glass effect + active links
──────────────────────────────────────────────────────── */
(function Navbar() {
  const nav     = document.getElementById('navbar');
  const links   = document.querySelectorAll('.nav-link');
  const burger  = document.getElementById('burger');
  const menu    = document.getElementById('navMenu');
  const sections = document.querySelectorAll('section[id]');

  /* Solid glass after scrolling */
  function onScroll() {
    nav.classList.toggle('solid', window.scrollY > 30);

    /* Active link */
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 110) current = sec.id;
    });
    links.forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === `#${current}`);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Hamburger */
  burger.addEventListener('click', () => {
    menu.classList.toggle('open');
    burger.classList.toggle('open');
  });

  /* Close on link click */
  links.forEach(l => {
    l.addEventListener('click', () => {
      menu.classList.remove('open');
      burger.classList.remove('open');
    });
  });

  /* Smooth scroll polyfill for same-page anchors */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}());

/* ────────────────────────────────────────────────────────
   5.  Skill Bar Animations (IntersectionObserver)
──────────────────────────────────────────────────────── */
(function SkillBars() {
  const bars = document.querySelectorAll('.sk-fill');
  if (!bars.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        setTimeout(() => {
          bar.style.width = bar.dataset.w + '%';
        }, 150);
        io.unobserve(bar);
      }
    });
  }, { threshold: 0.4 });

  bars.forEach(b => io.observe(b));
}());

/* ────────────────────────────────────────────────────────
   6.  Footer year
──────────────────────────────────────────────────────── */
const yrEl = document.getElementById('yr');
if (yrEl) yrEl.textContent = new Date().getFullYear();

/* ────────────────────────────────────────────────────────
   7.  Neon cursor trail (pointer devices only)
──────────────────────────────────────────────────────── */
(function CursorTrail() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const N = 16;
  const trail = Array.from({ length: N }, (_, i) => {
    const d = document.createElement('div');
    const size = Math.max(3, 7 - i * 0.28);
    Object.assign(d.style, {
      position    : 'fixed',
      width       : size + 'px',
      height      : size + 'px',
      borderRadius: '50%',
      background  : i < N / 2 ? '#22d3a0' : '#06e6e6',
      opacity     : String(1 - i / N),
      pointerEvents: 'none',
      zIndex      : '9999',
      transform   : 'translate(-50%,-50%)',
      mixBlendMode: 'screen',
      transition  : 'opacity .1s',
    });
    document.body.appendChild(d);
    return { el: d, x: 0, y: 0 };
  });

  let mx = 0, my = 0;
  window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  function frame() {
    let px = mx, py = my;
    trail.forEach((pt, i) => {
      const ease = 0.52 - i * 0.017;
      pt.x += (px - pt.x) * ease;
      pt.y += (py - pt.y) * ease;
      pt.el.style.left = pt.x + 'px';
      pt.el.style.top  = pt.y + 'px';
      px = pt.x;
      py = pt.y;
    });
    requestAnimationFrame(frame);
  }
  frame();
}());

/* ────────────────────────────────────────────────────────
   8.  Hero name glitch effect (subtle, on hover)
──────────────────────────────────────────────────────── */
(function Glitch() {
  const name = document.querySelector('.hero-name');
  if (!name) return;

  name.addEventListener('mouseenter', () => {
    name.style.animation = 'none';
    // quick flash
    let flashes = 0;
    const id = setInterval(() => {
      name.style.filter = flashes % 2 === 0
        ? 'drop-shadow(0 0 18px #22d3a0) drop-shadow(-3px 0 6px #06e6e6)'
        : 'drop-shadow(0 0 28px rgba(34,211,160,.35))';
      if (++flashes > 6) {
        clearInterval(id);
        name.style.filter = '';
      }
    }, 80);
  });
}());