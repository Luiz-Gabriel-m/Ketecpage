/**
 * Ketec Instalações e Manutenção — Site Institucional & Scrollytelling
 * Stack: ES6, GSAP 3 + ScrollTrigger, Canvas 2D
 */

'use strict';

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scrollyState = {
    progress: 0,
    activeStage: -1,
    sceneVisible: false,
  };

  /* ========================================================================
     1. LOGO FALLBACK (./assets/ketec-logo.png)
     ======================================================================== */
  function initLogoFallback() {
    const logos = document.querySelectorAll('[data-ketec-logo]');

    const toggleFallback = (img, useFallback) => {
      const wrap = img.closest('.ketec-logo-wrap');
      if (!wrap) return;
      img.classList.toggle('hidden', useFallback);
      const fallback = wrap.querySelector('.ketec-logo-fallback');
      if (fallback) fallback.classList.toggle('hidden', !useFallback);
    };

    logos.forEach((img) => {
      img.addEventListener('error', () => toggleFallback(img, true));
      img.addEventListener('load', () => toggleFallback(img, img.naturalWidth === 0));
      if (img.complete) {
        toggleFallback(img, img.naturalWidth === 0);
      }
    });
  }

  /* ========================================================================
     2. HEADER & MOBILE MENU
     ======================================================================== */
  function initNavigation() {
    const header = document.getElementById('site-header');
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const iconOpen = document.getElementById('menu-icon-open');
    const iconClose = document.getElementById('menu-icon-close');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    const onScroll = () => {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const setMenuOpen = (open) => {
      if (!mobileMenu || !menuBtn) return;
      mobileMenu.classList.toggle('hidden', !open);
      menuBtn.setAttribute('aria-expanded', String(open));
      if (iconOpen && iconClose) {
        iconOpen.classList.toggle('hidden', open);
        iconClose.classList.toggle('hidden', !open);
      }
    };

    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        setMenuOpen(mobileMenu.classList.contains('hidden'));
      });
    }

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /* ========================================================================
     3. PRELOADER CLEAN & HERO ENTRANCE
     ======================================================================== */
  function initPreloaderAndHero() {
    const preloader = document.getElementById('preloader');
    const percentEl = document.getElementById('preloader-percent');
    const barEl = document.getElementById('preloader-bar');
    const heroLogo = document.getElementById('hero-logo-stage');
    const heroStaggers = document.querySelectorAll('.hero-stagger');

    const hasGSAP = typeof window.gsap !== 'undefined';

    const unlockPage = () => {
      document.body.classList.remove('preloading');
      if (preloader) preloader.style.display = 'none';
      if (hasGSAP && typeof window.ScrollTrigger !== 'undefined') {
        window.ScrollTrigger.refresh();
      }
    };

    if (!preloader || prefersReducedMotion || !hasGSAP) {
      if (percentEl) percentEl.textContent = '100%';
      if (barEl) barEl.style.width = '100%';
      unlockPage();
      return;
    }

    gsap.set(heroLogo, { opacity: 0, scale: 0.9, y: 18 });
    gsap.set(heroStaggers, { opacity: 0, y: 18 });

    const counter = { value: 0 };
    const tl = gsap.timeline({ onComplete: unlockPage });

    tl.to(counter, {
      value: 100,
      duration: 1.35,
      ease: 'power2.inOut',
      onUpdate: () => {
        const pct = Math.round(counter.value);
        if (percentEl) percentEl.textContent = `${pct}%`;
        if (barEl) barEl.style.width = `${pct}%`;
      },
    })
      .to(preloader, {
        opacity: 0,
        duration: 0.5,
        ease: 'power2.inOut',
      })
      .add(() => {
        document.body.classList.remove('preloading');
      }, '-=0.2')
      .to(
        heroLogo,
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.75,
          ease: 'power3.out',
        },
        '-=0.3'
      )
      .to(
        heroStaggers,
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
        },
        '-=0.45'
      );

    window.setTimeout(() => {
      if (document.body.classList.contains('preloading')) {
        unlockPage();
        gsap.set([heroLogo, ...heroStaggers], { clearProps: 'all' });
      }
    }, 4000);
  }

  /* ========================================================================
     4. HERO SOLAR RAYS CANVAS (RESTRAINED ATMOSPHERIC SUNBEAMS)
     ======================================================================== */
  function initHeroSolarCanvas() {
    const canvas = document.getElementById('hero-solar-canvas');
    const hero = document.getElementById('hero');
    if (!canvas || !hero || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let visible = true;
    let rafId = null;

    const particles = [];
    const COUNT = window.innerWidth < 640 ? 16 : 28;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = hero.clientWidth;
      height = hero.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (initial = false) => ({
      x: width * 0.5 + (Math.random() - 0.5) * Math.min(240, width * 0.4),
      y: initial ? Math.random() * height : height * 0.16 + Math.random() * 60,
      vx: (Math.random() - 0.5) * 0.28,
      vy: 0.35 + Math.random() * 0.75,
      r: 0.9 + Math.random() * 1.6,
      alpha: 0.16 + Math.random() * 0.38,
      phase: Math.random() * Math.PI * 2,
    });

    resize();
    for (let i = 0; i < COUNT; i++) particles.push(spawn(true));

    let t = 0;
    const render = () => {
      if (!visible) return;
      t += 0.008;
      ctx.clearRect(0, 0, width, height);

      const sunX = width * 0.5;
      const sunY = Math.min(195, height * 0.22);

      // Warm restrained solar radial glow
      const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, Math.max(width * 0.42, 280));
      glow.addColorStop(0, 'rgba(249, 115, 22, 0.16)');
      glow.addColorStop(0.45, 'rgba(249, 115, 22, 0.05)');
      glow.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Gentle descending volumetric solar rays
      const rayAngles = [-0.42, -0.18, 0.0, 0.18, 0.42];
      rayAngles.forEach((base, idx) => {
        const angle = Math.PI / 2 + base + Math.sin(t + idx) * 0.02;
        const spread = 0.048;
        const len = height * 0.9;

        const grad = ctx.createLinearGradient(sunX, sunY, sunX, height);
        grad.addColorStop(0, 'rgba(249, 115, 22, 0.09)');
        grad.addColorStop(0.6, 'rgba(249, 115, 22, 0.025)');
        grad.addColorStop(1, 'rgba(249, 115, 22, 0)');

        ctx.beginPath();
        ctx.moveTo(sunX, sunY);
        ctx.lineTo(sunX + Math.cos(angle - spread) * len, sunY + Math.sin(angle - spread) * len);
        ctx.lineTo(sunX + Math.cos(angle + spread) * len, sunY + Math.sin(angle + spread) * len);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      });

      // Subtle floating solar dust particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.vy;
        p.x += p.vx + Math.sin(t * 1.4 + p.phase) * 0.14;
        if (p.y > height + 8) {
          particles[i] = spawn(false);
          continue;
        }
        const fade = Math.max(0, 1 - p.y / height);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(251, 146, 60, ${(p.alpha * fade).toFixed(3)})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visible = entry.isIntersecting;
          if (visible && !rafId) render();
          else if (!visible && rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
          }
        });
      },
      { threshold: 0.02 }
    );

    observer.observe(hero);
    window.addEventListener('resize', resize, { passive: true });
    render();
  }

  /* ========================================================================
     5. SCENE PHOTONS OVERLAY (SYNCHRONIZED WITH STAGE 4)
     ======================================================================== */
  function initSceneParticlesCanvas() {
    const canvas = document.getElementById('scene-particles-canvas');
    const frame = document.getElementById('scene-frame');
    if (!canvas || !frame || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = null;

    const panelTargets = [
      { x: 300 / 960, y: 206 / 580 },
      { x: 410 / 960, y: 206 / 580 },
      { x: 520 / 960, y: 206 / 580 },
      { x: 285 / 960, y: 242 / 580 },
      { x: 400 / 960, y: 242 / 580 },
      { x: 520 / 960, y: 242 / 580 },
    ];
    const sunOrigin = { x: 785 / 960, y: 98 / 580 };

    const photons = Array.from({ length: 16 }, () => ({
      t: Math.random(),
      speed: 0.007 + Math.random() * 0.008,
      targetIdx: Math.floor(Math.random() * panelTargets.length),
      size: 1.2 + Math.random() * 1.5,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = frame.clientWidth;
      height = frame.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const draw = () => {
      if (!scrollyState.sceneVisible) return;
      ctx.clearRect(0, 0, width, height);

      const p = scrollyState.progress;

      if (p > 0.74) {
        const intensity = Math.min(1, (p - 0.74) / 0.18);
        photons.forEach((ph) => {
          ph.t += ph.speed;
          if (ph.t >= 1) {
            ph.t = 0;
            ph.targetIdx = Math.floor(Math.random() * panelTargets.length);
          }
          const target = panelTargets[ph.targetIdx];
          const x = (sunOrigin.x + (target.x - sunOrigin.x) * ph.t) * width;
          const y = (sunOrigin.y + (target.y - sunOrigin.y) * ph.t) * height;

          ctx.beginPath();
          ctx.arc(x, y, ph.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(253, 230, 138, ${(0.72 * intensity).toFixed(3)})`;
          ctx.fill();
        });
      }

      rafId = window.requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          scrollyState.sceneVisible = entry.isIntersecting;
          if (scrollyState.sceneVisible && !rafId) draw();
          else if (!scrollyState.sceneVisible && rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
          }
        });
      },
      { threshold: 0.05 }
    );

    observer.observe(frame);
    window.addEventListener('resize', resize, { passive: true });
  }

  /* ========================================================================
     6. SCROLLYTELLING DA CASA (4 ESTÁGIOS)
     ======================================================================== */
  function initScrollytelling() {
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    // Subtle downward solar ray extension while leaving Hero
    const heroBridge = document.getElementById('hero-solar-bridge');
    if (heroBridge && !prefersReducedMotion) {
      gsap.to(heroBridge, {
        y: 48,
        scaleY: 1.18,
        transformOrigin: '50% 0%',
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.7,
        },
      });
    }

    const stages = [
      {
        code: 'Etapa 01',
        title: 'Estado inicial',
        desc: 'Imóvel desgastado, fachada manchada, telhado desalinhado e fiação exposta.',
      },
      {
        code: 'Etapa 02',
        title: 'Telhado e estrutura',
        desc: 'Telhado reconstruído e alinhado, com infraestrutura elétrica organizada.',
      },
      {
        code: 'Etapa 03',
        title: 'Pintura e acabamento',
        desc: 'Preparo de superfície e pintura contemporânea renovando toda a fachada.',
      },
      {
        code: 'Etapa 04',
        title: 'Energia solar ativa',
        desc: 'Placas solares instaladas, raios solares carregando o sistema e casa iluminada.',
      },
    ];

    const stageBtns = document.querySelectorAll('.stage-pill');
    const progressFill = document.getElementById('scrolly-progress-fill');
    const stepCodeEl = document.getElementById('stage-step-code');
    const titleEl = document.getElementById('stage-title');
    const descEl = document.getElementById('stage-desc');

    const updateUI = (progress) => {
      scrollyState.progress = progress;
      if (progressFill) progressFill.style.width = `${Math.round(progress * 100)}%`;

      let idx = 0;
      if (progress >= 0.74) idx = 3;
      else if (progress >= 0.48) idx = 2;
      else if (progress >= 0.22) idx = 1;

      if (idx === scrollyState.activeStage) return;
      scrollyState.activeStage = idx;

      stageBtns.forEach((btn, i) => {
        btn.classList.toggle('is-active', i === idx);
        btn.classList.toggle('is-completed', i < idx);
        btn.setAttribute('aria-selected', String(i === idx));
      });

      const current = stages[idx];
      if (stepCodeEl) stepCodeEl.textContent = current.code;
      if (titleEl) titleEl.textContent = current.title;
      if (descEl) descEl.textContent = current.desc;
    };

    gsap.set('#new-roof', { y: -24 });
    gsap.set('.solar-panel-unit', { y: -24 });
    gsap.set('#layer-sun', { scale: 0.78, transformOrigin: '792px 92px' });

    const masterTl = gsap.timeline({
      scrollTrigger: {
        id: 'ketec-scrolly',
        trigger: '#transformacao',
        start: 'top top',
        end: '+=320%',
        pin: '#scrolly-pin',
        scrub: 0.85,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => updateUI(self.progress),
      },
    });

    // Stage 1 hold
    masterTl.to('#storm-clouds', { x: -16, duration: 0.18, ease: 'none' }, 0);

    // Stage 2: Roof & structural alignment
    masterTl
      .to('#blueprint-guides', { opacity: 0.45, duration: 0.08, ease: 'power1.out' }, 0.2)
      .to('#damaged-wires', { opacity: 0, duration: 0.1, ease: 'power2.inOut' }, 0.22)
      .to('#damaged-roof', { opacity: 0, y: -12, duration: 0.12, ease: 'power2.in' }, 0.24)
      .to('#layer-structure', { opacity: 1, duration: 0.08, ease: 'power1.out' }, 0.26)
      .to('#new-roof', { y: 0, duration: 0.14, ease: 'power3.out' }, 0.26)
      .to('#storm-clouds', { opacity: 0.25, x: -38, duration: 0.16, ease: 'none' }, 0.28)
      .to('#blueprint-guides', { opacity: 0, duration: 0.08, ease: 'power1.in' }, 0.4);

    // Stage 3: Facade painting & finishing
    masterTl
      .to('#paint-wave-edge', { opacity: 0.7, duration: 0.03 }, 0.48)
      .to('#paint-clip-rect', { attr: { width: 645 }, duration: 0.22, ease: 'power1.inOut' }, 0.48)
      .to('#paint-wave-edge', { attr: { x1: 800, x2: 800 }, duration: 0.22, ease: 'power1.inOut' }, 0.48)
      .to('#paint-wave-edge', { opacity: 0, duration: 0.04 }, 0.69)
      .to('#damaged-ground', { opacity: 0, duration: 0.12 }, 0.56)
      .to('#clean-ground', { opacity: 1, duration: 0.14 }, 0.58)
      .to('#storm-clouds', { opacity: 0, duration: 0.12 }, 0.58);

    // Stage 4: Photovoltaic panels, solar rays, energy flow & house lighting
    masterTl
      .to('#solar-rails', { opacity: 1, duration: 0.05 }, 0.74)
      .to(
        '.solar-panel-unit',
        { opacity: 1, y: 0, duration: 0.08, stagger: 0.014, ease: 'power2.out' },
        0.75
      )
      .to('#layer-sun', { opacity: 1, scale: 1, duration: 0.09, ease: 'power2.out' }, 0.8)
      .to('#solar-sky-bloom', { opacity: 1, duration: 0.1 }, 0.8)
      .to('#solar-beams-group', { opacity: 1, duration: 0.08 }, 0.83)
      .to('#solar-inverter', { opacity: 1, duration: 0.06 }, 0.85)
      .to('#energy-flow', { opacity: 1, duration: 0.08 }, 0.87)
      .to('#layer-lights', { opacity: 1, duration: 0.1, ease: 'power2.out' }, 0.9);

    // Click-to-jump stage buttons
    const stops = [0.04, 0.36, 0.64, 0.98];
    stageBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-stage-target'));
        const st = ScrollTrigger.getById('ketec-scrolly');
        if (!st || Number.isNaN(idx)) return;
        const target = st.start + (st.end - st.start) * stops[idx];
        window.scrollTo({
          top: target,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    });

    updateUI(0);

    // Subtle section reveals
    if (!prefersReducedMotion) {
      gsap.utils.toArray('.reveal-up').forEach((el) => {
        gsap.from(el, {
          y: 20,
          opacity: 0,
          duration: 0.65,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      });
    }
  }

  /* ========================================================================
     BOOTSTRAP
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initLogoFallback();
    initNavigation();
    initHeroSolarCanvas();
    initSceneParticlesCanvas();
    initScrollytelling();
    initPreloaderAndHero();
  });
})();
