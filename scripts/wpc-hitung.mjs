#!/usr/bin/env node
// Kebutuhan WPC Duma untuk plafon outdoor (gimbal atap + plafon teras / balkon) dari src/layout/wpc.js, beli per box isi 10.
// Tutup tiang memakai produk wall panel (harga lain) dan celengan tidak dilapis, jadi keduanya tidak dihitung di sini.
// Jalankan: node scripts/wpc-hitung.mjs → docs/wpc-kebutuhan.md
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRODUK, AREA, LIS, AREA_INDOOR } from '../src/layout/wpc.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const POTONG = 0.01; // tambahan per potongan: rapikan ujung / gergaji
const CADANGAN = 0.05; // di atas sisa potong yang sudah dihitung: salah potong, papan cacat, rusak saat pasang
const MIN_SAMBUNG = 1.0; // potongan terpendek untuk menyambung lajur > 5 m (menumpu ≥ 2 rangka, jarak 40–60 cm)
const rp = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const f2 = (n) => n.toFixed(2).replace('.', ',');
const PLAFON = AREA.filter((a) => a.jenis === 'plafon');
const GRUP = { gimbal: (a) => a.id === 'P1', teras: (a) => a.id !== 'P1' };

/** Lajur per bidang: ceil(lintang / lebar efektif), tiap lajur sepanjang bujur. Lajur ≤ 5 m = satu potong utuh;
 *  lajur > 5 m (gimbal, plafon balkon samping) harus disambung di atas rangka. */
function lajurBidang(rects, eff) {
  const tetap = [], panjang = [];
  for (const r of rects) {
    const n = Math.ceil(r.lintang / eff - 1e-9);
    for (let i = 0; i < n; i++) (r.bujur > 5 + 1e-9 ? panjang : tetap).push(r.bujur);
  }
  return { tetap, panjang };
}
/** Rencana potong. Lajur utuh dipaketkan best-fit decreasing ke batang 3 m / 5 m (batang baru 5 m kalau potongan > ambang),
 *  lalu lajur panjang disusun dari sisa potongan ≥ MIN_SAMBUNG dulu, baru batang baru. */
function paket({ tetap, panjang }, ambang, bebas = false, urut = 'desc') { // bebas: susun bata, tiap lajur boleh disambung (potongan ≥ MIN_SAMBUNG), tanpa batas jumlah sambungan
  const bins = [];
  const baru = (p) => { const L = p > 3 + 1e-9 || p > ambang ? 5 : 3; const b = { L, sisa: L }; bins.push(b); return b; };
  for (const len of [...tetap].sort((a, b) => b - a)) {
    const p = len + POTONG;
    let best = null; for (const b of bins) if (b.sisa >= p - 1e-9 && (!best || b.sisa < best.sisa)) best = b;
    (best || baru(p)).sisa -= p;
  }
  let sambungan = 0;
  const antre = urut === 'asli' ? [...panjang] : urut === 'asc' ? [...panjang].sort((a, b) => a - b) : [...panjang].sort((a, b) => b - a);
  for (const len of antre) {
    let rem = len, potong = 0;
    const maks = bebas ? Infinity : Math.ceil(len / (5 - POTONG) - 1e-9) + 1; // paling banyak 1 sambungan lebih dari minimum
    const cukup = (r) => bebas || Math.ceil(r / (5 - POTONG) - 1e-9) <= maks - potong - 1; // sisa lajur masih bisa ditutup
    while (rem > 1e-9) {
      let fit = null; for (const b of bins) if (b.sisa >= rem + POTONG - 1e-9 && (!fit || b.sisa < fit.sisa)) fit = b;
      if (fit) { fit.sisa -= rem + POTONG; rem = 0; break; } // ujung lajur dari sisa yang pas
      let big = null, pakai = 0; // sisa potongan terbesar, ekor lajur tetap ≥ MIN_SAMBUNG
      for (const b of bins) { const u = Math.min(b.sisa - POTONG, rem - MIN_SAMBUNG); if (u >= MIN_SAMBUNG - 1e-9 && u > pakai && cukup(rem - u)) { big = b; pakai = u; } }
      if (big) { big.sisa -= pakai + POTONG; rem -= pakai; sambungan++; potong++; continue; }
      if (rem + POTONG <= 5 + 1e-9) { baru(rem + POTONG).sisa -= rem + POTONG; rem = 0; }
      else { const u = Math.min(5 - POTONG, rem - MIN_SAMBUNG); baru(5).sisa -= u + POTONG; rem -= u; sambungan++; potong++; }
    }
  }
  const n3 = bins.filter((b) => b.L === 3).length, n5 = bins.filter((b) => b.L === 5).length;
  return { n3, n5, sisa: bins.reduce((s, b) => s + b.sisa, 0), sambungan };
}
const luas = (rects) => rects.reduce((s, r) => s + r.lintang * r.bujur, 0);
/** Semua variasi ambang 3 m / 5 m → + cadangan → dibulatkan ke box; ambil yang termurah (seri: box paling sedikit). */
function hitung(k, skenario, filter = () => true, daftar = PLAFON) {
  const P = PRODUK[k];
  const items = daftar.filter(filter);
  const rect = (a) => (skenario === 'hemat' ? a.hemat || a.ukur : skenario === 'memanjang' ? a.memanjang || a.ukur : skenario === 'bata' ? a.ukur : a[skenario]);
  const lj = items.map((a) => lajurBidang(rect(a), P.eff));
  const semua = lj.flatMap((l) => [...l.tetap, ...l.panjang]);
  const lajur = skenario === 'bata' ? { tetap: [], panjang: semua } : { tetap: lj.flatMap((l) => l.tetap), panjang: lj.flatMap((l) => l.panjang) };
  let best = null, semua5 = null;
  for (const [ambang, urut] of [0, 1, 1.5, 2, 2.5, 3].flatMap((a) => (skenario === 'bata' ? ['desc', 'asc', 'asli'] : ['desc']).map((u) => [a, u]))) {
    const r = paket(lajur, ambang, skenario === 'bata', urut);
    const b3 = Math.ceil(Math.ceil(r.n3 * (1 + CADANGAN) - 1e-9) / P.isiBox), b5 = Math.ceil(Math.ceil(r.n5 * (1 + CADANGAN) - 1e-9) / P.isiBox);
    const v = { ...r, b3, b5, box: b3 + b5, harga: (b3 * P.harga[3] + b5 * P.harga[5]) * P.isiBox };
    if (ambang === 0 && (!semua5 || v.harga < semua5.harga)) semua5 = v; // batang baru selalu 5 m
    if (!best || v.harga < best.harga - 1 || (Math.abs(v.harga - best.harga) <= 1 && v.box < best.box)) best = v;
  }
  const L = items.reduce((s, a) => s + luas(rect(a)), 0);
  return { ...best, semua5, luas: L, cadangan: (best.b3 + best.b5) * P.isiBox - best.n3 - best.n5 };
}
const kotak = (r) => [r.b3 && `${r.b3} box 3 m`, r.b5 && `${r.b5} box 5 m`].filter(Boolean).join(' + ');
const btg = (r) => [r.n3 && `${r.n3} × 3 m`, r.n5 && `${r.n5} × 5 m`].filter(Boolean).join(' + ');

let md = `# Kebutuhan plafon WPC Duma (outdoor)\n\n`;
md += `Dihitung otomatis oleh \`scripts/wpc-hitung.mjs\` dari \`src/layout/wpc.js\` (data yang sama dengan lapisan WPC di model 3D, tombol **J**). `;
md += `Ukuran = ukuran lapangan tukang. Harga = daftar harga Duma, **beli per box isi 10 batang**.\n\n`;
md += `Yang dihitung hanya plafon outdoor: gimbal atap dan plafon teras / balkon. Celengan (bentuk L) dan tutup tiang memakai produk wall panel; luasnya ada di bagian *Wall panel* di bawah, box dihitung setelah ada daftar harga wall panel.\n\n`;
md += `Cara hitung:\n\n`;
md += `1. Tiap bidang dibagi lajur selebar **lebar efektif** papan (dibulatkan ke atas; lajur tepi dibelah). Tiap lajur sepanjang bidang + 1 cm rapikan per potong.\n`;
md += `2. **Rencana potong**: lajur ≤ 5 m dipasang utuh tanpa sambungan; potongannya dipaketkan ke batang 3 m / 5 m supaya sisa potong terpakai di bidang lain. `;
md += `Lajur > 5 m (gimbal, plafon balkon samping) memang harus disambung di atas rangka, jadi disusun dari sisa potongan ≥ ${f2(MIN_SAMBUNG)} m dulu, baru batang baru; paling banyak 1 sambungan lebih dari minimum per lajur supaya tidak tambal-sulam.\n`;
md += `3. Ditambah **cadangan ${CADANGAN * 100} %** untuk salah potong / papan cacat, lalu dibulatkan ke atas per box. Sisa batang di box terakhir ikut jadi cadangan.\n`;
md += `4. Dipilih kombinasi box 3 m / 5 m yang termurah.\n\n`;

const BASE = 'm100', hb = hitung(BASE, 'ukur'), totLuas = luas(PLAFON.flatMap((a) => a.ukur));
md += `## Bidang plafon\n\n| No. tukang | Bidang | Ukuran tukang (m) | Luas | Model / DED | Catatan |\n|---|---|---|---|---|---|\n`;
for (const a of PLAFON) md += `| ${a.no} | ${a.nama} | ${a.ukur.map((r) => `${f2(r.lintang)} × ${f2(r.bujur)}`).join(' + ')} | ${f2(luas(a.ukur))} m² | ${a.desain.length ? `${f2(luas(a.desain))} m²` : '–'} | ${a.catatan || ''} |\n`;
md += `| | **Total** | | **${f2(totLuas)} m²** | ${f2(luas(PLAFON.flatMap((a) => a.desain)))} m² | |\n\n`;

md += `## Kebutuhan per produk (beli per box isi 10)\n\n`;
md += `| Produk | Lebar efektif | Harga per m² | **Beli (termurah)** | Terpakai (rencana potong) | Cadangan | **Harga** | Alternatif semua 5 m** | Kalau balkon belakang lt2 = 3,00 m* |\n|---|---|---|---|---|---|---|---|---|\n`;
const ringkas = {};
for (const k of Object.keys(PRODUK)) {
  const P = PRODUK[k], u = hitung(k, 'ukur'), d = hitung(k, 'hemat'); ringkas[k] = { u, d };
  md += `| ${P.nama} | ${f2(P.eff * 100).replace(/0+$/, "").replace(/,$/, "")} cm | ${rp(P.harga[5] / (5 * P.eff))} | **${kotak(u)}** | ${btg(u)} | ${u.cadangan} batang | **${rp(u.harga)}** | ${u.semua5.b3 || u.semua5.b5 !== u.b5 ? `${kotak(u.semua5)}, ${rp(u.semua5.harga)}` : 'sama'} | ${kotak(d)}, ${rp(d.harga)} |\n`;
}
md += `\n\\*\\* Semua batang 5 m: sedikit lebih mahal karena pembulatan box, tapi pesan lebih gampang, sambungan di gimbal / balkon samping lebih sedikit, dan tukang lebih leluasa kalau rencana potong tidak diikuti persis.\n\n`;
md += `\\* Tukang menulis plafon balkon belakang lt2 1,70 × 4,00, padahal teras lt1 tepat di bawahnya 1,70 × 3,00 dan di desain keduanya sama (3,40 × 1,45). Perlu diukur ulang.\n\n`;

md += `## Ukuran tukang vs model 3D\n\n| Bidang | Tukang | Model 3D / DED | Selisih |\n|---|---|---|---|\n`;
for (const a of PLAFON) {
  const u = luas(a.ukur), d = luas(a.desain);
  md += `| ${a.nama} | ${f2(u)} m² | ${f2(d)} m² | ${u - d >= 0 ? '+' : ''}${f2(u - d)} m² |\n`;
}
const dTot = luas(PLAFON.flatMap((a) => a.desain));
md += `| **Total** | **${f2(totLuas)} m²** | **${f2(dTot)} m²** | **+${f2(totLuas - dTot)} m²** |\n\n`;
md += `| Produk | Ukuran tukang | Ukuran model 3D | Selisih |\n|---|---|---|---|\n`;
for (const k of Object.keys(PRODUK)) {
  const u = ringkas[k].u, d = hitung(k, 'desain');
  md += `| ${PRODUK[k].nama} | ${kotak(u)}, ${rp(u.harga)} | ${kotak(d)}, ${rp(d.harga)} | ${u.box - d.box} box, ${rp(u.harga - d.harga)} |\n`;
}
md += `\nSelisih terbesar di gimbal: model 50–60 cm, di lapangan overstek dipanjangkan jadi 1 m (sudah dikonfirmasi).\n\n`;

md += `## Gimbal vs plafon lain (${PRODUK[BASE].nama})\n\n| Bagian | Luas | Batang terpakai | ≈ biaya |\n|---|---|---|---|\n`;
for (const [g, f] of Object.entries(GRUP)) {
  const r = hitung(BASE, 'ukur', f);
  md += `| ${g === 'gimbal' ? 'Gimbal atap' : `Plafon teras, balkon & dak (${PLAFON.filter(f).length} bidang)`} | ${f2(r.luas)} m² | ${btg(r)} | ${rp(Math.round((r.luas / totLuas) * hb.harga / 1000) * 1000)} |\n`;
}
md += `\nBiaya per bagian = bagian luas × total harga ${PRODUK[BASE].nama} (${rp(hb.harga)}), untuk menimbang. Kalau dibeli terpisah, jumlah box bisa beda karena pembulatan box.\n\n`;

// Lis = tepi tiap bidang. Bidang tunggal: 4 sisi. Gimbal (segmen bersambung di sudut): 2 sisi panjang tiap segmen + 2 ujung.
// Potongan lis dipaketkan ke lonjor 3 m / 5 m seperti papan (tepi > 5 m disambung), + cadangan 5 %. Harga per meter lonjor
// 3 m = 5 m untuk semua tipe lis, jadi rencana potongnya sama untuk semua tipe.
const tepi = (a) => a.ukur.length > 1
  ? [...a.ukur.flatMap((r) => [r.bujur, r.bujur]), a.ukur[0].lintang, a.ukur[a.ukur.length - 1].lintang]
  : a.ukur.flatMap((r) => [r.bujur, r.bujur, r.lintang, r.lintang]);
const SAMPING = [['P3', 'P5', 3.50], ['P6', 'P7', 2.10], ['P4', 'P5', 1.30]]; // tepi bersama dua bidang sebidang (dihitung 2×)
const sisiLis = PLAFON.flatMap(tepi), panjangLis = sisiLis.reduce((s, x) => s + x, 0);
let lis = null;
for (const ambang of [0, 1, 1.5, 2, 2.5, 3]) {
  const r = paket({ tetap: sisiLis.filter((x) => x <= 5 + 1e-9), panjang: sisiLis.filter((x) => x > 5 + 1e-9) }, ambang);
  const c3 = Math.ceil(r.n3 * (1 + CADANGAN) - 1e-9), c5 = Math.ceil(r.n5 * (1 + CADANGAN) - 1e-9);
  const meter = c3 * 3 + c5 * 5;
  if (!lis || meter < lis.meter - 1e-9 || (Math.abs(meter - lis.meter) < 1e-9 && c3 + c5 < lis.c3 + lis.c5)) lis = { ...r, c3, c5, meter };
}
const lonjorTxt = [lis.c3 && `${lis.c3} lonjor 3 m`, lis.c5 && `${lis.c5} lonjor 5 m`].filter(Boolean).join(' + ');
const hargaLis = (L) => lis.c3 * L.harga[3] + lis.c5 * L.harga[5];
md += `## Lis (aksesoris, dipesan per lonjor)\n\n`;
md += `Panjang lis = keliling tiap bidang plafon (gimbal: tepi dalam + tepi luar + 2 ujung) = **${f2(panjangLis)} m**; hitungan ${LIS.sumber} ${LIS.panjang} m → cocok. `;
md += `Rencana potong ke lonjor (sisi > 5 m disambung) + cadangan ${CADANGAN * 100} % = **${lonjorTxt}** (${lis.meter} m, sisa potong ${f2(lis.sisa)} m).\n\n`;
md += `| Bidang | Tepi (m) | Panjang |\n|---|---|---|\n`;
for (const a of PLAFON) { const t = tepi(a); md += `| ${a.nama} | ${t.map(f2).join(' + ')} | ${f2(t.reduce((s, x) => s + x, 0))} m |\n`; }
md += `| **Total** | | **${f2(panjangLis)} m** |\n\n`;
md += `| Lis | Untuk | Per meter | ${lonjorTxt} |\n|---|---|---|---|\n`;
for (const L of Object.values(LIS.produk)) md += `| ${L.nama} | ${L.pakai} | ${rp(L.harga[5] / 5)} | **${rp(hargaLis(L))}** |\n`;
const hemLis = SAMPING.reduce((s, [, , l]) => s + 2 * l, 0);
md += `\nTipe lis tergantung detail tukang. Kalau dicampur (mis. siku di tepi bebas, crescent / LS di pertemuan dengan dinding), lonjor dibagi sesuai panjang masing-masing; sisa potong tidak bisa dipakai lintas tipe.\n\n`;
md += `Bidang yang bersebelahan di ketinggian sama (teras depan – dak depan, balkon depan – balkon samping lt2, ujung bawah balkon samping – dak depan) dihitung dua kali di atas. `;
md += `Kalau tukang menyambungnya tanpa lis (atau cukup satu Lis Tengah), kebutuhan berkurang ± ${f2(hemLis)} m (± ${Math.round(hemLis / 5)} lonjor 5 m).\n\n`;

const DINDING = AREA.filter((a) => a.jenis !== 'plafon');
md += `## Wall panel (produk lain, belum dihitung box)\n\n| No. tukang | Bidang | Ukuran (m) | Luas | Model / DED | Catatan |\n|---|---|---|---|---|---|\n`;
for (const a of DINDING) {
  const u = a.ukur.map((r) => f2(r.lintang)).join(' + ') + ` × ${f2(a.ukur[0].bujur)}`;
  md += `| ${a.no} | ${a.nama} | ${u} | ${f2(luas(a.ukur))} m² | ${f2(luas(a.desain))} m² | ${a.catatan || ''} |\n`;
}
md += `| | **Total** | | **${f2(luas(DINDING.flatMap((a) => a.ukur)))} m²** | | |\n\n`;
md += `Lebar tiap muka dihitung lajurnya sendiri (lajur tepi dibelah di sudut). Kirim daftar harga wall panel (lebar efektif, panjang, harga, isi box) untuk menghitung box.\n\n`;

// ---------- opsi plafon indoor dengan WPC (spek sama dengan outdoor) ----------
{
  const IN = AREA_INDOOR, K = 'm100', P = PRODUK[K], LS = LIS.produk.siku21;
  const r = hitung(K, 'ukur', () => true, IN), r150 = hitung('m150', 'ukur', () => true, IN), rm = hitung(K, 'memanjang', () => true, IN), rb = hitung(K, 'bata', () => true, IN);
  const sisi = IN.flatMap((a) => a.lis), mLis = sisi.reduce((s, x) => s + x, 0);
  let li = null;
  for (const ambang of [0, 1, 1.5, 2, 2.5, 3]) {
    const q = paket({ tetap: sisi.filter((x) => x <= 5 + 1e-9), panjang: sisi.filter((x) => x > 5 + 1e-9) }, ambang);
    const c3 = Math.ceil(q.n3 * (1 + CADANGAN) - 1e-9), c5 = Math.ceil(q.n5 * (1 + CADANGAN) - 1e-9), meter = c3 * 3 + c5 * 5;
    if (!li || meter < li.meter - 1e-9 || (Math.abs(meter - li.meter) < 1e-9 && c3 + c5 < li.c3 + li.c5)) li = { ...q, c3, c5, meter };
  }
  const lisTxt = [li.c3 && `${li.c3} lonjor 3 m`, li.c5 && `${li.c5} lonjor 5 m`].filter(Boolean).join(' + ');
  const hLis = li.c3 * LS.harga[3] + li.c5 * LS.harga[5];
  const out = { papan: hb.harga, lis: lis.c3 * LS.harga[3] + lis.c5 * LS.harga[5] };
  const nota = 25000000, faktor = nota / (out.papan + out.lis);
  const L = { lt1: luas(IN.filter((a) => a.lvl === 'lt1').flatMap((a) => a.ukur)), lt2: luas(IN.filter((a) => a.lvl === 'lt2').flatMap((a) => a.ukur)) };
  md += `## Opsi: plafon indoor pakai WPC (spek sama: ${P.nama}, lis ${LS.nama})\n\n`;
  md += `Ukuran bersih tiap ruangan dari model 3D (belum diukur tukang). Semua papan sejajar sumbu x (bentang pendek ruangan, tanpa sambungan); `;
  md += `ruang yang menyambung tanpa tembok (dapur – sisi tangga – ruang keluarga lt1) papannya menerus, jadi tepi itu tanpa lis. Kontrak (V.5) menulis plafon gypsum indoor 117,75 m²; model ${f2(L.lt1 + L.lt2)} m² (lt1 ${f2(L.lt1)}, lt2 ${f2(L.lt2)}; bawah tangga & void lt1 tidak berplafon).\n\n`;
  md += `| Lantai | Ruang | Ukuran (lintang × panjang papan, m) | Luas | Lis (m) | Catatan |\n|---|---|---|---|---|---|\n`;
  for (const a of IN) md += `| ${a.lvl} | ${a.nama} | ${a.ukur.map((q) => `${f2(q.lintang)} × ${f2(q.bujur)}`).join(' + ')} | ${f2(luas(a.ukur))} m² | ${f2(a.lis.reduce((s, x) => s + x, 0))} | ${a.catatan || ''} |\n`;
  md += `| | **Total** | | **${f2(luas(IN.flatMap((a) => a.ukur)))} m²** | **${f2(mLis)} m** | |\n\n`;
  md += `| Barang | Beli | Harga daftar |\n|---|---|---|\n`;
  md += `| ${P.nama}, C2 | **${kotak(r)}** (terpakai ${btg(r)}, cadangan ${r.cadangan} batang) | **${rp(r.harga)}** |\n`;
  md += `| ${LS.nama}, C2 | **${lisTxt}** (${li.meter} m) | **${rp(hLis)}** |\n`;
  md += `| **Total indoor** | | **${rp(r.harga + hLis)}** |\n`;
  md += `| Kalau dapat potongan seperti outdoor (nota ±${rp(nota)} dari daftar ${rp(out.papan + out.lis)} = ×${faktor.toFixed(2).replace('.', ',')}) | | ≈ ${rp(Math.round(((r.harga + hLis) * faktor) / 100000) * 100000)} |\n`;
  md += `| **Opsi susun bata (disarankan)**: semua lajur boleh disambung, sambungan selang-seling ≥ ${f2(MIN_SAMBUNG)} m antar lajur, potongan terpendek ${f2(MIN_SAMBUNG)} m (±${rb.sambungan} sambungan) | **${kotak(rb)}** (terpakai ${btg(rb)}, sisa potong ${f2(rb.sisa)} m) | ${rp(rb.harga)} + lis = **${rp(rb.harga + hLis)}** (≈ ${rp(Math.round(((rb.harga + hLis) * faktor) / 100000) * 100000)} dengan potongan) |\n`;
  md += `| Susun bata, semua batang 5 m (pesan lebih simpel) | ${kotak(rb.semua5)} | ${rp(rb.semua5.harga)} + lis = ${rp(rb.semua5.harga + hLis)} (≈ ${rp(Math.round(((rb.semua5.harga + hLis) * faktor) / 100000) * 100000)}) |\n`;
  md += `| **Opsi hemat: papan memanjang** di r. keluarga lt2 (9,85 m), sisi tangga (5,72 m) & r. keluarga lt1 (4,13 m), sambungan selang-seling di atas rangka (±${rm.sambungan} sambungan) | ${kotak(rm)} (terpakai ${btg(rm)}) | ${rp(rm.harga)} + lis = **${rp(rm.harga + hLis)}** (≈ ${rp(Math.round(((rm.harga + hLis) * faktor) / 100000) * 100000)} dengan potongan) |\n`;
  md += `| Pembanding: ${PRODUK.m150.nama} | ${kotak(r150)} | ${rp(r150.harga + hLis)} (dengan lis) |\n\n`;
  md += `Susun bata: tiap sambungan harus jatuh di atas rangka. Minta tukang pasang rangka melintang arah papan tiap ±50 cm dan potong papan di garis rangka; pemotongan ke garis rangka menambah sisa sedikit, tertutup cadangan ${CADANGAN * 100} % + sisa cadangan box outdoor. Harga per meter batang 3 m dan 5 m sama, jadi banyak batang 3 m tidak menambah biaya.\n\n`;
  md += `Kenapa boros di opsi tanpa sambungan: ruangan rata-rata 3,35 m, jadi tiap lajur makan 1 batang 5 m dan sisa ±1,64 m. Sisa itu hanya sebagian terpakai (lajur toilet 1,6 m, sisi tangga 1,43 m, sisi tegak plafon turun 0,35 m). Opsi memanjang memakai sisa itu sebagai ujung lajur panjang.\n\n`;
  md += `Belum termasuk rangka hollow (±1,1 batang 4 m per m² ≈ ${Math.round(luas(IN.flatMap((a) => a.ukur)) * 1.1)} batang, ±Rp 2,5–3 jt; sudah ada di RAB plafon gypsum sebagai material pemilik), sekrup, dan ongkos pasang (kontrak borongan menulis plafon gypsum, jadi tanyakan ke mandor apakah ganti WPC ada tambahan upah). `;
  md += `Sisa cadangan box outdoor (±${hb.cadangan} batang 5 m) bisa dipakai untuk indoor setelah outdoor selesai. Beli indoor dalam satu pesanan supaya satu batch warna; beda batch dengan outdoor tidak terlalu terlihat karena ruangnya terpisah.\n\n`;
  console.log('INDOOR', f2(luas(IN.flatMap((a) => a.ukur))), 'm2 |', kotak(r), rp(r.harga), btg(r), 'cad', r.cadangan, '| lis', f2(mLis), 'm', lisTxt, rp(hLis), '| total', rp(r.harga + hLis), 'x', faktor.toFixed(3), rp((r.harga + hLis) * faktor), '| m150', kotak(r150), rp(r150.harga));
}

md += `## Belum termasuk\n\n`;
md += `- Rangka hollow galvalum 2×4 / 4×4 (jarak 40–60 cm), sekrup, sealant, ongkos pasang.\n`;
md += `- Warna: ${Object.values(PRODUK).map((P) => `${P.nama.replace('Duma ', '')} ${P.warnaTersedia}`).join('; ')}.\n`;
writeFileSync(join(root, 'docs/wpc-kebutuhan.md'), md);

for (const k of Object.keys(PRODUK)) {
  const { u, d } = ringkas[k];
  console.log(`${PRODUK[k].nama.padEnd(27)} ${kotak(u).padEnd(26)} ${rp(u.harga).padEnd(14)} pakai ${btg(u)} sisa ${u.sisa.toFixed(1)} m sambung ${u.sambungan} cad ${u.cadangan} | hemat ${kotak(d)} ${rp(d.harga)}`);
}
console.log('luas plafon', totLuas.toFixed(2), 'm2', '| lis', panjangLis.toFixed(2), 'm', lonjorTxt, 'sisa', lis.sisa.toFixed(2), 'sambung', lis.sambungan);
