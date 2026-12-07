#!/usr/bin/env node
// Screenshot headless satu sudut pandang: node scripts/shot.mjs out.png --cam=x,y,z --look=x,y,z [--cut=lt1|lt2] [--fov=70] [--size=1400x800] [--url=http://localhost:8765]
// [--nofur] [--noelek] [--cahaya='{"jam":20,"skema":"b"}'] = simulator cahaya aktif dengan setelan itu (sisanya default, lihat DEFAULT di src/cahaya.js)
// Butuh server lokal (python3 serve.py 8765) & Google Chrome. Aplikasi membaca ?shot=1&cam=&look= (lihat SHOT di src/app.js).
// Chrome dikendalikan lewat protokol DevTools: tunggu judul halaman 'SHOT-DONE' (model & semua aset termuat, beberapa frame
// sudah digambar), baru dipotret. Lebih andal daripada --screenshot + --virtual-time-budget yang kadang memotret kanvas kosong.
import { writeFileSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
const args = Object.fromEntries(process.argv.slice(3).map((a) => { const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const out = process.argv[2] || 'shot.png';
const base = args.url || 'http://localhost:8765';
const [w, h] = (args.size || '1400x800').split('x').map(Number);
const q = new URLSearchParams({ shot: '1', cam: args.cam || '8.3,1.65,8.6', look: args.look || '8.3,1.4,12' });
if (args.cut) q.set('cut', args.cut);
if (args.fov) q.set('fov', args.fov);
if (args.bs) q.set('bs', args.bs); // backsplash dapur: lurus | bata | berdiri | marmer
if (args.nofur) q.set('nofur', '1');
if (args.noelek) q.set('noelek', '1');
const url = `${base}/?${q.toString()}` + (args.cahaya ? `#cahaya=${Buffer.from(args.cahaya).toString('base64')}` : '');
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9300 + (process.pid % 600);
const profile = `/tmp/rumah-shot-${process.pid}`;
const p = spawn(chrome, ['--headless=new', '--hide-scrollbars', `--window-size=${w},${h}`, `--remote-debugging-port=${port}`,
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const t0 = Date.now();
let ok = false;
try {
  let page;
  for (let i = 0; i < 100 && !page; i++) {
    try { page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); } catch { await sleep(150); }
  }
  if (!page) throw new Error('Chrome DevTools tidak bisa dihubungi');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url });
  let judul = '';
  while (Date.now() - t0 < (+args.timeout || 120000)) {
    judul = (await send('Runtime.evaluate', { expression: 'document.title' })).result?.result?.value;
    if (judul === 'SHOT-DONE') break;
    await sleep(300);
  }
  if (judul !== 'SHOT-DONE') console.error(`peringatan: halaman belum SHOT-DONE (${judul}), tetap dipotret`);
  await sleep(250);
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
  ok = true;
  ws.close();
} catch (err) { console.error('gagal:', err.message); }
p.kill('SIGKILL');
await sleep(200);
rmSync(profile, { recursive: true, force: true });
if (!ok) process.exit(1);
console.log(out, `${((Date.now() - t0) / 1000).toFixed(1)}s`, url);
