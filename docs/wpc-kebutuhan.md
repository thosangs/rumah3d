# Kebutuhan plafon WPC Duma (outdoor)

Dihitung otomatis oleh `scripts/wpc-hitung.mjs` dari `src/layout/wpc.js` (data yang sama dengan lapisan WPC di model 3D, tombol **J**). Ukuran = ukuran lapangan tukang. Harga = daftar harga Duma, **beli per box isi 10 batang**.

Yang dihitung hanya plafon outdoor: gimbal atap dan plafon teras / balkon. Celengan (bentuk L) dan tutup tiang memakai produk wall panel; luasnya ada di bagian *Wall panel* di bawah, box dihitung setelah ada daftar harga wall panel.

Cara hitung:

1. Tiap bidang dibagi lajur selebar **lebar efektif** papan (dibulatkan ke atas; lajur tepi dibelah). Tiap lajur sepanjang bidang + 1 cm rapikan per potong.
2. **Rencana potong**: lajur ≤ 5 m dipasang utuh tanpa sambungan; potongannya dipaketkan ke batang 3 m / 5 m supaya sisa potong terpakai di bidang lain. Lajur > 5 m (gimbal, plafon balkon samping) memang harus disambung di atas rangka, jadi disusun dari sisa potongan ≥ 1,00 m dulu, baru batang baru; paling banyak 1 sambungan lebih dari minimum per lajur supaya tidak tambal-sulam.
3. Ditambah **cadangan 5 %** untuk salah potong / papan cacat, lalu dibulatkan ke atas per box. Sisa batang di box terakhir ikut jadi cadangan.
4. Dipilih kombinasi box 3 m / 5 m yang termurah.

## Bidang plafon

| No. tukang | Bidang | Ukuran tukang (m) | Luas | Model / DED | Catatan |
|---|---|---|---|---|---|
| 1 | Gimbal atap (plafon bawah lisplang) | 1,00 × 6,90 + 1,00 × 10,20 + 1,00 × 6,90 | 24,00 m² | 13,08 m² | Tukang 1 × 24 m. Model: overstek 50–60 cm, panjang 24,5 m (depan + kiri + belakang). Di lapangan overstek dipanjangkan → pakai ukuran tukang. |
| 2 | Plafon teras belakang lt1 | 3,00 × 1,70 | 5,10 m² | 4,93 m² | Desain sama dengan balkon belakang lt2 di atasnya (3,40 × 1,45). |
| 3 | Plafon teras depan lt1 | 3,50 × 1,45 | 5,08 m² | 5,25 m² |  |
| 5 | Plafon bawah balkon samping lt1 | 1,30 × 6,70 | 8,71 m² | 7,97 m² |  |
| 5 | Plafon dak depan lt1 (di atas kanopi carport) | 8,50 × 0,50 | 4,25 m² | 3,74 m² | Catatan tukang no. 5 "DAK depan" 0,40 × 7,20; ukuran pemilik 0,50 × 8,50 (dipakai). Model: x 1,50–10,00, z 13,56–14,00. Ujung kiri (± 1,4 m) bertumpuk dengan plafon bawah balkon samping. |
| 6 | Plafon balkon depan lt2 | 3,40 × 2,10 | 7,14 m² | 6,83 m² |  |
| 7 | Plafon balkon samping lt2 | 1,30 × 6,30 | 8,19 m² | 8,05 m² |  |
| 9 | Plafon atas jendela renteng lt2 | 2,30 × 0,50 | 1,15 m² | 1,16 m² |  |
| 10 | Plafon balkon belakang lt2 | 4,00 × 1,70 | 6,80 m² | 4,93 m² | Tukang 1,70 × 4,00, padahal teras lt1 tepat di bawahnya ditulis 1,70 × 3,00; di desain keduanya 3,40 × 1,45 → ukur ulang. |
| | **Total** | | **70,42 m²** | 55,94 m² | |

## Kebutuhan per produk (beli per box isi 10)

| Produk | Lebar efektif | Harga per m² | **Beli (termurah)** | Terpakai (rencana potong) | Cadangan | **Harga** | Alternatif semua 5 m** | Kalau balkon belakang lt2 = 3,00 m* |
|---|---|---|---|---|---|---|---|---|
| Duma Modern 50x3 | 15 cm | Rp 393.333 | **11 box 5 m** | 101 × 5 m | 9 batang | **Rp 32.450.000** | sama | 3 box 3 m + 9 box 5 m, Rp 31.860.000 |
| Duma Modern 100 | 10 cm | Rp 283.000 | **16 box 5 m** | 146 × 5 m | 14 batang | **Rp 22.640.000** | sama | 2 box 3 m + 14 box 5 m, Rp 21.508.000 |
| Duma Modern 150 | 15 cm | Rp 314.667 | **11 box 5 m** | 101 × 5 m | 9 batang | **Rp 25.960.000** | sama | 3 box 3 m + 9 box 5 m, Rp 25.488.000 |
| Duma Neo Modern 200 | 19,8 cm | Rp 350.505 | **9 box 5 m** | 81 × 5 m | 9 batang | **Rp 31.230.000** | sama | 1 box 3 m + 8 box 5 m, Rp 29.842.000 |
| Duma Neo Modern Tempo 150 | 15 cm | Rp 400.000 | **11 box 5 m** | 101 × 5 m | 9 batang | **Rp 33.000.000** | sama | 3 box 3 m + 9 box 5 m, Rp 32.400.000 |

\*\* Semua batang 5 m: sedikit lebih mahal karena pembulatan box, tapi pesan lebih gampang, sambungan di gimbal / balkon samping lebih sedikit, dan tukang lebih leluasa kalau rencana potong tidak diikuti persis.

\* Tukang menulis plafon balkon belakang lt2 1,70 × 4,00, padahal teras lt1 tepat di bawahnya 1,70 × 3,00 dan di desain keduanya sama (3,40 × 1,45). Perlu diukur ulang.

## Ukuran tukang vs model 3D

| Bidang | Tukang | Model 3D / DED | Selisih |
|---|---|---|---|
| Gimbal atap (plafon bawah lisplang) | 24,00 m² | 13,08 m² | +10,92 m² |
| Plafon teras belakang lt1 | 5,10 m² | 4,93 m² | +0,17 m² |
| Plafon teras depan lt1 | 5,08 m² | 5,25 m² | -0,17 m² |
| Plafon bawah balkon samping lt1 | 8,71 m² | 7,97 m² | +0,74 m² |
| Plafon dak depan lt1 (di atas kanopi carport) | 4,25 m² | 3,74 m² | +0,51 m² |
| Plafon balkon depan lt2 | 7,14 m² | 6,83 m² | +0,31 m² |
| Plafon balkon samping lt2 | 8,19 m² | 8,05 m² | +0,14 m² |
| Plafon atas jendela renteng lt2 | 1,15 m² | 1,16 m² | -0,01 m² |
| Plafon balkon belakang lt2 | 6,80 m² | 4,93 m² | +1,87 m² |
| **Total** | **70,42 m²** | **55,94 m²** | **+14,47 m²** |

| Produk | Ukuran tukang | Ukuran model 3D | Selisih |
|---|---|---|---|
| Duma Modern 50x3 | 11 box 5 m, Rp 32.450.000 | 9 box 5 m, Rp 26.550.000 | 2 box, Rp 5.900.000 |
| Duma Modern 100 | 16 box 5 m, Rp 22.640.000 | 1 box 3 m + 12 box 5 m, Rp 17.829.000 | 3 box, Rp 4.811.000 |
| Duma Modern 150 | 11 box 5 m, Rp 25.960.000 | 9 box 5 m, Rp 21.240.000 | 2 box, Rp 4.720.000 |
| Duma Neo Modern 200 | 9 box 5 m, Rp 31.230.000 | 7 box 5 m, Rp 24.290.000 | 2 box, Rp 6.940.000 |
| Duma Neo Modern Tempo 150 | 11 box 5 m, Rp 33.000.000 | 9 box 5 m, Rp 27.000.000 | 2 box, Rp 6.000.000 |

Selisih terbesar di gimbal: model 50–60 cm, di lapangan overstek dipanjangkan jadi 1 m (sudah dikonfirmasi).

## Gimbal vs plafon lain (Duma Modern 100)

| Bagian | Luas | Batang terpakai | ≈ biaya |
|---|---|---|---|
| Gimbal atap | 24,00 m² | 7 × 3 m + 45 × 5 m | Rp 7.717.000 |
| Plafon teras, balkon & dak (8 bidang) | 46,41 m² | 97 × 5 m | Rp 14.923.000 |

Biaya per bagian = bagian luas × total harga Duma Modern 100 (Rp 22.640.000), untuk menimbang. Kalau dibeli terpisah, jumlah box bisa beda karena pembulatan box.

## Lis (aksesoris, dipesan per lonjor)

Panjang lis = keliling tiap bidang plafon (gimbal: tepi dalam + tepi luar + 2 ujung) = **146,50 m**; hitungan tukang 145 m → cocok. Rencana potong ke lonjor (sisi > 5 m disambung) + cadangan 5 % = **33 lonjor 5 m** (165 m, sisa potong 7,94 m).

| Bidang | Tepi (m) | Panjang |
|---|---|---|
| Gimbal atap (plafon bawah lisplang) | 6,90 + 6,90 + 10,20 + 10,20 + 6,90 + 6,90 + 1,00 + 1,00 | 50,00 m |
| Plafon teras belakang lt1 | 1,70 + 1,70 + 3,00 + 3,00 | 9,40 m |
| Plafon teras depan lt1 | 1,45 + 1,45 + 3,50 + 3,50 | 9,90 m |
| Plafon bawah balkon samping lt1 | 6,70 + 6,70 + 1,30 + 1,30 | 16,00 m |
| Plafon dak depan lt1 (di atas kanopi carport) | 0,50 + 0,50 + 8,50 + 8,50 | 18,00 m |
| Plafon balkon depan lt2 | 2,10 + 2,10 + 3,40 + 3,40 | 11,00 m |
| Plafon balkon samping lt2 | 6,30 + 6,30 + 1,30 + 1,30 | 15,20 m |
| Plafon atas jendela renteng lt2 | 0,50 + 0,50 + 2,30 + 2,30 | 5,60 m |
| Plafon balkon belakang lt2 | 1,70 + 1,70 + 4,00 + 4,00 | 11,40 m |
| **Total** | | **146,50 m** |

| Lis | Untuk | Per meter | 33 lonjor 5 m |
|---|---|---|---|
| Lis Siku 21 × 21 | tepi / sudut luar plafon | Rp 22.500 | **Rp 3.712.500** |
| Lis Siku 35 × 35 | tepi / sudut luar, lebih lebar | Rp 25.750 | **Rp 4.248.750** |
| Lis Atas (LS) | pertemuan plafon dengan dinding (list profil) | Rp 37.500 | **Rp 6.187.500** |
| Lis Tengah (LT) | penutup sambungan di tengah bidang | Rp 37.500 | **Rp 6.187.500** |
| Lis Crescent | sudut dalam (cekung) | Rp 19.500 | **Rp 3.217.500** |
| Lis Quarter Round | sudut dalam (cembung) | Rp 19.500 | **Rp 3.217.500** |

Tipe lis tergantung detail tukang. Kalau dicampur (mis. siku di tepi bebas, crescent / LS di pertemuan dengan dinding), lonjor dibagi sesuai panjang masing-masing; sisa potong tidak bisa dipakai lintas tipe.

Bidang yang bersebelahan di ketinggian sama (teras depan – dak depan, balkon depan – balkon samping lt2, ujung bawah balkon samping – dak depan) dihitung dua kali di atas. Kalau tukang menyambungnya tanpa lis (atau cukup satu Lis Tengah), kebutuhan berkurang ± 13,80 m (± 3 lonjor 5 m).

## Wall panel (produk lain, belum dihitung box)

| No. tukang | Bidang | Ukuran (m) | Luas | Model / DED | Catatan |
|---|---|---|---|---|---|
| 8 | Wall panel celengan fasad lt2 (bentuk L) | 1,72 + 0,58 × 3,80 | 8,74 m² | 5,55 m² | Tukang menghitung bentuk U ('tinggi 3,30, lebar total 3,80'); yang benar bentuk L = muka depan + sisi kiri, lebar 2,30 × tinggi 3,80 (pemilik, Nov 2026). Pembagian depan / sisi dari model. Model: tinggi tampak 2,50 (3,75 → 6,25); selebihnya kemungkinan menutup pita lantai & pita atap. |
| 4 | Tutup tiang teras depan lt1 (16 × 46) | 0,46 + 0,46 + 0,16 + 0,16 × 3,65 | 4,53 m² | 4,53 m² | Dari muka tanah sampai bawah dak (−0,50 → +3,15), cocok dengan model. |
| 7 | Tutup tiang balkon lt2 (16 × 46) | 0,46 + 0,46 + 0,16 + 0,16 × 3,30 | 4,09 m² | 2,98 m² | Tukang 3,30 = lantai lt2 sampai dak atap; plafon balkon ada di 2,40 → bagian di atas plafon tertutup. |
| | **Total** | | **17,36 m²** | | |

Lebar tiap muka dihitung lajurnya sendiri (lajur tepi dibelah di sudut). Kirim daftar harga wall panel (lebar efektif, panjang, harga, isi box) untuk menghitung box.

## Opsi: plafon indoor pakai WPC (spek sama: Duma Modern 100, lis Lis Siku 21 × 21)

Ukuran bersih tiap ruangan dari model 3D (belum diukur tukang). Semua papan sejajar sumbu x (bentang pendek ruangan, tanpa sambungan); ruang yang menyambung tanpa tembok (dapur – sisi tangga – ruang keluarga lt1) papannya menerus, jadi tepi itu tanpa lis. Kontrak (V.5) menulis plafon gypsum indoor 117,75 m²; model 111,95 m² (lt1 48,74, lt2 63,21; bawah tangga & void lt1 tidak berplafon).

| Lantai | Ruang | Ukuran (lintang × panjang papan, m) | Luas | Lis (m) | Catatan |
|---|---|---|---|---|---|
| lt1 | Dapur + r. makan | 3,35 × 3,35 | 11,22 m² | 10,05 | terbuka ke sisi tangga (x 6,5) |
| lt1 | Toilet lt1 | 1,35 × 1,60 | 2,16 m² | 5,90 |  |
| lt1 | Lorong depan toilet | 1,35 × 1,60 | 2,16 m² | 4,55 | terbuka ke sisi tangga |
| lt1 | Kamar tidur 1 | 3,35 × 3,35 | 11,22 m² | 13,40 |  |
| lt1 | R. makan sisi tangga (x 6,5–8,0) | 5,72 × 1,43 | 8,16 m² | 12,88 | tepi tangga (x 8,0) = tepi bebas, pakai lis |
| lt1 | Ruang keluarga | 4,13 × 3,35 | 13,82 m² | 13,53 | dari tepi lantai lt2 (z 9,3) sampai tembok depan |
| lt2 | Kamar tidur 2 | 3,35 × 3,35 | 11,22 m² | 13,40 |  |
| lt2 | Toilet kiri (KTU) | 1,35 × 1,60 | 2,16 m² | 5,90 |  |
| lt2 | Toilet kanan | 1,35 × 1,60 | 2,16 m² | 5,90 |  |
| lt2 | KT utama | 3,35 × 3,35 | 11,22 m² | 13,40 |  |
| lt2 | Selasar + atas void tangga + r. keluarga lt2 | 9,85 × 3,35 | 33,00 m² | 36,25 | plafon sisi kanan (x ≥ 8,6) turun ke 3,05 m: + lis siku di sudut luar |
| lt2 | Sisi tegak plafon turun lt2 (x 8,6, tinggi 0,35) | 9,85 × 0,35 | 3,45 m² | 0,00 | potongan pendek dari sisa potong |
| | **Total** | | **111,95 m²** | **135,15 m** | |

| Barang | Beli | Harga daftar |
|---|---|---|
| Duma Modern 100, C2 | **30 box 5 m** (terpakai 277 × 5 m, cadangan 23 batang) | **Rp 42.450.000** |
| Lis Siku 21 × 21, C2 | **3 lonjor 3 m + 29 lonjor 5 m** (154 m) | **Rp 3.465.000** |
| **Total indoor** | | **Rp 45.915.000** |
| Kalau dapat potongan seperti outdoor (nota ±Rp 25.000.000 dari daftar Rp 26.352.500 = ×0,95) | | ≈ Rp 43.600.000 |
| **Opsi susun bata (disarankan)**: semua lajur boleh disambung, sambungan selang-seling ≥ 1,00 m antar lajur, potongan terpendek 1,00 m (±272 sambungan) | **33 box 3 m + 5 box 5 m** (terpakai 310 × 3 m + 45 × 5 m, sisa potong 12,53 m) | Rp 35.092.000 + lis = **Rp 38.557.000** (≈ Rp 36.600.000 dengan potongan) |
| Susun bata, semua batang 5 m (pesan lebih simpel) | 26 box 5 m | Rp 36.790.000 + lis = Rp 40.255.000 (≈ Rp 38.200.000) |
| **Opsi hemat: papan memanjang** di r. keluarga lt2 (9,85 m), sisi tangga (5,72 m) & r. keluarga lt1 (4,13 m), sambungan selang-seling di atas rangka (±98 sambungan) | 3 box 3 m + 24 box 5 m (terpakai 26 × 3 m + 227 × 5 m) | Rp 36.507.000 + lis = **Rp 39.972.000** (≈ Rp 37.900.000 dengan potongan) |
| Pembanding: Duma Modern 150 | 20 box 5 m | Rp 50.665.000 (dengan lis) |

Susun bata: tiap sambungan harus jatuh di atas rangka. Minta tukang pasang rangka melintang arah papan tiap ±50 cm dan potong papan di garis rangka; pemotongan ke garis rangka menambah sisa sedikit, tertutup cadangan 5 % + sisa cadangan box outdoor. Harga per meter batang 3 m dan 5 m sama, jadi banyak batang 3 m tidak menambah biaya.

Kenapa boros di opsi tanpa sambungan: ruangan rata-rata 3,35 m, jadi tiap lajur makan 1 batang 5 m dan sisa ±1,64 m. Sisa itu hanya sebagian terpakai (lajur toilet 1,6 m, sisi tangga 1,43 m, sisi tegak plafon turun 0,35 m). Opsi memanjang memakai sisa itu sebagai ujung lajur panjang.

Belum termasuk rangka hollow (±1,1 batang 4 m per m² ≈ 123 batang, ±Rp 2,5–3 jt; sudah ada di RAB plafon gypsum sebagai material pemilik), sekrup, dan ongkos pasang (kontrak borongan menulis plafon gypsum, jadi tanyakan ke mandor apakah ganti WPC ada tambahan upah). Sisa cadangan box outdoor (±14 batang 5 m) bisa dipakai untuk indoor setelah outdoor selesai. Beli indoor dalam satu pesanan supaya satu batch warna; beda batch dengan outdoor tidak terlalu terlihat karena ruangnya terpisah.

## Belum termasuk

- Rangka hollow galvalum 2×4 / 4×4 (jarak 40–60 cm), sekrup, sealant, ongkos pasang.
- Warna: Modern 50x3 B2, BC, BT, WG, C2, BW, E; Modern 100 B2, BC, BT, WG, C2, BW, E; Modern 150 B2, BC, BT, WG, C2, BW, E; Neo Modern 200 BT, C2; Neo Modern Tempo 150 (lihat katalog).
