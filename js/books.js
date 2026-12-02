
async function loadBookXML() {
    const response = await fetch("books.xml");

    if (!response.ok) {
        throw new Error("Could not load books.xml");
    }

    const xmlText = await response.text();

    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, "application/xml");

    if (xmlDoc.querySelector("parsererror")) {
        throw new Error("Invalid XML document");
    }

    return xmlDoc;
}


function getISBN(article) {
    return article.id.replace("isbn-", "");
}


function findBookID(xmlDoc, isbn) {
    const books = xmlDoc.querySelectorAll("book");

    for (const book of books) {
        const bookISBN = book.querySelector("isbn").textContent;

        if (bookISBN === isbn) {
            return book.getAttribute("id");
        }
    }

    return null;
}


function addToWishlist(bookID) {
    let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

    if (wishlist.includes(bookID)) {
        alert("This book is already in your wishlist!");
        return;
    }

    wishlist.push(bookID);

    localStorage.setItem("wishlist", JSON.stringify(wishlist));

    alert("Book added to your wishlist!");
}

function isInWishlist(bookID) {
    const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

    return wishlist.includes(bookID);
}


document.querySelectorAll(".book-page").forEach(async article => {
    const button = article.querySelector(".add-to-wishlist");

    if (!button) return;

    try {
        const xmlDoc = await loadBookXML();
        const isbn = getISBN(article);
        const bookID = findBookID(xmlDoc, isbn);

        if (bookID === null) return;

        // Set the initial button state
        if (isInWishlist(bookID)) {
            button.textContent = "Added to Wishlist";
            button.disabled = true;
        }

        // Handle clicks
        button.addEventListener("click", () => {
            addToWishlist(bookID);

            button.textContent = "Added to Wishlist";
            button.disabled = true;
        });

    } catch (error) {
        console.error("Error loading book:", error);
    }
    });