// Kebutuhan lampu dalam rumah: terang per ruang (metode lumen), cek SNI, belanja, konsumsi & biaya listrik → docs/pilihan-lampu.md
// Jalankan: node scripts/lampu-terang.mjs
// E (lux rata-rata di bidang kerja 0,75 m) = Σ lumen × UF × MF / luas lantai.
// UF dari indeks ruang k = luas / ((tinggi plafon − 0,75) × (panjang + lebar)); tabel UF downlight lebar (~110°)
// untuk pantulan plafon/dinding/lantai 0,7 / 0,5 / 0,2, lalu dikoreksi ke pantulan rumah ini (PANTUL) dengan model
// pantulan 3 permukaan (plafon, dinding, bidang kerja; flux transfer seperti metode BZ/CIBSE TM5). MF (faktor rawat) 0,8.
// Target: SNI 6197:2020 (konservasi energi pencahayaan) tabel rumah tinggal: lux minimum + densitas daya maksimum (W/m²).
import { writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { TITIK_LAMPU } from '../src/layout/elektrik.js';

// Produk Philips dari toko resmi Philips Lighting Indonesia (Tokopedia), harga promo 03-12-2026; lumen dari deskripsi produk.
// K = suhu warna yang dijual di toko itu.
const P = {
  e4: { nama: 'Eridani DL190B Slim D80 4W', w: 4, lm: 300, rp: 24000, K: [4000, 6500] },
  e7: { nama: 'Eridani DL190B Slim D100 7W', w: 7, lm: 570, rp: 40000, K: [4000, 6500] },
  e10: { nama: 'Eridani DL190B Slim D125 10W', w: 10, lm: 900, rp: 52000, K: [4000] },
  m55: { nama: 'Meson Ultra Bright D80 5.5W', w: 5.5, lm: 540, rp: 88000, pak: 255000, K: [4000, 6500] },
  m9: { nama: 'Meson Ultra Bright D100 9W', w: 9, lm: 980, rp: 103600, pak: 292875, K: [4000, 6500] },
  m13: { nama: 'Meson Ultra Bright D125 13W', w: 13, lm: 1360, rp: 122500, pak: 343875, K: [4000, 6500] },
  m17: { nama: 'Meson Ultra Bright D150 17W', w: 17, lm: 1900, rp: 144500, pak: 393750, K: [4000, 6500] },
  m24: { nama: 'Meson Ultra Bright D200 24W', w: 24, lm: 2800, rp: 205000, K: [4000, 6500] }, // lumen dari halaman varian 3000K
};
const ISI_PAK = 4; // multipack Meson Ultra Bright isi 4
const TARIF = 1444.70; // Rp/kWh, R-1 2.200 VA, tarif PLN triwulan IV 2026 (tetap s.d. 31-12-2026)
const TARIF_3500 = 1699.53; // kalau naik daya ke 3.500 VA (lihat rab-listrik.md: water heater instan)

// Zona hitung (lantai terbuka digabung): persegi panjang denah x0–x1, z0–z1 (m).
// lux / lpd = SNI 6197:2020 rumah tinggal (lux minimum, W/m² maksimum); lama = SNI 03-6575-2001 (pembanding).
// jam = rata-rata jam nyala per hari kalau SEMUA lampu zona dianggap nyala (setara; aslinya sebagian lampu saja).
const ZONA = [
  { lvl: 'lt1', nama: 'Dapur + meja makan', ruang: ['Dapur'], x: [3.061, 6.425], z: [3.564, 6.925], lux: 100, lpd: 4.41, lama: 250, jam: 3, fungsi: 'ruang makan', ket: 'terbuka ke selasar sisi tangga, tapi saklar sendiri → dihitung sendiri' },
  { lvl: 'lt1', nama: 'Selasar sisi tangga', ruang: ['Selasar sisi tangga'], x: [6.425, 8.0], z: [3.564, 8.425], lux: 100, lpd: 5.27, lama: 100, jam: 3, fungsi: 'tangga', ket: 'pintu belakang → r. keluarga, L1-13 + L1-15 satu tuts' },
  { lvl: 'lt1', nama: 'Toilet', ruang: ['Toilet'], x: [3.095, 4.655], z: [7.095, 8.405], lux: 100, lpd: 6.78, lama: 250, jam: 1, fungsi: 'kamar mandi' },
  { lvl: 'lt1', nama: 'KT1', ruang: ['KT1'], x: [3.061, 6.425], z: [8.575, 11.86], lux: 50, lpd: 6.35, lama: 120, jam: 3, fungsi: 'kamar tidur' },
  { lvl: 'lt1', nama: 'R. keluarga', ruang: ['R. keluarga'], x: [6.575, 9.925], z: [8.425, 13.425], lux: 100, lpd: 4.41, lama: 120, jam: 4, fungsi: 'ruang keluarga' },
  { lvl: 'lt2', nama: 'KT2', ruang: ['KT2'], x: [3.061, 6.425], z: [3.564, 6.925], lux: 50, lpd: 6.35, lama: 120, jam: 3, fungsi: 'kamar tidur' },
  { lvl: 'lt2', nama: 'Selasar + void tangga', ruang: ['Selasar', 'Void tangga'], x: [6.425, 9.88], z: [3.564, 8.425], lux: 100, lpd: 5.27, lama: 100, jam: 2, fungsi: 'tangga', ket: 'satu ruang terbuka dibatasi railing; dihitung di lantai lt2' },
  { lvl: 'lt2', nama: 'Toilet kiri (KTU)', ruang: ['Toilet kiri (KTU)'], x: [3.095, 4.655], z: [7.095, 8.405], lux: 100, lpd: 6.78, lama: 250, jam: 1, fungsi: 'kamar mandi' },
  { lvl: 'lt2', nama: 'Toilet kanan', ruang: ['Toilet kanan'], x: [4.86, 6.46], z: [7.095, 8.405], lux: 100, lpd: 6.78, lama: 250, jam: 1, fungsi: 'kamar mandi' },
  { lvl: 'lt2', nama: 'KT utama', ruang: ['KT utama'], x: [3.061, 6.425], z: [8.575, 11.86], lux: 50, lpd: 6.35, lama: 120, jam: 3, fungsi: 'kamar tidur' },
  { lvl: 'lt2', nama: 'R. keluarga lt2', ruang: ['R. keluarga lt2'], x: [6.425, 9.925], z: [8.425, 13.425], lux: 100, lpd: 4.41, lama: 120, jam: 3, fungsi: 'ruang keluarga', ket: 'meja kerja → lampu meja' },
];

// Titik usulan di luar elektrik.js. Kosong: plafon sudah terpasang 03-12-2026, tidak bisa menambah titik
// (usulan downlight di atas meja makan / bekas L1-12 dibatalkan).
const TAMBAHAN = [];

// Peran tiap titik: kecil (5 W DED di r. keluarga/selasar/lorong), toilet, dapur, makan, kamar, tengah (9 W r. keluarga), tangga.
function peran(t) {
  if (t.usul) return 'makan';
  if (/^Toilet/.test(t.ruang)) return 'toilet';
  if (t.ruang === 'Dapur') return 'dapur';
  if (/^KT/.test(t.ruang)) return 'kamar';
  if (t.ruang === 'Void tangga') return 'tangga';
  if (/^R\. keluarga/.test(t.ruang)) return t.w === 9 ? 'tengah' : 'keluarga';
  return 'kecil';
}
const KPERAN = (r) => (r === 'toilet' ? 6500 : 4000);

const UFT = [[0.3, 0.33], [0.6, 0.45], [0.8, 0.52], [1, 0.57], [1.25, 0.62], [1.5, 0.66], [2, 0.71], [2.5, 0.74], [3, 0.77]];
function uf(k) {
  if (k <= UFT[0][0]) return UFT[0][1];
  for (let i = 1; i < UFT.length; i++) if (k <= UFT[i][0]) { const [a, b] = UFT[i - 1], [c, d] = UFT[i]; return b + ((d - b) * (k - a)) / (c - a); }
  return UFT.at(-1)[1];
}
const MF = 0.8, BIDANG = 0.75, RATA = 2;

// Pantulan permukaan. Tabel UF di atas berlaku untuk PANTUL_TABEL. Rumah ini: plafon & tembok cat putih bersih
// (cat putih baru ±0,80–0,85); dinding diambil 0,7 karena ada pintu, jendela, lemari, kabinet dapur. Lantai + perabot 0,2.
const PANTUL_TABEL = { c: 0.7, w: 0.5, f: 0.2 };
const PANTUL = { c: 0.8, w: 0.7, f: 0.2 };
// Faktor bentuk dua persegi panjang sejajar berhadapan a×b berjarak c.
function ffSejajar(a, b, c) {
  const X = a / c, Y = b / c, X2 = X * X, Y2 = Y * Y;
  return (2 / (Math.PI * X * Y)) * (Math.log(Math.sqrt(((1 + X2) * (1 + Y2)) / (1 + X2 + Y2))) + X * Math.sqrt(1 + Y2) * Math.atan(X / Math.sqrt(1 + Y2)) + Y * Math.sqrt(1 + X2) * Math.atan(Y / Math.sqrt(1 + X2)) - X * Math.atan(X) - Y * Math.atan(Y));
}
// Fraksi lumen lampu yang sampai ke bidang kerja (langsung + pantulan), DR = fraksi langsung ke bidang kerja, sisanya ke dinding.
function transfer(L, W, H, DR, p) {
  const Af = L * W, Aw = 2 * (L + W) * H, Ffc = ffSejajar(L, W, H), Ffw = 1 - Ffc, Fwf = (Af * Ffw) / Aw;
  const F = { c: { c: 0, w: Ffw, f: Ffc }, w: { c: Fwf, w: 1 - 2 * Fwf, f: Fwf }, f: { c: Ffc, w: Ffw, f: 0 } };
  const S = ['c', 'w', 'f'], phi = { c: 0, w: 1 - DR, f: DR };
  let T = { ...phi };
  for (let it = 0; it < 300; it++) { const N = {}; for (const i of S) N[i] = phi[i] + S.reduce((s, j) => s + p[j] * T[j] * F[j][i], 0); T = N; }
  return T.f;
}
// DR dikalibrasi supaya model = tabel pada PANTUL_TABEL, lalu dihitung ulang dengan pantulan p.
function ufRuang(L, W, H, p = PANTUL) {
  const u0 = uf((L * W) / (H * (L + W))), a = transfer(L, W, H, 1, PANTUL_TABEL), b = transfer(L, W, H, 0, PANTUL_TABEL);
  return transfer(L, W, H, Math.min(1, Math.max(0, (u0 - b) / (a - b))), p);
}
const rp = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const nf = (n, d = 0) => n.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
// Warna lampu pakai nama, bukan Kelvin. Di toko Philips (Tokopedia) varian natural bernama "Semi Putih".
const WARNA = { 3000: 'kuning', 4000: 'natural', 6500: 'putih' };
const warnaK = (k) => WARNA[k];
const wTxt = (w) => `${nf(w, w % 1 ? 1 : 0)} W`;

// Nama ruang untuk lampu: elektrik.js memakai nama DED ("R. makan (sisi tangga)", "Lorong"); jalur x 6,5–8,0 di samping tangga,
// dari pintu belakang ke r. keluarga, adalah selasar.
const NAMA = { 'lt1|R. makan (sisi tangga)': 'Selasar sisi tangga', 'lt1|Lorong': 'Selasar sisi tangga' };
const dalam = TITIK_LAMPU.map((t) => ({ ...t, ruang: NAMA[`${t.lvl}|${t.ruang}`] ?? t.ruang })).filter((t) => ZONA.some((z) => z.lvl === t.lvl && z.ruang.includes(t.ruang)));
// Lampu satu tuts saklar = produk sama (tidak belang). Dari JALUR elektrik.js: saklar ganda r. makan tuts 2 → L1-13 + L1-15;
// saklar ganda selasar lt2 tuts 2 → 2 lampu selasar + 1 depan pintu KTU (L2-10, di zona r. keluarga lt2).
const GRUP = { 'L1-13': 'tuts selasar lt1', 'L1-15': 'tuts selasar lt1', 'L2-03': 'tuts selasar lt2', 'L2-04': 'tuts selasar lt2', 'L2-10': 'tuts selasar lt2' };
const zonaTitik = (z, list) => list.filter((t) => t.lvl === z.lvl && z.ruang.includes(t.ruang));
function geo(z, ls) {
  const L = z.x[1] - z.x[0], W = z.z[1] - z.z[0], A = L * W;
  const hs = ls.map((t) => t.h).sort((a, b) => a - b), h = hs[Math.floor(hs.length / 2)]; // median: satu titik di bawah tangga (L1-18) tidak menggeser tinggi plafon ruang
  const k = A / ((h - BIDANG) * (L + W));
  const H = h - BIDANG;
  return { A, h, k, u: ufRuang(L, W, H), u0: ufRuang(L, W, H, PANTUL_TABEL), f: (ufRuang(L, W, H) * MF) / A }; // f = lux per lumen
}

// Skenario: daftar titik + pilihan [produk, K] per titik.
const lewatPeran = (map) => (t) => map[peran(t)];
const SKENARIO = [
  { id: 'awal', judul: 'Daftar awal pemilik (03-12-2026)', titik: dalam, pilih: lewatPeran({
    keluarga: ['e4', 4000], kecil: ['e4', 4000], toilet: ['m55', 6500], dapur: ['m9', 6500], kamar: ['m9', 4000], tengah: ['m9', 6500], tangga: ['m9', 6500] }) },
  { id: 'saran', judul: 'Saran pertama (titik kecil 7 W, kamar & dapur 13 W)', titik: dalam, pilih: lewatPeran({
    keluarga: ['e7', 4000], kecil: ['e7', 4000], toilet: ['m55', 6500], dapur: ['m13', 4000], kamar: ['m13', 4000], tengah: ['m9', 4000], tangga: ['m9', 4000] }) },
];

// Skenario SNI: cari kombinasi produk yang memenuhi lux minimum DAN batas W/m² tiap zona. Satu produk per peran per zona,
// kecuali lampu satu tuts (GRUP) yang dipaksa sama walau beda zona; zona yang berbagi tuts dioptimasi bersama.
// mode 'murah' = harga beli termurah (rekomendasi); 'hemat' = watt terkecil (lumen per watt tinggi), seri → termurah.
const semua = [...dalam, ...TAMBAHAN];
const kunci = (t, z) => GRUP[t.id] ?? `${z.lvl}|${z.nama}|${peran(t)}`;
function optimasi(mode) {
  const hargaUnit = (k) => (P[k].pak ? P[k].pak / ISI_PAK : P[k].rp);
  const pilihan = {};
  const info = ZONA.map((z) => { const ls = zonaTitik(z, semua); return { z, ls, g: geo(z, ls), keys: new Set(ls.map((t) => kunci(t, z))) }; });
  const sisa = [...info];
  while (sisa.length) {
    const kl = [sisa.shift()];
    for (let tambah = true; tambah;) {
      tambah = false;
      for (let i = sisa.length - 1; i >= 0; i--) if (kl.some((a) => [...a.keys].some((k) => sisa[i].keys.has(k)))) { kl.push(...sisa.splice(i, 1)); tambah = true; }
    }
    const keys = [...new Set(kl.flatMap((a) => [...a.keys]))];
    const warnaKey = Object.fromEntries(kl.flatMap((a) => a.ls.map((t) => [kunci(t, a.z), KPERAN(peran(t))])));
    let best = null;
    const coba = (i, asg) => {
      if (i === keys.length) {
        let biaya = 0, W = 0, ok = true, skor = Infinity, tengah = 0;
        for (const a of kl) {
          const pr = (t) => P[asg[kunci(t, a.z)]];
          const lms = a.ls.map((t) => pr(t).lm), w = a.ls.reduce((s, t) => s + pr(t).w, 0);
          if (w / a.g.A > a.z.lpd) return;
          if (Math.max(...lms) > RATA * Math.min(...lms)) return; // merata: lampu terbesar ≤ 2× terkecil dalam satu ruang
          const tg = a.ls.filter((t) => peran(t) === 'tengah'), kel = a.ls.filter((t) => peran(t) === 'keluarga');
          if (tg.length && kel.length && Math.min(...tg.map((t) => pr(t).lm)) < Math.max(...kel.map((t) => pr(t).lm))) return; // tengah r. keluarga tidak lebih redup dari pinggir
          const E = lms.reduce((s, v) => s + v, 0) * a.g.f;
          ok = ok && E >= a.z.lux; skor = Math.min(skor, E / a.z.lux);
          biaya += a.ls.reduce((s, t) => s + hargaUnit(asg[kunci(t, a.z)]), 0); W += w;
          tengah += a.ls.filter((t) => peran(t) === 'dapur').reduce((s, t) => s + pr(t).lm, 0); // seri: lampu terbesar di tengah dapur
        }
        const [u1, b1, u2, b2] = mode === 'hemat' ? [W, best?.W, biaya, best?.biaya] : [biaya, best?.biaya, W, best?.W];
        const lebihBaik = !best || (ok && !best.ok) || (ok && best.ok && (u1 < b1 - 0.01 || (Math.abs(u1 - b1) <= 0.01 && (u2 < b2 - 0.01 || (Math.abs(u2 - b2) <= 0.01 && tengah > best.tengah))))) || (!ok && !best.ok && skor > best.skor);
        if (lebihBaik) best = { asg: { ...asg }, ok, biaya, W, skor, tengah };
        return;
      }
      for (const k of Object.keys(P)) if (P[k].K.includes(warnaKey[keys[i]])) { asg[keys[i]] = k; coba(i + 1, asg); }
    };
    coba(0, {});
    for (const a of kl) for (const t of a.ls) pilihan[t.id] = [best.asg[kunci(t, a.z)], KPERAN(peran(t))];
  }
  return (t) => pilihan[t.id];
}
SKENARIO.push({ id: 'sni', judul: 'Memenuhi SNI 6197:2020 (rekomendasi)', titik: semua, pilih: optimasi('murah') });
const HEMAT = { id: 'hemat', judul: 'Memenuhi SNI, watt sekecil mungkin', titik: semua, pilih: optimasi('hemat') };
const SNI = SKENARIO.find((s) => s.id === 'sni'), AWAL = SKENARIO.find((s) => s.id === 'awal');

function hitung(sk) {
  const zona = ZONA.map((z) => {
    const ls = zonaTitik(z, sk.titik), g = geo(z, ls);
    const lm = ls.reduce((s, t) => s + P[sk.pilih(t)[0]].lm, 0), W = ls.reduce((s, t) => s + P[sk.pilih(t)[0]].w, 0);
    return { z, ls, ...g, lm, W, E: lm * g.f, lpd: W / g.A, kwhBln: (W * z.jam * 30) / 1000 };
  });
  const beli = {};
  for (const t of sk.titik) { const [p, K] = sk.pilih(t); (beli[p + '|' + K] ||= []).push(t.id); }
  const belanja = Object.entries(beli).map(([key, ids]) => {
    const [p, K] = key.split('|'), q = P[p], n = ids.length;
    let cara, harga;
    if (q.pak) {
      const pak = Math.floor(n / ISI_PAK), sisa = n % ISI_PAK, opsiA = pak * q.pak + sisa * q.rp, opsiB = (pak + 1) * q.pak;
      if (sisa && opsiB <= opsiA) { harga = opsiB; cara = `${pak + 1} multipack (+${ISI_PAK - sisa} cadangan)`; } else { harga = opsiA; cara = [pak && `${pak} multipack`, sisa && `${sisa} satuan`].filter(Boolean).join(' + '); }
    } else { harga = n * q.rp; cara = `${n} satuan`; }
    return { p, K: +K, ids, n, cara, harga };
  }).sort((a, b) => P[b.p].w - P[a.p].w);
  const W = zona.reduce((s, r) => s + r.W, 0), kwhBln = zona.reduce((s, r) => s + r.kwhBln, 0);
  return { zona, belanja, W, lm: zona.reduce((s, r) => s + r.lm, 0), n: sk.titik.length, harga: belanja.reduce((s, b) => s + b.harga, 0), kwhBln };
}
const H = Object.fromEntries([...SKENARIO, HEMAT].map((sk) => [sk.id, hitung(sk)]));
const tanda = (E, z) => (E >= z.lux ? '✅' : E >= 0.9 * z.lux ? '≈' : '⬇');
const luasTot = H.sni.zona.reduce((s, r) => s + r.A, 0);

// ---------- dokumen ----------
let md = `# Lampu dalam rumah: kebutuhan, SNI, belanja & biaya listrik\n\n`;
md += `Dibuat oleh \`scripts/lampu-terang.mjs\` dari titik lampu di \`src/layout/elektrik.js\` (${dalam.length} downlight dalam rumah, tanpa lampu gantung). `;
md += `Produk & harga: toko resmi Philips Lighting Indonesia di Tokopedia, harga promo 03-12-2026 (harga normal 2–3×); lumen dari deskripsi produk. Multipack Meson Ultra Bright isi ${ISI_PAK}. Garansi 3 tahun, IP20. Lumen dan warna tiap titik juga dipakai simulator cahaya 3D (tombol K → Lampu dalam rumah), lewat \`src/layout/lampu-pilihan.js\`.\n\n`;
md += `| Produk | Watt | Lumen | Lumen per watt | Lubang | Warna tersedia | Harga satuan | Multipack isi ${ISI_PAK} |\n|---|---:|---:|---:|---|---|---:|---:|\n`;
for (const p of Object.values(P)) md += `| ${p.nama} | ${wTxt(p.w)} | ${nf(p.lm)} | ${nf(p.lm / p.w)} lm/W | D${p.nama.match(/D(\d+)/)[1]} | ${p.K.map((k) => WARNA[k]).join(', ')} | ${rp(p.rp)} | ${p.pak ? rp(p.pak) : '–'} |\n`;

md += `\n## 1. Target SNI dan kebutuhan lumen per ruang\n\n`;
md += `Acuan: **SNI 6197:2020** Konservasi energi pada sistem pencahayaan, tabel rumah tinggal. Standar ini memberi dua batas sekaligus: **terang minimum** (lux) dan **daya lampu maksimum** (W/m²) supaya tidak boros. `;
md += `Angkanya lebih rendah dari SNI 03-6575-2001 yang lama (kamar 120–250, dapur & kamar mandi 250), yang dulu dipakai di hitungan pertama. Selasar/lorong ikut baris tangga. `;
const zDapur = ZONA.find((z) => z.ruang.includes('Dapur')), gDapur = geo(zDapur, zonaTitik(zDapur, semua));
md += `Dapur 250 lux berlaku di meja kerja dapur, bukan rata-rata ruang: di plafon ${nf(gDapur.h, 1)} m, 250 lux rata-rata butuh ±${Math.ceil(250 / (gDapur.f * P.m13.lm))} downlight 13 W dan melewati batas W/m², jadi caranya lampu kabinet di atas meja kerja + downlight umum untuk ruang makan (100 lux).\n\n`;
md += `Cara hitung: metode lumen, lux = Σ lumen × UF × ${MF} / luas lantai, di bidang kerja ${BIDANG} m. UF dari indeks ruang k = luas / ((tinggi plafon − ${BIDANG}) × (panjang + lebar)). Plafon rumah ini tinggi dan ruangnya kecil (k < 1), jadi sebagian besar cahaya jatuh ke dinding dulu. Angka ini perkiraan rata-rata, bukan simulasi titik.\n\n`;
md += `**Pantulan:** plafon dan tembok cat putih bersih, jadi cahaya yang kena dinding sebagian besar dipantulkan lagi ke bawah. Dipakai pantulan plafon ${nf(PANTUL.c, 1)}, dinding ${nf(PANTUL.w, 1)} (cat putih baru ±0,8–0,85, dikurangi pintu, jendela, lemari, kabinet), lantai + perabot ${nf(PANTUL.f, 1)}. Tabel UF baku untuk ${nf(PANTUL_TABEL.c, 1)} / ${nf(PANTUL_TABEL.w, 1)} / ${nf(PANTUL_TABEL.f, 1)} (dinding warna sedang) dikoreksi dengan model pantulan antar-permukaan (plafon, dinding, bidang kerja; metode flux transfer). Hasilnya lumen yang dibutuhkan ${nf(Math.min(...H.sni.zona.map((r) => (1 - r.u0 / r.u) * 100)))}–${nf(Math.max(...H.sni.zona.map((r) => (1 - r.u0 / r.u) * 100)))} % lebih kecil daripada ruang berdinding warna sedang (kolom terakhir). Kalau nanti dinding dicat gelap atau tertutup banyak lemari kayu gelap, kebutuhan kembali ke kolom itu.\n\n`;
md += `| Ruang | Fungsi SNI | Luas | Plafon | Target lux | Lumen dibutuhkan | Batas daya | Titik | Lumen per titik | (SNI lama) | (lumen dibutuhkan, dinding warna sedang) |\n|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|\n`;
for (const r of H.sni.zona) {
  const butuh = r.z.lux / r.f;
  md += `| ${r.z.lvl.toUpperCase()} ${r.z.nama} | ${r.z.fungsi} | ${nf(r.A, 1)} m² | ${nf(r.h, 2)} m | ${r.z.lux} | ${nf(Math.round(butuh / 10) * 10)} lm | ${nf(r.z.lpd, 2)} W/m² = ${nf(r.z.lpd * r.A, 0)} W | ${r.ls.filter((t) => !t.usul).length}${r.ls.some((t) => t.usul) ? ' + 1 usul' : ''} | ${nf(Math.round(butuh / r.ls.length / 10) * 10)} lm | ${r.z.lama} | ${nf(Math.round((r.z.lux * r.A) / (r.u0 * MF) / 10) * 10)} lm |\n`;
}

md += `\n## 2. Perbandingan: daftar awal, saran pertama, rekomendasi SNI\n\n`;
md += `Tiap sel: total lumen lampu di ruang itu → lux rata-rata yang dihasilkan. Yang dibandingkan dengan SNI adalah lux (dari lumen); watt hanya untuk cek batas daya.\n\n`;
md += `| Ruang | Target | Lumen dibutuhkan | Daftar awal | Saran pertama | **Rekomendasi SNI** | Daya rekomendasi | Batas daya |\n|---|---:|---:|---:|---:|---:|---:|---:|\n`;
const sel = (r) => `${nf(r.lm)} lm → ${nf(r.E)} lux ${tanda(r.E, r.z)}`;
H.sni.zona.forEach((r, i) => {
  md += `| ${r.z.lvl.toUpperCase()} ${r.z.nama} | ${r.z.lux} lux | ${nf(Math.round(r.z.lux / r.f / 10) * 10)} lm | ${sel(H.awal.zona[i])} | ${sel(H.saran.zona[i])} | **${sel(r)}** | ${wTxt(r.W)} = ${nf(r.lpd, 2)} W/m² | ${nf(r.z.lpd, 2)} W/m² |\n`;
});
md += `| **Total** | | | ${nf(H.awal.lm)} lm, ${wTxt(H.awal.W)} | ${nf(H.saran.lm)} lm, ${wTxt(H.saran.W)} | **${nf(H.sni.lm)} lm, ${wTxt(H.sni.W)}** | ${nf(H.sni.W / luasTot, 2)} W/m² rata-rata | |\n\n`;
md += `✅ memenuhi, ≈ kurang dari 10 %, ⬇ di bawah target. Rekomendasi SNI dipilih otomatis: per ruang, kombinasi produk termurah yang mencapai lux minimum tanpa melewati batas W/m², dengan lampu terbesar paling banyak 2× lumen lampu terkecil di ruang yang sama (supaya merata). Hanya titik yang sudah ada (plafon sudah terpasang). Lampu yang satu tuts saklar dibuat sama persis supaya tidak belang: L1-13 + L1-15 (selasar sisi tangga lt1), L2-03 + L2-04 + L2-10 (selasar lt2 + depan pintu KTU). Dapur dan selasar sisi tangga terbuka satu sama lain tapi saklarnya terpisah, jadi masing-masing dihitung harus cukup terang sendiri.\n\n`;

md += `## 3. Rekomendasi per titik (memenuhi SNI 6197:2020)\n\n`;
md += `${H.sni.n} downlight tanam di titik plafon yang sudah ada. Natural kecuali toilet (putih): ruang terbuka yang saling terlihat jadi satu warna. Posisi = titik denah listrik (x / z sama dengan label kuning di 3D, tekan E). `;
md += `"Posisi di ruang" = jarak as lampu ke batas ruang (muka tembok atau tepi bukaan); kiri/kanan dilihat dari jalan, belakang = arah dapur.\n\n`;
// Batas ruang (muka tembok dalam / tepi bukaan) [x0, x1, z0, z1] untuk menulis posisi titik. Kiri = x kecil (dilihat dari jalan), belakang = z kecil.
const RECT = {
  'lt1|Dapur': [3.075, 6.425, 3.575, 6.925], 'lt1|R. makan': [3.075, 6.425, 3.575, 6.925], 'lt1|Selasar sisi tangga': [6.425, 8.0, 3.575, 8.425], 'lt1|Toilet': [3.095, 4.655, 7.095, 8.405],
  'lt1|Lorong': [6.425, 8.0, 6.925, 8.425], 'lt1|KT1': [3.075, 6.425, 8.575, 11.925], 'lt1|R. keluarga': [6.575, 9.925, 8.425, 13.425],
  'lt2|KT2': [3.075, 6.425, 3.575, 6.925], 'lt2|Selasar': [6.575, 8.43, 3.575, 8.425], 'lt2|Void tangga': [8.43, 9.88, 3.575, 8.425],
  'lt2|Toilet kiri (KTU)': [3.095, 4.655, 7.095, 8.405], 'lt2|Toilet kanan': [4.86, 6.46, 7.095, 8.405], 'lt2|KT utama': [3.075, 6.425, 8.575, 11.925],
  'lt2|R. keluarga lt2': [6.575, 9.88, 8.425, 13.425],
};
function posisi(t) {
  const [x0, x1, z0, z1] = RECT[`${t.lvl}|${t.ruang}`];
  const sumbu = (v, a, b, na, nb) => (Math.abs(v - (a + b) / 2) < 0.06 ? null : v - a <= b - v ? `${nf(v - a, 2)} m dari ${na}` : `${nf(b - v, 2)} m dari ${nb}`);
  const sx = sumbu(t.x, x0, x1, 'kiri', 'kanan'), sz = sumbu(t.z, z0, z1, 'belakang', 'depan');
  const teks = !sx && !sz ? 'tengah ruang' : [sx || 'tengah lebar', sz || 'tengah panjang'].join(' · ');
  return t.ketPos ? `${t.ketPos} (${teks})` : teks;
}
const pendek = (k) => P[k].nama.replace(/^Eridani .* (\S+)$/, 'Eridani Slim $1').replace(/^Meson Ultra Bright \S+ (\S+)$/, 'Meson Ultra Bright $1');
md += `| ID | Ruang | x / z (m) | Posisi di ruang | Plafon | Lampu | Watt | Lumen | Warna | Lubang | Daftar awal |\n|---|---|---|---|---:|---|---:|---:|---|---|---|\n`;
for (const lvl of ['lt1', 'lt2']) {
  for (const t of SNI.titik.filter((q) => q.lvl === lvl).sort((a, b) => a.id.localeCompare(b.id))) {
    const [p, K] = SNI.pilih(t);
    const awal = t.usul ? '— (titik baru)' : (([pa, Ka]) => (pa === p && Ka === K ? 'sama' : `${wTxt(P[pa].w)} · ${nf(P[pa].lm)} lm ${Ka === 4000 ? 'natural' : 'putih'}`))(AWAL.pilih(t));
    md += `| ${t.id}${t.usul ? ' (usul)' : ''} | ${t.ruang} | ${nf(t.x, 2)} / ${nf(t.z, 2)} | ${posisi(t)} | ${nf(t.h, 2)} m | ${pendek(p)} | ${wTxt(P[p].w)} | ${nf(P[p].lm)} | ${warnaK(K)} | D${P[p].nama.match(/D(\d+)/)[1]} | ${awal} |\n`;
  }
}

md += `\n## 4. Belanja\n\n`;
md += `Pilih varian warna di toko: **natural** = varian *Semi Putih*, **putih** = varian *Putih*. Varian *Kuning* tidak dipakai.\n\n`;
for (const sk of [...SKENARIO].reverse()) {
  const h = H[sk.id];
  md += `**${sk.judul}**: ${h.n} lampu, ${nf(h.W, 1)} W, ${nf(h.lm)} lm, **${rp(h.harga)}**\n\n`;
  md += `| Produk | Warna | Jumlah | Beli | Harga | Untuk |\n|---|---|---:|---|---:|---|\n`;
  const untuk = (ids) => {
    const g = {};
    for (const id of ids) { const t = sk.titik.find((q) => q.id === id); (g[`${t.lvl.toUpperCase()} ${t.ruang}`] ||= []).push(id); }
    return Object.entries(g).map(([r, x]) => `${r}${x.length > 1 ? ` ×${x.length}` : ''} (${x.join(', ')})`).join('; ');
  };
  for (const b of h.belanja) md += `| ${P[b.p].nama} | ${warnaK(b.K)} | ${b.n} | ${b.cara} | ${rp(b.harga)} | ${untuk(b.ids)} |\n`;
  md += `\n`;
}
md += `Belum termasuk lampu kerja dapur (LED strip / lampu bawah kabinet atas, dicolok ke stop kontak dapur; tidak perlu titik plafon baru).\n\n`;

md += `## 5. Konsumsi & biaya listrik (lampu dalam rumah saja)\n\n`;
md += `Tarif PLN rumah tangga 2.200 VA: Rp ${nf(TARIF, 2)}/kWh (triwulan IV 2026; kalau naik daya ke 3.500 VA: Rp ${nf(TARIF_3500, 2)}/kWh). `;
md += `Jam nyala = rata-rata per hari kalau semua lampu ruang itu dianggap menyala; aslinya tidak semua nyala bersamaan, jadi angka ini sudah memperhitungkan lampu yang sering mati. 1 bulan = 30 hari.\n\n`;
md += `| Ruang | Jam/hari | Daftar awal | Saran pertama | Rekomendasi SNI | kWh/bulan (SNI) |\n|---|---:|---:|---:|---:|---:|\n`;
H.sni.zona.forEach((r, i) => {
  md += `| ${r.z.lvl.toUpperCase()} ${r.z.nama} | ${r.z.jam} | ${wTxt(H.awal.zona[i].W)} | ${wTxt(H.saran.zona[i].W)} | ${wTxt(r.W)} | ${nf(r.kwhBln, 1)} |\n`;
});
md += `\n| | Daftar awal | Saran pertama | **Rekomendasi SNI** |\n|---|---:|---:|---:|\n`;
const ids = ['awal', 'saran', 'sni'];
md += `| Total lumen | ${ids.map((i) => (i === 'sni' ? `**${nf(H[i].lm)} lm**` : `${nf(H[i].lm)} lm`)).join(' | ')} |\n`;
md += `| Daya kalau semua menyala | ${ids.map((i) => (i === 'sni' ? `**${wTxt(H[i].W)}**` : wTxt(H[i].W))).join(' | ')} |\n`;
md += `| kWh per bulan (pola harian di atas) | ${ids.map((i) => nf(H[i].kwhBln, 1)).join(' | ')} |\n`;
md += `| **Biaya per bulan** (2.200 VA) | ${ids.map((i) => (i === 'sni' ? `**${rp(H[i].kwhBln * TARIF)}**` : rp(H[i].kwhBln * TARIF))).join(' | ')} |\n`;
md += `| Biaya per tahun | ${ids.map((i) => rp(H[i].kwhBln * TARIF * 12)).join(' | ')} |\n`;
md += `| Paling boros: semua nyala 6 jam tiap hari, per bulan | ${ids.map((i) => rp((H[i].W * 6 * 30 / 1000) * TARIF)).join(' | ')} |\n`;
md += `| Harga beli lampu | ${ids.map((i) => rp(H[i].harga)).join(' | ')} |\n\n`;

md += `## 6. Lumen atau watt?\n\n`;
md += `Terang ditentukan **lumen**, bukan watt. Lux di SNI = lumen yang sampai ke bidang kerja dibagi luas lantai, jadi semua hitungan di atas memakai lumen dari deskripsi produk. Watt hanya dipakai untuk dua hal: batas daya SNI (W/m²) dan tagihan listrik. `;
md += `Lumen per watt (efikasi) menunjukkan seberapa irit lampunya: Meson Ultra Bright ${nf(Math.min(...['m55', 'm9', 'm13', 'm17', 'm24'].map((k) => P[k].lm / P[k].w)))}–${nf(Math.max(...['m55', 'm9', 'm13', 'm17', 'm24'].map((k) => P[k].lm / P[k].w)))} lm/W, Eridani ${nf(Math.min(...['e4', 'e7', 'e10'].map((k) => P[k].lm / P[k].w)))}–${nf(Math.max(...['e4', 'e7', 'e10'].map((k) => P[k].lm / P[k].w)))} lm/W (keduanya Philips; Eridani seri murah). `;
md += `Watt rekomendasi tetap naik karena plafon ${nf(Math.min(...H.sni.zona.map((r) => r.h)), 2)}–${nf(Math.max(...H.sni.zona.map((r) => r.h)), 2)} m dan ruangnya kecil: hanya ${nf(Math.min(...H.sni.zona.map((r) => r.f * r.A / MF)) * 100)}–${nf(Math.max(...H.sni.zona.map((r) => r.f * r.A / MF)) * 100)} % lumen lampu yang sampai ke bidang kerja (UF), sisanya kena dinding dulu.\n\n`;
md += `Kalau dipilih kombinasi dengan watt sekecil mungkin (lebih banyak Meson yang lumen per wattnya tinggi) dan tetap memenuhi SNI:\n\n`;
md += `| | Rekomendasi (termurah) | Watt sekecil mungkin |\n|---|---:|---:|\n`;
md += `| Total lumen | ${nf(H.sni.lm)} lm | ${nf(H.hemat.lm)} lm |\n`;
md += `| Daya kalau semua menyala | ${wTxt(H.sni.W)} | ${wTxt(H.hemat.W)} |\n`;
md += `| Biaya listrik per bulan | ${rp(H.sni.kwhBln * TARIF)} | ${rp(H.hemat.kwhBln * TARIF)} |\n`;
md += `| Harga beli lampu | ${rp(H.sni.harga)} | ${rp(H.hemat.harga)} |\n\n`;
const selisihBeli = H.hemat.harga - H.sni.harga, hematBln = (H.sni.kwhBln - H.hemat.kwhBln) * TARIF;
md += `Hemat listrik ${rp(hematBln)} per bulan, tapi lampunya ${rp(selisihBeli)} lebih mahal: balik modal ±${nf(selisihBeli / hematBln / 12)} tahun, lebih lama dari garansi 3 tahun. Bedanya hanya di titik yang di rekomendasi memakai Eridani: `;
const beda = semua.filter((t) => SNI.pilih(t)[0] !== HEMAT.pilih(t)[0]);
const grup = {};
for (const t of beda) { const k = `${pendek(SNI.pilih(t)[0])} → ${pendek(HEMAT.pilih(t)[0])}`; (grup[k] ||= []).push(t.id); }
md += Object.entries(grup).map(([k, ids]) => `${k} (${ids.join(', ')})`).join('; ') + `. Titik lain sama.\n\n`;
md += `Kalau beli merek atau seri lain, pegang **lumen per titik** di tabel 3 (boleh lebih, jangan kurang), suhu warna, dan diameter lubang; wattnya ikut sendiri. Lumen di kotak lampu murah tanpa merek sering dilebih-lebihkan.\n\n`;

md += `## Catatan\n\n`;
md += `- **Boros atau tidak:** rata-rata ${nf(H.sni.W / luasTot, 1)} W/m², di bawah batas SNI 6197 tiap ruang (4,4–6,8 W/m²). Biaya lampu dalam rumah ±${rp(H.sni.kwhBln * TARIF)} per bulan, kecil dibanding AC atau water heater.\n`;
md += `- **Warna:** satu ruang terbuka sebaiknya satu warna lampu. R. keluarga lt1, r. keluarga lt2 + selasar + void tangga, dan dapur + selasar sisi tangga saling terlihat; lampu putih di tengah lampu natural terlihat belang. Toilet berpintu, jadi lampu putih di toilet aman.\n`;
{
  const r = H.sni.zona.find((q) => q.z.nama.startsWith('Dapur')), rs = H.sni.zona.find((q) => q.z.nama === 'Selasar sisi tangga');
  const pk = (id) => P[SNI.pilih(semua.find((t) => t.id === id))[0]], a = pk('L1-11'), sel = pk('L1-13');
  // dapur + selasar menyala bersama: zona gabungan x 3,061–8,0 × z 3,564–6,925 (L1-15 di luar zona ini)
  const gab = geo({ x: [3.061, 8.0], z: [3.564, 6.925] }, [{ h: r.h }]), cad = P.m17.lm;
  md += `- **Dapur + meja makan** hanya punya 1 titik (L1-11) untuk ${nf(r.A, 1)} m² berplafon ${nf(r.h, 1)} m; L1-13 di sebelahnya milik selasar sisi tangga (saklar lain). Maka L1-11 pakai ${wTxt(a.w)} (D${a.nama.match(/D(\d+)/)[1]}): ±${nf(r.E)} lux. Kalau lubang D${a.nama.match(/D(\d+)/)[1]} kena rangka, pakai 17 W (D150): ±${nf(cad * r.f)} lux, ±${nf((cad + sel.lm) * gab.f)} lux kalau lampu selasar ikut menyala (di bawah target 100). Meja makan menempel tembok toilet, ±1,3 m dari L1-11.\n`;
  md += `- **Selasar sisi tangga lt1** (L1-13 dekat pintu belakang, L1-15 dekat r. keluarga) satu tuts di saklar ganda r. makan, jadi dua-duanya ${pendek(SNI.pilih(semua.find((t) => t.id === 'L1-13'))[0])}: ±${nf(rs.E)} lux. Di gambar DED titik L1-13 tertulis "r. makan sisi tangga".\n`;
}
md += `- **Kamar:** SNI 6197 hanya minta 50 lux rata-rata (suasana tidur). Untuk membaca / meja rias tetap pakai lampu meja.\n`;
md += `- **Lubang plafon:** D80–D200 = diameter luar lampu; lubang dipotong sedikit lebih kecil sesuai petunjuk di kotak. Lubang yang sudah terlanjur dipotong bisa diperbesar (hole saw), tidak bisa diperkecil. Lubang D150 (17 W) ke atas jangan kena rangka hollow (tiap ±40–60 cm): cek posisi rangka dulu; kalau kena, turun ke D125 (13 W).\n`;
md += `- **Sumber angka SNI 6197:2020:** batas W/m² rumah tinggal dari salinan tabel standar (teras 1,08; r. tamu/keluarga/makan 4,41; r. kerja 7,53; kamar tidur 6,35; kamar mandi 6,78; tangga 5,27). Lux minimum kamar tidur 50, r. keluarga 100, kamar mandi 100 dari Matalata, *JAEET* Unand 5(2) 2025, tabel 2; r. makan & tangga 100 dari ringkasan tabel yang sama. Cek tabel asli dari BSN kalau dipakai untuk dokumen resmi.\n`;

writeFileSync(new URL('../docs/pilihan-lampu.md', import.meta.url), md);

// Pilihan per titik untuk simulator cahaya 3D (src/cahaya.js): lumen & suhu warna tiap downlight dalam rumah.
const ekspor = Object.fromEntries([['sni', SNI], ['awal', AWAL]].map(([id, sk]) => [id, Object.fromEntries(sk.titik.map((t) => {
  const [p, K] = sk.pilih(t);
  return [t.id, { produk: P[p].nama, w: P[p].w, lm: P[p].lm, K }];
}))]));
const blok = (o) => Object.entries(o).map(([id, v]) => `    '${id}': ${JSON.stringify(v).replace(/"(\w+)":/g, '$1: ').replace(/,(?=\w+: )/g, ', ')},`).join('\n');
writeFileSync(new URL('../src/layout/lampu-pilihan.js', import.meta.url),
  `// Dibuat oleh scripts/lampu-terang.mjs (jangan diedit manual). Lampu tiap titik downlight dalam rumah:\n` +
  `// sni = rekomendasi docs/pilihan-lampu.md, awal = daftar awal pemilik. lm = lumen, K = suhu warna.\n` +
  `export const PILIHAN_LAMPU = {\n${Object.entries(ekspor).map(([k, o]) => `  ${k}: {\n${blok(o)}\n  },`).join('\n')}\n};\n`);
// ---- Daftar belanja siap cetak (Chrome headless → PDF) ----
// docs/belanja-lampu.pdf = rekomendasi (Opsi A: natural, toilet putih).
// docs/belanja-lampu-opsi-c.pdf = Opsi C (rencana 04-12-2026): produk sama, warna kamar natural, toilet putih, sisa lt1 putih,
// sisa lt2 natural; + halaman denah warna per titik untuk tukang & render 3D (docs/render-opsi-c/, dari scripts/shot.mjs).
const VARIAN = { 3000: 'Kuning 3000K', 4000: 'Semi Putih 4000K', 6500: 'Putih 6500K' }; // nama varian di toko Philips (Tokopedia)
// Letak tiap titik dengan kata sehari-hari (kiri/kanan dilihat dari jalan, belakang = arah dapur); jarak tepat dari posisi().
const LETAK = {
  'L1-11': 'tengah ruang', 'L1-13': 'dekat pintu belakang', 'L1-14': 'tengah', 'L1-15': 'dekat pintu masuk r. keluarga', 'L1-16': 'tengah ruang',
  'L1-17': 'belakang kiri', 'L1-18': 'belakang kanan (dekat tangga)', 'L1-19': 'tengah kiri', 'L1-20': 'tengah kanan', 'L1-21': 'tengah ruang',
  'L1-22': 'depan kiri', 'L1-23': 'depan kanan',
  'L2-02': 'tengah ruang', 'L2-03': 'sisi belakang', 'L2-04': 'sisi depan', 'L2-05': 'di atas tangga, sisi belakang', 'L2-06': 'di atas tangga, sisi depan',
  'L2-07': 'tengah', 'L2-08': 'tengah', 'L2-09': 'tengah ruang', 'L2-10': 'belakang kiri (depan pintu KTU)', 'L2-11': 'belakang kanan',
  'L2-12': 'tengah kiri', 'L2-13': 'tengah ruang', 'L2-14': 'tengah kanan', 'L2-15': 'depan kiri', 'L2-16': 'depan kanan',
};
// Rekomendasi 03-12-2026 (sebelum tinggi plafon dikoreksi) memakai lubang D125 di titik ini.
const LUBANG_LAMA = { D125: ['L2-03', 'L2-04', 'L2-05', 'L2-06', 'L2-10', 'L2-13'] };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const lubang = (p) => 'D' + P[p].nama.match(/D(\d+)/)[1];
const namaRuang = (t) => (/lt2/.test(t.ruang) ? t.ruang : `${t.ruang} ${t.lvl}`);
const CSS = `@page { size: A4 landscape; margin: 10mm 12mm; }
* { box-sizing: border-box; }
body { font: 9.5pt/1.35 -apple-system, "Helvetica Neue", Arial, sans-serif; color: #1d1d1f; margin: 0; }
h1 { font-size: 16pt; margin: 0 0 2pt; } h2 { font-size: 13pt; margin: 0 0 2pt; } .sub { color: #555; margin: 0 0 8pt; }
.ringkas { display: flex; gap: 18pt; margin: 0 0 8pt; font-size: 10pt; } .ringkas b { font-size: 13pt; }
table { width: 100%; border-collapse: collapse; }
th { text-align: left; font-size: 8.5pt; color: #555; border-bottom: 1.5pt solid #1d1d1f; padding: 4pt 5pt; }
td { vertical-align: top; padding: 3pt 5pt; border-bottom: 0.5pt solid #ddd; }
tr.mulai td { border-top: 1pt solid #888; }
td.no { font-weight: 700; } td.rp { text-align: right; white-space: nowrap; font-weight: 600; } td.ruang { white-space: nowrap; font-weight: 600; }
td.var, td.beli { white-space: nowrap; } tr { break-inside: avoid; }
col.c-no { width: 3%; } col.c-produk { width: 17%; } col.c-var { width: 11%; } col.c-beli { width: 9%; } col.c-rp { width: 9%; } col.c-ruang { width: 15%; } td.var.putih { color: #0b5cad; font-weight: 600; } td.var.natural { color: #9a5b00; font-weight: 600; }
.d { color: #777; font-size: 8pt; } td div + div { margin-top: 1.5pt; }
tr.total td { border-top: 1.5pt solid #1d1d1f; border-bottom: none; font-weight: 700; font-size: 10.5pt; }
ul { margin: 10pt 0 0; padding-left: 14pt; } li { margin: 0 0 3pt; }
.kaki { color: #888; font-size: 7.5pt; margin-top: 8pt; }
.hal { break-before: page; }
.denah { display: flex; gap: 8mm; justify-content: center; } .denah svg { height: 158mm; width: auto; }
.legenda { display: flex; gap: 16pt; align-items: center; margin: 0 0 6pt; } .sw { display: inline-block; width: 11pt; height: 11pt; border-radius: 50%; vertical-align: -2pt; margin-right: 4pt; border: 1.2pt solid; }
.render { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm 6mm; max-width: 232mm; margin: 0 auto; } .render figure { margin: 0; } .render img { width: 100%; display: block; border-radius: 2pt; }
.render figcaption { font-size: 8.5pt; color: #444; margin-top: 2pt; }`;
const WARNA_DENAH = { 6500: { isi: '#e3efff', garis: '#2f6fc0', ruang: '#f1f7ff' }, 4000: { isi: '#ffe6bf', garis: '#c27a12', ruang: '#fff7ea' } };
// Denah skematik satu lantai: ruang (ZONA) diwarnai menurut warna lampunya, titik lampu + ID + watt. Satuan viewBox = cm denah.
// Depan (jalan) di bawah, belakang (dapur) di atas, kiri/kanan seperti dilihat dari jalan (x kecil = kiri).
function denahSvg(sk, lvl) {
  const c = (v) => Math.round(v * 100);
  const x0 = 3.061, x1 = 9.88, z0 = 3.56, z1 = 13.441;
  let g = '';
  for (const z of ZONA.filter((q) => q.lvl === lvl)) {
    const ls = zonaTitik(z, sk.titik), K = ls.length ? sk.pilih(ls[0])[1] : null, w = K ? WARNA_DENAH[K] : null;
    const zx0 = Math.max(z.x[0], x0), zx1 = Math.min(z.x[1], x1);
    g += `<rect x="${c(zx0)}" y="${c(z.z[0])}" width="${c(zx1 - zx0)}" height="${c(z.z[1] - z.z[0])}" fill="${w ? w.ruang : '#fff'}" stroke="#9a9a9a" stroke-width="2"/>`;
    g += `<text x="${c(zx0) + 10}" y="${c(z.z[0]) + 28}" font-size="23" font-weight="700" fill="#333">${esc(z.nama.replace('Toilet kiri (KTU)', 'Toilet KTU').replace(' + meja makan', ' + makan').replace('Selasar sisi tangga', 'Selasar'))}</text>`;
  }
  if (lvl === 'lt1') g += `<rect x="800" y="357" width="${988 - 800}" height="${842 - 357}" fill="#f4f4f4" stroke="#9a9a9a" stroke-width="2" stroke-dasharray="10 7"/><text x="894" y="600" font-size="20" fill="#777" text-anchor="middle">tangga</text>`;
  if (lvl === 'lt2') g += `<rect x="843" y="357" width="${988 - 843}" height="${842 - 357}" fill="none" stroke="#9a9a9a" stroke-width="2" stroke-dasharray="10 7"/><text x="853" y="${842 - 14}" font-size="18" fill="#777">void tangga</text>`;
  g += `<rect x="${c(x0)}" y="${c(z0)}" width="${c(x1 - x0)}" height="${c(z1 - z0)}" fill="none" stroke="#1d1d1f" stroke-width="5"/>`;
  for (const t of sk.titik.filter((q) => q.lvl === lvl)) {
    // label di bawah titik, rata tengah (titik berjarak ≥ ±1 m); baris depan (dekat tembok depan) di atas titik
    const [p, K] = sk.pilih(t), w = WARNA_DENAH[K], dy = t.z > 12.7 ? -82 : 0;
    g += `<circle cx="${c(t.x)}" cy="${c(t.z)}" r="15" fill="${w.isi}" stroke="${w.garis}" stroke-width="5"/>`;
    g += `<text x="${c(t.x)}" y="${c(t.z) + 40 + dy}" font-size="19" font-weight="700" text-anchor="middle" fill="#1d1d1f">${t.id}</text>`;
    g += `<text x="${c(t.x)}" y="${c(t.z) + 59 + dy}" font-size="16" text-anchor="middle" fill="${w.garis}">${wTxt(P[p].w)} ${K === 6500 ? 'putih' : 'natural'}</text>`;
  }
  const cx = c((x0 + x1) / 2);
  g += `<text x="${cx}" y="${c(z0) - 16}" font-size="21" text-anchor="middle" fill="#555">belakang (dapur)</text>`;
  g += `<text x="${cx}" y="${c(z1) + 34}" font-size="21" text-anchor="middle" fill="#555">depan (jalan)</text>`;
  g += `<text x="${cx}" y="${c(z0) - 50}" font-size="30" font-weight="700" text-anchor="middle">Lantai ${lvl.slice(2)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${c(x0) - 40} ${c(z0) - 90} ${c(x1 - x0) + 80} ${c(z1 - z0) + 140}" font-family="-apple-system, Helvetica Neue, Arial, sans-serif">${g}</svg>`;
}
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
function cetak(nama, sk, { judul, warnaTxt, catatanAwal = [], tambahan = '' }) {
  const h = hitung(sk);
  let baris = '';
  h.belanja.forEach((b, i) => {
    const g = {};
    for (const id of b.ids) { const t = sk.titik.find((q) => q.id === id); (g[namaRuang(t)] ||= []).push(t); }
    const grup = Object.entries(g);
    const cadangan = +(b.cara.match(/\+(\d+) cadangan/)?.[1] || 0);
    if (cadangan) grup.push(['Cadangan', null]);
    grup.forEach(([ruang, ts], k) => {
      const awal = k === 0 ? `<td rowspan="${grup.length}" class="no">${i + 1}</td><td rowspan="${grup.length}"><b>${esc(P[b.p].nama)}</b><div class="d">lubang ${lubang(b.p)} · ${nf(P[b.p].lm)} lm</div></td>`
        + `<td rowspan="${grup.length}" class="var${b.K === 6500 ? ' putih' : ' natural'}">${VARIAN[b.K]}</td><td rowspan="${grup.length}" class="beli">${esc(b.cara.replace(/ \(\+\d+ cadangan\)/, ''))}</td>`
        + `<td rowspan="${grup.length}" class="rp">${rp(b.harga)}</td>` : '';
      const isi = ts ? ts.map((t) => { const jarak = posisi(t); return `<div><b>${t.id}</b> ${esc(LETAK[t.id] || jarak)}${LETAK[t.id] && !/^tengah ruang$/.test(jarak) ? ` <span class="d">· ${esc(jarak)}</span>` : ''}</div>`; }).join('') : `<div class="d">sisa ${cadangan} buah</div>`;
      baris += `<tr class="${k === 0 ? 'mulai' : ''}">${awal}<td class="ruang">${esc(ruang)}${ts && ts.length > 1 ? ` <span class="d">(${ts.length})</span>` : ''}</td><td>${isi}</td></tr>\n`;
    });
  });
  const jmlLubang = {};
  for (const t of sk.titik) { const d = lubang(sk.pilih(t)[0]); jmlLubang[d] = (jmlLubang[d] || 0) + 1; }
  const lubangTxt = Object.entries(jmlLubang).sort((a, b) => b[0].slice(1) - a[0].slice(1)).map(([d, n]) => `${d} ×${n}`).join(', ');
  const titikId = (id) => sk.titik.find((t) => t.id === id);
  const beda = Object.entries(LUBANG_LAMA).flatMap(([d, ids]) => ids.filter((id) => lubang(sk.pilih(titikId(id))[0]) !== d).map((id) => [id, d]));
  // pengganti untuk lubang lama: produk satuan (bukan multipack) berlubang sama, ada varian warna titik itu
  const Kbeda = beda.length ? sk.pilih(titikId(beda[0][0]))[1] : null;
  const g125 = beda.length ? Object.values(P).find((q) => 'D' + q.nama.match(/D(\d+)/)[1] === beda[0][1] && q.K.includes(Kbeda) && !q.pak) : null;
  const catatan = [
    ...catatanAwal,
    `Ukuran lubang plafon: ${lubangTxt}. Lubang yang sudah terlanjur dipotong bisa diperbesar, tidak bisa diperkecil.`,
    beda.length && g125 ? `<b>Cek sebelum checkout:</b> kalau lubang di ${beda.map(([id]) => id).join(', ')} sudah terlanjur dipotong ${beda[0][1]}, lampu ${lubang(sk.pilih(titikId(beda[0][0]))[0])} tidak pas → titik itu ganti <b>${esc(g125.nama)} ${VARIAN[Kbeda]}</b> (${rp(g125.rp)}/buah).` : '',
    `Harga promo toko resmi Philips Lighting Indonesia (Tokopedia) 03-12-2026; cek lagi saat checkout. Belum termasuk lampu kerja dapur (LED strip bawah kabinet).`,
  ].filter(Boolean);
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${esc(judul)}</title><style>
${CSS}
</style></head><body>
<h1>${esc(judul)} · Rumah Mbak Alfi</h1>
<p class="sub">${warnaTxt ? warnaTxt + ' ' : ''}Downlight Philips dari toko resmi Philips Lighting Indonesia di Tokopedia. Kiri/kanan dilihat dari jalan (berdiri di depan rumah menghadap rumah), belakang = arah dapur; angka abu-abu = jarak tengah lampu ke tembok / batas ruang.</p>
<div class="ringkas"><div><b>${h.n}</b> lampu</div><div><b>${h.belanja.length}</b> item di keranjang</div><div><b>${rp(h.harga)}</b> total</div><div>${nf(h.W)} W · ${nf(h.lm)} lm · memenuhi SNI 6197:2020</div></div>
<table><colgroup><col class="c-no"><col class="c-produk"><col class="c-var"><col class="c-beli"><col class="c-rp"><col class="c-ruang"><col></colgroup><thead><tr><th>#</th><th>Produk</th><th>Varian</th><th>Beli</th><th style="text-align:right">Harga</th><th>Ruang</th><th>Titik &amp; posisi</th></tr></thead>
<tbody>
${baris}<tr class="total"><td></td><td colspan="3">Total</td><td class="rp">${rp(h.harga)}</td><td colspan="2"></td></tr></tbody></table>
<ul>${catatan.map((c) => `<li>${c}</li>`).join('')}</ul>
<p class="kaki">Dibuat otomatis dari scripts/lampu-terang.mjs (rincian hitungan: docs/pilihan-lampu.md). Nomor titik L1-xx / L2-xx sama dengan denah listrik dan model 3D (tekan E). Tinggi plafon lt1 3,40 m, lt2 3,05 m.</p>
${tambahan}</body></html>`;
  const htmlPath = new URL(`../docs/${nama}.html`, import.meta.url).pathname;
  writeFileSync(htmlPath, html);
  if (existsSync(chrome)) {
    const pdf = htmlPath.replace(/\.html$/, '.pdf');
    spawnSync(chrome, ['--headless=new', '--no-pdf-header-footer', `--print-to-pdf=${pdf}`, `--user-data-dir=/tmp/rumah-lampu-pdf-${process.pid}`, `file://${htmlPath}`], { stdio: 'ignore', timeout: 90000 });
    console.error(existsSync(pdf) ? `pdf ok ${pdf}` : `pdf gagal ${pdf}`);
  }
  return h;
}
cetak('belanja-lampu', SNI, {
  judul: 'Belanja lampu interior',
  warnaTxt: '',
  catatanAwal: [`Pilih varian <b>Semi Putih 4000K</b> (natural) untuk semua ruang dan <b>Putih 6500K</b> untuk toilet. Jangan pilih varian <b>Kuning 3000K</b>.`],
});
{
  const warnaC = (t) => (peran(t) === 'toilet' ? 6500 : peran(t) === 'kamar' ? 4000 : t.lvl === 'lt1' ? 6500 : 4000);
  const C = { id: 'c', titik: semua, pilih: (t) => {
    const p = SNI.pilih(t)[0], K = warnaC(t);
    if (!P[p].K.includes(K)) throw new Error(`${t.id}: ${P[p].nama} tidak ada varian ${VARIAN[K]}`);
    return [p, K];
  } };
  const jml = (K) => semua.filter((t) => warnaC(t) === K).length;
  const render = [['r-keluarga-lt1', 'Ruang keluarga lt1 (putih)'], ['dapur-lt1', 'Dapur lt1 (putih)'], ['tangga-dari-lt1', 'Dari r. keluarga lt1 ke tangga: ujung atas tangga sedikit kekuningan karena lampu void lt2 natural. Ini satu-satunya tempat dua warna terlihat bersamaan.'], ['selasar-lt2', 'Selasar lt2 (natural), void tangga di kiri']]
    .filter(([f]) => existsSync(new URL(`../docs/render-opsi-c/${f}.jpg`, import.meta.url)));
  const hA = H.sni;
  const tambahan = `<div class="hal"><h2>Peta warna per titik (untuk pemasangan)</h2>
<p class="sub">Kotak lampu Putih dan Semi Putih hampir sama. Sebelum diserahkan ke tukang, tulis ID titik di tiap kotak (spidol) sesuai peta ini.</p>
<div class="legenda"><span><span class="sw" style="background:${WARNA_DENAH[6500].isi};border-color:${WARNA_DENAH[6500].garis}"></span><b>Putih 6500K</b> (varian Putih) · ${jml(6500)} titik</span><span><span class="sw" style="background:${WARNA_DENAH[4000].isi};border-color:${WARNA_DENAH[4000].garis}"></span><b>Natural 4000K</b> (varian Semi Putih) · ${jml(4000)} titik</span></div>
<div class="denah">${denahSvg(C, 'lt1')}${denahSvg(C, 'lt2')}</div></div>
${render.length ? `<div class="hal"><h2>Tampilan di simulator 3D (Opsi C, jam 20.00)</h2>
<p class="sub">Simulator cahaya model 3D (tombol 💡, pilih Opsi C). Mata diasumsikan sudah menyesuaikan dengan lampu ruang tempat berdiri. Gambar perkiraan: warna cat, layar dan bahan asli bisa sedikit berbeda.</p>
<div class="render">${render.map(([f, cap]) => `<figure><img src="render-opsi-c/${f}.jpg"><figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div></div>` : ''}`;
  const hC = cetak('belanja-lampu-opsi-c', C, {
    judul: 'Belanja lampu interior · Opsi C',
    warnaTxt: `<b>Opsi C:</b> kamar natural, toilet putih, sisa lantai 1 putih, sisa lantai 2 natural. Produk dan jumlah sama dengan rekomendasi (Opsi A), hanya varian warnanya; total ${rp(hitung(C).harga - hA.harga)} lebih mahal karena Meson D100 9W terbagi dua warna sehingga tidak semuanya bisa dibeli multipack.`,
    catatanAwal: [
      `Varian tiap titik: kolom <b>Varian</b> di atas dan peta warna di halaman berikut (${jml(6500)} Putih, ${jml(4000)} Semi Putih). Jangan pilih varian <b>Kuning 3000K</b>.`,
      `Lampu void tangga <b>L2-05 dan L2-06 tetap Semi Putih</b> (ikut lantai 2). Kalau dibuat putih, keduanya bersebelahan dengan lampu selasar lt2 yang natural di plafon yang sama dan terlihat belang.`,
    ],
    tambahan,
  });
  console.error(`opsi C: ${rp(hC.harga)} (opsi A ${rp(hA.harga)}, selisih ${rp(hC.harga - hA.harga)})`);
}
console.log(md);
