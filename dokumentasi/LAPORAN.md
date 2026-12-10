# LAPORAN

## Nama Proyek

**Jebe Word** — Penerjemah Kata Berlawanan (Opposite Word Translator)

---

## Ringkasan Singkat

Jebe Word adalah aplikasi web gratis yang membantu Anda menemukan **kata berlawanan (antonim)** dalam bahasa Inggris, baik untuk satu kata maupun satu kalimat penuh. Misalnya:

- `happy` → `sad`
- `The room was bright and quiet.` → `The room was dark and loud.`

Aplikasi ini berjalan sepenuhnya di dalam browser Anda. Tidak perlu membuat akun, dan teks yang Anda ketik **tidak pernah dikirim ke server mana pun**.

---

## Detail Deskripsi Proyek

### Masalah yang Diselesaikan

Mencari lawan kata terdengar sederhana, tetapi bisa rumit: satu kata bisa punya beberapa arti, kalimat punya tata bahasa, dan sebagian ungkapan tidak boleh diubah begitu saja. Jebe Word dibuat untuk membantu pekerjaan ini dengan cepat, jujur tentang batasannya, dan tanpa mengorbankan privasi.

### Fitur Utama

1. **Dua mode kerja**
   - **Mode kata**: masukkan satu kata, dapatkan lawan katanya. Jika kata itu punya beberapa arti, aplikasi menampilkan pilihan (misalnya `happy` bisa menjadi `sad`, `unhappy`, atau `blue`).
   - **Mode kalimat**: masukkan kalimat utuh (hingga 10.000 karakter), dan aplikasi membalik maknanya dengan mengubah kata dan negasi yang dikenali.

2. **Privasi penuh**
   Semua proses terjadi di perangkat Anda sendiri. Tidak ada unggahan, tidak ada akun, tidak ada pelacakan isi teks. Situs bahkan bisa dipasang sebagai halaman statis biasa tanpa server.

3. **Hasil yang transparan**
   Aplikasi memberi tahu berapa kata yang berubah, menandai hasil yang kurang yakin, dan menyarankan untuk meninjau kembali kalimat yang ambigu. Ada juga halaman **debug** terpisah bagi pengguna yang ingin melihat alasan di balik setiap perubahan.

4. **Kamus besar**
   Data lawan kata diambil dari kamus bahasa Inggris terbuka yang ternama (WordNet), ditambah pasangan kata yang sudah dikurasi dan diperiksa manusia.

5. **Ramah aksesibilitas**
   Tampilan responsif untuk desktop dan ponsel, mendukung navigasi keyboard, pembaca layar, dan preferensi "kurangi animasi".

### Cara Kerjanya (Tanpa Istilah Teknis)

Bayangkan aplikasi ini seperti seorang penyunting bahasa yang sangat teliti:

- Ia mengenali **jenis kata** dalam kalimat Anda (kata benda, kata kerja, kata sifat, dan seterusnya).
- Ia mencari **lawan kata** yang sesuai di kamus.
- Ia memahami aturan tata bahasa sederhana, misalnya bagaimana mengubah "not happy" atau "the door is open".
- Jika kalimatnya terlalu rumit atau ambigu, ia **lebih memilih tidak mengubah apa pun** daripada memberi hasil yang salah.

Aplikasi ini **tidak memakai AI generatif** atau layanan berlangganan. Logikanya adalah serangkaian aturan bahasa yang dibuat dan diuji secara manual.

### Teknologi yang Digunakan

- Antarmuka berbasis **HTML, CSS, dan TypeScript**.
- **Vite** sebagai alat pengembangan dan pembangun situs.
- **Compromise** (pustaka analisis bahasa Inggris) untuk mengenali jenis kata dan bentuk kalimat.
- Data antonim dari **Open English WordNet 2025** dan **Princeton WordNet**, dengan lisensi atribusi yang disertakan.

### Batasan yang Jujur

Ini alat bantu, bukan jaminan sempurna:

- Idiom, sindiran, dan makna ganda bisa memberi hasil yang kurang tepat.
- Kalimat bersyarat, pertanyaan, dan kalimat yang sangat rumit kadang sengaja dibiarkan tidak berubah.
- Selalu tinjau hasilnya sebelum digunakan.

### Untuk Siapa Aplikasi Ini?

- Pelajar bahasa Inggris yang ingin memahami lawan kata dan struktur kalimat.
- Penulis yang mencari pilihan kata berlawanan dengan cepat.
- Siapa pun yang penasaran dan ingin bermain-main dengan bahasa Inggris secara aman dan privat.

### Kredit

Dibuat sebagai proyek web statis. Data kamus: Open English WordNet 2025 (CC BY 4.0) dan Princeton WordNet. Pustaka bahasa: Compromise (MIT). Detail lisensi tersedia di folder `public/licenses/` dalam proyek.
