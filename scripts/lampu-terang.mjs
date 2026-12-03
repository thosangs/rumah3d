// Kecukupan terang & warna lampu dalam rumah per ruang (metode lumen) → docs/pilihan-lampu.md
// Jalankan: node scripts/lampu-terang.mjs
// E (lux rata-rata di bidang kerja 0,75 m) = Σ lumen × UF × MF / luas lantai.
// UF dari indeks ruang k = luas / ((tinggi plafon − 0,75) × (panjang + lebar)); tabel UF downlight lebar (~110°),
// pantulan plafon/dinding/lantai terang (0,7 / 0,5 / 0,2). MF (faktor rawat) 0,8. Target: SNI 03-6575-2001, rumah tinggal.
import { writeFileSync } from 'node:fs';
import { TITIK_LAMPU } from '../src/layout/elektrik.js';

// Produk Philips dari toko resmi Philips Lighting Indonesia (Tokopedia), harga promo 03-12-2026; lumen dari halaman produk.
const P = {
  e4: { nama: 'Eridani DL190B Slim D80 4W', lm: 300, rp: 24000 },
  e7: { nama: 'Eridani DL190B Slim D100 7W', lm: 570, rp: 40000 },
  m55: { nama: 'Meson Ultra Bright D80 5.5W', lm: 540, rp: 88000, pak: 255000 },
  m9: { nama: 'Meson Ultra Bright D100 9W', lm: 980, rp: 103600, pak: 292875 },
  m13: { nama: 'Meson Ultra Bright D125 13W', lm: 1360, rp: 122500, pak: 343875 },
};
const ISI_PAK = 4; // multipack Meson Ultra Bright isi 4

// Zona hitung (lantai terbuka digabung): persegi panjang denah x0–x1, z0–z1 (m) + target lux SNI.
const ZONA = [
  { lvl: 'lt1', nama: 'Dapur + meja makan', ruang: ['Dapur'], x: [3.061, 6.425], z: [3.564, 6.925], sni: 250, ket: 'meja makan hanya kena lampu dapur, 1,3 m' },
  { lvl: 'lt1', nama: 'Sisi tangga + lorong', ruang: ['R. makan (sisi tangga)', 'Lorong'], x: [6.425, 8.0], z: [3.564, 8.425], sni: 100 },
  { lvl: 'lt1', nama: 'Toilet', ruang: ['Toilet'], x: [3.095, 4.655], z: [7.095, 8.405], sni: 250 },
  { lvl: 'lt1', nama: 'KT1', ruang: ['KT1'], x: [3.061, 6.425], z: [8.575, 11.86], sni: 120 },
  { lvl: 'lt1', nama: 'R. keluarga', ruang: ['R. keluarga'], x: [6.575, 9.925], z: [8.425, 13.425], sni: 120 },
  { lvl: 'lt2', nama: 'KT2', ruang: ['KT2'], x: [3.061, 6.425], z: [3.564, 6.925], sni: 120 },
  { lvl: 'lt2', nama: 'Selasar', ruang: ['Selasar'], x: [6.425, 8.0], z: [3.564, 8.425], sni: 100 },
  { lvl: 'lt2', nama: 'Void tangga', ruang: ['Void tangga'], x: [8.0, 9.88], z: [3.564, 8.425], sni: 100, ket: 'dihitung di lantai lt2, anak tangga bawah lebih gelap' },
  { lvl: 'lt2', nama: 'Toilet kiri (KTU)', ruang: ['Toilet kiri (KTU)'], x: [3.095, 4.655], z: [7.095, 8.405], sni: 250 },
  { lvl: 'lt2', nama: 'Toilet kanan', ruang: ['Toilet kanan'], x: [4.86, 6.46], z: [7.095, 8.405], sni: 250 },
  { lvl: 'lt2', nama: 'KT utama', ruang: ['KT utama'], x: [3.061, 6.425], z: [8.575, 11.86], sni: 120 },
  { lvl: 'lt2', nama: 'R. keluarga lt2', ruang: ['R. keluarga lt2'], x: [6.425, 9.925], z: [8.425, 13.425], sni: 120 },
];

// Peran tiap titik: kecil (5 W DED di r. keluarga/selasar/lorong), toilet, dapur, kamar, tengah (9 W r. keluarga), tangga.
function peran(t) {
  if (/^Toilet/.test(t.ruang)) return 'toilet';
  if (t.ruang === 'Dapur') return 'dapur';
  if (/^KT/.test(t.ruang)) return 'kamar';
  if (t.ruang === 'Void tangga') return 'tangga';
  if (/^R\. keluarga/.test(t.ruang)) return t.w === 9 ? 'tengah' : 'keluarga';
  return 'kecil';
}
const SKENARIO = [
  { id: 'pilihan', judul: 'Pilihan 03-12-2026 (daftar dari pemilik)', map: {
    keluarga: ['e4', 4000], kecil: ['e4', 4000], toilet: ['m55', 6500], dapur: ['m9', 6500], kamar: ['m9', 4000], tengah: ['m9', 6500], tangga: ['m9', 6500] } },
  { id: 'saran', judul: 'Saran (semua natural kecuali toilet; titik kecil 7 W; kamar & dapur 13 W)', map: {
    keluarga: ['e7', 4000], kecil: ['e7', 4000], toilet: ['m55', 6500], dapur: ['m13', 4000], kamar: ['m13', 4000], tengah: ['m9', 4000], tangga: ['m9', 4000] } },
];

const UFT = [[0.3, 0.33], [0.6, 0.45], [0.8, 0.52], [1, 0.57], [1.25, 0.62], [1.5, 0.66], [2, 0.71], [2.5, 0.74], [3, 0.77]];
function uf(k) {
  if (k <= UFT[0][0]) return UFT[0][1];
  for (let i = 1; i < UFT.length; i++) if (k <= UFT[i][0]) { const [a, b] = UFT[i - 1], [c, d] = UFT[i]; return b + ((d - b) * (k - a)) / (c - a); }
  return UFT.at(-1)[1];
}
const MF = 0.8, BIDANG = 0.75;
const rp = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const nf = (n, d = 0) => n.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
const warnaK = (k) => (k === 4000 ? 'natural 4000K' : 'putih 6500K');

const dalam = TITIK_LAMPU.filter((t) => ZONA.some((z) => z.lvl === t.lvl && z.ruang.includes(t.ruang)));

let md = `# Pilihan lampu dalam rumah: terang & warna per ruang\n\n`;
md += `Dibuat oleh \`scripts/lampu-terang.mjs\` dari titik lampu di \`src/layout/elektrik.js\` (${dalam.length} downlight dalam rumah, tanpa lampu gantung). `;
md += `Produk & harga: toko resmi Philips Lighting Indonesia di Tokopedia, harga promo 03-12-2026 (harga normal 2–3×). Multipack Meson Ultra Bright isi ${ISI_PAK}.\n\n`;
md += `| Produk | Lumen | Lubang plafon | Harga satuan | Multipack isi ${ISI_PAK} |\n|---|---:|---|---:|---:|\n`;
for (const p of Object.values(P)) md += `| ${p.nama} | ${p.lm} lm | ${p.nama.match(/D(\d+)/)[1]} mm (diameter luar) | ${rp(p.rp)} | ${p.pak ? rp(p.pak) : '–'} |\n`;
md += `\nCara hitung: metode lumen, E = Σ lumen × UF × ${MF} / luas lantai, di bidang kerja ${BIDANG} m. UF dari indeks ruang k = luas / ((tinggi plafon − ${BIDANG}) × (panjang + lebar)) untuk downlight sorot lebar dengan dinding & plafon terang. `;
md += `Plafon rumah ini tinggi (3,60 m lt1, 3,40 / 3,05 m lt2) dan ruangnya kecil (k < 1), jadi sebagian besar cahaya jatuh ke dinding dulu: lux di lantai rendah walau lumen per m² wajar. Target = SNI 03-6575-2001 (rumah tinggal: kamar & r. keluarga 120–250, dapur & kamar mandi 250; selasar/tangga mengikuti koridor 100). Angka ini perkiraan rata-rata, bukan simulasi titik.\n\n`;

// Batas ruang (muka tembok dalam / tepi bukaan) [x0, x1, z0, z1] untuk menulis posisi titik. Kiri = x kecil (dilihat dari jalan), belakang = z kecil.
const RECT = {
  'lt1|Dapur': [3.075, 6.425, 3.575, 6.925], 'lt1|R. makan (sisi tangga)': [6.425, 8.0, 3.575, 6.925], 'lt1|Toilet': [3.095, 4.655, 7.095, 8.405],
  'lt1|Lorong': [6.425, 8.0, 6.925, 8.425], 'lt1|KT1': [3.075, 6.425, 8.575, 11.925], 'lt1|R. keluarga': [6.575, 9.925, 8.425, 13.425],
  'lt2|KT2': [3.075, 6.425, 3.575, 6.925], 'lt2|Selasar': [6.575, 8.43, 3.575, 8.425], 'lt2|Void tangga': [8.43, 9.88, 3.575, 8.425],
  'lt2|Toilet kiri (KTU)': [3.095, 4.655, 7.095, 8.405], 'lt2|Toilet kanan': [4.86, 6.46, 7.095, 8.405], 'lt2|KT utama': [3.075, 6.425, 8.575, 11.925],
  'lt2|R. keluarga lt2': [6.575, 9.88, 8.425, 13.425],
};
function posisi(t) {
  const [x0, x1, z0, z1] = RECT[`${t.lvl}|${t.ruang}`];
  const sumbu = (v, a, b, na, nb) => (Math.abs(v - (a + b) / 2) < 0.06 ? null : v - a <= b - v ? `${nf(v - a, 2)} m dari ${na}` : `${nf(b - v, 2)} m dari ${nb}`);
  const sx = sumbu(t.x, x0, x1, 'kiri', 'kanan'), sz = sumbu(t.z, z0, z1, 'belakang', 'depan');
  if (!sx && !sz) return 'tengah ruang';
  return [sx || 'tengah lebar', sz || 'tengah panjang'].join(' · ');
}
const SARAN = SKENARIO.find((s) => s.id === 'saran'), AWAL = SKENARIO.find((s) => s.id === 'pilihan');
const pendek = (k) => P[k].nama.replace(/^Eridani .* (\S+)$/, 'Eridani Slim $1').replace(/^Meson Ultra Bright \S+ (\S+)$/, 'Meson Ultra Bright $1');
const lubang = (k) => P[k].nama.match(/D(\d+)/)[1];
{
  const [pS, KS] = [(t) => SARAN.map[peran(t)][0], (t) => SARAN.map[peran(t)][1]];
  md += `## Rekomendasi per titik (saran)\n\n`;
  md += `${dalam.length} downlight tanam, semua di plafon. Natural 4000K di semua ruang kecuali toilet (putih 6500K). Posisi = titik DED / denah listrik (x / z sama dengan label kuning di 3D, tekan E). `;
  md += `"Posisi di ruang" = jarak as lampu ke batas ruang (muka tembok atau tepi bukaan); kiri/kanan dilihat dari jalan, belakang = arah dapur. Kolom terakhir = daftar pemilik 03-12-2026 kalau berbeda.\n\n`;
  md += `| ID | Ruang | x / z (m) | Posisi di ruang | Plafon | Lampu | Watt | Lumen | Warna | Lubang | Daftar awal |\n|---|---|---|---|---:|---|---:|---:|---|---|---|\n`;
  for (const lvl of ['lt1', 'lt2']) {
    for (const t of dalam.filter((q) => q.lvl === lvl).sort((a, b) => a.id.localeCompare(b.id))) {
      const p = pS(t), K = KS(t), [pa, Ka] = AWAL.map[peran(t)];
      const awal = pa === p && Ka === K ? 'sama' : `${P[pa].nama.match(/(\d+(?:\.\d+)?)W/)[1].replace('.', ',')} W ${Ka === 4000 ? 'natural' : 'putih'}`;
      md += `| ${t.id} | ${t.ruang} | ${nf(t.x, 2)} / ${nf(t.z, 2)} | ${posisi(t)} | ${nf(t.h, 2)} m | ${pendek(p)} | ${P[p].nama.match(/(\d+(?:\.\d+)?)W/)[1].replace('.', ',')} W | ${P[p].lm} | ${K === 4000 ? 'natural 4000K' : 'putih 6500K'} | D${lubang(p)} | ${awal} |\n`;
    }
  }
  const rek = {};
  for (const t of dalam) { const key = pS(t) + '|' + KS(t); (rek[key] ||= []).push(t.id); }
  md += `\n| Jenis | Watt | Lumen | Warna | Jumlah | Total watt | Total lumen | Titik |\n|---|---:|---:|---|---:|---:|---:|---|\n`;
  let nW = 0, nL = 0;
  const wattOf = (k) => +P[k].nama.match(/(\d+(?:\.\d+)?)W/)[1];
  for (const [key, ids] of Object.entries(rek).sort((a, b) => wattOf(b[0].split('|')[0]) - wattOf(a[0].split('|')[0]))) {
    const [p, K] = key.split('|'), w = wattOf(p);
    nW += w * ids.length; nL += P[p].lm * ids.length;
    md += `| ${P[p].nama} | ${nf(w, w % 1 ? 1 : 0)} W | ${P[p].lm} | ${warnaK(+K)} | ${ids.length} | ${nf(w * ids.length, 1)} W | ${nf(P[p].lm * ids.length)} | ${ids.join(', ')} |\n`;
  }
  const awalW = dalam.reduce((s, t) => s + wattOf(AWAL.map[peran(t)][0]), 0), awalL = dalam.reduce((s, t) => s + P[AWAL.map[peran(t)][0]].lm, 0);
  md += `| **Total** | | | | **${dalam.length}** | **${nf(nW, 1)} W** | **${nf(nL)} lm** | |\n\n`;
  md += `Daftar awal pemilik: ${nf(awalW, 1)} W, ${nf(awalL)} lm. Saran menambah ${nf(nW - awalW, 1)} W: semua lampu menyala 5 jam = ±${nf(nW / 1000 * 5, 1)} kWh (daftar awal ±${nf(awalW / 1000 * 5, 1)} kWh).\n\n`;
}

for (const sk of SKENARIO) {
  md += `## ${sk.judul}\n\n| Ruang | Luas | Plafon | Lampu | Lumen | Lux ± | Target SNI | Warna |\n|---|---:|---:|---|---:|---:|---:|---|\n`;
  const beli = {};
  for (const z of ZONA) {
    const ls = dalam.filter((t) => t.lvl === z.lvl && z.ruang.includes(t.ruang));
    const L = z.x[1] - z.x[0], W = z.z[1] - z.z[0], A = L * W;
    const h = ls.reduce((s, t) => s + t.h, 0) / ls.length;
    const k = A / ((h - BIDANG) * (L + W));
    const pilih = ls.map((t) => ({ t, p: sk.map[peran(t)][0], K: sk.map[peran(t)][1] }));
    const lm = pilih.reduce((s, q) => s + P[q.p].lm, 0);
    const E = (lm * uf(k) * MF) / A;
    for (const q of pilih) { const key = q.p + '|' + q.K; (beli[key] ||= []).push(q.t.id); }
    const grup = {};
    for (const q of pilih) { const key = `${P[q.p].nama.replace(/^(Eridani|Meson Ultra Bright) .*? /, '$1 ')} ${q.K === 4000 ? 'N' : 'P'}`; grup[key] = (grup[key] || 0) + 1; }
    const Ks = [...new Set(pilih.map((q) => q.K))];
    const status = E >= z.sni ? '✅' : E >= 0.75 * z.sni ? '≈' : '⬇';
    md += `| ${z.lvl.toUpperCase()} ${z.nama}${z.ket ? ` (${z.ket})` : ''} | ${nf(A, 1)} m² | ${nf(h, 2)} m | ${Object.entries(grup).map(([n, c]) => `${c}× ${n}`).join(' + ')} | ${nf(lm)} | **${nf(E)}** ${status} | ${z.sni} | ${Ks.length > 1 ? '⚠️ campur ' + Ks.map(warnaK).join(' + ') : warnaK(Ks[0])} |\n`;
  }
  md += `\nN = natural 4000K, P = putih 6500K. ✅ ≥ target, ≈ ≥ 75 % target, ⬇ di bawah.\n\n`;
  md += `| Belanja | Jumlah | Beli | Harga | Titik |\n|---|---:|---|---:|---|\n`;
  let tot = 0;
  for (const [key, ids] of Object.entries(beli)) {
    const [p, K] = key.split('|'); const q = P[p], n = ids.length;
    let cara, harga;
    if (q.pak) { const pak = Math.floor(n / ISI_PAK), sisa = n % ISI_PAK; const opsiA = pak * q.pak + sisa * q.rp, opsiB = (pak + 1) * q.pak;
      if (sisa && opsiB <= opsiA) { harga = opsiB; cara = `${pak + 1} multipack (+${ISI_PAK - sisa} cadangan)`; } else { harga = opsiA; cara = [pak && `${pak} multipack`, sisa && `${sisa} satuan`].filter(Boolean).join(' + '); }
    } else { harga = n * q.rp; cara = `${n} satuan`; }
    tot += harga;
    md += `| ${q.nama} ${warnaK(+K)} | ${n} | ${cara} | ${rp(harga)} | ${ids.join(', ')} |\n`;
  }
  md += `| **Total** | **${dalam.length}** | | **${rp(tot)}** | |\n\n`;
}

md += `## Catatan\n\n`;
md += `- **Warna:** satu ruang terbuka sebaiknya satu suhu warna. R. keluarga lt1, r. keluarga lt2 + selasar + void tangga, dan dapur + sisi tangga saling terlihat; lampu 6500K di tengah lampu 4000K terlihat belang. Toilet berpintu, jadi 6500K di toilet aman.\n`;
md += `- **Kamar** dengan satu downlight tetap di bawah SNI walau 13 W (plafon 3,4–3,6 m). Untuk membaca / meja rias pakai lampu meja; menambah titik plafon kedua juga bisa.\n`;
md += `- **Meja makan** tanpa lampu gantung hanya kena lampu dapur. Kalau terasa gelap, titik bekas lampu gantung (5,08 / 6,54; nomor L1-12 dikosongkan) bisa diisi downlight 7–9 W.\n`;
md += `- **Lubang plafon WPC:** ukur dari lampu yang sudah dibeli (D80/D100/D125 = diameter luar; lubang sedikit lebih kecil) dan jangan kena rangka hollow (tiap ±50 cm).\n`;
md += `- Semua lampu di atas IP20: aman di plafon toilet asal tidak kena cipratan shower langsung.\n`;

writeFileSync(new URL('../docs/pilihan-lampu.md', import.meta.url), md);
console.log(md);
