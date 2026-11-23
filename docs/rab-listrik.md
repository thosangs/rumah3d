# Estimasi Biaya Instalasi Listrik — Rumah Mbak Alfi (revisi 23-11-2026)

Dihitung otomatis oleh `scripts/rab-listrik.mjs` dari data model 3D (`src/layout/elektrik.js`). Harga satuan mengikuti **RAB V3 bagian IX** untuk item yang sama; item bertanda \* adalah perkiraan harga pasar (Okt 2026) karena tidak ada di RAB.

## A. Kuantitas

| Item | Jumlah |
|---|---:|
| Stop kontak biasa (DED 21 + revisi 11) | 32 |
| Stop kontak AC | 3 |
| Stop kontak water heater (IP44) | 2 |
| Sakelar tunggal / ganda / triple / tukar | 5 / 9 / 0 / 2 |
| Downlight 9 W / 9 W tempel / 5 W | 15 / 4 / 20 |
| Lampu dinding outdoor / titik lampu gantung | 10 / 2 |
| **Titik instalasi (lampu + stop kontak + sakelar)** | **107** (RAB: 65) |

### Panjang jalur (dari geometri model, sebelum +10 %)

| Jalur | Lantai 1 | Lantai 2 | Keterangan |
|---|---:|---:|---|
| Jalur lampu (polyline denah + turunan ke sakelar/lampu dinding) | 122.8 m | 66.5 m | NYM 2×1,5 |
| Fase bersama lampu (box MCB → semua sakelar) | 33.1 m | 40.3 m | NYM 2×1,5, lt2 termasuk riser 3.8 m |
| Jalur stop kontak (pohon dari box MCB → T-dus di atas tiap kelompok kotak → turun) | 70.7 m | 48.2 m | NYM 3×2,5 |
| Home-run AC | 5.8 m | 20.5 m | NYM 3×2,5 |
| Home-run water heater | 9.4 m | 13 m | NYM 3×2,5 |
| **Kabel dibeli** (+10 % potongan, +0,5 m/titik) | | | NYM 2×1,5 **324 m** → 4 roll; NYM 3×2,5 **203 m** → 3 roll |
| **Pipa conduit 20 mm** (+5 % potongan) | | | **430 m** → 156 batang @2,9 m; pipa 25 mm trunk LAN 4 batang; T-dus 97 |

## B. Rencana anggaran (revisi)

| No | Uraian | Vol | Sat | Harga satuan | Jumlah |
|---:|---|---:|---|---:|---:|
| 1 | Pasang stop kontak 1 ph 16 A (termasuk 11 tambahan revisi) | 32 | bh | Rp 75.000 | Rp 2.400.000 |
| 2 | Pasang stop kontak AC 16 A \* | 3 | bh | Rp 95.000 | Rp 285.000 |
| 3 | Pasang stop kontak water heater 16 A IP44 (tutup) \* | 2 | bh | Rp 110.000 | Rp 220.000 |
| 4 | Pasang sakelar tunggal | 5 | bh | Rp 35.000 | Rp 175.000 |
| 5 | Pasang sakelar ganda | 9 | bh | Rp 55.000 | Rp 495.000 |
| 6 | Pasang sakelar tukar (two-way) lampu tangga, lt2 tembok luar \* | 2 | bh | Rp 45.000 | Rp 90.000 |
| 7 | Kabel traveller NYM 3×1,5 mm² antar saklar tukar (lt1 pintu belakang ↔ lt2 atas tangga) \* | 14 | m | Rp 7.000 | Rp 98.000 |
| 8 | Pasang lampu LED downlight 9 W | 15 | bh | Rp 105.000 | Rp 1.575.000 |
| 9 | Pasang lampu LED downlight tempel (outbow) 9 W — carport \* | 4 | bh | Rp 135.000 | Rp 540.000 |
| 10 | Pasang lampu LED downlight 5 W | 20 | bh | Rp 90.000 | Rp 1.800.000 |
| 11 | Pasang lampu LED dinding outdoor 5 W (fasad, taman, pagar) | 10 | bh | Rp 105.000 | Rp 1.050.000 |
| 12 | Pasang lampu sorot taman (spike) 5 W IP65 — roster r. jemur, dinding tekstur pagar \* | 2 | bh | Rp 150.000 | Rp 300.000 |
| 13 | Pasang lampu sorot tanam lantai 5 W IP67 drive-over — carport sisi gerbang \* | 1 | bh | Rp 275.000 | Rp 275.000 |
| 14 | Titik lampu gantung (fitting plafon + kabel; armatur dari furnitur) \* | 2 | titik | Rp 85.000 | Rp 170.000 |
| 15 | Pasang stop kontak antena TV (titik coax: bawah TV lt1, bawah meja kerja lt2) | 2 | bh | Rp 155.000 | Rp 310.000 |
| 16 | Splitter antena 2 way + kabel coax RG6 (1 antena di atap → splitter plafon lt2 → 2 titik, ±24 m) — antena & tiang di luar (±Rp 250–400 rb) \* | 1 | ls | Rp 220.000 | Rp 220.000 |
| 17 | Box MCB 8 group (pengganti 4 group) \* | 1 | bh | Rp 185.000 | Rp 185.000 |
| 18 | MCB 1 fasa 10 A / 16 A (penerangan lt1, lt2; stop kontak lt1, lt2; AC lt1; AC lt2; water heater) | 7 | bh | Rp 132.500 | Rp 927.500 |
| 19 | Kabel NYM 2×1,5 mm² — jalur lampu (324 m) | 4 | roll | Rp 1.314.000 | Rp 5.256.000 |
| 20 | Kabel NYM 3×2,5 mm² — stop kontak (147 m) + AC (30 m) + water heater (26 m) \* | 3 | roll | Rp 2.540.000 | Rp 7.620.000 |
| 21 | Kabel NYM 3×4 mm² — kWh meter → box MCB \* | 5 | m | Rp 15.000 | Rp 75.000 |
| 22 | Pipa conduit 20 mm Lesso, 2,9 m/btg (430 m termasuk pipa data/coax 20 mm; rincian di kebutuhan-pipa-kabel.md) | 156 | batang | Rp 14.000 | Rp 2.184.000 |
| 23 | T-dus (titik lampu, percabangan, atas turunan, data) \* | 97 | bh | Rp 3.500 | Rp 339.500 |
| 24 | Aksesori (inbow dos, klem, sok, isolasi, lasdop) per titik | 107 | titik | Rp 8.750 | Rp 936.250 |
| 25 | Jasa tukang instalasi per titik | 107 | titik | Rp 40.000 | Rp 4.280.000 |
| 26 | Grounding: elektroda arde + kabel BC 6 mm² + klem \* | 1 | ls | Rp 450.000 | Rp 450.000 |
| 27 | kWh meter PLN 2200 VA (pasang baru, SLO) | 1 | unit | Rp 3.250.000 | Rp 3.250.000 |
| | **Total (harga satuan, tanpa overhead)** | | | | **Rp 35.506.250** |
| | Overhead 5 % & profit 10 % (skema RAB) | | | | Rp 5.325.938 |
| | **Total setara RAB** | | | | **Rp 40.832.188** |

Opsional (direkomendasikan):

| Uraian | Jumlah |
|---|---:|
| Upgrade daya ke 3500 VA (selisih dari 2200 VA) \* | Rp 1.050.000 |
| ELCB/RCBO 2P 30 mA untuk grup stop kontak (keamanan) \* | Rp 450.000 |
| **Total dengan opsional** | **Rp 37.006.250** |

## C. CCTV (revisi 23-11-2026, harga Tokopedia Nov 2026)

| No | Uraian | Vol | Sat | Harga satuan | Jumlah |
|---:|---|---:|---|---:|---:|
| 1 | Kamera CCTV IP PoE 4 MP outdoor IP67, IR (mis. TP-Link VIGI C340I 2,8 mm; RTSP/ONVIF) | 4 | bh | Rp 570.000 | Rp 2.280.000 |
| 2 | Switch PoE 4 port + uplink gigabit (mis. TP-Link TL-SG1005P) — rekaman di mini server CasaOS/Frigate, tanpa NVR | 1 | unit | Rp 486.000 | Rp 486.000 |
| 3 | Kabel CAT6 tembaga murni (95 m: tiap kamera & router 1 kabel utuh dari switch) | 95 | m | Rp 8.000 | Rp 760.000 |
| 4 | Pipa conduit 25 mm untuk trunk LAN (10 m; ruas 1–2 kabel ikut pipa 20 mm di bagian B) | 4 | batang | Rp 20.000 | Rp 80.000 |
| 5 | Konektor RJ45, junction box kamera, aksesori | 1 | ls | Rp 250.000 | Rp 250.000 |
| 6 | Jasa pasang & setting per kamera | 4 | titik | Rp 150.000 | Rp 600.000 |
| | **Subtotal CCTV** | | | | **Rp 4.456.000** |
| | **Total listrik + CCTV (harga satuan)** | | | | **Rp 39.962.250** |

Stop kontak switch PoE / mini server (lemari bawah tangga) sudah termasuk di bagian B. Kamera IP PoE: listrik & data lewat 1 kabel CAT6, tidak perlu stop kontak di tiap kamera. Pipa data ditanam sekarang sebelum plester, terpisah dari pipa listrik.

## D. Pembanding: RAB V3 bagian IX (listrik saja)

| Uraian | Jumlah |
|---|---:|
| Instalasi 65 titik (kabel 2 m/titik, pipa, aksesori, jasa) | Rp 5.248.750 |
| Downlight 9 W ×15 | Rp 1.575.000 |
| Downlight 5 W ×19 | Rp 1.710.000 |
| Sorot outdoor ×3 | Rp 315.000 |
| Sakelar tunggal ×6 | Rp 210.000 |
| Sakelar ganda ×9 | Rp 495.000 |
| Sakelar triple ×1 | Rp 95.000 |
| Stop kontak ×21 | Rp 1.575.000 |
| Antena TV | Rp 155.000 |
| Box MCB ×2 | Rp 204.000 |
| MCB 1 fasa ×4 | Rp 530.000 |
| NYM 2×2,5 ×4 roll | Rp 2.300.000 |
| NYM 2×1,5 ×8 roll | Rp 3.000.000 |
| kWh meter 2200 VA | Rp 3.250.000 |
| **Total RAB V3 (14 baris listrik, harga satuan)** | **Rp 20.662.750** |
| Total RAB V3 setelah overhead & profit (sub total IX) | Rp 23.762.163 |
| **Selisih estimasi revisi − RAB V3** (basis harga satuan) | **Rp 14.843.500** (+72 %) |
| Selisih setelah overhead & profit | Rp 17.070.025 |

## E. Catatan

- RAB memakai kabel 2 inti (NYM 2×2,5 / 2×1,5) tanpa grounding; estimasi ini memakai **NYM 3×2,5 untuk stop kontak & AC plus elektroda arde** sesuai PUIL — itu penyumbang selisih terbesar. Titik 107 vs 65 di RAB: 30 titik sudah ada di gambar DED tapi tidak terhitung di RAB (lampu carport, lampu pagar, selisih hitung), 12 titik tambahan revisi.
- RAB mengalokasikan 12 roll kabel (1.200 m) tapi hanya 32,5 batang pipa (130 m); perhitungan geometri memberi ±527 m kabel dan ±430 m pipa — RAB kelebihan kabel, kekurangan pipa.
- Panjang kabel dihitung dari rute ortogonal di bawah dak/plat (tinggi 3.6 m lt1, 3.4 m lt2) dengan turunan vertikal ke tiap perangkat; jalur stop kontak & fase = pohon terpendek dari box MCB yang menghindari plafon di atas tangga — realisasi tukang bisa ±15 %.
- Harga RAB "Pasang …" dianggap sudah termasuk material + pemasangan; aksesori dan jasa per titik (Rp 8.750 + Rp 40.000) mengikuti angka RAB.
- Water heater: daya 2200 VA hanya cukup untuk pemanas tangki low-watt (≤ 500 W, mis. 15 L); pemanas instan 2–3,5 kW butuh 3500 VA ke atas. Unit pemanasnya sendiri (±Rp 1,6–2 jt/bh) masuk pekerjaan sanitasi, tidak dihitung di sini.
- Stop kontak & sakelar: Panasonic seri baru model inbow kotak (1 kotak = 1 stop kontak / 1 sakelar / 2 sakelar; daftar & ID per kotak di `daftar-kotak.md`). Harga satuan "Pasang stop kontak / sakelar" masih memakai angka RAB V3; sesuaikan kalau harga kotak Panasonic berbeda.
- Lampu sudah mengikuti revisi 09-10-2026 (`daftar-lampu.md`): 6 lampu taman di tembok batas kiri dan lampu pagar dari DED kini terhitung, carport memakai downlight tempel, 2 titik lampu gantung furnitur. Armatur lampu gantung sendiri tidak termasuk.
- Harga kabel & pipa mengikuti nota toko 23-11-2026: Eterna NYM 2×1,5 Rp 657.000 / 50 m (→ Rp 1.314.000 per 100 m; RAB V3 menulis Rp 375.000 per roll), pipa conduit Lesso 20 mm Rp 14.000 / btg. NYM 3×2,5 diperkirakan dari NYM 2×2,5 nota (Rp 18.800/m) × 1,35. Rincian pipa, T-dus & kabel vs yang sudah dibeli di `kebutuhan-pipa-kabel.md`.
- Belum termasuk: biaya PLN di luar pasang baru (UJL).
