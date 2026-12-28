import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRATCH = process.env.BRODEV_WORK_DIR || path.join(os.tmpdir(), 'brodev-render-ai1');
const HTML_URL = `file://${path.join(__dirname, 'render_ai_p1.html')}`;
const PORT = 9229;
const MODE = process.argv[2] || 'preview'; // 'preview' or 'full'
const FPS = 30;
const OUT_MP4 = process.argv[3] || `${SCRATCH}/ai_part1_video_only.mp4`;
fs.mkdirSync(SCRATCH, { recursive: true });

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function waitForCDP() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      if (res.ok) return await res.json();
    } catch {}
    await sleep(150);
  }
  throw new Error('Chrome CDP did not start');
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }
  open() {
    return new Promise((res, rej) => {
      this.ws.addEventListener('open', res, { once: true });
      this.ws.addEventListener('error', rej, { once: true });
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() { this.ws.close(); }
}

const chromeProfile = `${SCRATCH}/chrome_prof`;
fs.mkdirSync(chromeProfile, { recursive: true });

const chrome = spawn('google-chrome', [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu-sandbox',
  '--disable-dev-shm-usage',
  '--hide-scrollbars',
  '--window-size=1080,1920',
  `--user-data-dir=${chromeProfile}`,
  `--remote-debugging-port=${PORT}`,
  '--allow-file-access-from-files',
  'about:blank',
], { stdio: 'ignore' });

try {
  const targets = await waitForCDP();
  const pageTarget = targets.find(t => t.type === 'page') || targets[0];
  const cdp = new CDP(pageTarget.webSocketDebuggerUrl);
  await cdp.open();
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false,
  });
  await cdp.send('Page.enable');
  await cdp.send('Page.navigate', { url: HTML_URL });

  // Wait for fonts & window.__ready
  for (let i = 0; i < 60; i++) {
    const r = await cdp.send('Runtime.evaluate', {
      expression: 'Boolean(window.__ready)',
      returnByValue: true,
    });
    if (r.result && r.result.value === true) break;
    await sleep(150);
  }
  await cdp.send('Runtime.evaluate', {
    expression: 'window.__ready',
    awaitPromise: true,
    returnByValue: true,
  });

  const durRes = await cdp.send('Runtime.evaluate', {
    expression: 'window.DURATION',
    returnByValue: true,
  });
  const DURATION = durRes.result.value;

  if (MODE === 'preview') {
    const times = [4.2, 7.6, 17.8, 25.1, 30.8, 39.8, 48.0, 50.9, 58.6, 67.5, 70.6];
    const t0 = Date.now();
    for (let i = 0; i < times.length; i++) {
      const tm = times[i];
      await cdp.send('Runtime.evaluate', {
        expression: `window.renderFrame(${tm}); true;`,
        returnByValue: true,
      });
      const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const buf = Buffer.from(shot.data, 'base64');
      fs.writeFileSync(`${SCRATCH}/prev_${String(i).padStart(2, '0')}_${tm.toFixed(1)}s.png`, buf);
    }
    console.log(`Captured ${times.length} PNG previews in ${((Date.now() - t0) / 1000).toFixed(2)}s`);
  } else {
    const totalFrames = Math.ceil(DURATION * FPS);
    console.log(`Rendering ${totalFrames} frames @ ${FPS}fps (${DURATION}s) -> ${OUT_MP4}`);
    const ff = spawn('ffmpeg', [
      '-y',
      '-f', 'image2pipe',
      '-vcodec', 'mjpeg',
      '-r', String(FPS),
      '-i', 'pipe:0',
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '18',
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      OUT_MP4,
    ], { stdio: ['pipe', 'ignore', 'inherit'] });

    const t0 = Date.now();
    for (let i = 0; i < totalFrames; i++) {
      const tm = Math.min(DURATION, i / FPS);
      await cdp.send('Runtime.evaluate', {
        expression: `window.renderFrame(${tm.toFixed(4)}); true;`,
        returnByValue: true,
      });
      const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 95 });
      const buf = Buffer.from(shot.data, 'base64');
      if (!ff.stdin.write(buf)) {
        await new Promise(res => ff.stdin.once('drain', res));
      }
      if ((i + 1) % 240 === 0 || i === totalFrames - 1) {
        const el = (Date.now() - t0) / 1000;
        console.log(`  ${i + 1}/${totalFrames} (${((i + 1) / el).toFixed(1)} fps, elapsed ${el.toFixed(1)}s)`);
      }
    }
    ff.stdin.end();
    await new Promise((res, rej) => {
      ff.on('close', code => code === 0 ? res() : rej(new Error(`ffmpeg exited ${code}`)));
    });
    console.log(`Done in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }

  cdp.close();
} finally {
  chrome.kill('SIGTERM');
}
