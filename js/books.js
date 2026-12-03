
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


async function loadBookContentXML() {

    const response = await fetch("book-details.xml");

    if (!response.ok) {
        throw new Error("Could not load book-details.xml");
    }

    const xmlText = await response.text();

    const parser = new DOMParser();
    const contentDoc = parser.parseFromString(
        xmlText,
        "application/xml"
    );

    if (contentDoc.querySelector("parsererror")) {
        throw new Error("Invalid book-details.xml document");
    }

    return contentDoc;
}


function getISBN(article) {
    return article.id.replace("isbn-", "");
}

function findBookID(xmlDoc, isbn) {

    const books = xmlDoc.documentElement.children;

    for (const book of books) {

        if (book.tagName !== "book") continue;

        const isbnElement = book.querySelector("isbn");

        if (!isbnElement) continue;

        const bookISBN = isbnElement.textContent;

        if (bookISBN === isbn) {
            return book.getAttribute("id");
        }
    }

    return null;
}


function showNotification(message) {

    const notification = document.getElementById("wishlist-notification");
    const notificationMessage = document.getElementById("notification-message");

    if (!notification || !notificationMessage) {
        console.warn("Wishlist notification elements not found.");
        return;
    }

    notificationMessage.textContent = message;
    notification.classList.add("show");

}

function addToWishlist(bookID) {
    const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

    if (!wishlist.includes(bookID)) {
        wishlist.push(bookID);
        localStorage.setItem("wishlist", JSON.stringify(wishlist));
    }
}


function isInWishlist(bookID) {
    const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

    return wishlist.includes(bookID);
}


async function loadBookXSL() {
    const response = await fetch("book-details.xsl");

    if (!response.ok) {
        throw new Error("Could not load book-details.xsl");
    }

    const xslText = await response.text();

    const parser = new DOMParser();
    const xslDoc = parser.parseFromString(xslText, "application/xml");

    if (xslDoc.querySelector("parsererror")) {
        throw new Error("Invalid XSLT document");
    }

    return xslDoc;
}


async function generateBookDetails() {

    // Load both XML documents
    const xmlDoc = await loadBookXML();
    const contentDoc = await loadBookContentXML();

    // Add the editorial content to the XML document
    const contentRoot = xmlDoc.importNode(
        contentDoc.documentElement,
        true
    );

    xmlDoc.documentElement.appendChild(contentRoot);

    // Keep the original book data available for wishlist buttons
    window.bookXMLDocument = xmlDoc;

    const xslDoc = await loadBookXSL();

    // Create the XSLT processor
    const processor = new XSLTProcessor();
    processor.importStylesheet(xslDoc);

    // Transform XML into HTML
    const generatedHTML = processor.transformToFragment(
        xmlDoc,
        document
    );

    // Temporarily store generated HTML
    const temporaryContainer = document.createElement("div");
    temporaryContainer.appendChild(generatedHTML);

    // Find each book article
    document.querySelectorAll(".book-page").forEach(article => {

        const isbn = getISBN(article);

        // Find matching generated book
        const generatedBook = temporaryContainer.querySelector(
            `[data-isbn="${isbn}"]`
        );

        console.log("Current article ISBN:", isbn);
        console.log("Matching generated book:", generatedBook);

        if (generatedBook) {
            console.log(
                "Generated content:",
                generatedBook.innerHTML
            );
        }

        if (!generatedBook) {
            console.warn("Book not found:", isbn);
            return;
        }

        // Match generated elements to HTML placeholders
        const elementsToInsert = [
            [".generated-cover", ".xml-cover"],
            [".generated-genres", ".xml-genres"],
            [".generated-title", ".xml-title"],
            [".generated-author", ".xml-author"],
            [".generated-stock", ".xml-stock"],
            [".generated-details", ".xml-details"],
            [".generated-hook", ".xml-hook"],
            [".generated-synopsis", ".xml-synopsis"],
            [".generated-reviews", ".xml-reviews"],
            [".generated-recommendations", ".xml-recommendations"]
        ];

        elementsToInsert.forEach(([source, target]) => {

            const generatedElement = generatedBook.querySelector(source);
            const placeholder = article.querySelector(target);

            if (generatedElement && placeholder) {

                placeholder.replaceWith(
                    generatedElement.cloneNode(true)
                );

            }

        });

    });

}

    // Find all book articles
    
function initialiseWishlistButtons() {

    document.querySelectorAll(".book-page").forEach(article => {

        const button = article.querySelector(".add-to-wishlist");

        if (!button) return;

        const isbn = getISBN(article);
        const xmlDoc = window.bookXMLDocument;

        if (!xmlDoc) return;

        const bookID = findBookID(xmlDoc, isbn);

        if (bookID === null) return;

        // Set the initial button state
        if (isInWishlist(bookID)) {
            button.textContent = "Added to Wishlist";
            button.disabled = true;
        }

        // Handle clicks
        button.addEventListener("click", () => {

            const alreadyAdded = isInWishlist(bookID);

            if (alreadyAdded) {
                showNotification("This book is already in your wishlist.");
                return;
            }

            addToWishlist(bookID);

            button.textContent = "Added to Wishlist";
            button.disabled = true;

            showNotification("Book added to your wishlist!");

        });

    });

}

async function initialiseBookPage() {

    try {
        await generateBookDetails();

        initialiseWishlistButtons();

    } catch (error) {
        console.error("Error initialising book page:", error);
    }

}

initialiseBookPage();


document.getElementById("continue-browsing-btn")
.addEventListener("click", function() {

    document.getElementById("wishlist-notification")
        .classList.remove("show");

});

function updateCartCounter() {
    const cartCounter = document.getElementById("cart-counter");

    if (!cartCounter) return;

    const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

    cartCounter.textContent = wishlist.length;
}

updateCartCounter();
