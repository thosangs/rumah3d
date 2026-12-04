// Lapisan plafon dalam rumah (tombol U, ?noplafon=1 untuk mulai tanpa plafon): papan gypsum rata di 3,40 m (lt1) / 3,05 m (lt2)
// dari lantai, dengan shadowline di pertemuan dengan tembok: papan berhenti 1,5 cm dari tembok dan celahnya 1,5 cm masuk
// ke atas (profil gelap), sehingga terlihat garis bayangan tipis di keliling plafon. Toilet rapat ke tembok tanpa shadowline.
// Tepi lubang tangga lt1 ditutup sisi tegak gypsum sampai bawah dak. Data bidang: src/layout/plafon-dalam.js.
import * as THREE from 'three';
import { LEVELS } from './data.js';
import { PLAFON, TINGGI, BAWAH_DAK, SHADOWLINE, TURUN_3D, sisi } from './layout/plafon-dalam.js';

/** Warna mengikuti cat plafon di simulator cahaya (aturCat). */
export const MAT_PLAFON = new THREE.MeshStandardMaterial({ color: 0xf2f1ec, roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
const MAT_CELAH = new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.7, metalness: 0.1, side: THREE.DoubleSide });
const TEBAL = SHADOWLINE.dalam; // papan setebal celah: atas papan rata dengan dasar profil

function quad(p) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p.flat(), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
  return g;
}
function mesh(geom, mat, nama) {
  const m = new THREE.Mesh(geom, mat); m.name = nama; m.receiveShadow = true; m.castShadow = false;
  return m;
}

/** Poligon siku dimundurkan ke dalam: tiap sisi digeser sejauh d[i] (0 = tetap). */
function mundur(titik, d) {
  let s = 0; titik.forEach((a, i) => { const b = titik[(i + 1) % titik.length]; s += a[0] * b[1] - b[0] * a[1]; });
  const arah = Math.sign(s);
  const garis = titik.map((a, i) => {
    const b = titik[(i + 1) % titik.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = [(-(b[1] - a[1]) / L) * arah, ((b[0] - a[0]) / L) * arah]; // normal ke dalam
    return { tegak: Math.abs(b[0] - a[0]) < 1e-9, x: a[0] + n[0] * d[i], z: a[1] + n[1] * d[i], n };
  });
  return titik.map((_, i) => {
    const g0 = garis[(i - 1 + titik.length) % titik.length], g1 = garis[i];
    const v = g0.tegak ? g0 : g1, h = g0.tegak ? g1 : g0;
    return [v.x, h.z];
  });
}

export function buildPlafonDalam() {
  const grp = { lt1: new THREE.Group(), lt2: new THREE.Group() };
  grp.lt1.name = 'plafon-dalam-lt1'; grp.lt2.name = 'plafon-dalam-lt2';
  for (const p of PLAFON) {
    const yb = LEVELS[p.lvl] + TINGGI[p.lvl] - TURUN_3D; // muka bawah papan (dunia)
    const ss = sisi(p);
    const dalam = mundur(p.titik, ss.map((s) => (s.jenis === 's' ? SHADOWLINE.celah : 0)));
    // papan: bentuk 2D (x, z) diekstrusi setebal TEBAL lalu diputar mendatar (z bentuk → z dunia, ekstrusi → ke bawah)
    const shape = new THREE.Shape(dalam.map(([x, z]) => new THREE.Vector2(x, z)));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: TEBAL, bevelEnabled: false });
    geo.rotateX(Math.PI / 2);
    const papan = mesh(geo, MAT_PLAFON, `plafon-${p.id}`);
    papan.position.y = yb + TEBAL;
    grp[p.lvl].add(papan);
    ss.forEach((s, i) => {
      const [ax, az] = s.a, [bx, bz] = s.b;
      if (s.jenis === 's') {
        // dasar celah shadowline (profil gelap) dari muka tembok sampai tepi papan
        const n = [(dalam[i][0] - ax) || 0, (dalam[i][1] - az) || 0];
        const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
        const nx = Math.abs(dx) < 1e-9 ? Math.sign(n[0]) * SHADOWLINE.celah : 0, nz = Math.abs(dz) < 1e-9 ? Math.sign(n[1]) * SHADOWLINE.celah : 0;
        if (!L) return;
        const y = yb + SHADOWLINE.dalam + 0.0005;
        grp[p.lvl].add(mesh(quad([[ax, y, az], [bx, y, bz], [bx + nx, y, bz + nz], [ax + nx, y, az + nz]]), MAT_CELAH, `shadowline-${p.id}-${i}`));
        // kaki tegak profil di muka tembok (0,8 mm dari tembok): tanpa ini dinding di dalam celah tersinari sama terangnya
        // dengan dinding di bawahnya (3D tidak menghitung bayangan di celah sempit), jadi garis bayangannya tidak terlihat
        const ox = (nx / SHADOWLINE.celah) * 0.0008, oz = (nz / SHADOWLINE.celah) * 0.0008;
        grp[p.lvl].add(mesh(quad([[ax + ox, yb, az + oz], [bx + ox, yb, bz + oz], [bx + ox, y, bz + oz], [ax + ox, y, az + oz]]), MAT_CELAH, `shadowline-${p.id}-${i}-kaki`));
      } else if (s.jenis === 'b') {
        // tepi bebas lubang tangga: sisi tegak gypsum dari plafon sampai bawah dak
        const y1 = LEVELS[p.lvl] + BAWAH_DAK[p.lvl];
        if (y1 > yb) grp[p.lvl].add(mesh(quad([[ax, yb, az], [bx, yb, bz], [bx, y1, bz], [ax, y1, az]]), MAT_PLAFON, `plafon-${p.id}-tepi-${i}`));
      }
    });
  }
  return grp;
}
