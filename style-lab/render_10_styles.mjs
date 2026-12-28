import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = `${DIR}/videos`;
const SCRATCH = process.env.BRODEV_WORK_DIR || path.join(os.tmpdir(), 'brodev-stylelab');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(`${SCRATCH}/chrome_stylelab`, { recursive: true });

const PORT = 9241;
const FPS = 30;
const DUR = 3.0; // 90 frames per style!
const sleep = ms => new Promise(r => setTimeout(r, ms));

const chrome = spawn('google-chrome', [
  '--headless=new','--no-sandbox','--disable-gpu-sandbox','--disable-dev-shm-usage',
  '--hide-scrollbars','--window-size=540,960',`--user-data-dir=${SCRATCH}/chrome_stylelab`,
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

  await send('Emulation.setDeviceMetricsOverride', { width: 540, height: 960, deviceScaleFactor: 1, mobile: false });
  await send('Page.enable');
  await send('Page.navigate', { url: `file://${DIR}/render_10_styles.html` });
  await sleep(600);
  await send('Runtime.evaluate', { expression: 'window.__ready', awaitPromise: true, returnByValue: true });
  await sleep(150);
  const keys = (await send('Runtime.evaluate', { expression: 'window.STYLE_KEYS', returnByValue: true })).result.value;

  const total = Math.round(DUR * FPS);
  const tStart = Date.now();
  for (const key of keys) {
    const outMp4 = `${OUT_DIR}/${key}.mp4`;
    const t0 = Date.now();
    const ff = spawn('ffmpeg', [
      '-y','-f','image2pipe','-vcodec','mjpeg','-r',String(FPS),'-i','pipe:0',
      '-vf','scale=in_range=pc:out_range=tv,format=yuv420p',
      '-c:v','libx264','-preset','veryfast','-crf','23','-an',
      '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',
      '-movflags','+faststart',outMp4,
    ], { stdio: ['pipe','ignore','ignore'] });
    for (let i = 0; i < total; i++) {
      const tm = (i / FPS).toFixed(4);
      await send('Runtime.evaluate', { expression: `window.renderStyleFrame('${key}', ${tm}); true;`, returnByValue: true });
      const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
      const buf = Buffer.from(shot.data, 'base64');
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end();
    await new Promise((res, rej) => ff.on('close', c => c===0 ? res() : rej(new Error(`ffmpeg ${key} exit ${c}`))));
    // Also save hero poster frame at t=2.2s for contact sheet!
    await send('Runtime.evaluate', { expression: `window.renderStyleFrame('${key}', 2.2); true;`, returnByValue: true });
    const pshot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
    fs.writeFileSync(`${OUT_DIR}/${key}_thumb.jpg`, Buffer.from(pshot.data, 'base64'));
    console.log(`Rendered ${key}.mp4 (${((Date.now()-t0)/1000).toFixed(1)}s)`);
  }
  console.log(`ALL 10 DONE in ${((Date.now()-tStart)/1000).toFixed(1)}s`);
  ws.close();
} finally { chrome.kill('SIGTERM'); }
