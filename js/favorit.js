const favoritContainer = document.querySelector('#favorit-container');
const favoritJumlah = document.querySelector('#favorit-jumlah');
const favoritPeringatan = document.querySelector('#favorit-peringatan');

let daftarFavorit = [];

function tampilkanPeringatan(pesan, tipe) {
    const jenis = tipe === 'danger' ? 'danger' : 'warning';
    const ikon = jenis === 'danger' ? 'bi-exclamation-circle' : 'bi-exclamation-triangle';

    favoritPeringatan.innerHTML =
        '<div class="alert theme-' + jenis + '" role="alert">' +
            '<i class="bi ' + ikon + '" aria-hidden="true"></i>' +
            '<span>' + KB.escapeHTML(pesan) + '</span>' +
        '</div>';
}

function renderDaftarFavorit() {
    favoritContainer.setAttribute('aria-busy', 'false');

    if (daftarFavorit.length === 0) {
        favoritContainer.innerHTML = KB.buatState({
            ikon: 'bi-heart',
            judul: 'Belum ada buku favorit',
            pesan: 'Jelajahi katalog dan simpan buku yang ingin kamu baca atau temukan lagi nanti.',
            aksi:
                '<div class="state-actions">' +
                    '<a class="btn-solid theme-primary" href="katalog.html">Jelajahi katalog</a>' +
                '</div>'
        });
        favoritJumlah.textContent = '0 buku tersimpan di favorit.';
        return;
    }

    favoritContainer.innerHTML = daftarFavorit
        .map(function (buku) {
            return KB.buatKartuBuku(buku, { level: 2, hapus: true });
        })
        .join('');
    favoritJumlah.textContent = KB.formatAngka(daftarFavorit.length) + ' buku tersimpan di favorit.';
}

function muatFavorit() {
    KB.tampilkanSkeletonKartu(favoritContainer, 4);
    favoritJumlah.textContent = 'Memuat favorit...';

    const hasil = KB.bacaFavorit();

    if (!hasil.tersedia) {
        favoritContainer.innerHTML = KB.buatState({
            error: true,
            ikon: 'bi-hdd-stack',
            judul: 'Favorit tidak dapat dibuka',
            pesan: hasil.masalah,
            aksi:
                '<div class="state-actions">' +
                    '<a class="btn-outline theme-secondary" href="katalog.html">Kembali ke katalog</a>' +
                '</div>'
        });
        favoritContainer.setAttribute('aria-busy', 'false');
        favoritJumlah.textContent = 'Favorit tidak dapat dimuat.';
        return;
    }

    if (hasil.masalah) {
        tampilkanPeringatan(hasil.masalah, 'warning');
    }

    daftarFavorit = hasil.data;
    renderDaftarFavorit();
}

favoritContainer.addEventListener('click', function (event) {
    const tombolHapus = event.target.closest('[data-hapus-id]');
    if (!tombolHapus) return;

    const id = tombolHapus.getAttribute('data-hapus-id');
    const buku = daftarFavorit.find(function (item) { return item.id === id; });
    if (!buku) return;

    const hasil = KB.hapusFavorit(id);
    if (!hasil.ok) {
        KB.tampilkanNotifikasi(hasil.pesan || 'Buku gagal dihapus dari favorit.', 'danger');
        return;
    }

    daftarFavorit = hasil.data;
    renderDaftarFavorit();
    KB.tampilkanNotifikasi('"' + buku.title + '" dihapus dari favorit.', 'success');
    favoritJumlah.focus({ preventScroll: true });
});

muatFavorit();
