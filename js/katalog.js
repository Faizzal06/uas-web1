const API_KATALOG = 'https://khrlanamm.github.io/buku-indonesia/api/v1/search-index.json';
const JUMLAH_PER_HALAMAN = 20;

const formPencarian = document.querySelector('#form-pencarian');
const searchInput = document.querySelector('#search-input');
const kategoriSelect = document.querySelector('#kategori-select');
const btnHapusKataKunci = document.querySelector('#btn-hapus-kata-kunci');
const btnCari = document.querySelector('#btn-cari');
const btnResetFilter = document.querySelector('#btn-reset-filter');
const hasilStatus = document.querySelector('#hasil-status');
const bookContainer = document.querySelector('#book-container');
const btnMuatLagi = document.querySelector('#btn-muat-lagi');

let semuaBuku = [];
let jumlahTampil = JUMLAH_PER_HALAMAN;
let sedangMemuat = true;
let timerPencarian = null;

function setKontrolAktif(aktif) {
    searchInput.disabled = !aktif;
    kategoriSelect.disabled = !aktif;
    btnCari.disabled = !aktif;
    btnHapusKataKunci.disabled = !aktif;
}

function perbaruiTombolFilter() {
    const adaKataKunci = searchInput.value.trim() !== '';
    const adaKategori = kategoriSelect.value !== '';

    btnHapusKataKunci.hidden = !adaKataKunci;
    btnResetFilter.disabled = sedangMemuat || (!adaKataKunci && !adaKategori);
}

function isiKategori(daftarBuku) {
    const kategori = new Set();
    daftarBuku.forEach(function (buku) {
        buku.categories.forEach(function (nama) { kategori.add(nama); });
    });

    const kategoriTerpilih = kategoriSelect.value;
    kategoriSelect.innerHTML = '<option value="">Semua kategori</option>';

    Array.from(kategori)
        .sort(function (a, b) { return a.localeCompare(b, 'id'); })
        .forEach(function (nama) {
            const option = document.createElement('option');
            option.value = nama;
            option.textContent = nama;
            kategoriSelect.appendChild(option);
        });

    if (kategori.has(kategoriTerpilih)) {
        kategoriSelect.value = kategoriTerpilih;
    }
}

function cocokDenganPencarian(buku, kataKunci) {
    if (kataKunci === '') return true;

    const teksBuku = [
        buku.title,
        buku.authors.join(' '),
        buku.publisher
    ].join(' ').toLowerCase();

    return teksBuku.includes(kataKunci);
}

function renderHasil() {
    const kataKunciTampil = searchInput.value.trim();
    const kataKunci = kataKunciTampil.toLowerCase();
    const kategori = kategoriSelect.value;

    const hasil = semuaBuku.filter(function (buku) {
        const cocokKata = cocokDenganPencarian(buku, kataKunci);
        const cocokKategori = kategori === '' || buku.categories.includes(kategori);
        return cocokKata && cocokKategori;
    });

    const tampil = hasil.slice(0, jumlahTampil);
    bookContainer.setAttribute('aria-busy', 'false');

    if (hasil.length === 0) {
        const adaFilter = kataKunciTampil !== '' || kategori !== '';
        bookContainer.innerHTML = KB.buatState({
            ikon: 'bi-search',
            judul: 'Buku tidak ditemukan',
            pesan: 'Coba kata kunci lain, ubah kategori, atau reset filter.',
            aksi: adaFilter
                ? '<div class="state-actions">' +
                      '<button type="button" class="btn-outline theme-secondary" data-aksi="reset">Reset filter</button>' +
                  '</div>'
                : ''
        });
        hasilStatus.textContent = 'Tidak ada buku yang cocok.';
        btnMuatLagi.hidden = true;
        perbaruiTombolFilter();
        return;
    }

    bookContainer.innerHTML = tampil
        .map(function (buku) { return KB.buatKartuBuku(buku, { level: 2 }); })
        .join('');

    const sisa = hasil.length - tampil.length;
    btnMuatLagi.hidden = sisa <= 0;
    btnMuatLagi.textContent = 'Muat lebih banyak (' + KB.formatAngka(sisa) + ')';

    let pesanStatus = 'Menampilkan ' + KB.formatAngka(tampil.length) +
        ' dari ' + KB.formatAngka(hasil.length) + ' buku.';
    if (kataKunciTampil || kategori) {
        pesanStatus = 'Menampilkan ' + KB.formatAngka(tampil.length) +
            ' dari ' + KB.formatAngka(hasil.length) + ' hasil.';
        if (kataKunciTampil) pesanStatus += ' Kata kunci: "' + kataKunciTampil + '".';
        if (kategori) pesanStatus += ' Kategori: ' + kategori + '.';
    }
    hasilStatus.textContent = pesanStatus;

    perbaruiTombolFilter();
}

async function muatKatalog() {
    sedangMemuat = true;
    setKontrolAktif(false);
    perbaruiTombolFilter();
    btnMuatLagi.hidden = true;
    KB.tampilkanSkeletonKartu(bookContainer, 10);
    hasilStatus.textContent = 'Memuat buku...';

    try {
        const data = await KB.ambilJSON(API_KATALOG);
        if (!Array.isArray(data)) {
            throw new Error('Format data katalog tidak sesuai.');
        }

        semuaBuku = data.map(KB.normalisasiBuku).filter(Boolean);
        if (semuaBuku.length === 0) {
            throw new Error('Tidak ada buku yang bisa ditampilkan.');
        }

        isiKategori(semuaBuku);
        jumlahTampil = JUMLAH_PER_HALAMAN;
        sedangMemuat = false;
        setKontrolAktif(true);
        renderHasil();
    } catch (error) {
        sedangMemuat = false;
        semuaBuku = [];
        bookContainer.innerHTML = KB.buatState({
            error: true,
            ikon: 'bi-cloud-slash',
            judul: 'Katalog gagal dimuat',
            pesan: error.message,
            aksi:
                '<div class="state-actions">' +
                    '<button type="button" class="btn-solid theme-primary" data-aksi="ulangi">Coba lagi</button>' +
                '</div>'
        });
        bookContainer.setAttribute('aria-busy', 'false');
        hasilStatus.textContent = 'Katalog gagal dimuat.';
        btnMuatLagi.hidden = true;
        perbaruiTombolFilter();
    }
}

function resetFilter() {
    clearTimeout(timerPencarian);
    searchInput.value = '';
    kategoriSelect.value = '';
    jumlahTampil = JUMLAH_PER_HALAMAN;
    renderHasil();
    searchInput.focus();
}

searchInput.addEventListener('input', function () {
    perbaruiTombolFilter();
    clearTimeout(timerPencarian);

    timerPencarian = setTimeout(function () {
        if (sedangMemuat) return;
        jumlahTampil = JUMLAH_PER_HALAMAN;
        renderHasil();
    }, 250);
});

kategoriSelect.addEventListener('change', function () {
    if (sedangMemuat) return;
    jumlahTampil = JUMLAH_PER_HALAMAN;
    renderHasil();
});

formPencarian.addEventListener('submit', function (event) {
    event.preventDefault();
    if (sedangMemuat) return;

    clearTimeout(timerPencarian);
    jumlahTampil = JUMLAH_PER_HALAMAN;
    renderHasil();
});

btnHapusKataKunci.addEventListener('click', function () {
    searchInput.value = '';
    perbaruiTombolFilter();

    if (!sedangMemuat) {
        clearTimeout(timerPencarian);
        jumlahTampil = JUMLAH_PER_HALAMAN;
        renderHasil();
    }

    searchInput.focus();
});

btnResetFilter.addEventListener('click', function () {
    if (!sedangMemuat) resetFilter();
});

btnMuatLagi.addEventListener('click', function () {
    if (sedangMemuat) return;
    jumlahTampil += JUMLAH_PER_HALAMAN;
    renderHasil();
});

bookContainer.addEventListener('click', function (event) {
    const tombolReset = event.target.closest('[data-aksi="reset"]');
    if (tombolReset) {
        resetFilter();
        return;
    }

    const tombolUlangi = event.target.closest('[data-aksi="ulangi"]');
    if (tombolUlangi) muatKatalog();
});

muatKatalog();
