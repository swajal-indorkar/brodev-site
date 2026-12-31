#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const USAGE = `bro.dev Fusion Engine — Generalized Chrome CDP Renderer

Usage:
  node render.mjs --html <file> --mode <preview|poster|render> --out <path> [options]

Options:
  --html <file>          Path to reel HTML file (must expose window.__ready, window.DURATION, window.renderFrame(t))
  --mode <mode>          preview | poster | render
  --out <path>           Output dir (preview), JPG path (poster), or MP4 path (render)
  --times <t1,t2,...>    Comma-separated preview timestamps in seconds (optional for preview)
  --poster-time <sec>    Poster capture timestamp in seconds (default: 2.2)
  --fps <num>            Render frame rate (default: 60)
  --port <num>           Chrome remote debugging port (default: 9260; 0 picks a free port)
  --width <px>           Viewport width (default: 1080)
  --height <px>          Viewport height (default: 1920)
  --help, -h             Show this help message and exit
`;

function parseArgs(argv) {
  const opts = {
    html: '',
    mode: '',
    out: '',
    times: null,
    posterTime: 2.2,
    fps: 60,
    port: 9260,
    width: 1080,
    height: 1920,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const raw = argv[i];
    if (raw === '--help' || raw === '-h') {
      opts.help = true;
      return opts;
    }
    if (!raw.startsWith('--')) throw new Error(`Unexpected positional argument: ${raw}`);

    const eq = raw.indexOf('=');
    const key = eq >= 0 ? raw.slice(2, eq) : raw.slice(2);
    const val = eq >= 0 ? raw.slice(eq + 1) : argv[++i];
    if (val === undefined) throw new Error(`Missing value for --${key}`);

    switch (key) {
      case 'html': opts.html = val; break;
      case 'mode': opts.mode = val; break;
      case 'out': opts.out = val; break;
      case 'times':
        opts.times = val.split(',').map(s => Number(s.trim()));
        if (!opts.times.length || opts.times.some(n => !Number.isFinite(n) || n < 0)) {
          throw new Error(`Invalid --times value: ${val}`);
        }
        break;
      case 'poster-time': opts.posterTime = Number(val); break;
      case 'fps': opts.fps = Number(val); break;
      case 'port': opts.port = Number(val); break;
      case 'width': opts.width = Number(val); break;
      case 'height': opts.height = Number(val); break;
      default: throw new Error(`Unknown option: --${key}`);
    }
  }

  return opts;
}

function validateArgs(opts) {
  if (!opts.html) throw new Error('Missing required --html <file>');
  if (!['preview', 'poster', 'render'].includes(opts.mode)) {
    throw new Error(`Invalid or missing --mode (${opts.mode || 'empty'}); expected preview|poster|render`);
  }
  if (!opts.out) throw new Error('Missing required --out <path>');
  if (!Number.isFinite(opts.posterTime) || opts.posterTime < 0) throw new Error(`Invalid --poster-time: ${opts.posterTime}`);
  if (!Number.isFinite(opts.fps) || opts.fps <= 0) throw new Error(`Invalid --fps: ${opts.fps}`);
  if (!Number.isInteger(opts.port) || opts.port < 0 || opts.port > 65535) throw new Error(`Invalid --port: ${opts.port}`);
  if (!Number.isInteger(opts.width) || opts.width <= 0) throw new Error(`Invalid --width: ${opts.width}`);
  if (!Number.isInteger(opts.height) || opts.height <= 0) throw new Error(`Invalid --height: ${opts.height}`);

  opts.html = path.resolve(opts.html);
  opts.out = path.resolve(opts.out);
  if (!fs.existsSync(opts.html)) throw new Error(`HTML file not found: ${opts.html}`);
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

function stopProcess(proc, signal = 'SIGTERM') {
  return new Promise(resolve => {
    if (!proc || proc.exitCode !== null || proc.signalCode !== null) return resolve();
    const timer = setTimeout(() => {
      try { proc.kill('SIGKILL'); } catch {}
      resolve();
    }, 3000);
    proc.once('exit', () => {
      clearTimeout(timer);
      resolve();
    });
    try { proc.kill(signal); } catch {
      clearTimeout(timer);
      resolve();
    }
  });
}

function removeDirSafe(dir) {
  try {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  } catch {}
}

async function resolveCdpPort(requestedPort, profileDir) {
  if (requestedPort > 0) return requestedPort;
  const activePortFile = path.join(profileDir, 'DevToolsActivePort');
  for (let i = 0; i < 60; i++) {
    try {
      const content = fs.readFileSync(activePortFile, 'utf8').trim();
      const parsed = Number(content.split('\n')[0]);
      if (Number.isInteger(parsed) && parsed > 0) return parsed;
    } catch {}
    await sleep(100);
  }
  throw new Error('Timed out reading DevToolsActivePort from Chrome');
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    process.stdout.write(USAGE);
    return;
  }
  validateArgs(opts);

  const htmlUrl = pathToFileURL(opts.html).href;
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'brodev_fusion_chrome_'));
  let chrome = null;
  let ws = null;
  let ff = null;
  let cleaned = false;

  const cleanup = async () => {
    if (cleaned) return;
    cleaned = true;
    try {
      if (ws && ws.readyState === WebSocket.OPEN) ws.close();
    } catch {}
    if (ff && ff.exitCode === null) await stopProcess(ff, 'SIGTERM');
    if (chrome) await stopProcess(chrome, 'SIGTERM');
    removeDirSafe(profileDir);
  };

  const onSignal = async () => {
    await cleanup();
    process.exit(130);
  };
  process.once('SIGINT', onSignal);
  process.once('SIGTERM', onSignal);

  try {
    chrome = spawn('google-chrome', [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu-sandbox',
      '--disable-dev-shm-usage',
      '--hide-scrollbars',
      `--window-size=${opts.width},${opts.height}`,
      `--user-data-dir=${profileDir}`,
      `--remote-debugging-port=${opts.port}`,
      '--allow-file-access-from-files',
      'about:blank',
    ], { stdio: 'ignore' });

    let chromeSpawnErr = null;
    chrome.once('error', err => { chromeSpawnErr = err; });

    const cdpPort = await resolveCdpPort(opts.port, profileDir);
    let targets;
    for (let i = 0; i < 60; i++) {
      if (chromeSpawnErr) throw chromeSpawnErr;
      try {
        const r = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
        if (r.ok) {
          targets = await r.json();
          if (targets?.length) break;
        }
      } catch {}
      await sleep(150);
    }
    if (!targets?.length) throw new Error('Chrome CDP failed to start');

    ws = new WebSocket((targets.find(t => t.type === 'page') || targets[0]).webSocketDebuggerUrl);
    let id = 0;
    const pend = new Map();
    ws.addEventListener('message', e => {
      const m = JSON.parse(e.data);
      if (m.id && pend.has(m.id)) {
        const p = pend.get(m.id);
        pend.delete(m.id);
        m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result);
      }
    });
    await new Promise((res, rej) => {
      ws.addEventListener('open', res, { once: true });
      ws.addEventListener('error', rej, { once: true });
    });

    const send = (method, params = {}) => new Promise((res, rej) => {
      const cid = ++id;
      pend.set(cid, { res, rej });
      ws.send(JSON.stringify({ id: cid, method, params }));
    });

    const evalStrict = async (expression, awaitPromise = false) => {
      const out = await send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true });
      if (out.exceptionDetails) {
        const msg = out.exceptionDetails.exception?.description || out.exceptionDetails.text || 'JS evaluation failed';
        throw new Error(`Page error: ${msg}`);
      }
      return out.result?.value;
    };

    await send('Emulation.setDeviceMetricsOverride', {
      width: opts.width,
      height: opts.height,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await send('Page.enable');
    await send('Page.navigate', { url: htmlUrl });
    await sleep(600);
    await evalStrict('window.__ready', true);
    await sleep(180);

    const duration = Number(await evalStrict('window.DURATION'));
    if (!Number.isFinite(duration) || duration <= 0) {
      throw new Error(`Invalid or missing window.DURATION in ${opts.html}: ${duration}`);
    }

    if (opts.mode === 'preview') {
      fs.mkdirSync(opts.out, { recursive: true });
      const times = opts.times || Array.from({ length: 8 }, (_, i) => {
        const start = Math.min(0.2, duration * 0.05);
        const end = Math.max(start, duration - 0.2);
        return Number((start + ((end - start) * i) / 7).toFixed(2));
      });
      const t0 = Date.now();
      for (let i = 0; i < times.length; i++) {
        const tm = Math.min(duration - 0.05, Math.max(0, times[i]));
        await evalStrict(`window.renderFrame(${tm.toFixed(4)}); true;`);
        const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 94 });
        const name = `frame_${String(i).padStart(2, '0')}_${tm.toFixed(1)}s.jpg`;
        fs.writeFileSync(path.join(opts.out, name), Buffer.from(shot.data, 'base64'));
      }
      console.log(`Captured ${times.length} previews -> ${opts.out} in ${((Date.now() - t0) / 1000).toFixed(2)}s (DURATION=${duration}s)`);
    } else if (opts.mode === 'poster') {
      fs.mkdirSync(path.dirname(opts.out), { recursive: true });
      const pt = Math.min(duration - 0.05, Math.max(0, opts.posterTime));
      await evalStrict(`window.renderFrame(${pt.toFixed(4)}); true;`);
      const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 94 });
      fs.writeFileSync(opts.out, Buffer.from(shot.data, 'base64'));
      console.log(`Wrote poster ${opts.out} at t=${pt.toFixed(2)}s (DURATION=${duration}s)`);
    } else {
      fs.mkdirSync(path.dirname(opts.out), { recursive: true });
      const total = Math.ceil(duration * opts.fps);
      console.log(`Rendering ${total} frames @ ${opts.fps}fps (${duration}s) -> ${opts.out} (single-pass yuv420p bt709 tv)`);
      ff = spawn('ffmpeg', [
        '-y', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', String(opts.fps), '-i', 'pipe:0',
        '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p',
        '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
        '-maxrate', '5200k', '-bufsize', '10400k',
        '-profile:v', 'high', '-level', '4.2',
        '-movflags', '+faststart',
        opts.out,
      ], { stdio: ['pipe', 'ignore', 'pipe'] });

      let ffErr = '';
      ff.stderr.on('data', d => {
        ffErr += d.toString();
        if (ffErr.length > 4000) ffErr = ffErr.slice(-4000);
      });
      const ffDone = new Promise((res, rej) => {
        ff.once('error', rej);
        ff.once('close', code => code === 0 ? res() : rej(new Error(`ffmpeg exit ${code}: ${ffErr}`)));
      });

      const t0 = Date.now();
      for (let i = 0; i < total; i++) {
        const tm = Math.min(duration, i / opts.fps);
        await evalStrict(`window.renderFrame(${tm.toFixed(5)}); true;`);
        const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 95 });
        const buf = Buffer.from(shot.data, 'base64');
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
        if ((i + 1) % 300 === 0 || i === total - 1) {
          const rate = (i + 1) / ((Date.now() - t0) / 1000);
          console.log(`  ${i + 1}/${total} (${rate.toFixed(1)} fps, ETA ${((total - i - 1) / Math.max(0.1, rate)).toFixed(0)}s)`);
        }
      }
      ff.stdin.end();
      await ffDone;
      ff = null;
      console.log(`Done ${total} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    }
  } finally {
    process.off('SIGINT', onSignal);
    process.off('SIGTERM', onSignal);
    await cleanup();
  }
}

main().catch(err => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
