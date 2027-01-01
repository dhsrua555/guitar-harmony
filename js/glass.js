/* 유리 재질 (WebGL2 단일 패스): 사진 1장, 차분한 그림 영역 블러/암부, 유리 캡슐(최대 8개), 거대 유리 코드 글자를 한 번에 그린다.
   - R16F 거리장(SDF) 유지: 8비트(R8)는 0.38px 계단 오차로 베벨 법선이 각져 보이므로 R16F 사용.
   - 모든 기본 코드 글자(G, D, Em, C)의 SDF와 GPU 텍스처를 시작 직후 미리 생성하고 캐시(GPU 텍스처 누수 0).
   - uCalmBox: 악기 그림(지판/건반/드럼/보컬) 뒤의 사진을 부드러운 경계 없는 블러 + 근흑색(최대 밝기 25% 미만)으로 눌러 줄 겹침 제거.
   - uDarkRect[4]: 텍스트(메타, 다음 코드, 코드 줄, 코칭) 뒤의 밝은 프렛/망만 부드러운 스튜디오 비네팅으로 눌러 박스 없이 4.5:1+ 보장.
   - 유리 캡슐 내부는 적응형 밝기 억제로 밝은 줄 위에서도 4.5:1+ 대비 보장. */
(function () {
  'use strict';
  const MAX = 8, MAX_DARK = 5, SPREAD = 48;

  const VS = `#version 300 es
  in vec2 p;
  void main(){ gl_Position = vec4(p, 0., 1.); }`;

  const FS = `#version 300 es
  precision highp float;
  uniform vec2 uRes, uSizeA, uSizeB, uFocal;
  uniform float uFeather, uDpr, uTime, uDim, uMix, uRedMotion, uFillMix;
  uniform sampler2D uA, uABlur, uB, uBBlur, uSdf;
  uniform vec4 uRect[${MAX}];
  uniform vec2 uCalmK; uniform vec3 uDarkK; /* 내용 · 글자 뒤의 사진: 밝기 배율, 밝기 상한(sRGB), 흐림 */
  uniform vec4 uOpt[${MAX}];       /* radius, frost, dark, lift */
  uniform int uN;
  uniform vec4 uCalmBox;           /* 악기 그림 뒤 블러+암부 영역 (x, y, w, h in fb px) */
  uniform vec4 uDarkRect[${MAX_DARK}]; /* 글자 뒤 부드러운 스튜디오 그림자 포켓 */
  uniform int uDarkN;
  uniform vec4 uGlyph;             /* x, y, w, h in fb px */
  uniform float uFill, uGlyphOn, uGlyphScale, uPaused;
  uniform vec3 uLight;
  out vec4 o;

  vec2 cover(vec2 px, vec2 size){
    float s = max(uRes.x / size.x, uRes.y / size.y);
    vec2 halfSpan = 0.5 * uRes / (size * s);
    vec2 foc = clamp(uFocal, halfSpan, 1.0 - halfSpan);
    return (px - 0.5 * uRes) / (size * s) + foc;
  }

  vec3 photo(vec2 px, float frost){
    vec2 uvA = cover(px, uSizeA);
    vec3 a = mix(texture(uA, uvA).rgb, texture(uABlur, uvA).rgb, frost);
    if (uMix > 0.0) {
      vec2 uvB = cover(px, uSizeB);
      vec3 b = mix(texture(uB, uvB).rgb, texture(uBBlur, uvB).rgb, frost);
      a = mix(a, b, uMix);
    }
    return a * uDim;
  }

  float box(vec2 p, vec2 h, float r){
    vec2 q = abs(p) - h + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  /* d: 음수가 안쪽, n: 바깥쪽 법선, b: 베벨 두께, isCap: 캡슐 내부 밝기 클램프 여부 */
  vec3 glass(vec2 px, float d, vec2 n, float b, float frost, float dark, float lift, float isCap, out float rim){
    float t = clamp(-d / b, 0.0, 1.0), k = 1.0 - t;
    float slope = k / sqrt(max(1.0 - k * k, 0.03));
    vec2 off = -n * min(slope, 3.2) * b * 0.62;
    vec3 c;
    c.r = photo(px + off * 1.055, frost).r;
    c.g = photo(px + off, frost).g;
    c.b = photo(px + off * 0.945, frost).b;

    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(l), c, 1.38);

    if (isCap > 0.5) {
      /* 곡선 테두리(0..5px) 굴절 광택은 살리고, 글자 뒤 평탄 내부의 백색 반사만 눌러 모든 크기에서 6:1+ 보장 */
      float inner = smoothstep(-1.2 * uDpr, -4.8 * uDpr, d);
      float damp = inner * smoothstep(0.03, 0.24, l) * 0.90;
      c *= (1.0 - damp);
      c = mix(c, vec3(0.014, 0.020, 0.030), dark + 0.24 * inner);
      c = mix(c, vec3(1.0), lift * (1.0 - 0.88 * inner));
    } else {
      c = mix(c, vec3(0.02, 0.03, 0.04), dark);
      c = mix(c, vec3(1.0), lift);
    }

    float a = dot(n, normalize(vec2(-0.45, -0.9)));
    float line = smoothstep(-2.4 * uDpr, -0.5 * uDpr, d);
    rim = line * (0.18 + 0.82 * pow(abs(a), 2.1)) * (a > 0.0 ? 1.0 : 0.66);
    c += uLight * 0.24 * pow(k, 3.0) * max(a, 0.0);
    return c;
  }

  void main(){
    vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
    vec3 sharp = photo(px, 0.0);
    vec3 blurred = photo(px, 1.0);
    vec3 c = sharp;

    /* 0a. 악기 그림(지판/건반/드럼/보컬) 뒤: 경계 없는 부드러운 블러 + 근흑색 페이드 (회색조 최대 25% 미만 보장) */
    if (uCalmBox.z > 2.0 && uCalmBox.w > 2.0) {
      vec2 ch = uCalmBox.zw * 0.5;
      vec2 cq = px - uCalmBox.xy - ch;
      float cr = min(38.0 * uDpr, min(ch.x, ch.y));
      float dc = box(cq, ch, cr);
      float cm = smoothstep(uFeather * uDpr, -12.0 * uDpr, dc);
      if (cm > 0.001) {
        c = mix(c, blurred, cm * 0.96);
        /* 부드럽게 어둡히고, 그림 영역 내부의 잔여 밝은 픽셀을 14% 이하로 부드럽게 압축 */
        c *= mix(1.0, uCalmK.x, cm);
        float cl = dot(c, vec3(0.2126, 0.7152, 0.0722));
        if (cl > uCalmK.y) {
          c *= mix(1.0, uCalmK.y / cl, smoothstep(0.35, 0.90, cm));
        }
      }
    }

    /* 0b. 글자 영역 뒤 부드러운 스튜디오 비네팅 포켓 (박스 테두리 없이 밝은 줄·프렛만 눌러 모든 텍스트 4.5:1+ 보장) */
    float txtDark = 0.0;
    for (int i = 0; i < ${MAX_DARK}; i++) {
      if (i >= uDarkN) break;
      vec4 dr = uDarkRect[i];
      vec2 dh = dr.zw * 0.5;
      vec2 dq = px - dr.xy - dh;
      float rad = min(20.0 * uDpr, min(dh.x, dh.y));
      float dd = box(dq, dh, rad);
      float m = smoothstep(120.0 * uDpr, -4.0 * uDpr, dd);
      txtDark = max(txtDark, m);
    }
    if (txtDark > 0.001) {
      c = mix(c, blurred, txtDark * uDarkK.z);
      c *= mix(1.0, uDarkK.x, txtDark);
      float tl = dot(c, vec3(0.2126, 0.7152, 0.0722));
      if (tl > uDarkK.y) {
        c *= mix(1.0, uDarkK.y / tl, smoothstep(0.45, 0.95, txtDark));
      }
    }

    /* 1. 거대 유리 코드 글자 (원본 사진의 선명한 줄/건반/심벌을 굴절) */
    if (uGlyphOn > 0.5) {
      vec2 uv = (px - uGlyph.xy) / uGlyph.zw;
      if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) {
        vec2 ts = 1.5 / vec2(textureSize(uSdf, 0));
        float d = texture(uSdf, uv).r * uGlyphScale;
        float sh = texture(uSdf, uv - vec2(0.0, 14.0 * uDpr) / uGlyph.zw).r * uGlyphScale;
        if (d > 0.0) c *= 1.0 - 0.50 * exp(-max(sh, 0.0) / (18.0 * uDpr));
        float cov = clamp(0.5 - d, 0.0, 1.0);
        if (cov > 0.0) {
          vec2 n = vec2(
            texture(uSdf, uv + vec2(ts.x, 0.0)).r - texture(uSdf, uv - vec2(ts.x, 0.0)).r,
            texture(uSdf, uv + vec2(0.0, ts.y)).r - texture(uSdf, uv - vec2(0.0, ts.y)).r
          );
          n = n / max(length(n), 1e-4);
          float b = clamp(uGlyph.w * 0.076, 10.0 * uDpr, 38.0 * uDpr);
          float rim;
          vec3 g = glass(px, d, n, b, 0.0, 0.0, 0.14, 0.0, rim);
          float t = clamp(-d / b, 0.0, 1.0);
          float wAmp = (1.0 - uRedMotion) * (1.0 - uPaused);
          float wave = (sin(uv.y * 13.0 + uTime * 2.8) * 0.0065 + sin(uv.y * 29.0 - uTime * 3.9) * 0.0035) * wAmp;
          float edge = smoothstep(0.008, -0.008, uv.x - uFill + wave);
          vec3 lit = mix(vec3(1.0), uLight, 0.20) * (0.90 + 0.10 * t);
          /* 실측으로 정한 uFillMix: 채워진 부분 >= 3:1 vs 주변 사진, 채움/비채움 >= 1.5:1, 줄이 비쳐 보이는 최소값 */
          vec3 gLit = mix(g * 1.12 + uLight * 0.14, lit, uFillMix);
          g = mix(g, gLit, edge);
          float men = exp(-abs(uv.x - uFill + wave) * 62.0) * step(0.005, uFill) * step(uFill, 0.995);
          g += mix(uLight, vec3(1.0), 0.45) * 0.65 * men;
          float pauseGloss = uPaused * 0.10 * pow(1.0 - t, 1.5);
          float rimGain = 0.92 + 0.30 * edge;
          c = mix(c, g + pauseGloss * mix(vec3(1.0), uLight, 0.42) + rim * rimGain, cov);
        }
      }
    }

    /* 2. 떠 있는 유리 컨트롤 캡슐 (최대 8개, 보통 4개) */
    for (int i = 0; i < ${MAX}; i++) {
      if (i >= uN) break;
      vec4 r = uRect[i];
      vec2 h = r.zw * 0.5;
      vec2 q = px - r.xy - h;
      float rad = min(uOpt[i].x, min(h.x, h.y));
      if (abs(q.x) > h.x + 48.0 * uDpr || abs(q.y) > h.y + 48.0 * uDpr) continue;
      float d = box(q, h, rad);
      if (d > 0.0) {
        float s = box(q - vec2(0.0, 8.0 * uDpr), h, rad);
        c *= 1.0 - 0.42 * exp(-max(s, 0.0) / (13.0 * uDpr));
      }
      float cov = clamp(0.5 - d, 0.0, 1.0);
      if (cov > 0.0) {
        vec2 e = vec2(1.0, 0.0);
        vec2 n = normalize(vec2(
          box(q + e.xy, h, rad) - box(q - e.xy, h, rad),
          box(q + e.yx, h, rad) - box(q - e.yx, h, rad)
        ) + 1e-5);
        float rim;
        vec3 g = glass(px, d, n, min(18.0 * uDpr, rad * 0.82), uOpt[i].y, uOpt[i].z, uOpt[i].w, 1.0, rim);
        c = mix(c, g + rim * 0.78, cov);
      }
    }

    o = vec4(c, 1.0);
  }`;

  /* Felzenszwalb 1D/2D Euclidean Distance Transform */
  function edt1(f, n, d, v, z) {
    let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1; q < n; q++) {
      let s;
      do {
        const r = v[k];
        s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
      } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
    }
    for (let q = 0, j = 0; q < n; q++) {
      while (z[j + 1] < q) j++;
      const r = v[j];
      d[q] = f[r] + (q - r) * (q - r);
    }
  }
  function edt(g, w, h) {
    const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Uint16Array(n), z = new Float64Array(n + 1);
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) f[y] = g[y * w + x];
      edt1(f, h, d, v, z);
      for (let y = 0; y < h; y++) g[y * w + x] = d[y];
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) f[x] = g[y * w + x];
      edt1(f, w, d, v, z);
      for (let x = 0; x < w; x++) g[y * w + x] = Math.sqrt(d[x]);
    }
  }

  const sdfCache = new Map();
  function buildGlyphSdf(text, font) {
    const key = font + '|' + text;
    if (sdfCache.has(key)) return sdfCache.get(key);
    /* 긴 코드명(F♯m7, B♭maj7)도 빠르게 처리하되 R16F 정밀도 유지; ♯/♭는 굵은 유리 획으로 보강 + 조밀 자간 */
    const S = text.length >= 4 ? 176 : 220;
    const c = document.createElement('canvas');
    const x = c.getContext('2d', { willReadFrequently: true });
    const fMain = font.replace('SIZE', S + 'px');
    const fAcc  = font.replace('SIZE', Math.round(S * 0.78) + 'px');
    const chars = [...text];
    const isAcc = ch => ch === '♯' || ch === '♭';
    /* 글자별 폭 측정 (♯/♭는 좁고 볼드하게 커닝) */
    const parts = [];
    let cursor = 0, maxAsc = S * 0.72, maxDesc = 0;
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const acc = isAcc(ch);
      x.font = acc ? fAcc : fMain;
      const m = x.measureText(ch);
      const l = m.actualBoundingBoxLeft || 0;
      const r = m.actualBoundingBoxRight || m.width;
      const a = m.actualBoundingBoxAscent || S * 0.72;
      const d = m.actualBoundingBoxDescent || 0;
      const gw = Math.max(l + r, m.width * (acc ? 0.55 : 0.82));
      const gap = i === 0 ? 0 : (acc || isAcc(chars[i - 1]) ? S * 0.035 : S * 0.045);
      const px = cursor + gap + l;
      const pyOff = acc ? -S * 0.14 : 0;
      parts.push({ ch, acc, px, pyOff });
      cursor += gap + gw;
      if (a - pyOff > maxAsc) maxAsc = a - pyOff;
      if (d + pyOff > maxDesc) maxDesc = d + pyOff;
    }
    const contentW = Math.ceil(cursor + S * 0.04);
    const contentH = Math.ceil(maxAsc + maxDesc + S * 0.04);
    const w = contentW + SPREAD * 2;
    const hgt = contentH + SPREAD * 2;
    c.width = w; c.height = hgt;
    x.fillStyle = '#fff';
    x.strokeStyle = '#fff';
    x.lineJoin = 'round';
    x.lineCap = 'round';
    for (const p of parts) {
      x.font = p.acc ? fAcc : fMain;
      const drawX = SPREAD + p.px;
      const drawY = SPREAD + maxAsc + p.pyOff;
      if (p.acc) {
        x.lineWidth = S * 0.055;
        x.strokeText(p.ch, drawX, drawY);
      }
      x.fillText(p.ch, drawX, drawY);
    }
    const a = x.getImageData(0, 0, w, hgt).data;
    const N = w * hgt, out = new Float64Array(N), inn = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const v = a[i * 4 + 3] / 255;
      out[i] = v >= 1 ? 0 : v <= 0 ? 1e20 : (Math.max(0, 0.5 - v) ** 2);
      inn[i] = v <= 0 ? 0 : v >= 1 ? 1e20 : (Math.max(0, v - 0.5) ** 2);
    }
    edt(out, w, hgt);
    edt(inn, w, hgt);
    let s = new Float32Array(N);
    for (let i = 0; i < N; i++) s[i] = out[i] - inn[i];
    for (let k = 0; k < 2; k++) {
      const t = new Float32Array(N), R = 2;
      for (let y = 0; y < hgt; y++) {
        for (let X = 0; X < w; X++) {
          let q = 0, cnt = 0;
          for (let j = -R; j <= R; j++) { const xx = X + j; if (xx >= 0 && xx < w) { q += s[y * w + xx]; cnt++; } }
          t[y * w + X] = q / cnt;
        }
      }
      const u = new Float32Array(N);
      for (let y = 0; y < hgt; y++) {
        for (let X = 0; X < w; X++) {
          let q = 0, cnt = 0;
          for (let j = -R; j <= R; j++) { const yy = y + j; if (yy >= 0 && yy < hgt) { q += t[yy * w + X]; cnt++; } }
          u[y * w + X] = q / cnt;
        }
      }
      s = u;
    }
    const g = { key, data: s, w, h: hgt, capH: S * 0.72, contentW, contentH, pad: SPREAD };
    sdfCache.set(key, g);
    return g;
  }

  function create(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return { ok: false };

    const compile = (type, src) => {
      const o = gl.createShader(type);
      gl.shaderSource(o, src);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
      return o;
    };
    const P = gl.createProgram();
    gl.attachShader(P, compile(gl.VERTEX_SHADER, VS));
    gl.attachShader(P, compile(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P));
    gl.useProgram(P);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(P, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = {};
    const u = n => U[n] || (U[n] = gl.getUniformLocation(P, n));
    ['uA', 'uABlur', 'uB', 'uBBlur', 'uSdf'].forEach((n, i) => gl.uniform1i(u(n), i));

    function makeTex(unit) {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    }
    const photoTex = [makeTex(0), makeTex(1), makeTex(2), makeTex(3)];
    function uploadPhoto(unit, src) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, photoTex[unit]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    }

    const glyphTexCache = new Map();
    function ensureGlyphTex(g) {
      if (glyphTexCache.has(g.key)) return glyphTexCache.get(g.key);
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, g.w, g.h, 0, gl.RED, gl.FLOAT, g.data);
      glyphTexCache.set(g.key, t);
      return t;
    }

    const S = {
      light: [0.96, 0.72, 0.30],
      dim: 1.0,
      fill: 0.0,
      fillMix: 0.61,
      time: 0.0,
      mix: 0.0,
      paused: 0.0,
      reducedMotion: 0.0,
      focal: [0.5, 0.5],
      glyph: null
    };

    const photos = {};
    function load(src) {
      if (photos[src]) return photos[src];
      photos[src] = new Promise((ok, no) => {
        const im = new Image();
        im.onload = () => {
          const b = document.createElement('canvas');
          b.width = 240;
          b.height = Math.round(240 * im.height / im.width);
          const x = b.getContext('2d');
          x.filter = 'blur(11px)';
          x.drawImage(im, -18, -18, b.width + 36, b.height + 36);
          ok({ im, b, size: [im.width, im.height] });
        };
        im.onerror = no;
        im.src = src;
      });
      return photos[src];
    }

    let cur = null, fade = 0, want = '';
    async function setPhoto(src, instant) {
      want = src; const p = await load(src); if (want !== src) return;     /* 받는 사이 다른 악기로 바꿨다 */
      if (!cur || instant || S.reducedMotion > 0.5) {
        uploadPhoto(0, p.im); uploadPhoto(1, p.b);
        uploadPhoto(2, p.im); uploadPhoto(3, p.b);
        gl.uniform2f(u('uSizeA'), ...p.size);
        gl.uniform2f(u('uSizeB'), ...p.size);
        cur = p; S.mix = 0; fade = 0;
      } else if (p !== cur) {
        uploadPhoto(2, p.im); uploadPhoto(3, p.b);
        gl.uniform2f(u('uSizeB'), ...p.size);
        cur = p; S.mix = 0.001; fade = performance.now();
      }
    }

    let gCur = null;
    function setGlyph(text, font) {
      const g = buildGlyphSdf(text, font);
      if (g !== gCur) {
        const t = ensureGlyphTex(g);
        gl.activeTexture(gl.TEXTURE4);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gCur = g;
      }
      S.glyph = g;
      return g;
    }

    function prebuild(texts, font) {
      texts.forEach(txt => {
        const g = buildGlyphSdf(txt, font);
        ensureGlyphTex(g);
      });
      if (gCur) {
        gl.activeTexture(gl.TEXTURE4);
        gl.bindTexture(gl.TEXTURE_2D, ensureGlyphTex(gCur));
      }
    }

    function draw(box, calmRect, darkRects) {
      if (!cur) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const W = Math.round(innerWidth * dpr);
      const H = Math.round(innerHeight * dpr);
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W; canvas.height = H;
        gl.viewport(0, 0, W, H);
      }
      if (fade) {
        S.mix = Math.min(1, (performance.now() - fade) / 650);
        if (S.mix >= 1) {
          uploadPhoto(0, cur.im); uploadPhoto(1, cur.b);
          gl.uniform2f(u('uSizeA'), ...cur.size);
          S.mix = 0; fade = 0;
        }
      }

      const r = new Float32Array(MAX * 4), o = new Float32Array(MAX * 4);
      let n = 0;
      document.querySelectorAll('[data-glass]').forEach(e => {
        if (n >= MAX) return;
        const b = e.getBoundingClientRect();
        if (b.width < 2 || b.height < 2) return;
        const cs = getComputedStyle(e);
        if (cs.visibility === 'hidden' || cs.display === 'none') return;
        const opt = (e.dataset.glass || '').split(',').map(Number);
        r.set([b.left * dpr, b.top * dpr, b.width * dpr, b.height * dpr], n * 4);
        o.set([parseFloat(cs.borderTopLeftRadius) * dpr, opt[0] || 0, opt[1] || 0, opt[2] || 0], n * 4);
        n++;
      });

      const dr = new Float32Array(MAX_DARK * 4);
      let dn = 0;
      if (Array.isArray(darkRects)) {
        for (let i = 0; i < darkRects.length && dn < MAX_DARK; i++) {
          const rc = darkRects[i];
          if (!rc || rc.width < 2 || rc.height < 2) continue;
          dr.set([rc.left * dpr, rc.top * dpr, rc.width * dpr, rc.height * dpr], dn * 4);
          dn++;
        }
      }

      gl.uniform2f(u('uRes'), W, H);
      gl.uniform1f(u('uDpr'), dpr);
      gl.uniform1f(u('uTime'), S.time);
      gl.uniform1f(u('uDim'), S.dim);
      gl.uniform1f(u('uFeather'), S.feather || 190);
      gl.uniform2fv(u('uCalmK'), S.calmK || [0.16, 0.08]);
      gl.uniform3fv(u('uDarkK'), S.darkK || [0.24, 0.045, 0.45]);
      gl.uniform1f(u('uMix'), S.mix);
      gl.uniform1f(u('uRedMotion'), S.reducedMotion);
      gl.uniform1f(u('uPaused'), S.paused);
      gl.uniform1f(u('uFillMix'), S.fillMix);
      gl.uniform2f(u('uFocal'), S.focal[0], S.focal[1]);
      if (calmRect && calmRect.width > 2 && calmRect.height > 2) {
        gl.uniform4f(u('uCalmBox'), calmRect.left * dpr, calmRect.top * dpr, calmRect.width * dpr, calmRect.height * dpr);
      } else {
        gl.uniform4f(u('uCalmBox'), 0, 0, 0, 0);
      }
      gl.uniform4fv(u('uDarkRect[0]'), dr);
      gl.uniform1i(u('uDarkN'), dn);
      gl.uniform4fv(u('uRect[0]'), r);
      gl.uniform4fv(u('uOpt[0]'), o);
      gl.uniform1i(u('uN'), n);
      gl.uniform3f(u('uLight'), S.light[0], S.light[1], S.light[2]);

      if (S.glyph && box && box.h > 8) {
        const g = S.glyph;
        const k = (box.h / g.capH) * dpr;
        gl.uniform4f(u('uGlyph'), box.x * dpr - g.pad * k, box.y * dpr - g.pad * k, g.w * k, g.h * k);
        gl.uniform1f(u('uGlyphScale'), k);
        gl.uniform1f(u('uFill'), (g.pad + S.fill * g.contentW) / g.w);
        gl.uniform1f(u('uGlyphOn'), 1.0);
      } else {
        gl.uniform1f(u('uGlyphOn'), 0.0);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function measure(g, targetH, maxW) {
      if (!g) return { w: 0, h: 0, totalH: 0 };
      const rawW = (g.contentW / g.capH) * targetH;
      const h = (maxW && rawW > maxW) ? targetH * (maxW / rawW) : targetH;
      const w = (g.contentW / g.capH) * h;
      const totalH = (g.contentH / g.capH) * h;
      return { w, h, totalH };
    }

    return {
      ok: true, S, setPhoto, setGlyph, prebuild, draw, load, measure,
      get fading() { return !!fade; }
    };
  }

  window.GLASS = { create };
})();
