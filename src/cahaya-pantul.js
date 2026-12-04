// Cahaya pantul untuk simulator cahaya mode biasa (rasterisasi). Rasterisasi hanya menghitung cahaya langsung: tanpa
// tambahan ini plafon (yang tidak kena sorot downlight) tampak hitam pekat dan cahaya lampu tembus tembok ke ruang sebelah.
//
// 1. Zona ruang = bidang plafon dalam (src/layout/plafon-dalam.js) dipecah jadi kotak siku + void tangga (lt1 sampai plafon lt2).
// 2. Tiap zona: pantulan antar-permukaan (lantai, plafon, tembok) dihitung dengan metode radiositas tiga permukaan dari
//    lumen & warna lampu di zona itu dan warna cat (pantulan plafon & tembok mengikuti cat di panel). Hasilnya: iluminansi
//    tidak langsung (lux) untuk permukaan menghadap atas, samping dan bawah → ditambahkan di shader sesuai arah normal.
// 3. Tiap lampu hanya menerangi zonanya sendiri (+ zona yang terbuka ke zonanya, mis. void tangga): kode zona dititipkan di
//    `light.distance` (100 + bitmask; jarak putus 100 m+ tidak mengubah redaman) lalu dicek di shader. Lampu luar hanya
//    menerangi permukaan di luar semua zona.
// Path tracer (Render realistis) memakai shadernya sendiri dan menghitung pantulan & oklusi sesungguhnya, jadi tidak memakai ini.
import * as THREE from 'three';
import { LEVELS } from './data.js';
import { PLAFON, TINGGI, didalam } from './layout/plafon-dalam.js';

const VOID = [8.43, 9.88, 3.56, 9.065]; // lubang tangga revisi (x0, x1, z0, z1), sama dengan plafon-dalam.js
export const ZN_LUAR = 15; // bit zona "di luar rumah"
const ZN_DINDING = 14; // di dalam badan rumah tetapi di luar semua zona (daun pintu, kusen di tebal tembok): semua lampu boleh
const MAKS_KOTAK = 16, MAKS_ZONA = 10;
const PAD = 0.07; // kotak zona di shader dilebarkan 7 cm (< tebal tembok 12 cm): muka tembok & daun pintu ikut ruangnya
const DALAM = [3.061, 9.88, 3.56, 13.441]; // muka dalam tembok luar (x0, x1, z0, z1)
const RHO_LANTAI = new THREE.Color(0.45, 0.42, 0.37); // granit krem muda + furnitur/karpet (linear)

function buatZona() {
  const inV = (x, z) => x > VOID[0] && x < VOID[1] && z > VOID[2] && z < VOID[3];
  const zona = [];
  for (const p of PLAFON) {
    const xs = [...new Set([...p.titik.map((q) => q[0]), VOID[0], VOID[1]])].sort((a, b) => a - b);
    const zs = [...new Set([...p.titik.map((q) => q[1]), VOID[2], VOID[3]])].sort((a, b) => a - b);
    const baris = [];
    for (let j = 0; j < zs.length - 1; j++) {
      let cur = null;
      for (let i = 0; i < xs.length - 1; i++) {
        const cx = (xs[i] + xs[i + 1]) / 2, cz = (zs[j] + zs[j + 1]) / 2;
        if (didalam(p, cx, cz) && !inV(cx, cz)) { if (cur) cur[1] = xs[i + 1]; else baris.push((cur = [xs[i], xs[i + 1], zs[j], zs[j + 1]])); } else cur = null;
      }
    }
    const kotak = [];
    for (const r of baris) { const o = kotak.find((q) => q[0] === r[0] && q[1] === r[1] && Math.abs(q[3] - r[2]) < 1e-9); if (o) o[3] = r[3]; else kotak.push([...r]); }
    const y = LEVELS[p.lvl];
    zona.push({ id: p.id, nama: p.nama, H: TINGGI[p.lvl], lantai: y, y0: y - 0.08, y1: y + TINGGI[p.lvl] + 0.03, kotak });
  }
  zona.push({ id: 'V', nama: 'void tangga', H: LEVELS.lt2 + TINGGI.lt2 - LEVELS.lt1, lantai: LEVELS.lt1, y0: LEVELS.lt1 - 0.08, y1: LEVELS.lt2 + TINGGI.lt2 + 0.03, kotak: [VOID] });
  const kotak = [];
  zona.forEach((z, i) => {
    z.i = i;
    for (const b of z.kotak) kotak.push({ z: i, min: new THREE.Vector3(b[0] - PAD, z.y0, b[2] - PAD), max: new THREE.Vector3(b[1] + PAD, z.y1, b[3] + PAD) });
  });
  // pad: pelebaran yang dipakai (keliling ruang dihitung tanpa pelebaran supaya ruang sebelah tembok tidak dianggap terbuka)
  const cari = (x, y, z, pad = PAD) => {
    const e = PAD - pad;
    for (const k of kotak) if (x >= k.min.x + e && x <= k.max.x - e && y >= k.min.y && y <= k.max.y && z >= k.min.z + e && z <= k.max.z - e) return k.z;
    return -1;
  };
  // luas lantai, keliling tembok & keliling terbuka (berbatasan langsung dengan zona lain), zona tetangga
  for (const z of zona) {
    let A = 0, tembok = 0, buka = 0;
    const tetangga = new Set(), tinggi = [z.y0 + 1, z.y1 - 1];
    for (const b of z.kotak) {
      A += (b[1] - b[0]) * (b[3] - b[2]);
      for (const [xa, za, xb, zb, nx, nz] of [[b[0], b[2], b[1], b[2], 0, -1], [b[1], b[2], b[1], b[3], 1, 0], [b[0], b[3], b[1], b[3], 0, 1], [b[0], b[2], b[0], b[3], -1, 0]]) {
        const L = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(L / 0.05)), d = L / n;
        for (let s = 0; s < n; s++) {
          const t = (s + 0.5) / n, x = xa + (xb - xa) * t + nx * 0.06, zz = za + (zb - za) * t + nz * 0.06;
          const ks = tinggi.map((y) => cari(x, y, zz, 0));
          if (ks.includes(z.i)) continue;
          const lain = ks.filter((k) => k >= 0);
          if (lain.length) { buka += d; lain.forEach((k) => tetangga.add(k)); } else tembok += d;
        }
      }
    }
    Object.assign(z, { A, tembok, buka, tetangga });
  }
  return { zona, kotak, cari };
}
export const ZONA = buatZona();
// void tangga: cahaya pantulnya mengikuti ruang yang terbuka ke sana (bawah = lantai 1, atas = selasar lt2), dibaur
// di sekitar lantai 2 — kalau dihitung sebagai ruang setinggi 6,85 m sendiri, plafon di atas void tampak petak gelap
const iV = ZONA.zona.findIndex((z) => z.id === 'V'), iBawah = ZONA.zona.findIndex((z) => z.id === 'P1-1'), iAtas = ZONA.zona.findIndex((z) => z.id === 'P2-3');

/** Bitmask zona yang boleh diterangi lampu di titik p (zona lampu + zona yang terbuka ke sana), atau bit luar. */
export function maskLampu(p) {
  const z = ZONA.cari(p.x, p.y - 0.1, p.z);
  if (z < 0) return { zona: -1, mask: 1 << ZN_LUAR };
  let m = 1 << z;
  for (const k of ZONA.zona[z].tetangga) m |= 1 << k;
  return { zona: z, mask: m };
}

// ---------- uniform bersama semua material ----------
const kosong = (n) => Array.from({ length: n }, () => new THREE.Vector3());
export const UZ = {
  uZnOn: { value: 0 },
  uZnN: { value: ZONA.kotak.length },
  uZnA: { value: Array.from({ length: MAKS_KOTAK }, (_, i) => { const k = ZONA.kotak[i]; return k ? new THREE.Vector4(k.min.x, k.min.y, k.min.z, k.z) : new THREE.Vector4(); }) },
  uZnB: { value: Array.from({ length: MAKS_KOTAK }, (_, i) => { const k = ZONA.kotak[i]; return k ? new THREE.Vector4(k.max.x, k.max.y, k.max.z, 0) : new THREE.Vector4(); }) },
  uZnAtas: { value: kosong(MAKS_ZONA) },
  uZnSisi: { value: kosong(MAKS_ZONA) },
  uZnBawah: { value: kosong(MAKS_ZONA) },
  uZnY: { value: Array.from({ length: MAKS_ZONA }, (_, i) => { const z = ZONA.zona[i]; return z ? new THREE.Vector2(z.lantai, z.lantai + z.H) : new THREE.Vector2(); }) },
};
if (ZONA.kotak.length > MAKS_KOTAK || ZONA.zona.length > MAKS_ZONA) console.warn('cahaya-pantul: zona/kotak melebihi batas uniform');

/** Radiositas tiga permukaan (lantai f, plafon c, tembok w) satu kanal warna. Hasil: iluminansi tidak langsung (lux). */
function radiositas(z, phi, rf, rc, rw0) {
  const A = z.A, P = z.tembok + z.buka, H = z.H, Aw = P * H;
  const r = (2 * A) / P, X = 2 + (H / r) ** 2, F = (X - Math.sqrt(X * X - 4)) / 2; // faktor pandang lantai ↔ plafon (piringan setara)
  const Fwf = (A * (1 - F)) / Aw, Fww = 1 - 2 * Fwf;
  const rw = (0.85 * rw0 * z.tembok) / P; // ×0,85: sebagian tembok tertutup gorden, pintu, lemari, TV; sisi terbuka ke zona lain tidak memantulkan balik
  const u = Math.min(0.95, 1.15 * F + 0.05); // bagian fluks downlight yang langsung jatuh ke lantai
  const E0f = (phi * u) / A, E0w = (phi * (1 - u)) / Aw;
  let Ef = E0f, Ec = 0, Ew = E0w;
  for (let k = 0; k < 40; k++) {
    const f = E0f + F * rc * Ec + (1 - F) * rw * Ew;
    const c = F * rf * Ef + (1 - F) * rw * Ew;
    const w = E0w + Fwf * rf * Ef + Fwf * rc * Ec + Fww * rw * Ew;
    Ef = f; Ec = c; Ew = w;
  }
  return [Ef - E0f, Ew - E0w, Ec];
}

/** lampuZona: Map zona → [{ lm, y, color (linear, luminansi 1, sudah white balance) }]; cat: { plafon, dalam } hex. */
export function hitungPantul(lampuZona, cat) {
  const rc = new THREE.Color(cat.plafon), rw = new THREE.Color(cat.dalam), hasil = [];
  const per = new Map([...lampuZona].map(([k, v]) => [k, [...v]]));
  for (const l of per.get(iV) || []) { const k = l.y < LEVELS.lt2 ? iBawah : iAtas; if (!per.has(k)) per.set(k, []); per.get(k).push(l); } // lampu void ikut ruang di tingginya
  per.delete(iV);
  ZONA.zona.forEach((z, i) => {
    const ls = per.get(i) || [];
    const out = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    for (const [ch, key] of [['r', 'x'], ['g', 'y'], ['b', 'z']]) {
      const phi = ls.reduce((s, l) => s + l.lm * l.color[ch], 0);
      if (!phi) continue;
      radiositas(z, phi, RHO_LANTAI[ch], rc[ch], rw[ch]).forEach((v, j) => { out[j][key] = v; });
    }
    UZ.uZnAtas.value[i].copy(out[0]); UZ.uZnSisi.value[i].copy(out[1]); UZ.uZnBawah.value[i].copy(out[2]);
    hasil.push({ id: z.id, nama: z.nama, lm: ls.reduce((s, l) => s + l.lm, 0), lantai: out[0].y, tembok: out[1].y, plafon: out[2].y });
  });
  return hasil;
}

// ---------- tambalan shader ----------
const PARS = /* glsl */ `
varying vec3 vZnPos;
uniform float uZnOn;
uniform int uZnN;
uniform vec4 uZnA[ ${MAKS_KOTAK} ];
uniform vec4 uZnB[ ${MAKS_KOTAK} ];
uniform vec3 uZnAtas[ ${MAKS_ZONA} ];
uniform vec3 uZnSisi[ ${MAKS_ZONA} ];
uniform vec3 uZnBawah[ ${MAKS_ZONA} ];
uniform vec2 uZnY[ ${MAKS_ZONA} ];
int znZ;
int znZona() {
  for ( int k = 0; k < ${MAKS_KOTAK}; k ++ ) {
    if ( k >= uZnN ) break;
    if ( all( greaterThanEqual( vZnPos, uZnA[ k ].xyz ) ) && all( lessThanEqual( vZnPos, uZnB[ k ].xyz ) ) ) return int( uZnA[ k ].w + 0.5 );
  }
  if ( vZnPos.x > ${DALAM[0].toFixed(3)} && vZnPos.x < ${DALAM[1].toFixed(3)} && vZnPos.z > ${DALAM[2].toFixed(3)} && vZnPos.z < ${DALAM[3].toFixed(3)} && vZnPos.y > -0.1 && vZnPos.y < 7.0 ) return ${ZN_DINDING};
  return ${ZN_LUAR};
}
float znMask( float d ) {
  if ( uZnOn < 0.5 || d < 99.5 || znZ == ${ZN_DINDING} ) return 1.0;
  int m = int( d + 0.5 ) - 100;
  return float( ( m >> znZ ) & 1 );
}
vec3 znArah( int z, vec3 n ) {
  vec3 s = uZnSisi[ z ];
  return n.y >= 0.0 ? mix( s, uZnAtas[ z ], n.y ) : mix( s, uZnBawah[ z ], - n.y );
}
vec3 znIsi( vec3 n ) {
  if ( uZnOn < 0.5 || znZ >= ${MAKS_ZONA} ) return vec3( 0.0 );
  vec3 e = znZ == ${iV} ? mix( znArah( ${iBawah}, n ), znArah( ${iAtas}, n ), smoothstep( ${(LEVELS.lt2 - 0.6).toFixed(2)}, ${(LEVELS.lt2 + 0.4).toFixed(2)}, vZnPos.y ) ) : znArah( znZ, n );
  // sudut tembok–plafon & tembok–lantai lebih gelap (pantulan terhalang di sudut cekung); hanya untuk muka tegak
  float dAtas = max( uZnY[ znZ ].y - vZnPos.y, 0.0 ), dBawah = max( vZnPos.y - uZnY[ znZ ].x, 0.0 );
  float ao = 1.0 - ( 1.0 - abs( n.y ) ) * ( 0.35 * exp( - dAtas / 0.35 ) + 0.25 * exp( - dBawah / 0.25 ) );
  return e * ao;
}
`;
const LFB = THREE.ShaderChunk.lights_fragment_begin
  .replace('getPointLightInfo( pointLight, geometryPosition, directLight );', 'getPointLightInfo( pointLight, geometryPosition, directLight );\n\t\tdirectLight.color *= znMask( pointLight.distance );')
  .replace('getSpotLightInfo( spotLight, geometryPosition, directLight );', 'getSpotLightInfo( spotLight, geometryPosition, directLight );\n\t\tdirectLight.color *= znMask( spotLight.distance );');
const TAMBAL_OK = LFB.split('znMask').length === 3;
if (!TAMBAL_OK) console.warn('cahaya-pantul: chunk lights_fragment_begin berubah, tambalan tidak dipasang');

function tambal(shader) {
  if (!TAMBAL_OK) return;
  Object.assign(shader.uniforms, UZ);
  shader.vertexShader = 'varying vec3 vZnPos;\n' + shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tvZnPos = ( inverse( viewMatrix ) * mvPosition ).xyz;');
  shader.fragmentShader = PARS + shader.fragmentShader.replace('#include <lights_fragment_begin>',
    `znZ = znZona();\n${LFB}\n#if defined( RE_IndirectDiffuse )\n\tirradiance += znIsi( inverseTransformDirection( geometryNormal, viewMatrix ) );\n#endif\n`);
}
const ditambal = new WeakSet();
/** Pasang tambalan di semua material ber-cahaya di bawah root (sekali per material). */
export function tambalMaterial(root) {
  root.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (ditambal.has(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial) || m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) continue;
      ditambal.add(m);
      m.onBeforeCompile = tambal;
      m.needsUpdate = true;
    }
  });
}
