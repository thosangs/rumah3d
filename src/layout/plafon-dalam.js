// Plafon dalam rumah (gypsum) dengan shadowline di pertemuan plafon–tembok. Satu sumber untuk lapisan 3D
// (src/plafon-dalam.js, tombol U) dan hitungan batang shadowline (scripts/plafon-hitung.mjs → docs/plafon-dalam.md).
//
// Tinggi = ukuran lapangan 04-12-2026, dari lantai jadi: lt1 3,40 m, lt2 3,05 m (rata, termasuk atas void tangga).
// Model SKP tidak punya plafon dalam: lampu menempel di bawah dak (lt1 +3,60, lt2 +3,40 / +3,05 di sisi kanan).
// Bidang = poligon siku di muka tembok model SKP (diukur raycast di +3,0 m lt1 / +2,9 m lt2): tembok luar x 3,061 / 9,88,
// z 3,56 / 13,441 (r. keluarga) / 11,939 (kamar depan); tembok dalam tebal ±12 cm. Lubang tangga lt1 = void revisi
// x 8,43–9,88, z 3,56–9,065 (model SKP x 7,88, ditutup VOID_SKP_ISI di scene.js).
// Tepi tiap sisi poligon (urutan sama dengan titik: sisi i = titik i → titik i+1):
//   's' = shadowline (plafon berhenti ±1,5 cm dari tembok, celah gelap), 'r' = rapat ke tembok tanpa shadowline (toilet),
//   'b' = tepi bebas di lubang tangga (tidak ada tembok; ditutup sisi tegak gypsum sampai bawah dak).

export const TINGGI = { lt1: 3.40, lt2: 3.05 };
export const BAWAH_DAK = { lt1: 3.60, lt2: 3.40 }; // bawah pelat dak dari lantai (model SKP), batas atas sisi tegak tepi bebas
export const SHADOWLINE = { celah: 0.015, dalam: 0.015, batang: 3.0 }; // lebar & dalam celah (m), panjang 1 batang profil (m)
export const TURUN_3D = 0.003; // di 3D muka bawah plafon 3 mm di bawah tinggi nominal: tidak berimpit dengan bidang +3,05 model SKP di lt2

const X = { kiri: 3.061, kanan: 9.88, dalamKiri: 6.439, dalamKanan: 6.559, toiletKanan: 4.691, toiletKiriLt2: 4.809, voidX: 8.43 };
const Z = { belakang: 3.56, y7a: 6.941, y7b: 7.059, y85a: 8.441, y85b: 8.561, kamarDepan: 11.939, depan: 13.441, voidZ: 9.065 };

export const PLAFON = [
  {
    id: 'P1-1', lvl: 'lt1', nama: 'Dapur + r. makan + selasar sisi tangga + lorong + r. keluarga',
    catatan: 'satu bidang menerus (dapur terbuka ke selasar)',
    titik: [[X.kiri, Z.belakang], [X.voidX, Z.belakang], [X.voidX, Z.voidZ], [X.kanan, Z.voidZ], [X.kanan, Z.depan], [X.dalamKanan, Z.depan],
      [X.dalamKanan, Z.y85a], [X.toiletKiriLt2, Z.y85a], [X.toiletKiriLt2, Z.y7b], [X.dalamKanan, Z.y7b], [X.dalamKanan, Z.y7a], [X.kiri, Z.y7a]],
    tepi: ['s', 'b', 'b', 's', 's', 's', 's', 's', 's', 's', 's', 's'],
    nama_tepi: ['tembok belakang', 'lubang tangga (sisi selasar)', 'lubang tangga (ujung atas)', 'tembok kanan r. keluarga', 'tembok depan r. keluarga',
      'tembok KT1 / pintu depan', 'tembok belakang KT1 (lorong)', 'tembok toilet (pintu toilet)', 'tembok dapur–lorong (sisi lorong)', 'ujung tembok dapur–lorong',
      'tembok dapur–lorong (sisi dapur)', 'tembok kiri dapur'],
  },
  { id: 'P1-2', lvl: 'lt1', nama: 'KT1', titik: rect(X.kiri, X.dalamKiri, Z.y85b, Z.kamarDepan), tepi: ['s', 's', 's', 's'] },
  { id: 'P1-3', lvl: 'lt1', nama: 'Toilet lt1', titik: rect(X.kiri, X.toiletKanan, Z.y7b, Z.y85a), tepi: ['r', 'r', 'r', 'r'] },
  { id: 'P2-1', lvl: 'lt2', nama: 'KT2', titik: rect(X.kiri, X.dalamKiri, Z.belakang, Z.y7a), tepi: ['s', 's', 's', 's'] },
  { id: 'P2-2', lvl: 'lt2', nama: 'KT utama', titik: rect(X.kiri, X.dalamKiri, Z.y85b, Z.kamarDepan), tepi: ['s', 's', 's', 's'] },
  { id: 'P2-3', lvl: 'lt2', nama: 'Selasar + atas void tangga + r. keluarga lt2', catatan: 'satu bidang menerus, plafon rata 3,05 m',
    titik: rect(X.dalamKanan, X.kanan, Z.belakang, Z.depan), tepi: ['s', 's', 's', 's'] },
  { id: 'P2-4', lvl: 'lt2', nama: 'Toilet kiri (KTU)', titik: rect(X.kiri, X.toiletKanan, Z.y7b, Z.y85a), tepi: ['r', 'r', 'r', 'r'] },
  { id: 'P2-5', lvl: 'lt2', nama: 'Toilet kanan', titik: rect(X.toiletKiriLt2, X.dalamKiri, Z.y7b, Z.y85a), tepi: ['r', 'r', 'r', 'r'] },
];

function rect(x0, x1, z0, z1) { return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; }

/** Sisi poligon: [{ a, b, panjang, jenis, nama }]. */
export function sisi(p) {
  return p.titik.map((a, i) => {
    const b = p.titik[(i + 1) % p.titik.length];
    return { a, b, panjang: Math.hypot(b[0] - a[0], b[1] - a[1]), jenis: p.tepi[i], nama: p.nama_tepi?.[i] };
  });
}
export function luas(p) {
  let s = 0;
  p.titik.forEach((a, i) => { const b = p.titik[(i + 1) % p.titik.length]; s += a[0] * b[1] - b[0] * a[1]; });
  return Math.abs(s) / 2;
}
/** Titik (x, z) di dalam poligon bidang p. */
export function didalam(p, x, z) {
  let in_ = false;
  for (let i = 0, j = p.titik.length - 1; i < p.titik.length; j = i++) {
    const [xi, zi] = p.titik[i], [xj, zj] = p.titik[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) in_ = !in_;
  }
  return in_;
}
/** Tinggi muka bawah plafon dari lantai lvl di (x, z), atau null kalau tidak di bawah plafon dalam. */
export function plafonDi(lvl, x, z) {
  return PLAFON.some((p) => p.lvl === lvl && didalam(p, x, z)) ? TINGGI[lvl] : null;
}
