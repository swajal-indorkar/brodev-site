import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const HTML_URL = `file://${path.join(__dirname, 'render_os_u3_v3.html')}`;

const MODE = process.argv[2] || 'preview';
const OUT_MP4 = process.argv[3] || path.join(__dirname, '_os_u3_v3_video_only.mp4');
const PREVIEW_DIR = process.argv[4] || path.join(__dirname, '_os_u3_v3_previews');
const FPS = Number(process.env.FPS || 60);
const PORT = Number(process.env.CDP_PORT || 9255);
const PROFILE_DIR = path.join('/tmp', `brodev_chrome_os_u3_v3_${PORT}`);

const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(PROFILE_DIR, { recursive: true });

const chrome = spawn('google-chrome', [
  '--headless=new', '--no-sandbox', '--disable-gpu-sandbox', '--disable-dev-shm-usage',
  '--hide-scrollbars', '--window-size=1080,1920', `--user-data-dir=${PROFILE_DIR}`,
  `--remote-debugging-port=${PORT}`, '--allow-file-access-from-files', 'about:blank',
], { stdio: 'ignore' });

try {
  let targets;
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      if (r.ok) { targets = await r.json(); break; }
    } catch {}
    await sleep(150);
  }
  if (!targets?.length) throw new Error('Chrome CDP failed to start');

  const ws = new WebSocket((targets.find(t => t.type === 'page') || targets[0]).webSocketDebuggerUrl);
  let id = 0;
  const pend = new Map();
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) {
      const p = pend.get(m.id);
      pend.delete(m.id);
      m.error ? p.rej(m.error) : p.res(m.result);
    }
  });
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  const send = (method, params = {}) => new Promise((res, rej) => {
    const cid = ++id;
    pend.set(cid, { res, rej });
    ws.send(JSON.stringify({ id: cid, method, params }));
  });

  await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
  await send('Page.enable');
  await send('Page.navigate', { url: HTML_URL });
  await sleep(600);
  await send('Runtime.evaluate', { expression: 'window.__ready', awaitPromise: true, returnByValue: true });
  await sleep(180);

  const DURATION = (await send('Runtime.evaluate', { expression: 'window.DURATION', returnByValue: true })).result.value;

  if (MODE === 'preview') {
    fs.mkdirSync(PREVIEW_DIR, { recursive: true });
    const times = [0.2, 2.2, 7.0, 12.2, 16.0, 21.4, 25.8, 29.2, 32.0, 35.8, 39.4, 48.0, 51.2, 56.4];
    const t0 = Date.now();
    for (let i = 0; i < times.length; i++) {
      const tm = Math.min(DURATION - 0.05, times[i]);
      await send('Runtime.evaluate', { expression: `window.renderFrame(${tm.toFixed(4)}); true;`, returnByValue: true });
      const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 94 });
      fs.writeFileSync(
        path.join(PREVIEW_DIR, `v3_${String(i).padStart(2, '0')}_${tm.toFixed(1)}s.jpg`),
        Buffer.from(shot.data, 'base64')
      );
    }
    console.log(`Captured ${times.length} OS-U3-v3 previews in ${((Date.now() - t0) / 1000).toFixed(2)}s (DURATION=${DURATION}s)`);
  } else if (MODE === 'poster') {
    const outPoster = process.argv[3] || path.join(REPO_ROOT, 'assets', 'poster_os_u3_v3.jpg');
    const pt = Number(process.argv[4] || 2.2);
    await send('Runtime.evaluate', { expression: `window.renderFrame(${pt.toFixed(4)}); true;`, returnByValue: true });
    const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 94 });
    fs.writeFileSync(outPoster, Buffer.from(shot.data, 'base64'));
    console.log(`Wrote poster ${outPoster} at t=${pt}s`);
  } else {
    const total = Math.ceil(DURATION * FPS);
    console.log(`Rendering ${total} frames @ ${FPS}fps (${DURATION}s) -> ${OUT_MP4} (single-pass yuv420p bt709 tv)`);
    const ff = spawn('ffmpeg', [
      '-y', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', String(FPS), '-i', 'pipe:0',
      '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p',
      '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
      '-maxrate', '5200k', '-bufsize', '10400k',
      '-profile:v', 'high', '-level', '4.2',
      '-movflags', '+faststart',
      OUT_MP4,
    ], { stdio: ['pipe', 'ignore', 'pipe'] });
    let ffErr = '';
    ff.stderr.on('data', d => { ffErr += d.toString(); if (ffErr.length > 4000) ffErr = ffErr.slice(-4000); });
    const t0 = Date.now();
    for (let i = 0; i < total; i++) {
      const tm = Math.min(DURATION, i / FPS);
      await send('Runtime.evaluate', { expression: `window.renderFrame(${tm.toFixed(5)}); true;`, returnByValue: true });
      const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 95 });
      const buf = Buffer.from(shot.data, 'base64');
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((i + 1) % 300 === 0 || i === total - 1) {
        const rate = (i + 1) / ((Date.now() - t0) / 1000);
        console.log(`  ${i + 1}/${total} (${rate.toFixed(1)} fps, ETA ${((total - i - 1) / Math.max(0.1, rate)).toFixed(0)}s)`);
      }
    }
    ff.stdin.end();
    await new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error(`ffmpeg exit ${c}: ${ffErr}`))));
    console.log(`Done ${total} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
  ws.close();
} finally {
  chrome.kill('SIGTERM');
}
