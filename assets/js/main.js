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

    gsap.set(heroLogo, { opacity: 0, scale: 0.9, y: 18 });
    gsap.set(heroStaggers, { opacity: 0, y: 18 });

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
      }, '-=0.2')
      .to(
        heroLogo,
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.7,
          ease: 'power3.out',
        },
        '-=0.3'
      )
      .to(
        heroStaggers,
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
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
    }, 3500);
  }

  /* ========================================================================
     4. HERO SOLAR RAYS CANVAS & SCROLL BRIDGE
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

      const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, Math.max(width * 0.42, 280));
      glow.addColorStop(0, 'rgba(249, 115, 22, 0.16)');
      glow.addColorStop(0.45, 'rgba(249, 115, 22, 0.05)');
      glow.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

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
     4.8 COMO FUNCIONA A ENERGIA SOLAR (ON-GRID, OFF-GRID E HÍBRIDO)
     ======================================================================== */
  function initSolarSystemsGuide() {
    const panel = document.getElementById('solar-flow-panel');
    const modeBtns = document.querySelectorAll('[data-solar-mode]');
    const cards = document.querySelectorAll('[data-solar-card]');
    if (!panel || modeBtns.length === 0) return;

    const titleEl = document.getElementById('solar-flow-title');
    const outageEl = document.getElementById('solar-flow-outage');
    const summaryEl = document.getElementById('solar-flow-summary');
    const gridNode = panel.querySelector('[data-flow-node="grid"]');
    const batteryNode = panel.querySelector('[data-flow-node="battery"]');
    const gridStatus = panel.querySelector('[data-flow-status="grid"]');
    const batteryStatus = panel.querySelector('[data-flow-status="battery"]');
    const gridDesc = panel.querySelector('[data-flow-desc="grid"]');
    const batteryDesc = panel.querySelector('[data-flow-desc="battery"]');

    const MODES = Object.freeze({
      ongrid: {
        title: 'Fluxo do Sistema On-Grid',
        outage: 'Em queda de energia: desliga por segurança da rede',
        gridLit: true,
        gridStatus: 'Conectado',
        gridDesc: 'Recebe o excedente e devolve em créditos para abater sua conta de luz.',
        batteryLit: false,
        batteryStatus: 'Não utiliza',
        batteryDesc: 'Não usa baterias; a própria rede elétrica funciona como compensação.',
        summary:
          'No On-Grid, toda energia que sobra durante o dia é injetada na rede da concessionária e vira créditos para abater o consumo à noite — garantindo o melhor custo-benefício mensal.',
      },
      offgrid: {
        title: 'Fluxo do Sistema Off-Grid',
        outage: 'Sem vínculo com a rede: funciona de forma autônoma 24h',
        gridLit: false,
        gridStatus: 'Sem rede',
        gridDesc: 'Não depende da concessionária; ideal onde não há rede elétrica.',
        batteryLit: true,
        batteryStatus: 'Armazenando',
        batteryDesc: 'Guarda a energia gerada de dia para alimentar o imóvel à noite e em dias nublados.',
        summary:
          'No Off-Grid, o imóvel gera e armazena toda a própria energia em um banco de baterias — solução prática para sítios, fazendas e áreas rurais afastadas.',
      },
      hibrido: {
        title: 'Fluxo do Sistema Híbrido',
        outage: 'Em queda de energia: assume pelas baterias automaticamente',
        gridLit: true,
        gridStatus: 'Conectado',
        gridDesc: 'Compensa créditos na conta de luz sempre que o banco de baterias está cheio.',
        batteryLit: true,
        batteryStatus: 'Backup ativo',
        batteryDesc: 'Mantém reserva carregada para segurar equipamentos essenciais se faltar luz.',
        summary:
          'No Híbrido, você soma economia mensal com créditos na rede e segurança contra apagões — as baterias entram em ação automaticamente quando a energia da rua cai.',
      },
    });

    const applyMode = (modeKey) => {
      if (!Object.prototype.hasOwnProperty.call(MODES, modeKey)) return;
      const cfg = MODES[modeKey];

      panel.setAttribute('data-active-mode', modeKey);
      if (titleEl) titleEl.textContent = cfg.title;
      if (outageEl) outageEl.textContent = cfg.outage;
      if (summaryEl) summaryEl.textContent = cfg.summary;

      if (gridNode) {
        gridNode.classList.toggle('is-lit', cfg.gridLit);
        gridNode.classList.toggle('is-muted', !cfg.gridLit);
      }
      if (batteryNode) {
        batteryNode.classList.toggle('is-lit', cfg.batteryLit);
        batteryNode.classList.toggle('is-muted', !cfg.batteryLit);
      }
      if (gridStatus) gridStatus.textContent = cfg.gridStatus;
      if (batteryStatus) batteryStatus.textContent = cfg.batteryStatus;
      if (gridDesc) gridDesc.textContent = cfg.gridDesc;
      if (batteryDesc) batteryDesc.textContent = cfg.batteryDesc;

      modeBtns.forEach((btn) => {
        const active = btn.getAttribute('data-solar-mode') === modeKey;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      cards.forEach((card) => {
        const active = card.getAttribute('data-solar-card') === modeKey;
        card.classList.toggle('is-active', active);
      });
    };

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-solar-mode');
        if (key) applyMode(key);
      });
    });

    cards.forEach((card) => {
      const selectCard = () => {
        const key = card.getAttribute('data-solar-card');
        if (key) applyMode(key);
      };
      card.addEventListener('click', selectCard);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectCard();
        }
      });
    });

    applyMode('ongrid');
  }

  /* ========================================================================
     5. INTERACTIVE ECONOMIA SOLAR SIMULATOR
     ======================================================================== */
  function initEconomiaSimulator() {
    const billRange = document.getElementById('eco-bill-range');
    const billDisplay = document.getElementById('eco-bill-display');
    const minusBtn = document.getElementById('eco-bill-minus');
    const plusBtn = document.getElementById('eco-bill-plus');
    const presetBtns = document.querySelectorAll('[data-eco-preset]');
    const profileBtns = document.querySelectorAll('[data-eco-profile]');
    const roofBtns = document.querySelectorAll('[data-eco-roof]');
    const horizonBtns = document.querySelectorAll('[data-eco-years]');
    const horizonLabel = document.getElementById('eco-horizon-label');
    const totalSavingsEl = document.getElementById('eco-total-savings');
    const reductionBadge = document.getElementById('eco-reduction-badge');
    const barBeforeVal = document.getElementById('eco-bar-before-val');
    const barAfterVal = document.getElementById('eco-bar-after-val');
    const barAfterFill = document.getElementById('eco-bar-after-fill');
    const panelCountLabel = document.getElementById('eco-panel-count-label');
    const panelsVisual = document.getElementById('eco-panels-visual');
    const outKwp = document.getElementById('eco-out-kwp');
    const outGen = document.getElementById('eco-out-gen');
    const outMonthly = document.getElementById('eco-out-monthly');
    const waBtn = document.getElementById('eco-whatsapp-btn');

    if (!billRange || !waBtn) return;

    const WHATSAPP_NUMBER = '553597507875';
    const WHATSAPP_ORIGIN_PATTERN = /^https:\/\/wa\.me\/553597507875\?text=/;
    const TARIFF_BRL_KWH = 0.95;
    const KWH_PER_KWP_MONTH = 130;
    const PANEL_KWP = 0.55;
    const BILL_MIN = 250;
    const BILL_MAX = 10000;
    const MIN_FEE = Object.freeze({
      Residencial: 65,
      Comercial: 95,
      Predial: 110,
      Usina: 100,
    });
    const VALID_ROOFS = new Set(['Cerâmico', 'Metálico', 'Fibrocimento', 'Laje / Solo']);
    const VALID_HORIZONS = new Set([1, 5, 10, 25]);
    let lastWaOpenAt = 0;

    const state = {
      profile: 'Residencial',
      roof: 'Cerâmico',
      bill: Number(billRange.value) || 800,
      years: 1,
      displayedSavings: 0,
      lastRenderedTiles: -1,
      result: {
        panels: 12,
        kwp: 6.6,
        monthlyGen: 858,
        monthlySavings: 705,
        residualBill: 95,
        reductionPct: 88,
        projectedSavings: 8460,
      },
    };

    const formatBRL = (val) =>
      new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        maximumFractionDigits: 0,
      }).format(val);

    const formatDec = (val) =>
      new Intl.NumberFormat('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(val);

    const renderPanelTiles = (totalPanels) => {
      if (!panelsVisual || totalPanels === state.lastRenderedTiles) return;
      state.lastRenderedTiles = totalPanels;

      const maxVisible = window.innerWidth < 640 ? 14 : 20;
      const visibleCount = Math.min(totalPanels, maxVisible);
      const overflow = totalPanels - visibleCount;

      const frag = document.createDocumentFragment();
      for (let i = 0; i < visibleCount; i++) {
        const tile = document.createElement('span');
        tile.className = 'eco-pv-tile';
        frag.appendChild(tile);
      }
      if (overflow > 0) {
        const badge = document.createElement('span');
        badge.className = 'eco-pv-more';
        badge.textContent = `+${overflow}`;
        frag.appendChild(badge);
      }
      panelsVisual.replaceChildren(frag);
    };

    const animateSavings = (targetValue) => {
      if (!totalSavingsEl) return;
      if (prefersReducedMotion || typeof window.gsap === 'undefined') {
        state.displayedSavings = targetValue;
        totalSavingsEl.textContent = formatBRL(targetValue);
        return;
      }
      gsap.killTweensOf(state);
      gsap.to(state, {
        displayedSavings: targetValue,
        duration: 0.35,
        ease: 'power2.out',
        onUpdate: () => {
          totalSavingsEl.textContent = formatBRL(Math.round(state.displayedSavings));
        },
      });
    };

    const update = () => {
      const bill = state.bill;
      const minVal = Number(billRange.min) || BILL_MIN;
      const maxVal = Number(billRange.max) || BILL_MAX;
      const pct = ((bill - minVal) / (maxVal - minVal)) * 100;
      billRange.style.setProperty('--eco-pct', `${Math.max(0, Math.min(100, pct))}%`);
      billRange.value = String(bill);

      const minFee = MIN_FEE[state.profile] || 70;
      const offsettable = Math.max(bill - minFee, bill * 0.78);
      const targetKwh = offsettable / TARIFF_BRL_KWH;
      const panels = Math.max(4, Math.ceil(targetKwh / KWH_PER_KWP_MONTH / PANEL_KWP));
      const kwp = Number((panels * PANEL_KWP).toFixed(2));
      const monthlyGen = Math.round(kwp * KWH_PER_KWP_MONTH);
      const monthlySavings = Math.round(
        Math.min(Math.max(bill - minFee, bill * 0.8), monthlyGen * TARIFF_BRL_KWH)
      );
      const residualBill = Math.max(minFee, bill - monthlySavings);
      const reductionPct = Math.round((monthlySavings / bill) * 100);
      const projectedSavings = monthlySavings * 12 * state.years;

      state.result = {
        panels,
        kwp,
        monthlyGen,
        monthlySavings,
        residualBill,
        reductionPct,
        projectedSavings,
      };

      if (billDisplay) billDisplay.textContent = formatBRL(bill);
      if (horizonLabel) {
        horizonLabel.textContent =
          state.years === 1 ? 'Economia estimada em 1 ano' : `Economia estimada em ${state.years} anos`;
      }
      if (reductionBadge) reductionBadge.textContent = `−${reductionPct}% na conta`;
      if (barBeforeVal) barBeforeVal.textContent = `${formatBRL(bill)}/mês`;
      if (barAfterVal) barAfterVal.textContent = `~${formatBRL(residualBill)}/mês`;
      if (barAfterFill) {
        const afterPct = Math.max(6, Math.min(35, Math.round((residualBill / bill) * 100)));
        barAfterFill.style.width = `${afterPct}%`;
      }
      if (panelCountLabel) panelCountLabel.textContent = `${panels} placas`;
      if (outKwp) outKwp.textContent = `${formatDec(kwp)} kWp`;
      if (outGen) outGen.textContent = `${monthlyGen.toLocaleString('pt-BR')} kWh`;
      if (outMonthly) outMonthly.textContent = formatBRL(monthlySavings);

      presetBtns.forEach((btn) => {
        btn.classList.toggle('is-active', Number(btn.getAttribute('data-eco-preset')) === bill);
      });

      renderPanelTiles(panels);
      animateSavings(projectedSavings);
    };

    const clampBill = (val) => {
      const numeric = Number(val);
      if (!Number.isFinite(numeric)) return 800;
      return Math.max(BILL_MIN, Math.min(BILL_MAX, Math.round(numeric)));
    };

    billRange.addEventListener('input', (e) => {
      state.bill = clampBill(e.target.value);
      update();
    });

    if (minusBtn) {
      minusBtn.addEventListener('click', () => {
        state.bill = clampBill(state.bill - 100);
        update();
      });
    }

    if (plusBtn) {
      plusBtn.addEventListener('click', () => {
        state.bill = clampBill(state.bill + 100);
        update();
      });
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.getAttribute('data-eco-preset'));
        if (Number.isFinite(val)) {
          state.bill = clampBill(val);
          update();
        }
      });
    });

    profileBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-eco-profile');
        if (!val || !Object.prototype.hasOwnProperty.call(MIN_FEE, val)) return;
        state.profile = val;
        profileBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-pressed', String(active));
        });
        update();
      });
    });

    roofBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-eco-roof');
        if (!val || !VALID_ROOFS.has(val)) return;
        state.roof = val;
        roofBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-pressed', String(active));
        });
        update();
      });
    });

    horizonBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const yrs = Number(btn.getAttribute('data-eco-years'));
        if (!VALID_HORIZONS.has(yrs)) return;
        state.years = yrs;
        horizonBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        update();
      });
    });

    waBtn.addEventListener('click', () => {
      const now = Date.now();
      if (now - lastWaOpenAt < 800) return;
      lastWaOpenAt = now;

      const { panels, kwp, monthlyGen, projectedSavings } = state.result;
      const horizonText = state.years === 1 ? '1 ano' : `${state.years} anos`;
      const lines = [
        'Olá, Ketec! Fiz uma simulação de economia no site e gostaria de uma proposta personalizada:',
        '',
        `*Perfil:* ${state.profile}`,
        `*Conta média mensal:* ${formatBRL(state.bill)}/mês`,
        `*Estrutura / Telhado:* ${state.roof}`,
        `*Estimativa:* ~${panels} placas (${formatDec(kwp)} kWp | ~${monthlyGen.toLocaleString('pt-BR')} kWh/mês)`,
        `*Economia estimada (${horizonText}):* ${formatBRL(projectedSavings)}`,
        '',
        'Gostaria de agendar uma visita técnica com hora marcada.',
      ];

      const safeUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
      if (!WHATSAPP_ORIGIN_PATTERN.test(safeUrl)) return;

      window.open(safeUrl, '_blank', 'noopener,noreferrer');
    });

    state.displayedSavings = 8460;
    update();
  }

  /* ========================================================================
     BOOTSTRAP
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initLogoFallback();
    initNavigation();
    initHeroSolarCanvas();
    initSceneParticlesCanvas();
    initHouseTransformation();
    initSolarSystemsGuide();
    initEconomiaSimulator();
    initPreloaderAndHero();
  });
})();
