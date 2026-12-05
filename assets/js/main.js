/**
 * Ketec Instalações e Manutenção — Site Institucional & Scrollytelling Interativo
 * Stack: Vanilla ES6, GSAP 3 + ScrollTrigger, Canvas 2D
 */

'use strict';

(() => {
  const WHATSAPP_NUMBER = '553597507875';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Shared live progress value (0..1) for scrollytelling canvas particles
  const scrollyState = {
    progress: 0,
    activeStage: 0,
    sceneVisible: false,
  };

  /* ========================================================================
     1. GRACEFUL LOGO FALLBACK (./assets/ketec-logo.png -> SVG Fallback)
     ======================================================================== */
  function initLogoFallback() {
    const logos = document.querySelectorAll('[data-ketec-logo]');

    const showFallback = (img) => {
      const wrap = img.closest('.ketec-logo-wrap');
      if (!wrap) return;
      img.classList.add('hidden');
      const fallback = wrap.querySelector('.ketec-logo-fallback');
      if (fallback) fallback.classList.remove('hidden');
    };

    const showImage = (img) => {
      const wrap = img.closest('.ketec-logo-wrap');
      if (!wrap) return;
      img.classList.remove('hidden');
      const fallback = wrap.querySelector('.ketec-logo-fallback');
      if (fallback) fallback.classList.add('hidden');
    };

    logos.forEach((img) => {
      img.addEventListener('error', () => showFallback(img));
      img.addEventListener('load', () => {
        if (img.naturalWidth === 0) {
          showFallback(img);
        } else {
          showImage(img);
        }
      });

      // Check already-settled images
      if (img.complete) {
        if (img.naturalWidth === 0) {
          showFallback(img);
        } else {
          showImage(img);
        }
      }
    });
  }

  /* ========================================================================
     2. HEADER SCROLL BEHAVIOR & MOBILE MENU
     ======================================================================== */
  function initNavigation() {
    const header = document.getElementById('site-header');
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const iconOpen = document.getElementById('menu-icon-open');
    const iconClose = document.getElementById('menu-icon-close');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    const onScroll = () => {
      if (!header) return;
      if (window.scrollY > 24) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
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
        const isCurrentlyHidden = mobileMenu.classList.contains('hidden');
        setMenuOpen(isCurrentlyHidden);
      });
    }

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    // Dynamic footer year
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* ========================================================================
     3. PRELOADER CINEMATOGRÁFICO & HERO REVEAL
     ======================================================================== */
  function initPreloaderAndHero() {
    const preloader = document.getElementById('preloader');
    const percentEl = document.getElementById('preloader-percent');
    const barEl = document.getElementById('preloader-bar');
    const ringEl = document.getElementById('preloader-ring');
    const statusEl = document.getElementById('preloader-status');
    const heroLogoStage = document.getElementById('hero-logo-stage');
    const heroStaggers = document.querySelectorAll('.hero-stagger');

    const hasGSAP = typeof window.gsap !== 'undefined';
    const ringCircumference = 502.65;

    const unlockPage = () => {
      document.body.classList.remove('preloading');
      if (preloader) {
        preloader.style.display = 'none';
      }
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

    // Prepare hero elements for smooth reveal right after preloader
    gsap.set(heroLogoStage, { opacity: 0, scale: 0.78, y: 24 });
    gsap.set(heroStaggers, { opacity: 0, y: 26 });

    const counter = { value: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        unlockPage();
      },
    });

    tl.to(counter, {
      value: 100,
      duration: 1.65,
      ease: 'power2.inOut',
      onUpdate: () => {
        const pct = Math.round(counter.value);
        if (percentEl) percentEl.textContent = `${pct}%`;
        if (barEl) barEl.style.width = `${pct}%`;
        if (ringEl) {
          const offset = ringCircumference * (1 - pct / 100);
          ringEl.style.strokeDashoffset = String(offset);
        }
        if (statusEl) {
          if (pct < 38) {
            statusEl.textContent = 'Inicializando sistemas solares';
          } else if (pct < 78) {
            statusEl.textContent = 'Calibrando fluxo fotovoltaico';
          } else {
            statusEl.textContent = 'Energia sincronizada';
          }
        }
      },
    })
      .to(preloader, {
        opacity: 0,
        scale: 1.04,
        duration: 0.6,
        ease: 'power3.inOut',
      })
      .add(() => {
        document.body.classList.remove('preloading');
      }, '-=0.25')
      .to(
        heroLogoStage,
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.85,
          ease: 'back.out(1.4)',
        },
        '-=0.35'
      )
      .to(
        heroStaggers,
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.09,
          ease: 'power3.out',
        },
        '-=0.55'
      );

    // Absolute safety failsafe so preloader can never trap scroll
    window.setTimeout(() => {
      if (document.body.classList.contains('preloading')) {
        unlockPage();
        gsap.set([heroLogoStage, ...heroStaggers], { clearProps: 'all' });
      }
    }, 4500);
  }

  /* ========================================================================
     4. HERO SOLAR CANVAS (DYNAMIC SUNBEAMS & SOLAR ENERGY PARTICLES)
     ======================================================================== */
  function initHeroSolarCanvas() {
    const canvas = document.getElementById('hero-solar-canvas');
    const heroSection = document.getElementById('hero');
    if (!canvas || !heroSection || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let isHeroVisible = true;
    let animId = null;

    const particles = [];
    const PARTICLE_COUNT = window.innerWidth < 640 ? 28 : 52;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = heroSection.clientWidth;
      height = heroSection.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnParticle = (initial = false) => {
      const originX = width * 0.5 + (Math.random() - 0.5) * Math.min(260, width * 0.45);
      const originY = initial ? Math.random() * height : height * 0.16 + Math.random() * 80;
      const isCyan = Math.random() < 0.22;
      return {
        x: originX,
        y: originY,
        vx: (Math.random() - 0.5) * 0.45,
        vy: 0.45 + Math.random() * 1.15,
        radius: 1.1 + Math.random() * 2.2,
        alpha: 0.25 + Math.random() * 0.65,
        color: isCyan ? '56, 189, 248' : '249, 115, 22',
        driftPhase: Math.random() * Math.PI * 2,
      };
    };

    resize();
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(spawnParticle(true));
    }

    let time = 0;
    const render = () => {
      if (!isHeroVisible) return;
      time += 0.012;
      ctx.clearRect(0, 0, width, height);

      // Solar source origin centered behind hero logo
      const sunX = width * 0.5;
      const sunY = Math.min(200, height * 0.23);

      // Soft radiant solar halo
      const halo = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, Math.max(width * 0.48, 320));
      halo.addColorStop(0, 'rgba(249, 115, 22, 0.22)');
      halo.addColorStop(0.35, 'rgba(249, 115, 22, 0.07)');
      halo.addColorStop(0.65, 'rgba(30, 58, 95, 0.06)');
      halo.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);

      // Volumetric descending solar rays
      const rayAngles = [-0.52, -0.28, -0.09, 0.09, 0.28, 0.52];
      rayAngles.forEach((baseAngle, idx) => {
        const sway = Math.sin(time + idx * 1.1) * 0.035;
        const angle = Math.PI / 2 + baseAngle + sway;
        const spread = 0.055 + (idx % 2) * 0.025;
        const rayLen = height * 0.95;

        const x1 = sunX + Math.cos(angle - spread) * rayLen;
        const y1 = sunY + Math.sin(angle - spread) * rayLen;
        const x2 = sunX + Math.cos(angle + spread) * rayLen;
        const y2 = sunY + Math.sin(angle + spread) * rayLen;

        const grad = ctx.createLinearGradient(sunX, sunY, sunX, height);
        grad.addColorStop(0, 'rgba(249, 115, 22, 0.14)');
        grad.addColorStop(0.55, 'rgba(251, 146, 60, 0.05)');
        grad.addColorStop(1, 'rgba(249, 115, 22, 0)');

        ctx.beginPath();
        ctx.moveTo(sunX, sunY);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      });

      // Descending shimmering solar & electric particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.vy;
        p.x += p.vx + Math.sin(time * 1.6 + p.driftPhase) * 0.22;

        if (p.y > height + 10) {
          particles[i] = spawnParticle(false);
          continue;
        }

        const fadeBottom = Math.max(0, 1 - p.y / height);
        const currentAlpha = p.alpha * (0.35 + fadeBottom * 0.65);

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${currentAlpha.toFixed(3)})`;
        ctx.fill();
      }

      animId = window.requestAnimationFrame(render);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isHeroVisible = entry.isIntersecting;
          if (isHeroVisible && !animId) {
            render();
          } else if (!isHeroVisible && animId) {
            window.cancelAnimationFrame(animId);
            animId = null;
          }
        });
      },
      { threshold: 0.02 }
    );

    observer.observe(heroSection);
    window.addEventListener('resize', resize, { passive: true });
    render();
  }

  /* ========================================================================
     5. SCENE PARTICLES CANVAS (SYNCHRONIZED WITH SCROLLYTELLING PROGRESS)
     ======================================================================== */
  function initSceneParticlesCanvas() {
    const canvas = document.getElementById('scene-particles-canvas');
    const frame = document.getElementById('scene-frame');
    if (!canvas || !frame || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let animId = null;
    const photons = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = frame.clientWidth;
      height = frame.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnPhoton = () => ({
      t: Math.random(),
      speed: 0.008 + Math.random() * 0.011,
      targetIdx: Math.floor(Math.random() * 6),
      size: 1.5 + Math.random() * 2.1,
    });

    for (let i = 0; i < 24; i++) {
      photons.push(spawnPhoton());
    }

    // Target panel centers in normalized SVG coordinates (960x580)
    const panelTargets = [
      { x: 300 / 960, y: 206 / 580 },
      { x: 410 / 960, y: 206 / 580 },
      { x: 520 / 960, y: 206 / 580 },
      { x: 285 / 960, y: 242 / 580 },
      { x: 400 / 960, y: 242 / 580 },
      { x: 520 / 960, y: 242 / 580 },
    ];
    const sunOrigin = { x: 785 / 960, y: 98 / 580 };

    resize();

    const draw = () => {
      if (!scrollyState.sceneVisible) return;
      ctx.clearRect(0, 0, width, height);

      const p = scrollyState.progress;

      // Stage 1: Subtle erratic electrical hazard sparks near dangling wires
      if (p < 0.24 && Math.random() < 0.28) {
        const sx = (188 / 960) * width;
        const sy = (296 / 580) * height;
        for (let k = 0; k < 4; k++) {
          const angle = Math.random() * Math.PI * 2;
          const dist = 4 + Math.random() * 14;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + Math.cos(angle) * dist, sy + Math.sin(angle) * dist);
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }

      // Stage 3: Luminous paint-finish mist shimmer along advancing paint wave
      if (p >= 0.48 && p <= 0.74) {
        const localT = (p - 0.48) / 0.26;
        const waveX = ((155 + localT * 645) / 960) * width;
        for (let i = 0; i < 6; i++) {
          const py = ((272 + Math.random() * 190) / 580) * height;
          const r = 1.2 + Math.random() * 2;
          ctx.beginPath();
          ctx.arc(waveX + (Math.random() - 0.5) * 14, py, r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
          ctx.fill();
        }
      }

      // Stage 4: Golden solar photons travelling from Sun to Photovoltaic Panels + Cyan Energy Shimmer
      if (p > 0.74) {
        const intensity = Math.min(1, (p - 0.74) / 0.16);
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
          ctx.fillStyle = `rgba(253, 230, 138, ${(0.85 * intensity).toFixed(3)})`;
          ctx.shadowColor = '#F97316';
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        });

        // Subtle cyan inverter energy sparkle
        if (Math.random() < 0.45) {
          const ix = (786 / 960) * width + (Math.random() - 0.5) * 18;
          const iy = (374 / 580) * height + (Math.random() - 0.5) * 26;
          ctx.beginPath();
          ctx.arc(ix, iy, 1.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(56, 189, 248, ${(0.8 * intensity).toFixed(3)})`;
          ctx.fill();
        }
      }

      animId = window.requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          scrollyState.sceneVisible = entry.isIntersecting;
          if (scrollyState.sceneVisible && !animId) {
            draw();
          } else if (!scrollyState.sceneVisible && animId) {
            window.cancelAnimationFrame(animId);
            animId = null;
          }
        });
      },
      { threshold: 0.05 }
    );

    observer.observe(frame);
    window.addEventListener('resize', resize, { passive: true });
  }

  /* ========================================================================
     6. SCROLLYTELLING "TRANSFORMAÇÃO COMPLETA" (GSAP + SCROLLTRIGGER)
     ======================================================================== */
  function initScrollytelling() {
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    // Hero solar beams intensify & extend downward on initial scroll
    const heroBridge = document.getElementById('hero-solar-bridge');
    const heroSunAura = document.getElementById('hero-sun-aura');
    if (heroBridge && !prefersReducedMotion) {
      gsap.to(heroBridge, {
        y: 65,
        opacity: 1,
        scaleY: 1.25,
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
    if (heroSunAura && !prefersReducedMotion) {
      gsap.to(heroSunAura, {
        scale: 1.35,
        opacity: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.7,
        },
      });
    }

    // Stage Definitions (4 Stages)
    const stages = [
      {
        badge: 'Etapa 01 • Estado Inicial',
        badgeClass: 'bg-red-500/15 text-red-400 border-red-500/30',
        telemetry: '0,0 kWp',
        title: 'Imóvel Desgastado & Fiação Exposta',
        desc: 'Fachada descascada e manchada, telhado desalinhado com telhas quebradas, fiação irregular exposta ao tempo e ambiente apagado.',
        structure: { text: 'Crítica', cls: 'text-red-400' },
        finish: { text: 'Desgastado', cls: 'text-zinc-400' },
        solar: { text: 'Inativa', cls: 'text-zinc-500' },
        hudDot: 'bg-red-500',
        hudText: 'DIAGNÓSTICO INICIAL',
      },
      {
        badge: 'Etapa 02 • Reforma Estrutural',
        badgeClass: 'bg-sky-500/15 text-cyanvolt border-cyanvolt/30',
        telemetry: 'EM OBRA',
        title: 'Telhado Alinhado & Infraestrutura Elétrica',
        desc: 'O telhado é reconstruído com alinhamento preciso e telhas novas, enquanto toda a fiação exposta é substituída por conduítes seguros.',
        structure: { text: '100% Firme', cls: 'text-cyanvolt' },
        finish: { text: 'Em Preparo', cls: 'text-amber-300' },
        solar: { text: 'Pronto p/ PV', cls: 'text-zinc-300' },
        hudDot: 'bg-cyanvolt',
        hudText: 'REFORMA ESTRUTURAL ATIVA',
      },
      {
        badge: 'Etapa 03 • Pintura & Acabamento',
        badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
        telemetry: 'ACABAMENTO',
        title: 'Ondas de Cor & Fachada Renovada',
        desc: 'Preparo fino de superfície e pintura moderna de alto padrão revestem as paredes, devolvendo estética limpa, valorização e proteção.',
        structure: { text: '100% Firme', cls: 'text-cyanvolt' },
        finish: { text: 'Alto Padrão', cls: 'text-amber-300' },
        solar: { text: 'Aguardando', cls: 'text-zinc-300' },
        hudDot: 'bg-amber-400',
        hudText: 'PINTURA & ACABAMENTO FINO',
      },
      {
        badge: 'Etapa 04 • Energia Solar Ativa',
        badgeClass: 'bg-solar/20 text-solar border-solar/40',
        telemetry: '6,4 kWp ON',
        title: 'Usina Fotovoltaica & Imóvel Energizado',
        desc: 'Os painéis solares captam os raios do sol, o fluxo energético abastece o inversor e toda a residência se ilumina impecável e autossuficiente.',
        structure: { text: '100% Firme', cls: 'text-emerald-400' },
        finish: { text: 'Impecável', cls: 'text-emerald-400' },
        solar: { text: 'Gerando 100%', cls: 'text-solar' },
        hudDot: 'bg-solar',
        hudText: 'SISTEMA SOLAR CARREGANDO CASA',
      },
    ];

    const stageBtns = document.querySelectorAll('.stage-step-btn');
    const progressFill = document.getElementById('scrolly-progress-fill');
    const progressPct = document.getElementById('scrolly-progress-pct');
    const stageBadge = document.getElementById('stage-badge');
    const stageTelemetry = document.getElementById('stage-telemetry-pill');
    const stageTitle = document.getElementById('stage-title');
    const stageDesc = document.getElementById('stage-desc');
    const kpiStructure = document.getElementById('kpi-structure');
    const kpiFinish = document.getElementById('kpi-finish');
    const kpiSolar = document.getElementById('kpi-solar');
    const hudDot = document.getElementById('hud-dot');
    const hudText = document.getElementById('hud-status-text');
    const ambientGlow = document.getElementById('scrolly-ambient-glow');

    const updateUI = (progress) => {
      scrollyState.progress = progress;
      const pct = Math.round(progress * 100);

      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressPct) progressPct.textContent = `${pct}%`;
      if (ambientGlow) ambientGlow.style.opacity = String(0.25 + progress * 0.75);

      let stageIndex = 0;
      if (progress >= 0.74) {
        stageIndex = 3;
      } else if (progress >= 0.48) {
        stageIndex = 2;
      } else if (progress >= 0.22) {
        stageIndex = 1;
      }

      if (stageIndex === scrollyState.activeStage && pct !== 0) return;
      scrollyState.activeStage = stageIndex;
      const data = stages[stageIndex];

      // Step buttons state
      stageBtns.forEach((btn, idx) => {
        btn.classList.toggle('is-active', idx === stageIndex);
        btn.classList.toggle('is-completed', idx < stageIndex);
        btn.setAttribute('aria-selected', String(idx === stageIndex));
      });

      if (stageBadge) {
        stageBadge.className = `inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold uppercase tracking-wider border ${data.badgeClass}`;
        stageBadge.textContent = data.badge;
      }
      if (stageTelemetry) stageTelemetry.textContent = data.telemetry;
      if (stageTitle) stageTitle.textContent = data.title;
      if (stageDesc) stageDesc.textContent = data.desc;

      if (kpiStructure) {
        kpiStructure.textContent = data.structure.text;
        kpiStructure.className = `mt-0.5 font-mono text-xs sm:text-sm font-bold ${data.structure.cls}`;
      }
      if (kpiFinish) {
        kpiFinish.textContent = data.finish.text;
        kpiFinish.className = `mt-0.5 font-mono text-xs sm:text-sm font-bold ${data.finish.cls}`;
      }
      if (kpiSolar) {
        kpiSolar.textContent = data.solar.text;
        kpiSolar.className = `mt-0.5 font-mono text-xs sm:text-sm font-bold ${data.solar.cls}`;
      }
      if (hudDot) {
        hudDot.className = `w-2 h-2 rounded-full ${data.hudDot}`;
      }
      if (hudText) {
        hudText.textContent = data.hudText;
      }
    };

    // Initial state for SVG layers
    gsap.set('#new-roof', { y: -26 });
    gsap.set('.solar-panel-unit', { y: -28 });
    gsap.set('#layer-sun', { scale: 0.72, transformOrigin: '792px 92px' });

    // Master Pinned Scrollytelling Timeline (~360vh scroll travel)
    const masterTl = gsap.timeline({
      scrollTrigger: {
        id: 'ketec-scrolly',
        trigger: '#transformacao',
        start: 'top top',
        end: '+=340%',
        pin: '#scrolly-pin',
        scrub: 0.85,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          updateUI(self.progress);
        },
      },
    });

    // ---- STAGE 1 HOLD (0.00 -> 0.18) ----
    masterTl.to('#storm-clouds', { x: -18, duration: 0.18, ease: 'none' }, 0);

    // ---- STAGE 2: STRUCTURAL & ROOF RECONSTRUCTION (0.20 -> 0.46) ----
    masterTl
      .to('#blueprint-guides', { opacity: 0.6, duration: 0.08, ease: 'power1.out' }, 0.2)
      .to('#damaged-wires', { opacity: 0, duration: 0.1, ease: 'power2.inOut' }, 0.22)
      .to('#damaged-roof', { opacity: 0, y: -14, duration: 0.12, ease: 'power2.in' }, 0.24)
      .to('#layer-structure', { opacity: 1, duration: 0.08, ease: 'power1.out' }, 0.26)
      .to('#new-roof', { y: 0, duration: 0.14, ease: 'power3.out' }, 0.26)
      .to('#storm-clouds', { opacity: 0.28, x: -42, duration: 0.16, ease: 'none' }, 0.28)
      .to('#blueprint-guides', { opacity: 0, duration: 0.08, ease: 'power1.in' }, 0.4);

    // ---- STAGE 3: PAINTING & FINE FINISHING (0.48 -> 0.72) ----
    masterTl
      .to('#paint-wave-edge', { opacity: 0.95, duration: 0.03 }, 0.48)
      .to(
        '#paint-clip-rect',
        { attr: { width: 645 }, duration: 0.22, ease: 'power1.inOut' },
        0.48
      )
      .to(
        '#paint-wave-edge',
        { attr: { x1: 800, x2: 800 }, duration: 0.22, ease: 'power1.inOut' },
        0.48
      )
      .to('#paint-wave-edge', { opacity: 0, duration: 0.04 }, 0.69)
      .to('#damaged-ground', { opacity: 0, duration: 0.12 }, 0.56)
      .to('#clean-ground', { opacity: 1, duration: 0.14 }, 0.58)
      .to('#storm-clouds', { opacity: 0, duration: 0.12 }, 0.58);

    // ---- STAGE 4: PHOTOVOLTAIC SOLAR ARRAY, SUNBEAMS & HOUSE ILLUMINATION (0.74 -> 1.00) ----
    masterTl
      .to('#solar-rails', { opacity: 1, duration: 0.05 }, 0.74)
      .to(
        '.solar-panel-unit',
        {
          opacity: 1,
          y: 0,
          duration: 0.08,
          stagger: 0.014,
          ease: 'back.out(1.2)',
        },
        0.75
      )
      .to(
        '#layer-sun',
        { opacity: 1, scale: 1, duration: 0.09, ease: 'power2.out' },
        0.8
      )
      .to('#solar-sky-bloom', { opacity: 1, duration: 0.1 }, 0.8)
      .to('#solar-beams-group', { opacity: 1, duration: 0.08 }, 0.83)
      .to('#solar-inverter', { opacity: 1, duration: 0.06 }, 0.85)
      .to('#energy-flow', { opacity: 1, duration: 0.08 }, 0.87)
      .to('#layer-lights', { opacity: 1, duration: 0.1, ease: 'power2.out' }, 0.9);

    // Interactive Click-to-Jump on the 4 Stage Indicator Buttons
    const stageProgressStops = [0.04, 0.36, 0.64, 0.98];
    stageBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-stage-target'));
        const st = ScrollTrigger.getById('ketec-scrolly');
        if (!st || Number.isNaN(idx)) return;
        const targetScroll = st.start + (st.end - st.start) * stageProgressStops[idx];
        window.scrollTo({
          top: targetScroll,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    });

    // Set initial UI cleanly
    updateUI(0);

    // Reveal animations for Services, Differentials, Contact cards
    if (!prefersReducedMotion) {
      gsap.utils.toArray('.reveal-up').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }
  }

  /* ========================================================================
     7. INTERACTIVE SERVICE CARDS (SPOTLIGHT + SERVICE PRE-SELECTION)
     ======================================================================== */
  function initServiceInteractions() {
    const cards = document.querySelectorAll('.service-card');
    cards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', `${x}%`);
        card.style.setProperty('--my', `${y}%`);
      });
    });

    // Clicking a service CTA pre-selects that service in the quote form
    const serviceCtas = document.querySelectorAll('[data-select-service]');
    const serviceSelect = document.getElementById('quote-service');
    const nameInput = document.getElementById('quote-name');

    serviceCtas.forEach((cta) => {
      cta.addEventListener('click', () => {
        const chosen = cta.getAttribute('data-select-service');
        if (serviceSelect && chosen) {
          serviceSelect.value = chosen;
          serviceSelect.classList.add('border-solar');
          window.setTimeout(() => serviceSelect.classList.remove('border-solar'), 1800);
        }
        if (nameInput) {
          window.setTimeout(() => nameInput.focus({ preventScroll: true }), 650);
        }
      });
    });
  }

  /* ========================================================================
     8. QUICK QUOTE FORM -> FORMATTED WHATSAPP MESSAGE
     ======================================================================== */
  function initQuoteForm() {
    const form = document.getElementById('quote-form');
    const phoneInput = document.getElementById('quote-phone');
    const feedbackEl = document.getElementById('form-feedback');

    if (!form) return;

    // Live Brazilian phone formatting mask
    if (phoneInput) {
      phoneInput.addEventListener('input', (e) => {
        let digits = e.target.value.replace(/\D/g, '').slice(0, 11);
        if (digits.length > 6) {
          digits = `(${digits.slice(0, 2)}) ${digits.slice(2, digits.length - 4)}-${digits.slice(-4)}`;
        } else if (digits.length > 2) {
          digits = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
        } else if (digits.length > 0) {
          digits = `(${digits}`;
        }
        e.target.value = digits;
      });
    }

    const showFeedback = (message, isError = false) => {
      if (!feedbackEl) return;
      feedbackEl.textContent = message;
      feedbackEl.classList.remove(
        'hidden',
        'bg-red-500/15',
        'text-red-300',
        'border',
        'border-red-500/30',
        'bg-emerald-500/15',
        'text-emerald-300',
        'border-emerald-500/30'
      );
      if (isError) {
        feedbackEl.classList.add('bg-red-500/15', 'text-red-300', 'border', 'border-red-500/30');
      } else {
        feedbackEl.classList.add('bg-emerald-500/15', 'text-emerald-300', 'border', 'border-emerald-500/30');
      }
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = form.querySelector('#quote-name')?.value.trim() || '';
      const phone = form.querySelector('#quote-phone')?.value.trim() || '';
      const city = form.querySelector('#quote-city')?.value.trim() || '';
      const service = form.querySelector('#quote-service')?.value.trim() || 'Projeto Completo';
      const description = form.querySelector('#quote-desc')?.value.trim() || '';

      if (!name || !phone || !city) {
        showFeedback('Por favor, preencha seu Nome, Telefone/WhatsApp e Cidade para continuar.', true);
        return;
      }

      const lines = [
        'Olá, Ketec! Vim pelo site oficial e gostaria de solicitar um orçamento:',
        '',
        `*Nome:* ${name}`,
        `*Telefone/WhatsApp:* ${phone}`,
        `*Cidade:* ${city}`,
        `*Serviço desejado:* ${service}`,
      ];

      if (description) {
        lines.push(`*Detalhes do projeto:* ${description}`);
      }

      lines.push('', 'Aguardo retorno para agendar atendimento com hora marcada.');

      const encodedMessage = encodeURIComponent(lines.join('\n'));
      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;

      showFeedback('Redirecionando para o WhatsApp oficial da Ketec com sua solicitação formatada...', false);
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });
  }

  /* ========================================================================
     8.5 INTERACTIVE SOLAR SAVINGS SIMULATOR (ESTIMATIVA EDUCATIVA)
     ======================================================================== */
  function initSolarSimulator() {
    const billRange = document.getElementById('sim-bill-range');
    const billDisplay = document.getElementById('sim-bill-display');
    const propertyBtns = document.querySelectorAll('[data-sim-property]');
    const roofBtns = document.querySelectorAll('[data-sim-roof]');
    const presetBtns = document.querySelectorAll('[data-bill-preset]');
    const extraBtns = document.querySelectorAll('[data-sim-extra]');
    const summaryTag = document.getElementById('sim-summary-tag');
    const outAnnual = document.getElementById('sim-out-annual');
    const outMonthly = document.getElementById('sim-out-monthly');
    const outPanels = document.getElementById('sim-out-panels');
    const outKwp = document.getElementById('sim-out-kwp');
    const outGen = document.getElementById('sim-out-gen');
    const waBtn = document.getElementById('sim-whatsapp-btn');

    if (!billRange || !waBtn) return;

    const TARIFF_BRL_KWH = 0.95; // Tarifa média referencial MG
    const KWH_PER_KWP_MONTH = 130; // Geração média referencial Sul de MG (Toledo - MG)
    const PANEL_KWP = 0.55; // Módulos 550W

    const MIN_FEE_BY_PROPERTY = {
      Residencial: 65,
      Comercial: 95,
      Predial: 110,
      'Usina / Rural': 100,
    };

    const simState = {
      property: 'Residencial',
      roof: 'Cerâmico',
      bill: Number(billRange.value) || 650,
      extras: new Set(),
      computed: {
        panels: 9,
        kwp: 4.95,
        monthlyGen: 644,
        monthlySavings: 570,
        annualSavings: 6840,
      },
    };

    const formatBRL = (value) =>
      new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        maximumFractionDigits: 0,
      }).format(value);

    const formatDecimal = (value) =>
      new Intl.NumberFormat('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value);

    const updateSimulation = () => {
      const bill = simState.bill;
      const minFee = MIN_FEE_BY_PROPERTY[simState.property] || 70;

      // Range progress fill
      const minVal = Number(billRange.min) || 250;
      const maxVal = Number(billRange.max) || 10000;
      const pct = ((bill - minVal) / (maxVal - minVal)) * 100;
      billRange.style.setProperty('--range-pct', `${Math.max(0, Math.min(100, pct))}%`);

      // Educational sizing calculation
      const offsettableBill = Math.max(bill - minFee, bill * 0.78);
      const targetMonthlyKwh = offsettableBill / TARIFF_BRL_KWH;
      const neededKwp = targetMonthlyKwh / KWH_PER_KWP_MONTH;
      const panels = Math.max(4, Math.ceil(neededKwp / PANEL_KWP));
      const systemKwp = Number((panels * PANEL_KWP).toFixed(2));
      const monthlyGen = Math.round(systemKwp * KWH_PER_KWP_MONTH);
      const monthlySavings = Math.round(
        Math.min(Math.max(bill - minFee, bill * 0.8), monthlyGen * TARIFF_BRL_KWH)
      );
      const annualSavings = monthlySavings * 12;

      simState.computed = {
        panels,
        kwp: systemKwp,
        monthlyGen,
        monthlySavings,
        annualSavings,
      };

      if (billDisplay) {
        billDisplay.innerHTML = `${formatBRL(bill)}<span class="text-xs font-sans font-medium text-zinc-400">/mês</span>`;
      }
      if (summaryTag) summaryTag.textContent = simState.property;
      if (outAnnual) outAnnual.textContent = `${formatBRL(annualSavings)} / ano`;
      if (outMonthly) {
        outMonthly.textContent = `Aproximadamente ${formatBRL(monthlySavings)} de economia por mês`;
      }
      if (outPanels) outPanels.textContent = `${panels} placas`;
      if (outKwp) outKwp.textContent = `${formatDecimal(systemKwp)} kWp`;
      if (outGen) outGen.textContent = `~${monthlyGen.toLocaleString('pt-BR')} kWh/mês`;

      presetBtns.forEach((btn) => {
        const presetVal = Number(btn.getAttribute('data-bill-preset'));
        btn.classList.toggle('is-active', presetVal === bill);
      });
    };

    billRange.addEventListener('input', (e) => {
      simState.bill = Number(e.target.value);
      updateSimulation();
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.getAttribute('data-bill-preset'));
        if (Number.isNaN(val)) return;
        simState.bill = val;
        billRange.value = String(val);
        updateSimulation();
      });
    });

    propertyBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const prop = btn.getAttribute('data-sim-property');
        if (!prop) return;
        simState.property = prop;
        propertyBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-pressed', String(active));
        });
        updateSimulation();
      });
    });

    roofBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const roof = btn.getAttribute('data-sim-roof');
        if (!roof) return;
        simState.roof = roof;
        roofBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-pressed', String(active));
        });
        updateSimulation();
      });
    });

    extraBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const extra = btn.getAttribute('data-sim-extra');
        if (!extra) return;
        if (simState.extras.has(extra)) {
          simState.extras.delete(extra);
          btn.classList.remove('is-selected');
          btn.setAttribute('aria-pressed', 'false');
        } else {
          simState.extras.add(extra);
          btn.classList.add('is-selected');
          btn.setAttribute('aria-pressed', 'true');
        }
      });
    });

    waBtn.addEventListener('click', () => {
      const { panels, kwp, monthlyGen, annualSavings } = simState.computed;
      const extrasList = Array.from(simState.extras);
      const lines = [
        'Olá, Ketec! Fiz uma simulação no site oficial e gostaria de receber uma proposta personalizada:',
        '',
        `*Aplicação:* ${simState.property}`,
        `*Média da conta de luz:* ${formatBRL(simState.bill)}/mês`,
        `*Tipo de telhado/estrutura:* ${simState.roof}`,
        `*Estimativa do simulador:* ~${panels} placas (${formatDecimal(kwp)} kWp | ~${monthlyGen.toLocaleString('pt-BR')} kWh/mês)`,
        `*Economia anual estimada:* ${formatBRL(annualSavings)}/ano`,
      ];

      if (extrasList.length > 0) {
        lines.push(`*Serviços integrados de interesse:* ${extrasList.join(', ')}`);
      }

      lines.push('', 'Gostaria de agendar uma visita técnica com hora marcada.');

      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });

    updateSimulation();
  }

  /* ========================================================================
     8.6 BEFORE & AFTER INTERACTIVE CURTAIN COMPARATOR
     ======================================================================== */
  function initBeforeAfterComparator() {
    const comparator = document.getElementById('ba-comparator');
    const sliderInput = document.getElementById('ba-slider-input');
    const tabBtns = document.querySelectorAll('[data-ba-scenario]');
    const panels = document.querySelectorAll('[data-ba-panel]');
    const captionEl = document.getElementById('ba-caption');

    if (!comparator || !sliderInput) return;

    const captions = {
      solar:
        '<strong class="text-zinc-200">Telhado &amp; Energia Solar:</strong> estrutura alinhada, módulos fotovoltaicos de alta eficiência e geração limpa integrada.',
      pintura:
        '<strong class="text-zinc-200">Pintura &amp; Acabamento:</strong> recuperação completa de fachada, preparo fino de superfície, pintura moderna e iluminação arquitetônica.',
    };

    const setPosition = (pct) => {
      const clamped = Math.max(4, Math.min(96, Number(pct)));
      comparator.style.setProperty('--ba-pos', `${clamped}%`);
      comparator.setAttribute('data-position', String(Math.round(clamped)));
      sliderInput.value = String(Math.round(clamped));
    };

    sliderInput.addEventListener('input', (e) => {
      setPosition(e.target.value);
    });

    // Smooth direct pointer support for desktop & mobile touch
    let isPointerDown = false;
    const updateFromClientX = (clientX) => {
      const rect = comparator.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setPosition(pct);
    };

    sliderInput.addEventListener('pointerdown', (e) => {
      isPointerDown = true;
      updateFromClientX(e.clientX);
    });

    window.addEventListener('pointermove', (e) => {
      if (!isPointerDown) return;
      updateFromClientX(e.clientX);
    });

    window.addEventListener('pointerup', () => {
      isPointerDown = false;
    });

    // Scenario switching
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const scenario = btn.getAttribute('data-ba-scenario');
        if (!scenario) return;

        tabBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });

        panels.forEach((panel) => {
          panel.classList.toggle('is-active', panel.getAttribute('data-ba-panel') === scenario);
        });

        if (captionEl && captions[scenario]) {
          captionEl.innerHTML = captions[scenario];
        }

        // Smooth reset to center curtain on scenario change
        setPosition(50);
      });
    });

    setPosition(50);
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
    initServiceInteractions();
    initSolarSimulator();
    initBeforeAfterComparator();
    initQuoteForm();
    initPreloaderAndHero();
  });
})();
