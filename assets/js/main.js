/**
 * Ketec Instalações e Manutenção — Site Institucional
 * Stack: ES6, GSAP 3 + ScrollTrigger, Canvas 2D
 */

'use strict';

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const houseState = {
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
     2. FLOATING HEADER, SCROLL-SPY ACTIVE PILL, PROGRESS BAR & MOBILE DRAWER
     ======================================================================== */
  function initNavigation() {
    const header = document.getElementById('site-header');
    const desktopNav = document.getElementById('desktop-nav');
    const activePill = document.getElementById('nav-active-pill');
    const scrollProgressBar = document.getElementById('nav-scroll-progress');
    const desktopLinks = document.querySelectorAll('#desktop-nav .nav-link');
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const iconOpen = document.getElementById('menu-icon-open');
    const iconClose = document.getElementById('menu-icon-close');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    const SECTION_IDS = [
      'transformacao',
      'servicos',
      'caixa-dagua',
      'sistemas-solares',
      'eletrica',
      'pintura',
      'processo',
      'economia',
      'contato',
    ];
    const sectionEls = SECTION_IDS.map((id) => ({ id, el: document.getElementById(id) })).filter((s) => s.el);
    let currentSectionId = '';

    const positionActivePill = (id) => {
      if (!activePill || !desktopNav) return;
      const activeLink = id
        ? Array.from(desktopLinks).find((a) => a.getAttribute('data-nav-section') === id)
        : null;

      if (!activeLink) {
        activePill.classList.remove('is-visible', 'is-cyan');
        return;
      }

      const navRect = desktopNav.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      const offsetX = linkRect.left - navRect.left;
      activePill.style.width = `${Math.round(linkRect.width)}px`;
      activePill.style.transform = `translate3d(${Math.round(offsetX)}px, 0, 0)`;
      activePill.classList.add('is-visible');
      activePill.classList.toggle('is-cyan', id === 'caixa-dagua' || id === 'eletrica');
    };

    const setActiveSection = (id) => {
      if (id === currentSectionId) return;
      currentSectionId = id;

      desktopLinks.forEach((a) => {
        const isAct = a.getAttribute('data-nav-section') === id;
        a.classList.toggle('is-active', isAct);
        if (isAct) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });

      mobileLinks.forEach((a) => {
        a.classList.toggle('is-active', a.getAttribute('data-nav-section') === id);
      });

      positionActivePill(id);
    };

    const onScroll = () => {
      const y = window.scrollY || 0;
      if (header) header.classList.toggle('is-scrolled', y > 24);

      if (scrollProgressBar) {
        const maxDoc = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.max(0, Math.min(100, (y / maxDoc) * 100));
        scrollProgressBar.style.width = `${pct.toFixed(1)}%`;
      }

      // Determine active section at 35% of viewport height
      const probeY = window.innerHeight * 0.35;
      let foundId = '';
      for (let i = 0; i < sectionEls.length; i++) {
        const rect = sectionEls[i].el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY * 0.4) {
          foundId = sectionEls[i].id;
        }
      }
      setActiveSection(foundId);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener(
      'resize',
      () => {
        onScroll();
        positionActivePill(currentSectionId);
      },
      { passive: true }
    );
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
      menuBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        setMenuOpen(mobileMenu.classList.contains('hidden'));
      });
    }

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && mobileMenu && !mobileMenu.classList.contains('hidden')) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('click', (ev) => {
      if (!mobileMenu || mobileMenu.classList.contains('hidden')) return;
      if (header && !header.contains(ev.target)) {
        setMenuOpen(false);
      }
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
      window.dispatchEvent(new Event('ketec:preloader-done'));
      if (hasGSAP && typeof window.ScrollTrigger !== 'undefined') {
        window.ScrollTrigger.refresh();
      }
      if (/^#[a-zA-Z0-9_-]+$/.test(window.location.hash)) {
        const target = document.getElementById(window.location.hash.slice(1));
        if (target) target.scrollIntoView({ behavior: 'auto' });
      }
    };

    if (!preloader || prefersReducedMotion || !hasGSAP) {
      if (percentEl) percentEl.textContent = '100%';
      if (barEl) barEl.style.width = '100%';
      unlockPage();
      return;
    }

    if (heroLogo) gsap.set(heroLogo, { opacity: 0, scale: 0.9, y: 18 });
    gsap.set(heroStaggers, { opacity: 0, y: 20 });

    const counter = { value: 0 };
    const tl = gsap.timeline({ onComplete: unlockPage });

    tl.to(counter, {
      value: 100,
      duration: 1.2,
      ease: 'power2.inOut',
      onUpdate: () => {
        const pct = Math.round(counter.value);
        if (percentEl) percentEl.textContent = `${pct}%`;
        if (barEl) barEl.style.width = `${pct}%`;
      },
    })
      .to(preloader, {
        opacity: 0,
        duration: 0.45,
        ease: 'power2.inOut',
      })
      .add(() => {
        document.body.classList.remove('preloading');
      }, '-=0.2');

    if (heroLogo) {
      tl.to(
        heroLogo,
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.7,
          ease: 'power3.out',
        },
        '-=0.3'
      );
    }

    tl.to(
      heroStaggers,
      {
        opacity: 1,
        y: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
      },
      '-=0.35'
    );

    window.setTimeout(() => {
      if (document.body.classList.contains('preloading')) {
        unlockPage();
        const targets = heroLogo ? [heroLogo, ...heroStaggers] : [...heroStaggers];
        gsap.set(targets, { clearProps: 'all' });
      }
    }, 3500);
  }

  /* ========================================================================
     3.5 HERO SCROLL-DRIVEN REVEAL (SUBTITLE & MICRO HIGHLIGHTS ON SCROLL)
     ======================================================================== */
  function initHeroScrollReveal() {
    const hero = document.getElementById('hero');
    const titleEl = document.getElementById('hero-main-title');
    const ruleEl = document.getElementById('hero-reveal-rule');
    const subEl = document.getElementById('hero-reveal-sub');
    const cueEl = document.getElementById('hero-scroll-cue');
    const videoEl = document.getElementById('hero-bg-video');

    if (!hero || !ruleEl || !subEl) return;
    if (prefersReducedMotion || typeof window.gsap === 'undefined') {
      return;
    }

    gsap.set(ruleEl, { scaleX: 0, opacity: 0, transformOrigin: 'center center' });
    gsap.set(subEl, { opacity: 0, y: 28, filter: 'blur(8px)' });

    const heroScrollTl = gsap.timeline({ paused: true });
    heroScrollTl
      .to(titleEl, { y: -18, scale: 0.96, duration: 0.45, ease: 'power2.out' }, 0.05)
      .to(ruleEl, { scaleX: 1, opacity: 1, duration: 0.3, ease: 'power2.out' }, 0.12)
      .to(subEl, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.42, ease: 'power2.out' }, 0.22);

    if (cueEl) {
      heroScrollTl.to(cueEl, { opacity: 0.15, y: 10, duration: 0.35, ease: 'power1.out' }, 0.1);
    }
    if (videoEl) {
      heroScrollTl.to(videoEl, { scale: 1.08, duration: 1, ease: 'none' }, 0);
    }

    let targetP = 0;
    let currentP = 0;
    let rafId = 0;

    const readProgress = () => {
      const rect = hero.getBoundingClientRect();
      const maxS = Math.max(1, hero.offsetHeight - window.innerHeight);
      return Math.max(0, Math.min(1, -rect.top / maxS));
    };

    const loop = () => {
      const diff = targetP - currentP;
      if (Math.abs(diff) > 0.0008) {
        currentP += diff * 0.16;
        heroScrollTl.progress(currentP);
        rafId = window.requestAnimationFrame(loop);
      } else {
        currentP = targetP;
        heroScrollTl.progress(currentP);
        rafId = 0;
      }
    };

    const onScroll = () => {
      targetP = readProgress();
      if (!rafId) rafId = window.requestAnimationFrame(loop);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    currentP = targetP = readProgress();
    heroScrollTl.progress(currentP);
  }

  /* ========================================================================
     4. HERO SOLAR RAYS CANVAS & SCROLL BRIDGE
     ======================================================================== */
  function initHeroSolarCanvas() {
    const canvas = document.getElementById('hero-solar-canvas');
    const hero = document.getElementById('hero');
    const sticky = document.getElementById('hero-sticky');
    if (!canvas || !hero || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let visible = true;
    let rafId = null;
    let cachedGlow = null;

    const particles = [];
    const COUNT = window.innerWidth < 640 ? 14 : 24;
    const arcs = [];
    let nextArcAt = 45;
    let frameTick = 0;

    const resize = () => {
      const box = sticky || hero;
      width = box.clientWidth;
      height = box.clientHeight;
      canvas.width = Math.max(1, Math.floor(width));
      canvas.height = Math.max(1, Math.floor(height));

      const sunX = width * 0.5;
      const sunY = Math.min(200, height * 0.22);
      cachedGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, Math.max(width * 0.45, 280));
      cachedGlow.addColorStop(0, 'rgba(255, 138, 0, 0.28)');
      cachedGlow.addColorStop(0.42, 'rgba(255, 218, 53, 0.12)');
      cachedGlow.addColorStop(0.75, 'rgba(34, 236, 255, 0.08)');
      cachedGlow.addColorStop(1, 'rgba(16, 29, 54, 0)');
    };

    const spawn = (initial = false) => {
      const palette = [
        [255, 136, 0],
        [255, 214, 10],
        [0, 229, 255],
      ];
      const color = palette[Math.floor(Math.random() * palette.length)];
      return {
        x: width * 0.5 + (Math.random() - 0.5) * Math.min(460, width * 0.72),
        y: initial ? Math.random() * height : height * 0.14 + Math.random() * 80,
        vx: (Math.random() - 0.5) * 0.42,
        vy: 0.45 + Math.random() * 0.9,
        r: 1.2 + Math.random() * 2,
        alpha: 0.34 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        color,
      };
    };

    const spawnHeroArc = () => {
      const side = Math.random() > 0.5 ? 1 : -1;
      const x1 = width * (0.5 + side * (0.08 + Math.random() * 0.24));
      const y1 = height * (0.14 + Math.random() * 0.22);
      const x2 = x1 + side * (70 + Math.random() * 140);
      const y2 = y1 + (Math.random() - 0.3) * 110;
      const pts = [{ x: x1, y: y1 }];
      const segs = 6;
      for (let i = 1; i < segs; i++) {
        const f = i / segs;
        pts.push({
          x: x1 + (x2 - x1) * f + (Math.random() - 0.5) * 24,
          y: y1 + (y2 - y1) * f + (Math.random() - 0.5) * 22,
        });
      }
      pts.push({ x: x2, y: y2 });
      arcs.push({
        pts,
        life: 1,
        decay: 0.06 + Math.random() * 0.035,
        cyan: Math.random() > 0.35,
      });
    };

    resize();
    for (let i = 0; i < COUNT; i++) particles.push(spawn(true));

    let t = 0;
    const render = () => {
      if (!visible) return;
      t += 0.01;
      frameTick += 1;
      ctx.clearRect(0, 0, width, height);

      if (cachedGlow) {
        ctx.fillStyle = cachedGlow;
        ctx.fillRect(0, 0, width, height);
      }

      // Live electric lightning filaments (zero shadowBlur — ultra-fast layered strokes)
      if (frameTick >= nextArcAt) {
        spawnHeroArc();
        nextArcAt = frameTick + 44 + Math.floor(Math.random() * 64);
      }

      for (let i = arcs.length - 1; i >= 0; i--) {
        const arc = arcs[i];
        arc.life -= arc.decay;
        if (arc.life <= 0) {
          arcs.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.moveTo(arc.pts[0].x, arc.pts[0].y);
        for (let j = 1; j < arc.pts.length; j++) {
          ctx.lineTo(arc.pts[j].x, arc.pts[j].y);
        }
        ctx.strokeStyle = arc.cyan
          ? `rgba(0, 229, 255, ${(arc.life * 0.28).toFixed(3)})`
          : `rgba(255, 214, 10, ${(arc.life * 0.28).toFixed(3)})`;
        ctx.lineWidth = 6;
        ctx.stroke();

        ctx.strokeStyle = arc.cyan
          ? `rgba(0, 229, 255, ${(arc.life * 0.9).toFixed(3)})`
          : `rgba(255, 214, 10, ${(arc.life * 0.9).toFixed(3)})`;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 255, 255, ${(arc.life * 0.8).toFixed(3)})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.vy;
        p.x += p.vx + Math.sin(t * 1.4 + p.phase) * 0.16;
        if (p.y > height + 8) {
          particles[i] = spawn(false);
          continue;
        }
        const fade = Math.max(0, 1 - p.y / height);
        const [r, g, b] = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(p.alpha * fade).toFixed(3)})`;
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

    if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      const heroBridge = document.getElementById('hero-solar-bridge');
      if (heroBridge) {
        gsap.to(heroBridge, {
          y: 42,
          scaleY: 1.15,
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
    }
  }

  /* ========================================================================
     4.5 SCENE PHOTONS OVERLAY (SYNCHRONIZED WITH HOUSE TRANSFORMATION)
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
      size: 1.3 + Math.random() * 1.5,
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
      if (!houseState.sceneVisible) return;
      ctx.clearRect(0, 0, width, height);

      if (houseState.progress > 0.74) {
        const intensity = Math.min(1, (houseState.progress - 0.74) / 0.18);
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
          ctx.fillStyle = `rgba(253, 230, 138, ${(0.75 * intensity).toFixed(3)})`;
          ctx.fill();
        });
      }

      rafId = window.requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          houseState.sceneVisible = entry.isIntersecting;
          if (houseState.sceneVisible && !rafId) draw();
          else if (!houseState.sceneVisible && rafId) {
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
     4.6 SCROLL-DRIVEN HOUSE TRANSFORMATION (NATIVE STICKY + SMOOTH SCROLL)
     ======================================================================== */
  function initHouseTransformation() {
    const section = document.getElementById('transformacao');
    const progressFill = document.getElementById('scrolly-progress-fill');
    const progressPct = document.getElementById('scrolly-progress-pct');
    const stageBtns = document.querySelectorAll('.stage-card-btn');
    const stepCodeEl = document.getElementById('stage-step-code');
    const titleEl = document.getElementById('stage-title');
    const descEl = document.getElementById('stage-desc');

    if (!section || typeof window.gsap === 'undefined') return;

    const stages = Object.freeze([
      {
        stop: 0.02,
        code: 'Etapa 01',
        title: 'Estado inicial',
        desc: 'Imóvel desgastado, fachada manchada, telhado desalinhado e fiação exposta.',
      },
      {
        stop: 0.36,
        code: 'Etapa 02',
        title: 'Telhado e estrutura',
        desc: 'Telhado reconstruído e alinhado, com infraestrutura elétrica organizada.',
      },
      {
        stop: 0.66,
        code: 'Etapa 03',
        title: 'Pintura e acabamento',
        desc: 'Preparo de superfície e pintura contemporânea renovando toda a fachada.',
      },
      {
        stop: 0.98,
        code: 'Etapa 04',
        title: 'Energia solar ativa',
        desc: 'Placas solares instaladas, raios solares carregando o inversor e casa iluminada.',
      },
    ]);

    gsap.set('#new-roof', { y: -24 });
    gsap.set('.solar-panel-unit', { y: -24 });
    gsap.set('#layer-sun', { scale: 0.78, transformOrigin: '792px 92px' });

    const masterTl = gsap.timeline({ paused: true });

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

    const applyProgress = (rawProgress) => {
      const p = Math.max(0, Math.min(1, Number(rawProgress) || 0));
      houseState.progress = p;
      masterTl.progress(p);

      const pct = Math.round(p * 100);
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressPct) progressPct.textContent = `${pct}%`;

      let idx = 0;
      if (p >= 0.74) idx = 3;
      else if (p >= 0.48) idx = 2;
      else if (p >= 0.22) idx = 1;

      if (idx === houseState.activeStage) return;
      houseState.activeStage = idx;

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

    // Pure scroll-driven progress (native CSS sticky + smooth interpolation, zero GSAP pin)
    let targetProgress = 0;
    let currentProgress = 0;
    let rafId = null;

    const readScrollTarget = () => {
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      return Math.max(0, Math.min(1, -rect.top / scrollable));
    };

    const tick = () => {
      const diff = targetProgress - currentProgress;
      if (prefersReducedMotion || Math.abs(diff) < 0.0008) {
        currentProgress = targetProgress;
        applyProgress(currentProgress);
        rafId = null;
        return;
      }
      currentProgress += diff * 0.22;
      applyProgress(currentProgress);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetProgress = readScrollTarget();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    // Clicking a stage button scrolls cleanly to that exact scroll point of #transformacao
    stageBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-stage-target'));
        if (!Number.isInteger(idx) || idx < 0 || idx >= stages.length) return;
        const sectionTop = section.getBoundingClientRect().top + window.scrollY;
        const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
        const destY = sectionTop + scrollable * stages[idx].stop;
        window.scrollTo({
          top: destY,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    });

    // Initial sync
    targetProgress = readScrollTarget();
    currentProgress = targetProgress;
    applyProgress(currentProgress);
  }

  /* ========================================================================
     4.7 LIMPEZA DE CAIXA D'ÁGUA — SCROLLYTELLING GSAP (NATIVE STICKY)
     ======================================================================== */
  function initWaterTankAnimation() {
    const track = document.getElementById('water-scroll-track');
    const progressFill = document.getElementById('water-progress-fill');
    const progressPct = document.getElementById('water-progress-pct');
    const pills = document.querySelectorAll('[data-water-target]');
    const stepCodeEl = document.getElementById('water-step-code');
    const titleEl = document.getElementById('water-step-title');
    const descEl = document.getElementById('water-step-desc');

    if (!track || typeof window.gsap === 'undefined') return;

    const stages = Object.freeze([
      {
        stop: 0.02,
        code: 'Etapa 01',
        title: 'Reservatório sujo e com odor',
        desc: 'Acúmulo de lodo, sedimentos, biofilme nas paredes e tampa mal vedada comprometem a qualidade da água.',
      },
      {
        stop: 0.34,
        code: 'Etapa 02',
        title: 'Esvaziamento controlado',
        desc: 'O registro é fechado, a tampa removida e a água contaminada é drenada para expor todo o interior.',
      },
      {
        stop: 0.64,
        code: 'Etapa 03',
        title: 'Escovação e higienização técnica',
        desc: 'Escovação completa das paredes e do fundo com solução higienizadora removendo biofilme, lodo e mau cheiro.',
      },
      {
        stop: 0.98,
        code: 'Etapa 04',
        title: 'Enxágue, água cristalina e vedação segura',
        desc: 'Abastecimento limpo, conferência da boia e fechamento travado da tampa protegendo saúde e rede hidráulica.',
      },
    ]);

    // Initial SVG states controlled strictly by GSAP
    gsap.set('#water-lid', { rotation: -3.5, x: -6, y: -4, transformOrigin: '480px 168px' });
    gsap.set('#water-valve-handle', { rotation: 0, transformOrigin: '164px 198px' });
    gsap.set('#water-float-ball', { rotation: 0, transformOrigin: '292px 198px' });
    gsap.set('#dirty-water-body', { scaleY: 1, transformOrigin: '480px 440px' });
    gsap.set('#tank-sludge', { scaleY: 1, transformOrigin: '480px 438px' });
    gsap.set('#clean-water-body', { scaleY: 0, transformOrigin: '480px 440px' });
    gsap.set('#water-brush-group', { x: -130, y: -95, opacity: 0 });
    gsap.set('#water-seal-badge', { y: 10, opacity: 0 });

    const waterTl = gsap.timeline({ paused: true });

    // Stage 1 hold (0.00 -> 0.18): dirty stinky water tank visible
    waterTl.to('#tank-microbes', { y: 6, duration: 0.18, ease: 'none' }, 0);

    // Stage 2 (0.20 -> 0.46): Close valve, lift lid, drain dirty water
    waterTl
      .to('#water-valve-handle', { rotation: 90, duration: 0.08, ease: 'power2.inOut' }, 0.2)
      .to('#water-lid', { x: 48, y: -74, rotation: 8, duration: 0.12, ease: 'power2.out' }, 0.22)
      .to('#dirty-drain-flow', { opacity: 1, duration: 0.05 }, 0.24)
      .to('#dirty-water-body', { scaleY: 0, opacity: 0.1, duration: 0.2, ease: 'power1.inOut' }, 0.25)
      .to('#water-float-ball', { rotation: 26, duration: 0.18, ease: 'power1.inOut' }, 0.26)
      .to('#tank-stink-group', { opacity: 0.45, duration: 0.14 }, 0.32)
      .to('#dirty-drain-flow', { opacity: 0, duration: 0.04 }, 0.45);

    // Stage 3 (0.47 -> 0.76): Scrubbing brush sweeps walls & floor, bubbles rise, biofilm/sludge/stink vanish
    waterTl
      .to('#water-brush-group', { opacity: 1, y: 0, duration: 0.06, ease: 'power2.out' }, 0.47)
      .to('#scrub-bubbles', { opacity: 1, y: -14, duration: 0.16, ease: 'power1.out' }, 0.49)
      .to('#rinse-drain-flow', { opacity: 1, duration: 0.05 }, 0.5)
      .to('#water-brush-group', { x: 125, duration: 0.08, ease: 'sine.inOut' }, 0.51)
      .to('#water-brush-group', { x: -105, y: -22, duration: 0.08, ease: 'sine.inOut' }, 0.59)
      .to('#water-brush-group', { x: 105, y: 4, duration: 0.07, ease: 'sine.inOut' }, 0.67)
      .to('#tank-biofilm', { opacity: 0, duration: 0.2, ease: 'power1.inOut' }, 0.52)
      .to('#tank-sludge', { scaleY: 0, opacity: 0, duration: 0.18, ease: 'power2.in' }, 0.55)
      .to('#tank-stink-group', { opacity: 0, y: -16, duration: 0.14 }, 0.52)
      .to('#water-brush-group', { y: -105, opacity: 0, duration: 0.06, ease: 'power2.in' }, 0.74)
      .to('#scrub-bubbles', { opacity: 0, duration: 0.05 }, 0.74)
      .to('#rinse-drain-flow', { opacity: 0, duration: 0.04 }, 0.75);

    // Stage 4 (0.77 -> 1.00): Reopen valve, fill pure crystal water, sparkle, lock lid tight
    waterTl
      .to('#water-valve-handle', { rotation: 0, duration: 0.06, ease: 'power2.inOut' }, 0.77)
      .to('#water-inlet-stream', { opacity: 1, duration: 0.04 }, 0.78)
      .to('#clean-water-body', { scaleY: 1, duration: 0.15, ease: 'power1.out' }, 0.79)
      .to('#water-float-ball', { rotation: 0, duration: 0.14, ease: 'power1.out' }, 0.8)
      .to('#clean-sparkles', { opacity: 1, duration: 0.08 }, 0.86)
      .to('#water-inlet-stream', { opacity: 0, duration: 0.04 }, 0.92)
      .to('#water-lid', { x: 0, y: 0, rotation: 0, duration: 0.08, ease: 'power3.out' }, 0.85)
      .to('#water-seal-badge', { opacity: 1, y: 0, duration: 0.06, ease: 'power2.out' }, 0.87);

    let activeStage = -1;
    let targetP = 0;
    let currentP = 0;
    let rafId = null;

    const applyProgress = (raw) => {
      const p = Math.max(0, Math.min(1, Number(raw) || 0));
      waterTl.progress(p);

      const pct = Math.round(p * 100);
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressPct) progressPct.textContent = `${pct}%`;

      let idx = 0;
      if (p >= 0.76) idx = 3;
      else if (p >= 0.47) idx = 2;
      else if (p >= 0.2) idx = 1;

      if (idx === activeStage) return;
      activeStage = idx;

      pills.forEach((btn, i) => {
        btn.classList.toggle('is-active', i === idx);
        btn.classList.toggle('is-completed', i < idx);
        btn.setAttribute('aria-selected', String(i === idx));
      });

      const current = stages[idx];
      if (stepCodeEl) stepCodeEl.textContent = current.code;
      if (titleEl) titleEl.textContent = current.title;
      if (descEl) descEl.textContent = current.desc;
    };

    const readTarget = () => {
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      return Math.max(0, Math.min(1, -rect.top / scrollable));
    };

    const tick = () => {
      const diff = targetP - currentP;
      if (prefersReducedMotion || Math.abs(diff) < 0.0008) {
        currentP = targetP;
        applyProgress(currentP);
        rafId = null;
        return;
      }
      currentP += diff * 0.22;
      applyProgress(currentP);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetP = readTarget();
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    pills.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-water-target'));
        if (!Number.isInteger(idx) || idx < 0 || idx >= stages.length) return;
        const top = track.getBoundingClientRect().top + window.scrollY;
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
        window.scrollTo({
          top: top + scrollable * stages[idx].stop,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    });

    targetP = readTarget();
    currentP = targetP;
    applyProgress(currentP);
  }

  /* ========================================================================
     4.8 COMO FUNCIONA A ENERGIA SOLAR — SCROLLYTELLING GSAP (3 MODELOS)
     ======================================================================== */
  function initSolarSystemsGuide() {
    const track = document.getElementById('solar-scroll-track');
    const progressFill = document.getElementById('solar-progress-fill');
    const progressPct = document.getElementById('solar-progress-pct');
    const pills = document.querySelectorAll('[data-solar-target]');
    const invLabel = document.getElementById('sd-inverter-label');
    const modeTitle = document.getElementById('solar-mode-title');
    const modeDesc = document.getElementById('solar-mode-desc');
    const metaGrid = document.getElementById('solar-meta-grid');
    const metaBat = document.getElementById('solar-meta-bat');

    if (!track || typeof window.gsap === 'undefined') return;

    const modes = Object.freeze([
      {
        stop: 0.04,
        inv: 'ON-GRID',
        title: 'Sistema On-Grid',
        desc: 'Conectado à rede elétrica: o excedente vira créditos para abater a conta mensal com o melhor custo-benefício.',
        grid: 'Sim',
        bat: 'Não',
      },
      {
        stop: 0.5,
        inv: 'OFF-GRID',
        title: 'Sistema Off-Grid',
        desc: 'Totalmente autônomo com banco de baterias: gera e armazena energia local para sítios, fazendas e áreas isoladas.',
        grid: 'Não',
        bat: 'Sim',
      },
      {
        stop: 0.96,
        inv: 'HÍBRIDO',
        title: 'Sistema Híbrido',
        desc: 'Une rede elétrica e baterias: gera créditos na fatura e assume automaticamente como backup se faltar luz.',
        grid: 'Sim',
        bat: 'Sim',
      },
    ]);

    gsap.set('#sd-hybrid-badge', { y: 8, opacity: 0 });

    const solarTl = gsap.timeline({ paused: true });

    // 0.00 -> 0.30: On-Grid active (grid lit, batteries muted)
    // 0.30 -> 0.65: Transition to Off-Grid (grid dims, battery + 4 charge bars ignite)
    solarTl
      .to('#sd-flow-grid', { opacity: 0.14, duration: 0.14, ease: 'power1.inOut' }, 0.3)
      .to('#sd-grid-node', { opacity: 0.22, duration: 0.14, ease: 'power1.inOut' }, 0.3)
      .to('#sd-flow-battery', { opacity: 1, duration: 0.14, ease: 'power1.inOut' }, 0.32)
      .to('#sd-battery-node', { opacity: 1, duration: 0.14, ease: 'power1.inOut' }, 0.32)
      .to(['#sd-bat-1', '#sd-bat-2', '#sd-bat-3', '#sd-bat-4'], { opacity: 1, duration: 0.08, stagger: 0.03 }, 0.38)
      // 0.64 -> 0.85: Transition to Hybrid (grid re-ignites + batteries stay lit + backup badge reveals)
      .to('#sd-flow-grid', { opacity: 1, duration: 0.12, ease: 'power1.inOut' }, 0.64)
      .to('#sd-grid-node', { opacity: 1, duration: 0.12, ease: 'power1.inOut' }, 0.64)
      .to('#sd-hybrid-badge', { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' }, 0.68);

    let activeIdx = -1;
    let targetP = 0;
    let currentP = 0;
    let rafId = null;

    const applyProgress = (raw) => {
      const p = Math.max(0, Math.min(1, Number(raw) || 0));
      solarTl.progress(p);

      const pct = Math.round(p * 100);
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressPct) progressPct.textContent = `${pct}%`;

      let idx = 0;
      if (p >= 0.68) idx = 2;
      else if (p >= 0.33) idx = 1;

      if (idx === activeIdx) return;
      activeIdx = idx;

      pills.forEach((btn, i) => {
        btn.classList.toggle('is-active', i === idx);
        btn.classList.toggle('is-completed', i < idx);
        btn.setAttribute('aria-selected', String(i === idx));
      });

      const cfg = modes[idx];
      if (invLabel) invLabel.textContent = cfg.inv;
      if (modeTitle) modeTitle.textContent = cfg.title;
      if (modeDesc) modeDesc.textContent = cfg.desc;
      if (metaGrid) metaGrid.textContent = cfg.grid;
      if (metaBat) metaBat.textContent = cfg.bat;
    };

    const readTarget = () => {
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      return Math.max(0, Math.min(1, -rect.top / scrollable));
    };

    const tick = () => {
      const diff = targetP - currentP;
      if (prefersReducedMotion || Math.abs(diff) < 0.0008) {
        currentP = targetP;
        applyProgress(currentP);
        rafId = null;
        return;
      }
      currentP += diff * 0.22;
      applyProgress(currentP);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetP = readTarget();
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    pills.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-solar-target'));
        if (!Number.isInteger(idx) || idx < 0 || idx >= modes.length) return;
        const top = track.getBoundingClientRect().top + window.scrollY;
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
        window.scrollTo({
          top: top + scrollable * modes[idx].stop,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    });

    targetP = readTarget();
    currentP = targetP;
    applyProgress(currentP);
  }

  /* ========================================================================
     4.85 PINTURA & ACABAMENTO — PISTOLA DE TINTA NA ROLAGEM (GSAP + MIST)
     ======================================================================== */
  function initPaintSprayAnimation() {
    const track = document.getElementById('paint-scroll-track');
    const frame = document.getElementById('paint-scene-frame');
    const mistCanvas = document.getElementById('paint-mist-canvas');
    const progressFill = document.getElementById('paint-progress-fill');
    const progressPct = document.getElementById('paint-progress-pct');
    const pills = document.querySelectorAll('[data-paint-target]');
    const swatches = document.querySelectorAll('[data-paint-color]');
    const finishBtns = document.querySelectorAll('[data-paint-finish]');
    const finishBadgeTextEl = document.getElementById('paint-finish-badge-text');
    const floorQueimadoEl = document.getElementById('paint-floor-queimado');
    const stepCodeEl = document.getElementById('paint-step-code');
    const titleEl = document.getElementById('paint-step-title');
    const descEl = document.getElementById('paint-step-desc');

    if (!track || typeof window.gsap === 'undefined') return;

    const PALETTES = Object.freeze({
      terracota: {
        stops: ['#E06D3B', '#C85A2B', '#A6461E'],
        fanLight: '#FDBA74',
        fanMid: '#E06D3B',
        rgb: '224, 109, 59',
      },
      areia: {
        stops: ['#DDD6C9', '#C8BFAF', '#B0A694'],
        fanLight: '#F5F0E6',
        fanMid: '#D6CFC2',
        rgb: '221, 214, 201',
      },
      petroleo: {
        stops: ['#235B7D', '#1B4965', '#13354A'],
        fanLight: '#7DD3FC',
        fanMid: '#235B7D',
        rgb: '56, 189, 248',
      },
      grafite: {
        stops: ['#4B5563', '#374151', '#262E3A'],
        fanLight: '#CBD5E1',
        fanMid: '#4B5563',
        rgb: '148, 163, 184',
      },
    });

    const FINISHES = Object.freeze({
      airless: {
        layerId: 'paint-fx-airless',
        badge: 'PINTURA AIRLESS',
        mistCount: 4,
        mistScale: 1,
        stages: [
          {
            stop: 0.04,
            code: 'Etapa 01',
            title: 'Preparo e proteção da superfície',
            desc: 'Correção de fissuras, lixamento, aplicação de selador e isolamento limpo com fita em rodapés e molduras.',
          },
          {
            stop: 0.36,
            code: 'Etapa 02',
            title: 'Aplicação uniforme com Airless',
            desc: 'Passadas cruzadas com pulverização mecanizada garantem camada lisa, sem marcas de rolo ou respingos.',
          },
          {
            stop: 0.68,
            code: 'Etapa 03',
            title: 'Cobertura total e homogênea',
            desc: 'Fechamento completo de toda a parede com cor intensa, nivelamento perfeito e alto rendimento.',
          },
          {
            stop: 0.98,
            code: 'Etapa 04',
            title: 'Remoção da fita e acabamento fino',
            desc: 'Recortes limpos, ambiente protegido e entrega impecável pronta para uso residencial ou comercial.',
          },
        ],
      },
      projetado: {
        layerId: 'paint-fx-projetado',
        badge: 'REVESTIMENTO PROJETADO',
        mistCount: 6,
        mistScale: 1.45,
        stages: [
          {
            stop: 0.04,
            code: 'Etapa 01',
            title: 'Regularização e selador de fundo',
            desc: 'Preparo rígido da base, correção de imperfeições e aplicação de fundo preparador para máxima aderência.',
          },
          {
            stop: 0.36,
            code: 'Etapa 02',
            title: 'Projeção mecanizada do revestimento',
            desc: 'Aplicação controlada de massa projetada com granulação uniforme em áreas internas, muros e fachadas.',
          },
          {
            stop: 0.68,
            code: 'Etapa 03',
            title: 'Fechamento com relevo homogêneo',
            desc: 'Preenchimento denso que protege contra chuva, sol e microfissuras com excelente durabilidade.',
          },
          {
            stop: 0.98,
            code: 'Etapa 04',
            title: 'Acabamento projetado de alta resistência',
            desc: 'Proteção externa e interna com visual arquitetônico uniforme, limpo e de baixíssima manutenção.',
          },
        ],
      },
      textura: {
        layerId: 'paint-fx-textura',
        badge: 'TEXTURA DECORATIVA',
        mistCount: 5,
        mistScale: 1.25,
        stages: [
          {
            stop: 0.04,
            code: 'Etapa 01',
            title: 'Preparo de base e isolamento',
            desc: 'Nivelamento, selagem e isolamento preciso de cantos e esquadrias antes da aplicação da textura.',
          },
          {
            stop: 0.36,
            code: 'Etapa 02',
            title: 'Aplicação da massa texturizada',
            desc: 'Distribuição contínua da textura acrílica com controle de espessura para padrão limpo e sem emendas.',
          },
          {
            stop: 0.68,
            code: 'Etapa 03',
            title: 'Desenho dos sulcos e relevo decorativo',
            desc: 'Ranhuras alinhadas e acabamento uniforme que valorizam paredes de destaque, muros e fachadas.',
          },
          {
            stop: 0.98,
            code: 'Etapa 04',
            title: 'Textura finalizada e protegida',
            desc: 'Superfície resistente às intempéries com estética contemporânea e entrega de obra limpa.',
          },
        ],
      },
      queimado: {
        layerId: 'paint-fx-queimado',
        badge: 'CHÃO QUEIMADO',
        mistCount: 3,
        mistScale: 0.9,
        stages: [
          {
            stop: 0.04,
            code: 'Etapa 01',
            title: 'Preparo e nivelamento do substrato',
            desc: 'Limpeza técnica, regularização da superfície e primer de ancoragem para acabamento monolítico sem bolhas.',
          },
          {
            stop: 0.36,
            code: 'Etapa 02',
            title: 'Camadas queimadas com desempenadeira',
            desc: 'Aplicação manual em movimentos orgânicos criando o efeito manchado característico do chão queimado.',
          },
          {
            stop: 0.68,
            code: 'Etapa 03',
            title: 'Queima e compactação mineral',
            desc: 'Polimento controlado entre demãos para profundidade de tons, alta resistência ao tráfego e toque suave.',
          },
          {
            stop: 0.98,
            code: 'Etapa 04',
            title: 'Selagem e brilho acetinado monolítico',
            desc: 'Resina protetora de fácil limpeza que destaca as nuances do chão queimado em pisos e paredes.',
          },
        ],
      },
      marmorizado: {
        layerId: 'paint-fx-marmorizado',
        badge: 'EFEITO MARMORIZADO',
        mistCount: 3,
        mistScale: 0.85,
        stages: [
          {
            stop: 0.04,
            code: 'Etapa 01',
            title: 'Lixamento fino e fundo nivelador',
            desc: 'Superfície perfeitamente lisa e selada para garantir reflexo uniforme no acabamento marmorizado.',
          },
          {
            stop: 0.36,
            code: 'Etapa 02',
            title: 'Base mineral e composição dos veios',
            desc: 'Aplicação em camadas finas com nuances orgânicas que reproduzem o movimento natural das pedras nobres.',
          },
          {
            stop: 0.68,
            code: 'Etapa 03',
            title: 'Profundidade e desenho artístico',
            desc: 'Sobreposição sutil de veios perolizados e contrastes elegantes para paredes de alto padrão.',
          },
          {
            stop: 0.98,
            code: 'Etapa 04',
            title: 'Polimento espelhado e proteção final',
            desc: 'Cera protetora e lustro refinado entregando brilho sofisticado e toque acetinado de mármore.',
          },
        ],
      },
    });

    let activePalette = PALETTES.terracota;
    let activeFinishKey = 'airless';
    let activeFinish = FINISHES.airless;
    let activeStage = -1;
    let paintProgress = 0;
    let targetP = 0;
    let currentP = 0;
    let rafId = null;

    const syncStageCaption = (idx) => {
      const stageList = activeFinish.stages;
      const current = stageList[idx] || stageList[0];
      if (stepCodeEl) stepCodeEl.textContent = current.code;
      if (titleEl) titleEl.textContent = current.title;
      if (descEl) descEl.textContent = current.desc;
    };

    const updateQueimadoFloor = () => {
      if (!floorQueimadoEl) return;
      const showFloor = activeFinishKey === 'queimado' && paintProgress >= 0.24;
      floorQueimadoEl.setAttribute('opacity', showFloor ? '1' : '0');
    };

    const applyFinish = (key, fromUserClick = false) => {
      if (!Object.prototype.hasOwnProperty.call(FINISHES, key)) return;
      activeFinishKey = key;
      activeFinish = FINISHES[key];

      Object.keys(FINISHES).forEach((k) => {
        const layer = document.getElementById(FINISHES[k].layerId);
        if (layer) layer.setAttribute('opacity', k === key ? '1' : '0');
      });

      if (finishBadgeTextEl) {
        finishBadgeTextEl.textContent = activeFinish.badge;
      }

      finishBtns.forEach((btn) => {
        const selected = btn.getAttribute('data-paint-finish') === key;
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-pressed', String(selected));
      });

      updateQueimadoFloor();
      syncStageCaption(activeStage >= 0 ? activeStage : 0);

      if (fromUserClick) {
        if (paintProgress < 0.42) {
          const top = track.getBoundingClientRect().top + window.scrollY;
          const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
          window.scrollTo({
            top: top + scrollable * 0.88,
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
          });
        } else if (!prefersReducedMotion) {
          gsap.fromTo(
            '#paint-satin-sheen',
            { opacity: 0.75, attr: { x: -240 } },
            {
              attr: { x: 1020 },
              opacity: 0,
              duration: 0.65,
              ease: 'power2.out',
              overwrite: 'auto',
            }
          );
        }
      }
    };

    finishBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-paint-finish');
        if (key) applyFinish(key, true);
      });
    });

    // Color swatch switcher (strict allowlist)
    const applyPalette = (key) => {
      if (!Object.prototype.hasOwnProperty.call(PALETTES, key)) return;
      const pal = PALETTES[key];
      activePalette = pal;

      const s1 = document.getElementById('pw-stop-1');
      const s2 = document.getElementById('pw-stop-2');
      const s3 = document.getElementById('pw-stop-3');
      const f1 = document.getElementById('sf-stop-1');
      const f2 = document.getElementById('sf-stop-2');
      const f3 = document.getElementById('sf-stop-3');
      const cup = document.getElementById('gun-cup-fill');

      if (s1) s1.setAttribute('stop-color', pal.stops[0]);
      if (s2) s2.setAttribute('stop-color', pal.stops[1]);
      if (s3) s3.setAttribute('stop-color', pal.stops[2]);
      if (f1) f1.setAttribute('stop-color', pal.fanLight);
      if (f2) f2.setAttribute('stop-color', pal.fanMid);
      if (f3) f3.setAttribute('stop-color', pal.fanMid);
      if (cup) cup.setAttribute('fill', pal.stops[0]);

      swatches.forEach((btn) => {
        const selected = btn.getAttribute('data-paint-color') === key;
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-pressed', String(selected));
      });
    };

    swatches.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-paint-color');
        if (key) applyPalette(key);
      });
    });

    // Initial GSAP states
    gsap.set('#spray-gun', { x: -45, y: 116, scaleX: 1, opacity: 0, transformOrigin: '0px 0px' });
    gsap.set('#paint-finish-badge', { y: 10, opacity: 0 });

    const paintTl = gsap.timeline({ paused: true });

    // Stage 1 (0.00 -> 0.22): Masking tape & sealed primer prep
    paintTl
      .to('#paint-masking-tape', { opacity: 1, duration: 0.08, ease: 'power1.out' }, 0.04)
      .to('#paint-primer-layer', { opacity: 0.92, duration: 0.14, ease: 'power1.inOut' }, 0.08);

    // Stage 2 (0.22 -> 0.58): Gun enters + Pass 1 (L->R) + Flip + Pass 2 (R->L)
    paintTl
      .to('#spray-gun', { opacity: 1, x: -10, duration: 0.03, ease: 'power1.out' }, 0.22)
      .to('#spray-fan-cone', { opacity: 1, duration: 0.02 }, 0.23)
      // Pass 1: Top band Left -> Right
      .to('#spray-gun', { x: 965, duration: 0.16, ease: 'none' }, 0.24)
      .to('#paint-band-1', { attr: { width: 960 }, duration: 0.16, ease: 'none' }, 0.24)
      // Turnaround to Middle Band
      .to('#spray-fan-cone', { opacity: 0, duration: 0.01 }, 0.4)
      .to('#spray-gun', { y: 252, scaleX: -1, x: 970, duration: 0.02, ease: 'power1.inOut' }, 0.4)
      .to('#spray-fan-cone', { opacity: 1, duration: 0.01 }, 0.42)
      // Pass 2: Middle band Right -> Left
      .to('#spray-gun', { x: -5, duration: 0.16, ease: 'none' }, 0.42)
      .to('#paint-band-2', { attr: { x: 0, width: 960 }, duration: 0.16, ease: 'none' }, 0.42);

    // Stage 3 (0.58 -> 0.80): Flip + Pass 3 (L->R) completing 100% coverage
    paintTl
      .to('#spray-fan-cone', { opacity: 0, duration: 0.01 }, 0.58)
      .to('#spray-gun', { y: 388, scaleX: 1, x: -10, duration: 0.02, ease: 'power1.inOut' }, 0.58)
      .to('#spray-fan-cone', { opacity: 1, duration: 0.01 }, 0.6)
      // Pass 3: Bottom band Left -> Right
      .to('#spray-gun', { x: 1010, duration: 0.17, ease: 'none' }, 0.6)
      .to('#paint-band-3', { attr: { width: 960 }, duration: 0.17, ease: 'none' }, 0.6)
      .to('#spray-fan-cone', { opacity: 0, duration: 0.02 }, 0.77)
      .to('#spray-gun', { opacity: 0, duration: 0.03 }, 0.78);

    // Stage 4 (0.80 -> 1.00): Peel masking tape, uplights, satin sheen & badge
    paintTl
      .to('#paint-masking-tape', { opacity: 0, y: -10, duration: 0.07, ease: 'power2.in' }, 0.81)
      .to('#paint-finish-lights', { opacity: 1, duration: 0.09, ease: 'power2.out' }, 0.83)
      .to('#paint-satin-sheen', { opacity: 0.9, duration: 0.03 }, 0.84)
      .to('#paint-satin-sheen', { attr: { x: 1020 }, duration: 0.12, ease: 'power1.inOut' }, 0.84)
      .to('#paint-satin-sheen', { opacity: 0, duration: 0.03 }, 0.94)
      .to('#paint-finish-badge', { opacity: 1, y: 0, duration: 0.06, ease: 'power2.out' }, 0.87);

    // Live atomized spray mist particle overlay on Canvas 2D
    let mistVisible = false;
    let mistRaf = null;
    if (mistCanvas && frame && !prefersReducedMotion) {
      const ctx = mistCanvas.getContext('2d');
      let cw = 0;
      let ch = 0;
      const drops = [];

      const resizeMist = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        cw = frame.clientWidth;
        ch = frame.clientHeight;
        mistCanvas.width = Math.floor(cw * dpr);
        mistCanvas.height = Math.floor(ch * dpr);
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resizeMist();
      window.addEventListener('resize', resizeMist, { passive: true });

      const renderMist = () => {
        if (!mistVisible || !ctx) return;
        ctx.clearRect(0, 0, cw, ch);

        const isSpraying =
          (paintProgress >= 0.24 && paintProgress <= 0.395) ||
          (paintProgress >= 0.425 && paintProgress <= 0.575) ||
          (paintProgress >= 0.605 && paintProgress <= 0.765);

        if (isSpraying && cw > 0 && ch > 0) {
          const gx = Number(gsap.getProperty('#spray-gun', 'x')) || 0;
          const gy = Number(gsap.getProperty('#spray-gun', 'y')) || 0;
          const dir = (Number(gsap.getProperty('#spray-gun', 'scaleX')) || 1) >= 0 ? 1 : -1;
          const nx = (gx / 960) * cw;
          const ny = (gy / 520) * ch;

          const count = activeFinish.mistCount || 4;
          const scale = activeFinish.mistScale || 1;
          for (let k = 0; k < count; k++) {
            drops.push({
              x: nx,
              y: ny + (Math.random() - 0.5) * 12,
              vx: dir * (2.2 + Math.random() * 4.5),
              vy: (Math.random() - 0.5) * 3.8,
              r: (1.1 + Math.random() * 2.2) * scale,
              life: 1,
              rgb: activePalette.rgb,
            });
          }
        }

        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          d.x += d.vx;
          d.y += d.vy;
          d.vx *= 0.94;
          d.vy *= 0.94;
          d.life -= 0.045;
          if (d.life <= 0) {
            drops.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${d.rgb}, ${(d.life * 0.72).toFixed(3)})`;
          ctx.fill();
        }

        mistRaf = window.requestAnimationFrame(renderMist);
      };

      const mistObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            mistVisible = entry.isIntersecting;
            if (mistVisible && !mistRaf) renderMist();
            else if (!mistVisible && mistRaf) {
              window.cancelAnimationFrame(mistRaf);
              mistRaf = null;
            }
          });
        },
        { threshold: 0.05 }
      );
      mistObs.observe(frame);
    }

    const applyProgress = (raw) => {
      const p = Math.max(0, Math.min(1, Number(raw) || 0));
      paintProgress = p;
      paintTl.progress(p);

      const pct = Math.round(p * 100);
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressPct) progressPct.textContent = `${pct}%`;
      updateQueimadoFloor();

      let idx = 0;
      if (p >= 0.8) idx = 3;
      else if (p >= 0.58) idx = 2;
      else if (p >= 0.22) idx = 1;

      if (idx === activeStage) return;
      activeStage = idx;

      pills.forEach((btn, i) => {
        btn.classList.toggle('is-active', i === idx);
        btn.classList.toggle('is-completed', i < idx);
        btn.setAttribute('aria-selected', String(i === idx));
      });

      syncStageCaption(idx);
    };

    const readTarget = () => {
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      return Math.max(0, Math.min(1, -rect.top / scrollable));
    };

    const tick = () => {
      const diff = targetP - currentP;
      if (prefersReducedMotion || Math.abs(diff) < 0.0008) {
        currentP = targetP;
        applyProgress(currentP);
        rafId = null;
        return;
      }
      currentP += diff * 0.22;
      applyProgress(currentP);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetP = readTarget();
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    pills.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-paint-target'));
        const stageList = activeFinish.stages;
        if (!Number.isInteger(idx) || idx < 0 || idx >= stageList.length) return;
        const top = track.getBoundingClientRect().top + window.scrollY;
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
        window.scrollTo({
          top: top + scrollable * stageList[idx].stop,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    });

    applyPalette('terracota');
    applyFinish('airless', false);
    targetP = readTarget();
    currentP = targetP;
    applyProgress(currentP);
  }

  /* ========================================================================
     4.9 PROCESSO EM 4 PASSOS — SCROLLYTELLING VISUAL GSAP
     ======================================================================== */
  function initProcessTimelineAnimation() {
    const track = document.getElementById('process-scroll-track');
    const progressFill = document.getElementById('process-progress-fill');
    const progressPct = document.getElementById('process-progress-pct');
    const stepCodeEl = document.getElementById('process-step-code');
    const titleEl = document.getElementById('process-step-title');
    const descEl = document.getElementById('process-step-desc');
    const pills = document.querySelectorAll('.process-pill');

    if (!track || typeof window.gsap === 'undefined') return;

    const STEPS = Object.freeze([
      {
        code: 'Passo 01',
        title: 'Visita Técnica & Diagnóstico',
        desc: 'Atendimento com hora marcada para avaliar estrutura, telhado, elétrica e consumo no local.',
        stop: 0,
      },
      {
        code: 'Passo 02',
        title: 'Projeto & Orçamento Detalhado',
        desc: 'Dimensionamento técnico transparente com escopo claro, materiais certificados e proposta sem surpresas.',
        stop: 0.34,
      },
      {
        code: 'Passo 03',
        title: 'Execução Limpa & Segura',
        desc: 'Instalação elétrica, energia solar, higienização e acabamento executados dentro das normas e prazos.',
        stop: 0.67,
      },
      {
        code: 'Passo 04',
        title: 'Entrega Final & Garantia Técnica',
        desc: 'Testes completos, homologação do sistema solar, orientação de uso e garantia Ketec.',
        stop: 0.96,
      },
    ]);

    const nodes = [
      document.getElementById('proc-node-0'),
      document.getElementById('proc-node-1'),
      document.getElementById('proc-node-2'),
      document.getElementById('proc-node-3'),
    ];

    gsap.set('#proc-ribbon-fill', { scaleX: 0, transformOrigin: '120px 44px' });
    gsap.set('#proc-scan-beam', { x: 0 });
    gsap.set(['#proc-s1-item1', '#proc-s1-item2', '#proc-s1-item3'], { opacity: 0.3, x: 14 });
    gsap.set('#proc-scene-2', { opacity: 0, y: 18 });
    gsap.set(['#proc-s2-bar1', '#proc-s2-bar2', '#proc-s2-bar3'], { scaleX: 0, transformOrigin: 'left center' });
    gsap.set('#proc-s2-stamp', { opacity: 0, scale: 0.88, transformOrigin: 'center center' });
    gsap.set('#proc-scene-3', { opacity: 0, y: 18 });
    gsap.set(['#proc-s3-mod1', '#proc-s3-mod2', '#proc-s3-mod3'], { opacity: 0, y: 16 });
    gsap.set('#proc-s3-progress', { scaleX: 0, transformOrigin: 'left center' });
    gsap.set('#proc-scene-4', { opacity: 0, y: 18 });
    gsap.set('#proc-s4-seal', { scale: 0.78, opacity: 0, transformOrigin: 'center center' });

    const checkPath = document.getElementById('proc-s4-check');
    const checkLen = checkPath && typeof checkPath.getTotalLength === 'function' ? checkPath.getTotalLength() : 90;
    if (checkPath) {
      gsap.set(checkPath, { strokeDasharray: checkLen, strokeDashoffset: checkLen });
    }

    const tl = gsap.timeline({ paused: true });

    // 0.00 -> 0.25: Passo 01 (Scanner sweeps across house blueprint + 3 checklist items light up)
    tl.to('#proc-ribbon-fill', { scaleX: 1, duration: 1, ease: 'none' }, 0)
      .to('#proc-scan-beam', { x: 270, duration: 0.22, ease: 'sine.inOut' }, 0.01)
      .to('#proc-s1-item1', { opacity: 1, x: 0, duration: 0.07 }, 0.03)
      .to('#proc-s1-item2', { opacity: 1, x: 0, duration: 0.07 }, 0.09)
      .to('#proc-s1-item3', { opacity: 1, x: 0, duration: 0.07 }, 0.15)

      // 0.24 -> 0.50: Transition to Passo 02 (Transparent Proposal + growing scope bars + stamp)
      .to('#proc-scene-1', { opacity: 0, y: -14, duration: 0.08, ease: 'power1.in' }, 0.23)
      .to('#proc-scene-2', { opacity: 1, y: 0, duration: 0.09, ease: 'power2.out' }, 0.27)
      .to('#proc-s2-bar1', { scaleX: 1, duration: 0.09, ease: 'power2.out' }, 0.31)
      .to('#proc-s2-bar2', { scaleX: 1, duration: 0.09, ease: 'power2.out' }, 0.36)
      .to('#proc-s2-bar3', { scaleX: 1, duration: 0.09, ease: 'power2.out' }, 0.41)
      .to('#proc-s2-stamp', { opacity: 1, scale: 1, duration: 0.08, ease: 'back.out(1.6)' }, 0.45)

      // 0.52 -> 0.76: Transition to Passo 03 (3 execution modules + progress beam)
      .to('#proc-scene-2', { opacity: 0, y: -14, duration: 0.08, ease: 'power1.in' }, 0.52)
      .to('#proc-scene-3', { opacity: 1, y: 0, duration: 0.09, ease: 'power2.out' }, 0.56)
      .to('#proc-s3-mod1', { opacity: 1, y: 0, duration: 0.07, ease: 'power2.out' }, 0.59)
      .to('#proc-s3-mod2', { opacity: 1, y: 0, duration: 0.07, ease: 'power2.out' }, 0.64)
      .to('#proc-s3-mod3', { opacity: 1, y: 0, duration: 0.07, ease: 'power2.out' }, 0.69)
      .to('#proc-s3-progress', { scaleX: 1, duration: 0.16, ease: 'power1.inOut' }, 0.6)

      // 0.77 -> 1.00: Transition to Passo 04 (Final Delivery + Ketec Guarantee Seal draw-on)
      .to('#proc-scene-3', { opacity: 0, y: -14, duration: 0.08, ease: 'power1.in' }, 0.77)
      .to('#proc-scene-4', { opacity: 1, y: 0, duration: 0.09, ease: 'power2.out' }, 0.81)
      .to('#proc-s4-seal', { scale: 1, opacity: 1, duration: 0.1, ease: 'back.out(1.6)' }, 0.84);

    if (checkPath) {
      tl.to(checkPath, { strokeDashoffset: 0, duration: 0.11, ease: 'power2.out' }, 0.88);
    }

    let activeIdx = -1;
    let targetP = 0;
    let currentP = 0;
    let rafId = 0;

    const applyProgress = (raw) => {
      const p = Math.max(0, Math.min(1, Number(raw) || 0));
      tl.progress(p);

      const pct = Math.round(p * 100);
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressPct) progressPct.textContent = `${pct}%`;

      const idx = p < 0.25 ? 0 : p < 0.54 ? 1 : p < 0.79 ? 2 : 3;
      if (idx !== activeIdx) {
        activeIdx = idx;
        const st = STEPS[idx];
        if (stepCodeEl) stepCodeEl.textContent = st.code;
        if (titleEl) titleEl.textContent = st.title;
        if (descEl) descEl.textContent = st.desc;

        pills.forEach((pill, i) => {
          const isAct = i === idx;
          pill.classList.toggle('is-active', isAct);
          pill.classList.toggle('is-completed', i < idx);
          pill.setAttribute('aria-selected', String(isAct));
        });

        nodes.forEach((node, i) => {
          if (!node) return;
          node.setAttribute('fill', i <= idx ? '#F97316' : '#1E293B');
          node.setAttribute('stroke', i <= idx ? '#FDBA74' : '#475569');
        });
      }
    };

    const readTarget = () => {
      const rect = track.getBoundingClientRect();
      const maxS = Math.max(1, track.offsetHeight - window.innerHeight);
      return Math.max(0, Math.min(1, -rect.top / maxS));
    };

    const loop = () => {
      const diff = targetP - currentP;
      if (Math.abs(diff) > 0.0006) {
        currentP += diff * 0.16;
        applyProgress(currentP);
        rafId = window.requestAnimationFrame(loop);
      } else {
        currentP = targetP;
        applyProgress(currentP);
        rafId = 0;
      }
    };

    const onScroll = () => {
      targetP = readTarget();
      if (prefersReducedMotion) {
        currentP = targetP;
        applyProgress(currentP);
        return;
      }
      if (!rafId) rafId = window.requestAnimationFrame(loop);
    };

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const idx = Number(pill.getAttribute('data-process-target'));
        if (!Number.isInteger(idx) || idx < 0 || idx >= STEPS.length) return;
        const top = track.getBoundingClientRect().top + window.scrollY;
        const maxS = Math.max(1, track.offsetHeight - window.innerHeight);
        window.scrollTo({
          top: top + STEPS[idx].stop * maxS,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    applyProgress(prefersReducedMotion ? 1 : readTarget());
  }

  /* ========================================================================
     5. ECONOMIA SOLAR — ANIMAÇÃO GSAP NA ROLAGEM + CANVAS 2D SPARKS
     ======================================================================== */
  function initEconomiaSimulator() {
    const track = document.getElementById('eco-scroll-track');
    const frame = document.getElementById('eco-story-frame');
    const canvas = document.getElementById('eco-story-canvas');
    const progressFill = document.getElementById('eco-story-progress-fill');
    const progressPct = document.getElementById('eco-story-progress-pct');
    const stepCodeEl = document.getElementById('eco-story-step-code');
    const titleEl = document.getElementById('eco-story-title');
    const descEl = document.getElementById('eco-story-desc');
    const pills = document.querySelectorAll('.eco-story-pill');

    const billValEl = document.getElementById('eco-scene-bill-val');
    const invReadoutEl = document.getElementById('eco-inv-readout');
    const meterCaptionEl = document.getElementById('eco-meter-caption');
    const savedValEl = document.getElementById('eco-scene-saved-val');
    const savedSubEl = document.getElementById('eco-scene-saved-sub');

    if (!track || typeof window.gsap === 'undefined') return;

    const STAGES = Object.freeze([
      {
        code: 'Etapa 01',
        title: 'Conta de luz pesando todo mês',
        desc: 'Sem energia solar, todo mês o valor da fatura vai embora sem gerar retorno para o imóvel.',
        stop: 0,
      },
      {
        code: 'Etapa 02',
        title: 'Painéis Ketec transformam sol em energia limpa',
        desc: 'Os módulos captam a radiação solar e o inversor abastece o imóvel com créditos automáticos.',
        stop: 0.35,
      },
      {
        code: 'Etapa 03',
        title: 'Sua fatura cai até 88% no medidor',
        desc: 'A conta de R$ 800 cai para a taxa mínima (~R$ 95/mês) enquanto o relógio injeta excedentes.',
        stop: 0.68,
      },
      {
        code: 'Etapa 04',
        title: 'Economia acumulada que se paga em poucos anos',
        desc: 'O sistema se paga entre 3 e 4 anos e continua gerando economia real por mais de 25 anos.',
        stop: 0.98,
      },
    ]);

    const formatBRL = (val) =>
      new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        maximumFractionDigits: 0,
      }).format(val);
    const clamp01 = (v) => Math.max(0, Math.min(1, v));

    // Initialize all GSAP transforms cleanly
    gsap.set('#eco-scene-sun', { opacity: 0, scale: 0.82, transformOrigin: '132px 84px' });
    gsap.set('#eco-meter-needle', { rotation: 62, transformOrigin: '0px 8px' });
    gsap.set('#eco-scene-bill-bar', { scaleX: 1, opacity: 1, transformOrigin: 'left center' });
    gsap.set('#eco-scene-bill-bar-safe', { opacity: 0 });
    gsap.set(['#eco-col-1', '#eco-col-5', '#eco-col-10', '#eco-col-25'], {
      scaleY: 0,
      transformOrigin: 'bottom center',
    });
    gsap.set('#eco-coins-group', { opacity: 0, y: 18, scale: 0.85, transformOrigin: 'center center' });
    gsap.set('#eco-payback-pill', { opacity: 0, y: 10 });
    gsap.set('#eco-cut-badge', { opacity: 0, y: 8 });

    const ecoTl = gsap.timeline({ paused: true });

    // Stage 2 (0.16 -> 0.45): Sun rises, panels & inverter ignite, orange cable glows
    ecoTl
      .to('#eco-money-drain', { opacity: 0, duration: 0.14, ease: 'power1.out' }, 0.16)
      .to('#eco-scene-sun', { opacity: 1, scale: 1, duration: 0.18, ease: 'power2.out' }, 0.18)
      .to('#eco-story-panels', { opacity: 1, duration: 0.16, ease: 'power2.out' }, 0.22)
      .to('#eco-wire-pv-inv', { opacity: 1, duration: 0.14 }, 0.26)
      .to('#eco-story-inverter', { opacity: 1, duration: 0.16, ease: 'power2.out' }, 0.28)

      // Stage 3 (0.44 -> 0.72): Cyan cable glows, red bar shrinks & turns clean cyan-green, needle swings
      .to('#eco-wire-inv-bill', { opacity: 1, duration: 0.12 }, 0.44)
      .to('#eco-cut-badge', { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, 0.46)
      .to('#eco-scene-bill-bar', { scaleX: 0.14, duration: 0.2, ease: 'power2.inOut' }, 0.46)
      .to('#eco-scene-bill-bar', { opacity: 0, duration: 0.08 }, 0.62)
      .to('#eco-scene-bill-bar-safe', { opacity: 1, duration: 0.1 }, 0.62)
      .to('#eco-meter-needle', { rotation: -58, duration: 0.24, ease: 'power2.inOut' }, 0.46)
      .to('#eco-meter-arc-red', { opacity: 0.14, duration: 0.18 }, 0.48)
      .to('#eco-meter-arc-cyan', { opacity: 1, duration: 0.18 }, 0.5)
      .to('#eco-bill-alert-pill', { opacity: 0, duration: 0.1 }, 0.52)
      .to('#eco-bill-safe-pill', { opacity: 1, duration: 0.12 }, 0.54)

      // Stage 4 (0.62 -> 0.96): Green cable glows, 1/5/10/25yr bars grow, R$ coins & payback badge pop
      .to('#eco-wire-inv-vault', { opacity: 1, duration: 0.12 }, 0.62)
      .to('#eco-col-1', { scaleY: 1, duration: 0.12, ease: 'power2.out' }, 0.66)
      .to('#eco-col-5', { scaleY: 1, duration: 0.13, ease: 'power2.out' }, 0.71)
      .to('#eco-col-10', { scaleY: 1, duration: 0.14, ease: 'power2.out' }, 0.76)
      .to('#eco-col-25', { scaleY: 1, duration: 0.16, ease: 'back.out(1.2)' }, 0.81)
      .to('#eco-coins-group', { opacity: 1, y: 0, scale: 1, duration: 0.14, ease: 'back.out(1.6)' }, 0.84)
      .to('#eco-payback-pill', { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, 0.88);

    let activeIdx = -1;
    let targetP = 0;
    let currentP = 0;
    let rafId = 0;

    const applyProgress = (raw) => {
      const p = clamp01(Number(raw) || 0);
      ecoTl.progress(p);

      const pct = Math.round(p * 100);
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressPct) progressPct.textContent = `${pct}%`;

      const billDropT = clamp01((p - 0.46) / 0.22);
      const liveBill = Math.round(800 - billDropT * 705);
      if (billValEl) {
        billValEl.textContent = billDropT > 0.85 ? `~${formatBRL(liveBill)}` : formatBRL(liveBill);
      }

      const genT = clamp01((p - 0.22) / 0.34);
      if (invReadoutEl) {
        invReadoutEl.textContent = `${Math.round(genT * 858)} kWh`;
      }

      if (meterCaptionEl) {
        meterCaptionEl.textContent = p >= 0.56 ? 'CRÉDITOS SOLARES ATIVOS' : 'CONSUMO DA REDE';
      }

      const saveT = clamp01((p - 0.6) / 0.38);
      const liveSaved = Math.round(Math.pow(saveT, 1.3) * 211500);
      if (savedValEl) savedValEl.textContent = formatBRL(liveSaved);
      if (savedSubEl) {
        if (p < 0.24) savedSubEl.textContent = 'Aguardando geração solar...';
        else if (p < 0.58) savedSubEl.textContent = 'Energia limpa convertida no inversor';
        else if (p < 0.84) savedSubEl.textContent = 'Economia mensal de ~R$ 705 acumulando';
        else savedSubEl.textContent = 'Projeção acumulada em 25 anos';
      }

      const idx = p < 0.24 ? 0 : p < 0.52 ? 1 : p < 0.78 ? 2 : 3;
      if (idx !== activeIdx) {
        activeIdx = idx;
        const st = STAGES[idx];
        if (stepCodeEl) stepCodeEl.textContent = st.code;
        if (titleEl) titleEl.textContent = st.title;
        if (descEl) descEl.textContent = st.desc;

        pills.forEach((pill, i) => {
          const isAct = i === idx;
          pill.classList.toggle('is-active', isAct);
          pill.classList.toggle('is-completed', i < idx);
          pill.setAttribute('aria-selected', String(isAct));
        });
      }
    };

    const readScrollTarget = () => {
      const rect = track.getBoundingClientRect();
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      return clamp01(-rect.top / maxScroll);
    };

    const renderLoop = () => {
      const diff = targetP - currentP;
      if (Math.abs(diff) > 0.0005) {
        currentP += diff * 0.16;
        applyProgress(currentP);
        rafId = window.requestAnimationFrame(renderLoop);
      } else {
        currentP = targetP;
        applyProgress(currentP);
        rafId = 0;
      }
    };

    const onScroll = () => {
      targetP = readScrollTarget();
      if (prefersReducedMotion) {
        currentP = targetP;
        applyProgress(currentP);
        return;
      }
      if (!rafId) rafId = window.requestAnimationFrame(renderLoop);
    };

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const idx = Number(pill.getAttribute('data-eco-story-target'));
        if (!Number.isInteger(idx) || idx < 0 || idx >= STAGES.length) return;
        const trackTop = track.getBoundingClientRect().top + window.scrollY;
        const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
        window.scrollTo({
          top: trackTop + STAGES[idx].stop * maxScroll,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    applyProgress(prefersReducedMotion ? 1 : readScrollTarget());

    // Live Canvas 2D Golden Savings Particle Overlay
    if (canvas && frame && !prefersReducedMotion) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let w = 0;
      let h = 0;
      let isVis = false;
      let pRaf = 0;

      const resizeCanvas = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = frame.clientWidth || 960;
        h = frame.clientHeight || 500;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const sparks = Array.from({ length: 28 }, (_, i) => ({
        x: 0.7 + ((i * 37) % 24) / 100,
        y: 0.32 + ((i * 53) % 44) / 100,
        vy: 0.18 + (i % 5) * 0.08,
        r: 1.4 + (i % 3) * 0.9,
        phase: i * 0.7,
      }));

      const drawParticles = (t) => {
        ctx.clearRect(0, 0, w, h);

        const saveAlpha = clamp01((currentP - 0.62) / 0.25);
        if (saveAlpha > 0.02) {
          for (let i = 0; i < sparks.length; i++) {
            const sp = sparks[i];
            sp.y -= sp.vy * 0.004;
            if (sp.y < 0.22) sp.y = 0.74;
            const px = (sp.x + Math.sin(t * 0.002 + sp.phase) * 0.008) * w;
            const py = sp.y * h;
            const pulse = 0.45 + 0.55 * Math.sin(t * 0.004 + sp.phase);
            const alpha = saveAlpha * pulse * 0.78;

            ctx.beginPath();
            ctx.arc(px, py, sp.r, 0, Math.PI * 2);
            ctx.fillStyle =
              i % 3 === 0
                ? `rgba(134, 239, 172, ${alpha.toFixed(3)})`
                : `rgba(253, 224, 71, ${alpha.toFixed(3)})`;
            ctx.fill();
          }
        }

        if (isVis) pRaf = window.requestAnimationFrame(drawParticles);
        else pRaf = 0;
      };

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              isVis = entry.isIntersecting;
              if (isVis) {
                resizeCanvas();
                if (!pRaf) pRaf = window.requestAnimationFrame(drawParticles);
              }
            });
          },
          { threshold: 0.05 }
        );
        io.observe(track);
      }

      window.addEventListener('resize', resizeCanvas, { passive: true });
      resizeCanvas();
    }
  }

  /* ========================================================================
     5.8 CONTATO — COPIAR ENDEREÇO / E-MAIL COM FEEDBACK TÁTIL
     ======================================================================== */
  function initContactCopyActions() {
    const copyBtns = document.querySelectorAll('[data-copy-text]');
    if (!copyBtns.length) return;

    const ALLOWED_COPY = new Set([
      'Rua Santa Faustina, 190, Jardim Bom Jesus, Toledo - MG',
      'ketec.suporte@gmail.com',
    ]);

    copyBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = btn.getAttribute('data-copy-text');
        if (!text || !ALLOWED_COPY.has(text)) return;

        const labelEl = btn.querySelector('[data-copy-label]');
        const original = labelEl ? labelEl.textContent : '';

        const showCopied = () => {
          btn.classList.add('is-copied');
          if (labelEl) labelEl.textContent = 'Copiado ✓';
          window.setTimeout(() => {
            btn.classList.remove('is-copied');
            if (labelEl) labelEl.textContent = original;
          }, 1800);
        };

        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(text).then(showCopied).catch(() => {});
        }
      });
    });
  }

  /* ========================================================================
     HERO BACKGROUND VIDEO AUTOPLAY & VIEWPORT GUARD
     ======================================================================== */
  function initHeroBackgroundVideo() {
    const heroSection = document.getElementById('hero');
    const video = document.getElementById('hero-bg-video');
    if (!video) return;

    const enforceMuteAndInline = () => {
      video.muted = true;
      video.defaultMuted = true;
      video.volume = 0;
      video.playsInline = true;
      video.loop = true;
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
    };

    enforceMuteAndInline();

    let isHeroVisible = true;
    let reloadAttempted = false;

    const safePlay = () => {
      if (!isHeroVisible) return;
      enforceMuteAndInline();
      const p = video.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Will automatically retry on ready events or first user interaction
        });
      }
    };

    const onFirstInteraction = () => {
      safePlay();
    };

    const removeGestureListeners = () => {
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('touchstart', onFirstInteraction);
      window.removeEventListener('click', onFirstInteraction);
      window.removeEventListener('scroll', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
    };

    window.addEventListener('pointerdown', onFirstInteraction, { passive: true });
    window.addEventListener('touchstart', onFirstInteraction, { passive: true });
    window.addEventListener('click', onFirstInteraction, { passive: true });
    window.addEventListener('scroll', onFirstInteraction, { passive: true });
    window.addEventListener('keydown', onFirstInteraction, { passive: true });

    video.addEventListener('playing', removeGestureListeners);
    video.addEventListener('loadedmetadata', safePlay);
    video.addEventListener('loadeddata', safePlay);
    video.addEventListener('canplay', safePlay);
    video.addEventListener('ended', () => {
      video.currentTime = 0;
      safePlay();
    });
    video.addEventListener('error', () => {
      if (reloadAttempted) return;
      reloadAttempted = true;
      video.load();
      safePlay();
    });

    window.addEventListener('ketec:preloader-done', safePlay);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && isHeroVisible) {
        safePlay();
      }
    });

    if (video.readyState === 0) {
      video.load();
    }
    safePlay();

    if (heroSection && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isHeroVisible = entry.isIntersecting;
            if (isHeroVisible) {
              safePlay();
            } else if (!video.paused) {
              video.pause();
            }
          });
        },
        { threshold: 0.05 }
      );
      observer.observe(heroSection);
    }
  }

  /* ========================================================================
     SERVIÇOS — SCROLL-MORPH 3D FLIP GALLERY (SCATTER -> LINE -> CIRCLE -> ARC)
     ======================================================================== */
  function initServicesScrollMorph() {
    const track = document.getElementById('services-morph-track');
    const sticky = document.getElementById('services-morph-sticky');
    const stage = document.getElementById('services-morph-stage');
    const introEl = document.getElementById('services-morph-intro');
    const headerEl = document.getElementById('services-morph-header');
    const badgeEl = document.getElementById('services-morph-badge');
    const activeLabelEl = document.getElementById('services-morph-active-label');
    const progressEl = document.getElementById('services-morph-progress');

    if (!track || !sticky || !stage) return;

    const SERVICE_CARDS = [
      {
        num: '01',
        tag: 'Solar',
        title: 'Energia Solar',
        desc: 'Projetos, homologação e instalação fotovoltaica para reduzir sua conta de luz.',
        img: './assets/services/energia-solar.jpg',
        href: '#sistemas-solares',
        accent: 'solar',
      },
      {
        num: '02',
        tag: 'Baterias',
        title: 'Sistema Híbrido',
        desc: 'Conexão à rede combinada com baterias para autonomia e backup automático.',
        img: './assets/services/sistema-hibrido.jpg',
        href: '#sistemas-solares',
        accent: 'cyan',
      },
      {
        num: '03',
        tag: 'Usinas',
        title: 'Comércio & Usinas',
        desc: 'Sistemas de médio e grande porte para empresas, prédios e usinas solares.',
        img: './assets/services/usina-solar.jpg',
        href: '#economia',
        accent: 'solar',
      },
      {
        num: '04',
        tag: 'Higienização',
        title: "Caixa d'Água",
        desc: 'Esvaziamento controlado, escovação técnica e enxágue para água potável limpa.',
        img: './assets/services/caixa-dagua.jpg',
        href: '#caixa-dagua',
        accent: 'cyan',
      },
      {
        num: '05',
        tag: 'Hidráulica',
        title: 'Vedação Segura',
        desc: 'Conferência completa de tampa, boia, registros e tubulações após a limpeza.',
        img: './assets/services/vedacao-hidraulica.jpg',
        href: '#caixa-dagua',
        accent: 'cyan',
      },
      {
        num: '06',
        tag: 'Preventiva',
        title: 'Manutenção',
        desc: 'Inspeção preventiva e corretiva em sistemas elétricos, solares e estrutura.',
        img: './assets/services/manutencao.jpg',
        href: '#contato',
        accent: 'solar',
      },
      {
        num: '07',
        tag: 'Infra & DPS',
        title: 'Infra Elétrica & DPS',
        desc: 'Quadros QDC NBR-5410, padrão de entrada, aumento de carga, eletrodutos, proteção DPS/DR e aterramento técnico.',
        img: './assets/services/protecao-eletrica.jpg',
        href: '#eletrica',
        accent: 'cyan',
      },
      {
        num: '08',
        tag: 'Iluminação LED',
        title: 'LEDs & Acabamento',
        desc: 'Instalação, iluminação e acabamentos em LED: perfis embutidos em sancas, fitas, spots, fachadas IP66, drivers e dimmers.',
        img: './assets/services/eletrica.jpg',
        href: '#eletrica',
        accent: 'cyan',
      },
      {
        num: '09',
        tag: 'Acabamento',
        title: 'Pintura & Texturas',
        desc: 'Pintura Airless, projetados, texturas, chão queimado e efeito marmorizado.',
        img: './assets/services/pintura.jpg',
        href: '#pintura',
        accent: 'solar',
      },
      {
        num: '10',
        tag: 'Entrega',
        title: 'Projeto Completo',
        desc: 'Do diagnóstico técnico à entrega final chave na mão em toda São Paulo e Minas Gerais.',
        img: './assets/services/projetos-execucao.jpg',
        href: '#processo',
        accent: 'solar',
      },
    ];

    const VALID_SECTION_LINKS = new Set([
      '#sistemas-solares',
      '#eletrica',
      '#economia',
      '#caixa-dagua',
      '#pintura',
      '#processo',
      '#contato',
    ]);

    const total = SERVICE_CARDS.length;
    const lerp = (a, b, t) => a + (b - a) * t;
    const clamp01 = (v) => Math.max(0, Math.min(1, v));

    const scatterPos = SERVICE_CARDS.map((_, i) => {
      const a = (i * 2.39996) % (Math.PI * 2);
      const r = 340 + (i % 3) * 120;
      return {
        x: Math.cos(a) * r,
        y: Math.sin(a) * (r * 0.65),
        rot: (i % 2 === 0 ? 1 : -1) * (28 + ((i * 17) % 60)),
        scale: 0.65,
        opacity: 0,
      };
    });

    const cardEls = [];
    const cardState = [];
    const frag = document.createDocumentFragment();

    SERVICE_CARDS.forEach((item, idx) => {
      const card = document.createElement('article');
      card.className = 'morph-card';
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `${item.title}: ${item.desc}`);

      const inner = document.createElement('div');
      inner.className = 'morph-card-inner';

      const front = document.createElement('div');
      front.className = 'morph-card-face morph-card-front';

      const img = document.createElement('img');
      img.src = item.img;
      img.alt = `${item.title} — Ketec Instalações e Manutenção`;
      img.loading = 'eager';
      img.decoding = 'async';

      const scrim = document.createElement('div');
      scrim.className = 'morph-card-front-scrim';

      const numSpan = document.createElement('span');
      numSpan.className = item.accent === 'cyan' ? 'morph-card-num is-cyan' : 'morph-card-num';
      numSpan.textContent = item.num;

      const titleSpan = document.createElement('span');
      titleSpan.className = 'morph-card-title';
      titleSpan.textContent = item.title;

      scrim.appendChild(numSpan);
      scrim.appendChild(titleSpan);
      front.appendChild(img);
      front.appendChild(scrim);

      const back = document.createElement('div');
      back.className = item.accent === 'cyan' ? 'morph-card-face morph-card-back is-cyan' : 'morph-card-face morph-card-back';

      const backTop = document.createElement('div');
      const tagEl = document.createElement('p');
      tagEl.className = 'morph-card-back-tag';
      tagEl.textContent = item.tag;

      const bTitle = document.createElement('h3');
      bTitle.className = 'morph-card-back-title';
      bTitle.textContent = item.title;

      const bDesc = document.createElement('p');
      bDesc.className = 'morph-card-back-desc';
      bDesc.textContent = item.desc;

      backTop.appendChild(tagEl);
      backTop.appendChild(bTitle);
      backTop.appendChild(bDesc);

      const link = document.createElement('a');
      link.className = 'morph-card-back-cta';
      link.href = VALID_SECTION_LINKS.has(item.href) ? item.href : '#contato';
      link.textContent = 'Ver etapa →';
      link.addEventListener('click', (ev) => {
        ev.stopPropagation();
      });

      back.appendChild(backTop);
      back.appendChild(link);

      inner.appendChild(front);
      inner.appendChild(back);
      card.appendChild(inner);

      const setHudForCard = () => {
        if (badgeEl) badgeEl.textContent = `${item.num}/${total}`;
        if (activeLabelEl) activeLabelEl.textContent = `${item.title} — ${item.desc}`;
      };

      card.addEventListener('mouseenter', setHudForCard);
      card.addEventListener('focus', setHudForCard);
      card.addEventListener('click', () => {
        const wasFlipped = card.classList.contains('is-flipped');
        cardEls.forEach((c) => c.classList.remove('is-flipped'));
        if (!wasFlipped) {
          card.classList.add('is-flipped');
          setHudForCard();
        }
      });
      card.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          card.click();
        }
      });

      frag.appendChild(card);
      cardEls.push(card);
      cardState.push({ ...scatterPos[idx] });
    });

    stage.replaceChildren(frag);

    let stageW = sticky.clientWidth || window.innerWidth;
    let stageH = sticky.clientHeight || window.innerHeight;
    let introPhase = prefersReducedMotion ? 'circle' : 'scatter';
    let introStarted = prefersReducedMotion;
    let targetScroll = 0;
    let smoothScroll = 0;
    let targetMouseX = 0;
    let smoothMouseX = 0;
    let rafId = 0;
    let isSectionVisible = false;

    const updateSize = () => {
      stageW = sticky.clientWidth || window.innerWidth;
      stageH = sticky.clientHeight || window.innerHeight;
    };

    const computeScrollProgress = () => {
      const rect = track.getBoundingClientRect();
      const maxDist = Math.max(1, track.offsetHeight - window.innerHeight);
      targetScroll = clamp01(-rect.top / maxDist);
      if (targetScroll > 0.03 && introPhase !== 'circle') {
        introPhase = 'circle';
      }
    };

    const getCardTarget = (i, morphValue, shuffleProgress, parallaxX) => {
      const isMobile = stageW < 768;
      const minDim = Math.min(stageW, stageH);

      if (introPhase === 'scatter') {
        return scatterPos[i];
      }

      if (introPhase === 'line') {
        const spacing = isMobile ? 54 : 104;
        const totalW = (total - 1) * spacing;
        return {
          x: i * spacing - totalW / 2,
          y: 0,
          rot: 0,
          scale: isMobile ? 0.85 : 1,
          opacity: 1,
        };
      }

      const circleRadius = Math.min(minDim * (isMobile ? 0.37 : 0.39), isMobile ? 158 : 318);
      const circleAngle = (i / total) * 360 - 90;
      const circleRad = (circleAngle * Math.PI) / 180;
      const circlePos = {
        x: Math.cos(circleRad) * circleRadius,
        y: Math.sin(circleRad) * circleRadius,
        rot: circleAngle + 90,
      };

      const baseRadius = Math.min(stageW, stageH * 1.45);
      const arcRadius = baseRadius * (isMobile ? 1.38 : 1.08);
      const arcApexY = stageH * (isMobile ? 0.07 : 0.05);
      const arcCenterY = arcApexY + arcRadius;
      const spreadAngle = isMobile ? 102 : 118;
      const startAngle = -90 - spreadAngle / 2;
      const step = spreadAngle / (total - 1);

      const sweepStart = spreadAngle * 0.22;
      const sweepEnd = -spreadAngle * 0.42;
      const boundedRotation = lerp(sweepStart, sweepEnd, shuffleProgress);

      const currentArcAngle = startAngle + i * step + boundedRotation;
      const arcRad = (currentArcAngle * Math.PI) / 180;
      const arcPos = {
        x: Math.cos(arcRad) * arcRadius + parallaxX,
        y: Math.sin(arcRad) * arcRadius + arcCenterY,
        rot: currentArcAngle + 90,
        scale: isMobile ? 1.24 : 1.54,
      };

      return {
        x: lerp(circlePos.x, arcPos.x, morphValue),
        y: lerp(circlePos.y, arcPos.y, morphValue),
        rot: lerp(circlePos.rot, arcPos.rot, morphValue),
        scale: lerp(1, arcPos.scale, morphValue),
        opacity: 1,
      };
    };

    const tick = () => {
      computeScrollProgress();

      const easeFactor = prefersReducedMotion ? 1 : 0.1;
      smoothScroll += (targetScroll - smoothScroll) * easeFactor;
      smoothMouseX += (targetMouseX - smoothMouseX) * (prefersReducedMotion ? 1 : 0.08);

      const morphValue = clamp01(smoothScroll / 0.38);
      const shuffleProgress = clamp01((smoothScroll - 0.38) / 0.62);

      if (introEl) {
        const showIntro =
          introPhase === 'circle' ? clamp01(1 - morphValue * 2.15) : introPhase === 'line' ? 0.35 : 0;
        introEl.style.opacity = showIntro.toFixed(3);
        introEl.style.transform = `translate3d(0, calc(-50% + ${(morphValue * -18).toFixed(1)}px), 0)`;
      }

      if (headerEl) {
        const showHeader = introPhase === 'circle' ? clamp01((morphValue - 0.62) / 0.34) : 0;
        headerEl.style.opacity = showHeader.toFixed(3);
        headerEl.style.transform = `translate3d(0, ${((1 - showHeader) * 18).toFixed(1)}px, 0)`;
      }

      if (progressEl) {
        progressEl.style.width = `${Math.round(smoothScroll * 100)}%`;
      }

      let closestIdx = 0;
      let closestDist = Infinity;
      const cardEase = prefersReducedMotion ? 1 : 0.12;

      for (let i = 0; i < total; i++) {
        const target = getCardTarget(i, morphValue, shuffleProgress, smoothMouseX * morphValue);
        const cur = cardState[i];
        cur.x += (target.x - cur.x) * cardEase;
        cur.y += (target.y - cur.y) * cardEase;
        cur.rot += (target.rot - cur.rot) * cardEase;
        cur.scale += (target.scale - cur.scale) * cardEase;
        cur.opacity += (target.opacity - cur.opacity) * cardEase;

        const el = cardEls[i];
        el.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0) rotate(${cur.rot.toFixed(2)}deg) scale(${cur.scale.toFixed(3)})`;
        el.style.opacity = cur.opacity.toFixed(3);

        if (morphValue > 0.45) {
          const dist = Math.abs(cur.x);
          if (dist < closestDist) {
            closestDist = dist;
            closestIdx = i;
          }
        }
      }

      const anyHoveredOrFlipped = cardEls.some(
        (c) => c.classList.contains('is-flipped') || c.matches(':hover')
      );
      if (!anyHoveredOrFlipped && morphValue > 0.45 && SERVICE_CARDS[closestIdx]) {
        const active = SERVICE_CARDS[closestIdx];
        if (badgeEl) badgeEl.textContent = `${active.num}/${total}`;
        if (activeLabelEl) activeLabelEl.textContent = `${active.title} — Passe o mouse ou toque para virar`;
      }

      if (isSectionVisible) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    sticky.addEventListener('mousemove', (ev) => {
      if (prefersReducedMotion) return;
      const rect = sticky.getBoundingClientRect();
      const normX = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      targetMouseX = normX * 65;
    });

    sticky.addEventListener('mouseleave', () => {
      targetMouseX = 0;
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isSectionVisible = entry.isIntersecting;
            if (isSectionVisible) {
              updateSize();
              if (!introStarted) {
                introStarted = true;
                window.setTimeout(() => {
                  if (introPhase === 'scatter') introPhase = 'line';
                }, 280);
                window.setTimeout(() => {
                  introPhase = 'circle';
                }, 1050);
              }
              startLoop();
            }
          });
        },
        { rootMargin: '200px 0px 200px 0px', threshold: 0.01 }
      );
      io.observe(track);
    } else {
      isSectionVisible = true;
      introPhase = 'circle';
      startLoop();
    }

    window.addEventListener('resize', updateSize, { passive: true });
    computeScrollProgress();
    tick();
  }

  /* ========================================================================
     TACTILE WEB AUDIO SOUND ENGINE (ZERO EXTERNAL AUDIO FILES)
     ======================================================================== */
  function initSoundEngine() {
    const toggleBtn = document.getElementById('sound-toggle-btn');
    const toggleLabel = document.getElementById('sound-toggle-label');
    const AudioCtx = window.AudioContext || window.webkitAudioContext;

    if (!AudioCtx) {
      if (toggleBtn) toggleBtn.style.display = 'none';
      return;
    }

    let ctx = null;
    let masterGain = null;
    let noiseBuffer = null;
    let enabled = true;
    let lastHoverAt = 0;
    let lastSliderAt = 0;
    let lastHoveredInteractive = null;

    const ensureContext = () => {
      if (!ctx) {
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.value = 0.22;
        masterGain.connect(ctx.destination);

        // Pre-bake 0.18s subtle filtered white-noise buffer for silky whoosh / paint spray
        const len = Math.floor(ctx.sampleRate * 0.18);
        noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
        const ch = noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) {
          ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.45));
        }
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx && ctx.state === 'running';
    };

    const playTone = (freqStart, freqEnd, duration, type, peakGain, delaySec = 0) => {
      if (!enabled || !ctx || ctx.state !== 'running' || !masterGain) return;
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + duration + 0.015);
    };

    const playNoiseBurst = (filterFreq, qVal, duration, peakGain, filterType = 'bandpass') => {
      if (!enabled || !ctx || ctx.state !== 'running' || !noiseBuffer || !masterGain) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.value = qVal;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      src.start(now);
      src.stop(now + duration + 0.02);
    };

    const playHover = () => {
      const nowMs = performance.now();
      if (nowMs - lastHoverAt < 75) return;
      lastHoverAt = nowMs;
      playTone(680, 910, 0.032, 'sine', 0.14);
    };

    const playClick = () => {
      playTone(320, 145, 0.065, 'triangle', 0.36);
      playTone(1350, 880, 0.022, 'sine', 0.1);
    };

    const playCardFlip = () => {
      playNoiseBurst(1200, 1.4, 0.13, 0.22, 'bandpass');
      playTone(440, 587, 0.11, 'sine', 0.16, 0.02);
    };

    const playHorizonChime = () => {
      playTone(523.25, 523.25, 0.22, 'triangle', 0.22, 0);
      playTone(783.99, 783.99, 0.28, 'sine', 0.18, 0.045);
    };

    const playSprayBurst = () => {
      playNoiseBurst(2600, 0.9, 0.11, 0.2, 'highpass');
      playTone(480, 620, 0.07, 'sine', 0.12);
    };

    const playStageStep = (isCyan) => {
      if (isCyan) {
        // Crystalline water droplet harmonic
        playTone(460, 740, 0.11, 'sine', 0.24);
        playTone(920, 1180, 0.08, 'sine', 0.1, 0.03);
      } else {
        // Warm solar energy pulse
        playTone(392, 523.25, 0.12, 'triangle', 0.24);
      }
    };

    const playSliderTick = (normPct) => {
      const nowMs = performance.now();
      if (nowMs - lastSliderAt < 45) return;
      lastSliderAt = nowMs;
      const baseFreq = 260 + Math.max(0, Math.min(1, normPct)) * 420;
      playTone(baseFreq, baseFreq * 1.06, 0.045, 'triangle', 0.18);
    };

    const playToggleOn = () => {
      playTone(523.25, 523.25, 0.18, 'sine', 0.22, 0);
      playTone(659.25, 659.25, 0.2, 'sine', 0.2, 0.05);
      playTone(783.99, 783.99, 0.28, 'triangle', 0.22, 0.1);
    };

    const playBreakerSnap = () => {
      playTone(190, 82, 0.048, 'square', 0.22);
      playNoiseBurst(1900, 1.8, 0.055, 0.18, 'bandpass');
      playTone(120, 120, 0.09, 'sawtooth', 0.08, 0.025);
    };

    const playElectricZap = () => {
      playNoiseBurst(3200, 1.1, 0.16, 0.32, 'bandpass');
      playTone(880, 160, 0.14, 'sawtooth', 0.2, 0);
      playTone(540, 1240, 0.11, 'triangle', 0.16, 0.06);
    };

    const updateToggleUI = () => {
      if (!toggleBtn) return;
      toggleBtn.setAttribute('aria-pressed', String(enabled));
      toggleBtn.classList.toggle('is-sound-on', enabled);
      toggleBtn.classList.toggle('is-sound-muted', !enabled);
      if (toggleLabel) toggleLabel.textContent = enabled ? 'Som' : 'Mudo';
    };

    // Silently unlock AudioContext on first user gesture anywhere on page
    const unlockOnce = () => {
      if (enabled) ensureContext();
    };
    window.addEventListener('pointerdown', unlockOnce, { once: true, passive: true });
    window.addEventListener('keydown', unlockOnce, { once: true, passive: true });

    if (toggleBtn) {
      toggleBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        enabled = !enabled;
        updateToggleUI();
        if (enabled) {
          ensureContext();
          window.setTimeout(playToggleOn, 25);
        }
      });
    }

    // Delegated tactile sound bindings across the entire site
    const INTERACTIVE_SEL = 'a, button, [role="button"], .morph-card, .paint-swatch, input[type="range"]';

    document.addEventListener(
      'pointerover',
      (ev) => {
        if (!enabled || !ctx || ctx.state !== 'running') return;
        const target = ev.target instanceof Element ? ev.target.closest(INTERACTIVE_SEL) : null;
        if (!target || target === lastHoveredInteractive) return;
        lastHoveredInteractive = target;

        if (target.classList.contains('morph-card')) {
          playCardFlip();
        } else {
          playHover();
        }
      },
      { passive: true }
    );

    document.addEventListener(
      'pointerout',
      (ev) => {
        if (!lastHoveredInteractive) return;
        const related = ev.relatedTarget instanceof Element ? ev.relatedTarget.closest(INTERACTIVE_SEL) : null;
        if (related !== lastHoveredInteractive) {
          lastHoveredInteractive = null;
        }
      },
      { passive: true }
    );

    document.addEventListener('click', (ev) => {
      if (!enabled) return;
      const target = ev.target instanceof Element ? ev.target.closest(INTERACTIVE_SEL) : null;
      if (!target || target.id === 'sound-toggle-btn') return;

      ensureContext();
      window.setTimeout(() => {
        if (target.id === 'theme-toggle-btn') {
          playHorizonChime();
        } else if (target.id === 'el-surge-test-btn') {
          playElectricZap();
        } else if (target.classList.contains('eletrica-breaker-btn')) {
          playBreakerSnap();
        } else if (target.classList.contains('led-mode-btn')) {
          playStageStep(true);
        } else if (target.classList.contains('morph-card')) {
          playCardFlip();
        } else if (target.hasAttribute('data-eco-years')) {
          playHorizonChime();
        } else if (
          target.classList.contains('paint-swatch') ||
          target.classList.contains('paint-finish-btn')
        ) {
          playSprayBurst();
        } else if (target.classList.contains('water-pill')) {
          playStageStep(true);
        } else if (
          target.classList.contains('stage-card-btn') ||
          target.classList.contains('solar-pill') ||
          target.classList.contains('paint-pill')
        ) {
          playStageStep(false);
        } else {
          playClick();
        }
      }, 10);
    });

    const ecoRange = document.getElementById('eco-bill-range');
    if (ecoRange) {
      ecoRange.addEventListener('input', () => {
        if (!enabled) return;
        ensureContext();
        const min = Number(ecoRange.min) || 250;
        const max = Number(ecoRange.max) || 10000;
        const norm = (Number(ecoRange.value) - min) / Math.max(1, max - min);
        playSliderTick(norm);
      });
    }

    updateToggleUI();
  }

  /* ========================================================================
     CUSTOM EDITORIAL MOUSE FOLLOWER (DESKTOP FINE-POINTER)
     ======================================================================== */
  function initCustomCursor() {
    const root = document.getElementById('ketec-cursor');
    const aura = document.getElementById('ketec-cursor-aura');
    const ring = document.getElementById('ketec-cursor-ring');
    const dot = document.getElementById('ketec-cursor-dot');
    const labelEl = document.getElementById('ketec-cursor-label');

    if (!root || !aura || !ring || !dot || prefersReducedMotion) return;
    const isFinePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFinePointer) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let dotX = mouseX;
    let dotY = mouseY;
    let ringX = mouseX;
    let ringY = mouseY;
    let auraX = mouseX;
    let auraY = mouseY;
    let visible = false;
    let rafId = 0;

    const INTERACTIVE_SEL = 'a, button, [role="button"], .morph-card, .paint-swatch, input[type="range"]';

    const resolveCursorLabel = (el) => {
      if (!el) return '';
      if (el.id === 'theme-toggle-btn') return 'TEMA';
      if (el.classList.contains('eletrica-breaker-btn')) return 'LIGAR';
      if (el.classList.contains('led-mode-btn')) return 'LED';
      if (el.id === 'el-surge-test-btn') return 'SURTO';
      if (el.classList.contains('morph-card')) return 'VIRAR';
      if (el.id === 'eco-bill-range') return 'ARRASTE';
      if (el.id === 'sound-toggle-btn') return 'SOM';
      if (el.classList.contains('paint-swatch')) return 'COR';
      if (el.classList.contains('paint-finish-btn')) return 'EFEITO';
      if (el.id === 'whatsapp-float' || el.id === 'eco-whatsapp-btn') return 'FALAR';
      return '';
    };

    const isCyanContext = (target) => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest('#caixa-dagua') ||
          target.closest('#eletrica') ||
          target.closest('.water-pill') ||
          target.closest('.is-cyan')
      );
    };

    const tick = () => {
      dotX += (mouseX - dotX) * 0.68;
      dotY += (mouseY - dotY) * 0.68;
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      auraX += (mouseX - auraX) * 0.09;
      auraY += (mouseY - auraY) * 0.09;

      dot.style.transform = `translate3d(${dotX.toFixed(1)}px, ${dotY.toFixed(1)}px, 0)`;
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
      aura.style.transform = `translate3d(${auraX.toFixed(1)}px, ${auraY.toFixed(1)}px, 0)`;

      if (visible) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    document.addEventListener(
      'mousemove',
      (ev) => {
        mouseX = ev.clientX;
        mouseY = ev.clientY;

        if (!visible) {
          visible = true;
          dotX = ringX = auraX = mouseX;
          dotY = ringY = auraY = mouseY;
          root.classList.add('is-visible');
          document.body.classList.add('has-custom-cursor');
          if (!rafId) rafId = window.requestAnimationFrame(tick);
        }

        const interactive = ev.target instanceof Element ? ev.target.closest(INTERACTIVE_SEL) : null;
        const label = resolveCursorLabel(interactive);
        root.classList.toggle('is-hover', Boolean(interactive));
        root.classList.toggle('is-labeled', Boolean(label));
        root.classList.toggle('is-cyan', isCyanContext(ev.target));
        if (labelEl && labelEl.textContent !== label) {
          labelEl.textContent = label;
        }
      },
      { passive: true }
    );

    document.addEventListener('mousedown', (ev) => {
      if (!visible) return;
      root.classList.add('is-down');

      // Expanding click ripple burst (self-cleans after animation)
      const ripple = document.createElement('span');
      ripple.className = isCyanContext(ev.target)
        ? 'ketec-cursor-ripple is-cyan'
        : 'ketec-cursor-ripple';
      ripple.style.setProperty('--rx', `${ev.clientX}px`);
      ripple.style.setProperty('--ry', `${ev.clientY}px`);
      document.body.appendChild(ripple);
      ripple.addEventListener(
        'animationend',
        () => {
          ripple.remove();
        },
        { once: true }
      );
    });

    document.addEventListener('mouseup', () => {
      root.classList.remove('is-down');
    });

    document.addEventListener('mouseleave', () => {
      visible = false;
      root.classList.remove('is-visible', 'is-down', 'is-hover', 'is-labeled');
      document.body.classList.remove('has-custom-cursor');
    });
  }

  /* ========================================================================
     ELÉTRICA, QUADROS NBR & ILUMINAÇÃO LED — INTERACTIVE CONTROL PANEL
     ======================================================================== */
  function initEletricaPanel() {
    const section = document.getElementById('eletrica');
    const svgWrap = document.getElementById('eletrica-svg-wrap');
    const canvas = document.getElementById('eletrica-arc-canvas');
    const breakerBtns = document.querySelectorAll('.eletrica-breaker-btn');
    const ledModeBtns = document.querySelectorAll('[data-led-mode-btn]');
    const surgeBtn = document.getElementById('el-surge-test-btn');
    const surgeShield = document.getElementById('el-surge-shield');
    const liveKwEl = document.getElementById('el-live-kw');
    const liveCountEl = document.getElementById('el-live-count');
    const liveAmpsEl = document.getElementById('el-live-amps');
    const svgStatusText = document.getElementById('el-svg-status-text');
    const feedbackText = document.getElementById('el-feedback-text');
    const feedbackDot = document.getElementById('el-feedback-dot');
    const ledStripSvg = document.getElementById('el-svg-led-strip');
    const ledStop1 = document.getElementById('el-led-stop-1');
    const ledStop2 = document.getElementById('el-led-stop-2');
    const ledStop3 = document.getElementById('el-led-stop-3');

    if (!section || !breakerBtns.length) return;

    const circuitMap = {
      led: { el: document.getElementById('el-circuit-led'), on: true, kw: 1.2, nx: 442 / 680, ny: 88 / 410, color: '#00E5FF' },
      power: { el: document.getElementById('el-circuit-power'), on: true, kw: 2.8, nx: 442 / 680, ny: 192 / 410, color: '#FFD60A' },
      solar: { el: document.getElementById('el-circuit-solar'), on: true, kw: 3.4, nx: 442 / 680, ny: 254 / 410, color: '#FF6B00' },
      dps: { el: document.getElementById('el-circuit-dps'), on: true, kw: 0, nx: 442 / 680, ny: 338 / 410, color: '#00FF94' },
    };

    const LED_THEMES = {
      dual: ['#FF7A00', '#FFE135', '#22ECFF'],
      warm: ['#FFF3C4', '#FFD57E', '#FF9F1C'],
      solar: ['#FF5E00', '#FF9500', '#FFE135'],
      cyan: ['#22ECFF', '#38BDF8', '#16FF9E'],
    };

    const sparks = [];
    const bolts = [];
    let surgeTimer = null;
    let wakeCanvas = () => {};

    const emitSparks = (normX, normY, color, count = 12) => {
      if (!canvas) return;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.4 + Math.random() * 4;
        sparks.push({
          x: normX,
          y: normY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          decay: 0.036 + Math.random() * 0.03,
          color,
          size: 1.5 + Math.random() * 2,
        });
      }
      wakeCanvas();
    };

    const emitBolt = (x1n, y1n, x2n, y2n, color, durationDecay = 0.05) => {
      bolts.push({
        x1n,
        y1n,
        x2n,
        y2n,
        color,
        life: 1,
        decay: durationDecay,
      });
      wakeCanvas();
    };

    const syncPanelState = (customMessage, customTone) => {
      let activeCount = 0;
      let totalKw = 0;

      Object.keys(circuitMap).forEach((key) => {
        const c = circuitMap[key];
        if (c.on) {
          activeCount += 1;
          totalKw += c.kw;
        }
        if (c.el) {
          c.el.style.transition = 'opacity 0.26s ease, filter 0.26s ease';
          c.el.style.opacity = c.on ? '1' : '0.22';
          c.el.style.filter = c.on ? 'none' : 'grayscale(0.85)';
        }
      });

      if (ledStripSvg) {
        ledStripSvg.style.transition = 'opacity 0.3s ease';
        ledStripSvg.style.opacity = circuitMap.led.on ? '1' : '0.08';
      }

      const amps = (totalKw * 1000) / 220;
      if (liveKwEl) liveKwEl.textContent = `${totalKw.toFixed(1)} kW`;
      if (liveCountEl) liveCountEl.textContent = `${activeCount}/4 ON`;
      if (liveAmpsEl) liveAmpsEl.textContent = `${amps.toFixed(1)} A`;
      if (svgStatusText) {
        svgStatusText.textContent = activeCount === 0 ? 'STANDBY' : circuitMap.dps.on ? 'ATIVO' : 'SEM DPS';
        svgStatusText.setAttribute('fill', activeCount === 0 ? '#94A3B8' : circuitMap.dps.on ? '#00FF94' : '#FFD60A');
      }

      if (feedbackText) {
        if (customMessage) {
          feedbackText.textContent = customMessage;
        } else if (activeCount === 4) {
          feedbackText.textContent = 'Todos os circuitos energizados e protegidos por DPS/DR.';
        } else if (activeCount === 0) {
          feedbackText.textContent = 'Todos os disjuntores desligados — painel em modo manutenção.';
        } else if (!circuitMap.dps.on) {
          feedbackText.textContent = 'Aviso: disjuntor DPS/DR desligado. Religue para proteção total.';
        } else {
          feedbackText.textContent = `${activeCount} de 4 circuitos ativos com tensão estável de 220V.`;
        }
      }

      if (feedbackDot) {
        feedbackDot.classList.remove('led-dot-lime', 'led-dot-solar', 'led-dot-cyan');
        if (customTone === 'solar' || !circuitMap.dps.on) {
          feedbackDot.classList.add('led-dot-solar');
        } else if (customTone === 'cyan') {
          feedbackDot.classList.add('led-dot-cyan');
        } else {
          feedbackDot.classList.add('led-dot-lime');
        }
      }
    };

    breakerBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-breaker');
        if (!key || !circuitMap[key]) return;
        circuitMap[key].on = !circuitMap[key].on;
        const isOn = circuitMap[key].on;
        btn.classList.toggle('is-on', isOn);
        btn.setAttribute('aria-pressed', String(isOn));

        if (isOn) {
          emitBolt(248 / 680, 205 / 410, circuitMap[key].nx, circuitMap[key].ny, circuitMap[key].color, 0.055);
          emitSparks(circuitMap[key].nx, circuitMap[key].ny, circuitMap[key].color, 16);
        } else {
          emitSparks(248 / 680, 205 / 410, '#94A3B8', 8);
        }
        syncPanelState();
      });
    });

    ledModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-led-mode-btn');
        if (!mode || !LED_THEMES[mode]) return;
        section.setAttribute('data-led-mode', mode);
        ledModeBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-pressed', String(active));
        });
        const [c1, c2, c3] = LED_THEMES[mode];
        if (ledStop1) ledStop1.setAttribute('stop-color', c1);
        if (ledStop2) ledStop2.setAttribute('stop-color', c2);
        if (ledStop3) ledStop3.setAttribute('stop-color', c3);
        emitSparks(0.5, 0.05, c1, 18);
        emitSparks(0.5, 0.95, c3, 18);
      });
    });

    if (surgeBtn) {
      surgeBtn.addEventListener('click', () => {
        // Dramatic incoming lightning bolt from entry -> QDC
        emitBolt(30 / 680, 30 / 410, 98 / 680, 90 / 410, '#FFD60A', 0.032);
        emitBolt(98 / 680, 90 / 410, 248 / 680, 195 / 410, '#00E5FF', 0.032);
        emitSparks(98 / 680, 90 / 410, '#FFD60A', 22);

        if (circuitMap.dps.on) {
          emitBolt(248 / 680, 262 / 410, 98 / 680, 330 / 410, '#00FF94', 0.03);
          emitSparks(98 / 680, 330 / 410, '#00FF94', 24);
          if (surgeShield) {
            surgeShield.style.transition = 'opacity 0.18s ease';
            surgeShield.style.opacity = '1';
          }
          syncPanelState('Surto de 4.2 kV desviado para o aterramento pelo DPS!', 'lime');
        } else {
          emitSparks(248 / 680, 205 / 410, '#FF6B00', 26);
          syncPanelState('Atenção: DPS desligado! Religue o disjuntor 04 para proteção.', 'solar');
        }

        if (surgeTimer) window.clearTimeout(surgeTimer);
        surgeTimer = window.setTimeout(() => {
          if (surgeShield) surgeShield.style.opacity = '0';
          syncPanelState();
        }, 2600);
      });
    }

    const pillarBtns = section.querySelectorAll('[data-el-pillar]');
    pillarBtns.forEach((pillarBtn) => {
      pillarBtn.addEventListener('click', () => {
        const pillar = pillarBtn.getAttribute('data-el-pillar');
        if (!pillar) return;

        section.setAttribute('data-el-focus', pillar);
        pillarBtns.forEach((b) => {
          const isAct = b === pillarBtn;
          b.classList.toggle('is-active', isAct);
          b.setAttribute('aria-selected', String(isAct));
        });

        const ensureCircuitOn = (key) => {
          if (!circuitMap[key] || circuitMap[key].on) return;
          circuitMap[key].on = true;
          const matchingBreaker = section.querySelector(`[data-breaker="${key}"]`);
          if (matchingBreaker) {
            matchingBreaker.classList.add('is-on');
            matchingBreaker.setAttribute('aria-pressed', 'true');
          }
        };

        if (pillar === 'dps') {
          ensureCircuitOn('dps');
          if (surgeBtn) {
            surgeBtn.click();
          } else {
            emitBolt(248 / 680, 262 / 410, circuitMap.dps.nx, circuitMap.dps.ny, '#00FF94', 0.045);
            syncPanelState('Proteção DPS/DR e aterramento ativos contra raios e surtos.', 'lime');
          }
        } else if (pillar === 'led') {
          ensureCircuitOn('led');
          emitBolt(248 / 680, 166 / 410, circuitMap.led.nx, circuitMap.led.ny, '#00E5FF', 0.045);
          emitSparks(0.5, 0.05, '#FFD57E', 18);
          emitSparks(circuitMap.led.nx, circuitMap.led.ny, '#00E5FF', 16);
          syncPanelState('Iluminação LED ativa: perfis embutidos, sancas, spots, fachadas IP66 e drivers.', 'cyan');
        } else {
          ensureCircuitOn('power');
          emitBolt(248 / 680, 192 / 410, circuitMap.power.nx, circuitMap.power.ny, '#FFD60A', 0.045);
          emitSparks(circuitMap.power.nx, circuitMap.power.ny, '#FFD60A', 16);
          syncPanelState('Infraestrutura NBR-5410: quadros QDC, padrão, eletrodutos e cargas 220V balanceadas.', 'lime');
        }
      });
    });

    syncPanelState();

    if (!canvas || !svgWrap || prefersReducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let visible = false;
    let rafId = null;
    let ambientTimer = null;

    const resize = () => {
      width = svgWrap.clientWidth;
      height = svgWrap.clientHeight;
      canvas.width = Math.max(1, Math.floor(width));
      canvas.height = Math.max(1, Math.floor(height));
    };

    const drawJaggedBolt = (x1, y1, x2, y2, color, alpha) => {
      const steps = 7;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const jx = (Math.random() - 0.5) * 16;
        const jy = (Math.random() - 0.5) * 16;
        ctx.lineTo(x1 + (x2 - x1) * t + jx, y1 + (y2 - y1) * t + jy);
      }
      ctx.lineTo(x2, y2);
      const a = Math.max(0, Math.min(1, alpha));
      ctx.globalAlpha = a * 0.3;
      ctx.strokeStyle = color;
      ctx.lineWidth = 7;
      ctx.stroke();

      ctx.globalAlpha = a;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.globalAlpha = a * 0.85;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.globalAlpha = 1;
    };

    const render = () => {
      if (!visible) {
        rafId = null;
        return;
      }
      ctx.clearRect(0, 0, width, height);

      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i];
        b.life -= b.decay;
        if (b.life <= 0) {
          bolts.splice(i, 1);
          continue;
        }
        drawJaggedBolt(b.x1n * width, b.y1n * height, b.x2n * width, b.y2n * height, b.color, b.life);
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= s.decay;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx / Math.max(1, width);
        s.y += s.vy / Math.max(1, height);
        s.vy += 0.08;
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (bolts.length > 0 || sparks.length > 0) {
        rafId = window.requestAnimationFrame(render);
      } else {
        rafId = null;
      }
    };

    wakeCanvas = () => {
      if (visible && !rafId) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visible = entry.isIntersecting;
          if (visible) {
            resize();
            if (!ambientTimer) {
              ambientTimer = window.setInterval(() => {
                if (!visible) return;
                const activeKeys = Object.keys(circuitMap).filter((k) => circuitMap[k].on);
                if (activeKeys.length > 0) {
                  const pick = circuitMap[activeKeys[Math.floor(Math.random() * activeKeys.length)]];
                  emitBolt(248 / 680, 205 / 410, pick.nx, pick.ny, pick.color, 0.09);
                }
              }, 1400);
            }
            wakeCanvas();
          } else {
            if (rafId) {
              window.cancelAnimationFrame(rafId);
              rafId = null;
            }
            if (ambientTimer) {
              window.clearInterval(ambientTimer);
              ambientTimer = null;
            }
          }
        });
      },
      { threshold: 0.05 }
    );

    observer.observe(section);
    window.addEventListener('resize', resize, { passive: true });
    resize();
  }

  /* ========================================================================
     LIGHT / DARK MODE SWITCHER (PERSISTENT & ZERO-FLASH)
     ======================================================================== */
  function initThemeToggle() {
    const btn = document.getElementById('theme-toggle-btn');
    const iconSun = document.getElementById('theme-icon-sun');
    const iconMoon = document.getElementById('theme-icon-moon');
    const labelEl = document.getElementById('theme-toggle-label');
    const metaTheme = document.querySelector('meta[name="theme-color"]');

    const applyTheme = (theme, persist) => {
      const isDark = theme === 'dark';
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', isDark);

      if (metaTheme) {
        metaTheme.setAttribute('content', isDark ? '#101D38' : '#F7FAFF');
      }
      if (iconSun && iconMoon) {
        iconSun.classList.toggle('hidden', !isDark);
        iconMoon.classList.toggle('hidden', isDark);
      }
      if (labelEl) {
        labelEl.textContent = isDark ? 'Claro' : 'Escuro';
      }
      if (btn) {
        btn.setAttribute('aria-pressed', String(isDark));
        btn.setAttribute('aria-label', isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro');
      }
      if (persist) {
        try {
          window.localStorage.setItem('ketec-theme', isDark ? 'dark' : 'light');
        } catch (e) {}
      }
    };

    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    applyTheme(current, false);

    if (btn) {
      btn.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next, true);
      });
    }
  }

  /* ========================================================================
     BOOTSTRAP
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initLogoFallback();
    initNavigation();
    initHeroBackgroundVideo();
    initHeroScrollReveal();
    initHeroSolarCanvas();
    initSceneParticlesCanvas();
    initHouseTransformation();
    initServicesScrollMorph();
    initWaterTankAnimation();
    initSolarSystemsGuide();
    initEletricaPanel();
    initPaintSprayAnimation();
    initProcessTimelineAnimation();
    initEconomiaSimulator();
    initContactCopyActions();
    initSoundEngine();
    initCustomCursor();
    initPreloaderAndHero();
  });
})();
