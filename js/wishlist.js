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
  const wishlistContainer = document.getElementById("wishlist-container");
  const emptyMessage = document.getElementById("empty-message");
  const wishlistCount = document.getElementById("wishlist-count");
  const continueShopping = document.getElementById("continue-shopping");
  const cartCounter = document.getElementById("cart-counter");
  const checkoutTrigger = document.getElementById("checkout-trigger-container");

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
  wishlistCount.textContent = `You have ${bookCount} books in your cart.`;

  // Update the navigation counter
  if (cartCounter) {
    cartCounter.textContent = bookCount;
  }
}

function getWishlist() {
  return JSON.parse(localStorage.getItem("wishlist") || "[]");
}

function findWishlistBooks(xmlDoc) {
  const wishlistIDs = getWishlist();

  return Array.from(xmlDoc.querySelectorAll("book")).filter((book) =>
    wishlistIDs.includes(book.getAttribute("id")),
  );
}

function findOrderBooks(xmlDoc) {
  const books = Array.from(xmlDoc.getElementsByTagName("book"));

  return books.filter((book) => currentOrder.includes(book.getAttribute("id")));
}

function updateOrderCheckout(xmlDoc) {
  const orderBooks = findOrderBooks(xmlDoc);

  const subtotal = orderBooks.reduce((total, book) => {
  const price = Number(book.querySelector("price")?.textContent || 0);
  return total + price;
  }, 0);

  const hasUnavailableBooks = orderBooks.some(
    (book) => !isBookOrderable(book),
  );

  // Get selected delivery method
  const deliveryMethod = document.querySelector(
    'input[name="delivery-method"]:checked',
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
  const deliveryFee =
  deliveryMethod === "delivery" && subtotal < FREE_DELIVERY_LIMIT
    ? DELIVERY_FEE
    : 0;

  const total = subtotal + deliveryFee;

  // Update price display
  document.getElementById("cart-subtotal").textContent =
    `Rs ${subtotal.toFixed(2)}`;

  document.getElementById("delivery-fee").textContent =
    `Rs ${deliveryFee.toFixed(2)}`;

  document.getElementById("cart-total").textContent = `Rs ${total.toFixed(2)}`;

  // Update delivery message
  const deliveryMessage = document.getElementById("delivery-message");

  if (deliveryMethod === "pickup") {
    deliveryMessage.textContent = "Pick-up selected. No additional charges.";
  } else if (subtotal < FREE_DELIVERY_LIMIT) {
    deliveryMessage.textContent = `A delivery fee of Rs ${DELIVERY_FEE} applies to orders below Rs ${FREE_DELIVERY_LIMIT}.`;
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
    warning.textContent = "Please select at least one book for your order.";
  }

  confirmButton.disabled = hasUnavailableBooks || orderBooks.length === 0;
}

function getBookDetails(book) {
  const isbn = book.querySelector("isbn").textContent.trim();
  const title = book.querySelector("title").textContent.trim();

  const firstName =
    book.querySelector("author > firstname")?.textContent.trim() || "";

  const lastName =
    book.querySelector("author > lastname")?.textContent.trim() || "";

  const author = `${firstName} ${lastName}`.trim();

  const price = book.querySelector("price").textContent.trim();

  const coverURL = `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg`;

  return {
    id: book.getAttribute("id"),
    isbn,
    title,
    author,
    price,
    coverURL,
  };
}

function createBookCard(book) {
  const { id, isbn, title, author, price, coverURL } =
    getBookDetails(book);

  const orderedBooks = JSON.parse(
    localStorage.getItem("orderedBooks") || "[]",
  );

  const isOrdered = orderedBooks.includes(id);
  const bookDetailsURL = `book.html#isbn-${isbn}`;

  const genres = Array.from(book.querySelectorAll("genres > genre"))
    .map((genre) => genre.textContent.trim())
    .filter((genre) => genre !== "");

  const genreText = genres.join(", ");

  const availability =
    book.querySelector("availability")?.textContent.trim() || "";

  const quantity = book.querySelector("quantity")?.textContent.trim() || "0";

  let stockText = "";
  const status = availability.toLowerCase();

  if (status === "coming soon") {
    stockText = " (coming soon)";
  } else if (status === "out of stock" || (!status && Number(quantity) <= 0)) {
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

        ${
          isOrdered
            ? `
            <div class="badges">
                <span class="badge ordered-badge">ORDERED</span>
            </div>
        `
            : ""
        }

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
  const { id, isbn, title, author, price, coverURL } =
    getBookDetails(book);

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
  const orderBookList = document.getElementById("order-book-list");

  orderBookList.innerHTML = "";

  const orderBooks = Array.from(xmlDoc.querySelectorAll("book")).filter(
    (book) => currentOrder.includes(book.getAttribute("id")),
  );

  orderBooks.forEach((book) => {
    orderBookList.appendChild(createOrderBookCard(book));
  });
}

function removeFromWishlist(bookID) {
  const wishlist = getWishlist().filter((id) => id !== bookID);

  localStorage.setItem("wishlist", JSON.stringify(wishlist));
}

function displayWishlist(xmlDoc) {
  window.cartXMLDocument = xmlDoc;

  const wishlistBooks = findWishlistBooks(xmlDoc);

  // Check whether the cart contains any ordered books
  const orderedBooks = JSON.parse(localStorage.getItem("orderedBooks") || "[]");

  const cartIDs = wishlistBooks.map((book) => book.getAttribute("id"));

  const hasOrderedBooks = cartIDs.some((id) => orderedBooks.includes(id));

  document.getElementById("remove-ordered-container").style.display =
    hasOrderedBooks ? "block" : "none";

  const container = document.getElementById("wishlist-container");

  const orderBookList = document.getElementById("order-book-list");

  container.innerHTML = "";
  orderBookList.innerHTML = "";

  wishlistBooks.forEach((book) => {
    container.appendChild(createBookCard(book));

    orderBookList.appendChild(createOrderBookCard(book));
  });

  updateWishlistDisplay(wishlistBooks.length);
}

document
  .getElementById("wishlist-container")
  .addEventListener("click", function (event) {
    if (event.target.classList.contains("remove-btn")) {
      const bookID = event.target.dataset.id;

      // Remove the book from the ordered books list
      const orderedBooks = JSON.parse(
        localStorage.getItem("orderedBooks") || "[]",
      ).filter((id) => id !== bookID);

      localStorage.setItem("orderedBooks", JSON.stringify(orderedBooks));

      // Remove the book from the saved cart
      removeFromWishlist(bookID);

      // Refresh the cart
      loadBooks().then((xmlDoc) => {
        if (xmlDoc) displayWishlist(xmlDoc);
      });
    }
  });

loadBooks().then((xmlDoc) => {
  if (xmlDoc) displayWishlist(xmlDoc);
});

// Listen for changes in delivery preference
document.querySelectorAll('input[name="delivery-method"]').forEach((radio) => {
  radio.addEventListener("change", function () {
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
    book.querySelector("availability")?.textContent.trim().toLowerCase() || "";

  const quantity = Number(
    book.querySelector("quantity")?.textContent.trim() || 0,
  );

  return (
    availability !== "out of stock" &&
    availability !== "coming soon" &&
    quantity > 0
  );
}

function generateOrderSummary() {
  let summary = `BOOKSHOP CORNER - ORDER DETAILS\n\n`;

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

  currentOrder.forEach((bookID) => {
    const book = window.cartXMLDocument.querySelector(`book[id="${bookID}"]`);

    if (!book) return;

    const { title, author, price } = getBookDetails(book);
    const numericPrice = Number(price);

    subtotal += numericPrice;

    summary += `- ${title} by ${author || "Unknown author"} - Rs ${numericPrice.toFixed(2)}\n`;
      });

  const deliveryMethod = document.querySelector(
    'input[name="delivery-method"]:checked',
  ).value;

  const deliveryFee =
  deliveryMethod === "delivery" && subtotal < FREE_DELIVERY_LIMIT
    ? DELIVERY_FEE
    : 0;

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
    const directions = document
      .getElementById("delivery-directions")
      .value.trim();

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
document.getElementById("checkout-btn").addEventListener("click", function () {
  // Get all books currently in the saved cart
  const cartBooks = findWishlistBooks(window.cartXMLDocument);

  const orderedBooks = JSON.parse(localStorage.getItem("orderedBooks") || "[]");

  // Select books that are available and haven't been ordered
  currentOrder = cartBooks
    .filter(
      (book) =>
        isBookOrderable(book) &&
        !orderedBooks.includes(book.getAttribute("id")),
    )
    .map((book) => book.getAttribute("id"));
    
  // Count books excluded from this order
  const unavailableCount = cartBooks.filter(
    (book) => !isBookOrderable(book),
  ).length;

  const orderedCount = cartBooks.filter((book) =>
    orderedBooks.includes(book.getAttribute("id")),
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
    warning.textContent = `${unavailableCount} unavailable and ${orderedCount} already ordered book(s) were left out. They are still in your cart.`;

    warning.style.display = "block";
  } else {
    warning.style.display = "none";
  }
});

document
  .getElementById("copy-order-btn")
  .addEventListener("click", async function () {
    const summary = generateOrderSummary();

    const copyMessage = document.getElementById("copy-message");

    try {
      await navigator.clipboard.writeText(summary);

      copyMessage.textContent =
        "Order summary copied! You can paste it into Instagram.";
    } catch (error) {
      copyMessage.textContent =
        "Unable to copy automatically. Please copy the summary manually.";
    }
  });

document.getElementById("instagram-btn").addEventListener("click", function () {
  waitingForInstagramReturn = true;

  window.open(INSTAGRAM_URL, "_blank");
});

document
  .getElementById("cancel-order-btn")
  .addEventListener("click", function () {
    document.getElementById("order-confirmation").style.display = "none";

    document.getElementById("checkout-section").style.display = "block";
  });

document
  .getElementById("confirm-success-btn")
  .addEventListener("click", function () {
    // Get books that have already been ordered
    let orderedBooks = JSON.parse(localStorage.getItem("orderedBooks") || "[]");

    // Add the books from this order
    currentOrder.forEach((bookID) => {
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
    loadBooks().then((xmlDoc) => {
      if (xmlDoc) {
        document.getElementById("checkout-section").style.display = "none";
        document.getElementById("order-confirmation").style.display = "none";

        displayWishlist(xmlDoc);
      }
    });
  });

document
  .getElementById("order-book-list")
  .addEventListener("click", function (event) {
    if (event.target.classList.contains("cart-remove-btn")) {
      const bookID = event.target.dataset.id;

      // Remove only from the temporary order
      currentOrder = currentOrder.filter((id) => id !== bookID);

      loadBooks().then((xmlDoc) => {
        if (xmlDoc) {
          displayOrderBooks(xmlDoc);

          updateOrderCheckout(xmlDoc);
        }
      });
    }
  });

// Continue from the order summary to Instagram confirmation
document
  .getElementById("confirm-order-btn")
  .addEventListener("click", function () {
    const checkoutForm = document.getElementById("checkout-form");

    // Check that all required fields are filled in
    if (!checkoutForm.reportValidity()) {
      return;
    }

    const summary = generateOrderSummary();

    document.getElementById("order-summary-preview").textContent = summary;

    document.getElementById("checkout-section").style.display = "none";
    document.getElementById("order-confirmation").style.display = "block";

    document
      .getElementById("order-confirmation")
      .scrollIntoView({ behavior: "smooth" });
  });

document.getElementById("keep-cart-btn").addEventListener("click", function () {
  document.getElementById("successful-order").classList.remove("show");

  document.getElementById("order-confirmation").style.display = "none";

  document.getElementById("checkout-section").style.display = "block";
});

document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible" && waitingForInstagramReturn) {
    waitingForInstagramReturn = false;

    document.getElementById("successful-order").classList.add("show");
  }
});

document
  .getElementById("remove-ordered-btn")
  .addEventListener("click", function () {
    document
      .getElementById("remove-ordered-confirmation")
      .classList.add("show");
  });

// Confirm removal of ordered books
document
  .getElementById("confirm-remove-ordered-btn")
  .addEventListener("click", function () {
    const orderedBooks = JSON.parse(
      localStorage.getItem("orderedBooks") || "[]",
    );

    const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");

    const updatedWishlist = wishlist.filter((id) => !orderedBooks.includes(id));

    localStorage.setItem("wishlist", JSON.stringify(updatedWishlist));

    localStorage.setItem("orderedBooks", JSON.stringify([]));

    document
      .getElementById("remove-ordered-confirmation")
      .classList.remove("show");

    loadBooks().then((xmlDoc) => {
      if (xmlDoc) {
        displayWishlist(xmlDoc);
      }
    });
  });

// Cancel removal
document
  .getElementById("cancel-remove-ordered-btn")
  .addEventListener("click", function () {
    document
      .getElementById("remove-ordered-confirmation")
      .classList.remove("show");
  });

document
  .getElementById("cancel-checkout-btn")
  .addEventListener("click", function () {
    currentOrder = [];

    document.getElementById("checkout-section").style.display = "none";

    document.getElementById("checkout-trigger-container").style.display =
      "flex";

    document.getElementById("stock-warning").style.display = "none";
  });
