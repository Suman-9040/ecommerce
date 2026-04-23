const products = [
  { id: 1, name: "Laptop Sleeve", price: 799, category: "Accessories" },
  { id: 2, name: "Mechanical Keyboard", price: 2599, category: "Peripherals" },
  { id: 3, name: "Wireless Mouse", price: 1499, category: "Peripherals" },
  { id: 4, name: "USB Hub", price: 899, category: "Accessories" },
];

const productList = document.getElementById("productList");
const cartCount = document.getElementById("cartCount");
const wishlistCount = document.getElementById("wishlistCount");
const filterContainer = document.getElementById("categoryFilters");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const openCartBtn = document.getElementById("openCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartDrawer = document.getElementById("cartDrawer");
const drawerBackdrop = document.getElementById("drawerBackdrop");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");
const toast = document.getElementById("toast");
const CART_STORAGE_KEY = "ecommerceDemoCart";
const WISHLIST_STORAGE_KEY = "ecommerceDemoWishlist";

let count = 0;
let wishlist = 0;
let selectedCategory = "All";
let searchQuery = "";
let sortBy = "default";
const cart = [];
let toastTimer;

function showToast(message, type = "success") {
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.className = "toast";
  }, 2200);
}

function saveState() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  localStorage.setItem(WISHLIST_STORAGE_KEY, String(wishlist));
}

function loadState() {
  const savedCart = localStorage.getItem(CART_STORAGE_KEY);
  const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);

  if (savedCart) {
    try {
      const parsed = JSON.parse(savedCart);
      if (Array.isArray(parsed)) {
        parsed.forEach((item) => cart.push(item));
      }
    } catch (_error) {
      localStorage.removeItem(CART_STORAGE_KEY);
    }
  }

  if (savedWishlist) {
    wishlist = Number(savedWishlist) || 0;
    wishlistCount.textContent = String(wishlist);
  }
}

function updateCartSummary() {
  count = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = String(count);
  cartTotal.textContent = String(
    cart.reduce((sum, item) => sum + item.qty * item.price, 0)
  );
  saveState();
}

function renderCart() {
  cartItems.innerHTML = "";
  if (!cart.length) {
    cartItems.innerHTML = `<p class="empty-text">No items in cart yet.</p>`;
    updateCartSummary();
    return;
  }

  cart.forEach((item) => {
    const row = document.createElement("article");
    row.className = "cart-row";
    row.innerHTML = `
      <p><strong>${item.name}</strong></p>
      <p>Rs. ${item.price}</p>
      <div class="qty-controls">
        <button type="button" data-action="dec">-</button>
        <span>${item.qty}</span>
        <button type="button" data-action="inc">+</button>
      </div>
    `;

    row.querySelector('[data-action="dec"]').addEventListener("click", () => {
      item.qty -= 1;
      if (item.qty <= 0) {
        const index = cart.findIndex((cartItem) => cartItem.id === item.id);
        cart.splice(index, 1);
      }
      renderCart();
    });

    row.querySelector('[data-action="inc"]').addEventListener("click", () => {
      item.qty += 1;
      renderCart();
    });

    cartItems.appendChild(row);
  });

  updateCartSummary();
}

function renderProducts() {
  productList.innerHTML = "";
  let filtered =
    selectedCategory === "All"
      ? products
      : products.filter((product) => product.category === selectedCategory);

  filtered = filtered.filter((product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (sortBy === "priceLow") {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (sortBy === "priceHigh") {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  }

  filtered.forEach((product) => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <h3>${product.name}</h3>
      <p class="meta">${product.category}</p>
      <p>Price: Rs. ${product.price}</p>
      <div class="card-actions">
        <button type="button" class="cart-btn">Add to Cart</button>
        <button type="button" class="wish-btn">Wish</button>
        <button type="button" class="buy-btn">Buy</button>
      </div>
    `;

    const addToCart = () => {
      const existing = cart.find((item) => item.id === product.id);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({ ...product, qty: 1 });
      }
      renderCart();
    };

    card.querySelector(".cart-btn").addEventListener("click", addToCart);

    card.querySelector(".wish-btn").addEventListener("click", () => {
      wishlist += 1;
      wishlistCount.textContent = String(wishlist);
      saveState();
    });

    card.querySelector(".buy-btn").addEventListener("click", () => {
      addToCart();
      cartDrawer.classList.add("open");
      drawerBackdrop.classList.add("show");
      showToast(`"${product.name}" added. Continue checkout from cart.`);
    });

    productList.appendChild(card);
  });
}

filterContainer.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-category]");
  if (!button) return;
  selectedCategory = button.dataset.category;
  document.querySelectorAll(".pill").forEach((pill) => {
    pill.classList.remove("active");
  });
  button.classList.add("active");
  renderProducts();
});

searchInput.addEventListener("input", (event) => {
  searchQuery = event.target.value;
  renderProducts();
});

sortSelect.addEventListener("change", (event) => {
  sortBy = event.target.value;
  renderProducts();
});

openCartBtn.addEventListener("click", () => {
  cartDrawer.classList.add("open");
  drawerBackdrop.classList.add("show");
});

function closeDrawer() {
  cartDrawer.classList.remove("open");
  drawerBackdrop.classList.remove("show");
}

closeCartBtn.addEventListener("click", closeDrawer);
drawerBackdrop.addEventListener("click", closeDrawer);

checkoutBtn.addEventListener("click", () => {
  if (!cart.length) {
    showToast("Your cart is empty. Add products first.", "warn");
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.qty * item.price, 0);
  showToast(`Order placed successfully for Rs. ${total}.`, "success");
  cart.length = 0;
  renderCart();
  closeDrawer();
});

loadState();
renderProducts();
renderCart();
