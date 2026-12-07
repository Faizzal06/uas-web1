const queryString = window.location.search;
const urlParams = new URLSearchParams(queryString);
const id = urlParams.get('id')

const detailContainer = document.querySelector('#detail-container')

const FAVORIT_KEY = 'favorit';

function getFavorit() {
    const data = localStorage.getItem(FAVORIT_KEY);
    return data ? JSON.parse(data) : [];
}

function simpanFavorit(daftar) {
    localStorage.setItem(FAVORIT_KEY, JSON.stringify(daftar));
}

function isFavorit(isbn) {
    return getFavorit().some((buku) => buku.isbn13 === isbn);
}

console.log(id);

async function getData() {
    const response = await fetch(`https://khrlanamm.github.io/buku-indonesia/api/v1/books/${id}.json`);
    const book = await response.json();
    renderDetail(book)
    console.log(book);
}

function renderDetail(book){
    detailContainer.textContent = " "
    detailContainer.innerHTML= `
    <div class="row g-5 w-100">
        <div class="col-12 md:col-4 text-end">
            <img src="${book.coverUrl}" class="img-fluid rounded shadow w-100" alt="Gambar Hero">
        </div>
        <div class="col-12 md:col-8">
            <h1 class="display-5 fw-bold mb-3">${book.title}</h1>
            ${book.subtitle ? `<p class="lead text-muted mb-4">${book.subtitle}</p>` : ""}
            <table class="table table-borderless w-auto">
                <tbody>
                    <tr>
                        <td class="label-col">Penulis</td>
                        <td>${book.authors.join(', ')}</td>
                    </tr>
                    <tr>
                        <td class="label-col">Penerbit</td>
                        <td>${book.publisher}</td>
                    </tr>
                    <tr>
                        <td class="label-col">Tahun</td>
                        <td>${book.year}</td>
                    </tr>
                    <tr>
                        <td class="label-col">ISBN</td>
                        <td>${book.isbn13}</td>
                    </tr>
                    <tr>
                        <td class="label-col">Kategori</td>
                        <td>${book.categories.join(', ')}</td>
                    </tr>
                    <tr>
                        <td class="label-col">Halaman</td>
                        <td>${book.pages}</td>
                    </tr>
                </tbody>
            </table>
            <a href="${book.openLibraryUrl}" class="btn-solid theme-primary mx-auto" target="_blank">Lihat di Open Library</a>
            <button id="btn-favorit" class="btn-solid theme-primary mx-auto ms-2" type="button">
                ${isFavorit(book.isbn13) ? 'Hapus dari Favorit' : 'Simpan ke Favorit'}
            </button>
        </div>
    </div>
    `

    document.querySelector('#btn-favorit').addEventListener('click', () => {
        const tombol = document.querySelector('#btn-favorit');
        let daftar = getFavorit();

        if (isFavorit(book.id)) {
            daftar = daftar.filter((buku) => buku.id !== book.id);
            tombol.textContent = 'Simpan ke Favorit';
        } else {
            daftar.push({
                id: book.id,
                title: book.title,
                authors: book.authors,
                coverUrl: book.coverUrl
            });
            tombol.textContent = 'Hapus dari Favorit';
        }

        simpanFavorit(daftar);
    });
}

window.addEventListener('DOMContentLoaded', getData())