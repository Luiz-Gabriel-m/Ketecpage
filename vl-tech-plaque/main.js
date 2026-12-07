/**
 * VL Tech — Interactive 3D Framed Brand Display Piece
 * Three.js Physical Materials, Procedural Brushed Metal, Museum Glass & Calligraphic Authorship Mark
 */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

(() => {
  const stageEl = document.getElementById('webgl-stage');
  const loaderEl = document.getElementById('scene-loader');
  if (!stageEl) return;

  /* ========================================================================
     1. RENDERER, SCENE, CAMERA & PROCEDURAL STUDIO ENVIRONMENT
     ======================================================================== */
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(stageEl.clientWidth, stageEl.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stageEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07080a);
  scene.fog = new THREE.FogExp2(0x07080a, 0.032);

  const camera = new THREE.PerspectiveCamera(
    34,
    stageEl.clientWidth / Math.max(1, stageEl.clientHeight),
    0.1,
    60
  );

  const computeIdealCameraZ = () => {
    const aspect = stageEl.clientWidth / Math.max(1, stageEl.clientHeight);
    if (aspect < 0.72) return 16.4;
    if (aspect < 1.0) return 13.4;
    if (aspect < 1.35) return 11.4;
    return 10.4;
  };
  let baseCameraZ = computeIdealCameraZ();
  let targetCameraZ = baseCameraZ;
  camera.position.set(0, 0.08, baseCameraZ);

  // Build procedural studio softbox environment map for photorealistic metal & glass reflections
  function createStudioEnvironment() {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x090b0f);

    const addSoftbox = (color, intensity, w, h, pos, rot) => {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      mesh.position.set(...pos);
      mesh.rotation.set(...rot);
      envScene.add(mesh);
    };

    // Overhead gallery softbox strip
    addSoftbox(0xffffff, 3.4, 14, 3.2, [0, 7.5, 4], [Math.PI / 2.2, 0, 0]);
    // Key left-front diffuser
    addSoftbox(0xf8fafc, 2.6, 5.5, 9, [-9, 2.5, 6], [0, Math.PI / 3, 0]);
    // Subtle cool right-front kicker for brushed titanium sheen
    addSoftbox(0xdbeafe, 2.0, 4.5, 8, [9.5, 1.2, 5.5], [0, -Math.PI / 3, 0]);
    // Warm subtle lower fill
    addSoftbox(0xfef3c7, 0.65, 12, 2.5, [0, -6.5, 5], [-Math.PI / 2.4, 0, 0]);

    const envRT = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return envRT.texture;
  }

  scene.environment = createStudioEnvironment();

  /* ========================================================================
     2. LIGHTING RIG & PRESETS
     ======================================================================== */
  const ambientLight = new THREE.AmbientLight(0xd4dae5, 0.35);
  scene.add(ambientLight);

  const keyLight = new THREE.SpotLight(0xfffaf2, 28, 30, Math.PI / 4.2, 0.55, 1.4);
  keyLight.position.set(-2.4, 4.8, 7.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0004;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xcbe4ff, 1.25);
  rimLight.position.set(5.5, 2.4, 4.2);
  scene.add(rimLight);

  const rovingSpecLight = new THREE.PointLight(0xffffff, 7.5, 18, 1.8);
  rovingSpecLight.position.set(1.5, 1.0, 4.2);
  scene.add(rovingSpecLight);

  // Subtle dark gallery wall behind the framed piece to catch cast shadows
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x0b0d11,
    roughness: 0.94,
    metalness: 0.04,
  });
  const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(34, 22), wallMat);
  wallMesh.position.set(0, 0, -0.58);
  wallMesh.receiveShadow = true;
  scene.add(wallMesh);

  /* ========================================================================
     3. PROCEDURAL TEXTURES (BLACK TEXTURED FRAME, MATTE BOARD, BRUSHED METAL)
     ======================================================================== */
  function createBlackFrameTextures() {
    const size = 512;
    const colorCanvas = document.createElement('canvas');
    const bumpCanvas = document.createElement('canvas');
    colorCanvas.width = bumpCanvas.width = size;
    colorCanvas.height = bumpCanvas.height = size;
    const cCtx = colorCanvas.getContext('2d');
    const bCtx = bumpCanvas.getContext('2d');

    cCtx.fillStyle = '#141519';
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Fine matte wood-grain / textured black lacquer streaks
    for (let i = 0; i < 1800; i++) {
      const y = Math.random() * size;
      const h = 0.7 + Math.random() * 2.2;
      const shade = 14 + Math.floor(Math.random() * 14);
      cCtx.fillStyle = `rgb(${shade}, ${shade + 1}, ${shade + 3})`;
      cCtx.fillRect(0, y, size, h);

      const bShade = 105 + Math.floor(Math.random() * 48);
      bCtx.fillStyle = `rgb(${bShade}, ${bShade}, ${bShade})`;
      bCtx.fillRect(0, y, size, h);
    }

    // Fine tactile micro-grain speckles
    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const v = 100 + Math.floor(Math.random() * 55);
      bCtx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.25)`;
      bCtx.fillRect(x, y, 2, 1.5);
    }

    const map = new THREE.CanvasTexture(colorCanvas);
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    map.wrapS = map.wrapT = bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    map.repeat.set(2, 2);
    bumpMap.repeat.set(2, 2);
    map.colorSpace = THREE.SRGBColorSpace;
    return { map, bumpMap };
  }

  function createBrushedMetalBase(width, height, tone = 'silver') {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Subtle metallic studio gradient
    const grad = ctx.createLinearGradient(0, 0, width, height);
    if (tone === 'silver') {
      grad.addColorStop(0, '#c8cdd4');
      grad.addColorStop(0.28, '#e3e7ec');
      grad.addColorStop(0.54, '#b8bec7');
      grad.addColorStop(0.8, '#dce1e7');
      grad.addColorStop(1, '#aeb5bf');
    } else {
      grad.addColorStop(0, '#bcc2ca');
      grad.addColorStop(0.35, '#d9dee5');
      grad.addColorStop(0.65, '#aeb5bf');
      grad.addColorStop(1, '#ced3db');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Fine horizontal anisotropic brush striations
    for (let y = 0; y < height; y += 1) {
      const delta = (Math.random() - 0.5) * 24;
      const alpha = 0.08 + Math.random() * 0.14;
      ctx.fillStyle = delta > 0 ? `rgba(255,255,255,${alpha})` : `rgba(25,30,38,${alpha})`;
      ctx.fillRect(0, y, width, 1);
    }

    for (let i = 0; i < 420; i++) {
      const y = Math.random() * height;
      const x = Math.random() * width * 0.6;
      const len = width * (0.2 + Math.random() * 0.65);
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(20,24,30,0.12)';
      ctx.fillRect(x, y, len, 1.2);
    }

    // Subtle inner edge vignette for machined metal bevel depth
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, width - 6, height - 6);

    ctx.strokeStyle = 'rgba(15, 18, 24, 0.32)';
    ctx.lineWidth = 4;
    ctx.strokeRect(9, 9, width - 18, height - 18);

    return canvas;
  }

  function createBrushedBumpMap(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, width, height);
    for (let y = 0; y < height; y++) {
      const v = 104 + Math.floor(Math.random() * 48);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, width, 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tex;
  }

  /* ========================================================================
     4. RIGHT-TOP PLAQUE: "Created by" + FLUID CALLIGRAPHIC "VL Tech" SIGNATURE
     ======================================================================== */
  const sigCanvas = document.createElement('canvas');
  sigCanvas.width = 1024;
  sigCanvas.height = 920;
  const sigCtx = sigCanvas.getContext('2d');
  const sigMetalBase = createBrushedMetalBase(1024, 920, 'silver');

  // Pre-sample artistic calligraphic Bezier strokes spelling a fluid, expressive "VL Tech" autograph
  function sampleCubic(p0, p1, p2, p3, steps = 42) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const x =
        mt * mt * mt * p0[0] +
        3 * mt * mt * t * p1[0] +
        3 * mt * t * t * p2[0] +
        t * t * t * p3[0];
      const y =
        mt * mt * mt * p0[1] +
        3 * mt * mt * t * p1[1] +
        3 * mt * t * t * p2[1] +
        t * t * t * p3[1];
      pts.push({ x, y, t });
    }
    return pts;
  }

  function buildSignatureStrokes() {
    const strokes = [];

    // Stroke 1: Confident artistic "V" sweeping down and soaring up into a tall cursive "L"
    const s1 = [
      // Lead-in flick & bold angled downstroke of V
      ...sampleCubic([158, 382], [182, 362], [202, 384], [218, 434], 18),
      ...sampleCubic([218, 434], [238, 496], [250, 560], [268, 578], 28),
      // Energetic diagonal upstroke of V soaring high to top of L
      ...sampleCubic([268, 578], [296, 588], [362, 405], [438, 294], 38),
      // Graceful calligraphic top loop of L
      ...sampleCubic([438, 294], [462, 260], [420, 248], [398, 298], 26),
      // Sweeping diagonal downstroke of L with base loop
      ...sampleCubic([398, 298], [372, 364], [344, 514], [378, 566], 36),
      ...sampleCubic([378, 566], [406, 602], [466, 564], [516, 520], 26),
    ];
    strokes.push({ points: s1, baseWidth: 15.5 });

    // Stroke 2: Flowing slanted "T" stem connected into cursive "ech"
    const s2 = [
      // T stem
      ...sampleCubic([582, 364], [568, 428], [546, 512], [552, 558], 28),
      ...sampleCubic([552, 558], [558, 582], [596, 552], [620, 518], 20),
      // Cursive "e"
      ...sampleCubic([620, 518], [652, 488], [674, 466], [648, 464], 20),
      ...sampleCubic([648, 464], [616, 464], [608, 534], [646, 550], 24),
      ...sampleCubic([646, 550], [676, 562], [704, 516], [724, 484], 20),
      // Cursive "c"
      ...sampleCubic([724, 484], [748, 460], [714, 458], [700, 496], 20),
      ...sampleCubic([700, 496], [692, 536], [724, 560], [764, 518], 22),
      // Tall expressive looped cursive "h"
      ...sampleCubic([764, 518], [806, 468], [842, 356], [820, 342], 30),
      ...sampleCubic([820, 342], [796, 330], [774, 464], [770, 554], 30),
      ...sampleCubic([770, 554], [786, 500], [826, 468], [832, 516], 22),
      ...sampleCubic([832, 516], [838, 552], [866, 558], [902, 514], 20),
    ];
    strokes.push({ points: s2, baseWidth: 12.5 });

    // Stroke 3: Expressive sweeping "T" crossbar arching dynamically above "Tech"
    const s3 = [
      ...sampleCubic([486, 382], [568, 340], [684, 318], [792, 326], 34),
    ];
    strokes.push({ points: s3, baseWidth: 13 });

    // Stroke 4: Iconic collector autograph underline swoosh
    const s4 = [
      ...sampleCubic([218, 654], [398, 616], [650, 594], [858, 610], 42),
      ...sampleCubic([858, 610], [890, 616], [828, 642], [724, 654], 24),
    ];
    strokes.push({ points: s4, baseWidth: 10.5 });

    // Compute cumulative lengths for smooth draw-on animation
    let totalLen = 0;
    strokes.forEach((stroke) => {
      stroke.startLen = totalLen;
      const pts = stroke.points;
      pts[0].dist = 0;
      for (let i = 1; i < pts.length; i++) {
        const dx = pts[i].x - pts[i - 1].x;
        const dy = pts[i].y - pts[i - 1].y;
        const seg = Math.hypot(dx, dy);
        totalLen += seg;
        pts[i].dist = totalLen;
      }
      stroke.endLen = totalLen;
    });

    return { strokes, totalLen };
  }

  const signatureData = buildSignatureStrokes();
  let signatureProgress = 1;
  let signatureAnimating = false;

  const sigTexture = new THREE.CanvasTexture(sigCanvas);
  sigTexture.colorSpace = THREE.SRGBColorSpace;
  sigTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  function renderSignaturePlaque(progress) {
    sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
    sigCtx.drawImage(sigMetalBase, 0, 0);

    // Subtle recessed inner framing hairline on the metal plaque
    sigCtx.strokeStyle = 'rgba(20, 24, 32, 0.16)';
    sigCtx.lineWidth = 2;
    sigCtx.strokeRect(40, 40, sigCanvas.width - 80, sigCanvas.height - 80);

    // Upper Text Line: "Created by" (Top Center, Above Signature)
    sigCtx.save();
    sigCtx.textAlign = 'center';
    sigCtx.textBaseline = 'middle';
    sigCtx.font = '500 32px "Inter", system-ui, sans-serif';
    // Etched metallic light bevel shadow
    sigCtx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    drawTrackedText(sigCtx, 'CREATED BY', sigCanvas.width / 2, 166 + 1.5, 9.5);
    sigCtx.fillStyle = '#1b1f28';
    drawTrackedText(sigCtx, 'CREATED BY', sigCanvas.width / 2, 166, 9.5);

    // Subtle hairline divider under "Created by"
    sigCtx.fillStyle = 'rgba(27, 31, 40, 0.25)';
    sigCtx.fillRect(sigCanvas.width / 2 - 44, 206, 88, 2);
    sigCtx.restore();

    // Draw calligraphic "VL Tech" signature up to current progress
    const targetDist = progress * signatureData.totalLen;
    sigCtx.save();
    sigCtx.lineCap = 'round';
    sigCtx.lineJoin = 'round';

    for (const stroke of signatureData.strokes) {
      const pts = stroke.points;
      if (targetDist < stroke.startLen) break;

      for (let i = 1; i < pts.length; i++) {
        const pPrev = pts[i - 1];
        const pCurr = pts[i];
        if (pPrev.dist > targetDist) break;

        // Pressure simulation: thicker on downstrokes (dy > 0), sleeker on upstrokes, tapered ends
        const dx = pCurr.x - pPrev.x;
        const dy = pCurr.y - pPrev.y;
        const downBias = dy > 0 ? 1.18 : 0.74;
        const ratio = i / pts.length;
        const taper = Math.sin(Math.min(1, ratio * 6) * (Math.PI / 2)) *
          Math.sin(Math.min(1, (1 - ratio) * 5.5) * (Math.PI / 2));
        const width = Math.max(2.5, stroke.baseWidth * downBias * (0.35 + 0.65 * taper));

        // Micro etched metallic highlight beneath stroke
        sigCtx.beginPath();
        sigCtx.moveTo(pPrev.x + 1.2, pPrev.y + 1.8);
        sigCtx.lineTo(pCurr.x + 1.2, pCurr.y + 1.8);
        sigCtx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        sigCtx.lineWidth = width;
        sigCtx.stroke();

        // Deep permanent collector ink stroke
        sigCtx.beginPath();
        sigCtx.moveTo(pPrev.x, pPrev.y);
        sigCtx.lineTo(pCurr.x, pCurr.y);
        sigCtx.strokeStyle = '#0d1016';
        sigCtx.lineWidth = width;
        sigCtx.stroke();
      }
    }
    sigCtx.restore();

    // Subtle edition micro-engraving at bottom center of signature plaque
    sigCtx.save();
    sigCtx.textAlign = 'center';
    sigCtx.font = '500 18px "Space Grotesk", system-ui, sans-serif';
    sigCtx.fillStyle = 'rgba(22, 26, 34, 0.45)';
    drawTrackedText(sigCtx, 'DIGITAL AGENCY EDITION · 01/01', sigCanvas.width / 2, 822, 4.5);
    sigCtx.restore();

    sigTexture.needsUpdate = true;
  }

  function drawTrackedText(ctx, text, centerX, y, tracking) {
    const chars = Array.from(text);
    const totalW =
      chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0) +
      tracking * Math.max(0, chars.length - 1);
    let x = centerX - totalW / 2;
    for (const ch of chars) {
      const w = ctx.measureText(ch).width;
      ctx.fillText(ch, x + w / 2, y);
      x += w + tracking;
    }
  }

  /* ========================================================================
     5. RIGHT-BOTTOM PLAQUE: BRUSHED METAL "VL Tech" NAMEPLATE
     ======================================================================== */
  const lowerPlateCanvas = document.createElement('canvas');
  lowerPlateCanvas.width = 1024;
  lowerPlateCanvas.height = 412;
  const lowerPlateCtx = lowerPlateCanvas.getContext('2d');
  const lowerPlateMetalBase = createBrushedMetalBase(1024, 412, 'plate');
  const lowerPlateTex = new THREE.CanvasTexture(lowerPlateCanvas);
  lowerPlateTex.colorSpace = THREE.SRGBColorSpace;
  lowerPlateTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  function renderLowerNameplate() {
    const w = lowerPlateCanvas.width;
    const h = lowerPlateCanvas.height;
    lowerPlateCtx.clearRect(0, 0, w, h);
    lowerPlateCtx.drawImage(lowerPlateMetalBase, 0, 0);

    // Machined double perimeter border
    lowerPlateCtx.strokeStyle = 'rgba(18, 22, 30, 0.22)';
    lowerPlateCtx.lineWidth = 3;
    lowerPlateCtx.strokeRect(28, 28, w - 56, h - 56);

    // Centered modern tech sans-serif "VL Tech"
    lowerPlateCtx.textAlign = 'center';
    lowerPlateCtx.textBaseline = 'middle';
    lowerPlateCtx.font = '700 144px "Space Grotesk", system-ui, sans-serif';

    // Engraved highlight edge
    lowerPlateCtx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    lowerPlateCtx.fillText('VL Tech', w / 2, h / 2 + 4);

    // Deep anodized charcoal engraving
    lowerPlateCtx.fillStyle = '#0e1118';
    lowerPlateCtx.fillText('VL Tech', w / 2, h / 2);

    lowerPlateTex.needsUpdate = true;
  }

  /* ========================================================================
     6. LEFT DISPLAY: MINIMALIST VL TECH SERVER RACK & DIGITAL INTERFACE SCHEMATIC
     ======================================================================== */
  const leftCanvas = document.createElement('canvas');
  leftCanvas.width = 1024;
  leftCanvas.height = 1036;
  const lCtx = leftCanvas.getContext('2d');
  const leftTexture = new THREE.CanvasTexture(leftCanvas);
  leftTexture.colorSpace = THREE.SRGBColorSpace;
  leftTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  function renderLeftTechDisplay(timeSec) {
    const w = leftCanvas.width;
    const h = leftCanvas.height;

    // Deep dark architectural slate-obsidian screen surface
    const bgGrad = lCtx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#07090e');
    bgGrad.addColorStop(0.55, '#0b1019');
    bgGrad.addColorStop(1, '#06080c');
    lCtx.fillStyle = bgGrad;
    lCtx.fillRect(0, 0, w, h);

    // Subtle precision engineering grid
    lCtx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
    lCtx.lineWidth = 1;
    const step = 48;
    for (let x = 0; x <= w; x += step) {
      lCtx.beginPath();
      lCtx.moveTo(x, 0);
      lCtx.lineTo(x, h);
      lCtx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      lCtx.beginPath();
      lCtx.moveTo(0, y);
      lCtx.lineTo(w, y);
      lCtx.stroke();
    }

    // Subtle ambient radial glow behind server rack wireframe
    const glow = lCtx.createRadialGradient(w * 0.5, h * 0.48, 40, w * 0.5, h * 0.48, 430);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
    glow.addColorStop(0.55, 'rgba(148, 163, 184, 0.04)');
    glow.addColorStop(1, 'rgba(7, 9, 14, 0)');
    lCtx.fillStyle = glow;
    lCtx.fillRect(0, 0, w, h);

    // Outer technical frame corners
    lCtx.strokeStyle = 'rgba(226, 232, 240, 0.25)';
    lCtx.lineWidth = 2;
    const m = 54;
    const cLen = 30;
    [
      [m, m, 1, 1],
      [w - m, m, -1, 1],
      [m, h - m, 1, -1],
      [w - m, h - m, -1, -1],
    ].forEach(([cx, cy, dx, dy]) => {
      lCtx.beginPath();
      lCtx.moveTo(cx, cy + dy * cLen);
      lCtx.lineTo(cx, cy);
      lCtx.lineTo(cx + dx * cLen, cy);
      lCtx.stroke();
    });

    // Top micro technical metadata
    lCtx.font = '500 18px "Space Grotesk", system-ui, sans-serif';
    lCtx.fillStyle = 'rgba(226, 232, 240, 0.55)';
    lCtx.textAlign = 'left';
    lCtx.fillText('VL TECH // CORE ARCHITECTURE', 84, 92);
    lCtx.textAlign = 'right';
    lCtx.fillStyle = 'rgba(56, 189, 248, 0.72)';
    lCtx.fillText('SYS.01 ACTIVE', w - 84, 92);

    // Stylized Minimalist Isometric / Architectural Server Rack & Interface Wireframe
    const rackX = 222;
    const rackY = 178;
    const rackW = 580;
    const rackH = 635;

    // Rack outer chassis
    lCtx.strokeStyle = 'rgba(226, 232, 240, 0.42)';
    lCtx.lineWidth = 2;
    lCtx.strokeRect(rackX, rackY, rackW, rackH);

    // Inner rail guides
    lCtx.strokeStyle = 'rgba(226, 232, 240, 0.14)';
    lCtx.lineWidth = 1.2;
    lCtx.strokeRect(rackX + 22, rackY + 22, rackW - 44, rackH - 44);

    // 7 Modular Server / Compute Blades
    const bladeCount = 7;
    const bladeGap = 14;
    const innerTop = rackY + 42;
    const innerH = rackH - 84;
    const bladeH = (innerH - bladeGap * (bladeCount - 1)) / bladeCount;

    for (let i = 0; i < bladeCount; i++) {
      const by = innerTop + i * (bladeH + bladeGap);
      const bx = rackX + 42;
      const bw = rackW - 84;

      // Blade fill
      lCtx.fillStyle = i === 2 ? 'rgba(56, 189, 248, 0.08)' : 'rgba(255, 255, 255, 0.02)';
      lCtx.fillRect(bx, by, bw, bladeH);

      // Blade wireframe outline
      lCtx.strokeStyle = i === 2 ? 'rgba(56, 189, 248, 0.55)' : 'rgba(226, 232, 240, 0.24)';
      lCtx.lineWidth = 1.4;
      lCtx.strokeRect(bx, by, bw, bladeH);

      // Ventilation slots on left side of blade
      lCtx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      lCtx.lineWidth = 1.4;
      for (let v = 0; v < 8; v++) {
        const vx = bx + 20 + v * 14;
        lCtx.beginPath();
        lCtx.moveTo(vx, by + 16);
        lCtx.lineTo(vx, by + bladeH - 16);
        lCtx.stroke();
      }

      // Live pulsing telemetry bar inside each blade
      const pulse = 0.45 + 0.45 * Math.sin(timeSec * 2.1 + i * 0.9);
      const barW = 110 + Math.sin(timeSec * 1.1 + i * 1.7) * 55;
      lCtx.fillStyle = 'rgba(255, 255, 255, 0.07)';
      lCtx.fillRect(bx + 158, by + bladeH / 2 - 4, 210, 8);
      lCtx.fillStyle = i === 2 ? `rgba(56, 189, 248, ${0.55 + pulse * 0.4})` : `rgba(226, 232, 240, ${0.25 + pulse * 0.35})`;
      lCtx.fillRect(bx + 158, by + bladeH / 2 - 4, Math.max(36, barW), 8);

      // Status LED dot on right
      lCtx.beginPath();
      lCtx.arc(bx + bw - 26, by + bladeH / 2, 4.5, 0, Math.PI * 2);
      lCtx.fillStyle =
        i % 2 === 0
          ? `rgba(56, 189, 248, ${0.4 + 0.6 * pulse})`
          : `rgba(248, 250, 252, ${0.35 + 0.5 * pulse})`;
      lCtx.fill();
    }

    // Precision geometric VL Monogram Wireframe watermark overlaid softly
    lCtx.save();
    lCtx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    lCtx.lineWidth = 1.5;
    lCtx.beginPath();
    lCtx.arc(w / 2, rackY + rackH / 2, 235, 0, Math.PI * 2);
    lCtx.stroke();
    lCtx.setLineDash([6, 8]);
    lCtx.beginPath();
    lCtx.arc(w / 2, rackY + rackH / 2, 275, 0, Math.PI * 2);
    lCtx.stroke();
    lCtx.setLineDash([]);
    lCtx.restore();

    // Subtle moving optical scan line
    const scanY = rackY + ((timeSec * 52) % rackH);
    const scanGrad = lCtx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
    scanGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    scanGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.14)');
    scanGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    lCtx.fillStyle = scanGrad;
    lCtx.fillRect(rackX + 2, scanY - 30, rackW - 4, 60);

    // Bottom minimalist brand schematic footer
    lCtx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    lCtx.lineWidth = 1;
    lCtx.beginPath();
    lCtx.moveTo(84, h - 134);
    lCtx.lineTo(w - 84, h - 134);
    lCtx.stroke();

    lCtx.font = '600 28px "Space Grotesk", system-ui, sans-serif';
    lCtx.fillStyle = 'rgba(248, 250, 252, 0.88)';
    lCtx.textAlign = 'left';
    lCtx.fillText('VL TECH', 84, h - 88);

    lCtx.font = '400 17px "Inter", system-ui, sans-serif';
    lCtx.fillStyle = 'rgba(161, 161, 170, 0.65)';
    lCtx.textAlign = 'right';
    lCtx.fillText('DIGITAL SYSTEMS & ENGINEERING', w - 84, h - 88);

    leftTexture.needsUpdate = true;
  }

  /* ========================================================================
     7. ASSEMBLE THE 3D FRAMED DISPLAY PIECE
     ======================================================================== */
  const plaqueGroup = new THREE.Group();
  scene.add(plaqueGroup);

  const FRAME_W = 7.4;
  const FRAME_H = 4.9;
  const BORDER = 0.42;
  const DEPTH = 0.42;
  const INNER_W = FRAME_W - BORDER * 2;
  const INNER_H = FRAME_H - BORDER * 2;

  const { map: frameMap, bumpMap: frameBump } = createBlackFrameTextures();
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x16171c,
    map: frameMap,
    bumpMap: frameBump,
    bumpScale: 0.015,
    roughness: 0.46,
    metalness: 0.18,
  });

  // Outer Frame: 4 thick beveled rails
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(FRAME_W, BORDER, DEPTH), frameMat);
  topRail.position.set(0, FRAME_H / 2 - BORDER / 2, 0.06);
  topRail.castShadow = true;
  topRail.receiveShadow = true;
  plaqueGroup.add(topRail);

  const bottomRail = new THREE.Mesh(new THREE.BoxGeometry(FRAME_W, BORDER, DEPTH), frameMat);
  bottomRail.position.set(0, -FRAME_H / 2 + BORDER / 2, 0.06);
  bottomRail.castShadow = true;
  bottomRail.receiveShadow = true;
  plaqueGroup.add(bottomRail);

  const leftRail = new THREE.Mesh(new THREE.BoxGeometry(BORDER, INNER_H, DEPTH), frameMat);
  leftRail.position.set(-FRAME_W / 2 + BORDER / 2, 0, 0.06);
  leftRail.castShadow = true;
  leftRail.receiveShadow = true;
  plaqueGroup.add(leftRail);

  const rightRail = new THREE.Mesh(new THREE.BoxGeometry(BORDER, INNER_H, DEPTH), frameMat);
  rightRail.position.set(FRAME_W / 2 - BORDER / 2, 0, 0.06);
  rightRail.castShadow = true;
  rightRail.receiveShadow = true;
  plaqueGroup.add(rightRail);

  // Subtle recessed inner chamfer lip inside the black frame
  const lipMat = new THREE.MeshStandardMaterial({
    color: 0x0b0c10,
    roughness: 0.55,
    metalness: 0.25,
  });
  const addInnerLip = (w, h, x, y) => {
    const lip = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), lipMat);
    lip.position.set(x, y, 0.14);
    plaqueGroup.add(lip);
  };
  addInnerLip(INNER_W + 0.04, 0.04, 0, INNER_H / 2);
  addInnerLip(INNER_W + 0.04, 0.04, 0, -INNER_H / 2);
  addInnerLip(0.04, INNER_H, -INNER_W / 2, 0);
  addInnerLip(0.04, INNER_H, INNER_W / 2, 0);

  // Solid backing board behind the cutouts
  const backingMesh = new THREE.Mesh(
    new THREE.BoxGeometry(INNER_W + 0.1, INNER_H + 0.1, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x090a0d, roughness: 0.9 })
  );
  backingMesh.position.set(0, 0, -0.14);
  backingMesh.castShadow = true;
  plaqueGroup.add(backingMesh);

  // Archival Matte Passe-Partout with 3 real rectangular cutout holes (Shape + Path holes!)
  const LEFT_WIN = { x: -1.32, y: 0.0, w: 3.16, h: 3.2 };
  const RIGHT_TOP_WIN = { x: 1.72, y: 0.57, w: 2.34, h: 2.06 };
  const RIGHT_BOT_WIN = { x: 1.72, y: -1.14, w: 2.34, h: 0.92 };

  const matShape = new THREE.Shape();
  matShape.moveTo(-INNER_W / 2, -INNER_H / 2);
  matShape.lineTo(INNER_W / 2, -INNER_H / 2);
  matShape.lineTo(INNER_W / 2, INNER_H / 2);
  matShape.lineTo(-INNER_W / 2, INNER_H / 2);
  matShape.closePath();

  const addHole = (win) => {
    const hole = new THREE.Path();
    hole.moveTo(win.x - win.w / 2, win.y - win.h / 2);
    hole.lineTo(win.x + win.w / 2, win.y - win.h / 2);
    hole.lineTo(win.x + win.w / 2, win.y + win.h / 2);
    hole.lineTo(win.x - win.w / 2, win.y + win.h / 2);
    hole.closePath();
    matShape.holes.push(hole);
  };
  addHole(LEFT_WIN);
  addHole(RIGHT_TOP_WIN);
  addHole(RIGHT_BOT_WIN);

  const matGeo = new THREE.ExtrudeGeometry(matShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  const matBoardMaterial = new THREE.MeshStandardMaterial({
    color: 0x101217,
    roughness: 0.92,
    metalness: 0.04,
  });
  const matBoardMesh = new THREE.Mesh(matGeo, matBoardMaterial);
  matBoardMesh.position.set(0, 0, -0.02);
  matBoardMesh.castShadow = true;
  matBoardMesh.receiveShadow = true;
  plaqueGroup.add(matBoardMesh);

  // Crisp archival white/silver bevel trim borders inside each mat window opening
  const bevelTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd4d8df,
    roughness: 0.55,
    metalness: 0.2,
  });
  const addBevelTrim = (win) => {
    const t = 0.022;
    const z = 0.032;
    const pieces = [
      [win.w + t * 2, t, win.x, win.y + win.h / 2 + t / 2],
      [win.w + t * 2, t, win.x, win.y - win.h / 2 - t / 2],
      [t, win.h, win.x - win.w / 2 - t / 2, win.y],
      [t, win.h, win.x + win.w / 2 + t / 2, win.y],
    ];
    pieces.forEach(([pw, ph, px, py]) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, 0.028), bevelTrimMat);
      strip.position.set(px, py, z);
      plaqueGroup.add(strip);
    });
  };
  addBevelTrim(LEFT_WIN);
  addBevelTrim(RIGHT_TOP_WIN);
  addBevelTrim(RIGHT_BOT_WIN);

  // 1) Left Minimalist VL Tech Display Plane
  const leftDisplayMat = new THREE.MeshStandardMaterial({
    map: leftTexture,
    roughness: 0.34,
    metalness: 0.16,
    emissive: new THREE.Color(0x0c1a2a),
    emissiveMap: leftTexture,
    emissiveIntensity: 0.32,
  });
  const leftDisplayMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(LEFT_WIN.w + 0.06, LEFT_WIN.h + 0.06),
    leftDisplayMat
  );
  leftDisplayMesh.position.set(LEFT_WIN.x, LEFT_WIN.y, -0.045);
  leftDisplayMesh.receiveShadow = true;
  plaqueGroup.add(leftDisplayMesh);

  // 2) Right-Top Brushed Metal Signature Plaque ("Created by" + "VL Tech" script)
  const brushedBumpTop = createBrushedBumpMap(512, 512);
  const rightTopMat = new THREE.MeshStandardMaterial({
    map: sigTexture,
    bumpMap: brushedBumpTop,
    bumpScale: 0.008,
    metalness: 0.86,
    roughness: 0.27,
    envMapIntensity: 1.25,
  });
  const rightTopMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(RIGHT_TOP_WIN.w + 0.06, RIGHT_TOP_WIN.h + 0.06),
    rightTopMat
  );
  rightTopMesh.position.set(RIGHT_TOP_WIN.x, RIGHT_TOP_WIN.y, -0.038);
  rightTopMesh.receiveShadow = true;
  plaqueGroup.add(rightTopMesh);

  // 3) Right-Bottom Brushed Metal Nameplate Plaque ("VL Tech")
  const brushedBumpBot = createBrushedBumpMap(512, 256);
  const rightBotMat = new THREE.MeshStandardMaterial({
    map: lowerPlateTex,
    bumpMap: brushedBumpBot,
    bumpScale: 0.008,
    metalness: 0.88,
    roughness: 0.24,
    envMapIntensity: 1.3,
  });
  const rightBotMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(RIGHT_BOT_WIN.w + 0.06, RIGHT_BOT_WIN.h + 0.06),
    rightBotMat
  );
  rightBotMesh.position.set(RIGHT_BOT_WIN.x, RIGHT_BOT_WIN.y, -0.038);
  rightBotMesh.receiveShadow = true;
  plaqueGroup.add(rightBotMesh);

  // Tiny machined metallic corner rivets on lower nameplate
  const rivetMat = new THREE.MeshStandardMaterial({
    color: 0xd4dae2,
    metalness: 0.95,
    roughness: 0.18,
  });
  const rivetGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.02, 16);
  const rivetOffsets = [
    [-RIGHT_BOT_WIN.w / 2 + 0.13, RIGHT_BOT_WIN.h / 2 - 0.13],
    [RIGHT_BOT_WIN.w / 2 - 0.13, RIGHT_BOT_WIN.h / 2 - 0.13],
    [-RIGHT_BOT_WIN.w / 2 + 0.13, -RIGHT_BOT_WIN.h / 2 + 0.13],
    [RIGHT_BOT_WIN.w / 2 - 0.13, -RIGHT_BOT_WIN.h / 2 + 0.13],
  ];
  rivetOffsets.forEach(([ox, oy]) => {
    const rivet = new THREE.Mesh(rivetGeo, rivetMat);
    rivet.rotation.x = Math.PI / 2;
    rivet.position.set(RIGHT_BOT_WIN.x + ox, RIGHT_BOT_WIN.y + oy, -0.028);
    plaqueGroup.add(rivet);
  });

  // 4) Museum Anti-Reflective Glass Cover
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.13,
    roughness: 0.05,
    metalness: 0.08,
    reflectivity: 0.96,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.55,
    depthWrite: false,
  });
  const glassMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(INNER_W, INNER_H),
    glassMat
  );
  glassMesh.position.set(0, 0, 0.16);
  plaqueGroup.add(glassMesh);

  /* ========================================================================
     8. INTERACTIVE PARALLAX, DRAG INSPECT, ZOOM & UI CONTROLS
     ======================================================================== */
  let pointerNormX = 0;
  let pointerNormY = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragRotY = 0;
  let dragRotX = 0;
  let targetRotY = -0.06;
  let targetRotX = 0.02;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  stageEl.addEventListener('pointerdown', (e) => {
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragRotY = targetRotY;
    dragRotX = targetRotX;
    stageEl.setPointerCapture(e.pointerId);
  });

  stageEl.addEventListener('pointermove', (e) => {
    const rect = stageEl.getBoundingClientRect();
    pointerNormX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    pointerNormY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;

    if (isDragging) {
      const dx = (e.clientX - dragStartX) / Math.max(240, rect.width);
      const dy = (e.clientY - dragStartY) / Math.max(240, rect.height);
      targetRotY = clamp(dragRotY + dx * 1.65, -0.78, 0.78);
      targetRotX = clamp(dragRotX + dy * 1.1, -0.45, 0.45);
    }
  });

  const endDrag = () => {
    isDragging = false;
  };
  stageEl.addEventListener('pointerup', endDrag);
  stageEl.addEventListener('pointercancel', endDrag);

  stageEl.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      targetCameraZ = clamp(targetCameraZ + e.deltaY * 0.004, 5.4, 15.5);
    },
    { passive: false }
  );

  // Lighting Presets (frozen allowlist)
  const lightPresets = Object.freeze({
    gallery: {
      keyColor: 0xfffaf2,
      keyIntensity: 28,
      rimColor: 0xcbe4ff,
      rimIntensity: 1.25,
      specColor: 0xffffff,
      specIntensity: 7.5,
      bg: 0x07080a,
    },
    warm: {
      keyColor: 0xffd7a8,
      keyIntensity: 32,
      rimColor: 0xffb36b,
      rimIntensity: 1.35,
      specColor: 0xffe8c8,
      specIntensity: 8.5,
      bg: 0x0a0807,
    },
    obsidian: {
      keyColor: 0xd9f2ff,
      keyIntensity: 26,
      rimColor: 0x38bdf8,
      rimIntensity: 2.1,
      specColor: 0x7dd3fc,
      specIntensity: 8.2,
      bg: 0x05080d,
    },
  });

  const presetButtons = document.querySelectorAll('[data-light-preset]');
  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-light-preset');
      if (!key || !Object.prototype.hasOwnProperty.call(lightPresets, key)) return;
      const preset = lightPresets[key];

      presetButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      keyLight.color.setHex(preset.keyColor);
      keyLight.intensity = preset.keyIntensity;
      rimLight.color.setHex(preset.rimColor);
      rimLight.intensity = preset.rimIntensity;
      rovingSpecLight.color.setHex(preset.specColor);
      rovingSpecLight.intensity = preset.specIntensity;
      scene.background.setHex(preset.bg);
      scene.fog.color.setHex(preset.bg);
    });
  });

  // Replay Calligraphic Signature Button
  const replayBtn = document.getElementById('btn-replay-sig');
  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      signatureProgress = 0;
      signatureAnimating = true;
    });
  }

  // Toggle Museum Glass Reflection
  const glassBtn = document.getElementById('btn-toggle-glass');
  if (glassBtn) {
    glassBtn.addEventListener('click', () => {
      glassMesh.visible = !glassMesh.visible;
      glassBtn.classList.toggle('is-active', glassMesh.visible);
      glassBtn.setAttribute('aria-pressed', String(glassMesh.visible));
    });
  }

  // Reset View Button
  const resetBtn = document.getElementById('btn-reset-view');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      targetRotY = -0.06;
      targetRotX = 0.02;
      targetCameraZ = baseCameraZ;
    });
  }

  // Responsive Resize Handler
  window.addEventListener('resize', () => {
    const w = stageEl.clientWidth;
    const h = Math.max(1, stageEl.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    baseCameraZ = computeIdealCameraZ();
    if (!isDragging) {
      targetCameraZ = baseCameraZ;
    }
  });

  /* ========================================================================
     9. RENDER LOOP (LIVE SIGNATURE DRAW-ON + TECH DISPLAY + SPECULAR SWEEP)
     ======================================================================== */
  const clock = new THREE.Clock();
  let lastLeftDraw = -1;

  // Initial crisp render of textures after fonts settle
  const startExperience = () => {
    renderLeftTechDisplay(0);
    renderLowerNameplate();
    renderSignaturePlaque(1);
    if (loaderEl) {
      loaderEl.classList.add('is-hidden');
      window.setTimeout(() => {
        loaderEl.style.display = 'none';
      }, 520);
    }
  };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(startExperience);
  } else {
    startExperience();
  }

  function animate() {
    window.requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    // Progressive hand-written signature reveal (2.1s draw-on)
    if (signatureAnimating) {
      signatureProgress = Math.min(1, signatureProgress + dt * 0.48);
      renderSignaturePlaque(signatureProgress);
      if (signatureProgress >= 1) {
        signatureAnimating = false;
      }
    }

    // Update left minimalist VL Tech schematic subtly at ~24fps
    if (elapsed - lastLeftDraw > 0.042) {
      renderLeftTechDisplay(elapsed);
      lastLeftDraw = elapsed;
    }

    // Smooth parallax tilt combined with drag inspection
    const hoverYaw = isDragging ? 0 : pointerNormX * 0.18;
    const hoverPitch = isDragging ? 0 : pointerNormY * 0.11;

    plaqueGroup.rotation.y += (targetRotY + hoverYaw - plaqueGroup.rotation.y) * 0.075;
    plaqueGroup.rotation.x += (targetRotX + hoverPitch - plaqueGroup.rotation.x) * 0.075;

    // Gentle floating gallery micro-motion
    plaqueGroup.position.y = Math.sin(elapsed * 0.8) * 0.025;

    // Smooth camera zoom damping
    camera.position.z += (targetCameraZ - camera.position.z) * 0.08;

    // Sweep roving specular highlight across the brushed metal plaques & museum glass
    const targetLightX = pointerNormX * 3.8 + Math.sin(elapsed * 0.65) * 0.45;
    const targetLightY = -pointerNormY * 2.4 + 1.2;
    rovingSpecLight.position.x += (targetLightX - rovingSpecLight.position.x) * 0.08;
    rovingSpecLight.position.y += (targetLightY - rovingSpecLight.position.y) * 0.08;

    renderer.render(scene, camera);
  }

  animate();
})();
