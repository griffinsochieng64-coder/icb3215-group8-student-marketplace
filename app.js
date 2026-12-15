
// CAMPUSMARKET - ICB 3215 GROUP 8

// 1. Local storage keys
const STORAGE_KEYS = {
  listings: "campusMarket_userListings",
  wishlist: "campusMarket_wishlist"
};

// 2. Read saved information
function readStorage(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// 3. Save information
function saveStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// 4. Update wishlist counter
function updateWishlistCount() {
  const badge = document.getElementById("wishlistCount");

  if (badge) {
    badge.textContent =
      readStorage(STORAGE_KEYS.wishlist).length;
  }
}

// 5. Mobile navigation
function setupNavigation() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNav");

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      nav.classList.toggle("open");
    });
  }
}

// 6. Format Kenyan currency
function money(amount) {
  return "KSh " + Number(amount).toLocaleString("en-KE");
}

// 7. Protect text displayed on the website
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

// 8. Load products from data.json
async function loadAllItems() {
  const response = await fetch(
    new URL("./data.json", document.baseURI),
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error(
      `data.json could not be loaded. HTTP ${response.status}`
    );
  }

  const originalItems = await response.json();

  if (!Array.isArray(originalItems)) {
    throw new Error("data.json must contain a JSON array.");
  }

  const userItems = readStorage(STORAGE_KEYS.listings);

  return [...userItems, ...originalItems];
}

// 9. Create product cards
function itemCard(item, wishlist) {
  const saved = wishlist.includes(item.id);
  const phone = String(item.phone || "")
    .replace(/[^0-9+]/g, "");

  return `
    <article class="product-card">

      <div class="product-visual">

        <span class="category-tag">
          ${escapeHTML(item.category)}
        </span>

        <span>${escapeHTML(item.icon || "🛍️")}</span>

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
            By ${escapeHTML(item.seller || "Seller")}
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

// 10. Wishlist buttons
function attachWishlistButtons(container, onChange) {
  container.querySelectorAll("[data-wishlist]")
    .forEach(button => {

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

// 11. Main marketplace
async function initMarketplace() {
  const grid = document.getElementById("productGrid");
  const empty = document.getElementById("emptyState");
  const total = document.getElementById("resultTotal");

  const search = document.getElementById("searchInput");
  const category = document.getElementById("categoryFilter");
  const price = document.getElementById("priceFilter");
  const clear = document.getElementById("clearFilters");

  if (!grid || !search || !category || !price) return;

  let allItems = [];

  try {
    allItems = await loadAllItems();

  } catch (error) {
    grid.innerHTML = `
      <p>Items could not be loaded.</p>
      <p>${escapeHTML(error.message)}</p>
      <p>Check that data.json contains valid JSON.</p>
    `;

    console.error("Marketplace loading error:", error);
    return;
  }

  function render() {
    const term = search.value.trim().toLowerCase();

    const selectedCategory = category.value;

    const maxPrice = price.value === "all"
      ? Infinity
      : Number(price.value);

    const filtered = allItems.filter(item => {

      const text =
        `${item.name} ${item.description} ${item.category}`
          .toLowerCase();

      const matchesText = text.includes(term);

      const matchesCategory =
        selectedCategory === "all" ||
        item.category === selectedCategory;

      const matchesPrice =
        Number(item.price) <= maxPrice;

      return matchesText &&
        matchesCategory &&
        matchesPrice;
    });

    const wishlist = readStorage(STORAGE_KEYS.wishlist);

    grid.innerHTML = filtered
      .map(item => itemCard(item, wishlist))
      .join("");

    if (total) {
      total.textContent =
        `${filtered.length} items found`;
    }

    if (empty) {
      empty.classList.toggle(
        "hidden",
        filtered.length !== 0
      );
    }

    attachWishlistButtons(grid, render);
  }

  search.addEventListener("input", render);
  category.addEventListener("change", render);
  price.addEventListener("change", render);

  if (clear) {
    clear.addEventListener("click", () => {
      search.value = "";
      category.value = "all";
      price.value = "all";
      render();
    });
  }

  render();
}

// 12. Display form errors
function showError(id, message) {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = message;
  }
}

// 13. Sell item functionality
function initSellForm() {
  const form = document.getElementById("sellForm");

  if (!form) return;

  form.addEventListener("submit", event => {
    event.preventDefault();

    [
      "nameError",
      "categoryError",
      "priceError",
      "descriptionError",
      "sellerError",
      "phoneError"
    ].forEach(id => showError(id, ""));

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

    if (name.length < 2) {
      showError("nameError", "Enter a valid item name.");
      valid = false;
    }

    if (!category) {
      showError("categoryError", "Select a category.");
      valid = false;
    }

    if (!Number.isFinite(price) ||
        price <= 0 || price > 1000000) {
      showError("priceError", "Enter a valid price.");
      valid = false;
    }

    if (description.length < 10) {
      showError(
        "descriptionError",
        "Description must have at least 10 characters."
      );
      valid = false;
    }

    if (seller.length < 2) {
      showError("sellerError", "Enter your name.");
      valid = false;
    }

    const cleanPhone = phone.replace(/[\s-]/g, "");

    if (!/^(\+?254|0)?[17]\d{8}$/.test(cleanPhone)) {
      showError("phoneError", "Enter a valid Kenyan phone number.");
      valid = false;
    }

    if (!valid) return;

    const icons = {
      "Electronics": "💻",
      "Books & Notes": "📚",
      "Furniture": "🪑",
      "Clothing": "👕",
      "Hostel Essentials": "🧺"
    };

    const item = {
      id: `user-${Date.now()}`,
      name,
      category,
      price,
      description,
      seller,
      phone: cleanPhone,
      icon: icons[category] || "🛍️"
    };

    const listings = readStorage(STORAGE_KEYS.listings);

    listings.unshift(item);

    saveStorage(STORAGE_KEYS.listings, listings);

    form.reset();

    const success = document.getElementById("formSuccess");

    if (success) {
      success.classList.remove("hidden");
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
}

// 14. Wishlist page
async function initWishlist() {
  const grid = document.getElementById("wishlistGrid");
  const empty = document.getElementById("wishlistEmpty");

  if (!grid) return;

  try {
    const allItems = await loadAllItems();

    function render() {
      const wishlist = readStorage(STORAGE_KEYS.wishlist);

      const savedItems = allItems.filter(item =>
        wishlist.includes(item.id)
      );

      grid.innerHTML = savedItems
        .map(item => itemCard(item, wishlist))
        .join("");

      if (empty) {
        empty.classList.toggle(
          "hidden",
          savedItems.length !== 0
        );
      }

      attachWishlistButtons(grid, render);
    }

    render();

  } catch (error) {
    grid.innerHTML =
      `<p>Wishlist could not load: ${escapeHTML(error.message)}</p>`;

    console.error(error);
  }
}

// 15. Start the application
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
