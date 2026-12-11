"use strict";

(() => {
  const teks0 = Object.freeze({
    id: "TIU-TEXT-000",
    title: "BACAAN — Penyelamatan Dokumen Kemerdekaan AS",
    source: "PDF005_layout.txt, halaman 5–6",
    text: `Pada bulan Agustus 1814, terdengar desas-desus bahwa tentara Inggris sedang menuju Washington. Tiga pegawai dari Departemen Luar Negeri berinisiatif menyelamatkan berbagai dokumen penting, di antaranya artikel mengenai konfederasi, Deklarasi Kemerdekaan Amerika Serikat, dan Konstitusi Amerika.

Semua dokumen dimasukkan dalam karung dan diselundupkan menggunakan kereta ke sebuah tempat pergudangan gandum yang tidak terpakai di dekat Sungai Potomac, daerah Virginia. Karena di daerah tersebut terdapat pabrik senjata yang mungkin menarik perhatian musuh, dokumen kemudian dipindahkan ke Leesburg, sejauh 35 mil dari tempat semula, dan disimpan di sebuah rumah kosong. Dokumen dikembalikan ke Washington setelah Armada Inggris meninggalkan Chesapeake dan keadaan dianggap aman.

Pada 26 Desember 1941, lima halaman Konstitusi dan satu halaman Deklarasi Kemerdekaan dibawa dari Perpustakaan Kongres ke Fort Knox, Kentucky, untuk diamankan dari peperangan yang sedang berlangsung.

Sejak tahun 1952, pengunjung Washington dapat melihat dokumen bersejarah tersebut di Exhibition Hall, Arsip Nasional. Dokumen disimpan dalam kaca tahan peluru, dilindungi Bronze, dan ditempatkan dalam kaca berisi gas Helium agar terlindung dari tangan jahil, sinar yang merusak, panas, debu, dan uap air. Tempat penyimpanannya juga tahan terhadap ledakan bom, guncangan, dan api.`
  });

  const teks1 = Object.freeze({
    id: "TIU-TEXT-001",
    title: "TEKS 1 — Request MTV-Inc",
    source: "TES-INTELIGENSIA-UMUM-TIU-100-SOAL.pdf, halaman 7",
    text: `Pada acara MTV-Inc yang dipandu oleh VJ Colby, May dan Choy dibacakan request via SMS dan via e-mail.

VJ Colby membacakan 7 request, sedangkan VJ May dan VJ Choy masing-masing membacakan 5 request.

Jumlah request via SMS yang dibacakan VJ May 2 buah lebih banyak dari yang dibacakan VJ Choy.

Sedangkan jumlah request via e-mail yang dibacakan VJ Choy 2 kali lebih banyak dari yang dibacakan VJ May.

Total jumlah request via e-mail lebih banyak 1 buah dari total jumlah request via SMS.`
  });

  const teks2 = Object.freeze({
    id: "TIU-TEXT-002",
    title: "TEKS 2 — Pasar Desa Kemala",
    source: "TES-INTELIGENSIA-UMUM-TIU-100-SOAL.pdf, halaman 7",
    editorialNote: "Naskah sumber menulis Madonna, sedangkan stimulus menyebut Mona. Bank soal menormalisasi nama menjadi Mona; kunci nomor 82 mengikuti interpretasi jadwal warung.",
    text: `Di desa Kemala terdapat suatu pasar dengan sejumlah warung yang tidak selalu buka.

Warung daging tutup setiap hari Senin.
Warung ikan tutup setiap hari Selasa.
Warung bumbu hanya buka hari Senin, Rabu, dan Jumat.
Hari Minggu tidak ada warung yang buka.

Suatu hari empat wanita bertemu di pasar tersebut. Berikut percakapan yang terjadi:

Mona:
"Sebenarnya saya belum belanja pada hari ini, tapi besok warungnya tutup."

Nadya:
"Seharusnya saya belanja kemarin atau besok."

Dessy:
"Seandainya saya punya waktu seharusnya saya belanja kemarin atau sehari sebelum kemarin."

Ratna:
"Saya butuh tumpangan sama Dessy, dan ini merupakan hari pertama kita dapat berbelanja apa yang kita perlu."`
  });

  const teks3 = Object.freeze({
    id: "TIU-TEXT-003",
    title: "TEKS 3 — Nilai Lima Siswa",
    source: "TES-INTELIGENSIA-UMUM-TIU-100-SOAL.pdf, halaman 7",
    text: `Ayu, Bunga, Rudy, Sinta, dan Dadang mengikuti sebuah tes pertandingan olah pikir antarpelajar sekabupaten dengan hasil sebagai berikut:

1. Nilai Rudy lebih tinggi daripada nilai Ayu, dan dua kali nilai Bunga.
2. Jika nilai Ayu dan Bunga ditambahkan, hasilnya sama dengan nilai Sinta.
3. Nilai Ayu lebih besar daripada nilai Dadang, namun hanya sepertiga nilai Sinta.`
  });

  window.TIU_STIMULI = Object.freeze({
    "TIU-AUTO-0012": teks0,
    "TIU-AUTO-0013": teks0,
    "TIU-AUTO-0014": teks0,
    "TIU-AUTO-0015": teks0,

    "TIU-AUTO-0193": teks1,
    "TIU-AUTO-0194": teks1,
    "TIU-AUTO-0195": teks1,

    "TIU-AUTO-0196": teks2,
    "TIU-AUTO-0197": teks2,

    "TIU-AUTO-0198": teks3,
    "TIU-AUTO-0199": teks3,
    "TIU-AUTO-0200": teks3
  });
})();
