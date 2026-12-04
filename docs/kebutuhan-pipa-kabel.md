# Kebutuhan pipa, T-dus & kabel — Rumah Mbak Alfi (23-11-2026)

Dihitung otomatis oleh `scripts/pipa-listrik.mjs` dari data titik & jalur di model 3D (`src/layout/elektrik.js`). Jalurnya digambar di **denah-pipa-lt1.png** dan **denah-pipa-lt2.png**. Pipa = conduit Lesso 20 mm (2,9 m per batang, sesuai yang sudah dibeli).

## Ringkasan: butuh vs sudah dibeli

| Barang | Butuh | Sudah dibeli | Kurang | Taksiran sisa | Keterangan |
|---|---:|---:|---:|---:|---|
| Pipa conduit 20 mm (3/4"), 2,9 m/btg | 156 btg | 20 btg | **136 btg** | Rp 1.904.000 | 429 m + 5 % potongan |
| Pipa conduit 25 mm (1") — trunk kabel LAN (3–5 kabel) | 4 btg | – | **4 btg** | ≈ Rp 80.000 | 10,2 m: lemari bawah tangga → simpang kabel CCTV |
| Sok sambungan pipa 20 mm | 76 pcs | – | **76 pcs** | ≈ Rp 114.000 | ruas yang lebih panjang dari 1 batang, termasuk turunan > 2,9 m |
| T-dus (dos cabang) putih | 95 pcs | 20 pcs | **75 pcs** | Rp 262.500 | 40 titik lampu plafon + 10 percabangan + 41 di atas turunan saklar/stop kontak + 4 LAN/splitter antena |
| Klem pipa 20 mm (jarak ±1 m) | 266 pcs | cek isi | cek | ≈ Rp 79.800 | pipa mendatar di bawah dak/kanopi; pipa tanam di tembok tidak perlu klem. Cek isi per bungkus No. 10 & No. 17/19 |
| Inbow dos kotak (stop kontak/saklar Panasonic) | 55 pcs | – | **55 pcs** | ≈ Rp 220.000 | lihat daftar-kotak.md |
| Dos lampu dinding outdoor (inbow bulat / T-dus di tembok) | 10 pcs | – | **10 pcs** | ≈ Rp 35.000 | 10 lampu dinding |
| Dos sambung tahan air IP65 (lampu sorot taman / tanam) | 3 pcs | – | **3 pcs** | ≈ Rp 75.000 | roster jemur, bak tanaman sisi jalan, carport |
| Junction box kamera CCTV | 4 pcs | – | **4 pcs** | ≈ Rp 140.000 | tempat sambungan RJ45 di belakang kamera |
| Kabel NYM 2×1,5 — lampu (atau NYA 1×1,5 sepasang di pipa) | 323 m | 100 m | **223 m** | Rp 2.930.220 | 50 m NYM 2×1,5 + 50 m pasangan NYA 1×1,5 (hitam + merah/kuning) = 100 m sirkit |
| Kabel NYM 3×2,5 — stop kontak, AC, water heater | 203 m | 100 m | **103 m** | ≈ Rp 2.575.000 | harga ≈ NYM 2×2,5 nota × 1,35. Stop kontak 147 m, AC 30 m, water heater 26 m. Yang sudah dibeli NYM 2×2,5 (tanpa arde) → lihat catatan grounding |
| Kabel NYA 1×2,5 hijau-kuning (arde untuk NYM 2×2,5 yang sudah dibeli) | 100 m | – | **100 m** | ≈ Rp 780.000 | harga ≈ NYA 1×1,5 nota × 1,6. Ditarik di pipa yang sama dengan NYM 2×2,5 |
| Kabel NYM 3×1,5 — traveller saklar tukar tangga | 14 m | – | **14 m** | ≈ Rp 280.000 | saklar pintu belakang lt1 ↔ atas tangga lt2 |
| Kabel NYM 3×4 — kWh meter → box MCB | 5 m | – | **5 m** | ≈ Rp 200.000 |  |
| Kabel LAN CAT6 tembaga murni (bukan CCA) | 95 m | – | **95 m** | ≈ Rp 760.000 | 4 kamera + 1 router, tiap perangkat 1 kabel utuh dari switch PoE |
| Kabel coax RG6 antena TV | 25 m | – | **25 m** | ≈ Rp 125.000 | antena di atap → splitter plafon lt2 → 2 titik |
| **Total taksiran sisa belanja** | | | | **≈ Rp 10.560.520** | harga nota untuk barang yang sama, sisanya (≈) perkiraan pasar |

Belanja 23-11 untuk listrik: Rp 3.493.500 (besi beton Rp 1.310.000 tidak dihitung di sini). Isolasi: Rp 12.000 sudah ada, tambah sesuai kebutuhan. Lasdop/terminal sambungan kabel di T-dus belum dihitung (±2 per T-dus).

## Rincian per lantai

| | Lantai 1 | Lantai 2 | Total |
|---|---:|---:|---:|
| Pipa mendatar listrik (plafon, kanopi, tembok pagar) — m | 158,8 | 97,3 | 256,2 |
| Pipa turun ke kotak saklar / stop kontak / lampu dinding — m | 54,4 | 42,9 | 97,3 |
| Pipa LAN 20 mm — m (lt2 tidak ada kabel LAN) | 22,1 | 0 | 22,1 |
| Pipa coax antena 20 mm — m | 3,9 | 6,4 | 10,3 |
| Pipa naik dari box MCB ke plafon (9 kabel × 1,9 m) — m | 16,7 | | 16,7 |
| Riser lt1 → lt2 (6 pipa × 3.8 m: fase lampu, stop kontak, AC, water heater, traveller) + coax antar lantai — m | 26,4 | | 26,4 |
| **Pipa 20 mm total** | | | **428,9 m → 156 btg** |
| Pipa 25 mm trunk LAN | 10,2 | – | 10,2 m → 4 btg |
| T-dus titik lampu plafon | 21 | 19 | 40 |
| T-dus percabangan jalur lampu | 8 | 2 | 10 |
| T-dus di atas turunan (saklar, stop kontak, AC, water heater, lampu fasad) | 22 | 19 | 41 |
| T-dus cabang LAN / dos splitter antena | 3 | 1 | 4 |
| Inbow dos kotak | 32 | 23 | 55 |
| Jalur kabel lampu (sebelum +10 %) — m | 154,6 | 106,8 | 261,4 |
| Jalur kabel stop kontak + AC + WH (sebelum +10 %) — m | 85,8 | 81,6 | 167,4 |
| Jalur kabel CAT6 (per kamera/router, sebelum +10 %) — m | 82,2 | 0 | 82,2 |

## Cara hitung

- Jalur lampu mengikuti garis di denah listrik (dari DED). Jalur stop kontak dan fase lampu tidak ada di DED: diusulkan sebagai pohon terpendek dari box MCB (KT1, h 1.75 m) ke tiap kelompok kotak, lewat bawah dak, bercabang di T-dus (maks 3 arah mendatar), dan tidak lewat plafon di atas tangga (void lt2, tidak ada dak) — kotak di lemari bawah tangga keluar dulu menyusur tembok kanan. Kotak yang berdampingan di tembok yang sama (≤ 50 cm) memakai **satu pipa turun**; di atasnya ada **T-dus** tempat kabel rangkaian disambung lalu turun ke kotak.
- AC dan water heater: kabel sendiri langsung dari box MCB (grup MCB sendiri). Lantai 2 naik lewat riser di tembok dekat box MCB.
- 1 kabel NYM per pipa 20 mm. Karena itu dari box MCB naik 9 pipa dan riser ke lt2 ada 6 pipa. Kalau di lt2 dipasang box MCB kedua, riser cukup 1 pipa kabel NYM 3×4/3×6 → hemat ±15 m pipa dan kabel.
- T-dus dipasang di tiap titik lampu plafon, di tiap percabangan jalur lampu (termasuk persilangan = T-dus 4 arah), dan di atas tiap turunan ke kotak. Belokan pipa ditekuk pakai per, tidak dihitung elbow.
- Kabel LAN: tiap kamera dan router punya kabel utuh dari switch PoE di lemari bawah tangga (tanpa sambungan), jadi ruas batang berisi 3–5 kabel → pipa 25 mm. Revisi dari hitungan CCTV sebelumnya (57 m): ruas batang dulu terhitung sekali, padahal dilewati beberapa kabel.
- Kabel: +10 % potongan, +0,5 m per titik untuk sambungan di dos. Pipa: +5 % potongan. Ketelitian ±15 % (tinggi plafon per zona diperkirakan; rute nyata tukang bisa beda).

## Catatan untuk tukang

1. **Grounding stop kontak.** NYM 2×2,5 yang sudah dibeli hanya 2 inti (fase + netral), tanpa arde. Tarik **NYA 1×2,5 hijau-kuning** di pipa yang sama untuk arde, terutama untuk mesin cuci, kulkas, pompa, dan water heater. Sisa kebutuhan beli **NYM 3×2,5**.
2. **Warna kabel.** Netral sebaiknya **biru**, arde **hijau-kuning** (PUIL). Kalau NYA hitam dipakai untuk netral, tandai jelas dan konsisten di semua titik.
3. **Isi pipa 20 mm.** Maksimal 1 NYM 3×2,5 atau 2 NYM 2×1,5 per pipa. NYA 1×1,5 bisa ±8 kabel per pipa, jadi untuk turunan saklar (fase masuk–keluar + kabel ke lampu) lebih praktis pakai NYA.
4. **Pipa LAN/antena terpisah dari pipa listrik**, T-dus-nya juga terpisah. Ruas batang LAN pakai pipa 25 mm. Tinggalkan senar penarik di tiap pipa.
5. Turunan dari plafon ke stop kontak rendah (±3,2 m) lebih panjang dari 1 batang (2.9 m): perlu 1 sok.
6. Besi beton (20 btg) di nota tidak termasuk hitungan ini.
