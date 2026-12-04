// Records an animated card frame by frame with headless Chrome (over the DevTools protocol, no
// puppeteer needed). The page must define Anim.seek(t) and Anim.duration (phone-anim.js).
//   node frames.mjs <page.html> <outdir> [fps=30] [scale=1.5]
// Writes <outdir>/0000.png ... at the page's x-size times scale (720 x 900 at 1.5 = 1080 x 1350).
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [page, outdir, fpsArg, scaleArg] = process.argv.slice(2);
if (!page || !outdir) { console.error('usage: node frames.mjs <page.html> <outdir> [fps] [scale]'); process.exit(1); }
const fps = Number(fpsArg || 30), scale = Number(scaleArg || 1.5);
const html = readFileSync(page, 'utf8');
const [W, H] = (html.match(/name="x-size" content="(\d+)x(\d+)"/) || [0, 720, 900]).slice(1).map(Number);
mkdirSync(outdir, { recursive: true });

const port = 9300 + Math.floor(Math.random() * 400);
const profile = mkdtempSync(join(tmpdir(), 'frames-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--hide-scrollbars', '--allow-file-access-from-files', '--no-first-run', '--disable-gpu', 'about:blank'
], { stdio: 'ignore' });

const sleep = ms => new Promise(r => setTimeout(r, ms));
let target;
for (let i = 0; i < 100 && !target; i++) {
  try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page'); }
  catch { await sleep(100); }
}
if (!target) { chrome.kill(); throw new Error('Chrome did not start'); }

const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
let id = 0; const waiting = new Map(), events = [];
ws.onmessage = m => {
  const d = JSON.parse(m.data);
  if (d.id && waiting.has(d.id)) { const w = waiting.get(d.id); waiting.delete(d.id); d.error ? w.no(new Error(d.error.message)) : w.ok(d.result); }
  else if (d.method) events.push(d.method);
};
const send = (method, params = {}) => new Promise((ok, no) => { const i = ++id; waiting.set(i, { ok, no }); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async expr => {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: scale, mobile: false });
await send('Page.navigate', { url: 'file://' + resolve(page) });
for (let i = 0; i < 200 && !events.includes('Page.loadEventFired'); i++) await sleep(50);
// fonts, and every image the loop will show (all are in the page from the start)
await evaluate(`document.fonts.ready.then(() => Promise.all(
  [...document.images].map(i => i.decode().catch(() => {}))
  ))`);

const duration = await evaluate('Anim.duration');
const n = Math.round(duration * fps);
for (let i = 0; i < n; i++) {
  await evaluate(`Anim.seek(${i / fps}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(outdir, String(i).padStart(4, '0') + '.png'), Buffer.from(data, 'base64'));
}
console.log(`${n} frames at ${fps} fps (${duration}s), ${W * scale} x ${H * scale}, in ${outdir}`);
ws.close(); chrome.kill();
await sleep(200); rmSync(profile, { recursive: true, force: true });
