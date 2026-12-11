# Tahap 1 — Production Runtime Regression Test

File `runtime_functional_test.js` adalah harness regresi yang dijalankan terhadap source produksi di folder `quiz/`.

## Perbedaan dari harness lama

- Memuat `questions.js` (bank legacy 215 soal), bukan membuat `window.EXTRA_QUESTIONS` kosong.
- Memuat lima bank tahap yang dirujuk oleh `index.html`.
- Menjalankan inline application script dari `quiz/index.html` yang sama dengan halaman produksi.
- Memastikan komposisi bank produksi: 351 soal (TWK 41, TIU 265, TKP 45).
- Memvalidasi ID unik, field wajib, opsi, kunci TWK/TIU, dan set skor TKP.
- Memastikan komposisi full CAT 110 soal (30 TWK, 35 TIU, 45 TKP) dan skor maksimum 550.
- Menguji drill seluruh TWK, TIU, TKP serta tampilan review yang telah ada.

## Cara menjalankan di WSL

Letakkan file ini di folder `quiz/` yang sama dengan `index.html`, `questions.js`, dan lima file bank tahap.

```bash
cd "$HOME/Kuliah/DaftarKerja/Resign?/CPNS/quiz"
node runtime_functional_test.js
node test-pages-function.mjs
```

Untuk menjalankan validator tahap yang berada di folder paket SKD:

```bash
STAGE="$HOME/Kuliah/DaftarKerja/Resign?/CPNS/SKD/cat_5_16_tkp_cloudflare"
node "$STAGE/validate_tiu_ratio.js"
node "$STAGE/validate_tiu_5_14.js"
node "$STAGE/validate_tiu_5_15.js"
node "$STAGE/validate_tkp_5_16.js"
node "$STAGE/validate_integration.js"
```

## Batasan

Test ini menggunakan Node.js DOM shim, bukan browser sungguhan. Test ini tidak membuktikan layout, responsivitas, interaksi pointer/touch, aksesibilitas, atau perilaku jaringan browser. Tahap browser E2E tetap diperlukan.

Test ini tidak mengubah `index.html`, bank soal, scoring produksi, middleware maintenance, maupun konfigurasi deployment.
