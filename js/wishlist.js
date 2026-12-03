// Checkout settings
const DELIVERY_FEE = 150;
const FREE_DELIVERY_LIMIT = 1000;
const INSTAGRAM_URL =
    "https://www.instagram.com/bookshop_corner?lqvp=NnF5MGJhdDZ4ZG9j&utm_source=qr";
// Temporary selection for the current order
let currentOrder = [];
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

    const wishlistContainer =
        document.getElementById("wishlist-container");

    const emptyMessage =
        document.getElementById("empty-message");

    const wishlistCount =
        document.getElementById("wishlist-count");

    const continueShopping =
        document.getElementById("continue-shopping");

    const cartCounter =
        document.getElementById("cart-counter");

    const checkoutTrigger =
    document.getElementById("checkout-trigger-container");

    // Update the cart display
    if (bookCount === 0) {

        wishlistContainer.style.display = "none";
        emptyMessage.style.display = "block";
        continueShopping.style.display = "none";
        checkoutTrigger.style.display = "none";
        document.getElementById("checkout-section").style.display = "none";

    } else {

        wishlistContainer.style.display = "flex";
        emptyMessage.style.display = "none";
        continueShopping.style.display = "block";
        checkoutTrigger.style.display = "flex";

    }


    // Update the cart description
    wishlistCount.textContent =
        `You have ${bookCount} books in your cart.`;


    // Update the navigation counter
    if (cartCounter) {
        cartCounter.textContent = bookCount;
    }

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

  allBooks.forEach((book) => {
    const bookID = book.getAttribute("id");

    if (wishlistIDs.includes(bookID)) {
      wishlistBooks.push(book);
    }
  });

  return wishlistBooks;
}

function findOrderBooks(xmlDoc) {
    const books = Array.from(xmlDoc.getElementsByTagName("book"));

    return books.filter(book =>
        currentOrder.includes(book.getAttribute("id"))
    );
}

function displayOrderBooks(xmlDoc) {
    const container = document.getElementById("order-book-list");

    container.innerHTML = "";

    const orderBooks = findOrderBooks(xmlDoc);

    if (orderBooks.length === 0) {
        container.innerHTML = `
            <p class="empty-order-message">
                No books selected for this order.
                Your saved cart has not been changed.
            </p>
        `;
        return;
    }

    orderBooks.forEach(book => {
        const bookID = book.getAttribute("id");
        const title = book.getElementsByTagName("title")[0]?.textContent || "Untitled";
        const author = book.getElementsByTagName("author")[0]?.textContent || "Unknown author";
        const price = book.getElementsByTagName("price")[0]?.textContent || "0";
        const isbn = book.getAttribute("isbn");
        const image = `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg`;

        const card = document.createElement("div");
        card.className = "cart-book-card";

        card.innerHTML = `
            <img class="cart-book-cover" src="${image}" alt="${title}">

            <div class="cart-book-details">
                <h3 class="cart-book-title">${title}</h3>
                <p class="cart-book-author">${author}</p>
                <p class="cart-book-price">Rs ${Number(price).toFixed(2)}</p>
            </div>

            <button class="cart-remove-btn" data-id="${bookID}">
                Remove
            </button>
        `;

        container.appendChild(card);
    });
}


function updateOrderCheckout(xmlDoc) {

    const orderBooks = findOrderBooks(xmlDoc);

    let subtotal = 0;
    let hasUnavailableBooks = false;

    orderBooks.forEach(book => {

        const price = Number(
            book.getElementsByTagName("price")[0]?.textContent || 0
        );

        subtotal += price;

        if (!isBookOrderable(book)) {
            hasUnavailableBooks = true;
        }

    });

    // Get selected delivery method
    const deliveryMethod = document.querySelector(
        'input[name="delivery-method"]:checked'
    )?.value;

    // Show the correct details section
    const pickupDetails = document.getElementById("pickup-details");
    const deliveryDetails = document.getElementById("delivery-details");

    const pickupDate = document.getElementById("pickup-date");
    const pickupTime = document.getElementById("pickup-time");
    const deliveryAddress = document.getElementById("delivery-address");

    if (deliveryMethod === "pickup") {

        pickupDetails.style.display = "block";
        deliveryDetails.style.display = "none";

        pickupDate.required = true;
        pickupTime.required = true;
        deliveryAddress.required = false;

    } else {

        pickupDetails.style.display = "none";
        deliveryDetails.style.display = "block";

        pickupDate.required = false;
        pickupTime.required = false;
        deliveryAddress.required = true;

    }

    // Calculate delivery fee
    let deliveryFee = 0;

    if (
        deliveryMethod === "delivery" &&
        subtotal < FREE_DELIVERY_LIMIT
    ) {
        deliveryFee = DELIVERY_FEE;
    }

    const total = subtotal + deliveryFee;

    // Update price display
    document.getElementById("cart-subtotal").textContent =
        `Rs ${subtotal.toFixed(2)}`;

    document.getElementById("delivery-fee").textContent =
        `Rs ${deliveryFee.toFixed(2)}`;

    document.getElementById("cart-total").textContent =
        `Rs ${total.toFixed(2)}`;

    // Update delivery message
    const deliveryMessage = document.getElementById("delivery-message");

    if (deliveryMethod === "pickup") {

        deliveryMessage.textContent =
            "Pick-up selected. No additional charges.";

    } else if (subtotal < FREE_DELIVERY_LIMIT) {

        deliveryMessage.textContent =
            `A delivery fee of Rs ${DELIVERY_FEE} applies to orders below Rs ${FREE_DELIVERY_LIMIT}.`;

    } else {

        deliveryMessage.textContent =
            "Congratulations! Your order qualifies for free delivery.";

    }

    // Check book availability
    const warning = document.getElementById("stock-warning");
    const confirmButton = document.getElementById("confirm-order-btn");

    warning.style.display =
        hasUnavailableBooks || orderBooks.length === 0 ? "block" : "none";

    if (hasUnavailableBooks) {

        warning.textContent =
            "Some books in your order are unavailable. Please remove them before proceeding.";

    } else if (orderBooks.length === 0) {

        warning.textContent =
            "Please select at least one book for your order.";

    }

    confirmButton.disabled =
        hasUnavailableBooks || orderBooks.length === 0;

}

document.getElementById("order-book-list").addEventListener("click", function(event) {
    if (event.target.classList.contains("cart-remove-btn")) {
        const bookID = event.target.getAttribute("data-id");

        // Remove the book from the current order only
        currentOrder = currentOrder.filter(id => id !== bookID);

        // Refresh the order summary
        displayOrderBooks(window.cartXMLDocument);
        updateOrderCheckout(window.cartXMLDocument);
    }
});

function createBookCard(book) {

    const id = book.getAttribute("id");
    const orderedBooks = JSON.parse(
    localStorage.getItem("orderedBooks") || "[]"
    );

    const isOrdered = orderedBooks.includes(id);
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

    const card = document.createElement("div");
    card.classList.add("book-card");

  card.innerHTML = `
        <a href="${bookDetailsURL}" class="wishlist-book-link">
            <div class="cover">
                <img src="${coverURL}" alt="Cover of ${title}">
            </div>
        </a>

        ${isOrdered ? `
            <div class="badges">
                <span class="badge ordered-badge">ORDERED</span>
            </div>
        ` : ""}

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


function createOrderBookCard(book) {

    const id = book.getAttribute("id");
    const isbn = book.querySelector("isbn").textContent.trim();
    const title = book.querySelector("title").textContent.trim();

    const firstName =
        book.querySelector("author > firstname")?.textContent.trim() || "";

    const lastName =
        book.querySelector("author > lastname")?.textContent.trim() || "";

    const author = `${firstName} ${lastName}`.trim();

    const price = book.querySelector("price").textContent.trim();

    const coverURL =
        `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg`;

    const card = document.createElement("div");
    card.classList.add("cart-book-card");

    card.innerHTML = `
        <a href="book.html#isbn-${isbn}" class="cart-book-cover">
            <img src="${coverURL}" alt="Cover of ${title}">
        </a>

        <div class="cart-book-details">
            <a href="book.html#isbn-${isbn}" class="cart-book-title">
                <h3>${title}</h3>
            </a>

            <p class="cart-book-author">By ${author}</p>

            <p class="cart-book-price">Rs ${price}</p>
        </div>

        <button class="remove-btn cart-remove-btn" data-id="${id}">
            Remove
        </button>
    `;

    return card;
}

function displayOrderBooks(xmlDoc) {

    const orderBookList =
        document.getElementById("order-book-list");

    orderBookList.innerHTML = "";

    const allBooks = xmlDoc.querySelectorAll("book");

    allBooks.forEach(book => {

        const bookID = book.getAttribute("id");

        if (currentOrder.includes(bookID)) {

            const card = createOrderBookCard(book);

            orderBookList.appendChild(card);

        }

    });

}

function removeFromWishlist(bookID) {
  let wishlist = getWishlist();

  wishlist = wishlist.filter((id) => id !== bookID);

  localStorage.setItem("wishlist", JSON.stringify(wishlist));
}



function displayWishlist(xmlDoc) {

    window.cartXMLDocument = xmlDoc;

    const wishlistBooks = findWishlistBooks(xmlDoc);

    // Check whether the cart contains any ordered books
    const orderedBooks = JSON.parse(
        localStorage.getItem("orderedBooks") || "[]"
    );

    const cartIDs = wishlistBooks.map(
        book => book.getAttribute("id")
    );

    const hasOrderedBooks = cartIDs.some(
        id => orderedBooks.includes(id)
    );

    document.getElementById("remove-ordered-container").style.display =
        hasOrderedBooks ? "block" : "none";

    const container =
        document.getElementById("wishlist-container");

    const orderBookList =
        document.getElementById("order-book-list");

    container.innerHTML = "";
    orderBookList.innerHTML = "";

    wishlistBooks.forEach(book => {

        container.appendChild(createBookCard(book));

        orderBookList.appendChild(createOrderBookCard(book));

    });

    updateWishlistDisplay(wishlistBooks.length);

    updateCheckout(wishlistBooks);

}


document.getElementById("wishlist-container").addEventListener("click", function(event) {

    if (event.target.classList.contains("remove-btn")) {

        const bookID = event.target.dataset.id;

        // Remove the book from the ordered books list
        let orderedBooks = JSON.parse(
            localStorage.getItem("orderedBooks") || "[]"
        );

        orderedBooks = orderedBooks.filter(id => id !== bookID);

        localStorage.setItem(
            "orderedBooks",
            JSON.stringify(orderedBooks)
        );

        // Remove the book from the saved cart
        removeFromWishlist(bookID);

        // Refresh the cart
        loadBooks().then(xmlDoc => {
            if (xmlDoc) {
                displayWishlist(xmlDoc);
            }
        });
    }
  });

loadBooks().then((xmlDoc) => {
  if (xmlDoc) {
    displayWishlist(xmlDoc);
  }
});

function updateCheckout(wishlistBooks) {

    const checkoutSection =
        document.getElementById("checkout-section");

    const subtotalElement =
        document.getElementById("cart-subtotal");

    const deliveryFeeElement =
        document.getElementById("delivery-fee");

    const totalElement =
        document.getElementById("cart-total");

    const deliveryMessage =
        document.getElementById("delivery-message");

    const stockWarning =
        document.getElementById("stock-warning");

    const checkoutButton =
        document.getElementById("checkout-btn");


    // Hide checkout if the cart is empty
    if (wishlistBooks.length === 0) {

        checkoutTrigger.style.display = "flex";
        return;

    }


    // Calculate subtotal
    let subtotal = 0;

    wishlistBooks.forEach(book => {

        const priceText =
            book.querySelector("price").textContent.trim();

        const price = Number(
            priceText.replace(/[^0-9.]/g, "")
        );

        subtotal += price;

    });


    // Get selected delivery method
    const selectedMethod =
        document.querySelector(
            'input[name="delivery-method"]:checked'
        ).value;


    // Calculate delivery fee
    let deliveryFee = 0;

    if (selectedMethod === "delivery") {

        if (subtotal < FREE_DELIVERY_LIMIT) {

            deliveryFee = DELIVERY_FEE;

            deliveryMessage.textContent =
                `A delivery fee of Rs ${DELIVERY_FEE} applies to orders below Rs ${FREE_DELIVERY_LIMIT}.`;

        } else {

            deliveryMessage.textContent =
                "Congratulations! Your order qualifies for free delivery.";

        }

    } else {

        deliveryMessage.textContent =
            "Pick-up selected. No additional charges.";

    }


    // Calculate total
    const total = subtotal + deliveryFee;


    // Display amounts
    subtotalElement.textContent =
        `Rs ${subtotal.toFixed(2)}`;

    deliveryFeeElement.textContent =
        `Rs ${deliveryFee.toFixed(2)}`;

    totalElement.textContent =
        `Rs ${total.toFixed(2)}`;

}

// Listen for changes in delivery preference
document.querySelectorAll('input[name="delivery-method"]').forEach(radio => {
    radio.addEventListener("change", function() {

        if (window.cartXMLDocument) {
            updateOrderCheckout(window.cartXMLDocument);
        }

        // Clear the old confirmation preview
        document.getElementById("order-summary-preview").textContent = "";
        document.getElementById("copy-message").textContent = "";
    });
});

function isBookOrderable(book) {

    const availability =
        book.querySelector("availability")
        ?.textContent.trim().toLowerCase() || "";

    const quantity =
        Number(
            book.querySelector("quantity")
            ?.textContent.trim() || 0
        );

    if (
        availability === "out of stock" ||
        availability === "coming soon" ||
        quantity <= 0
    ) {
        return false;
    }

    return true;
}

function generateOrderSummary() {
    let summary = "BOOKSHOP CORNER - ORDER DETAILS\n";
    summary += "==============================\n\n";

    // Customer details
    const name = document.getElementById("customer-name").value.trim();
    const phone = document.getElementById("customer-phone").value.trim();
    const email = document.getElementById("customer-email").value.trim();

    summary += "CUSTOMER DETAILS\n";
    summary += `Name: ${name}\n`;
    summary += `Contact Number: ${phone}\n`;

    if (email) {
        summary += `Email: ${email}\n`;
    }

    summary += "\nBOOKS ORDERED\n";

    let subtotal = 0;

    currentOrder.forEach(bookID => {
        const book = window.cartXMLDocument.querySelector(
            `book[id="${bookID}"]`
        );

        if (book) {
            const title = book.querySelector("title")?.textContent || "Unknown title";
            const author = book.querySelector("author")?.textContent || "Unknown author";
            const price = parseFloat(book.querySelector("price")?.textContent || 0);

            subtotal += price;

            summary += `- ${title} by ${author} - Rs ${price.toFixed(2)}\n`;
        }
    });

    const deliveryMethod = document.querySelector(
        'input[name="delivery-method"]:checked'
    ).value;

    let deliveryFee = 0;

    if (deliveryMethod === "delivery" && subtotal < FREE_DELIVERY_LIMIT) {
        deliveryFee = DELIVERY_FEE;
    }

    const total = subtotal + deliveryFee;

    summary += "\nORDER DETAILS\n";
    summary += `Subtotal: Rs ${subtotal.toFixed(2)}\n`;

    if (deliveryMethod === "pickup") {
        const date = document.getElementById("pickup-date").value;
        const time = document.getElementById("pickup-time").value;

        summary += "Delivery Method: Pick-up\n";
        summary += `Preferred Date: ${date}\n`;
        summary += `Preferred Time: ${time}\n`;
    } else {
        const address = document.getElementById("delivery-address").value.trim();
        const directions = document.getElementById("delivery-directions").value.trim();

        summary += "Delivery Method: Delivery\n";
        summary += `Address: ${address}\n`;

        if (directions) {
            summary += `Additional Directions: ${directions}\n`;
        }
    }

    summary += `Delivery Fee: Rs ${deliveryFee.toFixed(2)}\n`;
    summary += `TOTAL: Rs ${total.toFixed(2)}\n`;

    return summary;
}
// Reveal the order summary
document.getElementById("checkout-btn").addEventListener("click", function() {

    // Get all books currently in the saved cart
    const cartBooks = findWishlistBooks(window.cartXMLDocument);

    const orderedBooks = JSON.parse(
        localStorage.getItem("orderedBooks") || "[]"
    );

    // Select books that are available and haven't been ordered
    currentOrder = cartBooks
        .filter(book => isBookOrderable(book))
        .filter(book => !orderedBooks.includes(book.getAttribute("id")))
        .map(book => book.getAttribute("id"));

    // Count books excluded from this order
    const unavailableCount = cartBooks.filter(
        book => !isBookOrderable(book)
    ).length;

    const orderedCount = cartBooks.filter(
        book => orderedBooks.includes(book.getAttribute("id"))
    ).length;

    // Display the selected books
    displayOrderBooks(window.cartXMLDocument);

    // Calculate the order totals
    updateOrderCheckout(window.cartXMLDocument);

    // Show the order summary
    document.getElementById("checkout-section").style.display = "block";
    document.getElementById("checkout-trigger-container").style.display = "none";

    // Explain if some books were excluded
    const warning = document.getElementById("stock-warning");

    if (unavailableCount > 0 || orderedCount > 0) {
        warning.textContent =
            `${unavailableCount} unavailable and ${orderedCount} already ordered book(s) were left out. They are still in your cart.`;

        warning.style.display = "block";
    } else {
        warning.style.display = "none";
    }
});

document.getElementById("copy-order-btn")
.addEventListener("click", async function() {

    const summary = generateOrderSummary();

    const copyMessage =
        document.getElementById("copy-message");

    try {

        await navigator.clipboard.writeText(summary);

        copyMessage.textContent =
            "Order summary copied! You can paste it into Instagram.";

    } catch (error) {

        copyMessage.textContent =
            "Unable to copy automatically. Please copy the summary manually.";

    }

});

document.getElementById("instagram-btn").addEventListener("click", function() {

    waitingForInstagramReturn = true;

    window.open(INSTAGRAM_URL, "_blank");

});

document.getElementById("cancel-order-btn")
.addEventListener("click", function() {

    document.getElementById("order-confirmation")
        .style.display = "none";

    document.getElementById("checkout-section")
        .style.display = "block";

});

document.getElementById("confirm-success-btn").addEventListener("click", function() {

    // Get books that have already been ordered
    let orderedBooks = JSON.parse(
        localStorage.getItem("orderedBooks") || "[]"
    );

    // Add the books from this order
    currentOrder.forEach(bookID => {
        if (!orderedBooks.includes(bookID)) {
            orderedBooks.push(bookID);
        }
    });

    // Save the updated ordered books list
    localStorage.setItem("orderedBooks", JSON.stringify(orderedBooks));

    // Reset the current order
    currentOrder = [];

    // Hide the confirmation notification
    document.getElementById("successful-order").classList.remove("show");

    // Refresh the cart
    loadBooks().then(xmlDoc => {
        if (xmlDoc) {
            document.getElementById("checkout-section").style.display = "none";
            document.getElementById("order-confirmation").style.display = "none";

            displayWishlist(xmlDoc);
        }
    });

});


document.getElementById("order-book-list")
.addEventListener("click", function(event) {

    if (event.target.classList.contains("cart-remove-btn")) {

        const bookID = event.target.dataset.id;

        // Remove only from the temporary order
        currentOrder = currentOrder.filter(id => id !== bookID);

        loadBooks().then(xmlDoc => {

            if (xmlDoc) {

                displayOrderBooks(xmlDoc);

                updateOrderCheckout(xmlDoc);

            }

        });

    }

});


// Continue from the order summary to Instagram confirmation
document.getElementById("confirm-order-btn")
.addEventListener("click", function() {

    const checkoutForm = document.getElementById("checkout-form");

    // Check that all required fields are filled in
    if (!checkoutForm.reportValidity()) {
        return;
    }

    const summary = generateOrderSummary();

    document.getElementById("order-summary-preview").textContent = summary;

    document.getElementById("checkout-section").style.display = "none";
    document.getElementById("order-confirmation").style.display = "block";

    document.getElementById("order-confirmation")
        .scrollIntoView({ behavior: "smooth" });
});

document.getElementById("keep-cart-btn").addEventListener("click", function() {

    document.getElementById("successful-order").classList.remove("show");

    document.getElementById("order-confirmation").style.display = "none";

    document.getElementById("checkout-section").style.display = "block";

});

document.addEventListener("visibilitychange", function() {

    if (
        document.visibilityState === "visible" &&
        waitingForInstagramReturn
    ) {
        waitingForInstagramReturn = false;

        document.getElementById("successful-order").classList.add("show");
    }

});

document.getElementById("remove-ordered-btn").addEventListener("click", function() {

    document.getElementById("remove-ordered-confirmation")
        .classList.add("show");

});

// Confirm removal of ordered books
document.getElementById("confirm-remove-ordered-btn")
.addEventListener("click", function() {

    const orderedBooks = JSON.parse(
        localStorage.getItem("orderedBooks") || "[]"
    );

    const wishlist = JSON.parse(
        localStorage.getItem("wishlist") || "[]"
    );

    const updatedWishlist = wishlist.filter(
        id => !orderedBooks.includes(id)
    );

    localStorage.setItem(
        "wishlist",
        JSON.stringify(updatedWishlist)
    );

    localStorage.setItem("orderedBooks", JSON.stringify([]));

    document.getElementById("remove-ordered-confirmation")
        .classList.remove("show");

    loadBooks().then(xmlDoc => {
        if (xmlDoc) {
            displayWishlist(xmlDoc);
        }
    });

});


// Cancel removal
document.getElementById("cancel-remove-ordered-btn")
.addEventListener("click", function() {

    document.getElementById("remove-ordered-confirmation")
        .classList.remove("show");

});

document.getElementById("cancel-checkout-btn")
.addEventListener("click", function() {

    currentOrder = [];

    document.getElementById("checkout-section")
        .style.display = "none";

    document.getElementById("checkout-trigger-container")
        .style.display = "flex";

    document.getElementById("stock-warning")
        .style.display = "none";

});