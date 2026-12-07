const bookContainer = document.querySelector('#book-container')
const searchInput = document.querySelector('#search-input')

let semuaBuku = [];

function renderBooks(books) {
    bookContainer.innerHTML = "";

    if (books.length === 0) {
        bookContainer.innerHTML = `<p class="text-muted">Buku tidak ditemukan.</p>`;
        return;
    }

    books.forEach(book => {
        const bookElement = document.createElement("div");
        bookElement.classList.add("col");
        const cover = book.v ? `https://covers.openlibrary.org/b/id/${book.v}-M.jpg` : `https://placehold.co/450x650`;
        bookElement.innerHTML = `
            <div class="card h-100">
                <img src="${cover}" class="card-img-top" alt="${book.t}" loading="lazy" decoding="asyc">
                <div class="card-body">
                    <h5 class="card-title">${book.t}</h5>
                    <p class="card-text text-muted">${book.a.join(', ')}</p>
                    ${book.i ? `<a href="detail.html?id=${book.i}" class="btn-solid theme-primary mx-auto">Lihat Detail</a>` : ""}
                </div>
            </div>
        `;
        bookContainer.appendChild(bookElement);
    });
}

function cariBuku() {
    const kataKunci = searchInput.value.toLowerCase();
    const hasil = semuaBuku.filter((book) =>
        book.t.toLowerCase().includes(kataKunci) ||
        book.a.join(', ').toLowerCase().includes(kataKunci)
    );
    renderBooks(hasil.slice(0, 20));
}

async function getData() {
    const response = await fetch("https://khrlanamm.github.io/buku-indonesia/api/v1/search-index.json");
    semuaBuku = await response.json();
    renderBooks(semuaBuku.slice(0, 20));
    searchInput.addEventListener('input', cariBuku);
}

document.addEventListener("DOMContentLoaded", () => {
    getData();
});