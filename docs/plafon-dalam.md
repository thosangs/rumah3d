# Plafon dalam rumah & shadowline

Dibuat oleh `scripts/plafon-hitung.mjs` dari `src/layout/plafon-dalam.js` (data yang sama dengan plafon di model 3D, tombol **U**). Tinggi plafon dari lantai jadi (ukuran lapangan 04-12-2026): **lantai 1 3,40 m**, **lantai 2 3,05 m** (rata, termasuk di atas void tangga). Ukuran bersih di muka tembok model SKP. Shadowline di semua pertemuan plafon dengan tembok, **kecuali toilet** (plafon toilet rapat ke tembok). Pintu tidak memutus shadowline: tembok di atas kusen tetap sampai plafon.

| Bidang | Lantai | Luas plafon | Shadowline | Catatan |
|---|---|---:|---:|---|
| Dapur + r. makan + selasar sisi tangga + lorong + r. keluarga | LT1 | 39,1 m² | 29,95 m | satu bidang menerus (dapur terbuka ke selasar); tepi bebas lubang tangga 6,96 m (tanpa tembok, tidak dihitung) |
| KT1 | LT1 | 11,4 m² | 13,51 m |  |
| Toilet lt1 | LT1 | 2,3 m² | – | tanpa shadowline |
| KT2 | LT2 | 11,4 m² | 13,52 m |  |
| KT utama | LT2 | 11,4 m² | 13,51 m |  |
| Selasar + atas void tangga + r. keluarga lt2 | LT2 | 32,8 m² | 26,40 m | satu bidang menerus, plafon rata 3,05 m |
| Toilet kiri (KTU) | LT2 | 2,3 m² | – | tanpa shadowline |
| Toilet kanan | LT2 | 2,3 m² | – | tanpa shadowline |
| **Total** | | **112,9 m²** | **96,89 m** | |

## Kebutuhan batang (1 batang = 3 m)

| | Panjang | Minimum (panjang ÷ 3) | Rencana potong | **Beli** (+cadangan ±10 %) |
|---|---:|---:|---:|---:|
| Shadowline keliling tembok | 96,89 m | 32,3 | 33 batang | **36 batang** |
| + tepi lubang tangga lt1 juga pakai profil yang sama | 103,85 m | 34,6 | 35 batang | 39 batang |

Rencana potong: tiap sisi tembok dipasang dari batang utuh, sisa sambungannya (+1 cm rapikan) diambil dari potongan sisa sisi lain. Dinding kamar 3,38 m = 1 batang + potongan ±38 cm; sisi panjang selasar + r. keluarga lt2 (9,88 m) = 3 batang + potongan, 3 sambungan per sisi. Taruh sambungan di bagian yang tertutup lemari atau dekat sudut. Cadangan untuk salah potong sudut (miring 45°) dan batang cacat.

**Tepi lubang tangga lt1** (6,96 m, sisi selasar + ujung atas tangga) tidak menempel tembok: plafon berhenti di tepi pelat, ditutup sisi tegak gypsum setinggi ±20 cm sampai bawah dak (di 3D sudah digambar). Biasanya diberi list siku / drop ceiling, bukan shadowline; kalau mau seragam pakai profil yang sama, ambil baris kedua.
