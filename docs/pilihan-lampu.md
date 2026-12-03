# Lampu dalam rumah: kebutuhan, SNI, belanja & biaya listrik

Dibuat oleh `scripts/lampu-terang.mjs` dari titik lampu di `src/layout/elektrik.js` (27 downlight dalam rumah, tanpa lampu gantung). Produk & harga: toko resmi Philips Lighting Indonesia di Tokopedia, harga promo 03-12-2026 (harga normal 2–3×); lumen dari deskripsi produk. Multipack Meson Ultra Bright isi 4. Garansi 3 tahun, IP20.

| Produk | Watt | Lumen | Lubang | Warna tersedia | Harga satuan | Multipack isi 4 |
|---|---:|---:|---|---|---:|---:|
| Eridani DL190B Slim D80 4W | 4 W | 300 | D80 | 4K, 6.5K | Rp 24.000 | – |
| Eridani DL190B Slim D100 7W | 7 W | 570 | D100 | 4K, 6.5K | Rp 40.000 | – |
| Eridani DL190B Slim D125 10W | 10 W | 900 | D125 | 4K | Rp 52.000 | – |
| Meson Ultra Bright D80 5.5W | 5,5 W | 540 | D80 | 4K, 6.5K | Rp 88.000 | Rp 255.000 |
| Meson Ultra Bright D100 9W | 9 W | 980 | D100 | 4K, 6.5K | Rp 103.600 | Rp 292.875 |
| Meson Ultra Bright D125 13W | 13 W | 1.360 | D125 | 4K, 6.5K | Rp 122.500 | Rp 343.875 |
| Meson Ultra Bright D150 17W | 17 W | 1.900 | D150 | 4K, 6.5K | Rp 144.500 | Rp 393.750 |
| Meson Ultra Bright D200 24W | 24 W | 2.800 | D200 | 4K, 6.5K | Rp 205.000 | – |

## 1. Target SNI dan kebutuhan lumen per ruang

Acuan: **SNI 6197:2020** Konservasi energi pada sistem pencahayaan, tabel rumah tinggal. Standar ini memberi dua batas sekaligus: **terang minimum** (lux) dan **daya lampu maksimum** (W/m²) supaya tidak boros. Angkanya lebih rendah dari SNI 03-6575-2001 yang lama (kamar 120–250, dapur & kamar mandi 250), yang dulu dipakai di hitungan pertama. Selasar/lorong ikut baris tangga. Dapur 250 lux berlaku di meja kerja dapur, bukan rata-rata ruang: di plafon 3,6 m, 250 lux rata-rata butuh ±6 downlight 13 W dan melewati batas W/m², jadi caranya lampu kabinet di atas meja kerja + downlight umum untuk ruang makan (100 lux).

Cara hitung: metode lumen, lux = Σ lumen × UF × 0.8 / luas lantai, di bidang kerja 0.75 m. UF dari indeks ruang k = luas / ((tinggi plafon − 0.75) × (panjang + lebar)). Plafon rumah ini tinggi dan ruangnya kecil (k < 1), jadi sebagian besar cahaya jatuh ke dinding dulu. Angka ini perkiraan rata-rata, bukan simulasi titik.

| Ruang | Fungsi SNI | Luas | Plafon | Target lux | Lumen dibutuhkan | Batas daya | Titik | Lumen per titik | (SNI lama) |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| LT1 Dapur + meja makan + sisi tangga | ruang makan | 16,6 m² | 3,60 m | 100 | 4.270 lm | 4,41 W/m² = 73 W | 2 | 2.140 lm | 250 |
| LT1 Lorong ke r. keluarga | tangga | 2,4 m² | 3,60 m | 100 | 890 lm | 5,27 W/m² = 12 W | 1 | 890 lm | 100 |
| LT1 Toilet | kamar mandi | 2,0 m² | 3,60 m | 100 | 770 lm | 6,78 W/m² = 14 W | 1 | 770 lm | 250 |
| LT1 KT1 | kamar tidur | 11,1 m² | 3,60 m | 50 | 1.560 lm | 6,35 W/m² = 70 W | 1 | 1.560 lm | 120 |
| LT1 R. keluarga | ruang keluarga | 16,8 m² | 3,56 m | 100 | 4.280 lm | 4,41 W/m² = 74 W | 7 | 610 lm | 120 |
| LT2 KT2 | kamar tidur | 11,3 m² | 3,40 m | 50 | 1.530 lm | 6,35 W/m² = 72 W | 1 | 1.530 lm | 120 |
| LT2 Selasar | tangga | 7,7 m² | 3,40 m | 100 | 2.460 lm | 5,27 W/m² = 40 W | 2 | 1.230 lm | 100 |
| LT2 Void tangga | tangga | 9,1 m² | 3,05 m | 100 | 2.560 lm | 5,27 W/m² = 48 W | 2 | 1.280 lm | 100 |
| LT2 Toilet kiri (KTU) | kamar mandi | 2,0 m² | 3,40 m | 100 | 770 lm | 6,78 W/m² = 14 W | 1 | 770 lm | 250 |
| LT2 Toilet kanan | kamar mandi | 2,1 m² | 3,40 m | 100 | 790 lm | 6,78 W/m² = 14 W | 1 | 790 lm | 250 |
| LT2 KT utama | kamar tidur | 11,1 m² | 3,40 m | 50 | 1.500 lm | 6,35 W/m² = 70 W | 1 | 1.500 lm | 120 |
| LT2 R. keluarga lt2 | ruang keluarga | 17,5 m² | 3,25 m | 100 | 4.160 lm | 4,41 W/m² = 77 W | 7 | 590 lm | 120 |

## 2. Perbandingan: daftar awal, saran pertama, rekomendasi SNI

| Ruang | Target | Daftar awal | Saran pertama | **Rekomendasi SNI** | Daya rekomendasi | Batas daya |
|---|---:|---:|---:|---:|---:|---:|
| LT1 Dapur + meja makan + sisi tangga | 100 lux | 30 ⬇ | 45 ⬇ | **110** ✅ | 2,47 W/m² | 4,41 W/m² |
| LT1 Lorong ke r. keluarga | 100 lux | 34 ⬇ | 64 ⬇ | **101** ✅ | 4,23 W/m² | 5,27 W/m² |
| LT1 Toilet | 100 lux | 70 ⬇ | 70 ⬇ | **127** ✅ | 4,40 W/m² | 6,78 W/m² |
| LT1 KT1 | 50 lux | 31 ⬇ | 44 ⬇ | **61** ✅ | 1,54 W/m² | 6,35 W/m² |
| LT1 R. keluarga | 100 lux | 65 ⬇ | 103 ✅ | **101** ✅ | 3,10 W/m² | 4,41 W/m² |
| LT2 KT2 | 50 lux | 32 ⬇ | 44 ⬇ | **62** ✅ | 1,50 W/m² | 6,35 W/m² |
| LT2 Selasar | 100 lux | 24 ⬇ | 46 ⬇ | **111** ✅ | 3,40 W/m² | 5,27 W/m² |
| LT2 Void tangga | 100 lux | 76 ⬇ | 76 ⬇ | **106** ✅ | 2,85 W/m² | 5,27 W/m² |
| LT2 Toilet kiri (KTU) | 100 lux | 70 ⬇ | 70 ⬇ | **127** ✅ | 4,40 W/m² | 6,78 W/m² |
| LT2 Toilet kanan | 100 lux | 68 ⬇ | 68 ⬇ | **123** ✅ | 4,29 W/m² | 6,78 W/m² |
| LT2 KT utama | 50 lux | 33 ⬇ | 45 ≈ | **63** ✅ | 1,54 W/m² | 6,35 W/m² |
| LT2 R. keluarga lt2 | 100 lux | 67 ⬇ | 106 ✅ | **104** ✅ | 2,97 W/m² | 4,41 W/m² |
| **Total** | | 152,5 W | 216,5 W | **285,0 W** | 2,60 W/m² rata-rata | |

✅ memenuhi, ≈ kurang dari 10 %, ⬇ di bawah target. Rekomendasi SNI dipilih otomatis: per ruang, kombinasi produk termurah yang mencapai lux minimum tanpa melewati batas W/m². Hanya titik yang sudah ada (plafon sudah terpasang); dapur, meja makan, dan sisi tangga dihitung sebagai satu ruang terbuka.

## 3. Rekomendasi per titik (memenuhi SNI 6197:2020)

27 downlight tanam di titik plafon yang sudah ada. Natural 4000K kecuali toilet (putih 6500K): ruang terbuka yang saling terlihat jadi satu warna. Posisi = titik denah listrik (x / z sama dengan label kuning di 3D, tekan E). "Posisi di ruang" = jarak as lampu ke batas ruang (muka tembok atau tepi bukaan); kiri/kanan dilihat dari jalan, belakang = arah dapur.

| ID | Ruang | x / z (m) | Posisi di ruang | Plafon | Lampu | Watt | Lumen | Warna | Lubang | Daftar awal |
|---|---|---|---|---:|---|---:|---:|---|---|---|
| L1-11 | Dapur | 4,76 / 5,24 | tengah ruang | 3,60 m | Meson Ultra Bright 24W | 24 W | 2.800 | natural 4000K | D200 | 9 W putih |
| L1-13 | R. makan (sisi tangga) | 7,09 / 5,24 | 0,67 m dari kiri · tengah panjang | 3,60 m | Meson Ultra Bright 17W | 17 W | 1.900 | natural 4000K | D150 | 4 W natural |
| L1-14 | Toilet | 3,87 / 7,74 | tengah ruang | 3,60 m | Meson Ultra Bright 9W | 9 W | 980 | putih 6500K | D100 | 5,5 W putih |
| L1-15 | Lorong | 7,09 / 7,74 | 0,67 m dari kiri · 0,69 m dari depan | 3,60 m | Eridani Slim 10W | 10 W | 900 | natural 4000K | D125 | 4 W natural |
| L1-16 | KT1 | 4,76 / 10,22 | tengah ruang | 3,60 m | Meson Ultra Bright 17W | 17 W | 1.900 | natural 4000K | D150 | 9 W natural |
| L1-17 | R. keluarga | 7,09 / 8,98 | 0,51 m dari kiri · 0,55 m dari belakang | 3,60 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W natural |
| L1-18 | R. keluarga | 9,42 / 8,98 | 0,51 m dari kanan · 0,55 m dari belakang | 3,35 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W natural |
| L1-19 | R. keluarga | 7,09 / 10,94 | 0,51 m dari kiri · tengah panjang | 3,60 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W natural |
| L1-20 | R. keluarga | 9,44 / 10,94 | 0,49 m dari kanan · tengah panjang | 3,60 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W natural |
| L1-21 | R. keluarga | 8,26 / 10,94 | tengah ruang | 3,60 m | Eridani Slim 10W | 10 W | 900 | natural 4000K | D125 | 9 W putih |
| L1-22 | R. keluarga | 7,09 / 12,94 | 0,51 m dari kiri · 0,49 m dari depan | 3,60 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W natural |
| L1-23 | R. keluarga | 9,44 / 12,94 | 0,49 m dari kanan · 0,49 m dari depan | 3,60 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W natural |
| L2-02 | KT2 | 4,76 / 5,24 | tengah ruang | 3,40 m | Meson Ultra Bright 17W | 17 W | 1.900 | natural 4000K | D150 | 9 W natural |
| L2-03 | Selasar | 7,09 / 4,99 | 0,51 m dari kiri · 1,42 m dari belakang | 3,40 m | Meson Ultra Bright 13W | 13 W | 1.360 | natural 4000K | D125 | 4 W natural |
| L2-04 | Selasar | 7,09 / 6,98 | 0,51 m dari kiri · 1,45 m dari depan | 3,40 m | Meson Ultra Bright 13W | 13 W | 1.360 | natural 4000K | D125 | 4 W natural |
| L2-05 | Void tangga | 9,42 / 4,99 | 0,46 m dari kanan · 1,42 m dari belakang | 3,05 m | Meson Ultra Bright 13W | 13 W | 1.360 | natural 4000K | D125 | 9 W putih |
| L2-06 | Void tangga | 9,42 / 6,98 | 0,46 m dari kanan · 1,45 m dari depan | 3,05 m | Meson Ultra Bright 13W | 13 W | 1.360 | natural 4000K | D125 | 9 W putih |
| L2-07 | Toilet kiri (KTU) | 3,87 / 7,74 | tengah ruang | 3,40 m | Meson Ultra Bright 9W | 9 W | 980 | putih 6500K | D100 | 5,5 W putih |
| L2-08 | Toilet kanan | 5,66 / 7,74 | tengah ruang | 3,40 m | Meson Ultra Bright 9W | 9 W | 980 | putih 6500K | D100 | 5,5 W putih |
| L2-09 | KT utama | 4,76 / 10,22 | tengah ruang | 3,40 m | Meson Ultra Bright 17W | 17 W | 1.900 | natural 4000K | D150 | 9 W natural |
| L2-10 | R. keluarga lt2 | 7,09 / 8,98 | 0,51 m dari kiri · 0,55 m dari belakang | 3,40 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W natural |
| L2-11 | R. keluarga lt2 | 9,42 / 8,98 | 0,46 m dari kanan · 0,55 m dari belakang | 3,05 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W natural |
| L2-12 | R. keluarga lt2 | 7,09 / 10,94 | 0,51 m dari kiri · tengah panjang | 3,40 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W natural |
| L2-13 | R. keluarga lt2 | 8,26 / 10,94 | tengah ruang | 3,40 m | Eridani Slim 10W | 10 W | 900 | natural 4000K | D125 | 9 W putih |
| L2-14 | R. keluarga lt2 | 9,44 / 10,94 | 0,44 m dari kanan · tengah panjang | 3,05 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W natural |
| L2-15 | R. keluarga lt2 | 7,09 / 12,94 | 0,51 m dari kiri · 0,49 m dari depan | 3,40 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W natural |
| L2-16 | R. keluarga lt2 | 9,44 / 12,94 | 0,44 m dari kanan · 0,49 m dari depan | 3,05 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W natural |

## 4. Belanja

**Memenuhi SNI 6197:2020 (rekomendasi)**: 27 lampu, 285,0 W, 28.320 lm, **Rp 1.871.500**

| Produk | Warna | Jumlah | Beli | Harga | Titik |
|---|---|---:|---|---:|---|
| Meson Ultra Bright D200 24W | natural 4000K | 1 | 1 satuan | Rp 205.000 | L1-11 |
| Meson Ultra Bright D150 17W | natural 4000K | 4 | 1 multipack | Rp 393.750 | L1-13, L1-16, L2-02, L2-09 |
| Meson Ultra Bright D125 13W | natural 4000K | 4 | 1 multipack | Rp 343.875 | L2-03, L2-04, L2-05, L2-06 |
| Eridani DL190B Slim D125 10W | natural 4000K | 3 | 3 satuan | Rp 156.000 | L1-15, L1-21, L2-13 |
| Meson Ultra Bright D100 9W | putih 6500K | 3 | 1 multipack (+1 cadangan) | Rp 292.875 | L1-14, L2-07, L2-08 |
| Eridani DL190B Slim D100 7W | natural 4000K | 12 | 12 satuan | Rp 480.000 | L1-17, L1-18, L1-19, L1-20, L1-22, L1-23, L2-10, L2-11, L2-12, L2-14, L2-15, L2-16 |

**Saran pertama (titik kecil 7 W, kamar & dapur 13 W)**: 27 lampu, 216,5 W, 20.100 lm, **Rp 1.531.750**

| Produk | Warna | Jumlah | Beli | Harga | Titik |
|---|---|---:|---|---:|---|
| Meson Ultra Bright D125 13W | natural 4000K | 4 | 1 multipack | Rp 343.875 | L1-11, L1-16, L2-02, L2-09 |
| Meson Ultra Bright D100 9W | natural 4000K | 4 | 1 multipack | Rp 292.875 | L1-21, L2-05, L2-06, L2-13 |
| Eridani DL190B Slim D100 7W | natural 4000K | 16 | 16 satuan | Rp 640.000 | L1-13, L1-15, L1-17, L1-18, L1-19, L1-20, L1-22, L1-23, L2-03, L2-04, L2-10, L2-11, L2-12, L2-14, L2-15, L2-16 |
| Meson Ultra Bright D80 5.5W | putih 6500K | 3 | 1 multipack (+1 cadangan) | Rp 255.000 | L1-14, L2-07, L2-08 |

**Daftar awal pemilik (03-12-2026)**: 27 lampu, 152,5 W, 14.260 lm, **Rp 1.328.350**

| Produk | Warna | Jumlah | Beli | Harga | Titik |
|---|---|---:|---|---:|---|
| Meson Ultra Bright D100 9W | putih 6500K | 5 | 1 multipack + 1 satuan | Rp 396.475 | L1-11, L1-21, L2-05, L2-06, L2-13 |
| Meson Ultra Bright D100 9W | natural 4000K | 3 | 1 multipack (+1 cadangan) | Rp 292.875 | L1-16, L2-02, L2-09 |
| Meson Ultra Bright D80 5.5W | putih 6500K | 3 | 1 multipack (+1 cadangan) | Rp 255.000 | L1-14, L2-07, L2-08 |
| Eridani DL190B Slim D80 4W | natural 4000K | 16 | 16 satuan | Rp 384.000 | L1-13, L1-15, L1-17, L1-18, L1-19, L1-20, L1-22, L1-23, L2-03, L2-04, L2-10, L2-11, L2-12, L2-14, L2-15, L2-16 |

Belum termasuk lampu kerja dapur (LED strip / lampu bawah kabinet atas, dicolok ke stop kontak dapur; tidak perlu titik plafon baru).

## 5. Konsumsi & biaya listrik (lampu dalam rumah saja)

Tarif PLN rumah tangga 2.200 VA: Rp 1.444,70/kWh (triwulan IV 2026; kalau naik daya ke 3.500 VA: Rp 1.699,53/kWh). Jam nyala = rata-rata per hari kalau semua lampu ruang itu dianggap menyala; aslinya tidak semua nyala bersamaan, jadi angka ini sudah memperhitungkan lampu yang sering mati. 1 bulan = 30 hari.

| Ruang | Jam/hari | Daftar awal | Saran pertama | Rekomendasi SNI | kWh/bulan (SNI) |
|---|---:|---:|---:|---:|---:|
| LT1 Dapur + meja makan + sisi tangga | 3 | 13 W | 20 W | 41 W | 3,7 |
| LT1 Lorong ke r. keluarga | 3 | 4 W | 7 W | 10 W | 0,9 |
| LT1 Toilet | 1 | 5,5 W | 5,5 W | 9 W | 0,3 |
| LT1 KT1 | 3 | 9 W | 13 W | 17 W | 1,5 |
| LT1 R. keluarga | 4 | 33 W | 51 W | 52 W | 6,2 |
| LT2 KT2 | 3 | 9 W | 13 W | 17 W | 1,5 |
| LT2 Selasar | 2 | 8 W | 14 W | 26 W | 1,6 |
| LT2 Void tangga | 2 | 18 W | 18 W | 26 W | 1,6 |
| LT2 Toilet kiri (KTU) | 1 | 5,5 W | 5,5 W | 9 W | 0,3 |
| LT2 Toilet kanan | 1 | 5,5 W | 5,5 W | 9 W | 0,3 |
| LT2 KT utama | 3 | 9 W | 13 W | 17 W | 1,5 |
| LT2 R. keluarga lt2 | 3 | 33 W | 51 W | 52 W | 4,7 |

| | Daftar awal | Saran pertama | **Rekomendasi SNI** |
|---|---:|---:|---:|
| Daya kalau semua menyala | 152,5 W | 216,5 W | **285 W** |
| kWh per bulan (pola harian di atas) | 12,9 | 19,1 | 24,0 |
| **Biaya per bulan** (2.200 VA) | Rp 18.702 | Rp 27.543 | **Rp 34.716** |
| Biaya per tahun | Rp 224.420 | Rp 330.518 | Rp 416.594 |
| Paling boros: semua nyala 6 jam tiap hari, per bulan | Rp 39.657 | Rp 56.300 | Rp 74.113 |
| Harga beli lampu | Rp 1.328.350 | Rp 1.531.750 | Rp 1.871.500 |

## Catatan

- **Boros atau tidak:** rata-rata 2,6 W/m², di bawah batas SNI 6197 tiap ruang (4,4–6,8 W/m²). Biaya lampu dalam rumah ±Rp 34.716 per bulan, kecil dibanding AC atau water heater.
- **Warna:** satu ruang terbuka sebaiknya satu suhu warna. R. keluarga lt1, r. keluarga lt2 + selasar + void tangga, dan dapur + sisi tangga saling terlihat; lampu 6500K di tengah lampu 4000K terlihat belang. Toilet berpintu, jadi 6500K di toilet aman.
- **Dapur + meja makan** hanya punya 2 titik (L1-11 tengah dapur, L1-13 sisi tangga) untuk 16,6 m² berplafon 3,6 m, jadi L1-11 butuh lampu 24 W (D200). Kalau lubang D200 kena rangka, pakai 17 W di kedua titik: ±89 lux (kurang 11 % dari 100). Meja makan menempel tembok toilet, ±1,3 m dari L1-11.
- **Kamar:** SNI 6197 hanya minta 50 lux rata-rata (suasana tidur). Untuk membaca / meja rias tetap pakai lampu meja.
- **Lubang plafon:** D80–D200 = diameter luar lampu; lubang dipotong sedikit lebih kecil sesuai petunjuk di kotak. Lubang yang sudah terlanjur dipotong bisa diperbesar (hole saw), tidak bisa diperkecil. Lubang D150 (17 W) & D200 (24 W) jangan kena rangka hollow (tiap ±40–60 cm): cek posisi rangka dulu; kalau kena, turun ke D125 (13 W).
- **Sumber angka SNI 6197:2020:** batas W/m² rumah tinggal dari salinan tabel standar (teras 1,08; r. tamu/keluarga/makan 4,41; r. kerja 7,53; kamar tidur 6,35; kamar mandi 6,78; tangga 5,27). Lux minimum kamar tidur 50, r. keluarga 100, kamar mandi 100 dari Matalata, *JAEET* Unand 5(2) 2025, tabel 2; r. makan & tangga 100 dari ringkasan tabel yang sama. Cek tabel asli dari BSN kalau dipakai untuk dokumen resmi.
