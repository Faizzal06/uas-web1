# Katalog Baca

Aplikasi web statis untuk menjelajahi katalog buku Indonesia. Data buku diambil dari
[buku-indonesia](https://github.com/khrlanamm/buku-indonesia) dan sampul dari Open Library.

## Fitur

- Katalog dengan pencarian judul, penulis, dan penerbit.
- Filter kategori dan tombol muat lebih banyak.
- Halaman detail buku lengkap dengan metadata.
- Simpan dan hapus favorit menggunakan `localStorage`.
- Penanganan data favorit yang rusak, penyimpanan tidak tersedia, dan penyimpanan penuh.
- Halaman kontak dengan validasi form: wajib isi, panjang minimal, format email, dan pesan sukses.
- State loading, kosong, error, dan sukses di setiap halaman.
- Struktur HTML semantik, navigasi keyboard, skip link, dan atribut ARIA.
- Tampilan minimalis yang responsif.

## Menjalankan

Jalankan server statis dari folder proyek, misalnya:

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

Halaman juga bisa dibuka langsung, tetapi server statis lebih disarankan agar
permintaan data dan penyimpanan browser berjalan konsisten.

## Validasi formulir kontak

Formulir di `kontak.html` memakai validasi JavaScript sederhana:

- Nama wajib diisi, minimal 2 karakter.
- Email wajib diisi dan harus berformat seperti `nama@email.com`.
- Subjek wajib dipilih.
- Pesan wajib diisi, minimal 10 karakter, maksimal 1.000 karakter.

Pesan error muncul di bawah kolom terkait, kolom yang bermasalah diberi
`aria-invalid`, fokus berpindah ke kolom pertama yang salah, dan pesan sukses
muncul setelah formulir lolos validasi. Formulir ini hanya simulasi dan tidak
mengirim data ke server.

## Struktur

```text
index.html        Beranda, rekomendasi, dan statistik
katalog.html      Pencarian dan filter katalog
detail.html       Detail satu buku
favorit.html      Daftar buku favorit
tentang.html      Informasi tentang situs
kontak.html       Formulir kontak dengan validasi
css/style.css     Tema dan komponen tampilan
js/common.js      Helper bersama, localStorage, fetch, dan komponen
js/beranda.js     Logika beranda
js/katalog.js     Logika katalog
js/detail.js      Logika detail buku
js/favorit.js     Logika halaman favorit
js/kontak.js      Logika validasi formulir kontak
assets/           Aset lokal (sampul cadangan)
```

## Teknologi

- HTML, CSS, dan JavaScript biasa.
- Bootstrap 6 alpha untuk dasar komponen dan drawer navigasi.
- Bootstrap Icons.
