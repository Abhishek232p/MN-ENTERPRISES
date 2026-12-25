/* MN Enterprises — Footer Signature: "THE JAISWAL LEGACY"
 * Minimal Luxury Apple Display Sans + Restrained GPU Particle Morphing.
 * Combines a razor-sharp brushed-platinum solid glyph layer (with exact per-letter
 * sequential reveal & fluid cursor dissolution wake) with fine, understated
 * champagne-silver, platinum, warm-gold, and translucent-pearl particles.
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
    stage.classList.add('legacy-is-fallback', 'legacy-formed');
    if (fallback) fallback.removeAttribute('aria-hidden');
  }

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

  // Deterministic PRNG for harmonious, repeatable luxury composition.
  let seed = 19940812;
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function randRange(a, b) { return a + (b - a) * rand(); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  // Wait briefly for local Inter 500 woff2 (Apple SF Pro fallback on non-Apple OS)
  // before rasterizing the magnetic particle typography.
  function waitForFont() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    const timeout = new Promise((res) => setTimeout(res, 1200));
    const loader = document.fonts.load('500 96px "Inter"').catch(() => {});
    return Promise.race([loader, timeout]);
  }

  // Rasterize "THE JAISWAL LEGACY" into a high-resolution packed RGBA texture:
  //   R: crisp antialiased glyph alpha
  //   G: chamfered sculptural bevel elevation (0..1)
  //   B: sequential per-letter index (1..totalLetters normalized)
  // Also extracts refined edge-biased & interior particle anchors.
  function buildTypographyAssets(isMobile, isTablet) {
    const useTwoLines = isMobile;
    const cw = isMobile ? 1024 : 2048;
    const ch = isMobile ? 480 : 440;
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext('2d', { willReadFrequently: true });

    const tmpC = document.createElement('canvas');
    tmpC.width = cw;
    tmpC.height = ch;
    const tmpCtx = tmpC.getContext('2d', { willReadFrequently: true });

    const fontFamily = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", system-ui, "Segoe UI", "Helvetica Neue", Arial, sans-serif';
    const fontWeight = '500';

    const lines = useTwoLines
      ? [
          { text: 'THE JAISWAL', track: 0.145, scale: 1.0 },
          { text: 'LEGACY', track: 0.24, scale: 1.04 },
        ]
      : [{ text: 'THE JAISWAL LEGACY', track: 0.19, scale: 1.0 }];

    const maxLineW = cw * (useTwoLines ? 0.88 : 0.89);

    function measureTracked(lineText, fSize, track) {
      ctx.font = `${fontWeight} ${fSize}px ${fontFamily}`;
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

    let baseSize = useTwoLines ? 104 : 118;
    let m0 = measureTracked(lines[0].text, baseSize, lines[0].track);
    if (m0.total > maxLineW) {
      baseSize = Math.floor(baseSize * (maxLineW / m0.total));
      m0 = measureTracked(lines[0].text, baseSize, lines[0].track);
    }

    const rowData = [{ m: m0, fSize: baseSize, y: useTwoLines ? ch * 0.36 : ch * 0.50 }];
    if (useTwoLines) {
      let f2 = Math.round(baseSize * lines[1].scale);
      let m1 = measureTracked(lines[1].text, f2, lines[1].track);
      if (m1.total > maxLineW * 0.86) {
        f2 = Math.floor(f2 * ((maxLineW * 0.86) / m1.total));
        m1 = measureTracked(lines[1].text, f2, lines[1].track);
      }
      rowData.push({ m: m1, fSize: f2, y: ch * 0.72 });
    }

    const alphaBuf = new Uint8Array(cw * ch);
    const letterIdxMap = new Uint8Array(cw * ch);
    ctx.clearRect(0, 0, cw, ch);

    let runningLetter = 0;
    const totalNonSpace = lines.reduce((acc, l) => acc + l.text.replace(/\s+/g, '').length, 0);

    rowData.forEach((row) => {
      const { m, fSize, y } = row;
      let cursorX = (cw - m.total) * 0.5;
      m.glyphs.forEach((g) => {
        if (g.ch !== ' ') {
          runningLetter++;
          const lid = runningLetter;
          tmpCtx.clearRect(0, 0, cw, ch);
          tmpCtx.font = `${fontWeight} ${fSize}px ${fontFamily}`;
          tmpCtx.textBaseline = 'middle';
          tmpCtx.textAlign = 'left';
          tmpCtx.fillStyle = '#fff';
          tmpCtx.fillText(g.ch, cursorX, y);
          ctx.drawImage(tmpC, 0, 0);

          const bx0 = Math.max(0, Math.floor(cursorX - fSize * 0.22));
          const bx1 = Math.min(cw - 1, Math.ceil(cursorX + g.w + fSize * 0.22));
          const by0 = Math.max(0, Math.floor(y - fSize * 0.75));
          const by1 = Math.min(ch - 1, Math.ceil(y + fSize * 0.75));
          const patch = tmpCtx.getImageData(bx0, by0, bx1 - bx0 + 1, by1 - by0 + 1).data;
          const pw = bx1 - bx0 + 1;
          for (let py = by0; py <= by1; py++) {
            const rOff = py * cw;
            const pOff = (py - by0) * pw;
            for (let px = bx0; px <= bx1; px++) {
              const a = patch[(pOff + (px - bx0)) * 4 + 3];
              if (a > alphaBuf[rOff + px]) {
                alphaBuf[rOff + px] = a;
                letterIdxMap[rOff + px] = lid;
              }
            }
          }
        }
        cursorX += g.w + m.letterSpace;
      });
    });

    // Nearest-letter fill for crisp antialiasing edges (prevents letter-seam artifacts).
    const totalLetters = Math.max(1, runningLetter || totalNonSpace);

    // 2-pass chamfer distance transform for restrained sculptural bevel elevation.
    const dist = new Float32Array(cw * ch);
    const INF = 1e6;
    for (let i = 0; i < cw * ch; i++) {
      dist[i] = alphaBuf[i] > 96 ? INF : 0;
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

    const bevelMax = Math.max(3.5, baseSize * 0.085);

    // Pack R=alpha, G=bevel, B=letterIndexNorm into a crisp CanvasTexture.
    const outImg = ctx.createImageData(cw, ch);
    const out = outImg.data;
    let minX = cw, maxX = 0, minY = ch, maxY = 0;

    const interiorPool = [];
    const edgePool = [];
    const stride = isMobile ? 2 : 2;

    for (let y = 0; y < ch; y++) {
      const r = y * cw;
      for (let x = 0; x < cw; x++) {
        const idx = r + x;
        const a = alphaBuf[idx];
        const o4 = idx * 4;
        if (a === 0) {
          out[o4] = 0; out[o4 + 1] = 0; out[o4 + 2] = 0; out[o4 + 3] = 255;
          continue;
        }
        const lid = letterIdxMap[idx];
        const bevel = clamp(Math.sin(clamp(dist[idx] / bevelMax, 0, 1) * Math.PI * 0.5), 0, 1);
        out[o4] = a;
        out[o4 + 1] = Math.round(bevel * 255);
        out[o4 + 2] = lid > 0 ? Math.round(((lid - 0.5) / totalLetters) * 255) : 0;
        out[o4 + 3] = 255;

        if (a > 72 && lid > 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;

          if ((x & 1) === 0 && (y & 1) === 0) {
            if (dist[idx] < bevelMax * 0.42) edgePool.push((y << 12) | x);
            else interiorPool.push((y << 12) | x);
          } else if (dist[idx] > 0.3 && dist[idx] < 1.8) {
            // Preserve crisp Apple Display / Inter glyph edges & strokes
            edgePool.push((y << 12) | x);
          }
        }
      }
    }
    ctx.putImageData(outImg, 0, 0);

    const texture = new THREE.CanvasTexture(c);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;

    return {
      cw, ch,
      minX, maxX, minY, maxY,
      texture,
      interiorPool,
      edgePool,
      letterIdxMap,
      dist,
      bevelMax,
      totalLetters,
    };
  }

  // Shaders for the razor-sharp brushed-platinum solid glyph backing layer
  const GLYPH_VERT = /* glsl */ `
    varying vec2 vUv;
    varying vec3 vWorldPos;
    void main() {
      vUv = uv;
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const GLYPH_FRAG = /* glsl */ `
    precision highp float;

    uniform sampler2D uMask;
    uniform vec2 uTexel;
    uniform float uTime;
    uniform float uFormTime;
    uniform float uTotalLetters;
    uniform float uStatic;
    uniform float uMaskRadius;
    uniform vec2 uTrailPos[5];
    uniform float uTrailStr[5];

    varying vec2 vUv;
    varying vec3 vWorldPos;

    float easeOutCubic(float t) {
      float inv = 1.0 - t;
      return 1.0 - inv * inv * inv;
    }

    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 345.45));
      p += dot(p, p + 34.345);
      return fract(p.x * p.y);
    }

    void main() {
      vec4 s = texture2D(uMask, vUv);
      float alpha = s.r;
      if (alpha < 0.015) discard;

      float bevel = s.g;
      float lidNorm = s.b;
      float letterIdx = floor(lidNorm * uTotalLetters);

      // Exact sequential reveal synced behind the fine arriving particles.
      float delay = letterIdx * 0.145;
      float rawT = uStatic > 0.5 ? 1.0 : clamp((uFormTime - delay - 0.52) / 0.82, 0.0, 1.0);
      float reveal = easeOutCubic(rawT);
      if (reveal < 0.005) discard;

      // Cursor fluid dissolution mask (smooth feathered wake that fragments letters cleanly)
      float frag = 0.0;
      float noiseEdge = (sin(vWorldPos.x * 11.0 + uTime * 0.8) * cos(vWorldPos.y * 13.0 - uTime * 0.6)) * 0.14
                      + (sin(vWorldPos.x * 23.0 - vWorldPos.y * 19.0) * 0.06);
      for (int i = 0; i < 5; i++) {
        float str = uTrailStr[i];
        if (str <= 0.005) continue;
        float r = uMaskRadius * (i == 0 ? 1.0 : 0.86);
        float d = length(vWorldPos.xy - uTrailPos[i]) + noiseEdge * r * 0.45;
        float hole = (1.0 - smoothstep(r * 0.18, r, d)) * str;
        frag = max(frag, hole);
      }

      float visibleAlpha = alpha * reveal * (1.0 - frag * 0.96);
      if (visibleAlpha < 0.012) discard;

      // Subtle bevel normal from distance field texture for restrained dimensional shading
      float bl = texture2D(uMask, vUv + vec2(-uTexel.x * 1.5, 0.0)).g;
      float br = texture2D(uMask, vUv + vec2( uTexel.x * 1.5, 0.0)).g;
      float bu = texture2D(uMask, vUv + vec2(0.0,  uTexel.y * 1.5)).g;
      float bd = texture2D(uMask, vUv + vec2(0.0, -uTexel.y * 1.5)).g;
      vec3 n = normalize(vec3((bl - br) * 2.1, (bd - bu) * 2.1, 0.95));

      vec3 keyDir = normalize(vec3(-0.48, 0.68, 0.86));
      vec3 rimDir = normalize(vec3( 0.68, -0.35, 0.56));
      vec3 viewDir = vec3(0.0, 0.0, 1.0);
      vec3 halfKey = normalize(keyDir + viewDir);

      float diff = max(dot(n, keyDir), 0.0);
      float rim = max(dot(n, rimDir), 0.0);
      float spec = pow(max(dot(n, halfKey), 0.0), 28.0);
      float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);

      // Ultra-fine horizontal brushed-metal anisotropic satin grain
      float brush = 0.95 + 0.05 * sin(vUv.y * 920.0 + sin(vUv.x * 65.0) * 1.6);
      float microGrain = 0.98 + 0.02 * hash(floor(vUv * vec2(1200.0, 260.0)));

      // Architectural brushed platinum + understated champagne-silver tone (zero harsh gold glare)
      vec3 baseDark  = vec3(0.56, 0.56, 0.55); // quiet shadow slate-silver
      vec3 platinum  = vec3(0.84, 0.86, 0.88); // soft platinum midtone
      vec3 champagne = vec3(0.86, 0.80, 0.69); // restrained warm champagne tint

      float verticalGrad = smoothstep(0.18, 0.84, vUv.y);
      float horizontalTone = smoothstep(0.08, 0.92, vUv.x);
      vec3 metal = mix(platinum, champagne, 0.34 + 0.22 * sin(horizontalTone * 3.14159));
      metal = mix(baseDark, metal, 0.42 + 0.58 * (0.55 * diff + 0.45 * verticalGrad));
      metal *= brush * microGrain;

      // Delicate sculptural crown & subtle warm rim on dissolving edges
      metal *= mix(0.82, 1.05, smoothstep(0.0, 0.72, bevel));
      metal += vec3(0.95, 0.93, 0.88) * spec * 0.24;
      metal += vec3(0.82, 0.85, 0.89) * rim * 0.09;
      metal += vec3(0.86, 0.80, 0.69) * fres * 0.14;

      // One restrained diagonal gallery light reflection gliding gently every ~9.5s
      float sweep = mod(uTime * 0.32, 4.6) - 1.4;
      float diag = vUv.x * 1.1 + vUv.y * 0.22;
      float sheen = exp(-pow((diag - sweep) * 7.5, 2.0)) * (uStatic > 0.5 ? 0.0 : 1.0);
      metal += vec3(0.94, 0.91, 0.84) * sheen * 0.18;

      // Whisper-soft warm filament accent right along the edge of cursor fragmentation
      float rimDissolve = smoothstep(0.08, 0.38, frag) * (1.0 - smoothstep(0.45, 0.88, frag));
      metal += vec3(0.85, 0.78, 0.64) * rimDissolve * 0.20;

      // Soft photographic shoulder so highlights never clip white
      metal = metal / (vec3(1.0) + metal * 0.16) * 1.06;

      gl_FragColor = vec4(metal, visibleAlpha * 0.96);
    }
  `;

  // Shaders for fine, restrained metallic & pearl particles
  const PARTICLE_VERT = /* glsl */ `
    attribute vec3 aStartPos;
    attribute vec3 aArcVec;
    attribute vec3 aDisp;
    attribute vec3 aColor;
    attribute float aSize;
    attribute float aSeed;
    attribute float aType;
    attribute float aLetter;
    attribute float aScat;
    attribute float aEdge;

    uniform float uTime;
    uniform float uFormTime;
    uniform float uPixelRatio;
    uniform float uStatic;

    varying vec3 vColor;
    varying float vType;
    varying float vSeed;
    varying float vScat;
    varying float vAlpha;
    varying float vGlint;

    float easeOutQuart(float t) {
      float inv = 1.0 - t;
      return 1.0 - inv * inv * inv * inv;
    }

    void main() {
      bool isAmbient = aType > 3.5;

      float delay = isAmbient ? 0.0 : (aLetter * 0.145 + aSeed * 0.24);
      float dur = isAmbient ? 1.0 : (1.12 + aSeed * 0.42);
      float rawT = uStatic > 0.5 ? 1.0 : clamp((uFormTime - delay) / dur, 0.0, 1.0);
      float easedT = easeOutQuart(rawT);

      // Gentle pre-formation suspended poise
      float floatAmp = (1.0 - easedT) * (0.28 + aSeed * 0.34);
      float ph = uTime * (0.32 + aSeed * 0.18) + aSeed * 41.0;
      vec3 drift = vec3(
        sin(ph * 0.8 + aStartPos.y * 0.7) * 0.22,
        cos(ph * 0.68 + aStartPos.x * 0.5) * 0.16,
        sin(ph * 0.52 + aStartPos.x * 0.4) * 0.20
      ) * floatAmp;

      // Poised, subtle curved arrival arc (architectural precision, zero wild swirling)
      float arcLift = sin(rawT * 3.14159265);
      vec3 curvedArc = aArcVec * arcLift;

      // Minimal ambient drift & whisper-quiet resting presence
      vec3 idle = vec3(0.0);
      if (isAmbient) {
        float ap = uTime * (0.14 + aSeed * 0.12) + aSeed * 57.0;
        idle = vec3(sin(ap) * 0.26, cos(ap * 0.76) * 0.18, sin(ap * 0.52) * 0.16);
      } else {
        float bp = uTime * 0.42 + aSeed * 31.0;
        idle = vec3(sin(bp) * 0.0022, cos(bp * 0.8) * 0.0022, sin(bp * 0.6) * 0.005);
      }

      // Soft buoyant float while detached by cursor
      float sp = uTime * (1.05 + aSeed * 0.85) + aSeed * 19.0;
      vec3 scatFloat = vec3(sin(sp) * 0.028, cos(sp * 0.84) * 0.028, sin(sp * 0.64) * 0.035) * aScat;

      vec3 pos = mix(aStartPos + drift, position, easedT) + curvedArc + idle + aDisp + scatFloat;
      vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPos;

      float persp = 8.4 / max(-mvPos.z, 1.8);
      float swell = isAmbient ? 1.0 : mix(0.82, 1.0, easedT);
      float wakeGrow = isAmbient ? 1.0 : (1.0 + aScat * 0.28);
      gl_PointSize = clamp(aSize * uPixelRatio * persp * swell * wakeGrow, 1.0, 14.0);

      // Restrained settled presence: particles softly dissolve into solid brushed-platinum
      // letters once seated, then wake cleanly to full clarity when the cursor touches them.
      float settledAlpha = isAmbient
        ? (0.20 + 0.10 * sin(uTime * (0.52 + aSeed) + aSeed * 33.0))
        : (aEdge > 0.5 ? 0.16 : 0.08);
      float flightAlpha = isAmbient ? 0.22 : 0.90;
      float alphaBase = mix(flightAlpha, settledAlpha, smoothstep(0.66, 1.0, rawT));
      float wakeAlpha = mix(alphaBase, (aType > 2.5 && aType < 3.5 ? 0.72 : 0.96), smoothstep(0.02, 0.30, aScat));

      // Subtle fade-in from obsidian void at start
      float intro = uStatic > 0.5 ? 1.0 : (isAmbient ? 1.0 : smoothstep(0.0, 0.25, rawT));
      // Static reduced-motion keeps typography ultra-pure and razor-sharp
      float staticFilter = (uStatic > 0.5 && !isAmbient) ? 0.06 : 1.0;

      // Delicate glint right as a letter seats into place
      float lockGlint = (!isAmbient && uStatic < 0.5)
        ? smoothstep(0.76, 0.90, rawT) * (1.0 - smoothstep(0.90, 1.0, rawT)) * 0.45
        : 0.0;

      vColor = aColor;
      vType = aType;
      vSeed = aSeed;
      vScat = aScat;
      vGlint = lockGlint;
      vAlpha = wakeAlpha * intro * staticFilter * clamp(smoothstep(-3.2, 1.2, pos.z), 0.28, 1.0);
    }
  `;

  const PARTICLE_FRAG = /* glsl */ `
    precision highp float;

    varying vec3 vColor;
    varying float vType;
    varying float vSeed;
    varying float vScat;
    varying float vAlpha;
    varying float vGlint;

    void main() {
      vec2 uv = gl_PointCoord * 2.0 - 1.0;
      float r2 = dot(uv, uv);
      if (r2 > 1.0) discard;
      float r = sqrt(r2);

      int kind = int(floor(vType + 0.5));
      vec3 col = vColor;
      float alpha = vAlpha;

      if (kind == 4) {
        // Whisper-quiet ambient dust mote
        alpha *= exp(-r2 * 4.4);
      } else if (kind == 3) {
        // Translucent pearl micro-sphere (delicate rim & soft core)
        float pz = sqrt(max(0.0, 1.0 - r2));
        vec3 n = vec3(uv.x, -uv.y, pz);
        float spec = pow(max(dot(n, normalize(vec3(-0.45, 0.65, 0.85))), 0.0), 22.0);
        float fres = pow(1.0 - pz, 2.4);
        col = vColor * (0.72 + 0.28 * pz) + vec3(0.96, 0.94, 0.90) * (spec * 0.42 + fres * 0.16);
        alpha *= smoothstep(1.0, 0.35, r) * 0.68;
      } else {
        // Fine metallic micro-grain (0: champagne silver, 1: soft platinum, 2: subtle warm gold)
        float pz = sqrt(max(0.0, 1.0 - r2));
        vec3 n = vec3(uv.x, -uv.y, pz);
        float key = max(dot(n, normalize(vec3(-0.5, 0.68, 0.85))), 0.0);
        float spec = pow(max(dot(n, normalize(vec3(-0.28, 0.42, 0.92))), 0.0), 20.0);
        col = vColor * (0.58 + 0.42 * key) + vec3(0.97, 0.94, 0.88) * (spec * 0.34 + vGlint * 0.35);
        col += vec3(0.90, 0.84, 0.72) * vScat * 0.08;
        alpha *= smoothstep(1.0, 0.42, r);
      }

      if (alpha < 0.012) discard;
      gl_FragColor = vec4(col, alpha);
    }
  `;

  // Restrained, architectural luxury palette
  function pickParticleColor(type) {
    if (type === 0) {
      // Champagne silver
      return [[0.89, 0.87, 0.83], [0.81, 0.79, 0.75], [0.85, 0.83, 0.79]][Math.floor(rand() * 3)];
    }
    if (type === 1) {
      // Soft platinum
      return [[0.85, 0.87, 0.89], [0.74, 0.77, 0.80], [0.80, 0.82, 0.85]][Math.floor(rand() * 3)];
    }
    if (type === 2) {
      // Subtle warm gold (sparing accent)
      return [[0.80, 0.70, 0.54], [0.74, 0.64, 0.48], [0.84, 0.75, 0.59]][Math.floor(rand() * 3)];
    }
    if (type === 3) {
      // Translucent pearl
      return [0.92, 0.90, 0.88];
    }
    // Minimal ambient dust
    return rand() > 0.5 ? [0.83, 0.81, 0.77] : [0.76, 0.79, 0.82];
  }

  let renderer, scene, camera, glyphMesh, glyphMat, glyphGeo, points, pointGeo, pointMat, currentTex;
  let animId = null;
  let isVisible = false;
  let hasStarted = false;
  let formClock = 0;
  let lastTs = 0;
  let disposed = false;
  let currentModeKey = '';

  let worldW = 10;
  let worldH = 4;
  const cameraZ = 8.4;

  // Physics arrays
  let particleCount = 0;
  let homeX, homeY, homeZ;
  let dispX, dispY, dispZ;
  let velX, velY, velZ;
  let scatArr, pSeedArr, pMagArr, pTypeArr;

  // Pointer & soft trail state (drives both particle dispersion & solid glyph fragmentation!)
  const pointer = {
    active: false,
    x: 0, y: 0,
    sx: 0, sy: 0,
    vx: 0, vy: 0,
    ndcX: 0, ndcY: 0,
    sNdcX: 0, sNdcY: 0,
    isTouch: false,
  };
  const trailPos = Array.from({ length: 5 }, () => new THREE.Vector2(99, 99));
  const trailStr = [0, 0, 0, 0, 0];
  let trailTimer = 0;

  function buildScene(width, height, assets) {
    const isMobile = width < 820;
    const isTablet = width >= 820 && width < 1180;

    camera.aspect = width / Math.max(height, 1);
    camera.fov = isMobile ? 36 : 32;
    camera.updateProjectionMatrix();

    const vFov = (camera.fov * Math.PI) / 180;
    worldH = 2 * Math.tan(vFov * 0.5) * cameraZ;
    worldW = worldH * camera.aspect;

    // Fit wordmark cleanly inside generous architectural negative space
    const glyphW = Math.max(1, assets.maxX - assets.minX);
    const glyphH = Math.max(1, assets.maxY - assets.minY);
    const fitW = worldW * (isMobile ? 0.88 : 0.84);
    const fitH = worldH * (isMobile ? 0.52 : 0.38);
    const scale = Math.min(fitW / glyphW, fitH / glyphH);

    // Shift wordmark slightly above vertical center to balance the rule & subtitle cleanly
    const yLift = worldH * (isMobile ? 0.08 : 0.075);
    const cx = (assets.minX + assets.maxX) * 0.5;
    const cy = (assets.minY + assets.maxY) * 0.5;

    // Exact world rect matching full texture canvas
    const planeW = assets.cw * scale;
    const planeH = assets.ch * scale;
    const planeCenterX = (assets.cw * 0.5 - cx) * scale;
    const planeCenterY = -(assets.ch * 0.5 - cy) * scale + yLift;

    if (currentTex && currentTex !== assets.texture) currentTex.dispose();
    currentTex = assets.texture;

    if (glyphGeo) glyphGeo.dispose();
    glyphGeo = new THREE.PlaneGeometry(planeW, planeH);
    const maskRadius = isMobile ? 1.15 : 1.02;

    if (!glyphMat) {
      glyphMat = new THREE.ShaderMaterial({
        vertexShader: GLYPH_VERT,
        fragmentShader: GLYPH_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        uniforms: {
          uMask: { value: assets.texture },
          uTexel: { value: new THREE.Vector2(1 / assets.cw, 1 / assets.ch) },
          uTime: { value: 0 },
          uFormTime: { value: reducedMotion ? 10.0 : 0.0 },
          uTotalLetters: { value: assets.totalLetters },
          uStatic: { value: reducedMotion ? 1.0 : 0.0 },
          uMaskRadius: { value: maskRadius },
          uTrailPos: { value: trailPos },
          uTrailStr: { value: trailStr },
        },
      });
    } else {
      glyphMat.uniforms.uMask.value = assets.texture;
      glyphMat.uniforms.uTexel.value.set(1 / assets.cw, 1 / assets.ch);
      glyphMat.uniforms.uTotalLetters.value = assets.totalLetters;
      glyphMat.uniforms.uMaskRadius.value = maskRadius;
    }

    if (glyphMesh) scene.remove(glyphMesh);
    glyphMesh = new THREE.Mesh(glyphGeo, glyphMat);
    glyphMesh.position.set(planeCenterX, planeCenterY, -0.02);
    scene.add(glyphMesh);

    // Dramatically reduced, refined particle population
    const glyphCount = isMobile ? 5800 : isTablet ? 9000 : 13500;
    const ambientCount = isMobile ? 70 : isTablet ? 110 : 160;
    const total = glyphCount + ambientCount;

    const edgeTarget = Math.floor(glyphCount * 0.56);
    const intTarget = glyphCount - edgeTarget;

    particleCount = total;
    const positions = new Float32Array(total * 3);
    const startPos = new Float32Array(total * 3);
    const arcVec = new Float32Array(total * 3);
    const disp = new Float32Array(total * 3);
    const colors = new Float32Array(total * 3);
    const sizes = new Float32Array(total);
    const seeds = new Float32Array(total);
    const types = new Float32Array(total);
    const letters = new Float32Array(total);
    const scats = new Float32Array(total);
    const edges = new Float32Array(total);

    homeX = new Float32Array(total);
    homeY = new Float32Array(total);
    homeZ = new Float32Array(total);
    dispX = new Float32Array(total);
    dispY = new Float32Array(total);
    dispZ = new Float32Array(total);
    velX = new Float32Array(total);
    velY = new Float32Array(total);
    velZ = new Float32Array(total);
    scatArr = scats;
    pSeedArr = seeds;
    pMagArr = new Float32Array(total);
    pTypeArr = types;

    let writeIdx = 0;

    function pushParticle(px, py, lid, isEdge) {
      if (writeIdx >= total) return;
      const i = writeIdx++;
      const i3 = i * 3;
      const jx = (rand() - 0.5) * (isEdge ? 0.8 : 1.4);
      const jy = (rand() - 0.5) * (isEdge ? 0.8 : 1.4);
      const wx = (px + jx - cx) * scale;
      const wy = -(py + jy - cy) * scale + yLift;
      const wz = randRange(-0.04, 0.08);

      // Calm, restrained initial offset (never a chaotic screen-filling storm)
      const spreadX = worldW * (isMobile ? 0.14 : 0.09);
      const spreadY = worldH * (isMobile ? 0.24 : 0.22);
      const sx = wx + randRange(-spreadX, spreadX);
      const sy = wy + randRange(-spreadY, spreadY);
      const sz = randRange(-0.95, 0.85);

      // Delicate arc
      const ax = randRange(-0.22, 0.22);
      const ay = randRange(-0.18, 0.24);
      const az = randRange(0.08, 0.36);

      // Material species: 42% champagne silver, 30% platinum, 16% subtle warm gold, 12% pearl
      const r = rand();
      let type = 0;
      if (r < 0.42) type = 0;
      else if (r < 0.72) type = 1;
      else if (r < 0.88) type = 2;
      else type = 3;

      const rgb = pickParticleColor(type);
      const sizeBase = type === 3 ? randRange(2.0, 3.5) : randRange(1.35, 2.75);
      const size = sizeBase * (isMobile ? 0.72 : isTablet ? 0.88 : 1.0);

      positions[i3] = wx; positions[i3 + 1] = wy; positions[i3 + 2] = wz;
      homeX[i] = wx; homeY[i] = wy; homeZ[i] = wz;
      startPos[i3] = sx; startPos[i3 + 1] = sy; startPos[i3 + 2] = sz;
      arcVec[i3] = ax; arcVec[i3 + 1] = ay; arcVec[i3 + 2] = az;
      colors[i3] = rgb[0]; colors[i3 + 1] = rgb[1]; colors[i3 + 2] = rgb[2];
      sizes[i] = size;
      seeds[i] = rand();
      types[i] = type;
      letters[i] = Math.max(0, lid - 1);
      edges[i] = isEdge ? 1.0 : 0.0;
      pMagArr[i] = rand() < 0.26 ? 1 : 0;
    }

    // Whisper-quiet ambient dust first (subtle depth behind typography)
    for (let i = 0; i < ambientCount; i++) {
      const idx = writeIdx++;
      const i3 = idx * 3;
      const wx = randRange(-worldW * 0.56, worldW * 0.56);
      const wy = randRange(-worldH * 0.46, worldH * 0.46);
      const wz = randRange(-2.4, 0.9);
      const rgb = pickParticleColor(4);
      positions[i3] = wx; positions[i3 + 1] = wy; positions[i3 + 2] = wz;
      homeX[idx] = wx; homeY[idx] = wy; homeZ[idx] = wz;
      startPos[i3] = wx; startPos[i3 + 1] = wy; startPos[i3 + 2] = wz;
      colors[i3] = rgb[0]; colors[i3 + 1] = rgb[1]; colors[i3 + 2] = rgb[2];
      sizes[idx] = randRange(1.2, 2.5) * (isMobile ? 0.78 : 1.0);
      seeds[idx] = rand();
      types[idx] = 4;
      letters[idx] = 0;
      edges[idx] = 0;
      pMagArr[idx] = 0;
    }

    if (assets.interiorPool.length > 0) {
      for (let i = 0; i < intTarget; i++) {
        const packed = assets.interiorPool[Math.floor(rand() * assets.interiorPool.length)];
        const px = packed & 0xfff;
        const py = (packed >>> 12) & 0xfff;
        pushParticle(px, py, assets.letterIdxMap[py * assets.cw + px], false);
      }
    }
    if (assets.edgePool.length > 0) {
      for (let i = 0; i < edgeTarget; i++) {
        const packed = assets.edgePool[Math.floor(rand() * assets.edgePool.length)];
        const px = packed & 0xfff;
        const py = (packed >>> 12) & 0xfff;
        pushParticle(px, py, assets.letterIdxMap[py * assets.cw + px], true);
      }
    }

    particleCount = writeIdx;
    if (pointGeo) pointGeo.dispose();
    pointGeo = new THREE.BufferGeometry();
    pointGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pointGeo.setAttribute('aStartPos', new THREE.BufferAttribute(startPos, 3));
    pointGeo.setAttribute('aArcVec', new THREE.BufferAttribute(arcVec, 3));
    pointGeo.setAttribute('aDisp', new THREE.BufferAttribute(disp, 3));
    pointGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    pointGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    pointGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    pointGeo.setAttribute('aType', new THREE.BufferAttribute(types, 1));
    pointGeo.setAttribute('aLetter', new THREE.BufferAttribute(letters, 1));
    pointGeo.setAttribute('aScat', new THREE.BufferAttribute(scats, 1));
    pointGeo.setAttribute('aEdge', new THREE.BufferAttribute(edges, 1));
    pointGeo.setDrawRange(0, particleCount);

    if (!pointMat) {
      pointMat = new THREE.ShaderMaterial({
        vertexShader: PARTICLE_VERT,
        fragmentShader: PARTICLE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        uniforms: {
          uTime: { value: 0 },
          uFormTime: { value: reducedMotion ? 10.0 : 0.0 },
          uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
          uStatic: { value: reducedMotion ? 1.0 : 0.0 },
        },
      });
    } else {
      pointMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    }

    if (points) scene.remove(points);
    points = new THREE.Points(pointGeo, pointMat);
    points.position.z = 0.02;
    points.frustumCulled = false;
    scene.add(points);
  }

  function stepPhysics(t, dt) {
    if (!pointGeo) return;
    const dispAttr = pointGeo.getAttribute('aDisp');
    const scatAttr = pointGeo.getAttribute('aScat');
    const dArr = dispAttr.array;

    const px = pointer.sx;
    const py = pointer.sy;
    const pvx = clamp(pointer.vx, -6, 6);
    const pvy = clamp(pointer.vy, -6, 6);
    const active = pointer.active && !reducedMotion;

    // Update trailing dissolution wake positions (index 0 tracks live pointer)
    if (active) {
      trailPos[0].set(px, py);
      trailStr[0] += (1.0 - trailStr[0]) * Math.min(1, dt * 11.0);
      trailTimer += dt;
      if (trailTimer > 0.085) {
        trailTimer = 0;
        for (let k = 4; k >= 2; k--) {
          trailPos[k].copy(trailPos[k - 1]);
          trailStr[k] = trailStr[k - 1] * 0.86;
        }
        trailPos[1].set(px, py);
        trailStr[1] = 0.88;
      }
    } else {
      trailStr[0] = Math.max(0, trailStr[0] - dt * 1.4);
    }
    for (let k = 1; k < 5; k++) {
      trailStr[k] = Math.max(0, trailStr[k] - dt * 0.78);
    }

    const radius = pointer.isTouch ? 1.44 : 1.22;
    const radiusMag = radius * 1.35;
    const radius2 = radius * radius;
    const radiusMag2 = radiusMag * radiusMag;
    const dampBase = Math.pow(0.89, dt * 60);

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

      const isAmbient = pTypeArr[i] > 3.5;

      if (active && !isAmbient && formClock > 0.5) {
        const rx = homeX[i] + dx - px;
        const ry = homeY[i] + dy - py;
        const d2 = rx * rx + ry * ry;
        if (d2 < radiusMag2) {
          const sd = pSeedArr[i];
          const d = Math.sqrt(d2) || 0.001;
          const invD = 1 / d;
          const nx = rx * invD;
          const ny = ry * invD;

          if (pMagArr[i] > 0.5 && d > 0.18 && d < radiusMag) {
            // Delicate magnetic drift following cursor
            const mf = 1 - d / radiusMag;
            const pull = mf * (3.6 + sd * 2.2) * dt;
            const orb = mf * 1.35 * dt * (sd > 0.5 ? 1 : -1);
            vx += -nx * pull - ny * orb + pvx * 0.35 * mf * dt;
            vy += -ny * pull + nx * orb + pvy * 0.35 * mf * dt;
            vz += Math.sin(t * 1.4 + sd * 18) * 0.55 * mf * dt;
            sc = Math.min(1.0, sc + mf * 3.4 * dt);
            anyMoved = true;
          } else if (d2 < radius2) {
            // Refined fluid parting — gentle silk separation, never explosive
            const f = 1 - d / radius;
            const fall = f * f;
            const curl = Math.sin((homeY[i] + dy) * 2.4 + t * 0.6 + sd * 9.0) * 0.42;
            const push = fall * (9.2 + sd * 4.8) * dt;
            vx += (nx - ny * curl) * push + pvx * 0.42 * fall * dt;
            vy += (ny + nx * curl) * push + pvy * 0.42 * fall * dt;
            vz += (sd - 0.38) * fall * 5.2 * dt;
            sc = Math.min(1.0, sc + f * 4.4 * dt);
            anyMoved = true;
          }
        }
      }

      if (sc > 0.001 || Math.abs(dx) > 0.0006 || Math.abs(dy) > 0.0006 || Math.abs(dz) > 0.0006 || Math.abs(vx) > 0.0006 || Math.abs(vy) > 0.0006) {
        const sd = pSeedArr[i];
        const k = 9.5 + sd * 6.5;
        const arcReturn = (sd > 0.5 ? 0.72 : -0.72) * sc;
        vx += (-dx * k - dy * arcReturn) * dt;
        vy += (-dy * k + dx * arcReturn) * dt;
        vz += (-dz * k) * dt;

        const damp = dampBase * (0.985 + sd * 0.014);
        vx *= damp; vy *= damp; vz *= damp;
        dx += vx * dt; dy += vy * dt; dz += vz * dt;
        sc = Math.max(0, sc - dt * (active ? 0.48 : 0.76));

        if (Math.abs(dx) < 0.0004 && Math.abs(dy) < 0.0004 && Math.abs(dz) < 0.0004 && Math.abs(vx) < 0.0004 && Math.abs(vy) < 0.0004 && sc < 0.002) {
          dx = dy = dz = vx = vy = vz = sc = 0;
        } else {
          anyMoved = true;
        }
        dispX[i] = dx; dispY[i] = dy; dispZ[i] = dz;
        velX[i] = vx; velY[i] = vy; velZ[i] = vz;
        scatArr[i] = sc;
        const i3 = i * 3;
        dArr[i3] = dx; dArr[i3 + 1] = dy; dArr[i3 + 2] = dz;
      }
    }

    if (anyMoved) {
      dispAttr.needsUpdate = true;
      scatAttr.needsUpdate = true;
    }
  }

  function updatePointer(clientX, clientY, isTouch) {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -(((clientY - rect.top) / rect.height) * 2 - 1);
    const wx = ndcX * (worldW * 0.5);
    const wy = ndcY * (worldH * 0.5);

    if (!pointer.active) {
      pointer.sx = wx; pointer.sy = wy;
      pointer.vx = 0; pointer.vy = 0;
    }
    pointer.x = wx; pointer.y = wy;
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

  function animate(ts) {
    if (disposed || !isVisible) { animId = null; return; }
    animId = requestAnimationFrame(animate);

    if (!lastTs) lastTs = ts;
    const dt = Math.min((ts - lastTs) / 1000, 0.045);
    lastTs = ts;

    const t = ts * 0.001;
    if (hasStarted) {
      formClock += dt;
      if (formClock > 2.35) stage.classList.add('legacy-formed');
    }

    const prevSx = pointer.sx, prevSy = pointer.sy;
    const pLerp = 1 - Math.exp(-dt * 12);
    pointer.sx += (pointer.x - pointer.sx) * pLerp;
    pointer.sy += (pointer.y - pointer.sy) * pLerp;
    pointer.vx = dt > 0.001 ? (pointer.sx - prevSx) / dt : 0;
    pointer.vy = dt > 0.001 ? (pointer.sy - prevSy) / dt : 0;

    // Very restrained camera poise (barely-perceptible architectural depth shift)
    const cLerp = 1 - Math.exp(-dt * 3.0);
    pointer.sNdcX += (pointer.ndcX - pointer.sNdcX) * cLerp;
    pointer.sNdcY += (pointer.ndcY - pointer.sNdcY) * cLerp;
    camera.position.x = pointer.sNdcX * 0.22;
    camera.position.y = pointer.sNdcY * 0.11;
    camera.lookAt(0, 0, 0);

    glyphMat.uniforms.uTime.value = t;
    glyphMat.uniforms.uFormTime.value = formClock;
    pointMat.uniforms.uTime.value = t;
    pointMat.uniforms.uFormTime.value = formClock;

    stepPhysics(t, dt);
    renderer.render(scene, camera);
  }

  function startLoop() {
    if (reducedMotion || disposed) return;
    if (!animId && isVisible) {
      lastTs = 0;
      animId = requestAnimationFrame(animate);
    }
  }

  function handleResize() {
    if (!renderer || disposed) return;
    const rect = stage.getBoundingClientRect();
    const width = Math.max(300, Math.round(rect.width));
    const height = Math.max(280, Math.round(rect.height));
    const nextMode = width < 820 ? 'mobile' : width < 1180 ? 'tablet' : 'desktop';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 820 ? 1.5 : 2));
    renderer.setSize(width, height, false);
    if (nextMode !== currentModeKey) {
      currentModeKey = nextMode;
      const assets = buildTypographyAssets(width < 820, width >= 820 && width < 1180);
      buildScene(width, height, assets);
    } else {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      const vFov = (camera.fov * Math.PI) / 180;
      worldH = 2 * Math.tan(vFov * 0.5) * cameraZ;
      worldW = worldH * camera.aspect;
      if (pointMat) pointMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, width < 820 ? 1.5 : 2);
    }
    renderer.render(scene, camera);
  }

  async function boot() {
    await waitForFont();
    if (disposed) return;
    try {
      const rect = stage.getBoundingClientRect();
      const width = Math.max(300, Math.round(rect.width));
      const height = Math.max(280, Math.round(rect.height));

      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: width < 820 ? 'default' : 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 820 ? 1.5 : 2));
      renderer.setSize(width, height, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.02;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setClearColor(0x000000, 0);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(width < 820 ? 36 : 32, width / height, 0.1, 30);
      camera.position.set(0, 0, cameraZ);

      currentModeKey = width < 820 ? 'mobile' : width < 1180 ? 'tablet' : 'desktop';
      const assets = buildTypographyAssets(width < 820, width >= 820 && width < 1180);
      buildScene(width, height, assets);
      renderer.render(scene, camera);
    } catch (err) {
      console.warn('Footer signature WebGL skipped:', err);
      showStaticFallback();
      return;
    }

    stage.classList.add('legacy-is-webgl');

    window.__MNE_LEGACY__ = {
      replay() {
        formClock = 0; hasStarted = true;
        stage.classList.remove('legacy-formed');
        dispX.fill(0); dispY.fill(0); dispZ.fill(0);
        velX.fill(0); velY.fill(0); velZ.fill(0);
        scatArr.fill(0);
        trailStr.fill(0);
        pointGeo.getAttribute('aDisp').array.fill(0);
        pointGeo.getAttribute('aDisp').needsUpdate = true;
        pointGeo.getAttribute('aScat').needsUpdate = true;
      },
      setFormTime(sec) {
        formClock = sec; hasStarted = true;
        stage.classList.toggle('legacy-formed', sec >= 2.35);
        glyphMat.uniforms.uFormTime.value = sec;
        pointMat.uniforms.uFormTime.value = sec;
        renderer.render(scene, camera);
      },
      releasePointer: clearPointer,
      getState: () => ({
        particleCount,
        formClock: Number(formClock.toFixed(2)),
        isVisible,
        pointerActive: pointer.active,
        reducedMotion,
      }),
    };

    if (reducedMotion) {
      stage.classList.add('legacy-reduced', 'legacy-formed');
      window.addEventListener('resize', handleResize);
      return;
    }

    stage.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      updatePointer(e.clientX, e.clientY, false);
    }, { passive: true });
    stage.addEventListener('pointerleave', clearPointer, { passive: true });
    stage.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY, true);
    }, { passive: true });
    stage.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY, true);
    }, { passive: true });
    stage.addEventListener('touchend', clearPointer, { passive: true });
    stage.addEventListener('touchcancel', clearPointer, { passive: true });

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      disposed = true;
      if (animId) cancelAnimationFrame(animId);
      showStaticFallback();
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
          if (entry.isIntersecting) {
            if (!hasStarted) { hasStarted = true; formClock = 0; }
            startLoop();
          } else if (animId) {
            cancelAnimationFrame(animId);
            animId = null;
          }
        });
      }, { threshold: 0.1 });
      io.observe(stage);
    } else {
      isVisible = true;
      hasStarted = true;
      startLoop();
    }

    let rTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(rTimer);
      rTimer = setTimeout(handleResize, 160);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && animId) { cancelAnimationFrame(animId); animId = null; }
      else if (!document.hidden && isVisible) startLoop();
    });
  }

  boot();
})();
