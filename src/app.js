import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { computeAll, DEFAULT_CONFIG } from './calc.js';
import { LEVELS, STAIRS, SLAB2, SITE } from './data.js';
import { buildAll } from './scene.js';
import { buildFurniture } from './furniture.js';
import { buildElektrik, LAYER_ANOTASI } from './elektrik.js';
import { buildWpc } from './wpc.js';
import { buildPlafonIndex } from './plafon.js';
import { buildPlafonDalam } from './plafon-dalam.js';
import { LAMPU_SKP_DIBUANG } from './layout/elektrik.js';
import { assetsPending } from './assets.js';
import { renderHitungan, renderGalleries, bindLightbox } from './ui.js';
import { initCahaya } from './cahaya.js';

// ---------------------------------------------------------------------------
// Renderer & scene
// ---------------------------------------------------------------------------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfd8ee);
scene.fog = new THREE.Fog(0xbfd8ee, 60, 140);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.05, 300);
camera.layers.enable(LAYER_ANOTASI); // label ID & jalur kabel (simulator cahaya mematikannya)

// Pencahayaan: langit (environment map gradien → pantulan lembut di granit & kaca), matahari dengan bayangan halus,
// hemisphere tipis, downlight hangat tiap ruang (point light), LED strip/lampu gantung emissive di furnitur.
{
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
  const ctx = cv.getContext('2d');
  const gr = ctx.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#5f93d6'); gr.addColorStop(0.42, '#bcd3ea'); gr.addColorStop(0.5, '#efe9df'); gr.addColorStop(0.56, '#a49c90'); gr.addColorStop(1, '#5c574f');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = 'rgba(255,250,235,0.95)'; ctx.beginPath(); ctx.ellipse(150, 62, 26, 18, 0, 0, Math.PI * 2); ctx.fill(); // cakram matahari
  const eq = new THREE.CanvasTexture(cv); eq.mapping = THREE.EquirectangularReflectionMapping; eq.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(eq).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose(); eq.dispose();
}
const hemi = new THREE.HemisphereLight(0xd6e6f7, 0x6f6a60, 0.35);
scene.add(hemi);
const legacyLights = [hemi]; // lampu tampilan biasa, dimatikan saat simulator cahaya aktif
const sun = new THREE.DirectionalLight(0xfff1dc, 2.8);
sun.position.set(-9, 18, 26); // matahari dari depan-kiri (menyorot fasad & masuk lewat jendela depan)
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16;
sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 70;
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.02;
sun.shadow.radius = 4;
sun.target.position.set(5, 0, 10);
scene.add(sun, sun.target);
// downlight hangat per ruang (x, y, z, intensitas)
const ROOM_LIGHTS = [
  [8.3, 3.0, 10.9, 14], // r. keluarga
  [7.35, 3.4, 6.0, 9], // r. makan
  [4.3, 3.4, 5.2, 8], // dapur
  [7.2, 3.4, 7.7, 5], // koridor
  [4.75, 3.0, 10.2, 8], // KT1
  [8.4, 6.9, 11.3, 10], // r. keluarga lt2
  [7.5, 6.9, 6.0, 7], // selasar lt2
  [4.75, 6.9, 5.2, 8], // KT2
  [4.75, 6.9, 10.2, 8], // KT utama
];
for (const [x, y, z, i] of ROOM_LIGHTS) {
  const pl = new THREE.PointLight(0xffe4c2, i, 9, 1.7);
  pl.position.set(x, y, z);
  scene.add(pl); legacyLights.push(pl);
}
// cahaya isi hangat lembut di depan tembok TV & lemari bawah tangga (tampilan biasa saja, tanpa bayangan)
for (const [x, y, z, i] of [[6.9, 1.6, 10.9, 3], [9.4, 1.6, 7.0, 1.5]]) { const pl = new THREE.PointLight(0xffc98a, i, 4, 2); pl.position.set(x, y, z); scene.add(pl); legacyLights.push(pl); }

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
let mode = 'walk';
let glbOn = false;
let cfg = { ...DEFAULT_CONFIG, wallZones: { ...DEFAULT_CONFIG.wallZones } };
let results = computeAll(cfg);
let built = null;
let showLabels = false; // label ukuran potongan: tekan L
let showCutColors = false; // warna keping potongan/dicoak: tekan C (default semua putih)
let showFurniture = true; // furnitur & aksesori interior: tekan F
let showElektrik = true; // lapisan listrik (stop kontak, saklar, MCB, kWh, label ID, jalur kabel): tekan E. Armatur lampu selalu tampil.
const QS = new URLSearchParams(location.search);
let showPlafon = !QS.has('noplafon'); // plafon gypsum dalam rumah + shadowline: tekan U
let showWpc = QS.has('wpc'); // lapisan WPC Duma (plafon luar, gimbal, tutup tiang): tekan J; ?wpcp=m50|m100|m150|n200|t150 &wpcc=#rrggbb
const SHOT = (() => {
  const q = new URLSearchParams(location.search);
  if (!q.has('shot')) return null;
  const v3 = (k, d) => { const a = (q.get(k) || '').split(',').map(Number); return a.length === 3 && a.every((n) => !isNaN(n)) ? a : d; };
  return { cam: v3('cam', [8.3, 1.65, 8.6]), look: v3('look', [8.3, 1.4, 12]), cut: q.get('cut') || 'none', fov: +q.get('fov') || 62, nofur: q.has('nofur'), noelek: q.has('noelek'), live: q.has('live') }; // live: terus merender
})();
if (SHOT) { document.body.classList.add('shot'); showFurniture = !SHOT.nofur; showElektrik = !SHOT.noelek; }
let shotFrames = 0;
let hideUpper = false;
let glbRoot = null;

function rebuild() {
  if (built) {
    scene.remove(built.root);
    built.root.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of ms) { if (m.map) m.map.dispose(); }
      }
    });
  }
  results = computeAll(cfg);
  built = buildAll(results);
  const fur = buildFurniture((z) => stairHeight(9.4, z));
  fur.lt1.position.y = LEVELS.lt1; fur.lt2.position.y = LEVELS.lt2;
  fur.lt1.visible = fur.lt2.visible = showFurniture;
  built.gFloors1.add(fur.lt1); built.gFloors2.add(fur.lt2);
  built.furniture = fur;
  built.plafon = buildPlafonDalam();
  built.gLt1.add(built.plafon.lt1); built.gLt2.add(built.plafon.lt2);
  attachElektrik();
  scene.add(built.root);
  applyVisibility();
  renderHitungan(results, document.getElementById('tab-hitung'), (areaId) => teleportToArea(areaId));  // no-op kalau panel tak ada
}
/** Tinggi plafon/dak di atas (x,z) relatif lantai lvl, dari indeks bidang mendatar model SKP; null kalau tidak ada
 *  (luar, di dalam tembok, atau di atas tangga/void). Hanya bidang 2,2–3,7 m (lt1) / 2,2–3,45 m (lt2) di atas lantai yang
 *  dihitung: menolak sisi bawah anak tangga/bordes (<2,2) dan plafon lantai di atasnya (titik di dalam tembok tembus
 *  sampai plafon lt2 → dulu kabel digambar diagonal menembus lantai 2). */
let plafonIdx = null;
const PLAFON_RANGE = { lt1: [2.2, 3.7], lt2: [2.2, 3.45] };
function ceilingAt(x, z, lvl) {
  if (!plafonIdx) return null;
  const base = LEVELS[lvl]; const [lo, hi] = PLAFON_RANGE[lvl];
  const y = plafonIdx.at(x, z, base + lo, base + hi);
  return y == null ? null : y - base;
}
/** Bangun (ulang) lapisan listrik di atas gFloors1/2 — dipanggil saat rebuild() dan setelah model SKP termuat (tinggi plafon dari raycast). */
function attachElektrik() {
  if (!built) return;
  if (glbRoot && !plafonIdx) plafonIdx = buildPlafonIndex(glbRoot); // sekali, setelah GLB termuat
  if (built.elektrik) { const o = built.elektrik; built.gLt1.remove(o.lt1, o.armatur.lt1); built.gLt2.remove(o.lt2, o.armatur.lt2); }
  const e = buildElektrik(ceilingAt);
  // di gLt1/gLt2 (bukan gFloors yang diangkat 5 cm saat model SKP tampil) supaya titik lampu pas di plafon/dak hasil raycast
  e.lt1.position.y = e.armatur.lt1.position.y = LEVELS.lt1; e.lt2.position.y = e.armatur.lt2.position.y = LEVELS.lt2;
  e.lt1.visible = e.lt2.visible = showElektrik; // armatur lampu selalu tampil
  built.gLt1.add(e.lt1, e.armatur.lt1); built.gLt2.add(e.lt2, e.armatur.lt2);
  built.elektrik = e;
  attachWpc();
}
/** Lapisan WPC: koordinat dunia, tinggi plafon dari indeks plafon SKP (bidang plafon baru muncul setelah GLB termuat). */
function attachWpc() {
  if (!built) return;
  if (built.wpc) { built.root.remove(built.wpc); built.wpc.traverse((o) => o.geometry && o.geometry.dispose()); }
  const w = buildWpc(ceilingAt, { produk: QS.get('wpcp') || 'm100', warna: QS.get('wpcc') || undefined });
  w.visible = showWpc; built.root.add(w); built.wpc = w;
}
function applyVisibility() {
  if (!built) return;
  const on = glbOn && !!glbRoot;
  built.gLt2.visible = !hideUpper;
  built.gRoof.visible = !hideUpper && !on;
  built.gCeil.visible = !hideUpper && mode === 'walk' && !on;
  built.gSite.visible = !on;
  built.gStruct1.visible = !on;
  built.gStruct2.visible = !on;
  built.plafon.lt1.visible = built.plafon.lt2.visible = showPlafon;
  built.gSkpFix.visible = on; // isi dak di samping railing lt2 (void SKP lama lebih lebar dari revisi)
  // saat model SKP tampil, angkat pola granit 5 cm: lantai model SKP (tekstur 60×60) puncaknya di ±+0,07 m,
  // kalau hanya 2 cm grid 60×60-nya tembus (z-fighting) dan terlihat seperti dua pola bertumpuk
  built.gFloors1.position.y = on ? 0.05 : 0;
  built.gFloors2.position.y = on ? 0.05 : 0;
  if (glbRoot) glbRoot.visible = on;
  if (glbRoot && on && hideUpper) glbRoot.visible = true; // model SKP tidak bisa dipotong per lantai
  const hm = document.getElementById('hud-mode'); if (hm) hm.textContent = on ? 'Model SKP asli + pola granit' : 'Model blok + pola granit';
}
rebuild();

// ---------------------------------------------------------------------------
// Kontrol: jalan (PointerLock + WASD) & orbit
// ---------------------------------------------------------------------------
const plc = new PointerLockControls(camera, document.body);
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enabled = false;
orbit.target.set(6, 2, 9);
orbit.maxPolarAngle = Math.PI * 0.495;
orbit.minDistance = 1.5;
orbit.maxDistance = 80;

const overlay = document.getElementById('overlay');
const crosshair = document.getElementById('crosshair');
overlay.addEventListener('click', () => { if (mode === 'walk') plc.lock(); else overlay.hidden = true; });
plc.addEventListener('lock', () => { overlay.hidden = true; crosshair.hidden = false; });
plc.addEventListener('unlock', () => { crosshair.hidden = true; if (mode === 'walk' && !panelOpenedByKey) overlay.hidden = false; panelOpenedByKey = false; });
let panelOpenedByKey = false;

const keys = new Set();
const player = { x: 4.75, y: LEVELS.teras, z: 13.2, level: 'lt1', vy: 0, air: false };
const EYE = 1.62;
camera.position.set(player.x, player.y + EYE, player.z);
camera.rotation.set(0, -Math.PI / 2, 0); // hadap ke pintu utama

addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  keys.add(e.code);
  switch (e.code) {
    case 'Digit1': teleport(4.4, 13.3, 'lt1', -Math.PI / 2); break;
    case 'Digit2': teleport(7.4, 6.0, 'lt2', Math.PI); break;
    case 'Digit3': teleport(6.5, 18.5, 'lt1', 0); break;
    case 'KeyM': setMode(mode === 'walk' ? 'orbit' : 'walk'); break;
    case 'KeyH': setCut(cut === 'none' ? 'lt1' : cut === 'lt1' ? 'lt2' : 'none'); break;
    case 'KeyL': setLabels(!showLabels); break;
    case 'KeyC': setCutColors(!showCutColors); break;
    case 'KeyF': setFurniture(!showFurniture); break;
    case 'KeyK': cahaya.toggle(); break;
    case 'KeyE': setElektrik(!showElektrik); break;
    case 'KeyJ': setWpc(!showWpc); break;
    case 'KeyU': setPlafon(!showPlafon); break;
    case 'KeyG': if (glbRoot) { glbOn = !glbOn; applyVisibility(); } break;
    case 'KeyP': togglePanel(); break;
    case 'Space': e.preventDefault(); if (mode === 'walk' && !player.air) { player.air = true; player.vy = 3.6; } break; // lompat ±0,65 m
  }
});
addEventListener('keyup', (e) => keys.delete(e.code));

function teleport(x, z, level, yaw) {
  player.x = x; player.z = z; player.level = level;
  player.y = groundHeight(x, z, level);
  camera.position.set(x, player.y + EYE, z);
  if (mode === 'walk') {
    camera.rotation.set(0, yaw, 0);
  } else {
    orbit.target.set(x, player.y + 1, z);
    camera.position.set(x + 6, player.y + 8, z + 8);
  }
}
function teleportToArea(areaId) {
  const f = results.floors.find((a) => a.id === areaId);
  if (!f) return;
  const r = f.rects[0];
  const cx = (r.x1 + r.x2) / 2, cz = (r.y1 + r.y2) / 2;
  const level = f.level > 2 ? 'lt2' : 'lt1';
  if (mode === 'orbit') {
    orbit.target.set(cx, f.level, cz);
    camera.position.set(cx, f.level + 9, cz + 2.5); // hampir tegak lurus, depan rumah di bawah layar
  } else {
    teleport(cx, cz, level, 0);
    camera.rotation.set(-0.6, 0, 0);
  }
}
// ---------------------------------------------------------------------------
// Tampilan: preset kamera (animasi), irisan ketinggian (clipping plane), toolbar
// ---------------------------------------------------------------------------
const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e6); // simpan titik dengan y < konstanta
renderer.clippingPlanes = [clipPlane];
const CUTS = { lt1: LEVELS.dak2 - 0.4, lt2: LEVELS.lt2 + 3.0, none: 1e6 }; // di bawah plafon dalam (lt1 +3,40, lt2 +3,05 dari lantai)
let cut = 'none';
function setCut(c) {
  cut = c;
  clipPlane.constant = CUTS[c];
  document.querySelectorAll('#viewbar [data-cut]').forEach((b) => b.classList.toggle('active', b.dataset.cut === c));
  if (c !== 'none' && mode === 'walk') setView('top');
}
let anim = null;
function flyTo(pos, target, ms = 700) {
  const p0 = camera.position.clone(), t0 = orbit.target.clone();
  const t1 = target.clone(), p1 = pos.clone();
  const start = performance.now();
  anim = () => {
    const k = Math.min(1, (performance.now() - start) / ms);
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    camera.position.lerpVectors(p0, p1, e);
    orbit.target.lerpVectors(t0, t1, e);
    if (k >= 1) anim = null;
  };
}
const VIEWS = {
  orbit: { pos: new THREE.Vector3(-7, 12, 26), target: new THREE.Vector3(6, 1, 9) },
  top: { pos: new THREE.Vector3(6.5, 30, 9.6), target: new THREE.Vector3(6.5, 0, 9.5) },
  roof: { pos: new THREE.Vector3(-8, 16, 22), target: new THREE.Vector3(6.5, 4, 8.5) },
};
function setView(v) {
  document.querySelectorAll('#viewbar [data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === v));
  if (v === 'walk') { setMode('walk'); return; }
  const wasWalk = mode === 'walk';
  mode = 'orbit';
  plc.unlock();
  orbit.enabled = true;
  overlay.hidden = true;
  crosshair.hidden = true;
  camera.up.set(0, 1, 0);
  const pv = VIEWS[v];
  if (wasWalk) { camera.position.set(player.x, player.y + EYE, player.z); orbit.target.set(player.x, player.y, player.z - 3); }
  flyTo(pv.pos, pv.target);
  if (v === 'roof' && cut !== 'none') setCut('none');
  applyVisibility();
}
/** Kamera statis untuk screenshot headless (scripts/shot.mjs) */
function applyShot() {
  mode = 'orbit';
  plc.unlock();
  orbit.enabled = false;
  overlay.hidden = true; crosshair.hidden = true;
  camera.fov = SHOT.fov; camera.updateProjectionMatrix();
  // sudut potret bebas: tanpa batas orbit (maxPolarAngle 0,495π mengangkat kamera yang menengadah ke plafon setinggi target)
  orbit.maxPolarAngle = Math.PI; orbit.minDistance = 0;
  camera.position.set(...SHOT.cam);
  orbit.target.set(...SHOT.look);
  camera.lookAt(...SHOT.look);
  if (SHOT.cut !== 'none') setCut(SHOT.cut);
  applyVisibility();
  window.__shotReady = !!glbRoot; // siap dipotret hanya setelah model SKP termuat (dipanggil lagi dari callback GLB)
  document.title = glbRoot ? 'SHOT-READY' : 'SHOT-WAIT';
}
function setMode(m) {
  mode = m;
  if (m === 'orbit') { setView('orbit'); return; }
  anim = null;
  orbit.enabled = false;
  if (cut !== 'none') setCut('none');
  camera.position.set(player.x, player.y + EYE, player.z);
  camera.lookAt(player.x, player.y + EYE, player.z - 3);
  overlay.hidden = false;
  document.querySelectorAll('#viewbar [data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === 'walk'));
  applyVisibility();
}
document.querySelectorAll('#viewbar [data-view]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
document.querySelectorAll('#viewbar [data-cut]').forEach((b) => b.addEventListener('click', () => setCut(b.dataset.cut)));
// klik 2× di lantai (mode orbit) → berdiri di sana
renderer.domElement.addEventListener('dblclick', (e) => {
  if (mode !== 'orbit') return;
  const rc = new THREE.Raycaster(); rc.camera = camera; // Sprite (label ID kotak listrik) butuh kamera saat raycast
  rc.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
  const hits = rc.intersectObjects(scene.children, true).filter((h) => h.object.visible && !h.object.isSprite && h.point.y <= clipPlane.constant);
  if (!hits.length) return;
  const p = hits[0].point;
  const level = p.y > 2.0 ? 'lt2' : 'lt1';
  setMode('walk');
  teleport(THREE.MathUtils.clamp(p.x, -5, 15), THREE.MathUtils.clamp(p.z, -5, 26), level, 0);
  overlay.hidden = true;
  plc.lock();
});

// ---------------------------------------------------------------------------
// Tinggi lantai di posisi (x, z) untuk level tertentu — termasuk tangga
// ---------------------------------------------------------------------------
const inR = (r, x, z) => x >= r.x1 && x <= r.x2 && z >= r.y1 && z <= r.y2;
function stairHeight(x, z) {
  const { winders, run } = STAIRS;
  const tol = 0.12;
  // anak tangga awal: ramp ke arah +x dari lantai 1 sampai trap lebar
  const w0 = winders[0], w2 = winders[2];
  if (z >= w0.y1 - tol && z <= w0.y2 + tol) {
    if (x >= w0.x1 - tol && x < winders[1].x2) {
      const t = THREE.MathUtils.clamp((x - w0.x1) / (winders[1].x2 - w0.x1), 0, 1);
      return LEVELS.lt1 + (winders[1].top - LEVELS.lt1) * t + 0.1;
    }
    if (x >= w2.x1 && x <= w2.x2 + tol) return w2.top;
  }
  if (x >= run.x1 - tol && x <= run.x2 + tol && z >= run.yStart - tol && z <= run.yEnd + tol) {
    const t = THREE.MathUtils.clamp((z - run.yStart) / (run.yEnd - run.yStart), 0, 1);
    return run.from + (run.to - run.from) * t;
  }
  return null;
}
function groundHeight(x, z, level) {
  const s = stairHeight(x, z);
  if (s !== null) return s;
  if (level === 'lt2') {
    for (const r of SLAB2.rects) if (inR(r, x, z) && !SLAB2.voids.some((v) => inR(v, x, z))) {
      const outdoor = z > 13.5 || x < 3 || z < 3.5;
      return outdoor ? LEVELS.lt2 - 0.02 : LEVELS.lt2;
    }
    return null; // di luar dak → jatuh ke lantai 1
  }
  if (inR({ x1: 3, y1: 3.5, x2: 10, y2: 13.5 }, x, z)) return inR({ x1: 3, y1: 7, x2: 4.75, y2: 8.5 }, x, z) ? LEVELS.teras : LEVELS.lt1;
  if (inR({ x1: 3, y1: 12, x2: 6.5, y2: 13.5 }, x, z)) return LEVELS.teras;
  if (inR({ x1: 3, y1: 13.5, x2: 6.5, y2: 14 }, x, z)) return LEVELS.teras - 0.1;
  if (inR({ x1: 6.5, y1: 2, x2: 10, y2: 3.5 }, x, z)) return LEVELS.teras;
  if (inR(SITE.carport, x, z) || inR(SITE.selasarTapak, x, z) || inR(SITE.jemur, x, z)) return LEVELS.rabat;
  if (inR({ x1: 3, y1: 19.5, x2: 10, y2: 20 }, x, z)) return LEVELS.rabat - 0.05;
  if (inR(SITE.lot, x, z)) return LEVELS.rabat - 0.08;
  return LEVELS.tanah;
}

// ---------------------------------------------------------------------------
// HUD: ruang saat ini
// ---------------------------------------------------------------------------
const hud = document.getElementById('hud');
hud.addEventListener('click', () => hud.classList.toggle('mini'));
const hudRoom = document.getElementById('hud-room');
const hudDetail = document.getElementById('hud-detail');
let lastHudId = null;
function updateHud() {
  const x = player.x, z = player.z;
  let cur = null;
  for (const f of results.floors) {
    const onLevel = (player.level === 'lt2') === f.level > 2;
    if (!onLevel) continue;
    if (f.rects.some((r) => inR(r, x, z))) { cur = f; break; }
  }
  const id = cur ? cur.id : `none-${player.level}`;
  if (id === lastHudId) return;
  lastHudId = id;
  if (!cur) {
    hudRoom.textContent = player.level === 'lt2' ? 'Lantai 2 — di luar area granit' : stairHeight(x, z) !== null ? 'Tangga' : 'Di luar area granit (carport / taman / jalan)';
    hudDetail.innerHTML = 'Toolbar kanan bawah: ganti tampilan & irisan lantai. Mode orbit: klik 2× di lantai untuk berdiri di sana. <b>P</b> panel hitungan, <b>G</b> model SKP/blok.';
    return;
  }
  const L = cur.layout;
  hudRoom.textContent = `${cur.group} · ${cur.name}`;
  hudDetail.innerHTML = `${cur.tileSpec.label} ${cur.finish} · luas bersih <b>${cur.area} m²</b> · utuh <b>${L.full}</b> + potongan <b>${L.cuts} pcs</b> (dari ${L.cutTiles} keping) = <b>${L.total} keping</b><br/>Mulai pasang dari: ${L.name}. Potongan: ${L.cutList.map((c) => `${c.ukuran}×${c.jumlah}`).join(', ') || '-'}`;
}

function setLabels(on) {
  showLabels = on;
  window.__showLabels = on;
  document.querySelectorAll('#viewbar [data-labels]').forEach((b) => b.classList.toggle('active', on));
  rebuildTexturesOnly();
}
function setCutColors(on) {
  showCutColors = on;
  window.__showCutColors = on;
  document.querySelectorAll('#viewbar [data-cutcolors]').forEach((b) => b.classList.toggle('active', on));
  document.querySelectorAll('.legend').forEach((el) => el.classList.toggle('dim', !on));
  rebuildTexturesOnly();
}
let glbFurniture = []; // mesh model SKP yang tergolong furnitur lepas (kulkas) → ikut tombol F
function setFurniture(on) {
  showFurniture = on;
  document.querySelectorAll('#viewbar [data-furniture]').forEach((b) => b.classList.toggle('active', on));
  if (built?.furniture) { built.furniture.lt1.visible = on; built.furniture.lt2.visible = on; }
  for (const m of glbFurniture) m.visible = m.userData.glbFurniture === 'kitchenset' ? !on : on; // kotak kitchen set SKP tampil hanya saat furnitur mati (diganti kitchenSet())
}
/** Pisahkan kulkas dari model SKP supaya ikut tombol F. Ekspor SketchUp menggabungkan banyak komponen per material,
 *  jadi badan kulkas bisa tergabung dalam mesh besar bersama tembok/kitchen set. Semua segitiga yang ketiga titiknya
 *  berada di volume kulkas (x 5.45–6.45, z 3.565–4.6, y < 1.85; muka tembok z 3.56 & kitchen set x ≤ 5.44 di luar)
 *  dipindah ke mesh anak bernama "*-kulkas"; mesh yang seluruhnya di dalam volume ditandai utuh. */
/** Lampu SKP yang tidak dipakai (LAMPU_SKP_DIBUANG) dibuang dari indeks geometri supaya di 3D tidak tumpang tindih dengan titik
 *  lampu final: piringan lampu (empty_223) & rumah lampu (empty_346) dalam kotak ±16 cm, dan trim/tutup kecil yang tergabung di
 *  mesh tembok (empty_2: hanya segitiga < 30 cm² dalam radius 10 cm). Entri kuningan: bukan lampu (penutup floor drain) →
 *  segitiganya dipindah ke mesh baru berbahan kuningan. */
function sembunyikanLampuSkp(root) {
  const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const kuningan = [];
  root.traverse((o) => {
    if (!o.isMesh || !['empty_223', 'empty_346', 'empty_2'].includes(o.name)) return;
    const g = o.geometry, pos = g.attributes.position, idx = g.index;
    const n = idx ? idx.count : pos.count, keep = [];
    for (let t = 0; t < n; t += 3) {
      const ii = [0, 1, 2].map((k) => (idx ? idx.getX(t + k) : t + k));
      a.fromBufferAttribute(pos, ii[0]).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(pos, ii[1]).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(pos, ii[2]).applyMatrix4(o.matrixWorld);
      v.copy(a).add(b).add(c).multiplyScalar(1 / 3);
      const hit = LAMPU_SKP_DIBUANG.find((l) => {
        if (Math.abs(v.y - l.y) > 0.25) return false;
        if (o.name === 'empty_2') {
          if (l.kuningan) return false;
          const area = b.clone().sub(a).cross(c.clone().sub(a)).length() / 2;
          return area < 0.003 && Math.hypot(v.x - l.x, v.z - l.z) < 0.10;
        }
        return Math.abs(v.x - l.x) < 0.16 && Math.abs(v.z - l.z) < 0.16;
      });
      if (!hit) { keep.push(...ii); continue; }
      if (hit.kuningan) kuningan.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    }
    if (keep.length < n) { g.setIndex(keep); g.computeBoundingSphere(); g.computeBoundingBox(); }
  });
  if (kuningan.length) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(kuningan, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xb8925a, roughness: 0.35, metalness: 0.85, side: THREE.DoubleSide }));
    m.name = 'floor-drain-kuningan'; m.receiveShadow = true;
    root.updateWorldMatrix(true, false); m.applyMatrix4(root.matrixWorld.clone().invert()); root.add(m); // posisi dunia → lokal root
  }
}
function tagGlbFurniture(root) {
  glbFurniture = [];
  const fb = new THREE.Box3(new THREE.Vector3(5.45, -0.05, 3.565), new THREE.Vector3(6.45, 1.85, 4.6)); // z sampai 4.6: gagang pintu kulkas menonjol melewati badan (4.41)
  const kb = new THREE.Box3(new THREE.Vector3(3.0, -0.05, 3.5), new THREE.Vector3(5.5, 1.4, 7.0)); // kotak kitchen set SKP (diganti kitchenSet() prosedural)
  const bb = new THREE.Box3(), v = new THREE.Vector3();
  const adds = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry.computeBoundingBox();
    bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    if (kb.containsBox(bb) && o.geometry.attributes.position.count < 200) { o.userData.glbFurniture = 'kitchenset'; glbFurniture.push(o); return; }
    if (!bb.intersectsBox(fb)) return;
    if (fb.containsBox(bb)) { o.userData.glbFurniture = 'kulkas'; glbFurniture.push(o); return; }
    const g = o.geometry, pos = g.attributes.position, idx = g.index;
    const inside = new Uint8Array(pos.count);
    let any = 0;
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); if (fb.containsPoint(v)) { inside[i] = 1; any++; } }
    if (!any) return;
    const keep = [], take = [];
    const n = idx ? idx.count : pos.count;
    for (let t = 0; t < n; t += 3) {
      const a = idx ? idx.getX(t) : t, b = idx ? idx.getX(t + 1) : t + 1, c = idx ? idx.getX(t + 2) : t + 2;
      (inside[a] && inside[b] && inside[c] ? take : keep).push(a, b, c);
    }
    if (!take.length) return;
    g.setIndex(keep); g.computeBoundingSphere();
    const g2 = g.clone(); g2.setIndex(take); g2.computeBoundingBox(); g2.computeBoundingSphere();
    const m2 = new THREE.Mesh(g2, o.material); m2.name = `${o.name || 'mesh'}-kulkas`;
    m2.castShadow = o.castShadow; m2.receiveShadow = o.receiveShadow;
    m2.userData.glbFurniture = 'kulkas'; glbFurniture.push(m2); adds.push([o, m2]);
  });
  for (const [o, m2] of adds) o.add(m2); // anak dengan transformasi identitas → ikut matriks induk
  for (const m of glbFurniture) m.visible = m.userData.glbFurniture === 'kitchenset' ? !showFurniture : showFurniture;
}
async function rebuildTexturesOnly() {
  const { floorTexture, wallTexture } = await import('./textures.js');
  for (const g of built.floors) {
    const f = g.userData.area;
    const { texture } = floorTexture(f, f.layout, 110, showLabels, showCutColors);
    g.children.forEach((m) => { m.material.map.dispose(); m.material.map = texture; m.material.needsUpdate = true; });
  }
  built.root.traverse((m) => {
    const bw = m.userData?.bathWall;
    if (!bw) return;
    const { texture } = wallTexture(bw.wl, bw.zones, 240, showLabels, showCutColors);
    m.material.map.dispose(); m.material.map = texture; m.material.needsUpdate = true;
  });
}
document.querySelectorAll('#viewbar [data-labels]').forEach((b) => b.addEventListener('click', () => setLabels(!showLabels)));
document.querySelectorAll('#viewbar [data-cutcolors]').forEach((b) => b.addEventListener('click', () => setCutColors(!showCutColors)));
document.querySelectorAll('#viewbar [data-furniture]').forEach((b) => b.addEventListener('click', () => setFurniture(!showFurniture)));
function setElektrik(on) {
  showElektrik = on;
  if (built && built.elektrik) built.elektrik.lt1.visible = built.elektrik.lt2.visible = on;
  document.querySelectorAll('#viewbar [data-elektrik]').forEach((b) => b.classList.toggle('active', on));
}
document.querySelectorAll('#viewbar [data-elektrik]').forEach((b) => b.addEventListener('click', () => setElektrik(!showElektrik)));
function setPlafon(on) {
  showPlafon = on;
  applyVisibility();
  document.querySelectorAll('#viewbar [data-plafon]').forEach((b) => b.classList.toggle('active', on));
}
document.querySelectorAll('#viewbar [data-plafon]').forEach((b) => { b.classList.toggle('active', showPlafon); b.addEventListener('click', () => setPlafon(!showPlafon)); });
function setWpc(on) {
  showWpc = on;
  if (built && built.wpc) built.wpc.visible = on;
  document.querySelectorAll('#viewbar [data-wpc]').forEach((b) => b.classList.toggle('active', on));
}
document.querySelectorAll('#viewbar [data-wpc]').forEach((b) => { b.classList.toggle('active', showWpc); b.addEventListener('click', () => setWpc(!showWpc)); });
document.querySelectorAll('#viewbar [data-open]').forEach((b) => b.addEventListener('click', () => window.open(b.dataset.open, '_blank')));
document.querySelectorAll('.legend').forEach((el) => el.classList.add('dim'));

// ---------------------------------------------------------------------------
// Panel & UI
// ---------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const panel = document.getElementById('panel'); // absen di build 3D-only
function togglePanel() { if (!panel) return; panel.classList.toggle('open'); if (panel.classList.contains('open')) { panelOpenedByKey = true; plc.unlock(); } }
if (panel) {
  panel.classList.remove('open'); // panel tertutup dulu; buka lewat tombol atau P
  document.getElementById('toggle-panel').addEventListener('click', () => panel.classList.toggle('open'));
  for (const b of document.querySelectorAll('#tabs button')) {
    b.addEventListener('click', () => {
      document.querySelectorAll('#tabs button').forEach((x) => x.classList.toggle('active', x === b));
      document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.id === `tab-${b.dataset.tab}`));
    });
  }
  renderGalleries(document.getElementById('tab-arsitek'), document.getElementById('tab-render'));
  bindLightbox();
  $('s-apply').addEventListener('click', () => {
    cfg.floorPcsPerBox = +$('s-pcs').value || 2;
    cfg.wallPcsPerBox = +$('s-wpcs').value || 5;
    cfg.wastePct = +$('s-waste').value || 0;
    cfg.bathFloorMode = $('s-bath').value;
    const [b, t] = $('s-zones').value.split('/');
    cfg.wallZones = { bottomH: b === 'beda' ? null : +b / 100, topH: t === 'dak' ? null : +t / 100 };
    cfg.includeOptional = $('s-jemur').checked;
    cfg.layoutMode = $('s-layout').value;
    rebuild();
    lastHudId = null;
    if (glbRoot) {
      glbRoot.scale.setScalar(+$('s-glbscale').value || 1);
      glbRoot.position.set(+$('s-gx').value || 0, +$('s-gy').value || 0, +$('s-gz').value || 0);
    }
    document.querySelector('#tabs button[data-tab="hitung"]').click();
  });
}

function perforatedMaterial() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(32, 32, 20, 0, Math.PI * 2); ctx.fill(); // lubang ~30% luas
  const alpha = new THREE.CanvasTexture(cv);
  alpha.wrapS = alpha.wrapT = THREE.RepeatWrapping;
  alpha.magFilter = THREE.LinearFilter;
  return new THREE.MeshStandardMaterial({ color: 0x23262a, metalness: 0.7, roughness: 0.45, alphaMap: alpha, alphaTest: 0.5, side: THREE.DoubleSide });
}

const cahaya = initCahaya({ renderer, scene, camera, sun, legacyLights, getGlb: () => glbRoot });
if (SHOT) window.__cahaya = cahaya; // inspeksi dari skrip tangkapan layar

// Model SKP asli (export glTF) — models/rumah.glb, dikompres meshopt
const gltfLoader = new GLTFLoader();
gltfLoader.setMeshoptDecoder(MeshoptDecoder);
gltfLoader.load(
  'models/rumah.glb',
  (gltf) => {
    glbRoot = gltf.scene;
    glbRoot.traverse((o) => {
      if (!o.isMesh) return;
      o.receiveShadow = true;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      o.castShadow = !mats.some((m) => m && m.transparent); // kaca tidak membayang
      if (mats.some((m) => m && m.name === 'Perforated')) {
        // plat besi perforated: lubang lewat alphaMap, UV planar dari posisi (panel sejajar sumbu)
        o.updateWorldMatrix(true, false);
        const pos = o.geometry.attributes.position;
        const uv = new Float32Array(pos.count * 2);
        const v = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); // posisi dunia (meter)
          uv[i * 2] = (v.x + v.z) * 12; uv[i * 2 + 1] = v.y * 12; // pitch lubang ±8 cm
        }
        o.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        o.material = perforatedMaterial();
        o.castShadow = true;
        return;
      }
      for (const m of mats) {
        if (!m) continue;
        if (!m.map && !m.transparent) {
          const c = m.color;
          // cat tembok (dari fixmodel: 0.84/0.81/0.76) → krem hangat seperti render; atap & list beton abu 0.27 → charcoal;
          // lampu (oranye SketchUp) → menyala; kusen/railing hitam sedikit metalik
          if (Math.abs(c.r - 0.84) < 0.03 && Math.abs(c.g - 0.81) < 0.03 && Math.abs(c.b - 0.76) < 0.03) { c.set(0xe9dfcd); m.roughness = 0.92; }
          else if (Math.abs(c.r - 0.27) < 0.02 && Math.abs(c.g - 0.27) < 0.02 && Math.abs(c.b - 0.27) < 0.02) { c.set(0x33373d); m.roughness = 0.7; }
          // (toren air di atap, empty_1038, juga berwarna oranye → bukan lampu, warna asli dipertahankan)
          else if (c.r > 0.9 && c.g > 0.55 && c.g < 0.85 && c.b < 0.3 && o.name !== 'empty_1038') { c.set(0xfff0d0); m.emissive = new THREE.Color(0xffd9a0); m.emissiveIntensity = 2.5; }
          else if (c.r < 0.2 && c.g < 0.2 && c.b < 0.22) { m.metalness = 0.45; m.roughness = 0.5; }
        }
        if (m.name === 'Solarflat') {
          // atap solarflat: lembar polikarbonat datar, tembus cahaya (bukan beton)
          m.transparent = true; m.opacity = 0.45; m.depthWrite = false; m.roughness = 0.25; m.metalness = 0; m.side = THREE.DoubleSide;
          continue;
        }
        if (m.transparent) {
          // material kaca yang masih punya alpha → pastikan tembus pandang
          m.transparent = true;
          m.opacity = Math.min(m.opacity ?? 1, 0.35);
          m.depthWrite = false;
          m.roughness = 0.1;
          m.side = THREE.DoubleSide;
        }
      }
    });
    // Model SKP: kavling x 0–10 sama dengan denah, sumbu z = y_denah − 20 (depan rumah di z=0), muka tanah di y=0.
    glbRoot.position.set(0, LEVELS.tanah, 19.5); // model SKP: kavling mulai y=0.5 (bergeser 0,5 m dari DED)
    glbRoot.name = 'glb';
    glbRoot.updateWorldMatrix(true, true); tagGlbFurniture(glbRoot); sembunyikanLampuSkp(glbRoot);
    scene.add(glbRoot);
    glbOn = true;
    attachElektrik(); applyVisibility();
    cahaya.onGlb();
    if (SHOT) applyShot();
    const bb = new THREE.Box3().setFromObject(glbRoot);
    const size = bb.getSize(new THREE.Vector3());
    if ($('glb-status')) {
      $('glb-status').innerHTML = `Status: <b>models/rumah.glb dimuat</b> (${Math.round(size.x)} × ${Math.round(size.z)} m, ${gltf.scene.children.length} node). Tekan <kbd>G</kbd> untuk ganti antara model SKP asli dan model blok.`;
      $('s-glbscale').value = '1';
      $('s-gx').value = '0'; $('s-gy').value = LEVELS.tanah.toFixed(2); $('s-gz').value = '19.5';
    }
  },
  undefined,
  () => { if ($('glb-status')) $('glb-status').textContent = 'Status: models/rumah.glb tidak bisa dimuat.'; },
);

// ---------------------------------------------------------------------------
// Loop
// ---------------------------------------------------------------------------
const clock = new THREE.Clock();
const fwd = new THREE.Vector3(), right = new THREE.Vector3();
function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (mode === 'walk') {
    const speed = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 5.5 : 2.6) * dt;
    camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
    right.crossVectors(fwd, camera.up).normalize();
    let mx = 0, mz = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) { mx += fwd.x; mz += fwd.z; }
    if (keys.has('KeyS') || keys.has('ArrowDown')) { mx -= fwd.x; mz -= fwd.z; }
    if (keys.has('KeyD') || keys.has('ArrowRight')) { mx += right.x; mz += right.z; }
    if (keys.has('KeyA') || keys.has('ArrowLeft')) { mx -= right.x; mz -= right.z; }
    if (mx || mz) {
      const len = Math.hypot(mx, mz);
      player.x += (mx / len) * speed;
      player.z += (mz / len) * speed;
      player.x = THREE.MathUtils.clamp(player.x, -14, 24);
      player.z = THREE.MathUtils.clamp(player.z, -8, 30);
    }
    // level otomatis: naik lewat tangga, turun kalau keluar dak
    const sh = stairHeight(player.x, player.z);
    if (sh !== null) player.level = sh > LEVELS.lt2 - 0.6 ? 'lt2' : 'lt1';
    let gh = groundHeight(player.x, player.z, player.level);
    if (gh === null) { player.level = 'lt1'; gh = groundHeight(player.x, player.z, 'lt1'); }
    if (sh === null && player.level === 'lt2' && Math.abs(player.y - LEVELS.lt2) > 1.2 && player.y < 2.0) player.level = 'lt1';
    if (player.air) {
      // lompat: gravitasi sampai menyentuh lantai/anak tangga di bawahnya
      player.vy -= 9.8 * dt;
      player.y += player.vy * dt;
      if (player.y <= gh) { player.y = gh; player.vy = 0; player.air = false; }
    } else {
      player.y += (gh - player.y) * Math.min(1, dt * 10);
    }
    camera.position.set(player.x, player.y + EYE, player.z);
    updateHud();
  } else {
    if (anim) anim();
    orbit.update();
  }
  if (!cahaya.render()) renderer.render(scene, camera);
  // mode screenshot headless: setelah model & semua aset termuat, render beberapa frame lagi lalu berhenti
  // (halaman idle → Chrome langsung memotret, tidak menunggu virtual-time-budget habis)
  if (SHOT && window.__shotReady && assetsPending() === 0) {
    shotFrames++;
    if (shotFrames === 1) cahaya.segarkan(); // semua aset sudah termuat: bayangan & shader simulator cahaya ikut furnitur
    if (shotFrames > 6) { document.title = 'SHOT-DONE'; if (!SHOT.live) return; }
  }
  requestAnimationFrame(animate);
}
if (SHOT) applyShot(); // kamera screenshot dipasang sejak awal (sebelum GLB termuat) supaya tangkapan dini Chrome headless tidak memakai kamera default; dipanggil lagi setelah GLB termuat
animate();

window.__dbg = { cahaya, teleport, camera, player, setMode, scene, render: () => renderer.render(scene, camera), get results() { return results; }, get glb() { return glbRoot; }, ceilingAt, get plafonIdx() { return plafonIdx; } };

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
