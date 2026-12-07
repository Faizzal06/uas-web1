const favoritContainer = document.querySelector('#favorit-container')

function getFavorit() {
    const data = localStorage.getItem('favorit');
    return data ? JSON.parse(data) : [];
}

function renderFavorit(books) {
    favoritContainer.innerHTML = "";

    if (books.length === 0) {
        favoritContainer.innerHTML = `
            <div class="col-12">
                <p class="text-muted">
                    Belum ada buku favorit. <a href="katalog.html">Cari buku di katalog</a> lalu simpan dari halaman detail.
                </p>
            </div>
        `;
        return;
    }

    books.forEach(book => {
        const bookElement = document.createElement("div");
        bookElement.classList.add("col");
        bookElement.innerHTML = `
            <div class="card h-100">
                <img src="${book.coverUrl}" class="card-img-top" alt="${book.title}" loading="lazy">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${book.title}</h5>
                    <p class="card-text text-muted">${book.authors.join(', ')}</p>
                    <a href="detail.html?id=${book.id}" class="btn-solid theme-primary mx-auto mt-auto">Lihat Detail</a>
                </div>
            </div>
        `;
        favoritContainer.appendChild(bookElement);
    });
}

document.addEventListener("DOMContentLoaded", () => {
    renderFavorit(getFavorit());
});
