# bro.dev Fusion v3 Motion Engine

Shared Canvas 2D primitives + single-pass Chrome CDP renderer for vertical reels (`1080×1920`).

## 1. Plug Into Any Reel (`QC-U2-B`, `AI-U4-A`, ...)

```html
<canvas id="c" width="1080" height="1920"></canvas>
<script src="fusion_engine/engine.js"></script>
<script>
  const ctx = document.getElementById('c').getContext('2d', { alpha: false });
  const DURATION = 54.2; window.DURATION = DURATION;
  const fe = window.FusionEngine.create(ctx, { duration: DURATION });
  const { C, smooth, spring, drawCard, drawGlowOrb, drawSparks, txt } = fe;
  const CAPTIONS = [
    { s: 0.0, e: 2.8, words: ['Qubit', 'ek', 'saath', '0', 'aur', '1!'], hi: ['0', '1!'], wordTimes: [0.0, 0.48, 0.92, 1.38, 1.75, 2.2] },
  ];
  window.renderFrame = t => {
    const sh = fe.getShake(t, [{ t0: 5.2, dur: 0.5, amp: 12, decay: 9 }]);
    fe.drawBackground(t, C.cyan, 0);
    ctx.save(); ctx.translate(sh.x, sh.y); /* draw scenes */ ctx.restore();
    fe.drawChrome(t, { title: 'QC · SUPERPOSITION', sectionBreaks: [8, 22, 36, 48], footerLeft: 'RTMNU · 7M PYQ' });
    fe.drawCaptions(t, CAPTIONS); // uses cap.wordTimes when present, else proportional timing
  };
  window.__ready = document.fonts.ready.then(() => { window.renderFrame(2.2); return true; });
</script>
```

## 2. Render Commands (`render.mjs`)

```bash
node tracker/renderer/fusion_engine/render.mjs --html tracker/renderer/render_qc_u2_b.html --mode preview --out /tmp/qc_previews --times 0.2,2.2,8.5
node tracker/renderer/fusion_engine/render.mjs --html tracker/renderer/render_qc_u2_b.html --mode poster --out assets/poster_qc_u2_b.jpg --poster-time 2.2
node tracker/renderer/fusion_engine/render.mjs --html tracker/renderer/render_qc_u2_b.html --mode render --out /tmp/qc_video_only.mp4 --fps 60 --port 9260
```

Encodes single-pass H.264 (`yuv420p`, `bt709`, TV range, CRF 18, `+faststart`) and removes temp Chrome profiles on exit.
