import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRATCH = process.env.BRODEV_WORK_DIR || path.join(os.tmpdir(), 'brodev-render-ai3');
const HTML_URL = `file://${path.join(__dirname, 'render_ai_p3.html')}`;
const PORT = 9237;
const MODE = process.argv[2] || 'preview';
const FPS = 30;
const OUT_MP4 = process.argv[3] || `${SCRATCH}/ai_part3_video_only.mp4`;
const sleep = ms => new Promise(r => setTimeout(r, ms));

fs.mkdirSync(`${SCRATCH}/chrome_prof8`, { recursive: true });
const chrome = spawn('google-chrome', [
  '--headless=new','--no-sandbox','--disable-gpu-sandbox','--disable-dev-shm-usage',
  '--hide-scrollbars','--window-size=1080,1920',`--user-data-dir=${SCRATCH}/chrome_prof8`,
  `--remote-debugging-port=${PORT}`,'--allow-file-access-from-files','about:blank',
], { stdio: 'ignore' });

try {
  let targets;
  for (let i = 0; i < 40; i++) {
    try { const r = await fetch(`http://127.0.0.1:${PORT}/json/list`); if (r.ok) { targets = await r.json(); break; } } catch {}
    await sleep(150);
  }
  const ws = new WebSocket((targets.find(t => t.type === 'page') || targets[0]).webSocketDebuggerUrl);
  let id = 0; const pend = new Map();
  ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(m.error) : p.res(m.result); } });
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  const send = (method, params = {}) => new Promise((res, rej) => { const cid = ++id; pend.set(cid, { res, rej }); ws.send(JSON.stringify({ id: cid, method, params })); });

  await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
  await send('Page.enable');
  await send('Page.navigate', { url: HTML_URL });
  await sleep(600);
  await send('Runtime.evaluate', { expression: 'window.__ready', awaitPromise: true, returnByValue: true });
  await sleep(150);
  const DURATION = (await send('Runtime.evaluate', { expression: 'window.DURATION', returnByValue: true })).result.value;

  if (MODE === 'preview') {
    const times = [1.0, 9.8, 19.2, 33.6, 39.2, 49.0, 55.0, 57.8, 66.8];
    const t0 = Date.now();
    for (let i = 0; i < times.length; i++) {
      const tm = times[i];
      await send('Runtime.evaluate', { expression: `window.renderFrame(${tm}); true;`, returnByValue: true });
      const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
      fs.writeFileSync(`${SCRATCH}/p3prev_${String(i).padStart(2,'0')}_${tm.toFixed(1)}s.jpg`, Buffer.from(shot.data, 'base64'));
    }
    console.log(`Captured ${times.length} previews in ${((Date.now()-t0)/1000).toFixed(2)}s`);
  } else {
    const total = Math.ceil(DURATION * FPS);
    console.log(`Rendering ${total} frames @ ${FPS}fps (${DURATION}s) -> ${OUT_MP4}`);
    const ff = spawn('ffmpeg', [
      '-y','-f','image2pipe','-vcodec','mjpeg','-r',String(FPS),'-i','pipe:0',
      '-c:v','libx264','-preset','medium','-crf','21','-maxrate','2600k','-bufsize','5200k',
      '-pix_fmt','yuv420p','-movflags','+faststart',OUT_MP4,
    ], { stdio: ['pipe','ignore','ignore'] });
    const t0 = Date.now();
    for (let i = 0; i < total; i++) {
      const tm = Math.min(DURATION, i / FPS);
      await send('Runtime.evaluate', { expression: `window.renderFrame(${tm.toFixed(4)}); true;`, returnByValue: true });
      const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 94 });
      const buf = Buffer.from(shot.data, 'base64');
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((i+1)%300===0 || i===total-1) console.log(`  ${i+1}/${total} (${((i+1)/((Date.now()-t0)/1000)).toFixed(1)} fps)`);
    }
    ff.stdin.end();
    await new Promise((res, rej) => ff.on('close', c => c===0 ? res() : rej(new Error(`ffmpeg exit ${c}`))));
    console.log(`Done in ${((Date.now()-t0)/1000).toFixed(1)}s`);
  }
  ws.close();
} finally { chrome.kill('SIGTERM'); }
