const API_BUKU = 'https://khrlanamm.github.io/buku-indonesia/api/v1/books/';

const detailContainer = document.querySelector('#detail-container');
const detailStatus = document.querySelector('#detail-status');

const parameter = new URLSearchParams(window.location.search);
const idBuku = parameter.get('id');

let bukuSekarang = null;

function tampilkanLoadingDetail() {
    detailContainer.setAttribute('aria-busy', 'true');
    detailStatus.textContent = 'Memuat detail buku.';
    detailContainer.innerHTML =
        '<div class="detail-card" aria-hidden="true">' +
            '<div class="skeleton detail-cover-skeleton"></div>' +
            '<div class="detail-skeleton-body">' +
                '<span class="skeleton skeleton-text" style="width: 28%"></span>' +
                '<span class="skeleton skeleton-title"></span>' +
                '<span class="skeleton skeleton-text" style="width: 65%"></span>' +
                '<div class="detail-skeleton-meta">' +
                    '<span class="skeleton skeleton-text" style="width: 100%"></span>' +
                    '<span class="skeleton skeleton-text" style="width: 100%"></span>' +
                    '<span class="skeleton skeleton-text" style="width: 100%"></span>' +
                    '<span class="skeleton skeleton-text" style="width: 100%"></span>' +
                '</div>' +
            '</div>' +
        '</div>';
}

function tampilkanErrorDetail(judul, pesan, bisaUlangi) {
    document.title = judul + ' — Katalog Baca';
    detailContainer.setAttribute('aria-busy', 'false');
    detailStatus.textContent = judul + '.';
    detailContainer.innerHTML = KB.buatState({
        error: true,
        ikon: bisaUlangi ? 'bi-cloud-slash' : 'bi-book',
        judul: judul,
        pesan: pesan,
        aksi:
            '<div class="state-actions">' +
                (bisaUlangi
                    ? '<button type="button" class="btn-solid theme-primary" data-aksi="ulangi">Coba lagi</button>'
                    : '') +
                '<a class="btn-outline theme-secondary" href="katalog.html">Kembali ke katalog</a>' +
            '</div>'
    });
}

function nilaiAtauStrip(nilai) {
    if (nilai === null || nilai === undefined || nilai === '') return '&mdash;';
    return KB.escapeHTML(nilai);
}

function perbaruiTombolFavorit(tombol, sudahFavorit) {
    tombol.setAttribute('aria-pressed', String(sudahFavorit));
    tombol.innerHTML =
        '<i class="bi ' + (sudahFavorit ? 'bi-heart-fill' : 'bi-heart') + '" aria-hidden="true"></i>' +
        '<span>' + (sudahFavorit ? 'Hapus dari favorit' : 'Simpan ke favorit') + '</span>';
}

function renderDetail(buku, sudahFavorit) {
    document.title = buku.title + ' — Katalog Baca';

    const judul = KB.escapeHTML(buku.title);
    const penulis = buku.authors.length ? KB.escapeHTML(buku.authors.join(', ')) : '&mdash;';
    const kategori = buku.categories.length ? KB.escapeHTML(buku.categories.join(', ')) : '&mdash;';
    const cover = KB.escapeHTML(buku.coverUrl || 'assets/cover-kosong.svg');
    const tahun = buku.year
        ? '<time datetime="' + buku.year + '">' + buku.year + '</time>'
        : '&mdash;';
    const halaman = buku.pages ? KB.formatAngka(buku.pages) + ' halaman' : '&mdash;';
    const tautanOpenLibrary = /^https?:\/\//i.test(buku.openLibraryUrl)
        ? '<a class="btn-outline theme-secondary" href="' + KB.escapeHTML(buku.openLibraryUrl) + '" ' +
          'target="_blank" rel="noopener noreferrer">' +
              'Lihat di Open Library <i class="bi bi-box-arrow-up-right" aria-hidden="true"></i>' +
          '</a>'
        : '';

    detailContainer.innerHTML =
        '<article class="detail-card" aria-labelledby="detail-title">' +
            '<div class="detail-cover">' +
                '<img src="' + cover + '" alt="Sampul buku ' + judul + '">' +
            '</div>' +
            '<div class="detail-body">' +
                '<p class="eyebrow">' + (buku.categories[0] ? KB.escapeHTML(buku.categories[0]) : 'Buku') + '</p>' +
                '<h1 class="detail-title" id="detail-title">' + judul + '</h1>' +
                (buku.subtitle ? '<p class="detail-subtitle">' + KB.escapeHTML(buku.subtitle) + '</p>' : '') +
                '<dl class="detail-meta">' +
                    '<div><dt>Penulis</dt><dd>' + penulis + '</dd></div>' +
                    '<div><dt>Penerbit</dt><dd>' + nilaiAtauStrip(buku.publisher) + '</dd></div>' +
                    '<div><dt>Tahun</dt><dd>' + tahun + '</dd></div>' +
                    '<div><dt>ISBN</dt><dd>' + nilaiAtauStrip(buku.isbn13) + '</dd></div>' +
                    '<div><dt>Kategori</dt><dd>' + kategori + '</dd></div>' +
                    '<div><dt>Halaman</dt><dd>' + halaman + '</dd></div>' +
                '</dl>' +
                '<div class="detail-actions">' +
                    '<button type="button" id="btn-favorit" class="btn-solid theme-primary" aria-pressed="false">' +
                        '<i class="bi bi-heart" aria-hidden="true"></i>' +
                        '<span>Simpan ke favorit</span>' +
                    '</button>' +
                    tautanOpenLibrary +
                '</div>' +
            '</div>' +
        '</article>';

    detailContainer.setAttribute('aria-busy', 'false');
    detailStatus.textContent = 'Detail buku berhasil dimuat.';

    const tombolFavorit = document.querySelector('#btn-favorit');
    perbaruiTombolFavorit(tombolFavorit, sudahFavorit);
    tombolFavorit.addEventListener('click', function () {
        toggleFavorit(tombolFavorit);
    });
}

function toggleFavorit(tombol) {
    if (!bukuSekarang) return;

    const sudahFavorit = tombol.getAttribute('aria-pressed') === 'true';
    const hasil = sudahFavorit
        ? KB.hapusFavorit(bukuSekarang.id)
        : KB.tambahFavorit(bukuSekarang);

    if (!hasil.ok) {
        KB.tampilkanNotifikasi(hasil.pesan || 'Favorit gagal diperbarui.', 'danger');
        return;
    }

    const sekarangFavorit = hasil.data.some(function (buku) {
        return buku.id === bukuSekarang.id;
    });
    perbaruiTombolFavorit(tombol, sekarangFavorit);

    KB.tampilkanNotifikasi(
        sekarangFavorit ? 'Buku berhasil disimpan ke favorit.' : 'Buku dihapus dari favorit.',
        'success'
    );
}

async function muatDetail() {
    if (!idBuku) {
        tampilkanErrorDetail(
            'Buku tidak ditemukan',
            'ID buku belum ada di tautan. Buka halaman detail dari daftar katalog.',
            false
        );
        return;
    }

    if (!/^[A-Za-z0-9_-]+$/.test(idBuku)) {
        tampilkanErrorDetail(
            'Buku tidak ditemukan',
            'ID buku pada tautan tidak valid. Silakan kembali ke katalog dan pilih buku kembali.',
            false
        );
        return;
    }

    tampilkanLoadingDetail();

    try {
        const data = await KB.ambilJSON(API_BUKU + encodeURIComponent(idBuku) + '.json');
        const buku = KB.normalisasiBuku(data);
        if (!buku) throw new Error('Data buku tidak lengkap.');
        bukuSekarang = buku;

        const hasilFavorit = KB.bacaFavorit();
        if (!hasilFavorit.tersedia) {
            KB.tampilkanNotifikasi(hasilFavorit.masalah, 'danger');
        } else if (hasilFavorit.masalah) {
            KB.tampilkanNotifikasi(hasilFavorit.masalah, 'warning');
        }

        const sudahFavorit = hasilFavorit.data.some(function (item) {
            return item.id === buku.id;
        });
        renderDetail(buku, sudahFavorit);
    } catch (error) {
        if (error.status === 404) {
            tampilkanErrorDetail(
                'Buku tidak ditemukan',
                'Buku dengan ID tersebut tidak tersedia di katalog. Mungkin tautannya sudah berubah.',
                false
            );
        } else {
            tampilkanErrorDetail(
                'Detail buku gagal dimuat',
                error.message || 'Terjadi kesalahan saat memuat detail buku.',
                true
            );
        }
    }
}

detailContainer.addEventListener('click', function (event) {
    if (event.target.closest('[data-aksi="ulangi"]')) {
        muatDetail();
    }
});

muatDetail();
