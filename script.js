/* ============================================
   SCROLL REVEAL
   ============================================ */
(function () {
  const els = document.querySelectorAll('.reveal, .reveal-left');
  if (!els.length) return;
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
  );
  els.forEach((el) => obs.observe(el));
})();

/* ============================================
   COUNTDOWN TIMER
   ============================================ */
(function () {
  const target = new Date('2026-05-08T09:00:00+05:30').getTime();
  const ids = { d: 'days', h: 'hours', m: 'minutes', s: 'seconds' };
  const els = {};
  for (const k in ids) els[k] = document.getElementById(ids[k]);
  if (!els.d) return;

  const pad = (n) => (n < 10 ? '0' + n : '' + n);

  function bump(el, v) {
    if (el.textContent !== v) {
      el.style.transform = 'scale(1.1)';
      el.textContent = v;
      setTimeout(() => (el.style.transform = 'scale(1)'), 220);
    }
  }

  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      Object.values(els).forEach((el) => (el.textContent = '00'));
      return;
    }
    bump(els.d, pad(Math.floor(diff / 864e5)));
    bump(els.h, pad(Math.floor((diff % 864e5) / 36e5)));
    bump(els.m, pad(Math.floor((diff % 36e5) / 6e4)));
    bump(els.s, pad(Math.floor((diff % 6e4) / 1e3)));
  }

  tick();
  setInterval(tick, 1000);
})();

/* ============================================
   JOURNEY MODAL
   ============================================ */
(function () {
  const modal = document.getElementById('jModal');
  if (!modal) return;

  const data = [
    {
      num: '01',
      img: 'images/pennukanal.jpeg',
      title: 'Where It All Began',
      desc: 'On July 27, as our families brought us together, a quiet beginning turned into something our hearts chose to hold on to.',
    },
    {
      num: '02',
      img: 'images/Engagement.jpeg',
      title: 'Engagement',
      desc: 'On September 7, surrounded by love and blessings, we promised to walk together — through every joy, every challenge, as one.',
    },
    {
      num: '03',
      img: 'images/Gallery.jpeg',
      title: 'Wedding',
      desc: 'On May 8, we begin our forever — what started with our families now lives in our hearts as love, trust, and a lifetime together.',
    },
  ];

  document.querySelectorAll('.journey-card').forEach((card) => {
    card.addEventListener('click', () => {
      const d = data[+(card.dataset.idx || 0)];
      if (!d) return;
      document.getElementById('jImg').src = d.img;
      document.getElementById('jNum').textContent = d.num;
      document.getElementById('jTitle').textContent = d.title;
      document.getElementById('jDesc').textContent = d.desc;
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  document.getElementById('jClose').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
})();

/* ============================================
   GALLERY CAROUSEL
   ============================================ */
(function () {
  const track = document.getElementById('gTrack');
  const dotsBox = document.getElementById('gDots');
  if (!track) return;

  const slides = Array.from(track.querySelectorAll('.gallery-slide'));
  const total = slides.length;
  if (!total) return;

  let current = 0;
  let autoT = null;
  let isDrag = false;
  let startX = 0;

  /* Build dots */
  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.className = 'gallery-dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', 'Slide ' + (i + 1));
    d.addEventListener('click', () => goTo(i));
    dotsBox.appendChild(d);
  });

  function applyClasses() {
    slides.forEach((s, i) => {
      const diff = ((i - current) % total + total) % total;
      s.classList.remove('gs-active', 'gs-prev', 'gs-next', 'gs-far-prev', 'gs-far-next');
      if      (diff === 0)         s.classList.add('gs-active');
      else if (diff === 1)         s.classList.add('gs-next');
      else if (diff === total - 1) s.classList.add('gs-prev');
      else if (diff === 2)         s.classList.add('gs-far-next');
      else if (diff === total - 2) s.classList.add('gs-far-prev');
    });
    dotsBox.querySelectorAll('.gallery-dot').forEach((d, i) =>
      d.classList.toggle('active', i === current)
    );
  }

  function goTo(i) {
    current = ((i % total) + total) % total;
    applyClasses();
    resetAuto();
  }
  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  document.getElementById('gPrev').addEventListener('click', prev);
  document.getElementById('gNext').addEventListener('click', next);

  /* Touch */
  let touchX = 0;
  track.addEventListener('touchstart', (e) => {
    touchX = e.touches[0].clientX;
    isDrag = true;
    clearInterval(autoT);
  }, { passive: true });
  track.addEventListener('touchend', (e) => {
    if (!isDrag) return;
    isDrag = false;
    const dx = touchX - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 40) dx > 0 ? next() : prev();
    startAuto();
  });

  /* Mouse drag */
  track.addEventListener('mousedown', (e) => {
    startX = e.clientX;
    isDrag = true;
    clearInterval(autoT);
  });
  track.addEventListener('mouseup', (e) => {
    if (!isDrag) return;
    isDrag = false;
    const dx = startX - e.clientX;
    if (Math.abs(dx) > 40) dx > 0 ? next() : prev();
    startAuto();
  });
  track.addEventListener('mouseleave', () => {
    isDrag = false;
    startAuto();
  });
  track.addEventListener('dragstart', (e) => e.preventDefault());

  /* Keyboard */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  prev();
    if (e.key === 'ArrowRight') next();
  });

  /* Autoplay — slower, more relaxed pace */
  function startAuto() { autoT = setInterval(next, 6500); }
  function resetAuto() { clearInterval(autoT); startAuto(); }
  startAuto();

  track.addEventListener('mouseenter', () => clearInterval(autoT));
  track.addEventListener('mouseleave', startAuto);

  applyClasses();
})();

/* ============================================
   HERO PARALLAX
   ============================================ */
(function () {
  const img = document.querySelector('.hero-img');
  if (!img) return;
  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const y = window.scrollY;
          if (y < window.innerHeight) {
            img.style.transform = `scale(${1 + y * 0.00008}) translateY(${y * 0.1}px)`;
          }
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );
})();

/* ============================================
   MUSIC CONTROL
   ============================================ */
(function () {
  const m = document.getElementById('bgMusic');
  const b = document.getElementById('musicBtn');
  if (!m || !b) return;

  m.volume = 0.42;

  function tryPlay() {
    const go = () =>
      m.play()
        .then(() => b.classList.add('playing'))
        .catch(() => {});

    if (m.readyState < 2) {
      m.addEventListener('canplay', function h() {
        m.removeEventListener('canplay', h);
        go();
      });
      m.load();
    } else {
      go();
    }
  }

  b.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    m.paused || m.ended ? tryPlay() : (m.pause(), b.classList.remove('playing'));
  });

  m.addEventListener('error', () => {
    b.style.opacity = '.32';
    b.style.pointerEvents = 'none';
  });
})();

/* ============================================
   WELCOME PARTICLES
   ============================================ */
(function () {
  const container = document.getElementById('wParticles');
  if (!container) return;

  for (let i = 0; i < 22; i++) {
    const p = document.createElement('div');
    p.className = 'wp';
    p.style.left = Math.random() * 100 + '%';
    const size = 1 + Math.random() * 1.8;
    p.style.width = p.style.height = size + 'px';
    p.style.animationDuration = 11 + Math.random() * 14 + 's';
    p.style.animationDelay = Math.random() * 13 + 's';
    container.appendChild(p);
  }
})();

/* ============================================
   COUPLE CENTER ORNAMENT — VERTICAL ALIGN
   Positions the S♥S element at the exact
   vertical midpoint of the portrait images.
   ============================================ */
(function () {
  function alignCoupleCenter() {
    const layout = document.querySelector('.couple-layout');
    const frame  = document.querySelector('.couple-layout .couple-card:first-child .couple-frame');
    const center = document.querySelector('.couple-center');
    if (!layout || !frame || !center) return;
    if (window.innerWidth <= 768) {
      center.style.display = 'none';
      return;
    }
    center.style.display = '';

    const layoutRect = layout.getBoundingClientRect();
    const frameRect  = frame.getBoundingClientRect();

    // Midpoint of the frame image relative to the layout container
    const midY = frameRect.top + frameRect.height * 0.5 - layoutRect.top;

    const inner = center.querySelector('.couple-center-inner');
    if (inner) {
      // Override the CSS top:50% / transform to pin precisely
      inner.style.position = 'absolute';
      inner.style.top      = midY + 'px';
      inner.style.left     = '50%';
      inner.style.transform = 'translate(-50%, -50%)';
      inner.style.marginTop = ''; // clear any stale margin
    }
  }

  // Run after fonts & images are likely loaded
  if (document.readyState === 'complete') {
    alignCoupleCenter();
  } else {
    window.addEventListener('load', alignCoupleCenter);
  }
  window.addEventListener('resize', alignCoupleCenter);

  // Also run after a short delay to catch late-loading images
  setTimeout(alignCoupleCenter, 800);
})();