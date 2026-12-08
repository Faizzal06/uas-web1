(function () {
    'use strict';

    const FAVORIT_KEY = 'favorit';
    const COVER_KOSONG = 'assets/cover-kosong.svg';
    const BATAS_WAKTU = 15000;

    /* ---------- Utilitas teks ---------- */

    function escapeHTML(nilai) {
        if (nilai === null || nilai === undefined) return '';
        return String(nilai).replace(/[&<>"']/g, function (karakter) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[karakter];
        });
    }

    function teksNilai(nilai) {
        return typeof nilai === 'string' ? nilai.trim() : '';
    }

    function daftarTeks(nilai) {
        if (!Array.isArray(nilai)) return [];
        return nilai
            .filter(function (item) { return typeof item === 'string' && item.trim() !== ''; })
            .map(function (item) { return item.trim(); });
    }

    function formatAngka(angka) {
        return new Intl.NumberFormat('id-ID').format(angka);
    }

    /* ---------- Data buku ---------- */

    // API punya dua bentuk data: search-index dan detail.
    // Fungsi ini menyamakan keduanya agar halaman cukup memakai satu bentuk.
    function normalisasiBuku(book) {
        if (!book || typeof book !== 'object') return null;

        const id = teksNilai(book.id) || teksNilai(book.i);
        const title = teksNilai(book.title) || teksNilai(book.t);
        if (!id || !title) return null;

        const authors = daftarTeks(book.authors).length
            ? daftarTeks(book.authors)
            : daftarTeks(book.a);
        const categories = daftarTeks(book.categories).length
            ? daftarTeks(book.categories)
            : daftarTeks(book.c);

        let coverUrl = teksNilai(book.coverUrl);
        if (!coverUrl && book.v !== null && book.v !== undefined && book.v !== '') {
            coverUrl = 'https://covers.openlibrary.org/b/id/' + encodeURIComponent(book.v) + '-M.jpg';
        }

        const tahun = Number(book.year || book.y);
        const halaman = Number(book.pages);

        return {
            id: id,
            title: title,
            subtitle: teksNilai(book.subtitle) || teksNilai(book.s),
            authors: authors,
            publisher: teksNilai(book.publisher) || teksNilai(book.p),
            year: Number.isFinite(tahun) && tahun > 0 ? tahun : null,
            isbn13: teksNilai(book.isbn13) || teksNilai(book.b),
            pages: Number.isFinite(halaman) && halaman > 0 ? halaman : null,
            categories: categories,
            coverUrl: coverUrl,
            openLibraryUrl: teksNilai(book.openLibraryUrl)
        };
    }

    function keFavorit(book) {
        const buku = normalisasiBuku(book);
        if (!buku) return null;
        return {
            id: buku.id,
            title: buku.title,
            authors: buku.authors,
            coverUrl: buku.coverUrl,
            year: buku.year
        };
    }

    /* ---------- Penyimpanan favorit ---------- */

    function hapusDataFavorit() {
        try {
            localStorage.removeItem(FAVORIT_KEY);
        } catch (error) {
            // Penyimpanan tidak bisa diakses; tidak ada yang bisa dilakukan.
        }
    }

    // Mengembalikan { data, masalah, tersedia }.
    // Data yang rusak tidak boleh membuat halaman berhenti.
    function bacaFavorit() {
        const hasil = { data: [], masalah: '', tersedia: true };
        let mentah;

        try {
            mentah = localStorage.getItem(FAVORIT_KEY);
        } catch (error) {
            hasil.tersedia = false;
            hasil.masalah = 'Penyimpanan browser tidak dapat diakses. Favorit tidak dapat dibaca atau disimpan.';
            return hasil;
        }

        if (!mentah) return hasil;

        let hasilParse;
        try {
            hasilParse = JSON.parse(mentah);
        } catch (error) {
            hapusDataFavorit();
            hasil.masalah = 'Data favorit rusak dan tidak dapat dibaca. Data lama telah direset.';
            return hasil;
        }

        if (!Array.isArray(hasilParse)) {
            hapusDataFavorit();
            hasil.masalah = 'Format data favorit tidak valid. Data lama telah direset.';
            return hasil;
        }

        const daftarBersih = [];
        hasilParse.forEach(function (item) {
            const buku = keFavorit(item);
            if (!buku) return;

            const sudahAda = daftarBersih.some(function (b) { return b.id === buku.id; });
            if (!sudahAda) daftarBersih.push(buku);
        });

        if (daftarBersih.length !== hasilParse.length) {
            const simpan = simpanFavorit(daftarBersih);
            if (simpan.ok) {
                hasil.masalah = 'Beberapa data favorit tidak valid dan telah dibersihkan.';
            } else {
                hasil.masalah = 'Beberapa data favorit tidak valid, tetapi perbaikannya gagal disimpan.';
            }
        }

        hasil.data = daftarBersih;
        return hasil;
    }

    function simpanFavorit(daftar) {
        try {
            const daftarBersih = daftar
                .map(keFavorit)
                .filter(function (buku) { return buku !== null; });
            localStorage.setItem(FAVORIT_KEY, JSON.stringify(daftarBersih));
            return { ok: true, data: daftarBersih, pesan: '' };
        } catch (error) {
            const penuh = error && error.name === 'QuotaExceededError';
            return {
                ok: false,
                data: daftar,
                pesan: penuh
                    ? 'Penyimpanan browser penuh. Hapus beberapa favorit lalu coba lagi.'
                    : 'Favorit gagal disimpan karena penyimpanan browser diblokir atau tidak tersedia.'
            };
        }
    }

    function tambahFavorit(book) {
        const buku = keFavorit(book);
        if (!buku) {
            return { ok: false, data: [], pesan: 'Data buku tidak lengkap sehingga tidak bisa disimpan.' };
        }

        const hasilBaca = bacaFavorit();
        if (!hasilBaca.tersedia) {
            return { ok: false, data: hasilBaca.data, pesan: hasilBaca.masalah };
        }

        const daftar = hasilBaca.data.slice();
        if (!daftar.some(function (item) { return item.id === buku.id; })) {
            daftar.push(buku);
        }

        const hasilSimpan = simpanFavorit(daftar);
        hasilSimpan.peringatan = hasilBaca.masalah;
        return hasilSimpan;
    }

    function hapusFavorit(id) {
        const hasilBaca = bacaFavorit();
        if (!hasilBaca.tersedia) {
            return { ok: false, data: hasilBaca.data, pesan: hasilBaca.masalah };
        }

        const daftar = hasilBaca.data.filter(function (buku) { return buku.id !== id; });
        const hasilSimpan = simpanFavorit(daftar);
        hasilSimpan.peringatan = hasilBaca.masalah;
        return hasilSimpan;
    }

    function cekFavorit(id) {
        return bacaFavorit().data.some(function (buku) { return buku.id === id; });
    }

    /* ---------- Permintaan data ---------- */

    async function ambilJSON(url) {
        const controller = new AbortController();
        const timer = setTimeout(function () { controller.abort(); }, BATAS_WAKTU);

        try {
            const response = await fetch(url, { signal: controller.signal });
            if (!response.ok) {
                const error = new Error(
                    response.status === 404
                        ? 'Data tidak ditemukan (404).'
                        : 'Server mengembalikan status ' + response.status + '.'
                );
                error.status = response.status;
                throw error;
            }

            try {
                return await response.json();
            } catch (error) {
                throw new Error('Data dari server tidak dapat dibaca.');
            }
        } catch (error) {
            if (error.name === 'AbortError') {
                throw new Error('Permintaan terlalu lama. Periksa koneksi internet lalu coba lagi.');
            }
            if (error instanceof TypeError) {
                throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.');
            }
            throw error;
        } finally {
            clearTimeout(timer);
        }
    }

    /* ---------- Komponen tampilan ---------- */

    function buatKartuBuku(book, opsi) {
        const buku = normalisasiBuku(book);
        if (!buku) return '';

        const pengaturan = opsi || {};
        const tagJudul = pengaturan.level === 2 ? 'h2' : 'h3';
        const href = 'detail.html?id=' + encodeURIComponent(buku.id);
        const judul = escapeHTML(buku.title);
        const penulis = buku.authors.length
            ? escapeHTML(buku.authors.join(', '))
            : 'Penulis tidak diketahui';
        const cover = escapeHTML(buku.coverUrl || COVER_KOSONG);

        const meta = [];
        if (buku.year) {
            meta.push('<time datetime="' + buku.year + '">' + buku.year + '</time>');
        }
        if (buku.categories.length) {
            meta.push(escapeHTML(buku.categories[0]));
        }

        const tombolHapus = pengaturan.hapus
            ? '<button class="btn-hapus" type="button" data-hapus-id="' + escapeHTML(buku.id) + '" ' +
              'aria-label="Hapus ' + judul + ' dari favorit">' +
              '<i class="bi bi-trash3" aria-hidden="true"></i> Hapus</button>'
            : '';

        return (
            '<article class="card book-card h-100">' +
                '<a class="book-cover" href="' + href + '" tabindex="-1" aria-hidden="true">' +
                    '<img src="' + cover + '" alt="" loading="lazy" decoding="async" width="450" height="650">' +
                '</a>' +
                '<div class="card-body">' +
                    '<' + tagJudul + ' class="book-title"><a href="' + href + '">' + judul + '</a></' + tagJudul + '>' +
                    '<p class="book-author">' + penulis + '</p>' +
                    '<div class="book-footer">' +
                        '<span class="book-meta">' + meta.join(' &middot; ') + '</span>' +
                        tombolHapus +
                    '</div>' +
                '</div>' +
            '</article>'
        );
    }

    function tampilkanSkeletonKartu(wadah, jumlah) {
        let html = '';
        for (let i = 0; i < jumlah; i++) {
            html +=
                '<article class="card book-card skeleton-card" aria-hidden="true">' +
                    '<div class="book-cover skeleton"></div>' +
                    '<div class="card-body">' +
                        '<span class="skeleton skeleton-text" style="width: 92%"></span>' +
                        '<span class="skeleton skeleton-text" style="width: 68%"></span>' +
                        '<span class="skeleton skeleton-text skeleton-text-sm" style="width: 45%"></span>' +
                    '</div>' +
                '</article>';
        }
        wadah.innerHTML = html;
        wadah.setAttribute('aria-busy', 'true');
    }

    function buatState(opsi) {
        const pengaturan = opsi || {};
        const error = Boolean(pengaturan.error);
        return (
            '<div class="state-box' + (error ? ' state-error' : '') + '" role="' + (error ? 'alert' : 'status') + '">' +
                '<i class="bi ' + escapeHTML(pengaturan.ikon || 'bi-inbox') + ' state-icon" aria-hidden="true"></i>' +
                '<h2 class="state-title">' + escapeHTML(pengaturan.judul || 'Tidak ada data') + '</h2>' +
                '<p class="state-text">' + escapeHTML(pengaturan.pesan || '') + '</p>' +
                (pengaturan.aksi || '') +
            '</div>'
        );
    }

    function tampilkanNotifikasi(pesan, tipe) {
        const jenis = tipe || 'success';
        let wadah = document.getElementById('notifikasi');

        if (!wadah) {
            wadah = document.createElement('div');
            wadah.id = 'notifikasi';
            wadah.className = 'notif-container';
            wadah.setAttribute('aria-live', 'polite');
            document.body.appendChild(wadah);
        }

        const ikon = {
            success: 'bi-check-circle',
            danger: 'bi-exclamation-circle',
            warning: 'bi-exclamation-triangle',
            info: 'bi-info-circle'
        }[jenis] || 'bi-info-circle';

        const item = document.createElement('div');
        item.className = 'notif-item notif-' + jenis;
        item.setAttribute('role', jenis === 'danger' ? 'alert' : 'status');
        item.innerHTML =
            '<i class="bi ' + ikon + '" aria-hidden="true"></i>' +
            '<span class="notif-text"></span>' +
            '<button type="button" class="notif-close" aria-label="Tutup notifikasi">' +
                '<i class="bi bi-x-lg" aria-hidden="true"></i>' +
            '</button>';
        item.querySelector('.notif-text').textContent = pesan;

        const tutup = function () { item.remove(); };
        item.querySelector('.notif-close').addEventListener('click', tutup);
        wadah.appendChild(item);
        setTimeout(tutup, jenis === 'danger' ? 7000 : 4500);
    }

    /* ---------- Sampul rusak ---------- */

    document.addEventListener('error', function (event) {
        const gambar = event.target;
        if (!(gambar instanceof HTMLImageElement)) return;
        if (gambar.dataset.fallback === 'true') return;

        gambar.dataset.fallback = 'true';
        gambar.src = COVER_KOSONG;
        gambar.alt = 'Sampul buku tidak tersedia';
    }, true);

    window.KB = {
        FAVORIT_KEY: FAVORIT_KEY,
        escapeHTML: escapeHTML,
        formatAngka: formatAngka,
        normalisasiBuku: normalisasiBuku,
        bacaFavorit: bacaFavorit,
        simpanFavorit: simpanFavorit,
        tambahFavorit: tambahFavorit,
        hapusFavorit: hapusFavorit,
        cekFavorit: cekFavorit,
        ambilJSON: ambilJSON,
        buatKartuBuku: buatKartuBuku,
        tampilkanSkeletonKartu: tampilkanSkeletonKartu,
        buatState: buatState,
        tampilkanNotifikasi: tampilkanNotifikasi
    };
})();
