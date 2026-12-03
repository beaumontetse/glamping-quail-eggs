#!/usr/bin/env node
/* Render an episode to MP4, or grab still frames for review.

   node render.js episodes/001-url-journey                 → out/001-url-journey.mp4
   node render.js episodes/001-url-journey --stills 1,5,9  → stills/001-url-journey/*.png
   node render.js episodes/001-url-journey --sheet 12      → one contact sheet with 12 evenly spaced frames
   Options: --fps 30  --scale 1 (stills only)  --from 0 --to 10 (seconds, video only) */
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');

const args = process.argv.slice(2);
const epDir = args[0];
if (!epDir) { console.error('usage: node render.js <episode dir> [--stills t1,t2] [--sheet n] [--fps 30]'); process.exit(1); }
const opt = (name, dflt) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : dflt; };
const ROOT = __dirname;
const epName = path.basename(path.resolve(epDir));
const fps = parseInt(opt('fps', '30'), 10);

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const p = path.normalize(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])));
  if (!p.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  fs.readFile(p, (err, data) => {
    if (err) { res.writeHead(404).end('not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }).end(data);
  });
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/${path.relative(ROOT, path.resolve(epDir)).split(path.sep).join('/')}/index.html`;
  const stillsArg = opt('stills', null), sheetArg = opt('sheet', null);
  const scale = parseFloat(opt('scale', '1'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: stillsArg || sheetArg ? scale : 1 });
  page.on('pageerror', e => { console.error('PAGE ERROR:', e.message); process.exitCode = 1; });
  page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto(url);
  await page.waitForFunction('window.__ready === true', null, { timeout: 15000 });
  const duration = await page.evaluate('window.__duration');
  const shot = async (t, file) => {
    await page.evaluate(x => window.__seek(x), t);
    return page.screenshot({ path: file, type: 'png', clip: { x: 0, y: 0, width: 1080, height: 1920 } });
  };

  if (stillsArg || sheetArg) {
    const dir = path.join(ROOT, 'stills', epName);
    fs.mkdirSync(dir, { recursive: true });
    const times = stillsArg
      ? stillsArg.split(',').map(Number)
      : Array.from({ length: +sheetArg }, (_, i) => +(((i + 0.5) * duration) / +sheetArg).toFixed(2));
    const files = [];
    for (const t of [...times].sort((a, b) => a - b)) {     // always seek forwards
      const f = path.join(dir, `t${t.toFixed(2).padStart(6, '0')}.png`);
      await shot(t, f); files.push(f);
    }
    if (sheetArg) {
      const cols = Math.min(6, times.length), rows = Math.ceil(times.length / cols);
      const list = path.join(dir, 'list.txt');
      fs.writeFileSync(list, files.map(f => `file '${f}'\nduration 1`).join('\n'));
      const sheet = path.join(dir, opt('name', 'sheet') + '.png');
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-vf', `scale=300:-1,tile=${cols}x${rows}:padding=6:color=0x333333`, '-frames:v', '1', sheet]);
      files.forEach(f => fs.unlinkSync(f)); fs.unlinkSync(list);
      console.log('sheet:', sheet, 'times:', times.join(', '));
    } else console.log(files.join('\n'));
  } else {
    const from = parseFloat(opt('from', '0')), to = parseFloat(opt('to', String(duration)));
    const out = path.join(ROOT, 'out', opt('name', epName) + '.mp4');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-r', String(fps), out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const first = Math.round(from * fps), last = Math.round(to * fps);
    const started = Date.now();
    for (let f = first; f < last; f++) {
      const buf = await shot(f / fps);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - first) % 150 === 0) console.log(`frame ${f - first}/${last - first}  (${((Date.now() - started) / 1000).toFixed(0)}s)`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    console.log('done:', out, `${(to - from).toFixed(1)}s @ ${fps}fps`);
  }
  await browser.close();
  server.close();
})().catch(e => { console.error(e); process.exit(1); });
