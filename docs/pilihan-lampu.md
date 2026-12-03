# Pilihan lampu dalam rumah: terang & warna per ruang

Dibuat oleh `scripts/lampu-terang.mjs` dari titik lampu di `src/layout/elektrik.js` (27 downlight dalam rumah, tanpa lampu gantung). Produk & harga: toko resmi Philips Lighting Indonesia di Tokopedia, harga promo 03-12-2026 (harga normal 2–3×). Multipack Meson Ultra Bright isi 4.

| Produk | Lumen | Lubang plafon | Harga satuan | Multipack isi 4 |
|---|---:|---|---:|---:|
| Eridani DL190B Slim D80 4W | 300 lm | 80 mm (diameter luar) | Rp 24.000 | – |
| Eridani DL190B Slim D100 7W | 570 lm | 100 mm (diameter luar) | Rp 40.000 | – |
| Meson Ultra Bright D80 5.5W | 540 lm | 80 mm (diameter luar) | Rp 88.000 | Rp 255.000 |
| Meson Ultra Bright D100 9W | 980 lm | 100 mm (diameter luar) | Rp 103.600 | Rp 292.875 |
| Meson Ultra Bright D125 13W | 1360 lm | 125 mm (diameter luar) | Rp 122.500 | Rp 343.875 |

Cara hitung: metode lumen, E = Σ lumen × UF × 0.8 / luas lantai, di bidang kerja 0.75 m. UF dari indeks ruang k = luas / ((tinggi plafon − 0.75) × (panjang + lebar)) untuk downlight sorot lebar dengan dinding & plafon terang. Plafon rumah ini tinggi (3,60 m lt1, 3,40 / 3,05 m lt2) dan ruangnya kecil (k < 1), jadi sebagian besar cahaya jatuh ke dinding dulu: lux di lantai rendah walau lumen per m² wajar. Target = SNI 03-6575-2001 (rumah tinggal: kamar & r. keluarga 120–250, dapur & kamar mandi 250; selasar/tangga mengikuti koridor 100). Angka ini perkiraan rata-rata, bukan simulasi titik.

## Pilihan 03-12-2026 (daftar dari pemilik)

| Ruang | Luas | Plafon | Lampu | Lumen | Lux ± | Target SNI | Warna |
|---|---:|---:|---|---:|---:|---:|---|
| LT1 Dapur + meja makan (meja makan hanya kena lampu dapur, 1,3 m) | 11,3 m² | 3,60 m | 1× Meson Ultra Bright 9W P | 980 | **31** ⬇ | 250 | putih 6500K |
| LT1 Sisi tangga + lorong | 7,7 m² | 3,60 m | 2× Eridani Slim D80 4W N | 600 | **24** ⬇ | 100 | natural 4000K |
| LT1 Toilet | 2,0 m² | 3,60 m | 1× Meson Ultra Bright 5.5W P | 540 | **70** ⬇ | 250 | putih 6500K |
| LT1 KT1 | 11,1 m² | 3,60 m | 1× Meson Ultra Bright 9W N | 980 | **31** ⬇ | 120 | natural 4000K |
| LT1 R. keluarga | 16,8 m² | 3,56 m | 6× Eridani Slim D80 4W N + 1× Meson Ultra Bright 9W P | 2.780 | **65** ⬇ | 120 | ⚠️ campur natural 4000K + putih 6500K |
| LT2 KT2 | 11,3 m² | 3,40 m | 1× Meson Ultra Bright 9W N | 980 | **32** ⬇ | 120 | natural 4000K |
| LT2 Selasar | 7,7 m² | 3,40 m | 2× Eridani Slim D80 4W N | 600 | **24** ⬇ | 100 | natural 4000K |
| LT2 Void tangga (dihitung di lantai lt2, anak tangga bawah lebih gelap) | 9,1 m² | 3,05 m | 2× Meson Ultra Bright 9W P | 1.960 | **76** ≈ | 100 | putih 6500K |
| LT2 Toilet kiri (KTU) | 2,0 m² | 3,40 m | 1× Meson Ultra Bright 5.5W P | 540 | **70** ⬇ | 250 | putih 6500K |
| LT2 Toilet kanan | 2,1 m² | 3,40 m | 1× Meson Ultra Bright 5.5W P | 540 | **68** ⬇ | 250 | putih 6500K |
| LT2 KT utama | 11,1 m² | 3,40 m | 1× Meson Ultra Bright 9W N | 980 | **33** ⬇ | 120 | natural 4000K |
| LT2 R. keluarga lt2 | 17,5 m² | 3,25 m | 6× Eridani Slim D80 4W N + 1× Meson Ultra Bright 9W P | 2.780 | **67** ⬇ | 120 | ⚠️ campur natural 4000K + putih 6500K |

N = natural 4000K, P = putih 6500K. ✅ ≥ target, ≈ ≥ 75 % target, ⬇ di bawah.

| Belanja | Jumlah | Beli | Harga | Titik |
|---|---:|---|---:|---|
| Meson Ultra Bright D100 9W putih 6500K | 5 | 1 multipack + 1 satuan | Rp 396.475 | L1-11, L1-21, L2-05, L2-06, L2-13 |
| Eridani DL190B Slim D80 4W natural 4000K | 16 | 16 satuan | Rp 384.000 | L1-13, L1-15, L1-17, L1-18, L1-19, L1-20, L1-22, L1-23, L2-03, L2-04, L2-10, L2-11, L2-12, L2-14, L2-15, L2-16 |
| Meson Ultra Bright D80 5.5W putih 6500K | 3 | 1 multipack (+1 cadangan) | Rp 255.000 | L1-14, L2-07, L2-08 |
| Meson Ultra Bright D100 9W natural 4000K | 3 | 1 multipack (+1 cadangan) | Rp 292.875 | L1-16, L2-02, L2-09 |
| **Total** | **27** | | **Rp 1.328.350** | |

## Saran (semua natural kecuali toilet; titik kecil 7 W; kamar & dapur 13 W)

| Ruang | Luas | Plafon | Lampu | Lumen | Lux ± | Target SNI | Warna |
|---|---:|---:|---|---:|---:|---:|---|
| LT1 Dapur + meja makan (meja makan hanya kena lampu dapur, 1,3 m) | 11,3 m² | 3,60 m | 1× Meson Ultra Bright 13W N | 1.360 | **43** ⬇ | 250 | natural 4000K |
| LT1 Sisi tangga + lorong | 7,7 m² | 3,60 m | 2× Eridani Slim D100 7W N | 1.140 | **45** ⬇ | 100 | natural 4000K |
| LT1 Toilet | 2,0 m² | 3,60 m | 1× Meson Ultra Bright 5.5W P | 540 | **70** ⬇ | 250 | putih 6500K |
| LT1 KT1 | 11,1 m² | 3,60 m | 1× Meson Ultra Bright 13W N | 1.360 | **44** ⬇ | 120 | natural 4000K |
| LT1 R. keluarga | 16,8 m² | 3,56 m | 6× Eridani Slim D100 7W N + 1× Meson Ultra Bright 9W N | 4.400 | **103** ≈ | 120 | natural 4000K |
| LT2 KT2 | 11,3 m² | 3,40 m | 1× Meson Ultra Bright 13W N | 1.360 | **44** ⬇ | 120 | natural 4000K |
| LT2 Selasar | 7,7 m² | 3,40 m | 2× Eridani Slim D100 7W N | 1.140 | **46** ⬇ | 100 | natural 4000K |
| LT2 Void tangga (dihitung di lantai lt2, anak tangga bawah lebih gelap) | 9,1 m² | 3,05 m | 2× Meson Ultra Bright 9W N | 1.960 | **76** ≈ | 100 | natural 4000K |
| LT2 Toilet kiri (KTU) | 2,0 m² | 3,40 m | 1× Meson Ultra Bright 5.5W P | 540 | **70** ⬇ | 250 | putih 6500K |
| LT2 Toilet kanan | 2,1 m² | 3,40 m | 1× Meson Ultra Bright 5.5W P | 540 | **68** ⬇ | 250 | putih 6500K |
| LT2 KT utama | 11,1 m² | 3,40 m | 1× Meson Ultra Bright 13W N | 1.360 | **45** ⬇ | 120 | natural 4000K |
| LT2 R. keluarga lt2 | 17,5 m² | 3,25 m | 6× Eridani Slim D100 7W N + 1× Meson Ultra Bright 9W N | 4.400 | **106** ≈ | 120 | natural 4000K |

N = natural 4000K, P = putih 6500K. ✅ ≥ target, ≈ ≥ 75 % target, ⬇ di bawah.

| Belanja | Jumlah | Beli | Harga | Titik |
|---|---:|---|---:|---|
| Meson Ultra Bright D125 13W natural 4000K | 4 | 1 multipack | Rp 343.875 | L1-11, L1-16, L2-02, L2-09 |
| Eridani DL190B Slim D100 7W natural 4000K | 16 | 16 satuan | Rp 640.000 | L1-13, L1-15, L1-17, L1-18, L1-19, L1-20, L1-22, L1-23, L2-03, L2-04, L2-10, L2-11, L2-12, L2-14, L2-15, L2-16 |
| Meson Ultra Bright D80 5.5W putih 6500K | 3 | 1 multipack (+1 cadangan) | Rp 255.000 | L1-14, L2-07, L2-08 |
| Meson Ultra Bright D100 9W natural 4000K | 4 | 1 multipack | Rp 292.875 | L1-21, L2-05, L2-06, L2-13 |
| **Total** | **27** | | **Rp 1.531.750** | |

## Catatan

- **Warna:** satu ruang terbuka sebaiknya satu suhu warna. R. keluarga lt1, r. keluarga lt2 + selasar + void tangga, dan dapur + sisi tangga saling terlihat; lampu 6500K di tengah lampu 4000K terlihat belang. Toilet berpintu, jadi 6500K di toilet aman.
- **Kamar** dengan satu downlight tetap di bawah SNI walau 13 W (plafon 3,4–3,6 m). Untuk membaca / meja rias pakai lampu meja; menambah titik plafon kedua juga bisa.
- **Meja makan** tanpa lampu gantung hanya kena lampu dapur. Kalau terasa gelap, titik bekas lampu gantung (5,08 / 6,54; nomor L1-12 dikosongkan) bisa diisi downlight 7–9 W.
- **Lubang plafon WPC:** ukur dari lampu yang sudah dibeli (D80/D100/D125 = diameter luar; lubang sedikit lebih kecil) dan jangan kena rangka hollow (tiap ±50 cm).
- Semua lampu di atas IP20: aman di plafon toilet asal tidak kena cipratan shower langsung.
