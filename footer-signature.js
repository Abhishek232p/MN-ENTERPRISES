/* MN Enterprises — Footer Signature Animation: "THE JAISWAL LEGACY"
 * Self-contained Three.js GPU-accelerated particle & reflective micro-sphere experience.
 * Scoped strictly to #legacyFooter. Respects prefers-reduced-motion and pauses offscreen.
 */
(() => {
  'use strict';

  const footer = document.getElementById('legacyFooter');
  const stage = document.getElementById('legacyStage');
  const canvas = document.getElementById('legacyCanvas');
  const fallback = document.getElementById('legacyFallback');
  if (!footer || !stage || !canvas) return;

  const THREE = window.MNE_THREE;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function showStaticFallback() {
    stage.classList.add('legacy-is-fallback');
    if (fallback) fallback.removeAttribute('aria-hidden');
  }

  // Verify WebGL availability gracefully before initializing Three.js.
  function hasWebGL() {
    if (!THREE) return false;
    try {
      const test = document.createElement('canvas');
      return !!(
        window.WebGLRenderingContext &&
        (test.getContext('webgl2') || test.getContext('webgl') || test.getContext('experimental-webgl'))
      );
    } catch {
      return false;
    }
  }

  if (!hasWebGL()) {
    showStaticFallback();
    return;
  }

  // Deterministic PRNG so every visit renders a harmonious curated composition.
  let seed = 20261224;
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function randRange(a, b) {
    return a + (b - a) * rand();
  }
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  // Build a procedural studio softbox equirectangular reflection texture for physical spheres.
  function createStudioEnvTexture(renderer) {
    const w = 512;
    const h = 256;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    // Deep charcoal studio dome base
    const base = ctx.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0.0, '#1e2326');
    base.addColorStop(0.32, '#101417');
    base.addColorStop(0.55, '#07090a');
    base.addColorStop(1.0, '#040506');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    // Warm champagne overhead key softbox
    const g1 = ctx.createRadialGradient(w * 0.28, h * 0.24, 4, w * 0.28, h * 0.24, 120);
    g1.addColorStop(0.0, 'rgba(255, 244, 222, 0.98)');
    g1.addColorStop(0.28, 'rgba(228, 198, 146, 0.55)');
    g1.addColorStop(1.0, 'rgba(228, 198, 146, 0.0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    // Crisp cool silver strip light (right side)
    const g2 = ctx.createRadialGradient(w * 0.78, h * 0.36, 4, w * 0.78, h * 0.36, 105);
    g2.addColorStop(0.0, 'rgba(240, 247, 255, 0.95)');
    g2.addColorStop(0.32, 'rgba(176, 194, 210, 0.45)');
    g2.addColorStop(1.0, 'rgba(176, 194, 210, 0.0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    // Soft pearl horizon bounce
    const g3 = ctx.createLinearGradient(0, h * 0.46, 0, h * 0.6);
    g3.addColorStop(0.0, 'rgba(222, 210, 194, 0.0)');
    g3.addColorStop(0.5, 'rgba(222, 210, 194, 0.22)');
    g3.addColorStop(1.0, 'rgba(222, 210, 194, 0.0)');
    ctx.fillStyle = g3;
    ctx.fillRect(0, h * 0.46, w, h * 0.14);

    // Subtle secondary rim accent
    const g4 = ctx.createRadialGradient(w * 0.52, h * 0.78, 4, w * 0.52, h * 0.78, 90);
    g4.addColorStop(0.0, 'rgba(195, 210, 196, 0.28)');
    g4.addColorStop(1.0, 'rgba(195, 210, 196, 0.0)');
    ctx.fillStyle = g4;
    ctx.fillRect(0, 0, w, h);

    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envRT = pmrem.fromEquirectangular(tex);
    tex.dispose();
    pmrem.dispose();
    return envRT;
  }

  // Render "THE JAISWAL LEGACY" glyph-by-glyph onto an offscreen canvas to compute
  // letter indices, 2-pass chamfer bevel depth, and exact 3D surface normals.
  function sampleTypography(isMobile) {
    const cw = isMobile ? 960 : 1480;
    const ch = isMobile ? 460 : 540;
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext('2d', { willReadFrequently: true });

    const lines = [
      { text: 'THE JAISWAL', track: isMobile ? 0.105 : 0.115, scale: 1.0 },
      { text: 'LEGACY', track: isMobile ? 0.215 : 0.245, scale: 1.08 },
    ];

    const maxLineW = cw * (isMobile ? 0.90 : 0.89);
    const fontFamily = '"Bodoni MT", "Didot", "Baskerville", "Palatino Linotype", "Georgia", "Times New Roman", serif';
    let fontSize = isMobile ? 112 : 168;

    function measureTracked(lineText, fSize, track) {
      ctx.font = `700 ${fSize}px ${fontFamily}`;
      const letterSpace = fSize * track;
      let total = 0;
      const glyphs = [];
      for (let i = 0; i < lineText.length; i++) {
        const chStr = lineText[i];
        const w = ctx.measureText(chStr).width;
        glyphs.push({ ch: chStr, w });
        total += w + (i < lineText.length - 1 ? letterSpace : 0);
      }
      return { total, glyphs, letterSpace };
    }

    // Fit widest line cleanly within maxLineW with generous breathing margins.
    let topMeasure = measureTracked(lines[0].text, fontSize, lines[0].track);
    if (topMeasure.total > maxLineW) {
      fontSize = Math.floor(fontSize * (maxLineW / topMeasure.total));
      topMeasure = measureTracked(lines[0].text, fontSize, lines[0].track);
    }
    const bottomFontSize = Math.round(fontSize * lines[1].scale);
    let botMeasure = measureTracked(lines[1].text, bottomFontSize, lines[1].track);
    if (botMeasure.total > maxLineW * 0.92) {
      const adj = (maxLineW * 0.92) / botMeasure.total;
      botMeasure = measureTracked(lines[1].text, Math.round(bottomFontSize * adj), lines[1].track);
    }

    const rowData = [
      { m: topMeasure, fSize: fontSize, y: ch * (isMobile ? 0.36 : 0.37) },
      { m: botMeasure, fSize: Math.round(bottomFontSize * Math.min(1, (maxLineW * 0.92) / (measureTracked(lines[1].text, bottomFontSize, lines[1].track).total || 1))), y: ch * (isMobile ? 0.72 : 0.74) },
    ];

    // Draw alpha buffer & separate letter-index ownership buffer (1-indexed; 0 = empty).
    const letterIdxMap = new Uint8Array(cw * ch);
    const alphaBuf = new Uint8Array(cw * ch);

    const tmpC = document.createElement('canvas');
    tmpC.width = cw;
    tmpC.height = ch;
    const tmpCtx = tmpC.getContext('2d', { willReadFrequently: true });

    let runningLetter = 0;
    const letterCenters = [];

    ctx.clearRect(0, 0, cw, ch);

    rowData.forEach((row) => {
      const { m, fSize, y } = row;
      let cursorX = (cw - m.total) * 0.5;
      m.glyphs.forEach((g) => {
        if (g.ch !== ' ') {
          runningLetter++;
          const lid = runningLetter;
          tmpCtx.clearRect(0, 0, cw, ch);
          tmpCtx.font = `700 ${fSize}px ${fontFamily}`;
          tmpCtx.textBaseline = 'middle';
          tmpCtx.textAlign = 'left';
          tmpCtx.fillStyle = '#fff';
          tmpCtx.fillText(g.ch, cursorX, y);

          // Composite onto main alpha buffer
          ctx.drawImage(tmpC, 0, 0);

          // Tight scan box for letter ownership
          const bx0 = Math.max(0, Math.floor(cursorX - fSize * 0.18));
          const bx1 = Math.min(cw - 1, Math.ceil(cursorX + g.w + fSize * 0.18));
          const by0 = Math.max(0, Math.floor(y - fSize * 0.72));
          const by1 = Math.min(ch - 1, Math.ceil(y + fSize * 0.72));
          const patch = tmpCtx.getImageData(bx0, by0, bx1 - bx0 + 1, by1 - by0 + 1).data;
          const pw = bx1 - bx0 + 1;
          for (let py = by0; py <= by1; py++) {
            const rowOff = py * cw;
            const pRowOff = (py - by0) * pw;
            for (let px = bx0; px <= bx1; px++) {
              const a = patch[(pRowOff + (px - bx0)) * 4 + 3];
              if (a > alphaBuf[rowOff + px]) {
                alphaBuf[rowOff + px] = a;
                letterIdxMap[rowOff + px] = lid;
              }
            }
          }
          letterCenters.push({ id: lid, x: cursorX + g.w * 0.5, y });
        }
        cursorX += g.w + m.letterSpace;
      });
    });

    const totalLetters = runningLetter;

    // 2-pass chamfer distance transform for realistic chiseled 3D bevel relief.
    const dist = new Float32Array(cw * ch);
    const INF = 1e6;
    for (let i = 0; i < cw * ch; i++) {
      dist[i] = alphaBuf[i] > 115 ? INF : 0;
    }
    const DIAG = 1.4142135;
    for (let y = 1; y < ch - 1; y++) {
      const r = y * cw;
      for (let x = 1; x < cw - 1; x++) {
        const idx = r + x;
        let d = dist[idx];
        if (d === 0) continue;
        d = Math.min(d, dist[idx - 1] + 1, dist[idx - cw] + 1, dist[idx - cw - 1] + DIAG, dist[idx - cw + 1] + DIAG);
        dist[idx] = d;
      }
    }
    for (let y = ch - 2; y >= 1; y--) {
      const r = y * cw;
      for (let x = cw - 2; x >= 1; x--) {
        const idx = r + x;
        let d = dist[idx];
        if (d === 0) continue;
        d = Math.min(d, dist[idx + 1] + 1, dist[idx + cw] + 1, dist[idx + cw + 1] + DIAG, dist[idx + cw - 1] + DIAG);
        dist[idx] = d;
      }
    }

    const bevelMax = Math.max(4.5, fontSize * 0.085);

    // 2. Collect interior & crisp edge pixel pools (stratified sub-sampling).
    const interior = [];
    const edges = [];
    const stride = 2;
    let minX = cw, maxX = 0, minY = ch, maxY = 0;

    for (let y = 2; y < ch - 2; y += stride) {
      const r = y * cw;
      for (let x = 2; x < cw - 2; x += stride) {
        const idx = r + x;
        const a = alphaBuf[idx];
        if (a < 108) continue;
        const lid = letterIdxMap[idx];
        if (lid === 0) continue;

        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;

        const dRaw = dist[idx];
        const b = clamp(dRaw / bevelMax, 0, 1);
        const entry = (y << 12) | x; // compact coordinate packing (cw < 4096)
        if (b < 0.34) {
          edges.push(entry);
        } else {
          interior.push(entry);
        }
      }
    }

    // 1px silhouette pass to keep delicate Bodoni/Didot serifs razor sharp.
    for (let y = 2; y < ch - 2; y += 1) {
      const r = y * cw;
      for (let x = 2; x < cw - 2; x += 1) {
        const idx = r + x;
        if (alphaBuf[idx] < 120 || letterIdxMap[idx] === 0) continue;
        const dRaw = dist[idx];
        if (dRaw > 0.35 && dRaw < 2.5) {
          edges.push((y << 12) | x);
        }
      }
    }

    function getBevel(px, py) {
      const idx = py * cw + px;
      const d = clamp(dist[idx] / bevelMax, 0, 1);
      // Rounded chiseled crown curve
      return Math.pow(Math.sin(d * Math.PI * 0.5), 0.72);
    }

    function getNormal(px, py) {
      const ix = clamp(px, 1, cw - 2);
      const iy = clamp(py, 1, ch - 2);
      const hl = getBevel(ix - 1, iy);
      const hr = getBevel(ix + 1, iy);
      const hu = getBevel(ix, iy - 1);
      const hd = getBevel(ix, iy + 1);
      let nx = (hl - hr) * 2.8;
      let ny = (hd - hu) * 2.8; // flip canvas y -> world y
      let nz = 0.68;
      const len = Math.hypot(nx, ny, nz) || 1;
      return [nx / len, ny / len, nz / len];
    }

    return {
      cw, ch,
      minX, maxX, minY, maxY,
      interior,
      edges,
      alphaBuf,
      letterIdxMap,
      totalLetters,
      letterCenters,
      getBevel,
      getNormal,
      fontSize,
    };
  }

  // Create particle scene & custom GLSL shader material.
  let renderer, scene, camera, envRT, points, pointGeo, pointMat, sphereMesh, sphereMat;
  let animId = null;
  let isVisible = false;
  let hasStartedFormation = false;
  let formationClock = 0;
  let lastTimestamp = 0;
  let disposed = false;

  // Physics arrays
  let particleCount = 0;
  let homeX, homeY, homeZ;
  let dispX, dispY, dispZ;
  let velX, velY, velZ;
  let scatArr;
  let pSeedArr;
  let pMagArr;
  let pTypeArr;
  let sphereData = [];
  let sphereDummy;

  // Smoothed pointer & camera state
  const pointer = {
    active: false,
    x: 0, y: 0,          // world z=0 target
    sx: 0, sy: 0,        // smoothed world z=0
    vx: 0, vy: 0,        // world velocity
    ndcX: 0, ndcY: 0,    // normalized -1..1 for subtle camera parallax
    sNdcX: 0, sNdcY: 0,
    isTouch: false,
  };

  let worldWidth = 10;
  let worldHeight = 4.2;
  let cameraZ = 8.4;
  let currentModeKey = '';

  const VERTEX_SHADER = /* glsl */ `
    attribute vec3 aStartPos;
    attribute vec3 aArcVec;
    attribute vec3 aDisp;
    attribute vec3 aNormal;
    attribute vec3 aColor;
    attribute float aSize;
    attribute float aSeed;
    attribute float aType;
    attribute float aLetter;
    attribute float aScat;
    attribute float aBevel;

    uniform float uTime;
    uniform float uFormTime;
    uniform float uPixelRatio;
    uniform float uTotalLetters;
    uniform vec3 uPointer;
    uniform float uPointerActive;
    uniform float uStatic;

    varying vec3 vColor;
    varying vec3 vNormal;
    varying float vType;
    varying float vSeed;
    varying float vScat;
    varying float vBevel;
    varying float vCoalesce;
    varying float vGlint;
    varying float vAlpha;
    varying float vDepthFade;
    varying float vDistToPtr;

    float easeOutQuart(float t) {
      float inv = 1.0 - t;
      return 1.0 - inv * inv * inv * inv;
    }

    float easeInOutSine(float t) {
      return 0.5 - 0.5 * cos(t * 3.14159265);
    }

    void main() {
      bool isAmbient = aType > 5.5;

      // Sequential left-to-right letter assembly timing (distinct crisp wave!)
      float delay = isAmbient ? 0.0 : (aLetter * 0.215 + aSeed * 0.22);
      float dur = isAmbient ? 1.0 : (0.92 + aSeed * 0.48);
      float rawT = uStatic > 0.5 ? 1.0 : clamp((uFormTime - delay) / dur, 0.0, 1.0);
      float easedT = easeOutQuart(rawT);
      float coalesce = isAmbient ? 1.0 : smoothstep(0.65, 1.0, rawT);

      // Gentle pre-formation orbital float
      float floatAmp = (1.0 - easedT) * (0.42 + aSeed * 0.48);
      float phase = uTime * (0.40 + aSeed * 0.25) + aSeed * 43.7;
      vec3 drift = vec3(
        sin(phase * 0.91 + aStartPos.y * 0.6) * 0.28,
        cos(phase * 0.77 + aStartPos.x * 0.5) * 0.22,
        sin(phase * 0.63 + aStartPos.x * 0.4) * 0.30
      ) * floatAmp;

      // Curved swirl trajectory from constellation start to exact beveled letter home
      float arcLift = sin(rawT * 3.14159265);
      float swirlAng = (1.0 - easedT) * (aSeed * 2.0 - 1.0) * 1.15;
      float cs = cos(swirlAng), sn = sin(swirlAng);
      vec2 arcRot = mat2(cs, -sn, sn, cs) * aArcVec.xy;
      vec3 curvedArc = vec3(arcRot, aArcVec.z) * arcLift;

      // Post-formation whisper-quiet breathing & floating micro-motion
      vec3 idleBreath = vec3(0.0);
      if (isAmbient) {
        float ap = uTime * (0.20 + aSeed * 0.16) + aSeed * 62.8;
        idleBreath = vec3(
          sin(ap * 0.8 + aStartPos.y * 0.5) * 0.36,
          cos(ap * 0.64 + aStartPos.x * 0.4) * 0.26,
          sin(ap * 0.5 + aStartPos.z * 0.8) * 0.22
        );
      } else {
        float bp = uTime * 0.55 + aSeed * 29.1;
        idleBreath = vec3(
          sin(bp + position.y * 1.1) * 0.0035,
          cos(bp * 0.85 + position.x * 0.9) * 0.0035,
          sin(bp * 0.7 + position.x * 0.5) * 0.007
        ) * coalesce;
      }

      // Scattered organic buoyancy wobble when cursor breaks letters apart
      float sp = uTime * (1.45 + aSeed * 1.25) + aSeed * 19.3;
      vec3 scatFloat = vec3(
        sin(sp * 1.05) * 0.04,
        cos(sp * 0.88) * 0.04,
        sin(sp * 0.71) * 0.055
      ) * aScat;

      vec3 pos = mix(aStartPos + drift, position, easedT) + curvedArc + idleBreath + aDisp + scatFloat;

      // Traveling gallery softbox sheen sweeping diagonally across formed typography
      float sweepPos = mod(uTime * 0.46, 4.2) - 1.5;
      float diag = (position.x * 0.095 + position.y * 0.14 + 0.55);
      float galleryWave = exp(-pow((diag - sweepPos) * 4.8, 2.0)) * coalesce * (1.0 - aScat * 0.85);

      // Subtle lock-in sheen pulse right as each letter completes formation
      float lockPulse = smoothstep(0.76, 0.90, rawT) * (1.0 - smoothstep(0.90, 1.0, rawT));
      float glint = isAmbient ? 0.0 : clamp(galleryWave * 0.55 + lockPulse * 0.65, 0.0, 0.95);

      vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPos;

      float distToCam = max(-mvPos.z, 1.5);
      float persp = 8.4 / distToCam;

      // Solid sculptural fusion when formed; delicate separated droplets when disintegrated
      float formScale = mix(0.68, 1.0, easeInOutSine(rawT));
      float scatScale = isAmbient ? (1.0 + aScat * 0.10) : (1.0 - aScat * 0.28);
      float twinkle = isAmbient ? (0.76 + 0.24 * sin(uTime * (0.9 + aSeed) + aSeed * 40.0)) : 1.0;

      gl_PointSize = clamp(aSize * uPixelRatio * persp * formScale * scatScale * twinkle, 1.15, 28.0);

      // Pass varyings
      vColor = aColor;
      vNormal = normalize(normalMatrix * aNormal);
      vType = aType;
      vSeed = aSeed;
      vScat = aScat;
      vBevel = aBevel;
      vCoalesce = coalesce;
      vGlint = glint;
      vDistToPtr = length(pos.xy - uPointer.xy) * uPointerActive + (1.0 - uPointerActive) * 99.0;

      // Depth-based atmospheric dimming so far ambient motes stay whisper quiet
      vDepthFade = clamp(smoothstep(-3.6, 1.4, pos.z), 0.24, 1.0);

      // Smooth fade-in for initial formation (calmer before coalescing so letters pop sharply)
      float startAlpha = isAmbient ? 0.38 : mix(0.28, 1.0, easeInOutSine(rawT));
      vAlpha = startAlpha * vDepthFade;
    }
  `;

  const FRAGMENT_SHADER = /* glsl */ `
    precision highp float;

    uniform float uTime;

    varying vec3 vColor;
    varying vec3 vNormal;
    varying float vType;
    varying float vSeed;
    varying float vScat;
    varying float vBevel;
    varying float vCoalesce;
    varying float vGlint;
    varying float vAlpha;
    varying float vDepthFade;
    varying float vDistToPtr;

    // Fast scalar noise for organic oil-painting dabs & brushed metal streaks
    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    void main() {
      vec2 uv = gl_PointCoord * 2.0 - 1.0;
      uv.y = -uv.y; // Y up
      float r2 = dot(uv, uv);

      // Slightly organic wobble when floating/disintegrated
      float r = sqrt(max(r2, 0.0));
      float ang = atan(uv.y, uv.x);

      int kind = int(floor(vType + 0.5));

      // Studio lighting directions (upper-left warm champagne key + lower-right cool silver rim)
      vec3 keyDir = normalize(vec3(-0.55, 0.72, 0.85));
      vec3 rimDir = normalize(vec3(0.76, -0.34, 0.54));
      vec3 topDir = normalize(vec3(0.05, 0.94, 0.34));
      vec3 viewDir = vec3(0.0, 0.0, 1.0);

      vec3 col = vColor;
      float alpha = 1.0;

      if (kind == 6) {
        // Floating Ambient Micro-Particle — soft cinematic bokeh mote
        if (r > 1.0) discard;
        float core = exp(-r2 * 5.2);
        float halo = pow(max(1.0 - r, 0.0), 2.3) * 0.45;
        float shimmer = 0.75 + 0.25 * sin(uTime * (0.8 + vSeed * 1.4) + vSeed * 50.0);
        col = mix(vColor * 0.85, vec3(0.97, 0.93, 0.86), core * 0.7);
        alpha = (core * 0.82 + halo) * vAlpha * shimmer * 0.62;
      } else if (kind == 4) {
        // Oil-Painting-Inspired Droplet — slightly irregular impasto brush dab with ridge highlight
        float rot = vSeed * 6.28318 + vScat * sin(uTime * 0.7 + vSeed * 12.0) * 0.6;
        vec2 p = mat2(cos(rot), -sin(rot), sin(rot), cos(rot)) * uv;
        p.x *= 0.84;
        float wobble = 0.08 * sin(ang * 3.0 + vSeed * 14.0) + 0.05 * cos(ang * 5.0 - vSeed * 9.0);
        float pr = length(p) + wobble;
        if (pr > 0.98) discard;

        float ridge = smoothstep(0.48, 0.82, pr) * (1.0 - smoothstep(0.82, 0.98, pr));
        float impasto = 0.88 + 0.14 * sin(p.y * 12.0 + vSeed * 20.0);
        vec3 n = normalize(vec3(p * 1.15, sqrt(max(0.08, 1.0 - dot(p, p)))));
        n = normalize(mix(vNormal, n, 0.45));
        float diff = max(dot(n, keyDir), 0.0);
        float rim = max(dot(n, rimDir), 0.0);
        col = vColor * impasto * (0.28 + 0.62 * diff) + vec3(0.90, 0.78, 0.56) * ridge * 0.18 + vec3(0.70, 0.77, 0.84) * rim * 0.14;
        col += vec3(0.92, 0.82, 0.64) * vGlint * 0.14;
        alpha = smoothstep(0.98, 0.62, pr) * vAlpha * 0.90;
      } else if (kind == 5) {
        // Fine Pastel Pigment Dot — soft velvety powder grain
        float grain = 0.88 + 0.12 * hash21(floor((uv + vSeed) * 8.0));
        if (r > 0.96) discard;
        vec3 n = normalize(mix(vNormal, vec3(uv * 0.75, sqrt(max(0.1, 1.0 - r2))), 0.4));
        float diff = max(dot(n, keyDir), 0.0);
        float wrap = max((dot(n, keyDir) + 0.42) / 1.42, 0.0);
        col = vColor * grain * (0.34 + 0.56 * wrap) + vec3(0.94, 0.89, 0.80) * pow(diff, 7.0) * 0.12;
        col += vec3(0.92, 0.86, 0.74) * vGlint * 0.10;
        alpha = smoothstep(0.96, 0.40, r) * vAlpha * 0.84;
      } else {
        // Metallic & Liquid Species (0: Brushed Silver, 1: Champagne Gold, 2: Liquid Mercury, 3: Pearl Sphere)
        float squash = (kind == 2) ? (0.87 + 0.05 * sin(uTime * 1.4 + vSeed * 18.0)) : 1.0;
        vec2 p = vec2(uv.x, uv.y * squash);
        float pr2 = dot(p, p);
        if (pr2 > 1.0) discard;
        float pz = sqrt(max(0.0, 1.0 - pr2));

        // Combine sculpted letter bevel normal with gentle local droplet curvature
        // (dominant vNormal makes adjacent particles fuse like polished carved metal!)
        vec3 sphN = vec3(p.x, p.y, pz);
        float curveMix = (kind == 3) ? 0.58 : (kind == 2) ? 0.48 : 0.34;
        // Reveal individual spherical facets as particles break free under cursor
        curveMix = mix(curveMix, 0.82, vScat * 0.7);
        vec3 n = normalize(mix(vNormal, sphN, curveMix));

        float ndlKey = max(dot(n, keyDir), 0.0);
        float ndlRim = max(dot(n, rimDir), 0.0);
        float ndlTop = max(dot(n, topDir), 0.0);
        float ndv = max(dot(n, viewDir), 0.0);
        float fresnel = pow(1.0 - ndv, 3.6);

        vec3 halfKey = normalize(keyDir + viewDir);
        vec3 halfRim = normalize(rimDir + viewDir);

        float brush = 1.0;
        if (kind == 0 || kind == 1) {
          // Subtle horizontal brushed-metal anisotropic micro-grain
          brush = 0.85 + 0.15 * sin(p.y * 18.0 + vSeed * 37.0 + sin(p.x * 5.0) * 1.1);
        }

        float specPow = (kind == 2) ? 64.0 : (kind == 3) ? 48.0 : 34.0;
        float specKey = pow(max(dot(n, halfKey), 0.0), specPow);
        float specRim = pow(max(dot(n, halfRim), 0.0), 26.0);
        float envBands = smoothstep(-0.22, 0.38, n.y) * 0.28 + smoothstep(0.58, 0.94, n.y) * 0.34;

        // Rich sculptural bevel shading — dark bronze/slate valleys vs bright satin crowns
        float ao = mix(0.50, 1.08, smoothstep(0.0, 0.75, vBevel));
        float freeBoost = 1.0 + vScat * 0.08;

        if (kind == 0) {
          // Brushed Metallic Silver (restrained gallery chrome, never blown out white)
          vec3 darkS = vec3(0.18, 0.20, 0.23);
          vec3 midS  = vColor * brush;
          col = mix(darkS, midS, 0.20 + 0.70 * (ndlKey * 0.70 + envBands * 0.42));
          col += vec3(0.88, 0.92, 0.96) * (specKey * 0.58 + specRim * 0.26);
          col += vec3(0.70, 0.77, 0.84) * fresnel * 0.24;
        } else if (kind == 1) {
          // Rich Champagne Gold (deep antique bronze into luminous pale champagne crest)
          vec3 deepG = vec3(0.24, 0.16, 0.07);
          vec3 midG  = vColor * brush;
          col = mix(deepG, midG, 0.18 + 0.74 * (ndlKey * 0.68 + envBands * 0.45));
          col += vec3(0.98, 0.88, 0.68) * (specKey * 0.68 + ndlTop * 0.12);
          col += vec3(0.82, 0.66, 0.38) * (specRim * 0.30 + fresnel * 0.26);
        } else if (kind == 2) {
          // Glossy Liquid-Metal Mercury Droplet (high-contrast chrome horizon reflection)
          float horizon = smoothstep(-0.10, 0.14, n.y + 0.14 * sin(n.x * 4.0 + uTime * 0.4));
          vec3 chromeBase = mix(vec3(0.11, 0.13, 0.15), vec3(0.80, 0.83, 0.86), horizon * 0.80);
          chromeBase = mix(chromeBase, vColor, 0.30);
          col = chromeBase * (0.38 + 0.54 * ndlKey);
          col += vec3(0.98, 0.96, 0.91) * specKey * 0.95;
          col += vec3(0.76, 0.83, 0.92) * specRim * 0.44;
          col += vec3(0.88, 0.80, 0.66) * fresnel * 0.38;
        } else {
          // Reflective Pearl Sphere (iridescent champagne-rose-ice thin-film sheen)
          vec3 pearlTint = mix(vec3(0.88, 0.79, 0.74), vec3(0.74, 0.82, 0.88), 0.5 + 0.5 * sin(n.x * 3.1 + n.y * 2.4 + vSeed * 6.0));
          col = mix(vec3(0.28, 0.26, 0.25), vColor * pearlTint, 0.28 + 0.62 * (ndlKey * 0.72 + envBands * 0.30));
          col += vec3(0.96, 0.92, 0.86) * specKey * 0.76;
          col += pearlTint * fresnel * 0.34;
        }

        // Gallery light sweep & lock-in coalescence sheen (subtle ACES-like soft rolloff)
        col *= ao * freeBoost;
        col += mix(vec3(0.86, 0.90, 0.95), vec3(0.98, 0.86, 0.62), (kind == 1 ? 1.0 : 0.0)) * vGlint * 0.34;
        col += vec3(0.88, 0.78, 0.60) * exp(-vDistToPtr * vDistToPtr * 0.5) * 0.045;

        // Soft filmic shoulder compression prevents blown-out white popcorn clusters
        col = col / (vec3(1.0) + col * 0.36) * 1.18;

        float edgeAA = smoothstep(1.0, 0.58, sqrt(pr2));
        alpha = edgeAA * vAlpha * (kind == 2 ? 0.94 : 0.92);
      }

      if (alpha < 0.015) discard;
      gl_FragColor = vec4(col, alpha);
    }
  `;

  function pickMaterialColor(type) {
    if (type === 0) {
      // Brushed Metallic Silver
      const palettes = [
        [0.80, 0.83, 0.86],
        [0.68, 0.72, 0.77],
        [0.86, 0.89, 0.92],
        [0.58, 0.62, 0.68],
      ];
      return palettes[Math.floor(rand() * palettes.length)];
    }
    if (type === 1) {
      // Rich Champagne Gold
      const palettes = [
        [0.86, 0.69, 0.42],
        [0.78, 0.60, 0.33],
        [0.92, 0.78, 0.53],
        [0.68, 0.51, 0.26],
      ];
      return palettes[Math.floor(rand() * palettes.length)];
    }
    if (type === 2) {
      // Liquid-Metal Mercury
      const palettes = [
        [0.93, 0.95, 0.97],
        [0.90, 0.86, 0.78],
        [0.80, 0.84, 0.89],
      ];
      return palettes[Math.floor(rand() * palettes.length)];
    }
    if (type === 3) {
      // Pearl Spheres
      const palettes = [
        [0.95, 0.92, 0.88],
        [0.89, 0.87, 0.86],
        [0.92, 0.87, 0.82],
        [0.85, 0.88, 0.91],
      ];
      return palettes[Math.floor(rand() * palettes.length)];
    }
    if (type === 4) {
      // Oil-Painting Droplets (muted gallery pigments)
      const palettes = [
        [0.78, 0.67, 0.52], // raw champagne ochre
        [0.62, 0.68, 0.66], // mineral sage-slate
        [0.84, 0.79, 0.71], // warm titanium cream
        [0.54, 0.60, 0.66], // muted Prussian slate
        [0.76, 0.66, 0.60], // dusty sienna pearl
      ];
      return palettes[Math.floor(rand() * palettes.length)];
    }
    if (type === 5) {
      // Fine Pastel Pigment Dots
      const palettes = [
        [0.79, 0.86, 0.79], // whisper sage
        [0.91, 0.86, 0.80], // warm ivory-sand
        [0.81, 0.86, 0.90], // pale glacier blue
        [0.88, 0.80, 0.75], // muted rose-quartz dust
      ];
      return palettes[Math.floor(rand() * palettes.length)];
    }
    // Floating Ambient Micro-Particles
    return rand() > 0.45 ? [0.90, 0.83, 0.69] : [0.81, 0.85, 0.89];
  }

  function buildSceneData(width, height) {
    const isMobile = width < 720;
    const isTablet = width >= 720 && width < 1100;
    const typo = sampleTypography(isMobile);

    // Map glyph canvas tightly to world camera frustum while keeping generous negative space.
    const aspect = width / Math.max(height, 1);
    camera.aspect = aspect;
    camera.fov = isMobile ? 38 : 34;
    camera.updateProjectionMatrix();

    const vFov = (camera.fov * Math.PI) / 180;
    const viewH = 2 * Math.tan(vFov * 0.5) * cameraZ;
    const viewW = viewH * aspect;
    worldWidth = viewW;
    worldHeight = viewH;

    const glyphW = Math.max(1, typo.maxX - typo.minX);
    const glyphH = Math.max(1, typo.maxY - typo.minY);
    const fitW = viewW * (isMobile ? 0.91 : 0.87);
    const fitH = viewH * (isMobile ? 0.66 : 0.64);
    const scale = Math.min(fitW / glyphW, fitH / glyphH);
    const cx = (typo.minX + typo.maxX) * 0.5;
    const cy = (typo.minY + typo.maxY) * 0.5;

    const totalParticles = isMobile ? 16000 : isTablet ? 26000 : 38000;
    const ambientCount = isMobile ? 1400 : isTablet ? 2400 : 3400;
    const edgeCount = Math.floor((totalParticles - ambientCount) * 0.34);
    const interiorCount = totalParticles - ambientCount - edgeCount;
    const sphereCount = isMobile ? 72 : isTablet ? 140 : 220;

    particleCount = totalParticles;

    const positions = new Float32Array(totalParticles * 3);
    const startPos = new Float32Array(totalParticles * 3);
    const arcVec = new Float32Array(totalParticles * 3);
    const disp = new Float32Array(totalParticles * 3);
    const normals = new Float32Array(totalParticles * 3);
    const colors = new Float32Array(totalParticles * 3);
    const sizes = new Float32Array(totalParticles);
    const seeds = new Float32Array(totalParticles);
    const types = new Float32Array(totalParticles);
    const letters = new Float32Array(totalParticles);
    const scats = new Float32Array(totalParticles);
    const bevels = new Float32Array(totalParticles);

    homeX = new Float32Array(totalParticles);
    homeY = new Float32Array(totalParticles);
    homeZ = new Float32Array(totalParticles);
    dispX = new Float32Array(totalParticles);
    dispY = new Float32Array(totalParticles);
    dispZ = new Float32Array(totalParticles);
    velX = new Float32Array(totalParticles);
    velY = new Float32Array(totalParticles);
    velZ = new Float32Array(totalParticles);
    scatArr = scats;
    pSeedArr = seeds;
    pMagArr = new Float32Array(totalParticles);
    pTypeArr = types;

    const records = [];
    const thickness = isMobile ? 0.36 : 0.48;

    // 1. Sample interior sculpted letter particles
    const intPool = typo.interior;
    const edgePool = typo.edges;

    function addLetterParticle(packed, isEdge) {
      const px = packed & 0xfff;
      const py = (packed >>> 12) & 0xfff;
      const lid = typo.letterIdxMap[py * typo.cw + px];
      const b = typo.getBevel(px, py);
      const n = typo.getNormal(px, py);

      // Sub-pixel jitter for silk-smooth continuous distribution
      const jx = (rand() - 0.5) * (isEdge ? 0.85 : 1.65);
      const jy = (rand() - 0.5) * (isEdge ? 0.85 : 1.65);

      const wx = (px + jx - cx) * scale;
      const wy = -(py + jy - cy) * scale;
      // Front chiseled crown relief + subtle layered rear depth for sculptural solidity
      const depthLayer = rand();
      const wz = depthLayer < 0.14
        ? -thickness * randRange(0.25, 0.72) // rear chamfer depth shadow layer
        : b * thickness * randRange(0.62, 1.04) - thickness * 0.16;

      // Curated material distribution favoring brushed silver, champagne gold, mercury & pearl
      const r = rand();
      let type = 0;
      if (isEdge) {
        if (r < 0.32) type = 1;       // champagne gold edge gleam
        else if (r < 0.62) type = 0;  // brushed silver rim
        else if (r < 0.80) type = 2;  // liquid mercury bead
        else if (r < 0.92) type = 3;  // pearl specular crest
        else type = 5;                // delicate pastel speck
      } else {
        if (r < 0.34) type = 0;       // brushed silver body
        else if (r < 0.60) type = 1;  // champagne gold body
        else if (r < 0.73) type = 2;  // liquid mercury
        else if (r < 0.82) type = 3;  // pearl sphere
        else if (r < 0.92) type = 4;  // oil-painting droplet
        else type = 5;                // fine pastel pigment dot
      }

      const rgb = pickMaterialColor(type);
      const sizeScale = isMobile ? 0.44 : isTablet ? 0.68 : 0.80;
      const baseSize = isEdge
        ? (type === 2 || type === 3 ? randRange(2.8, 5.0) : randRange(2.2, 4.0))
        : (type === 4 ? randRange(4.8, 8.2) : type === 5 ? randRange(2.8, 5.0) : randRange(3.6, 6.8));
      const size = baseSize * sizeScale * (depthLayer < 0.14 ? 0.88 : 1.0);

      // Start scattered in a calm graceful 3D constellation surrounding the wordmark
      const ang = rand() * Math.PI * 2;
      const radX = viewW * randRange(0.20, 0.72);
      const radY = viewH * randRange(0.16, 0.74);
      const sx = Math.cos(ang) * radX + (wx * 0.32);
      const sy = Math.sin(ang) * radY + randRange(-viewH * 0.14, viewH * 0.14);
      const sz = randRange(-2.6, 2.4);

      // Graceful curved flight arc
      const ax = randRange(-0.72, 0.72);
      const ay = randRange(-0.55, 0.72);
      const az = randRange(0.18, 1.05);

      records.push({
        wx, wy, wz,
        sx, sy, sz,
        ax, ay, az,
        nx: n[0], ny: n[1], nz: n[2],
        r: rgb[0], g: rgb[1], b: rgb[2],
        size,
        seed: rand(),
        type,
        letter: Math.max(0, lid - 1),
        bevel: b,
        mag: rand() < 0.24 ? 1 : 0,
      });
    }

    // Reserve ambient records FIRST so NormalBlending paints them naturally behind letters.
    for (let i = 0; i < ambientCount; i++) {
      const rgb = pickMaterialColor(6);
      const wx = randRange(-viewW * 0.62, viewW * 0.62);
      const wy = randRange(-viewH * 0.60, viewH * 0.60);
      const wz = randRange(-3.1, 2.0);
      records.push({
        wx, wy, wz,
        sx: wx, sy: wy, sz: wz,
        ax: 0, ay: 0, az: 0,
        nx: 0, ny: 0, nz: 1,
        r: rgb[0], g: rgb[1], b: rgb[2],
        size: randRange(1.8, 5.4) * (isMobile ? 0.9 : 1.0),
        seed: rand(),
        type: 6,
        letter: 0,
        bevel: 0.5,
        mag: rand() < 0.35 ? 1 : 0,
      });
    }

    if (intPool.length > 0) {
      for (let i = 0; i < interiorCount; i++) {
        addLetterParticle(intPool[Math.floor(rand() * intPool.length)], false);
      }
    }
    if (edgePool.length > 0) {
      for (let i = 0; i < edgeCount; i++) {
        addLetterParticle(edgePool[Math.floor(rand() * edgePool.length)], true);
      }
    }

    // Sort back-to-front by base Z (keeping ambient dust behind sculpted letters)
    // so NormalBlending delivers crisp museum-grade sculptural depth.
    records.sort((a, b) => {
      const az = a.type === 6 ? a.wz - 10 : a.wz;
      const bz = b.type === 6 ? b.wz - 10 : b.wz;
      return az - bz;
    });

    // Write sorted records into flat typed arrays
    const len = Math.min(records.length, totalParticles);
    particleCount = len;
    for (let i = 0; i < len; i++) {
      const rec = records[i];
      const i3 = i * 3;
      positions[i3] = rec.wx;
      positions[i3 + 1] = rec.wy;
      positions[i3 + 2] = rec.wz;
      homeX[i] = rec.wx;
      homeY[i] = rec.wy;
      homeZ[i] = rec.wz;

      startPos[i3] = rec.sx;
      startPos[i3 + 1] = rec.sy;
      startPos[i3 + 2] = rec.sz;

      arcVec[i3] = rec.ax;
      arcVec[i3 + 1] = rec.ay;
      arcVec[i3 + 2] = rec.az;

      normals[i3] = rec.nx;
      normals[i3 + 1] = rec.ny;
      normals[i3 + 2] = rec.nz;

      colors[i3] = rec.r;
      colors[i3 + 1] = rec.g;
      colors[i3 + 2] = rec.b;

      sizes[i] = rec.size;
      seeds[i] = rec.seed;
      types[i] = rec.type;
      letters[i] = rec.letter;
      bevels[i] = rec.bevel;
      pMagArr[i] = rec.mag;
    }

    if (pointGeo) pointGeo.dispose();
    pointGeo = new THREE.BufferGeometry();
    pointGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pointGeo.setAttribute('aStartPos', new THREE.BufferAttribute(startPos, 3));
    pointGeo.setAttribute('aArcVec', new THREE.BufferAttribute(arcVec, 3));
    pointGeo.setAttribute('aDisp', new THREE.BufferAttribute(disp, 3));
    pointGeo.setAttribute('aNormal', new THREE.BufferAttribute(normals, 3));
    pointGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    pointGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    pointGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    pointGeo.setAttribute('aType', new THREE.BufferAttribute(types, 1));
    pointGeo.setAttribute('aLetter', new THREE.BufferAttribute(letters, 1));
    pointGeo.setAttribute('aScat', new THREE.BufferAttribute(scats, 1));
    pointGeo.setAttribute('aBevel', new THREE.BufferAttribute(bevels, 1));
    pointGeo.setDrawRange(0, particleCount);

    if (!pointMat) {
      pointMat = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.NormalBlending,
        uniforms: {
          uTime: { value: 0 },
          uFormTime: { value: reducedMotion ? 10.0 : 0.0 },
          uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
          uTotalLetters: { value: typo.totalLetters },
          uPointer: { value: new THREE.Vector3(0, 0, 0) },
          uPointerActive: { value: 0 },
          uStatic: { value: reducedMotion ? 1.0 : 0.0 },
        },
      });
    } else {
      pointMat.uniforms.uTotalLetters.value = typo.totalLetters;
      pointMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    }

    if (points) scene.remove(points);
    points = new THREE.Points(pointGeo, pointMat);
    points.frustumCulled = false;
    scene.add(points);

    // Real 3D reflective micro-spheres (InstancedMesh with studio PMREM clearcoat reflections)
    if (sphereMesh) {
      scene.remove(sphereMesh);
      sphereMesh.geometry.dispose();
    }
    const sphereGeo = new THREE.SphereGeometry(1, 14, 10);
    if (!sphereMat) {
      sphereMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0.94,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        reflectivity: 1.0,
        envMapIntensity: 1.55,
      });
    }
    sphereMesh = new THREE.InstancedMesh(sphereGeo, sphereMat, sphereCount);
    sphereMesh.frustumCulled = false;
    sphereData = [];
    const tmpColor = new THREE.Color();

    for (let i = 0; i < sphereCount; i++) {
      const onLetter = i < sphereCount * 0.72 && edgePool.length > 0;
      let hx, hy, hz, letter = 0;
      if (onLetter) {
        const packed = edgePool[Math.floor(rand() * edgePool.length)];
        const px = packed & 0xfff;
        const py = (packed >>> 12) & 0xfff;
        letter = Math.max(0, typo.letterIdxMap[py * typo.cw + px] - 1);
        hx = (px - cx) * scale + randRange(-0.04, 0.04);
        hy = -(py - cy) * scale + randRange(-0.04, 0.04);
        hz = randRange(0.08, thickness * 0.85);
      } else {
        hx = randRange(-viewW * 0.56, viewW * 0.56);
        hy = randRange(-viewH * 0.50, viewH * 0.50);
        hz = randRange(-2.0, 1.4);
      }
      const ang = rand() * Math.PI * 2;
      const sx = Math.cos(ang) * viewW * randRange(0.24, 0.75);
      const sy = Math.sin(ang) * viewH * randRange(0.24, 0.78);
      const sz = randRange(-2.4, 2.3);
      const radius = onLetter
        ? randRange(0.012, 0.025) * (isMobile ? 0.72 : 1.0)
        : randRange(0.016, 0.036) * (isMobile ? 0.72 : 1.0);

      // Champagne gold, brushed silver & soft pearl spheres
      const pick = rand();
      if (pick < 0.42) tmpColor.setRGB(0.93, 0.81, 0.58);
      else if (pick < 0.78) tmpColor.setRGB(0.88, 0.91, 0.94);
      else tmpColor.setRGB(0.96, 0.90, 0.86);
      sphereMesh.setColorAt(i, tmpColor);

      sphereData.push({
        hx, hy, hz,
        sx, sy, sz,
        dx: 0, dy: 0, dz: 0,
        vx: 0, vy: 0, vz: 0,
        radius,
        seed: rand(),
        letter,
        onLetter,
        mag: rand() < 0.3 ? 1 : 0,
      });
    }
    if (sphereMesh.instanceColor) sphereMesh.instanceColor.needsUpdate = true;
    scene.add(sphereMesh);
  }

  function initThree() {
    const rect = stage.getBoundingClientRect();
    const width = Math.max(300, Math.round(rect.width));
    const height = Math.max(280, Math.round(rect.height));

    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    scene = new THREE.Scene();
    envRT = createStudioEnvTexture(renderer);
    scene.environment = envRT.texture;

    camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0, cameraZ);

    // Subtle luxury studio light rig for the physical 3D reflective micro-spheres
    const ambient = new THREE.AmbientLight(0xd9d2c7, 0.35);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xfff0d4, 2.1);
    keyLight.position.set(-4.5, 5.2, 6.0);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xcddce8, 1.35);
    rimLight.position.set(5.0, -2.5, 4.0);
    scene.add(rimLight);
    const ptrLight = new THREE.PointLight(0xf3dfb8, 0.9, 6.5, 1.6);
    ptrLight.position.set(0, 0, 2.2);
    ptrLight.name = 'ptrLight';
    scene.add(ptrLight);

    sphereDummy = new THREE.Object3D();
    currentModeKey = width < 720 ? 'mobile' : width < 1100 ? 'tablet' : 'desktop';
    buildSceneData(width, height);
    updateSpheres(0, 10.0, 0);
    renderer.render(scene, camera);
  }

  function updateSpheres(t, formT, dt) {
    if (!sphereMesh || !sphereDummy) return;
    const len = sphereData.length;
    const px = pointer.sx;
    const py = pointer.sy;
    const active = pointer.active && !reducedMotion;
    const rad = pointer.isTouch ? 2.3 : 1.95;
    const rad2 = rad * rad;

    for (let i = 0; i < len; i++) {
      const s = sphereData[i];
      const delay = s.onLetter ? (s.letter * 0.215 + s.seed * 0.24) : 0;
      const dur = s.onLetter ? (0.95 + s.seed * 0.48) : 1.0;
      const rawT = reducedMotion ? 1.0 : clamp((formT - delay) / dur, 0, 1);
      const inv = 1 - rawT;
      const easedT = 1 - inv * inv * inv * inv;

      let x = s.sx + (s.hx - s.sx) * easedT;
      let y = s.sy + (s.hy - s.sy) * easedT;
      let z = s.sz + (s.hz - s.sz) * easedT;

      if (!s.onLetter && !reducedMotion) {
        const p = t * (0.28 + s.seed * 0.22) + s.seed * 41.0;
        x += Math.sin(p) * 0.28;
        y += Math.cos(p * 0.78) * 0.22;
        z += Math.sin(p * 0.6) * 0.2;
      } else if (!reducedMotion) {
        const bp = t * 0.65 + s.seed * 19.0;
        y += Math.sin(bp) * 0.015;
        z += Math.cos(bp * 0.8) * 0.018;
      }

      if (!reducedMotion && dt > 0) {
        if (active && rawT > 0.45) {
          const rx = x + s.dx - px;
          const ry = y + s.dy - py;
          const d2 = rx * rx + ry * ry;
          if (d2 < rad2 * 1.6) {
            const d = Math.sqrt(d2) || 0.001;
            const f = Math.max(0, 1 - d / (rad * 1.25));
            if (s.mag && d > 0.32 && d < rad * 1.2) {
              // Subtle magnetic orbital attraction
              const pull = f * 10.5 * dt;
              s.vx += (-rx / d) * pull - (ry / d) * pull * 0.55;
              s.vy += (-ry / d) * pull + (rx / d) * pull * 0.55;
            } else if (d < rad) {
              const push = f * f * 19.0 * dt;
              s.vx += (rx / d) * push + Math.sin(t * 2.0 + s.seed * 10.0) * 1.2 * dt;
              s.vy += (ry / d) * push + Math.cos(t * 2.0 + s.seed * 10.0) * 1.2 * dt;
              s.vz += f * 5.2 * dt * (s.seed > 0.5 ? 1 : -0.6);
            }
          }
        }
        // Spring return home along curved swirl
        const k = 11.5 + s.seed * 8.0;
        s.vx += (-s.dx * k - s.dy * 1.4) * dt;
        s.vy += (-s.dy * k + s.dx * 1.4) * dt;
        s.vz += (-s.dz * k) * dt;
        const damp = Math.pow(0.86, dt * 60);
        s.vx *= damp; s.vy *= damp; s.vz *= damp;
        s.dx += s.vx * dt; s.dy += s.vy * dt; s.dz += s.vz * dt;
      }

      const scale = s.radius * (s.onLetter ? (0.45 + 0.55 * easedT) : (0.78 + 0.22 * Math.sin(t * 0.9 + s.seed * 20)));
      sphereDummy.position.set(x + s.dx, y + s.dy, z + s.dz);
      sphereDummy.scale.setScalar(scale);
      sphereDummy.updateMatrix();
      sphereMesh.setMatrixAt(i, sphereDummy.matrix);
    }
    sphereMesh.instanceMatrix.needsUpdate = true;
  }

  function stepParticles(t, formT, dt) {
    if (!pointGeo || !pointMat) return;
    const dispAttr = pointGeo.getAttribute('aDisp');
    const scatAttr = pointGeo.getAttribute('aScat');
    const dArr = dispAttr.array;

    const px = pointer.sx;
    const py = pointer.sy;
    const pvx = clamp(pointer.vx, -12, 12);
    const pvy = clamp(pointer.vy, -12, 12);
    const active = pointer.active && !reducedMotion;
    const radius = pointer.isTouch ? 2.25 : 1.78;
    const radiusMag = radius * 1.38;
    const radius2 = radius * radius;
    const radiusMag2 = radiusMag * radiusMag;
    const dampBase = Math.pow(0.855, dt * 60);
    const wakeScale = dt * 0.55;

    let anyMoved = false;
    const n = particleCount;

    for (let i = 0; i < n; i++) {
      let dx = dispX[i];
      let dy = dispY[i];
      let dz = dispZ[i];
      let vx = velX[i];
      let vy = velY[i];
      let vz = velZ[i];
      let sc = scatArr[i];

      const isAmbient = pTypeArr[i] > 5.5;
      const nearCheck = active && (isAmbient || formT > 0.35);

      if (nearCheck) {
        const cx = homeX[i] + dx;
        const cy = homeY[i] + dy;
        const rx = cx - px;
        const ry = cy - py;
        const d2 = rx * rx + ry * ry;

        if (d2 < radiusMag2) {
          const sd = pSeedArr[i];
          const d = Math.sqrt(d2) || 0.001;
          const invD = 1.0 / d;
          const nx = rx * invD;
          const ny = ry * invD;

          if (pMagArr[i] > 0.5 && d > 0.24 && d < radiusMag) {
            // Subtle magnetic trailing & silky orbital curve toward cursor
            const mf = 1.0 - d / radiusMag;
            const pull = mf * (7.5 + sd * 5.0) * dt;
            const orb = mf * (3.6 + sd * 2.4) * dt * (sd > 0.5 ? 1 : -1);
            vx += -nx * pull - ny * orb + pvx * wakeScale * mf * 0.45;
            vy += -ny * pull + nx * orb + pvy * wakeScale * mf * 0.45;
            vz += Math.sin(t * 2.1 + sd * 30.0) * 1.4 * mf * dt;
            sc = Math.min(1.0, sc + mf * 2.6 * dt);
            anyMoved = true;
          } else if (d2 < radius2) {
            // Gentle organic parting / disintegration (silky separation opening clean charcoal space)
            const f = 1.0 - d / radius;
            const fall = f * f;
            const curlAngle = Math.sin(cy * 1.8 + t * 0.9 + sd * 12.0) * 0.55;
            const push = fall * (26.0 + sd * 14.0) * dt;
            vx += (nx + -ny * curlAngle) * push + pvx * wakeScale * fall * 0.72;
            vy += (ny + nx * curlAngle) * push + pvy * wakeScale * fall * 0.72;
            vz += (sd - 0.38) * fall * 16.0 * dt;
            sc = Math.min(1.0, sc + f * 4.2 * dt);
            anyMoved = true;
          }
        }
      }

      // Skip resting particles when completely settled
      if (sc > 0.0008 || Math.abs(dx) > 0.0008 || Math.abs(dy) > 0.0008 || Math.abs(dz) > 0.0008 || Math.abs(vx) > 0.0008 || Math.abs(vy) > 0.0008) {
        const sd = pSeedArr[i];
        // Critically damped spring pulls every particle back along its curved original path
        const k = (isAmbient ? 5.5 : 13.5) + sd * 9.5;
        const arcReturn = (sd > 0.5 ? 1.55 : -1.55) * sc;
        vx += (-dx * k - dy * arcReturn) * dt;
        vy += (-dy * k + dx * arcReturn) * dt;
        vz += (-dz * k) * dt;

        const damp = dampBase * (0.985 + sd * 0.014);
        vx *= damp;
        vy *= damp;
        vz *= damp;

        dx += vx * dt;
        dy += vy * dt;
        dz += vz * dt;
        sc = Math.max(0, sc - dt * (active ? 0.52 : 0.88));

        if (Math.abs(dx) < 0.0004 && Math.abs(dy) < 0.0004 && Math.abs(dz) < 0.0004 && Math.abs(vx) < 0.0004 && Math.abs(vy) < 0.0004 && sc < 0.002) {
          dx = dy = dz = vx = vy = vz = sc = 0;
        } else {
          anyMoved = true;
        }

        dispX[i] = dx; dispY[i] = dy; dispZ[i] = dz;
        velX[i] = vx; velY[i] = vy; velZ[i] = vz;
        scatArr[i] = sc;

        const i3 = i * 3;
        dArr[i3] = dx;
        dArr[i3 + 1] = dy;
        dArr[i3 + 2] = dz;
      }
    }

    if (anyMoved) {
      dispAttr.needsUpdate = true;
      scatAttr.needsUpdate = true;
    }
  }

  function updatePointerWorld(clientX, clientY, isTouch) {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -(((clientY - rect.top) / rect.height) * 2 - 1);
    const wx = ndcX * (worldWidth * 0.5);
    const wy = ndcY * (worldHeight * 0.5);

    if (!pointer.active) {
      pointer.sx = wx;
      pointer.sy = wy;
      pointer.vx = 0;
      pointer.vy = 0;
    }
    pointer.x = wx;
    pointer.y = wy;
    pointer.ndcX = clamp(ndcX, -1, 1);
    pointer.ndcY = clamp(ndcY, -1, 1);
    pointer.isTouch = !!isTouch;
    pointer.active = true;
    stage.classList.add('legacy-interacted');
  }

  function clearPointer() {
    pointer.active = false;
    pointer.ndcX = 0;
    pointer.ndcY = 0;
  }

  function animate(timestamp) {
    if (disposed || !isVisible) {
      animId = null;
      return;
    }
    animId = requestAnimationFrame(animate);

    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.045);
    lastTimestamp = timestamp;

    const t = timestamp * 0.001;
    if (hasStartedFormation) {
      formationClock += dt;
      if (formationClock > 2.8) stage.classList.add('legacy-formed');
    }

    // Smooth spring pointer tracking & velocity
    const prevSx = pointer.sx;
    const prevSy = pointer.sy;
    const pLerp = 1 - Math.exp(-dt * 14);
    pointer.sx += (pointer.x - pointer.sx) * pLerp;
    pointer.sy += (pointer.y - pointer.sy) * pLerp;
    pointer.vx = dt > 0.001 ? (pointer.sx - prevSx) / dt : 0;
    pointer.vy = dt > 0.001 ? (pointer.sy - prevSy) / dt : 0;

    // Gentle camera parallax reveals true 3D beveled sculptural thickness
    const cLerp = 1 - Math.exp(-dt * 3.8);
    pointer.sNdcX += (pointer.ndcX - pointer.sNdcX) * cLerp;
    pointer.sNdcY += (pointer.ndcY - pointer.sNdcY) * cLerp;
    camera.position.x = pointer.sNdcX * 0.58;
    camera.position.y = pointer.sNdcY * 0.30;
    camera.lookAt(0, 0, 0);

    const ptrLight = scene.getObjectByName('ptrLight');
    if (ptrLight) {
      ptrLight.position.set(pointer.sx, pointer.sy, 2.2);
      ptrLight.intensity = pointer.active ? 1.55 : 0.72;
    }

    // Advance uniforms & physics
    pointMat.uniforms.uTime.value = t;
    pointMat.uniforms.uFormTime.value = formationClock;
    pointMat.uniforms.uPointer.value.set(pointer.sx, pointer.sy, 0);
    pointMat.uniforms.uPointerActive.value += ((pointer.active ? 1 : 0) - pointMat.uniforms.uPointerActive.value) * Math.min(1, dt * 8);

    stepParticles(t, formationClock, dt);
    updateSpheres(t, formationClock, dt);

    renderer.render(scene, camera);
  }

  function startLoop() {
    if (reducedMotion || disposed) return;
    if (!animId && isVisible) {
      lastTimestamp = 0;
      animId = requestAnimationFrame(animate);
    }
  }

  function handleResize() {
    if (!renderer || disposed) return;
    const rect = stage.getBoundingClientRect();
    const width = Math.max(300, Math.round(rect.width));
    const height = Math.max(280, Math.round(rect.height));
    const nextMode = width < 720 ? 'mobile' : width < 1100 ? 'tablet' : 'desktop';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    if (nextMode !== currentModeKey) {
      currentModeKey = nextMode;
      buildSceneData(width, height);
    } else {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      const vFov = (camera.fov * Math.PI) / 180;
      worldHeight = 2 * Math.tan(vFov * 0.5) * cameraZ;
      worldWidth = worldHeight * camera.aspect;
      if (pointMat) pointMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    }
    if (reducedMotion) {
      updateSpheres(0, 10.0, 0);
      renderer.render(scene, camera);
    }
  }

  // Initialize cleanly & handle context loss gracefully
  try {
    initThree();
  } catch (err) {
    console.warn('Footer signature WebGL initialization skipped:', err);
    showStaticFallback();
    return;
  }

  // Mark WebGL active so CSS hides the static fallback copy
  stage.classList.add('legacy-is-webgl');

  // Exposing subtle replay/debug handle only on window for automated QA verification
  window.__MNE_LEGACY__ = {
    replay() {
      formationClock = 0;
      hasStartedFormation = true;
      stage.classList.remove('legacy-formed');
      for (let i = 0; i < particleCount; i++) {
        dispX[i] = dispY[i] = dispZ[i] = velX[i] = velY[i] = velZ[i] = scatArr[i] = 0;
      }
      const d = pointGeo.getAttribute('aDisp');
      d.array.fill(0); d.needsUpdate = true;
      pointGeo.getAttribute('aScat').needsUpdate = true;
    },
    setFormTime(sec) {
      formationClock = sec;
      hasStartedFormation = true;
      stage.classList.toggle('legacy-formed', sec >= 2.8);
      pointMat.uniforms.uFormTime.value = sec;
      updateSpheres(sec, sec, 0);
      renderer.render(scene, camera);
    },
    simulatePointer(normX, normY) {
      const rect = stage.getBoundingClientRect();
      updatePointerWorld(rect.left + rect.width * normX, rect.top + rect.height * normY, false);
    },
    releasePointer: clearPointer,
    getState: () => ({
      particleCount,
      sphereCount: sphereData.length,
      formationClock: Number(formationClock.toFixed(2)),
      isVisible,
      pointerActive: pointer.active,
      reducedMotion,
    }),
  };

  if (reducedMotion) {
    // Render one serene, fully formed static sculptural frame — zero continuous motion.
    stage.classList.add('legacy-reduced', 'legacy-formed');
    window.addEventListener('resize', handleResize);
    return;
  }

  // Pointer & touch handlers (touch-action: pan-y keeps mobile vertical scrolling natural)
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    updatePointerWorld(e.clientX, e.clientY, false);
  }, { passive: true });
  stage.addEventListener('pointerleave', clearPointer, { passive: true });

  stage.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) {
      updatePointerWorld(e.touches[0].clientX, e.touches[0].clientY, true);
    }
  }, { passive: true });
  stage.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      updatePointerWorld(e.touches[0].clientX, e.touches[0].clientY, true);
    }
  }, { passive: true });
  stage.addEventListener('touchend', clearPointer, { passive: true });
  stage.addEventListener('touchcancel', clearPointer, { passive: true });

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    disposed = true;
    if (animId) cancelAnimationFrame(animId);
    showStaticFallback();
  });

  // Trigger sequential letter formation the first time the footer enters view;
  // pause animation loop gracefully when scrolled completely offscreen.
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isVisible = entry.isIntersecting;
        if (entry.isIntersecting) {
          if (!hasStartedFormation) {
            hasStartedFormation = true;
            formationClock = 0;
          }
          startLoop();
        } else if (animId) {
          cancelAnimationFrame(animId);
          animId = null;
        }
      });
    }, { threshold: 0.08 });
    io.observe(stage);
  } else {
    isVisible = true;
    hasStartedFormation = true;
    startLoop();
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(handleResize, 140);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && animId) {
      cancelAnimationFrame(animId);
      animId = null;
    } else if (!document.hidden && isVisible) {
      startLoop();
    }
  });
})();
