# Lampu dalam rumah: kebutuhan, SNI, belanja & biaya listrik

Dibuat oleh `scripts/lampu-terang.mjs` dari titik lampu di `src/layout/elektrik.js` (27 downlight dalam rumah, tanpa lampu gantung). Produk & harga: toko resmi Philips Lighting Indonesia di Tokopedia, harga promo 03-12-2026 (harga normal 2–3×); lumen dari deskripsi produk. Multipack Meson Ultra Bright isi 4. Garansi 3 tahun, IP20. Lumen dan warna tiap titik juga dipakai simulator cahaya 3D (tombol K → Lampu dalam rumah), lewat `src/layout/lampu-pilihan.js`.

| Produk | Watt | Lumen | Lumen per watt | Lubang | Warna tersedia | Harga satuan | Multipack isi 4 |
|---|---:|---:|---:|---|---|---:|---:|
| Eridani DL190B Slim D80 4W | 4 W | 300 | 75 lm/W | D80 | 4K, 6.5K | Rp 24.000 | – |
| Eridani DL190B Slim D100 7W | 7 W | 570 | 81 lm/W | D100 | 4K, 6.5K | Rp 40.000 | – |
| Eridani DL190B Slim D125 10W | 10 W | 900 | 90 lm/W | D125 | 4K | Rp 52.000 | – |
| Meson Ultra Bright D80 5.5W | 5,5 W | 540 | 98 lm/W | D80 | 4K, 6.5K | Rp 88.000 | Rp 255.000 |
| Meson Ultra Bright D100 9W | 9 W | 980 | 109 lm/W | D100 | 4K, 6.5K | Rp 103.600 | Rp 292.875 |
| Meson Ultra Bright D125 13W | 13 W | 1.360 | 105 lm/W | D125 | 4K, 6.5K | Rp 122.500 | Rp 343.875 |
| Meson Ultra Bright D150 17W | 17 W | 1.900 | 112 lm/W | D150 | 4K, 6.5K | Rp 144.500 | Rp 393.750 |
| Meson Ultra Bright D200 24W | 24 W | 2.800 | 117 lm/W | D200 | 4K, 6.5K | Rp 205.000 | – |

## 1. Target SNI dan kebutuhan lumen per ruang

Acuan: **SNI 6197:2020** Konservasi energi pada sistem pencahayaan, tabel rumah tinggal. Standar ini memberi dua batas sekaligus: **terang minimum** (lux) dan **daya lampu maksimum** (W/m²) supaya tidak boros. Angkanya lebih rendah dari SNI 03-6575-2001 yang lama (kamar 120–250, dapur & kamar mandi 250), yang dulu dipakai di hitungan pertama. Selasar/lorong ikut baris tangga. Dapur 250 lux berlaku di meja kerja dapur, bukan rata-rata ruang: di plafon 3,6 m, 250 lux rata-rata butuh ±6 downlight 13 W dan melewati batas W/m², jadi caranya lampu kabinet di atas meja kerja + downlight umum untuk ruang makan (100 lux).

Cara hitung: metode lumen, lux = Σ lumen × UF × 0.8 / luas lantai, di bidang kerja 0.75 m. UF dari indeks ruang k = luas / ((tinggi plafon − 0.75) × (panjang + lebar)). Plafon rumah ini tinggi dan ruangnya kecil (k < 1), jadi sebagian besar cahaya jatuh ke dinding dulu. Angka ini perkiraan rata-rata, bukan simulasi titik.

**Pantulan:** plafon dan tembok cat putih bersih, jadi cahaya yang kena dinding sebagian besar dipantulkan lagi ke bawah. Dipakai pantulan plafon 0,8, dinding 0,7 (cat putih baru ±0,8–0,85, dikurangi pintu, jendela, lemari, kabinet), lantai + perabot 0,2. Tabel UF baku untuk 0,7 / 0,5 / 0,2 (dinding warna sedang) dikoreksi dengan model pantulan antar-permukaan (plafon, dinding, bidang kerja; metode flux transfer). Hasilnya lumen yang dibutuhkan 22–25 % lebih kecil daripada ruang berdinding warna sedang (kolom terakhir). Kalau nanti dinding dicat gelap atau tertutup banyak lemari kayu gelap, kebutuhan kembali ke kolom itu.

| Ruang | Fungsi SNI | Luas | Plafon | Target lux | Lumen dibutuhkan | Batas daya | Titik | Lumen per titik | (SNI lama) | (lumen dibutuhkan, dinding warna sedang) |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| LT1 Dapur + meja makan | ruang makan | 11,3 m² | 3,60 m | 100 | 2.410 lm | 4,41 W/m² = 50 W | 1 | 2.410 lm | 250 | 3.170 lm |
| LT1 Selasar sisi tangga | tangga | 7,7 m² | 3,60 m | 100 | 1.900 lm | 5,27 W/m² = 40 W | 2 | 950 lm | 100 | 2.540 lm |
| LT1 Toilet | kamar mandi | 2,0 m² | 3,60 m | 100 | 600 lm | 6,78 W/m² = 14 W | 1 | 600 lm | 250 | 770 lm |
| LT1 KT1 | kamar tidur | 11,1 m² | 3,60 m | 50 | 1.180 lm | 6,35 W/m² = 70 W | 1 | 1.180 lm | 120 | 1.560 lm |
| LT1 R. keluarga | ruang keluarga | 16,8 m² | 3,56 m | 100 | 3.290 lm | 4,41 W/m² = 74 W | 7 | 470 lm | 120 | 4.280 lm |
| LT2 KT2 | kamar tidur | 11,3 m² | 3,40 m | 50 | 1.170 lm | 6,35 W/m² = 72 W | 1 | 1.170 lm | 120 | 1.530 lm |
| LT2 Selasar + void tangga | tangga | 16,8 m² | 3,22 m | 100 | 3.120 lm | 5,27 W/m² = 89 W | 4 | 780 lm | 100 | 4.010 lm |
| LT2 Toilet kiri (KTU) | kamar mandi | 2,0 m² | 3,40 m | 100 | 600 lm | 6,78 W/m² = 14 W | 1 | 600 lm | 250 | 770 lm |
| LT2 Toilet kanan | kamar mandi | 2,1 m² | 3,40 m | 100 | 610 lm | 6,78 W/m² = 14 W | 1 | 610 lm | 250 | 790 lm |
| LT2 KT utama | kamar tidur | 11,1 m² | 3,40 m | 50 | 1.150 lm | 6,35 W/m² = 70 W | 1 | 1.150 lm | 120 | 1.500 lm |
| LT2 R. keluarga lt2 | ruang keluarga | 17,5 m² | 3,25 m | 100 | 3.240 lm | 4,41 W/m² = 77 W | 7 | 460 lm | 120 | 4.160 lm |

## 2. Perbandingan: daftar awal, saran pertama, rekomendasi SNI

Tiap sel: total lumen lampu di ruang itu → lux rata-rata yang dihasilkan. Yang dibandingkan dengan SNI adalah lux (dari lumen); watt hanya untuk cek batas daya.

| Ruang | Target | Lumen dibutuhkan | Daftar awal | Saran pertama | **Rekomendasi SNI** | Daya rekomendasi | Batas daya |
|---|---:|---:|---:|---:|---:|---:|---:|
| LT1 Dapur + meja makan | 100 lux | 2.410 lm | 980 lm → 41 lux ⬇ | 1.360 lm → 57 lux ⬇ | **2.800 lm → 116 lux ✅** | 24 W = 2,12 W/m² | 4,41 W/m² |
| LT1 Selasar sisi tangga | 100 lux | 1.900 lm | 600 lm → 31 lux ⬇ | 1.140 lm → 60 lux ⬇ | **1.960 lm → 103 lux ✅** | 18 W = 2,35 W/m² | 5,27 W/m² |
| LT1 Toilet | 100 lux | 600 lm | 540 lm → 89 lux ⬇ | 540 lm → 89 lux ⬇ | **980 lm → 162 lux ✅** | 9 W = 4,40 W/m² | 6,78 W/m² |
| LT1 KT1 | 50 lux | 1.180 lm | 980 lm → 41 lux ⬇ | 1.360 lm → 58 lux ✅ | **1.360 lm → 58 lux ✅** | 13 W = 1,18 W/m² | 6,35 W/m² |
| LT1 R. keluarga | 100 lux | 3.290 lm | 2.780 lm → 84 lux ⬇ | 4.400 lm → 134 lux ✅ | **3.990 lm → 121 lux ✅** | 49 W = 2,93 W/m² | 4,41 W/m² |
| LT2 KT2 | 50 lux | 1.170 lm | 980 lm → 42 lux ⬇ | 1.360 lm → 58 lux ✅ | **1.360 lm → 58 lux ✅** | 13 W = 1,15 W/m² | 6,35 W/m² |
| LT2 Selasar + void tangga | 100 lux | 3.120 lm | 2.560 lm → 82 lux ⬇ | 3.100 lm → 99 lux ≈ | **3.600 lm → 115 lux ✅** | 40 W = 2,38 W/m² | 5,27 W/m² |
| LT2 Toilet kiri (KTU) | 100 lux | 600 lm | 540 lm → 90 lux ≈ | 540 lm → 90 lux ≈ | **980 lm → 164 lux ✅** | 9 W = 4,40 W/m² | 6,78 W/m² |
| LT2 Toilet kanan | 100 lux | 610 lm | 540 lm → 88 lux ⬇ | 540 lm → 88 lux ⬇ | **980 lm → 160 lux ✅** | 9 W = 4,29 W/m² | 6,78 W/m² |
| LT2 KT utama | 50 lux | 1.150 lm | 980 lm → 43 lux ⬇ | 1.360 lm → 59 lux ✅ | **1.360 lm → 59 lux ✅** | 13 W = 1,18 W/m² | 6,35 W/m² |
| LT2 R. keluarga lt2 | 100 lux | 3.240 lm | 2.780 lm → 86 lux ⬇ | 4.400 lm → 136 lux ✅ | **4.650 lm → 143 lux ✅** | 55 W = 3,14 W/m² | 4,41 W/m² |
| **Total** | | | 14.260 lm, 152,5 W | 20.100 lm, 216,5 W | **24.020 lm, 252 W** | 2,30 W/m² rata-rata | |

✅ memenuhi, ≈ kurang dari 10 %, ⬇ di bawah target. Rekomendasi SNI dipilih otomatis: per ruang, kombinasi produk termurah yang mencapai lux minimum tanpa melewati batas W/m², dengan lampu terbesar paling banyak 2× lumen lampu terkecil di ruang yang sama (supaya merata). Hanya titik yang sudah ada (plafon sudah terpasang). Lampu yang satu tuts saklar dibuat sama persis supaya tidak belang: L1-13 + L1-15 (selasar sisi tangga lt1), L2-03 + L2-04 + L2-10 (selasar lt2 + depan pintu KTU). Dapur dan selasar sisi tangga terbuka satu sama lain tapi saklarnya terpisah, jadi masing-masing dihitung harus cukup terang sendiri.

## 3. Rekomendasi per titik (memenuhi SNI 6197:2020)

27 downlight tanam di titik plafon yang sudah ada. Natural 4000K kecuali toilet (putih 6500K): ruang terbuka yang saling terlihat jadi satu warna. Posisi = titik denah listrik (x / z sama dengan label kuning di 3D, tekan E). "Posisi di ruang" = jarak as lampu ke batas ruang (muka tembok atau tepi bukaan); kiri/kanan dilihat dari jalan, belakang = arah dapur.

| ID | Ruang | x / z (m) | Posisi di ruang | Plafon | Lampu | Watt | Lumen | Warna | Lubang | Daftar awal |
|---|---|---|---|---:|---|---:|---:|---|---|---|
| L1-11 | Dapur | 4,76 / 5,24 | tengah ruang | 3,60 m | Meson Ultra Bright 24W | 24 W | 2.800 | natural 4000K | D200 | 9 W · 980 lm putih |
| L1-13 | Selasar sisi tangga | 7,09 / 5,24 | 0,67 m dari kiri · 1,67 m dari belakang | 3,60 m | Meson Ultra Bright 9W | 9 W | 980 | natural 4000K | D100 | 4 W · 300 lm natural |
| L1-14 | Toilet | 3,87 / 7,74 | tengah ruang | 3,60 m | Meson Ultra Bright 9W | 9 W | 980 | putih 6500K | D100 | 5,5 W · 540 lm putih |
| L1-15 | Selasar sisi tangga | 7,09 / 7,74 | 0,67 m dari kiri · 0,69 m dari depan | 3,60 m | Meson Ultra Bright 9W | 9 W | 980 | natural 4000K | D100 | 4 W · 300 lm natural |
| L1-16 | KT1 | 4,76 / 10,22 | tengah ruang | 3,60 m | Meson Ultra Bright 13W | 13 W | 1.360 | natural 4000K | D125 | 9 W · 980 lm natural |
| L1-17 | R. keluarga | 7,09 / 8,98 | 0,51 m dari kiri · 0,55 m dari belakang | 3,60 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W · 300 lm natural |
| L1-18 | R. keluarga | 9,42 / 8,98 | 0,51 m dari kanan · 0,55 m dari belakang | 3,35 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W · 300 lm natural |
| L1-19 | R. keluarga | 7,09 / 10,94 | 0,51 m dari kiri · tengah panjang | 3,60 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W · 300 lm natural |
| L1-20 | R. keluarga | 9,44 / 10,94 | 0,49 m dari kanan · tengah panjang | 3,60 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W · 300 lm natural |
| L1-21 | R. keluarga | 8,26 / 10,94 | tengah ruang | 3,60 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 9 W · 980 lm putih |
| L1-22 | R. keluarga | 7,09 / 12,94 | 0,51 m dari kiri · 0,49 m dari depan | 3,60 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W · 300 lm natural |
| L1-23 | R. keluarga | 9,44 / 12,94 | 0,49 m dari kanan · 0,49 m dari depan | 3,60 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W · 300 lm natural |
| L2-02 | KT2 | 4,76 / 5,24 | tengah ruang | 3,40 m | Meson Ultra Bright 13W | 13 W | 1.360 | natural 4000K | D125 | 9 W · 980 lm natural |
| L2-03 | Selasar | 7,09 / 4,99 | 0,51 m dari kiri · 1,42 m dari belakang | 3,40 m | Eridani Slim 10W | 10 W | 900 | natural 4000K | D125 | 4 W · 300 lm natural |
| L2-04 | Selasar | 7,09 / 6,98 | 0,51 m dari kiri · 1,45 m dari depan | 3,40 m | Eridani Slim 10W | 10 W | 900 | natural 4000K | D125 | 4 W · 300 lm natural |
| L2-05 | Void tangga | 9,42 / 4,99 | 0,46 m dari kanan · 1,42 m dari belakang | 3,05 m | Eridani Slim 10W | 10 W | 900 | natural 4000K | D125 | 9 W · 980 lm putih |
| L2-06 | Void tangga | 9,42 / 6,98 | 0,46 m dari kanan · 1,45 m dari depan | 3,05 m | Eridani Slim 10W | 10 W | 900 | natural 4000K | D125 | 9 W · 980 lm putih |
| L2-07 | Toilet kiri (KTU) | 3,87 / 7,74 | tengah ruang | 3,40 m | Meson Ultra Bright 9W | 9 W | 980 | putih 6500K | D100 | 5,5 W · 540 lm putih |
| L2-08 | Toilet kanan | 5,66 / 7,74 | tengah ruang | 3,40 m | Meson Ultra Bright 9W | 9 W | 980 | putih 6500K | D100 | 5,5 W · 540 lm putih |
| L2-09 | KT utama | 4,76 / 10,22 | tengah ruang | 3,40 m | Meson Ultra Bright 13W | 13 W | 1.360 | natural 4000K | D125 | 9 W · 980 lm natural |
| L2-10 | R. keluarga lt2 | 7,09 / 8,98 | 0,51 m dari kiri · 0,55 m dari belakang | 3,40 m | Eridani Slim 10W | 10 W | 900 | natural 4000K | D125 | 4 W · 300 lm natural |
| L2-11 | R. keluarga lt2 | 9,42 / 8,98 | 0,46 m dari kanan · 0,55 m dari belakang | 3,05 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W · 300 lm natural |
| L2-12 | R. keluarga lt2 | 7,09 / 10,94 | 0,51 m dari kiri · tengah panjang | 3,40 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W · 300 lm natural |
| L2-13 | R. keluarga lt2 | 8,26 / 10,94 | tengah ruang | 3,40 m | Eridani Slim 10W | 10 W | 900 | natural 4000K | D125 | 9 W · 980 lm putih |
| L2-14 | R. keluarga lt2 | 9,44 / 10,94 | 0,44 m dari kanan · tengah panjang | 3,05 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W · 300 lm natural |
| L2-15 | R. keluarga lt2 | 7,09 / 12,94 | 0,51 m dari kiri · 0,49 m dari depan | 3,40 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W · 300 lm natural |
| L2-16 | R. keluarga lt2 | 9,44 / 12,94 | 0,44 m dari kanan · 0,49 m dari depan | 3,05 m | Eridani Slim 7W | 7 W | 570 | natural 4000K | D100 | 4 W · 300 lm natural |

## 4. Belanja

**Memenuhi SNI 6197:2020 (rekomendasi)**: 27 lampu, 252,0 W, 24.020 lm, **Rp 1.840.950**

| Produk | Warna | Jumlah | Beli | Harga | Untuk |
|---|---|---:|---|---:|---|
| Meson Ultra Bright D200 24W | natural 4000K | 1 | 1 satuan | Rp 205.000 | LT1 Dapur (L1-11) |
| Meson Ultra Bright D125 13W | natural 4000K | 3 | 1 multipack (+1 cadangan) | Rp 343.875 | LT1 KT1 (L1-16); LT2 KT2 (L2-02); LT2 KT utama (L2-09) |
| Eridani DL190B Slim D125 10W | natural 4000K | 6 | 6 satuan | Rp 312.000 | LT2 Selasar ×2 (L2-03, L2-04); LT2 Void tangga ×2 (L2-05, L2-06); LT2 R. keluarga lt2 ×2 (L2-10, L2-13) |
| Meson Ultra Bright D100 9W | natural 4000K | 2 | 2 satuan | Rp 207.200 | LT1 Selasar sisi tangga ×2 (L1-13, L1-15) |
| Meson Ultra Bright D100 9W | putih 6500K | 3 | 1 multipack (+1 cadangan) | Rp 292.875 | LT1 Toilet (L1-14); LT2 Toilet kiri (KTU) (L2-07); LT2 Toilet kanan (L2-08) |
| Eridani DL190B Slim D100 7W | natural 4000K | 12 | 12 satuan | Rp 480.000 | LT1 R. keluarga ×7 (L1-17, L1-18, L1-19, L1-20, L1-21, L1-22, L1-23); LT2 R. keluarga lt2 ×5 (L2-11, L2-12, L2-14, L2-15, L2-16) |

**Saran pertama (titik kecil 7 W, kamar & dapur 13 W)**: 27 lampu, 216,5 W, 20.100 lm, **Rp 1.531.750**

| Produk | Warna | Jumlah | Beli | Harga | Untuk |
|---|---|---:|---|---:|---|
| Meson Ultra Bright D125 13W | natural 4000K | 4 | 1 multipack | Rp 343.875 | LT1 Dapur (L1-11); LT1 KT1 (L1-16); LT2 KT2 (L2-02); LT2 KT utama (L2-09) |
| Meson Ultra Bright D100 9W | natural 4000K | 4 | 1 multipack | Rp 292.875 | LT1 R. keluarga (L1-21); LT2 Void tangga ×2 (L2-05, L2-06); LT2 R. keluarga lt2 (L2-13) |
| Eridani DL190B Slim D100 7W | natural 4000K | 16 | 16 satuan | Rp 640.000 | LT1 Selasar sisi tangga ×2 (L1-13, L1-15); LT1 R. keluarga ×6 (L1-17, L1-18, L1-19, L1-20, L1-22, L1-23); LT2 Selasar ×2 (L2-03, L2-04); LT2 R. keluarga lt2 ×6 (L2-10, L2-11, L2-12, L2-14, L2-15, L2-16) |
| Meson Ultra Bright D80 5.5W | putih 6500K | 3 | 1 multipack (+1 cadangan) | Rp 255.000 | LT1 Toilet (L1-14); LT2 Toilet kiri (KTU) (L2-07); LT2 Toilet kanan (L2-08) |

**Daftar awal pemilik (03-12-2026)**: 27 lampu, 152,5 W, 14.260 lm, **Rp 1.328.350**

| Produk | Warna | Jumlah | Beli | Harga | Untuk |
|---|---|---:|---|---:|---|
| Meson Ultra Bright D100 9W | putih 6500K | 5 | 1 multipack + 1 satuan | Rp 396.475 | LT1 Dapur (L1-11); LT1 R. keluarga (L1-21); LT2 Void tangga ×2 (L2-05, L2-06); LT2 R. keluarga lt2 (L2-13) |
| Meson Ultra Bright D100 9W | natural 4000K | 3 | 1 multipack (+1 cadangan) | Rp 292.875 | LT1 KT1 (L1-16); LT2 KT2 (L2-02); LT2 KT utama (L2-09) |
| Meson Ultra Bright D80 5.5W | putih 6500K | 3 | 1 multipack (+1 cadangan) | Rp 255.000 | LT1 Toilet (L1-14); LT2 Toilet kiri (KTU) (L2-07); LT2 Toilet kanan (L2-08) |
| Eridani DL190B Slim D80 4W | natural 4000K | 16 | 16 satuan | Rp 384.000 | LT1 Selasar sisi tangga ×2 (L1-13, L1-15); LT1 R. keluarga ×6 (L1-17, L1-18, L1-19, L1-20, L1-22, L1-23); LT2 Selasar ×2 (L2-03, L2-04); LT2 R. keluarga lt2 ×6 (L2-10, L2-11, L2-12, L2-14, L2-15, L2-16) |

Belum termasuk lampu kerja dapur (LED strip / lampu bawah kabinet atas, dicolok ke stop kontak dapur; tidak perlu titik plafon baru).

## 5. Konsumsi & biaya listrik (lampu dalam rumah saja)

Tarif PLN rumah tangga 2.200 VA: Rp 1.444,70/kWh (triwulan IV 2026; kalau naik daya ke 3.500 VA: Rp 1.699,53/kWh). Jam nyala = rata-rata per hari kalau semua lampu ruang itu dianggap menyala; aslinya tidak semua nyala bersamaan, jadi angka ini sudah memperhitungkan lampu yang sering mati. 1 bulan = 30 hari.

| Ruang | Jam/hari | Daftar awal | Saran pertama | Rekomendasi SNI | kWh/bulan (SNI) |
|---|---:|---:|---:|---:|---:|
| LT1 Dapur + meja makan | 3 | 9 W | 13 W | 24 W | 2,2 |
| LT1 Selasar sisi tangga | 3 | 8 W | 14 W | 18 W | 1,6 |
| LT1 Toilet | 1 | 5,5 W | 5,5 W | 9 W | 0,3 |
| LT1 KT1 | 3 | 9 W | 13 W | 13 W | 1,2 |
| LT1 R. keluarga | 4 | 33 W | 51 W | 49 W | 5,9 |
| LT2 KT2 | 3 | 9 W | 13 W | 13 W | 1,2 |
| LT2 Selasar + void tangga | 2 | 26 W | 32 W | 40 W | 2,4 |
| LT2 Toilet kiri (KTU) | 1 | 5,5 W | 5,5 W | 9 W | 0,3 |
| LT2 Toilet kanan | 1 | 5,5 W | 5,5 W | 9 W | 0,3 |
| LT2 KT utama | 3 | 9 W | 13 W | 13 W | 1,2 |
| LT2 R. keluarga lt2 | 3 | 33 W | 51 W | 55 W | 5,0 |

| | Daftar awal | Saran pertama | **Rekomendasi SNI** |
|---|---:|---:|---:|
| Total lumen | 14.260 lm | 20.100 lm | **24.020 lm** |
| Daya kalau semua menyala | 152,5 W | 216,5 W | **252 W** |
| kWh per bulan (pola harian di atas) | 12,9 | 19,1 | 21,3 |
| **Biaya per bulan** (2.200 VA) | Rp 18.702 | Rp 27.543 | **Rp 30.815** |
| Biaya per tahun | Rp 224.420 | Rp 330.518 | Rp 369.785 |
| Paling boros: semua nyala 6 jam tiap hari, per bulan | Rp 39.657 | Rp 56.300 | Rp 65.532 |
| Harga beli lampu | Rp 1.328.350 | Rp 1.531.750 | Rp 1.840.950 |

## 6. Lumen atau watt?

Terang ditentukan **lumen**, bukan watt. Lux di SNI = lumen yang sampai ke bidang kerja dibagi luas lantai, jadi semua hitungan di atas memakai lumen dari deskripsi produk. Watt hanya dipakai untuk dua hal: batas daya SNI (W/m²) dan tagihan listrik. Lumen per watt (efikasi) menunjukkan seberapa irit lampunya: Meson Ultra Bright 98–117 lm/W, Eridani 75–90 lm/W (keduanya Philips; Eridani seri murah). Watt rekomendasi tetap naik karena plafon 3,0–3,6 m dan ruangnya kecil: hanya 42–67 % lumen lampu yang sampai ke bidang kerja (UF), sisanya kena dinding dulu.

Kalau dipilih kombinasi dengan watt sekecil mungkin (lebih banyak Meson yang lumen per wattnya tinggi) dan tetap memenuhi SNI:

| | Rekomendasi (termurah) | Watt sekecil mungkin |
|---|---:|---:|
| Total lumen | 24.020 lm | 24.140 lm |
| Daya kalau semua menyala | 252 W | 228 W |
| Biaya listrik per bulan | Rp 30.815 | Rp 27.413 |
| Harga beli lampu | Rp 1.840.950 | Rp 2.192.500 |

Hemat listrik Rp 3.402 per bulan, tapi lampunya Rp 351.550 lebih mahal: balik modal ±9 tahun, lebih lama dari garansi 3 tahun. Bedanya hanya di titik yang di rekomendasi memakai Eridani: Eridani Slim 7W → Meson Ultra Bright 5.5W (L1-17, L1-18, L1-19, L1-20, L1-21, L1-22, L1-23, L2-11, L2-12, L2-14, L2-15, L2-16); Eridani Slim 10W → Meson Ultra Bright 9W (L2-03, L2-04, L2-05, L2-06, L2-10, L2-13). Titik lain sama.

Kalau beli merek atau seri lain, pegang **lumen per titik** di tabel 3 (boleh lebih, jangan kurang), suhu warna, dan diameter lubang; wattnya ikut sendiri. Lumen di kotak lampu murah tanpa merek sering dilebih-lebihkan.

## Catatan

- **Boros atau tidak:** rata-rata 2,3 W/m², di bawah batas SNI 6197 tiap ruang (4,4–6,8 W/m²). Biaya lampu dalam rumah ±Rp 30.815 per bulan, kecil dibanding AC atau water heater.
- **Warna:** satu ruang terbuka sebaiknya satu suhu warna. R. keluarga lt1, r. keluarga lt2 + selasar + void tangga, dan dapur + selasar sisi tangga saling terlihat; lampu 6500K di tengah lampu 4000K terlihat belang. Toilet berpintu, jadi 6500K di toilet aman.
- **Dapur + meja makan** hanya punya 1 titik (L1-11) untuk 11,3 m² berplafon 3,6 m; L1-13 di sebelahnya milik selasar sisi tangga (saklar lain). Maka L1-11 pakai 24 W (D200): ±116 lux. Kalau lubang D200 kena rangka, pakai 17 W (D150): ±79 lux, ±88 lux kalau lampu selasar ikut menyala (di bawah target 100). Meja makan menempel tembok toilet, ±1,3 m dari L1-11.
- **Selasar sisi tangga lt1** (L1-13 dekat pintu belakang, L1-15 dekat r. keluarga) satu tuts di saklar ganda r. makan, jadi dua-duanya Meson Ultra Bright 9W: ±103 lux. Di gambar DED titik L1-13 tertulis "r. makan sisi tangga".
- **Kamar:** SNI 6197 hanya minta 50 lux rata-rata (suasana tidur). Untuk membaca / meja rias tetap pakai lampu meja.
- **Lubang plafon:** D80–D200 = diameter luar lampu; lubang dipotong sedikit lebih kecil sesuai petunjuk di kotak. Lubang yang sudah terlanjur dipotong bisa diperbesar (hole saw), tidak bisa diperkecil. Lubang D150 (17 W) ke atas jangan kena rangka hollow (tiap ±40–60 cm): cek posisi rangka dulu; kalau kena, turun ke D125 (13 W).
- **Sumber angka SNI 6197:2020:** batas W/m² rumah tinggal dari salinan tabel standar (teras 1,08; r. tamu/keluarga/makan 4,41; r. kerja 7,53; kamar tidur 6,35; kamar mandi 6,78; tangga 5,27). Lux minimum kamar tidur 50, r. keluarga 100, kamar mandi 100 dari Matalata, *JAEET* Unand 5(2) 2025, tabel 2; r. makan & tangga 100 dari ringkasan tabel yang sama. Cek tabel asli dari BSN kalau dipakai untuk dokumen resmi.
