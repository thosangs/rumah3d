// Rekap kebutuhan pipa, T-dus & kabel (listrik + LAN + coax) dibanding belanja yang sudah dilakukan.
// Angka dari scripts/jaringan-listrik.mjs (sama dengan denah pipa docs/denah-pipa-lt1.png / -lt2.png).
// Jalankan: node scripts/pipa-listrik.mjs → docs/kebutuhan-pipa-kabel.md
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hitungJaringan, PIPA, MCB, RISER } from './jaringan-listrik.mjs';
import { KOTAK, PERANGKAT } from '../src/layout/elektrik.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const J = hitungJaringan(), T = J.tot, K = T.kabel;
const RP = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const m = (x) => Math.round(x).toLocaleString('id-ID') + ' m';
const r1 = (x) => (Math.round(x * 10) / 10).toLocaleString('id-ID');

// Belanja 23-11-2026 (nota toko). hargaSat = harga per satuan dari nota, dipakai untuk taksir sisa belanja.
const NOTA = [
  { b: '20 btg Pipa Listrik Conduit Lesso 20 mm', rp: 280000 },
  { b: '2 bks Klem Kabel No. 10', rp: 23000 },
  { b: '3 bks Klem Kabel No. 17/19', rp: 85500 },
  { b: '20 btg Besi SNI ±10 (TJ/YSTI/MSTI/KSRB)', rp: 1310000, bukan: true },
  { b: '50 m Eterna NYA 1×1,5 hitam', rp: 243000 },
  { b: '50 m Eterna NYA 1×1,5 merah/kuning', rp: 243000 },
  { b: '50 m Eterna NYM 2×1,5', rp: 657000 },
  { b: '100 m Eterna NYM 2×2,5', rp: 1880000 },
  { b: '1 pcs Isolasi Nitto', rp: 12000 },
  { b: '20 pcs Tee Dus putih', rp: 70000 },
];
const notaListrik = NOTA.filter((n) => !n.bukan).reduce((a, n) => a + n.rp, 0);

// kebutuhan vs sudah dibeli. hrg = harga satuan untuk taksiran sisa (nota = dari nota; ≈ = perkiraan pasar Nov 2026)
const nKotak = KOTAK.length, nSconce = PERANGKAT.filter((d) => d.t === 'sconce').length;
const nym215Ekuiv = 50 + 50; // NYM 2×1,5 50 m + sepasang NYA 1×1,5 (hitam + merah/kuning) 50 m = 1 sirkit 50 m
const R = [
  // [barang, butuh, satuan, sudah, hargaSatuan, sumberHarga, catatan]
  [`${PIPA.d20}, 2,9 m/btg`, T.batang20, 'btg', 20, 14000, 'nota', `${m(T.pipa20)} + 5 % potongan`],
  [`${PIPA.d25} — trunk kabel LAN (3–5 kabel)`, T.batang25, 'btg', 0, 20000, '≈', `${r1(T.pipa25)} m: lemari bawah tangga → simpang kabel CCTV`],
  ['Sok sambungan pipa 20 mm', T.sok, 'pcs', 0, 1500, '≈', 'ruas yang lebih panjang dari 1 batang, termasuk turunan > 2,9 m'],
  ['T-dus (dos cabang) putih', T.tdus, 'pcs', 20, 3500, 'nota', `${T.tdusLampu} titik lampu plafon + ${T.tdusCabang} percabangan + ${T.tdusTurun} di atas turunan saklar/stop kontak + ${T.tdusData} LAN/splitter antena`],
  ['Klem pipa 20 mm (jarak ±1 m)', T.klem, 'pcs', null, 300, '≈', 'pipa mendatar di bawah dak/kanopi; pipa tanam di tembok tidak perlu klem. Cek isi per bungkus No. 10 & No. 17/19'],
  ['Inbow dos kotak (stop kontak/saklar Panasonic)', nKotak, 'pcs', 0, 4000, '≈', 'lihat daftar-kotak.md'],
  ['Dos lampu dinding outdoor (inbow bulat / T-dus di tembok)', T.dosDinding, 'pcs', 0, 3500, '≈', `${nSconce} lampu dinding`],
  ['Dos sambung tahan air IP65 (lampu sorot taman / tanam)', T.dosOutdoor, 'pcs', 0, 25000, '≈', 'roster jemur, bak tanaman sisi jalan, carport'],
  ['Junction box kamera CCTV', T.boxCctv, 'pcs', 0, 35000, '≈', 'tempat sambungan RJ45 di belakang kamera'],
  ['Kabel NYM 2×1,5 — lampu (atau NYA 1×1,5 sepasang di pipa)', Math.ceil(K.nym215), 'm', nym215Ekuiv, 13140, 'nota', '50 m NYM 2×1,5 + 50 m pasangan NYA 1×1,5 (hitam + merah/kuning) = 100 m sirkit'],
  ['Kabel NYM 3×2,5 — stop kontak, AC, water heater', Math.ceil(K.nym325), 'm', 100, 25000, '≈', `harga ≈ NYM 2×2,5 nota × 1,35. Stop kontak ${m(K.nym325sk)}, AC ${m(K.nym325ac)}, water heater ${m(K.nym325wh)}. Yang sudah dibeli NYM 2×2,5 (tanpa arde) → lihat catatan grounding`],
  ['Kabel NYA 1×2,5 hijau-kuning (arde untuk NYM 2×2,5 yang sudah dibeli)', 100, 'm', 0, 7800, '≈', 'harga ≈ NYA 1×1,5 nota × 1,6. Ditarik di pipa yang sama dengan NYM 2×2,5'],
  ['Kabel NYM 3×1,5 — traveller saklar tukar tangga', K.nym315, 'm', 0, 20000, '≈', 'saklar pintu belakang lt1 ↔ atas tangga lt2'],
  ['Kabel NYM 3×4 — kWh meter → box MCB', K.nym34, 'm', 0, 40000, '≈', ''],
  ['Kabel LAN CAT6 tembaga murni (bukan CCA)', Math.ceil(K.cat6 / 5) * 5, 'm', 0, 8000, '≈', '4 kamera + 1 router, tiap perangkat 1 kabel utuh dari switch PoE'],
  ['Kabel coax RG6 antena TV', Math.ceil(K.coax), 'm', 0, 5000, '≈', 'antena di atap → splitter plafon lt2 → 2 titik'],
];
const sisa = (r) => (r[3] == null ? null : Math.max(0, r[1] - r[3]));
const taksir = R.reduce((a, r) => a + (sisa(r) ?? r[1]) * r[4], 0);

let md = `# Kebutuhan pipa, T-dus & kabel — Rumah Mbak Alfi (23-11-2026)\n\n`;
md += `Dihitung otomatis oleh \`scripts/pipa-listrik.mjs\` dari data titik & jalur di model 3D (\`src/layout/elektrik.js\`). Jalurnya digambar di **denah-pipa-lt1.png** dan **denah-pipa-lt2.png**. Pipa = conduit Lesso 20 mm (2,9 m per batang, sesuai yang sudah dibeli).\n\n`;
md += `## Ringkasan: butuh vs sudah dibeli\n\n| Barang | Butuh | Sudah dibeli | Kurang | Taksiran sisa | Keterangan |\n|---|---:|---:|---:|---:|---|\n`;
for (const r of R) {
  const k = sisa(r), harga = (k ?? r[1]) * r[4];
  md += `| ${r[0]} | ${r[1].toLocaleString('id-ID')} ${r[2]} | ${r[3] == null ? 'cek isi' : r[3] ? r[3] + ' ' + r[2] : '–'} | ${k == null ? 'cek' : k ? '**' + k.toLocaleString('id-ID') + ' ' + r[2] + '**' : 'cukup'} | ${harga ? (r[5] === '≈' ? '≈ ' : '') + RP(harga) : '–'} | ${r[6]} |\n`;
}
md += `| **Total taksiran sisa belanja** | | | | **≈ ${RP(taksir)}** | harga nota untuk barang yang sama, sisanya (≈) perkiraan pasar |\n\n`;
md += `Belanja 23-11 untuk listrik: ${RP(notaListrik)} (besi beton ${RP(1310000)} tidak dihitung di sini). Isolasi: ${RP(12000)} sudah ada, tambah sesuai kebutuhan. Lasdop/terminal sambungan kabel di T-dus belum dihitung (±2 per T-dus).\n\n`;

md += `## Rincian per lantai\n\n| | Lantai 1 | Lantai 2 | Total |\n|---|---:|---:|---:|\n`;
const L1 = J.lvl.lt1, L2 = J.lvl.lt2;
const baris = (label, a, b, fmt = r1, tot) => { md += `| ${label} | ${fmt(a)} | ${fmt(b)} | ${fmt(tot ?? a + b)} |\n`; };
baris('Pipa mendatar listrik (plafon, kanopi, tembok pagar) — m', L1.pipa.run, L2.pipa.run);
baris('Pipa turun ke kotak saklar / stop kontak / lampu dinding — m', L1.pipa.turun, L2.pipa.turun);
baris('Pipa LAN 20 mm — m (lt2 tidak ada kabel LAN)', L1.pipa.lan20, L2.pipa.lan20);
baris('Pipa coax antena 20 mm — m', L1.pipa.coax, L2.pipa.coax);
md += `| Pipa naik dari box MCB ke plafon (${T.nPipaMCB} kabel × ${r1(T.pipaMCB / T.nPipaMCB)} m) — m | ${r1(T.pipaMCB)} | | ${r1(T.pipaMCB)} |\n`;
md += `| Riser lt1 → lt2 (${T.nPipaRiser} pipa × ${RISER} m: fase lampu, stop kontak, AC, water heater, traveller) + coax antar lantai — m | ${r1(T.pipaRiser + T.pipaCoaxAntar)} | | ${r1(T.pipaRiser + T.pipaCoaxAntar)} |\n`;
md += `| **Pipa 20 mm total** | | | **${r1(T.pipa20)} m → ${T.batang20} btg** |\n`;
md += `| Pipa 25 mm trunk LAN | ${r1(L1.pipa.data25)} | – | ${r1(T.pipa25)} m → ${T.batang25} btg |\n`;
const nT = (L, j) => L.tdus.filter((t) => t.jenis === j).length;
baris('T-dus titik lampu plafon', nT(L1, 'lampu'), nT(L2, 'lampu'), String);
baris('T-dus percabangan jalur lampu', nT(L1, 'cabang'), nT(L2, 'cabang'), String);
baris('T-dus di atas turunan (saklar, stop kontak, AC, water heater, lampu fasad)', nT(L1, 'turun'), nT(L2, 'turun'), String);
baris('T-dus cabang LAN / dos splitter antena', nT(L1, 'data') + nT(L1, 'coax'), nT(L2, 'data') + nT(L2, 'coax'), String);
baris('Inbow dos kotak', KOTAK.filter((k) => k.lvl === 'lt1').length, KOTAK.filter((k) => k.lvl === 'lt2').length, String);
baris('Jalur kabel lampu (sebelum +10 %) — m', L1.kabel.lampu + L1.kabel.fase, L2.kabel.lampu + L2.kabel.fase);
baris('Jalur kabel stop kontak + AC + WH (sebelum +10 %) — m', L1.kabel.sk + L1.kabel.ac + L1.kabel.wh, L2.kabel.sk + L2.kabel.ac + L2.kabel.wh);
baris('Jalur kabel CAT6 (per kamera/router, sebelum +10 %) — m', L1.kabel.cat6, L2.kabel.cat6);
md += `\n`;

md += `## Cara hitung\n\n`;
md += `- Jalur lampu mengikuti garis di denah listrik (dari DED). Jalur stop kontak dan fase lampu tidak ada di DED: diusulkan sebagai pohon terpendek dari box MCB (KT1, h ${MCB.h} m) ke tiap kelompok kotak, lewat bawah dak, bercabang di T-dus (maks 3 arah mendatar), dan tidak lewat plafon di atas tangga (void lt2, tidak ada dak) — kotak di lemari bawah tangga keluar dulu menyusur tembok kanan. Kotak yang berdampingan di tembok yang sama (≤ 50 cm) memakai **satu pipa turun**; di atasnya ada **T-dus** tempat kabel rangkaian disambung lalu turun ke kotak.\n`;
md += `- AC dan water heater: kabel sendiri langsung dari box MCB (grup MCB sendiri). Lantai 2 naik lewat riser di tembok dekat box MCB.\n`;
md += `- 1 kabel NYM per pipa 20 mm. Karena itu dari box MCB naik ${T.nPipaMCB} pipa dan riser ke lt2 ada ${T.nPipaRiser} pipa. Kalau di lt2 dipasang box MCB kedua, riser cukup 1 pipa kabel NYM 3×4/3×6 → hemat ±${Math.round((T.nPipaRiser - 2) * RISER)} m pipa dan kabel.\n`;
md += `- T-dus dipasang di tiap titik lampu plafon, di tiap percabangan jalur lampu (termasuk persilangan = T-dus 4 arah), dan di atas tiap turunan ke kotak. Belokan pipa ditekuk pakai per, tidak dihitung elbow.\n`;
md += `- Kabel LAN: tiap kamera dan router punya kabel utuh dari switch PoE di lemari bawah tangga (tanpa sambungan), jadi ruas batang berisi 3–5 kabel → pipa 25 mm. Revisi dari hitungan CCTV sebelumnya (57 m): ruas batang dulu terhitung sekali, padahal dilewati beberapa kabel.\n`;
md += `- Kabel: +10 % potongan, +0,5 m per titik untuk sambungan di dos. Pipa: +5 % potongan. Ketelitian ±15 % (tinggi plafon per zona diperkirakan; rute nyata tukang bisa beda).\n\n`;

md += `## Catatan untuk tukang\n\n`;
md += `1. **Grounding stop kontak.** NYM 2×2,5 yang sudah dibeli hanya 2 inti (fase + netral), tanpa arde. Tarik **NYA 1×2,5 hijau-kuning** di pipa yang sama untuk arde, terutama untuk mesin cuci, kulkas, pompa, dan water heater. Sisa kebutuhan beli **NYM 3×2,5**.\n`;
md += `2. **Warna kabel.** Netral sebaiknya **biru**, arde **hijau-kuning** (PUIL). Kalau NYA hitam dipakai untuk netral, tandai jelas dan konsisten di semua titik.\n`;
md += `3. **Isi pipa 20 mm.** Maksimal 1 NYM 3×2,5 atau 2 NYM 2×1,5 per pipa. NYA 1×1,5 bisa ±8 kabel per pipa, jadi untuk turunan saklar (fase masuk–keluar + kabel ke lampu) lebih praktis pakai NYA.\n`;
md += `4. **Pipa LAN/antena terpisah dari pipa listrik**, T-dus-nya juga terpisah. Ruas batang LAN pakai pipa 25 mm. Tinggalkan senar penarik di tiap pipa.\n`;
md += `5. Turunan dari plafon ke stop kontak rendah (±3,2 m) lebih panjang dari 1 batang (${PIPA.panjang} m): perlu 1 sok.\n`;
md += `6. Besi beton (20 btg) di nota tidak termasuk hitungan ini.\n`;
writeFileSync(join(root, 'docs', 'kebutuhan-pipa-kabel.md'), md);
console.log(md);
if (J.catatan.length) console.log('PERIKSA:', J.catatan);
