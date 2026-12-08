const API_KATALOG = 'https://khrlanamm.github.io/buku-indonesia/api/v1/search-index.json';

const rekomendasiContainer = document.querySelector('#rekomendasi-container');
const rekomendasiStatus = document.querySelector('#rekomendasi-status');
const statBuku = document.querySelector('#stat-buku');
const statPenulis = document.querySelector('#stat-penulis');
const statKategori = document.querySelector('#stat-kategori');

function pilihAcak(daftar, jumlah) {
    const salinan = daftar.slice();
    const hasil = [];

    while (hasil.length < jumlah && salinan.length > 0) {
        const index = Math.floor(Math.random() * salinan.length);
        hasil.push(salinan.splice(index, 1)[0]);
    }

    return hasil;
}

function perbaruiStatistik(semuaBuku) {
    const penulis = new Set();
    const kategori = new Set();

    semuaBuku.forEach(function (buku) {
        buku.authors.forEach(function (nama) { penulis.add(nama); });
        buku.categories.forEach(function (nama) { kategori.add(nama); });
    });

    statBuku.textContent = KB.formatAngka(semuaBuku.length);
    statPenulis.textContent = KB.formatAngka(penulis.size);
    statKategori.textContent = KB.formatAngka(kategori.size);
}

async function muatRekomendasi() {
    KB.tampilkanSkeletonKartu(rekomendasiContainer, 6);
    rekomendasiStatus.textContent = 'Memuat rekomendasi buku.';

    try {
        const data = await KB.ambilJSON(API_KATALOG);
        if (!Array.isArray(data)) {
            throw new Error('Format data katalog tidak sesuai.');
        }

        const semuaBuku = data.map(KB.normalisasiBuku).filter(Boolean);
        if (semuaBuku.length === 0) {
            throw new Error('Tidak ada buku yang bisa ditampilkan.');
        }

        const denganSampul = semuaBuku.filter(function (buku) { return buku.coverUrl; });
        const kandidat = denganSampul.length >= 6 ? denganSampul : semuaBuku;
        const pilihan = pilihAcak(kandidat, 6);

        rekomendasiContainer.innerHTML = pilihan
            .map(function (buku) { return KB.buatKartuBuku(buku, { level: 3 }); })
            .join('');
        rekomendasiContainer.setAttribute('aria-busy', 'false');
        rekomendasiStatus.textContent = 'Rekomendasi buku berhasil dimuat.';

        perbaruiStatistik(semuaBuku);
    } catch (error) {
        rekomendasiContainer.innerHTML = KB.buatState({
            error: true,
            ikon: 'bi-cloud-slash',
            judul: 'Rekomendasi belum bisa dimuat',
            pesan: error.message,
            aksi:
                '<div class="state-actions">' +
                    '<button type="button" class="btn-solid theme-primary" data-aksi="ulangi">Coba lagi</button>' +
                '</div>'
        });
        rekomendasiContainer.setAttribute('aria-busy', 'false');
        rekomendasiStatus.textContent = 'Gagal memuat rekomendasi buku.';
    }
}

rekomendasiContainer.addEventListener('click', function (event) {
    const tombolUlangi = event.target.closest('[data-aksi="ulangi"]');
    if (tombolUlangi) muatRekomendasi();
});

muatRekomendasi();
