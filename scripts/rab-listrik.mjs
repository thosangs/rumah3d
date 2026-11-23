// Estimasi biaya instalasi listrik (BoQ) dari data model: jumlah titik dari src/layout/elektrik.js, panjang kabel &
// pipa dari scripts/jaringan-listrik.mjs (jalur lampu = polyline JALUR; stop kontak & fase = pohon terpendek dari box MCB
// ke tiap kelompok kotak, menghindari plafon di atas tangga; AC & water heater = home-run ke box MCB).
// Harga satuan: RAB V3 (RAB RUMAH MBAK ALFI BREAKDOWN V3.pdf, bagian IX) untuk item yang sama; item baru = perkiraan pasar
// Okt 2026 (ditandai *). Jalankan: node scripts/rab-listrik.mjs → docs/rab-listrik.md
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PERANGKAT, LAMPU, JALUR } from '../src/layout/elektrik.js';
import { hitungJaringan, PIPA } from './jaringan-listrik.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CEIL = { lt1: 3.6, lt2: 3.4 }; // jalur kabel di bawah dak/plat atap (di atas plafon)
const RISER = 3.8; // tinggi lantai 1 → 2
const MCB = { x: 3.065, z: 11.47, h: 1.75 }; // box MCB di KT1
const RP = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const r1 = (n) => Math.round(n * 10) / 10;

// ---------- jumlah ----------
const P = PERANGKAT, L = LAMPU;
const n = (f) => P.filter(f).length;
const Q = {
  cctv: n((d) => d.t === 'cctv'),
  sk: n((d) => d.t === 'stopkontak' && !d.ac && !d.wh), skBaru: n((d) => d.t === 'stopkontak' && !d.ac && !d.wh && d.baru), skAc: n((d) => d.ac), skWh: n((d) => d.wh),
  s1: n((d) => d.t === 'saklar1' && !d.tukar), s2: n((d) => d.t === 'saklar2'), s3: n((d) => d.t === 'saklar3'), tukar: n((d) => d.tukar), sconce: n((d) => d.t === 'sconce'), antena: n((d) => d.t === 'antena'),
  l9: L.filter((l) => l.w === 9 && l.j !== 'tempel').length, l9t: L.filter((l) => l.j === 'tempel').length, l5: L.filter((l) => l.w === 5 && !l.j).length, uplight: L.filter((l) => l.j === 'uplight').length, tanam: L.filter((l) => l.j === 'tanam').length, gantung: L.filter((l) => l.j === 'gantung').length,
};
Q.titik = Q.sk + Q.skAc + Q.skWh + Q.s1 + Q.s2 + Q.s3 + (Q.tukar - Q.s3) + Q.sconce + Q.l9 + Q.l9t + Q.l5 + Q.uplight + Q.tanam + Q.gantung; // "titik" ala RAB: tiap lampu, stop kontak, saklar

// ---------- panjang kabel & pipa: dari scripts/jaringan-listrik.mjs (sama dengan denah pipa & docs/kebutuhan-pipa-kabel.md) ----------
const JN = hitungJaringan(), JT = JN.tot;
const mLampu = JT.kabel.nym215, mSK = JT.kabel.nym325sk, mAC = JT.kabel.nym325ac, mWH = JT.kabel.nym325wh, mFeeder = JT.kabel.nym34; // sudah +10 % & +0,5 m/titik
const roll = (m) => Math.ceil(m / 100);
const batang = JT.batang20;

// ---------- harga satuan ----------
const H = {
  sk: 75000, skAc: 95000, skWh: 110000, box8: 185000, s1: 35000, s2: 55000, s3: 95000, tukar: 45000, nym315m: 7000, l9: 105000, l9t: 135000, l5: 90000, uplight: 150000, tanam: 275000, gantung: 85000, sconce: 105000, antena: 155000, coax: 220000,
  box6: 150000, mcb: 132500, kwh2200: 3250000, kwh3500: 4300000,
  nym215: 1314000, nym325: 2540000, nym34m: 15000, pipa: 14000, tdus: 3500, aks: 8750, jasa: 40000,
  grounding: 450000, elcb: 450000,
};
const bintang = new Set(['tdus', 'l9t', 'uplight', 'tanam', 'gantung', 'coax', 'tukar', 'nym315m', 'skAc', 'skWh', 'box8', 'box6', 'kwh3500', 'nym325', 'nym34m', 'grounding', 'elcb']); // perkiraan pasar
// coax: panjang JALUR coax + 8 m dari antena di atap ke splitter + turunan ke 2 titik
const mCoax = JT.kabel.coax;
const rows = [
  ['Pasang stop kontak 1 ph 16 A (termasuk ' + Q.skBaru + ' tambahan revisi)', Q.sk, 'bh', 'sk'],
  ['Pasang stop kontak AC 16 A', Q.skAc, 'bh', 'skAc'],
  ['Pasang stop kontak water heater 16 A IP44 (tutup)', Q.skWh, 'bh', 'skWh'],
  ['Pasang sakelar tunggal', Q.s1, 'bh', 's1'],
  ['Pasang sakelar ganda', Q.s2, 'bh', 's2'],
  ['Pasang sakelar triple (teras blk + jemur + tukar tangga)', Q.s3, 'bh', 's3'],
  ['Pasang sakelar tukar (two-way) lampu tangga, lt2 tembok luar', Q.tukar - Q.s3, 'bh', 'tukar'],
  ['Kabel traveller NYM 3×1,5 mm² antar saklar tukar (lt1 pintu belakang ↔ lt2 atas tangga)', 14, 'm', 'nym315m'],
  ['Pasang lampu LED downlight 9 W', Q.l9, 'bh', 'l9'],
  ['Pasang lampu LED downlight tempel (outbow) 9 W — carport', Q.l9t, 'bh', 'l9t'],
  ['Pasang lampu LED downlight 5 W', Q.l5, 'bh', 'l5'],
  ['Pasang lampu LED dinding outdoor 5 W (fasad, taman, pagar)', Q.sconce, 'bh', 'sconce'],
  ['Pasang lampu sorot taman (spike) 5 W IP65 — roster r. jemur, dinding tekstur pagar', Q.uplight, 'bh', 'uplight'],
  ['Pasang lampu sorot tanam lantai 5 W IP67 drive-over — carport sisi gerbang', Q.tanam, 'bh', 'tanam'],
  ['Titik lampu gantung (fitting plafon + kabel; armatur dari furnitur)', Q.gantung, 'titik', 'gantung'],
  ['Pasang stop kontak antena TV (titik coax: bawah TV lt1, bawah meja kerja lt2)', Q.antena, 'bh', 'antena'],
  ['Splitter antena 2 way + kabel coax RG6 (1 antena di atap → splitter plafon lt2 → 2 titik, ±' + Math.round(mCoax) + ' m) \u2014 antena & tiang di luar (±Rp 250–400 rb)', 1, 'ls', 'coax'],
  ['Box MCB 8 group (pengganti 4 group)', 1, 'bh', 'box8'],
  ['MCB 1 fasa 10 A / 16 A (penerangan lt1, lt2; stop kontak lt1, lt2; AC lt1; AC lt2; water heater)', 7, 'bh', 'mcb'],
  ['Kabel NYM 2×1,5 mm² — jalur lampu (' + Math.round(mLampu) + ' m)', roll(mLampu), 'roll', 'nym215'],
  ['Kabel NYM 3×2,5 mm² — stop kontak (' + Math.round(mSK) + ' m) + AC (' + Math.round(mAC) + ' m) + water heater (' + Math.round(mWH) + ' m)', roll(mSK + mAC + mWH), 'roll', 'nym325'],
  ['Kabel NYM 3×4 mm² — kWh meter → box MCB', mFeeder, 'm', 'nym34m'],
  ['Pipa conduit 20 mm Lesso, 2,9 m/btg (' + Math.round(JT.pipa20) + ' m termasuk pipa data/coax 20 mm; rincian di kebutuhan-pipa-kabel.md)', batang, 'batang', 'pipa'],
  ['T-dus (titik lampu, percabangan, atas turunan, data)', JT.tdus, 'bh', 'tdus'],
  ['Aksesori (inbow dos, klem, sok, isolasi, lasdop) per titik', Q.titik, 'titik', 'aks'],
  ['Jasa tukang instalasi per titik', Q.titik, 'titik', 'jasa'],
  ['Grounding: elektroda arde + kabel BC 6 mm² + klem', 1, 'ls', 'grounding'],
  ['kWh meter PLN 2200 VA (pasang baru, SLO)', 1, 'unit', 'kwh2200'],
];
rows.splice(0, rows.length, ...rows.filter(([, q]) => q > 0)); // baris berjumlah 0 (mis. sakelar triple yang kini dipecah jadi 2 kotak) tidak ditulis
const total = rows.reduce((a, [, q, , k]) => a + q * H[k], 0);
// ---------- CCTV (data CAT6 dari JALUR data:true + turunan ke kamera/NVR) ----------
const mData = Math.ceil(JT.kabel.cat6 / 5) * 5;
const HC = { cam: 570000, sw: 486000, cat6: 8000, pipa25: 20000, aks: 250000, jasa: 150000 };
const cctvRows = [
  ['Kamera CCTV IP PoE 4 MP outdoor IP67, IR (mis. TP-Link VIGI C340I 2,8 mm; RTSP/ONVIF)', Q.cctv, 'bh', 'cam'],
  ['Switch PoE 4 port + uplink gigabit (mis. TP-Link TL-SG1005P) — rekaman di mini server CasaOS/Frigate, tanpa NVR', 1, 'unit', 'sw'],
  ['Kabel CAT6 tembaga murni (' + mData + ' m: tiap kamera & router 1 kabel utuh dari switch)', mData, 'm', 'cat6'],
  ['Pipa conduit 25 mm untuk trunk LAN (' + Math.round(JT.pipa25) + ' m; ruas 1–2 kabel ikut pipa 20 mm di bagian B)', JT.batang25, 'batang', 'pipa25'],
  ['Konektor RJ45, junction box kamera, aksesori', 1, 'ls', 'aks'],
  ['Jasa pasang & setting per kamera', Q.cctv, 'titik', 'jasa'],
];
const cctvTotal = cctvRows.reduce((a, [, q, , k]) => a + q * HC[k], 0);
const OP = 0.15, RAB_IX_OP = 23762162.5; // RAB: overhead 5 % + profit 10 % di atas harga satuan
const opsi = [
  ['Upgrade daya ke 3500 VA (selisih dari 2200 VA)', H.kwh3500 - H.kwh2200],
  ['ELCB/RCBO 2P 30 mA untuk grup stop kontak (keamanan)', H.elcb],
];
const RABV3 = [['Instalasi 65 titik (kabel 2 m/titik, pipa, aksesori, jasa)', 5248750], ['Downlight 9 W ×15', 1575000], ['Downlight 5 W ×19', 1710000], ['Sorot outdoor ×3', 315000], ['Sakelar tunggal ×6', 210000], ['Sakelar ganda ×9', 495000], ['Sakelar triple ×1', 95000], ['Stop kontak ×21', 1575000], ['Antena TV', 155000], ['Box MCB ×2', 204000], ['MCB 1 fasa ×4', 530000], ['NYM 2×2,5 ×4 roll', 2300000], ['NYM 2×1,5 ×8 roll', 3000000], ['kWh meter 2200 VA', 3250000]];
const rabTotal = RABV3.reduce((a, [, v]) => a + v, 0);

// ---------- tulis ----------
let md = `# Estimasi Biaya Instalasi Listrik — Rumah Mbak Alfi (revisi 23-11-2026)\n\n`;
md += `Dihitung otomatis oleh \`scripts/rab-listrik.mjs\` dari data model 3D (\`src/layout/elektrik.js\`). Harga satuan mengikuti **RAB V3 bagian IX** untuk item yang sama; item bertanda \\* adalah perkiraan harga pasar (Okt 2026) karena tidak ada di RAB.\n\n`;
md += `## A. Kuantitas\n\n| Item | Jumlah |\n|---|---:|\n`;
md += `| Stop kontak biasa (DED ${Q.sk - Q.skBaru} + revisi ${Q.skBaru}) | ${Q.sk} |\n| Stop kontak AC | ${Q.skAc} |\n| Stop kontak water heater (IP44) | ${Q.skWh} |\n| Sakelar tunggal / ganda / triple / tukar | ${Q.s1} / ${Q.s2} / ${Q.s3} / ${Q.tukar} |\n| Downlight 9 W / 9 W tempel / 5 W | ${Q.l9} / ${Q.l9t} / ${Q.l5} |\n| Lampu dinding outdoor / titik lampu gantung | ${Q.sconce} / ${Q.gantung} |\n| **Titik instalasi (lampu + stop kontak + sakelar)** | **${Q.titik}** (RAB: 65) |\n\n`;
md += `### Panjang jalur (dari geometri model, sebelum +10 %)\n\n| Jalur | Lantai 1 | Lantai 2 | Keterangan |\n|---|---:|---:|---|\n`;
md += `| Jalur lampu (polyline denah + turunan ke sakelar/lampu dinding) | ${r1(JN.lvl.lt1.kabel.lampu)} m | ${r1(JN.lvl.lt2.kabel.lampu)} m | NYM 2×1,5 |\n`;
md += `| Fase bersama lampu (box MCB → semua sakelar) | ${r1(JN.lvl.lt1.kabel.fase)} m | ${r1(JN.lvl.lt2.kabel.fase)} m | NYM 2×1,5, lt2 termasuk riser ${RISER} m |\n`;
md += `| Jalur stop kontak (pohon dari box MCB → T-dus di atas tiap kelompok kotak → turun) | ${r1(JN.lvl.lt1.kabel.sk)} m | ${r1(JN.lvl.lt2.kabel.sk)} m | NYM 3×2,5 |\n`;
md += `| Home-run AC | ${r1(JN.lvl.lt1.kabel.ac)} m | ${r1(JN.lvl.lt2.kabel.ac)} m | NYM 3×2,5 |\n`;
md += `| Home-run water heater | ${r1(JN.lvl.lt1.kabel.wh)} m | ${r1(JN.lvl.lt2.kabel.wh)} m | NYM 3×2,5 |\n`;
md += `| **Kabel dibeli** (+10 % potongan, +0,5 m/titik) | | | NYM 2×1,5 **${Math.round(mLampu)} m** → ${roll(mLampu)} roll; NYM 3×2,5 **${Math.round(mSK + mAC + mWH)} m** → ${roll(mSK + mAC + mWH)} roll |\n`;
md += `| **Pipa conduit 20 mm** (+5 % potongan) | | | **${Math.round(JT.pipa20)} m** → ${batang} batang @2,9 m; pipa 25 mm trunk LAN ${JT.batang25} batang; T-dus ${JT.tdus} |\n\n`;
md += `## B. Rencana anggaran (revisi)\n\n| No | Uraian | Vol | Sat | Harga satuan | Jumlah |\n|---:|---|---:|---|---:|---:|\n`;
rows.forEach(([u, q, sat, k], i) => { md += `| ${i + 1} | ${u}${bintang.has(k) ? ' \\*' : ''} | ${q} | ${sat} | ${RP(H[k])} | ${RP(q * H[k])} |\n`; });
md += `| | **Total (harga satuan, tanpa overhead)** | | | | **${RP(total)}** |\n| | Overhead 5 % & profit 10 % (skema RAB) | | | | ${RP(total * OP)} |\n| | **Total setara RAB** | | | | **${RP(total * (1 + OP))}** |\n\n`;
md += `Opsional (direkomendasikan):\n\n| Uraian | Jumlah |\n|---|---:|\n`;
for (const [u, v] of opsi) md += `| ${u} \\* | ${RP(v)} |\n`;
md += `| **Total dengan opsional** | **${RP(total + opsi.reduce((a, [, v]) => a + v, 0))}** |\n\n`;
md += `## C. CCTV (revisi 23-11-2026, harga Tokopedia Nov 2026)\n\n| No | Uraian | Vol | Sat | Harga satuan | Jumlah |\n|---:|---|---:|---|---:|---:|\n`;
cctvRows.forEach(([u, q, sat, k], i) => { md += `| ${i + 1} | ${u} | ${q} | ${sat} | ${RP(HC[k])} | ${RP(q * HC[k])} |\n`; });
md += `| | **Subtotal CCTV** | | | | **${RP(cctvTotal)}** |\n| | **Total listrik + CCTV (harga satuan)** | | | | **${RP(total + cctvTotal)}** |\n\nStop kontak switch PoE / mini server (lemari bawah tangga) sudah termasuk di bagian B. Kamera IP PoE: listrik & data lewat 1 kabel CAT6, tidak perlu stop kontak di tiap kamera. Pipa data ditanam sekarang sebelum plester, terpisah dari pipa listrik.\n\n`;
md += `## D. Pembanding: RAB V3 bagian IX (listrik saja)\n\n| Uraian | Jumlah |\n|---|---:|\n`;
for (const [u, v] of RABV3) md += `| ${u} | ${RP(v)} |\n`;
md += `| **Total RAB V3 (14 baris listrik, harga satuan)** | **${RP(rabTotal)}** |\n| Total RAB V3 setelah overhead & profit (sub total IX) | ${RP(RAB_IX_OP)} |\n| **Selisih estimasi revisi − RAB V3** (basis harga satuan) | **${RP(total - rabTotal)}** (+${Math.round(((total - rabTotal) / rabTotal) * 100)} %) |\n| Selisih setelah overhead & profit | ${RP(total * (1 + OP) - RAB_IX_OP)} |\n\n`;
md += `## E. Catatan\n\n`;
md += `- RAB memakai kabel 2 inti (NYM 2×2,5 / 2×1,5) tanpa grounding; estimasi ini memakai **NYM 3×2,5 untuk stop kontak & AC plus elektroda arde** sesuai PUIL — itu penyumbang selisih terbesar. Titik ${Q.titik} vs 65 di RAB: ${Q.titik - 12 - 65} titik sudah ada di gambar DED tapi tidak terhitung di RAB (lampu carport, lampu pagar, selisih hitung), 12 titik tambahan revisi.\n`;
md += `- RAB mengalokasikan 12 roll kabel (1.200 m) tapi hanya 32,5 batang pipa (130 m); perhitungan geometri memberi ±${Math.round(mLampu + mSK + mAC + mWH)} m kabel dan ±${Math.round(JT.pipa20)} m pipa — RAB kelebihan kabel, kekurangan pipa.\n`;
md += `- Panjang kabel dihitung dari rute ortogonal di bawah dak/plat (tinggi ${CEIL.lt1} m lt1, ${CEIL.lt2} m lt2) dengan turunan vertikal ke tiap perangkat; jalur stop kontak & fase = pohon terpendek dari box MCB yang menghindari plafon di atas tangga — realisasi tukang bisa ±15 %.\n`;
md += `- Harga RAB "Pasang …" dianggap sudah termasuk material + pemasangan; aksesori dan jasa per titik (Rp ${H.aks.toLocaleString('id-ID')} + Rp ${H.jasa.toLocaleString('id-ID')}) mengikuti angka RAB.\n`;
md += `- Water heater: daya 2200 VA hanya cukup untuk pemanas tangki low-watt (≤ 500 W, mis. 15 L); pemanas instan 2–3,5 kW butuh 3500 VA ke atas. Unit pemanasnya sendiri (±Rp 1,6–2 jt/bh) masuk pekerjaan sanitasi, tidak dihitung di sini.\n`;
md += `- Stop kontak & sakelar: Panasonic seri baru model inbow kotak (1 kotak = 1 stop kontak / 1 sakelar / 2 sakelar; daftar & ID per kotak di \`daftar-kotak.md\`). Harga satuan "Pasang stop kontak / sakelar" masih memakai angka RAB V3; sesuaikan kalau harga kotak Panasonic berbeda.\n`;
md += `- Lampu sudah mengikuti revisi 09-10-2026 (\`daftar-lampu.md\`): 6 lampu taman di tembok batas kiri dan lampu pagar dari DED kini terhitung, carport memakai downlight tempel, 2 titik lampu gantung furnitur. Armatur lampu gantung sendiri tidak termasuk.\n`;
md += `- Harga kabel & pipa mengikuti nota toko 23-11-2026: Eterna NYM 2×1,5 Rp 657.000 / 50 m (→ Rp 1.314.000 per 100 m; RAB V3 menulis Rp 375.000 per roll), pipa conduit Lesso 20 mm Rp 14.000 / btg. NYM 3×2,5 diperkirakan dari NYM 2×2,5 nota (Rp 18.800/m) × 1,35. Rincian pipa, T-dus & kabel vs yang sudah dibeli di \`kebutuhan-pipa-kabel.md\`.\n`;
md += `- Belum termasuk: biaya PLN di luar pasang baru (UJL).\n`;
writeFileSync(join(root, 'docs', 'rab-listrik.md'), md);
console.log(md);
