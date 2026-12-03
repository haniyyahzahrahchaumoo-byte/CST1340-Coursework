// Load the books from books.xml
async function loadBooks() {
    try {
        const response = await fetch("books.xml");

        if (!response.ok) {
            throw new Error("Could not load books.xml");
        }

        const xmlText = await response.text();

        // Convert the XML text into a document
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, "application/xml");

        // Check whether the XML contains parsing errors
        if (xmlDoc.querySelector("parsererror")) {
            throw new Error("There is an error in books.xml");
        }

        return xmlDoc;

    } catch (error) {
        console.error("Error loading books:", error);
        return null;
    }
}


function updateWishlistDisplay(bookCount) {
    const wishlistContainer = document.getElementById("wishlist-container");
    const emptyMessage = document.getElementById("empty-message");
    const wishlistCount = document.getElementById("wishlist-count");

    if (bookCount === 0) {
        wishlistContainer.style.display = "none";
        emptyMessage.style.display = "block";
    } else {
        wishlistContainer.style.display = "flex";
        emptyMessage.style.display = "none";
    }

    wishlistCount.textContent =
        `You have ${bookCount} books in your wishlist.`;
}


function getWishlist() {
    const savedWishlist = localStorage.getItem("wishlist");

    if (savedWishlist === null) {
        return [];
    }

    return JSON.parse(savedWishlist);
}


function findWishlistBooks(xmlDoc) {
    const wishlistIDs = getWishlist();
    const allBooks = xmlDoc.querySelectorAll("book");

    const wishlistBooks = [];

    allBooks.forEach(book => {
        const bookID = book.getAttribute("id");

        if (wishlistIDs.includes(bookID)) {
            wishlistBooks.push(book);
        }
    });

    return wishlistBooks;
}



function createBookCard(book) {

    const id = book.getAttribute("id");
    const isbn = book.querySelector("isbn").textContent.trim();

    const coverURL =
        `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg`;

    const bookDetailsURL = `book.html#isbn-${isbn}`;

    const title = book.querySelector("title").textContent.trim();

    const firstName =
        book.querySelector("author > firstname")?.textContent.trim() || "";

    const lastName =
        book.querySelector("author > lastname")?.textContent.trim() || "";

    const author = `${firstName} ${lastName}`.trim();

    const genres = Array.from(book.querySelectorAll("genres > genre"))
        .map(genre => genre.textContent.trim())
        .filter(genre => genre !== "");

    const genreText = genres.join(", ");

    const price = book.querySelector("price").textContent.trim();

    const availability =
        book.querySelector("availability")?.textContent.trim() || "";

    const quantity =
        book.querySelector("quantity")?.textContent.trim() || "0";

    // Determine the book's availability
    let stockText = "";
    const status = availability.toLowerCase();

    if (status === "coming soon") {
        stockText = " (coming soon)";
    } else if (
        status === "out of stock" ||
        (!status && Number(quantity) <= 0)
    ) {
        stockText = " (out of stock)";
    }

    // Create the book card
    const card = document.createElement("div");
    card.classList.add("book-card");

    card.innerHTML = `
        <a href="${bookDetailsURL}" class="wishlist-book-link">
            <div class="cover">
                <img src="${coverURL}" alt="Cover of ${title}">
            </div>
        </a>

        <a href="${bookDetailsURL}" class="wishlist-book-link">
            <h3>${title}</h3>
        </a>

        <p class="author">By ${author}</p>

        <p class="book-genres">${genreText}</p>

        <p class="price">
            Rs ${price}${stockText}
        </p>

        <button class="remove-btn" data-id="${id}">
            Remove
        </button>
    `;

    return card;
}

loadBooks().then(xmlDoc => {
    if (xmlDoc) {
        const savedBooks = findWishlistBooks(xmlDoc);
        const container = document.getElementById("wishlist-container");

        savedBooks.forEach(book => {
            container.appendChild(createBookCard(book));
        });
    }
});


function removeFromWishlist(bookID) {
    let wishlist = getWishlist();

    wishlist = wishlist.filter(id => id !== bookID);

    localStorage.setItem("wishlist", JSON.stringify(wishlist));
}


function displayWishlist(xmlDoc) {
    const wishlistBooks = findWishlistBooks(xmlDoc);
    const container = document.getElementById("wishlist-container");

    container.innerHTML = "";

    wishlistBooks.forEach(book => {
        const card = createBookCard(book);
        container.appendChild(card);
    });

    updateWishlistDisplay(wishlistBooks.length);
}


document.getElementById("wishlist-container").addEventListener("click", function(event) {
    if (event.target.classList.contains("remove-btn")) {
        const bookID = event.target.dataset.id;

        removeFromWishlist(bookID);

        loadBooks().then(xmlDoc => {
            if (xmlDoc) {
                displayWishlist(xmlDoc);
            }
        });
    }
});

loadBooks().then(xmlDoc => {
    if (xmlDoc) {
        displayWishlist(xmlDoc);
    }
});