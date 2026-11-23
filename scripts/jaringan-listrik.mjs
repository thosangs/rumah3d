// Jaringan pipa & kabel instalasi listrik / data dari data model (src/layout/elektrik.js). Satu sumber angka untuk
// rab-listrik.mjs (kabel di RAB), pipa-listrik.mjs (rekap pipa, T-dus, kabel vs belanja) dan denah-listrik.mjs (denah pipa).
//
// Model:
// - Jalur lampu = polyline JALUR (di bawah dak/plafon; titik [x, z, h] = ruas di tembok/tanah pada tinggi tetap).
// - Fase lampu & stop kontak = pohon terpendek (MST) dari box MCB ke tiap KLASTER (kotak bersebelahan di tembok yang sama
//   ≤ 50 cm = satu turunan pipa), bercabang di T-dus di atas tiap turunan; rute tidak boleh lewat plafon di atas tangga (void).
// - AC & water heater = home-run sendiri dari box MCB. Lantai 2 naik lewat riser dekat box MCB.
// - Data CAT6 = pohon JALUR data dari switch PoE (lemari bawah tangga); tiap kamera / router punya kabel sendiri, jadi ruas
//   batang (trunk) berisi beberapa kabel → pipa 25 mm kalau > 2 kabel.
// - 1 kabel NYM per pipa 20 mm (NYM 3×2,5 ±10,5 mm sudah ±40 % isi pipa 20 mm); kabel NYA boleh beberapa per pipa.
import { PERANGKAT, LAMPU, JALUR } from '../src/layout/elektrik.js';

export const CEIL = { lt1: 3.6, lt2: 3.4 }; // bawah dak/plafon dalam rumah
export const RISER = 3.8; // lt1 → lt2
export const MCB = { x: 3.065, z: 11.47, h: 1.75 };
export const PIPA = { d20: 'Pipa conduit 20 mm (3/4")', d25: 'Pipa conduit 25 mm (1")', panjang: 2.9 }; // Lesso 2,9 m per batang
export const SISA = 1.1, SLACK = 0.5, POTONG = 1.05, JARAK_KLEM = 1.0;
const LV = ['lt1', 'lt2'];
const E = 0.02;

/** Tinggi bidang tempat pipa mendatar (bawah dak / kanopi / plafon balkon), perkiraan per zona. */
export function hLangit(lvl, x, z) {
  if (lvl === 'lt1') return z > 13.62 ? 2.85 : z < 3.5 ? 2.95 : x < 2.95 ? 3.15 : z > 12.4 && x < 6.6 ? 3.15 : CEIL.lt1;
  return z < 3.5 || z > 13.62 || x < 2.95 || (z > 12.4 && x < 6.6) ? 2.4 : CEIL.lt2;
}
const man = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.z - b.z);
const len3 = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.z - b.z) + Math.abs(a.h - b.h);
const p3 = (lvl, [x, z, h]) => ({ x, z, h: h ?? hLangit(lvl, x, z), c: h == null }); // c = di bidang plafon
const panjang = (pts) => pts.slice(1).reduce((m, p, i) => m + len3(pts[i], p), 0);
const datar = (pts) => pts.slice(1).reduce((m, p, i) => m + Math.abs(p.x - pts[i].x) + Math.abs(p.z - pts[i].z), 0);
const devAt = (lvl, x, z, f) => PERANGKAT.filter((d) => d.lvl === lvl && f(d) && Math.hypot(d.x - x, d.z - z) < 0.06).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
const isSaklar = (d) => d.t.startsWith('saklar');
const isLampuDev = (d) => isSaklar(d) || d.t === 'sconce';
const isSK = (d) => d.t === 'stopkontak' && !d.ac && !d.wh;
const isData = (d) => d.t === 'cctv' || d.nvr;

// ---------- graf polyline (untuk percabangan & jalur kabel data) ----------
function graf(lvl, runs) {
  const key = (p) => `${p.x.toFixed(2)},${p.z.toFixed(2)},${p.c ? 'c' : p.h.toFixed(2)}`;
  const nodes = new Map();
  const add = (p) => { const k = key(p); if (!nodes.has(k)) nodes.set(k, { ...p, k, adj: new Map() }); return nodes.get(k); };
  let segs = [];
  for (const r of runs) for (let i = 0; i < r.pts.length - 1; i++) segs.push([r.pts[i], r.pts[i + 1]]);
  segs = segs.filter(([a, b]) => len3(a, b) > E);
  const pts = segs.flat();
  // persilangan ruas di bidang plafon (satu sejajar x, satu sejajar z) = sambungan (T-dus cabang 4)
  for (const [a, b] of segs) for (const [c, d] of segs) {
    if (!(a.c && b.c && c.c && d.c)) continue;
    if (Math.abs(a.z - b.z) < E && Math.abs(c.x - d.x) < E) {
      const x = c.x, z = a.z;
      if (x > Math.min(a.x, b.x) + E && x < Math.max(a.x, b.x) - E && z > Math.min(c.z, d.z) + E && z < Math.max(c.z, d.z) - E) pts.push({ x, z, h: hLangit(lvl, x, z), c: true });
    }
  }
  for (const [a, b] of segs) {
    const lapis = a.c && b.c ? 'c' : !a.c && !b.c && Math.abs(a.h - b.h) < E ? 'h' : null;
    const dalam = lapis ? pts.filter((p) => (lapis === 'c' ? p.c : !p.c && Math.abs(p.h - a.h) < E) && onSeg(p, a, b)) : [];
    const urut = [a, ...dalam.sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z)), b];
    for (let i = 0; i < urut.length - 1; i++) {
      const u = add(urut[i]), v = add(urut[i + 1]);
      if (u === v) continue;
      const L = len3(u, v);
      u.adj.set(v.k, L); v.adj.set(u.k, L);
    }
  }
  return nodes;
}
function onSeg(p, a, b) {
  const L = Math.hypot(b.x - a.x, b.z - a.z); if (L < E) return false;
  const t = ((p.x - a.x) * (b.x - a.x) + (p.z - a.z) * (b.z - a.z)) / (L * L);
  if (t <= 0.001 || t >= 0.999) return false;
  return Math.hypot(a.x + t * (b.x - a.x) - p.x, a.z + t * (b.z - a.z) - p.z) < E;
}
function dijkstra(nodes, src) {
  const dist = new Map([[src.k, 0]]), prev = new Map(), todo = new Set([src.k]);
  while (todo.size) {
    let k = null; for (const q of todo) if (k == null || dist.get(q) < dist.get(k)) k = q;
    todo.delete(k);
    for (const [v, L] of nodes.get(k).adj) if (!dist.has(v) || dist.get(k) + L < dist.get(v) - 1e-9) { dist.set(v, dist.get(k) + L); prev.set(v, k); todo.add(v); }
  }
  return { dist, prev };
}
const terdekat = (nodes, x, z) => [...nodes.values()].sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];

// ---------- klaster kotak di tembok ----------
function klaster(lvl, fam, devs) {
  const out = [];
  for (const d of devs) {
    const sb = d.n.endsWith('x') ? 'z' : 'x', tg = d.n.endsWith('x') ? 'x' : 'z';
    const k = out.find((c) => c.n === d.n && Math.abs(c.devs[0][tg] - d[tg]) < 0.05 && c.devs.some((q) => Math.abs(q[sb] - d[sb]) <= 0.5));
    if (k) k.devs.push(d); else out.push({ lvl, fam, n: d.n, sb, devs: [d] });
  }
  for (const c of out) {
    const top = c.devs.reduce((a, b) => (b.h > a.h ? b : a));
    Object.assign(c, { x: top.x, z: top.z, hTop: top.h });
    const s = [...c.devs].sort((a, b) => a[c.sb] - b[c.sb]);
    c.link = s.slice(1).reduce((m, d, i) => m + Math.abs(d[c.sb] - s[i][c.sb]) + Math.abs(d.h - s[i].h), 0);
    c.turun = Math.abs(hLangit(lvl, c.x, c.z) - c.hTop);
  }
  return out;
}
// Zona tanpa dak untuk menggantung pipa: lt1 di atas tangga (void lt2, SKP mulai x ±8,0; tangga z 3,56–9,06).
// Titik di dalam zona (kotak di lemari bawah tangga) keluar dulu menyusur tembok sampai lewat tepi zona, seperti jalur CAT6.
export const LARANG = { lt1: [{ x1: 8.0, x2: 9.95, z1: 3.6, z2: 9.06 }], lt2: [] };
const dalamZona = (lvl, p) => LARANG[lvl].find((r) => p.x > r.x1 && p.x < r.x2 && p.z > r.z1 && p.z < r.z2);
const kenaZona = (a, b, r) => (Math.abs(a.z - b.z) < E
  ? a.z > r.z1 && a.z < r.z2 && Math.max(a.x, b.x) > r.x1 && Math.min(a.x, b.x) < r.x2
  : a.x > r.x1 && a.x < r.x2 && Math.max(a.z, b.z) > r.z1 && Math.min(a.z, b.z) < r.z2);
/** Rute ortogonal di bidang plafon dari a ke b yang tidak melintas zona tanpa dak; pilih yang terpendek. */
export function rute(lvl, a, b) {
  let A = { x: a.x, z: a.z }, B = { x: b.x, z: b.z }; const pre = [], post = [];
  const ra = dalamZona(lvl, A); if (ra) { pre.push(A); A = { x: A.x, z: ra.z2 + 0.44 }; }
  const rb = dalamZona(lvl, B); if (rb) { post.push(B); B = { x: B.x, z: rb.z2 + 0.44 }; }
  const kand = [[A, { x: B.x, z: A.z }, B], [A, { x: A.x, z: B.z }, B]];
  for (const r of LARANG[lvl]) for (const cx of [r.x1 - 0.15]) kand.push([A, { x: cx, z: A.z }, { x: cx, z: B.z }, B]);
  for (const r of LARANG[lvl]) for (const cz of [r.z1 - 0.1, r.z2 + 0.44]) kand.push([A, { x: A.x, z: cz }, { x: B.x, z: cz }, B]);
  const ok = kand.filter((k) => k.every((p, i) => i === 0 || LARANG[lvl].every((r) => !kenaZona(k[i - 1], p, r))));
  const pilih = (ok.length ? ok : kand).sort((p, q) => man2(p) - man2(q))[0];
  return [...pre, ...pilih, ...post].map((p) => p3(lvl, [p.x, p.z])).filter((p, i, arr) => i === 0 || len3(arr[i - 1], p) > E);
}
const man2 = (k) => k.slice(1).reduce((m, p, i) => m + Math.abs(p.x - k[i].x) + Math.abs(p.z - k[i].z), 0);
/** Pohon jalur (minimum spanning tree, Prim) dari box MCB ke klaster: bercabang di T-dus atas turunan.
 *  Box MCB: 1 kabel keluar per grup; T-dus: maks 3 arah mendatar (1 lubang lagi untuk turun). */
function pohon(lvl, items, start, capStart = 1, cap = 3) {
  const nodes = [start, ...items], masuk = new Set([0]), deg = new Map(), out = [];
  while (masuk.size < nodes.length) {
    let best = null;
    for (const relax of [false, true]) {
      for (const i of masuk) {
        if (!relax && (deg.get(i) || 0) >= (i === 0 ? capStart : cap)) continue;
        for (let j = 0; j < nodes.length; j++) if (!masuk.has(j)) {
          const pts = rute(lvl, nodes[i], nodes[j]), L = panjang(pts);
          if (!best || L < best.L - 1e-9) best = { i, j, pts, L };
        }
      }
      if (best) break;
    }
    masuk.add(best.j); deg.set(best.i, (deg.get(best.i) || 0) + 1); deg.set(best.j, 1);
    out.push({ dari: nodes[best.i], ke: nodes[best.j], pts: best.pts });
  }
  return out;
}

// ---------- hitung ----------
export function hitungJaringan() {
  const naikMCB = hLangit('lt1', MCB.x, MCB.z) - MCB.h;
  const out = { lvl: {}, catatan: [] };
  const tot = { pipa20: 0, pipa25: 0, klemM: 0, tdusLampu: 0, tdusCabang: 0, tdusTurun: 0, tdusData: 0, dosDinding: 0, dosOutdoor: 0, boxCctv: 0, mLampu: 0, mFase: 0, mSK: 0, mAC: 0, mWH: 0, mCat6: 0, mCoax: 0, titikLampu: 0, titikKotak: 0 };
  let kabelNaikLt2 = 0, kabelDariMCB = 0;
  for (const lvl of LV) {
    const L = { runs: [], drops: [], tdus: [], pipaData: [], dosDinding: [], dosOutdoor: [] };
    const start = { x: MCB.x, z: MCB.z };
    // jalur lampu
    const jl = JALUR.filter((j) => j.lvl === lvl && !j.data && !j.coax).map((j) => ({ jenis: 'lampu', pts: j.pts.map((p) => p3(lvl, p)) }));
    const ujungLampu = new Set(); let mLampu = 0;
    for (const r of jl) {
      mLampu += panjang(r.pts);
      for (const p of [r.pts[0], r.pts[r.pts.length - 1]]) {
        const d = devAt(lvl, p.x, p.z, isLampuDev);
        if (d) { mLampu += Math.abs(p.h - d.h); if (p.c) ujungLampu.add(d); }
      }
      L.runs.push(r);
    }
    // klaster: saklar (semua; fase lewat rantai) + lampu dinding yang dicapai dari plafon; stop kontak; AC; WH
    const kLampu = klaster(lvl, 'lampu', PERANGKAT.filter((d) => d.lvl === lvl && (isSaklar(d) || (d.t === 'sconce' && ujungLampu.has(d)))));
    const kSK = klaster(lvl, 'sk', PERANGKAT.filter((d) => d.lvl === lvl && isSK(d)));
    const kAC = PERANGKAT.filter((d) => d.lvl === lvl && d.ac).flatMap((d) => klaster(lvl, 'ac', [d]));
    const kWH = PERANGKAT.filter((d) => d.lvl === lvl && d.wh).flatMap((d) => klaster(lvl, 'wh', [d]));
    const kAll = [...kLampu, ...kSK, ...kAC, ...kWH];
    L.drops.push(...kAll);
    // fase lampu (rantai ke klaster yang berisi saklar) & rantai stop kontak
    const naik = lvl === 'lt1' ? naikMCB : naikMCB + RISER;
    const kSaklar = kLampu.filter((c) => c.devs.some(isSaklar));
    const hf = pohon(lvl, kSaklar, start), hs = pohon(lvl, kSK, start);
    for (const h of hf) L.runs.push({ jenis: 'fase', pts: h.pts });
    for (const h of hs) L.runs.push({ jenis: 'sk', pts: h.pts });
    const mFase = naik + hf.reduce((m, h) => m + panjang(h.pts), 0) + kSaklar.reduce((m, c) => m + c.turun + c.link, 0);
    const mSK = naik + hs.reduce((m, h) => m + panjang(h.pts), 0) + kSK.reduce((m, c) => m + c.turun + c.link, 0);
    let mAC = 0, mWH = 0;
    for (const c of [...kAC, ...kWH]) {
      const pts = rute(lvl, start, c); L.runs.push({ jenis: c.fam, pts });
      const m = naik + panjang(pts) + c.turun; if (c.fam === 'ac') mAC += m; else mWH += m;
    }
    const nKabelLv = 2 + kAC.length + kWH.length; // fase lampu + rantai stop kontak + home-run
    kabelDariMCB += nKabelLv; if (lvl === 'lt2') kabelNaikLt2 += nKabelLv;
    // T-dus: tiap titik lampu plafon, tiap percabangan jalur lampu, tiap atas turunan klaster
    const lampuPlafon = LAMPU.filter((l) => l.lvl === lvl && l.j !== 'uplight' && l.j !== 'tanam');
    for (const l of lampuPlafon) L.tdus.push({ x: l.x, z: l.z, jenis: 'lampu' });
    for (const c of kAll) L.tdus.push({ x: c.x, z: c.z, jenis: 'turun', fam: c.fam });
    const g = graf(lvl, jl);
    for (const n of g.values()) {
      if (n.adj.size < 3 || !n.c) continue;
      if (L.tdus.some((t) => Math.hypot(t.x - n.x, t.z - n.z) < 0.3)) continue;
      L.tdus.push({ x: n.x, z: n.z, jenis: 'cabang', arah: n.adj.size });
    }
    L.dosDinding = PERANGKAT.filter((d) => d.lvl === lvl && d.t === 'sconce');
    L.dosOutdoor = LAMPU.filter((l) => l.lvl === lvl && (l.j === 'uplight' || l.j === 'tanam'));
    // lampu yang tidak tersambung jalur (cek data)
    for (const l of LAMPU.filter((q) => q.lvl === lvl)) {
      const kena = jl.some((r) => r.pts.some((p, i) => Math.hypot(p.x - l.x, p.z - l.z) < 0.06 || (i > 0 && onSeg({ x: l.x, z: l.z }, r.pts[i - 1], p))));
      if (!kena) out.catatan.push(`${lvl} lampu ${l.lid || ''} (${l.x}, ${l.z}) tidak dilewati jalur`);
    }
    // ---- data CAT6 & coax ----
    const jd = JALUR.filter((j) => j.lvl === lvl && j.data).map((j) => ({ jenis: 'data', router: !!j.router, pts: j.pts.map((p) => p3(lvl, p)) }));
    const jc = JALUR.filter((j) => j.lvl === lvl && j.coax).map((j) => ({ jenis: 'coax', pts: j.pts.map((p) => p3(lvl, p)) }));
    let mCat6 = 0, mCoax = 0;
    if (jd.length) {
      const gd = graf(lvl, jd);
      const nvr = PERANGKAT.find((d) => d.lvl === lvl && d.nvr);
      const src = terdekat(gd, nvr.x, nvr.z);
      const { dist, prev } = dijkstra(gd, src);
      const pakai = new Map(); // ruas → jumlah kabel
      const kam = PERANGKAT.filter((d) => d.lvl === lvl && d.t === 'cctv').map((d) => terdekat(gd, d.x, d.z));
      const ujung = [...new Set([...kam, ...[...gd.values()].filter((n) => n.adj.size === 1 && n !== src)])];
      const turunSrc = hLangit(lvl, src.x, src.z) - nvr.h;
      for (const u of ujung) {
        const cam = devAt(lvl, u.x, u.z, (d) => d.t === 'cctv');
        const tv = PERANGKAT.find((d) => d.lvl === lvl && d.t === 'antena' && Math.hypot(d.x - u.x, d.z - u.z) < 0.06);
        const turun = cam ? (cam.n === 'dn' ? 0 : Math.abs(u.h - cam.h)) : tv ? Math.abs(u.h - tv.h) : 0;
        mCat6 += dist.get(u.k) + turunSrc + turun + 2; // +2 m: lingkar servis di kamera & rak switch
        for (let k = u.k; prev.has(k); k = prev.get(k)) { const e = [k, prev.get(k)].sort().join('|'); pakai.set(e, (pakai.get(e) || 0) + 1); }
        if (turun > 0.05) L.pipaData.push({ x: u.x, z: u.z, panjang: turun, n: 1, turun: true, tv: !!tv });
      }
      for (const [e, n] of pakai) { const [a, b] = e.split('|').map((k) => gd.get(k)); L.pipaData.push({ a, b, panjang: len3(a, b), n }); }
      L.pipaData.push({ x: src.x, z: src.z, panjang: turunSrc, n: ujung.length, turun: true });
      for (const n of gd.values()) if (n.adj.size >= 3) L.tdus.push({ x: n.x, z: n.z, jenis: 'data', arah: n.adj.size });
      tot.boxCctv += PERANGKAT.filter((d) => d.lvl === lvl && d.t === 'cctv').length;
    }
    for (const r of jc) {
      mCoax += panjang(r.pts);
      L.pipaData.push(...r.pts.slice(1).map((p, i) => ({ a: r.pts[i], b: p, panjang: len3(r.pts[i], p), n: 1, coax: true })));
      for (const p of [r.pts[0], r.pts[r.pts.length - 1]]) {
        const tv = PERANGKAT.find((d) => d.lvl === lvl && d.t === 'antena' && Math.hypot(d.x - p.x, d.z - p.z) < 0.06);
        if (tv) {
          mCoax += Math.abs(p.h - tv.h);
          if (!L.pipaData.some((q) => q.turun && q.tv && Math.hypot(q.x - p.x, q.z - p.z) < 0.06)) L.pipaData.push({ x: p.x, z: p.z, panjang: Math.abs(p.h - tv.h), n: 1, turun: true, tv: true, coax: true });
          else L.pipaData.find((q) => q.turun && q.tv && Math.hypot(q.x - p.x, q.z - p.z) < 0.06).n++; // CAT6 router & coax turun bersama
        }
      }
    }
    if (jc.length && lvl === 'lt2') L.tdus.push({ x: jc[0].pts[0].x, z: jc[0].pts[0].z, jenis: 'coax' }); // dos splitter antena 2 way
    // ---- pipa 20 / 25 mm ----
    const pipaRun = L.runs.reduce((m, r) => m + panjang(r.pts), 0);
    const pipaTurun = kAll.reduce((m, c) => m + c.turun + c.link, 0);
    const p20d = L.pipaData.filter((q) => q.n <= 2).reduce((m, q) => m + q.panjang, 0);
    const pCoax = L.pipaData.filter((q) => q.coax && !(q.turun && q.n > 1)).reduce((m, q) => m + q.panjang, 0); // turunan bersama LAN dihitung di LAN
    const p25d = L.pipaData.filter((q) => q.n > 2).reduce((m, q) => m + q.panjang, 0);
    // sok: ruas pipa lebih panjang dari 1 batang perlu disambung (ruas putus di tiap T-dus / kotak)
    const sok = (m) => Math.max(0, Math.ceil((m * POTONG) / PIPA.panjang) - 1);
    const potong = (pts) => { const out = []; let cur = 0; pts.slice(1).forEach((p, i) => { cur += len3(pts[i], p); if (L.tdus.some((t) => Math.hypot(t.x - p.x, t.z - p.z) < 0.06)) { out.push(cur); cur = 0; } }); if (cur > E) out.push(cur); return out; };
    L.sok = L.runs.flatMap((r) => potong(r.pts)).reduce((m, x) => m + sok(x), 0) + kAll.reduce((m, c) => m + sok(c.turun), 0) + L.pipaData.reduce((m, q) => m + sok(q.panjang), 0);
    const klem = L.runs.reduce((m, r) => m + datar(r.pts), 0) + L.pipaData.filter((q) => !q.turun).reduce((m, q) => m + Math.abs(q.a.x - q.b.x) + Math.abs(q.a.z - q.b.z), 0);
    Object.assign(L, {
      klaster: kAll, pipa: { run: pipaRun, turun: pipaTurun, data20: p20d, data25: p25d, lan20: p20d - pCoax, coax: pCoax },
      kabel: { lampu: mLampu, fase: mFase, sk: mSK, ac: mAC, wh: mWH, cat6: mCat6, coax: mCoax },
      klemM: klem, titikLampu: LAMPU.filter((l) => l.lvl === lvl).length + L.dosDinding.length,
      titikKotak: PERANGKAT.filter((d) => d.lvl === lvl && (isSaklar(d) || d.t === 'stopkontak')).length,
    });
    out.lvl[lvl] = L;
    tot.pipa20 += pipaRun + pipaTurun + p20d; tot.pipa25 += p25d; tot.klemM += klem;
    tot.tdusLampu += L.tdus.filter((t) => t.jenis === 'lampu').length; tot.tdusCabang += L.tdus.filter((t) => t.jenis === 'cabang').length;
    tot.tdusTurun += L.tdus.filter((t) => t.jenis === 'turun').length; tot.tdusData += L.tdus.filter((t) => t.jenis === 'data' || t.jenis === 'coax').length;
    tot.sok = (tot.sok || 0) + L.sok; tot.dosDinding += L.dosDinding.length; tot.dosOutdoor += L.dosOutdoor.length;
    tot.mLampu += mLampu; tot.mFase += mFase; tot.mSK += mSK; tot.mAC += mAC; tot.mWH += mWH; tot.mCat6 += mCat6; tot.mCoax += mCoax;
    tot.titikLampu += L.titikLampu; tot.titikKotak += L.titikKotak;
  }
  // pipa naik dari box MCB (1 kabel NYM per pipa) + riser ke lt2 (+ traveller saklar tukar & coax antar lantai)
  const traveller = 1, coaxAntarLantai = CEIL.lt2 + RISER - CEIL.lt1;
  tot.pipaMCB = kabelDariMCB * naikMCB; tot.nPipaMCB = kabelDariMCB;
  tot.pipaRiser = (kabelNaikLt2 + traveller) * RISER; tot.nPipaRiser = kabelNaikLt2 + traveller;
  tot.pipaCoaxAntar = coaxAntarLantai;
  tot.pipa20 += tot.pipaMCB + tot.pipaRiser + coaxAntarLantai;
  tot.sok += tot.nPipaRiser; // riser 3,8 m > 1 batang
  tot.mCoax += coaxAntarLantai + 8; // + 8 m antena di atap → splitter
  // kabel dibeli: +10 % potongan, +0,5 m per titik untuk sambungan di dos
  tot.kabel = {
    nym215: (tot.mLampu + tot.mFase) * SISA + (tot.titikLampu + PERANGKAT.filter((d) => isSaklar(d)).length) * SLACK,
    nym325sk: tot.mSK * SISA + PERANGKAT.filter(isSK).length * SLACK,
    nym325ac: tot.mAC * SISA + PERANGKAT.filter((d) => d.ac).length * SLACK,
    nym325wh: tot.mWH * SISA + PERANGKAT.filter((d) => d.wh).length * SLACK,
    nym34: 5, nym315: 14,
    cat6: tot.mCat6 * SISA, coax: tot.mCoax * SISA,
  };
  tot.kabel.nym325 = tot.kabel.nym325sk + tot.kabel.nym325ac + tot.kabel.nym325wh;
  tot.batang20 = Math.ceil((tot.pipa20 * POTONG) / PIPA.panjang);
  tot.batang25 = Math.ceil((tot.pipa25 * POTONG) / PIPA.panjang);
  tot.klem = Math.ceil(tot.klemM / JARAK_KLEM);
  tot.tdus = tot.tdusLampu + tot.tdusCabang + tot.tdusTurun + tot.tdusData;
  out.tot = tot;
  return out;
}
