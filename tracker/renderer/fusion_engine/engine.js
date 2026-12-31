/*
 * bro.dev Fusion v3 Motion Engine
 * Clean browser global module (window.FusionEngine) with zero dependencies.
 * Load via: <script src="fusion_engine/engine.js"></script>
 */
(() => {
  'use strict';

  const DEFAULT_W = 1080;
  const DEFAULT_H = 1920;

  // Fusion v3 Palette — High-Contrast Obsidian + Cyan / Emerald / Gold / Amber / Crimson
  const C = {
    obsidian: '#070A10',
    bg:       '#070A10',
    panel:    'rgba(16, 22, 34, 0.90)',
    panelHi:  'rgba(22, 30, 46, 0.95)',
    line:     'rgba(180, 205, 255, 0.14)',
    white:    '#F6F8FC',
    muted:    '#8E9BB2',
    cyan:     '#2CE6FF',
    emerald:  '#2EE59D',
    gold:     '#FFD166',
    amber:    '#FF9F43',
    crimson:  '#FF4769',
    steel1:   '#243044',
    steel2:   '#111827',
  };

  // Easing & math helpers
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, t) => {
    const x = clamp((t - a) / Math.max(1e-5, b - a));
    return x * x * (3 - 2 * x);
  };
  const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
  const easeOutQuint = x => 1 - Math.pow(1 - clamp(x), 5);
  const spring = x => {
    const t = clamp(x);
    if (t === 0 || t === 1) return t;
    return 1 - Math.exp(-7.0 * t) * Math.cos(11.0 * t);
  };

  function createRng(seed = 99241) {
    let sd = seed >>> 0;
    return () => {
      sd = (sd * 1664525 + 1013904223) >>> 0;
      return sd / 4294967296;
    };
  }

  function hexToRgba(hex, alpha) {
    if (typeof hex !== 'string' || !hex.startsWith('#') || (hex.length !== 7 && hex.length !== 4)) {
      return hex;
    }
    const h = hex.length === 4
      ? `${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex.slice(1);
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  // Pre-rendered subtle texture grain (zero per-frame generation cost)
  function createGrainCanvas(opts = {}) {
    const width = opts.width || 270;
    const height = opts.height || 480;
    const alpha = opts.alpha !== undefined ? opts.alpha : 10;
    const rnd = opts.rnd || createRng(opts.seed !== undefined ? opts.seed : 99241);
    const grainCv = document.createElement('canvas');
    grainCv.width = width;
    grainCv.height = height;
    const gctx = grainCv.getContext('2d');
    const gimg = gctx.createImageData(width, height);
    for (let i = 0; i < gimg.data.length; i += 4) {
      const v = 128 + (rnd() - 0.5) * 60;
      gimg.data[i] = gimg.data[i + 1] = gimg.data[i + 2] = v;
      gimg.data[i + 3] = alpha;
    }
    gctx.putImageData(gimg, 0, 0);
    return grainCv;
  }

  // Ambient deterministic drifting motes
  function createMotes(opts = {}) {
    const count = opts.count !== undefined ? opts.count : 42;
    const W = opts.W || DEFAULT_W;
    const H = opts.H || DEFAULT_H;
    const colors = opts.colors || [C.cyan, C.gold, C.emerald];
    const rnd = opts.rnd || createRng(opts.seed !== undefined ? opts.seed : 99242);
    return Array.from({ length: count }, (_, i) => ({
      x: rnd() * W,
      y: rnd() * H,
      r: 1.2 + rnd() * 2.4,
      sp: 12 + rnd() * 26,
      ph: rnd() * Math.PI * 2,
      col: colors[i % colors.length],
    }));
  }

  // Deterministic spark burst seeds
  function createSparks(opts = {}) {
    const count = opts.count !== undefined ? opts.count : 28;
    const colors = opts.colors || [C.gold, C.crimson];
    const rnd = opts.rnd || createRng(opts.seed !== undefined ? opts.seed : 99243);
    return Array.from({ length: count }, (_, i) => ({
      ang: (i / count) * Math.PI * 2 + (rnd() - 0.5) * 0.25,
      spd: 140 + rnd() * 340,
      len: 12 + rnd() * 28,
      col: colors[i % colors.length],
    }));
  }

  // Lazily initialized shared defaults (mirrors render_os_u3_v3.html RNG sequence)
  let _defaults = null;
  function getDefaults() {
    if (!_defaults) {
      const rnd = createRng(99241);
      const grainCv = createGrainCanvas({ width: 270, height: 480, rnd });
      const motes = createMotes({ count: 42, W: DEFAULT_W, H: DEFAULT_H, rnd });
      const sparks = createSparks({ count: 28, rnd });
      _defaults = { grainCv, motes, sparks };
    }
    return _defaults;
  }

  // Rounded rectangle path
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Styled text with optional letter spacing and glow
  function txt(
    ctx,
    str,
    x,
    y,
    font,
    color = C.white,
    align = 'left',
    baseline = 'alphabetic',
    ls = 0,
    glow = null,
    glowBlur = 18
  ) {
    ctx.save();
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    if (ls && 'letterSpacing' in ctx) ctx.letterSpacing = `${ls}px`;
    if (glow) {
      ctx.shadowColor = glow;
      ctx.shadowBlur = glowBlur;
    }
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  // Glass/obsidian rounded panel card
  function drawCard(ctx, x, y, w, h, r, borderCol, fillCol = C.panel, glow = null, lw = 2.5) {
    ctx.save();
    if (glow) {
      ctx.shadowColor = glow;
      ctx.shadowBlur = 28;
    }
    rr(ctx, x, y, w, h, r);
    ctx.fillStyle = fillCol;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.restore();
  }

  // Glowing 3D-shaded orb with optional inner label and bottom sub-label
  function drawGlowOrb(ctx, x, y, r, color, label = '', sub = '') {
    ctx.save();
    const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r * 2.2);
    g.addColorStop(0, color);
    g.addColorStop(0.45, `${color}88`);
    g.addColorStop(1, `${color}00`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
    ctx.fill();

    const body = ctx.createRadialGradient(x - r * 0.28, y - r * 0.28, r * 0.08, x, y, r);
    body.addColorStop(0, '#FFFFFF');
    body.addColorStop(0.32, color);
    body.addColorStop(1, '#09101A');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (label) {
      txt(ctx, label, x, y + (sub ? -2 : 2), `800 ${Math.round(r * 0.62)}px InterTight`, C.obsidian, 'center', 'middle');
    }
    if (sub) {
      txt(ctx, sub, x, y + r + 30, '700 22px JetBrainsMono', color, 'center', 'alphabetic', 1.2);
    }
    ctx.restore();
  }

  // Deterministic radial spark burst + shock ring
  function drawSparks(ctx, cx, cy, age, maxAge = 0.55, scale = 1.0, colOverride = null, seedArr = null) {
    if (age < 0 || age > maxAge) return;
    const sparks = seedArr || getDefaults().sparks;
    const p = age / maxAge;
    ctx.save();
    ctx.globalAlpha = 1 - p;
    sparks.forEach(s => {
      const dist = s.spd * scale * easeOut(p);
      const x1 = cx + Math.cos(s.ang) * dist;
      const y1 = cy + Math.sin(s.ang) * dist;
      const x0 = x1 - Math.cos(s.ang) * s.len * (1 - p * 0.5);
      const y0 = y1 - Math.sin(s.ang) * s.len * (1 - p * 0.5);
      ctx.strokeStyle = colOverride || s.col;
      ctx.lineWidth = 3.5 * (1 - p * 0.6);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    });
    ctx.strokeStyle = colOverride || C.crimson;
    ctx.lineWidth = 5 * (1 - p);
    ctx.beginPath();
    ctx.arc(cx, cy, 40 + 260 * scale * easeOut(p), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Animated atmospheric obsidian background + moving perspective floor grid + motes + grain
  function drawBackground(ctx, t, opts = {}) {
    const W = opts.W || DEFAULT_W;
    const H = opts.H || DEFAULT_H;
    const accentCol = opts.accentCol || C.cyan;
    const secondaryCol = opts.secondaryCol || C.emerald;
    const danger = opts.danger || 0;
    const horizY = opts.horizY !== undefined ? opts.horizY : Math.round(H * (1280 / 1920));
    const defaults = (opts.grainCv && opts.motes) ? opts : getDefaults();
    const grainCv = opts.grainCv || defaults.grainCv;
    const motes = opts.motes || defaults.motes;

    ctx.fillStyle = opts.bg || C.obsidian;
    ctx.fillRect(0, 0, W, H);

    // Animated atmospheric light pools
    const px1 = W * 0.25 + Math.sin(t * 0.45) * 90;
    const py1 = H * 0.32 + Math.cos(t * 0.35) * 70;
    const g1 = ctx.createRadialGradient(px1, py1, 40, px1, py1, 680);
    g1.addColorStop(0, danger > 0.2 ? 'rgba(255,71,105,0.22)' : hexToRgba(accentCol, 0.14));
    g1.addColorStop(1, 'rgba(7,10,16,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const px2 = W * 0.78 + Math.cos(t * 0.40) * 80;
    const py2 = H * 0.62 + Math.sin(t * 0.50) * 60;
    const g2 = ctx.createRadialGradient(px2, py2, 40, px2, py2, 620);
    g2.addColorStop(0, danger > 0.2 ? 'rgba(255,159,67,0.18)' : hexToRgba(secondaryCol, 0.12));
    g2.addColorStop(1, 'rgba(7,10,16,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    // Subtle moving perspective floor grid
    ctx.save();
    ctx.strokeStyle = danger > 0.2 ? 'rgba(255,71,105,0.11)' : hexToRgba(accentCol, 0.08);
    ctx.lineWidth = 1.4;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(W / 2 + i * 48, horizY);
      ctx.lineTo(W / 2 + i * 190, H);
      ctx.stroke();
    }
    const scroll = (t * 42) % 64;
    for (let k = 0; k < 12; k++) {
      const f = Math.pow((k * 64 + scroll) / (12 * 64), 1.65);
      const y = horizY + f * (H - horizY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();

    // Drifting ambient data motes
    ctx.save();
    motes.forEach(m => {
      const my = (((m.y - t * m.sp) % H) + H) % H;
      const mx = m.x + Math.sin(t * 0.9 + m.ph) * 20;
      ctx.globalAlpha = 0.22 + 0.14 * Math.sin(t * 2 + m.ph);
      ctx.fillStyle = m.col;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    ctx.drawImage(grainCv, 0, 0, W, H);
  }

  // Impact camera shake from beat array: [{ t0, t1 | dur, amp, decay }]
  function getShake(t, beats = []) {
    let maxAmp = 0;
    for (let i = 0; i < beats.length; i++) {
      const b = beats[i];
      const end = b.t1 !== undefined ? b.t1 : b.t0 + (b.dur !== undefined ? b.dur : 0.50);
      if (t >= b.t0 && t < end) {
        const decay = b.decay !== undefined ? b.decay : 9.0;
        const a = (b.amp !== undefined ? b.amp : 12) * Math.exp(-(t - b.t0) * decay);
        if (a > maxAmp) maxAmp = a;
      }
    }
    if (maxAmp < 0.2) return { x: 0, y: 0 };
    return {
      x: Math.sin(t * 95) * maxAmp,
      y: Math.cos(t * 117) * maxAmp * 0.7,
    };
  }

  // Minimal progress track, glowing dot, section dots, and footer chrome
  function drawChrome(ctx, t, opts = {}) {
    const duration = opts.duration || (typeof window !== 'undefined' && window.DURATION) || 60;
    const trackX = opts.trackX !== undefined ? opts.trackX : 72;
    const trackY = opts.trackY !== undefined ? opts.trackY : 108;
    const trackW = opts.trackW !== undefined ? opts.trackW : 936;
    const footerY = opts.footerY !== undefined ? opts.footerY : 1742;
    const rightX = trackX + trackW;
    const p = clamp(t / Math.max(1e-5, duration));

    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(trackX, trackY, trackW, 4);
    const pg = ctx.createLinearGradient(trackX, 0, rightX, 0);
    pg.addColorStop(0, opts.startColor || C.cyan);
    pg.addColorStop(0.55, opts.midColor || C.gold);
    pg.addColorStop(1, opts.endColor || C.emerald);
    ctx.fillStyle = pg;
    ctx.fillRect(trackX, trackY, trackW * p, 4);

    // Glowing progress dot
    ctx.save();
    ctx.shadowColor = opts.dotGlow || C.gold;
    ctx.shadowBlur = 12;
    ctx.fillStyle = C.white;
    ctx.beginPath();
    ctx.arc(trackX + trackW * p, trackY + 2, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    let sec = 0;
    let secCount = opts.sectionCount || 6;
    if (typeof opts.section === 'number') {
      sec = opts.section;
    } else if (Array.isArray(opts.sectionBreaks)) {
      secCount = opts.sectionCount || opts.sectionBreaks.length + 1;
      sec = opts.sectionBreaks.length;
      for (let i = 0; i < opts.sectionBreaks.length; i++) {
        if (t < opts.sectionBreaks[i]) {
          sec = i;
          break;
        }
      }
    }

    if (opts.title) {
      txt(ctx, opts.title, trackX, trackY + 40, '700 20px JetBrainsMono', C.muted, 'left', 'alphabetic', 1.6);
    }
    const dotSpacing = opts.dotSpacing || 22;
    for (let i = 0; i < secCount; i++) {
      const dx = rightX - (secCount - 1 - i) * dotSpacing;
      ctx.fillStyle = i === sec ? C.gold : 'rgba(255,255,255,0.20)';
      ctx.beginPath();
      ctx.arc(dx, trackY + 33, i === sec ? 5.5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (opts.footerLeft) {
      txt(ctx, opts.footerLeft, trackX, footerY, '500 17px JetBrainsMono', 'rgba(255,255,255,0.28)', 'left', 'alphabetic', 1.4);
    }
    if (opts.footerRight !== null && opts.footerRight !== '') {
      txt(ctx, opts.footerRight || '@BRO.DEV404', rightX, footerY, '700 17px JetBrainsMono', 'rgba(255,209,102,0.52)', 'right', 'alphabetic', 1.6);
    }
  }

  // Resolve active word index using exact wordTimes when provided, else proportional spacing
  function resolveActiveWordIndex(cap, t) {
    const words = cap.words;
    if (Array.isArray(cap.wordTimes) && cap.wordTimes.length === words.length && words.length > 0) {
      let activeIdx = 0;
      for (let i = 0; i < cap.wordTimes.length; i++) {
        const wt = cap.wordTimes[i];
        const ws = typeof wt === 'number' ? wt : (wt && (wt.s !== undefined ? wt.s : wt.start));
        if (typeof ws === 'number' && t >= ws) activeIdx = i;
      }
      return activeIdx;
    }
    const prog = clamp((t - cap.s) / Math.max(0.05, cap.e - cap.s));
    return Math.min(words.length - 1, Math.floor(prog * words.length));
  }

  // Sleek safe-zone bottom captions with active-word glow & optional cap.wordTimes
  function drawCaptions(ctx, t, captions = [], opts = {}) {
    const cap = captions.find(c => t >= c.s && t <= c.e);
    if (!cap || !Array.isArray(cap.words) || cap.words.length === 0) return;

    const W = opts.W || DEFAULT_W;
    const enter = smooth(cap.s, cap.s + 0.12, t);
    const exit = 1 - smooth(cap.e - 0.10, cap.e, t);
    const a = Math.min(enter, exit);
    const activeIdx = resolveActiveWordIndex(cap, t);
    const hiWords = Array.isArray(cap.hi) ? cap.hi : [];
    const hiColor = opts.hiColor || C.gold;
    const activeColor = opts.activeColor || C.cyan;
    const sp = opts.sp !== undefined ? opts.sp : 14;
    const maxW = opts.maxW !== undefined ? opts.maxW : 910;
    const boxX = opts.boxX !== undefined ? opts.boxX : 64;
    const boxW = opts.boxW !== undefined ? opts.boxW : 952;
    const baseY = opts.baseY !== undefined ? opts.baseY : 1522;

    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = opts.font || '800 46px InterTight';
    const lines = [[]];
    let lw = 0;
    cap.words.forEach((w, idx) => {
      const mw = ctx.measureText(w).width;
      if (lw > 0 && lw + sp + mw > maxW) {
        lines.push([]);
        lw = 0;
      }
      lines[lines.length - 1].push({ w, idx, mw });
      lw += (lw > 0 ? sp : 0) + mw;
    });

    const boxH = lines.length === 1 ? 94 : 94 + (lines.length - 1) * 54;
    const boxY = baseY - (lines.length - 1) * 22;
    drawCard(ctx, boxX, boxY, boxW, boxH, 24, 'rgba(255,255,255,0.12)', 'rgba(8,12,20,0.82)', null, 1.5);

    const startY = boxY + (lines.length === 1 ? 62 : 58);
    lines.forEach((ln, li) => {
      const totW = ln.reduce((s, o, i) => s + o.mw + (i > 0 ? sp : 0), 0);
      let x = W / 2 - totW / 2;
      const y = startY + li * 58;
      ln.forEach(o => {
        const isHi = hiWords.includes(o.w);
        const isAct = o.idx === activeIdx;
        const col = isHi
          ? hiColor
          : (isAct ? activeColor : (o.idx < activeIdx ? C.white : 'rgba(246,248,252,0.52)'));
        ctx.fillStyle = col;
        ctx.shadowColor = isHi ? hiColor : (isAct ? activeColor : 'transparent');
        ctx.shadowBlur = (isHi || isAct) ? 16 : 0;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(o.w, x, y);
        ctx.shadowBlur = 0;
        x += o.mw + sp;
      });
    });
    ctx.restore();
  }

  // Create a ctx-bound FusionEngine instance for clean reel scripts
  function create(ctx, opts = {}) {
    const W = opts.W || (ctx && ctx.canvas ? ctx.canvas.width : DEFAULT_W);
    const H = opts.H || (ctx && ctx.canvas ? ctx.canvas.height : DEFAULT_H);
    const duration = opts.duration || 60;
    const rnd = createRng(opts.seed !== undefined ? opts.seed : 99241);
    const grainCv = createGrainCanvas({
      width: opts.grainW || 270,
      height: opts.grainH || 480,
      alpha: opts.grainAlpha !== undefined ? opts.grainAlpha : 10,
      rnd,
    });
    const motes = createMotes({ count: opts.moteCount, W, H, colors: opts.moteColors, rnd });
    const sparks = createSparks({ count: opts.sparkCount, colors: opts.sparkColors, rnd });

    return {
      W,
      H,
      C,
      ctx,
      duration,
      grainCv,
      motes,
      sparkSeed: sparks,
      clamp,
      lerp,
      smooth,
      easeOut,
      easeOutQuint,
      spring,
      rr: (x, y, w, h, r) => rr(ctx, x, y, w, h, r),
      txt: (str, x, y, font, color, align, baseline, ls, glow, glowBlur) =>
        txt(ctx, str, x, y, font, color, align, baseline, ls, glow, glowBlur),
      drawCard: (x, y, w, h, r, borderCol, fillCol, glow, lw) =>
        drawCard(ctx, x, y, w, h, r, borderCol, fillCol, glow, lw),
      drawGlowOrb: (x, y, r, color, label, sub) =>
        drawGlowOrb(ctx, x, y, r, color, label, sub),
      drawSparks: (cx, cy, age, maxAge, scale, colOverride) =>
        drawSparks(ctx, cx, cy, age, maxAge, scale, colOverride, sparks),
      drawBackground: (t, accentCol = C.cyan, danger = 0, extra = {}) =>
        drawBackground(ctx, t, { W, H, accentCol, danger, grainCv, motes, ...extra }),
      getShake: (t, beats) => getShake(t, beats),
      drawChrome: (t, chromeOpts = {}) =>
        drawChrome(ctx, t, { duration, ...chromeOpts }),
      drawCaptions: (t, captions, capOpts = {}) =>
        drawCaptions(ctx, t, captions, { W, ...capOpts }),
    };
  }

  const FusionEngine = {
    W: DEFAULT_W,
    H: DEFAULT_H,
    C,
    clamp,
    lerp,
    smooth,
    easeOut,
    easeOutQuint,
    spring,
    createRng,
    createGrainCanvas,
    createMotes,
    createSparks,
    rr,
    txt,
    drawCard,
    drawGlowOrb,
    drawSparks,
    drawBackground,
    getShake,
    drawChrome,
    drawCaptions,
    create,
  };

  if (typeof window !== 'undefined') window.FusionEngine = FusionEngine;
  if (typeof globalThis !== 'undefined') globalThis.FusionEngine = FusionEngine;
  if (typeof module !== 'undefined' && module.exports) module.exports = FusionEngine;
})();
