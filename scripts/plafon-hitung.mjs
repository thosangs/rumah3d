// Kebutuhan shadowline plafon dalam rumah → docs/plafon-dalam.md
// Jalankan: node scripts/plafon-hitung.mjs
// Data bidang = src/layout/plafon-dalam.js (sama dengan lapisan plafon 3D, tombol U).
import { writeFileSync } from 'node:fs';
import { PLAFON, TINGGI, SHADOWLINE, sisi, luas } from '../src/layout/plafon-dalam.js';

const B = SHADOWLINE.batang, RAPI = 0.01; // +1 cm per potongan untuk rapikan / potong miring di sudut
const nf = (n, d = 2) => n.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });

/** Rencana potong: tiap sisi tembok dipasang dari batang utuh + 1 potongan sisa; potongan dipaketkan ke batang (first-fit decreasing). */
function potong(runs) {
  const pcs = [];
  for (const L of runs) { let s = L; while (s > B + 1e-9) { pcs.push(B); s -= B; } if (s > 1e-9) pcs.push(Math.min(B, s + RAPI)); }
  pcs.sort((a, b) => b - a);
  const bins = [];
  for (const p of pcs) { const b = bins.find((x) => x.sisa >= p - 1e-9); if (b) { b.sisa -= p; b.isi.push(p); } else bins.push({ sisa: B - p, isi: [p] }); }
  return bins;
}

const baris = PLAFON.map((p) => {
  const ss = sisi(p);
  const s = ss.filter((q) => q.jenis === 's'), b = ss.filter((q) => q.jenis === 'b');
  return { p, A: luas(p), sl: s.reduce((t, q) => t + q.panjang, 0), runs: s.map((q) => q.panjang), bebas: b.reduce((t, q) => t + q.panjang, 0), runsBebas: b.map((q) => q.panjang) };
});
const runs = baris.flatMap((r) => r.runs), runsBebas = baris.flatMap((r) => r.runsBebas);
const total = runs.reduce((a, b) => a + b, 0), totalBebas = runsBebas.reduce((a, b) => a + b, 0);
const n = potong(runs).length, nPlus = potong([...runs, ...runsBebas]).length;
const cadangan = (k) => Math.max(2, Math.round(k * 0.1));

let md = `# Plafon dalam rumah & shadowline\n\n`;
md += `Dibuat oleh \`scripts/plafon-hitung.mjs\` dari \`src/layout/plafon-dalam.js\` (data yang sama dengan plafon di model 3D, tombol **U**). `;
md += `Tinggi plafon dari lantai jadi (ukuran lapangan 04-12-2026): **lantai 1 ${nf(TINGGI.lt1)} m**, **lantai 2 ${nf(TINGGI.lt2)} m** (rata, termasuk di atas void tangga). `;
md += `Ukuran bersih di muka tembok model SKP. Shadowline di semua pertemuan plafon dengan tembok, **kecuali toilet** (plafon toilet rapat ke tembok). `;
md += `Pintu tidak memutus shadowline: tembok di atas kusen tetap sampai plafon.\n\n`;
md += `| Bidang | Lantai | Luas plafon | Shadowline | Catatan |\n|---|---|---:|---:|---|\n`;
for (const r of baris) {
  const ket = [r.p.catatan, r.bebas ? `tepi bebas lubang tangga ${nf(r.bebas)} m (tanpa tembok, tidak dihitung)` : '', /^r/.test(r.p.tepi[0]) && r.p.tepi.every((t) => t === 'r') ? 'tanpa shadowline' : ''].filter(Boolean).join('; ');
  md += `| ${r.p.nama} | ${r.p.lvl.toUpperCase()} | ${nf(r.A, 1)} m² | ${r.sl ? nf(r.sl) + ' m' : '–'} | ${ket} |\n`;
}
md += `| **Total** | | **${nf(baris.reduce((t, r) => t + r.A, 0), 1)} m²** | **${nf(total)} m** | |\n\n`;
md += `## Kebutuhan batang (1 batang = ${nf(B, 0)} m)\n\n`;
md += `| | Panjang | Minimum (panjang ÷ ${nf(B, 0)}) | Rencana potong | **Beli** (+cadangan ±10 %) |\n|---|---:|---:|---:|---:|\n`;
md += `| Shadowline keliling tembok | ${nf(total)} m | ${nf(total / B, 1)} | ${n} batang | **${n + cadangan(n)} batang** |\n`;
md += `| + tepi lubang tangga lt1 juga pakai profil yang sama | ${nf(total + totalBebas)} m | ${nf((total + totalBebas) / B, 1)} | ${nPlus} batang | ${nPlus + cadangan(nPlus)} batang |\n\n`;
md += `Rencana potong: tiap sisi tembok dipasang dari batang utuh, sisa sambungannya (+1 cm rapikan) diambil dari potongan sisa sisi lain. `;
md += `Dinding kamar 3,38 m = 1 batang + potongan ±38 cm; sisi panjang selasar + r. keluarga lt2 (9,88 m) = 3 batang + potongan, 3 sambungan per sisi. Taruh sambungan di bagian yang tertutup lemari atau dekat sudut. `;
md += `Cadangan untuk salah potong sudut (miring 45°) dan batang cacat.\n\n`;
md += `**Tepi lubang tangga lt1** (${nf(totalBebas)} m, sisi selasar + ujung atas tangga) tidak menempel tembok: plafon berhenti di tepi pelat, ditutup sisi tegak gypsum setinggi ±20 cm sampai bawah dak (di 3D sudah digambar). Biasanya diberi list siku / drop ceiling, bukan shadowline; kalau mau seragam pakai profil yang sama, ambil baris kedua.\n`;
writeFileSync(new URL('../docs/plafon-dalam.md', import.meta.url), md);
console.log(`shadowline ${nf(total)} m → ${n} batang (beli ${n + cadangan(n)}); + tepi void ${nf(totalBebas)} m → ${nPlus} batang (beli ${nPlus + cadangan(nPlus)})`);
