# CAT SKD Pro — Tahap 2: Normalisasi Domain TIU

## Tujuan
Mengganti klasifikasi TIU berbasis awalan `topic` dengan metadata domain eksplisit untuk semua 265 soal TIU yang dimuat oleh `quiz/index.html`.

## File dalam patch
- `index.html` — memuat `tiu_domain_map.js`, menerapkan metadata pada item TIU, dan memilih paket 35 soal berdasarkan `tiuDomain`.
- `tiu_domain_map.js` — klasifikasi eksplisit 265 ID soal.
- `runtime_functional_test.js` — regression test yang memeriksa cakupan mapping, komposisi bank, paket seimbang, scoring, TKP, dan full CAT.

## Klasifikasi hasil
- Verbal: 98
- Numerik: 157
- Figural: 10
- Belum terklasifikasi: 0
- Perlu review editorial: 20

Domain verbal/numerik/figural adalah bucket untuk pengelompokan kompetensi. Subdomain/competency pada map menyimpan kategori yang lebih rinci. Pembagian paket 10 verbal + 15 numerik + 10 figural adalah pilihan desain latihan internal, bukan kuota yang diklaim diwajibkan oleh peraturan.

## Item yang tetap ditandai untuk review
- TIU-AUTO-0012–0015: stimulus bacaan tidak ada di file bank.
- TIU-AUTO-0095–0099, 0165, 0183: deret huruf; domain dipetakan ke penalaran induktif verbal dan perlu validasi editorial.
- TIU-AUTO-0121: pola jumlah huruf nama; topik sumber menyebut Numerik: Logika Angka, tetapi isi lebih menyerupai penalaran induktif.
- TIU-AUTO-0193–0200: stimulus Teks 1–3 tidak tersedia; klasifikasi sementara mengikuti jenis pertanyaan.

Item yang ditandai review tetap masuk ke pool domain agar tidak hilang dari latihan, tetapi status review dicatat pada metadata `tiuDomainReviewRequired` dan `tiuDomainReviewNote`.

## Cara memasang dengan aman

Dari WSL:

```bash
QUIZ="$HOME/Kuliah/DaftarKerja/Resign?/CPNS/quiz"
cd "$QUIZ"

# Backup file yang akan diganti
cp index.html "index.html.backup-stage2-$(date +%Y%m%d-%H%M%S)"
cp runtime_functional_test.js "runtime_functional_test.js.backup-stage2-$(date +%Y%m%d-%H%M%S)"

# Ekstrak ZIP patch ke folder quiz
unzip -o "$HOME/Downloads/CPNS_STAGE2_DOMAIN_PATCH.zip" -d "$QUIZ"

# Validasi sintaks
node --check runtime_functional_test.js

# Regression test
node runtime_functional_test.js

# Test AI Tutor
node test-pages-function.mjs

# Lihat perubahan
git status --short
git diff --stat
```

## Hasil pengujian di lingkungan build patch
- Production bank: 351 soal.
- TIU mapping coverage: 265/265.
- Domain: 98 verbal, 157 numeric, 10 figural.
- Missing/invalid/orphaned mapping: 0.
- Editorial review flags: 20.
- Paket TIU 35: 10/15/10.
- Full CAT: 110 soal, 100 menit, skor maksimal 550.
- Runtime functional test: PASS (Node.js DOM shim; bukan browser E2E).
- AI Tutor test: 7/7 PASS.

## Batasan
Patch ini hanya menambahkan metadata domain dan memperbarui pemilihan paket TIU. Patch tidak mengubah teks soal, opsi, kunci jawaban, pembahasan, skor, maupun bank TWK/TKP. UI filter subdomain dan browser E2E akan dikerjakan pada tahap terpisah.
