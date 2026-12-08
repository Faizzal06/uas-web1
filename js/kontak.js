const formKontak = document.querySelector('#form-kontak');
const statusForm = document.querySelector('#form-status');
const btnKirim = document.querySelector('#btn-kirim');
const btnResetKontak = document.querySelector('#btn-reset-kontak');

const nama = document.querySelector('#nama');
const email = document.querySelector('#email');
const subjek = document.querySelector('#subjek');
const pesan = document.querySelector('#pesan');

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let sedangMengirim = false;

function cekNama() {
    const nilai = nama.value.trim();
    if (nilai === '') return 'Nama wajib diisi.';
    if (nilai.length < 2) return 'Nama minimal 2 karakter.';
    return '';
}

function cekEmail() {
    const nilai = email.value.trim();
    if (nilai === '') return 'Email wajib diisi.';
    if (!POLA_EMAIL.test(nilai)) return 'Format email belum benar. Contoh: nama@email.com.';
    return '';
}

function cekSubjek() {
    if (subjek.value === '') return 'Pilih salah satu subjek.';
    return '';
}

function cekPesan() {
    const nilai = pesan.value.trim();
    if (nilai === '') return 'Pesan wajib diisi.';
    if (nilai.length < 10) return 'Pesan minimal 10 karakter.';
    return '';
}

const daftarField = [
    { input: nama, cek: cekNama },
    { input: email, cek: cekEmail },
    { input: subjek, cek: cekSubjek },
    { input: pesan, cek: cekPesan }
];

function tampilkanError(input, pesanError) {
    input.setAttribute('aria-invalid', 'true');

    const elemenError = document.getElementById(input.id + '-error');
    elemenError.textContent = pesanError;
    elemenError.hidden = false;
}

function bersihkanError(input) {
    input.removeAttribute('aria-invalid');

    const elemenError = document.getElementById(input.id + '-error');
    elemenError.textContent = '';
    elemenError.hidden = true;
}

function bersihkanSemuaError() {
    daftarField.forEach(function (item) {
        bersihkanError(item.input);
    });
}

function masihAdaError() {
    return daftarField.some(function (item) {
        return item.input.getAttribute('aria-invalid') === 'true';
    });
}

function tampilkanStatus(pesanStatus, jenis) {
    const ikon = jenis === 'danger' ? 'bi-exclamation-circle' : 'bi-check-circle';

    statusForm.className = 'alert theme-' + jenis + ' form-status';
    statusForm.setAttribute('role', jenis === 'danger' ? 'alert' : 'status');
    statusForm.innerHTML =
        '<i class="bi ' + ikon + '" aria-hidden="true"></i>' +
        '<span></span>';
    statusForm.querySelector('span').textContent = pesanStatus;
    statusForm.hidden = false;
    statusForm.focus();
}

function sembunyikanStatus() {
    statusForm.hidden = true;
    statusForm.textContent = '';
}

function validasiForm() {
    let pertamaInvalid = null;
    let jumlahError = 0;

    daftarField.forEach(function (item) {
        const pesanError = item.cek();

        if (pesanError) {
            tampilkanError(item.input, pesanError);
            jumlahError += 1;
            if (!pertamaInvalid) pertamaInvalid = item.input;
        } else {
            bersihkanError(item.input);
        }
    });

    return { pertamaInvalid: pertamaInvalid, jumlahError: jumlahError };
}

function aturTombolKirim(mengirim) {
    sedangMengirim = mengirim;
    btnKirim.disabled = mengirim;
    btnResetKontak.disabled = mengirim;

    btnKirim.innerHTML = mengirim
        ? 'Mengirim...'
        : '<i class="bi bi-send" aria-hidden="true"></i> Kirim pesan';
}

formKontak.addEventListener('submit', function (event) {
    event.preventDefault();
    if (sedangMengirim) return;

    sembunyikanStatus();
    const hasil = validasiForm();

    if (hasil.jumlahError > 0) {
        tampilkanStatus(
            'Ada ' + hasil.jumlahError + ' kolom yang perlu diperbaiki. Periksa pesan di bawah setiap kolom.',
            'danger'
        );
        hasil.pertamaInvalid.focus();
        return;
    }

    aturTombolKirim(true);

    setTimeout(function () {
        aturTombolKirim(false);
        formKontak.reset();
        bersihkanSemuaError();
        tampilkanStatus('Pesan berhasil dikirim. Terima kasih sudah menghubungi Katalog Baca.', 'success');
    }, 900);
});

btnResetKontak.addEventListener('click', function () {
    if (sedangMengirim) return;

    formKontak.reset();
    bersihkanSemuaError();
    sembunyikanStatus();
    nama.focus();
});

daftarField.forEach(function (item) {
    const cekPerubahan = function () {
        if (item.input.getAttribute('aria-invalid') !== 'true') return;

        if (item.cek() === '') {
            bersihkanError(item.input);
            if (!masihAdaError()) sembunyikanStatus();
        }
    };

    item.input.addEventListener('input', cekPerubahan);
    item.input.addEventListener('change', cekPerubahan);
});
