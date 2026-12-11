
// CAMPUSMARKET - ICB 3215 GROUP 8

// Local storage keys
const STORAGE_KEYS = {
  listings: "campusMarket_userListings",
  wishlist: "campusMarket_wishlist"
};

// Read saved data from localStorage
const readStorage = (key, fallback = []) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch (error) {
    console.warn("Could not read saved data:", error);
    return fallback;
  }
};

// Save data in localStorage
const saveStorage = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

// Update wishlist counter
function updateWishlistCount() {
  const count = readStorage(STORAGE_KEYS.wishlist).length;
  const badge = document.getElementById("wishlistCount");

  if (badge) {
    badge.textContent = count;
  }
}

// Mobile navigation
function setupNavigation() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNav");

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      nav.classList.toggle("open");
    });
  }
}

// Format price
function money(amount) {
  return `KSh ${Number(amount).toLocaleString("en-KE")}`;
}

// Protect displayed text from HTML injection
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

// Load JSON products using fetch()
async function loadAllItems() {
  const response = await fetch("data.json");

  if (!response.ok) {
    throw new Error("Could not load data.json");
  }

  const originalItems = await response.json();
  const userItems = readStorage(STORAGE_KEYS.listings);

  return [...userItems, ...originalItems];
}

// Generate a product card
function itemCard(item, wishlist) {
  const saved = wishlist.includes(item.id);
  const icon = item.icon || "🛍️";
  const phone = String(item.phone || "").replace(/[^0-9+]/g, "");

  return `
    <article class="product-card">

      <div class="product-visual">

        <span class="category-tag">
          ${escapeHTML(item.category)}
        </span>

        <span>${escapeHTML(icon)}</span>

        <button
          class="heart-button ${saved ? "saved" : ""}"
          type="button"
          data-wishlist="${escapeHTML(item.id)}"
          aria-label="Toggle wishlist"
          aria-pressed="${saved}">
          ${saved ? "♥" : "♡"}
        </button>

      </div>

      <div class="product-info">

        <h3>${escapeHTML(item.name)}</h3>

        <p class="product-description">
          ${escapeHTML(item.description)}
        </p>

        <div class="product-bottom">

          <span class="product-price">
            ${money(item.price)}
          </span>

          <span class="seller-name">
            By ${escapeHTML(item.seller)}
          </span>

        </div>

        ${phone ? `
          <a class="contact-link"
             href="tel:${escapeHTML(phone)}">
             Contact seller
          </a>
        ` : ""}

      </div>

    </article>
  `;
}

// Add and remove wishlist items
function attachWishlistButtons(container, onChange) {

  container.querySelectorAll("[data-wishlist]").forEach(button => {

    button.addEventListener("click", () => {

      const id = button.dataset.wishlist;

      let wishlist = readStorage(STORAGE_KEYS.wishlist);

      if (wishlist.includes(id)) {

        wishlist = wishlist.filter(
          savedId => savedId !== id
        );

      } else {

        wishlist.push(id);

      }

      saveStorage(STORAGE_KEYS.wishlist, wishlist);

      updateWishlistCount();

      onChange();

    });

  });

}

// Marketplace functionality
async function initMarketplace() {

  const grid = document.getElementById("productGrid");
  const empty = document.getElementById("emptyState");
  const total = document.getElementById("resultTotal");

  const search = document.getElementById("searchInput");
  const category = document.getElementById("categoryFilter");
  const price = document.getElementById("priceFilter");

  let allItems = [];

  try {

    allItems = await loadAllItems();

  } catch (error) {

    grid.innerHTML =
      "<p>Items could not be loaded. Start a local web server.</p>";

    console.error(error);

    return;

  }

  // Display filtered products
  function render() {

    const term = search.value.trim().toLowerCase();

    const selectedCategory = category.value;

    const maxPrice = price.value === "all"
      ? Infinity
      : Number(price.value);

    const filtered = allItems.filter(item => {

      const matchesText =
        `${item.name} ${item.description} ${item.category}`
          .toLowerCase()
          .includes(term);

      const matchesCategory =
        selectedCategory === "all" ||
        item.category === selectedCategory;

      return matchesText &&
        matchesCategory &&
        Number(item.price) <= maxPrice;

    });

    const wishlist = readStorage(STORAGE_KEYS.wishlist);

    // Update DOM
    grid.innerHTML = filtered
      .map(item => itemCard(item, wishlist))
      .join("");

    total.textContent =
      `${filtered.length} item${filtered.length === 1 ? "" : "s"} found`;

    empty.classList.toggle(
      "hidden",
      filtered.length !== 0
    );

    attachWishlistButtons(grid, render);

  }

  // Search and filter events
  [search, category, price].forEach(control => {
    control.addEventListener("input", render);
  });

  // Clear filters
  document.getElementById("clearFilters")
    .addEventListener("click", () => {

      search.value = "";
      category.value = "all";
      price.value = "all";

      render();

    });

  render();

}

// Display validation errors
function showError(id, message) {

  const element = document.getElementById(id);

  if (element) {
    element.textContent = message;
  }

}

// Selling form functionality
function initSellForm() {

  const form = document.getElementById("sellForm");

  if (!form) return;

  form.addEventListener("submit", event => {

    event.preventDefault();

    // Clear old error messages
    [
      "nameError",
      "categoryError",
      "priceError",
      "descriptionError",
      "sellerError",
      "phoneError"
    ].forEach(id => showError(id, ""));

    // Collect form information
    const name =
      document.getElementById("itemName").value.trim();

    const category =
      document.getElementById("itemCategory").value;

    const price =
      Number(document.getElementById("itemPrice").value);

    const description =
      document.getElementById("itemDescription").value.trim();

    const seller =
      document.getElementById("sellerName").value.trim();

    const phone =
      document.getElementById("sellerPhone").value.trim();

    let valid = true;

    // Validate item name
    if (name.length < 2) {
      showError("nameError",
        "Enter an item name with at least 2 characters.");
      valid = false;
    }

    // Validate category
    if (!category) {
      showError("categoryError",
        "Please select a category.");
      valid = false;
    }

    // Validate price
    if (!Number.isFinite(price) ||
        price <= 0 ||
        price > 1000000) {

      showError("priceError",
        "Enter a valid price.");

      valid = false;
    }

    // Validate description
    if (description.length < 10) {
      showError("descriptionError",
        "Description must be at least 10 characters.");
      valid = false;
    }

    // Validate seller name
    if (seller.length < 2) {
      showError("sellerError",
        "Enter your name.");
      valid = false;
    }

    // Validate Kenyan phone number
    if (!/^(\+?254|0)?[17]\d{8}$/.test(
      phone.replace(/[\s-]/g, "")
    )) {

      showError("phoneError",
        "Enter a valid Kenyan mobile number.");

      valid = false;
    }

    // Stop if form is invalid
    if (!valid) return;

    // Create new marketplace item
    const item = {

      id: `user-${Date.now()}`,

      name,
      category,
      price,
      description,
      seller,

      phone: phone.replace(/[\s-]/g, ""),

      icon:
        category === "Electronics" ? "💻" :
        category === "Books & Notes" ? "📚" :
        category === "Furniture" ? "🪑" :
        category === "Clothing" ? "👕" :
        category === "Hostel Essentials" ? "🧺" :
        "🛍️"

    };

    // Save new listing
    const listings = readStorage(STORAGE_KEYS.listings);

    listings.unshift(item);

    saveStorage(STORAGE_KEYS.listings, listings);

    // Reset form
    form.reset();

    document.getElementById("formSuccess")
      .classList.remove("hidden");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  });

}

// Wishlist page functionality
async function initWishlist() {

  const grid = document.getElementById("wishlistGrid");
  const empty = document.getElementById("wishlistEmpty");

  try {

    const allItems = await loadAllItems();

    function render() {

      const wishlist =
        readStorage(STORAGE_KEYS.wishlist);

      const savedItems = allItems.filter(item =>
        wishlist.includes(item.id)
      );

      grid.innerHTML = savedItems
        .map(item => itemCard(item, wishlist))
        .join("");

      empty.classList.toggle(
        "hidden",
        savedItems.length !== 0
      );

      attachWishlistButtons(grid, render);

    }

    render();

  } catch (error) {

    grid.innerHTML =
      "<p>Wishlist could not load. Please start a local web server.</p>";

    console.error(error);

  }

}

// Start the application
document.addEventListener("DOMContentLoaded", () => {

  setupNavigation();

  updateWishlistCount();

  const page = document.body.dataset.page;

  if (page === "market") {
    initMarketplace();
  }

  if (page === "sell") {
    initSellForm();
  }

  if (page === "wishlist") {
    initWishlist();
  }

});
