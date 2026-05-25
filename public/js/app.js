/* -------------------------------------------------------------
   ShopEase - SPA Frontend Engine (State, Router, and Interactions)
------------------------------------------------------------- */

// App State (Persisted in localStorage)
const state = {
  cart: JSON.parse(localStorage.getItem("shopease_cart")) || [],
  wishlist: JSON.parse(localStorage.getItem("shopease_wishlist")) || [],
  currentOrder: null
};

// Price formatting helper
function formatPrice(val) {
  return "₹" + parseFloat(val).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Save state helpers
function saveCart() {
  localStorage.setItem("shopease_cart", JSON.stringify(state.cart));
  updateBadges();
}

function saveWishlist() {
  localStorage.setItem("shopease_wishlist", JSON.stringify(state.wishlist));
  updateBadges();
}

// Update badges across the header
function updateBadges() {
  const cartBadge = document.getElementById("cart-badge-count");
  const cartDrawerCount = document.getElementById("cart-drawer-count");
  const wishlistBadge = document.getElementById("wishlist-badge-count");
  const wishlistDrawerCount = document.getElementById("wishlist-drawer-count");

  // Sum quantities in cart
  const cartTotalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  
  if (cartBadge) cartBadge.innerText = cartTotalItems;
  if (cartDrawerCount) cartDrawerCount.innerText = cartTotalItems;
  if (wishlistBadge) wishlistBadge.innerText = state.wishlist.length;
  if (wishlistDrawerCount) wishlistDrawerCount.innerText = state.wishlist.length;
}

// Global UI Event Listeners (Drawers, Modals)
document.addEventListener("DOMContentLoaded", () => {
  updateBadges();
  initGlobalEvents();
  // Fire initial router run
  handleRoute();
});

window.addEventListener("hashchange", handleRoute);

function initGlobalEvents() {
  // Cart Drawer toggling
  const cartToggle = document.getElementById("btn-cart-toggle");
  const cartClose = document.getElementById("btn-cart-drawer-close");
  const cartOverlay = document.getElementById("cart-drawer-overlay");
  
  if (cartToggle) cartToggle.addEventListener("click", () => openCartDrawer());
  if (cartClose) cartClose.addEventListener("click", () => closeCartDrawer());
  
  // Wishlist Drawer toggling
  const wishlistToggle = document.getElementById("btn-wishlist-toggle");
  const wishlistClose = document.getElementById("btn-wishlist-drawer-close");
  const wishlistOverlay = document.getElementById("wishlist-drawer-overlay");
  
  if (wishlistToggle) wishlistToggle.addEventListener("click", () => openWishlistDrawer());
  if (wishlistClose) wishlistClose.addEventListener("click", () => closeWishlistDrawer());

  // Close drawers when clicking outside
  if (cartOverlay) {
    cartOverlay.addEventListener("click", (e) => {
      if (e.target === cartOverlay) closeCartDrawer();
    });
  }
  if (wishlistOverlay) {
    wishlistOverlay.addEventListener("click", (e) => {
      if (e.target === wishlistOverlay) closeWishlistDrawer();
    });
  }

  // Newsletter Signup Submissions
  const newsletterForm = document.getElementById("newsletter-signup-form");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const emailInput = document.getElementById("newsletter-email-input");
      const email = emailInput.value;
      
      try {
        const response = await fetch("/api/newsletter/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email })
        });
        const data = await response.json();
        alert(data.message);
        emailInput.value = "";
      } catch (err) {
        console.error("Newsletter subscription failure:", err);
      }
    });
  }

  // Bind Drawer Checkout button
  const drawerCheckoutBtn = document.getElementById("btn-drawer-checkout");
  if (drawerCheckoutBtn) {
    drawerCheckoutBtn.addEventListener("click", () => {
      closeCartDrawer();
      window.location.hash = "#checkout";
    });
  }

  // Mobile Menu toggling
  const mobileToggle = document.getElementById("btn-mobile-menu");
  const navLinks = document.querySelector(".nav-links");
  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
      const isOpen = navLinks.classList.contains("open");
      mobileToggle.innerHTML = isOpen ? `<i class="fa-solid fa-xmark"></i>` : `<i class="fa-solid fa-bars"></i>`;
    });
    // Close menu when clicking nav link
    navLinks.addEventListener("click", (e) => {
      if (e.target.classList.contains("nav-link")) {
        navLinks.classList.remove("open");
        mobileToggle.innerHTML = `<i class="fa-solid fa-bars"></i>`;
      }
    });
  }

  // Search input change on header
  const searchInput = document.getElementById("global-search-input");
  if (searchInput) {
    searchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        const query = searchInput.value.trim();
        window.location.hash = `#products?search=${encodeURIComponent(query)}`;
      }
    });
  }

  // Connect Logo route
  const logo = document.getElementById("header-logo");
  if (logo) {
    logo.addEventListener("click", () => {
      window.location.hash = "#home";
    });
  }
}

// Drawer Render functions
function openCartDrawer() {
  renderCartDrawerItems();
  document.getElementById("cart-drawer-overlay").classList.add("open");
}

function closeCartDrawer() {
  document.getElementById("cart-drawer-overlay").classList.remove("open");
}

function openWishlistDrawer() {
  renderWishlistDrawerItems();
  document.getElementById("wishlist-drawer-overlay").classList.add("open");
}

function closeWishlistDrawer() {
  document.getElementById("wishlist-drawer-overlay").classList.remove("open");
}

function renderCartDrawerItems() {
  const container = document.getElementById("cart-drawer-items-list");
  const subtotalDisplay = document.getElementById("cart-drawer-subtotal");
  const checkoutBtn = document.getElementById("btn-drawer-checkout");
  
  if (!container) return;
  container.innerHTML = "";

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 40px 0; color: var(--text-muted);">
        <i class="fa-solid fa-cart-flatbed" style="font-size: 40px; margin-bottom: 16px; color: var(--secondary);"></i>
        <p>Your shopping cart is empty.</p>
        <a href="#products" class="btn btn-outline" style="margin-top: 15px; font-size: 13px; padding: 8px 16px;">Go Shop</a>
      </div>
    `;
    subtotalDisplay.innerText = "₹0.00";
    if (checkoutBtn) checkoutBtn.style.display = "none";
    return;
  }

  if (checkoutBtn) checkoutBtn.style.display = "block";
  let subtotal = 0;

  state.cart.forEach(item => {
    const p = PRODUCTS.find(prod => prod.id === item.id);
    if (!p) return;
    
    const itemTotal = p.price * item.quantity;
    subtotal += itemTotal;

    const div = document.createElement("div");
    div.className = "cart-item";
    div.style.padding = "12px";
    div.style.borderRadius = "14px";
    div.style.gap = "12px";
    div.innerHTML = `
      <div class="cart-item-image" style="height: 60px; width: 60px; padding: 5px;">
        <img src="${p.image}" alt="${p.name}">
      </div>
      <div class="cart-item-info">
        <h3 style="font-size: 14px; font-weight: 500;">${p.name}</h3>
        <p class="cart-item-price" style="font-size: 13px;">${formatPrice(p.price)} x ${item.quantity}</p>
      </div>
      <div class="quantity-stepper" style="padding: 2px 6px; scale: 0.85; margin-left: auto;">
        <button onclick="adjustCartQuantity('${p.id}', -1)"><i class="fa-solid fa-minus"></i></button>
        <span style="font-size: 14px; width: 24px;">${item.quantity}</span>
        <button onclick="adjustCartQuantity('${p.id}', 1)"><i class="fa-solid fa-plus"></i></button>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart('${p.id}')" style="padding: 4px;"><i class="fa-solid fa-trash-can"></i></button>
    `;
    container.appendChild(div);
  });

  subtotalDisplay.innerText = formatPrice(subtotal);
}

function renderWishlistDrawerItems() {
  const container = document.getElementById("wishlist-drawer-items-list");
  if (!container) return;
  container.innerHTML = "";

  if (state.wishlist.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 40px 0; color: var(--text-muted);">
        <i class="fa-regular fa-heart" style="font-size: 40px; margin-bottom: 16px; color: var(--secondary);"></i>
        <p>Your wishlist is empty.</p>
      </div>
    `;
    return;
  }

  state.wishlist.forEach(id => {
    const p = PRODUCTS.find(prod => prod.id === id);
    if (!p) return;

    const div = document.createElement("div");
    div.className = "cart-item";
    div.style.padding = "12px";
    div.style.borderRadius = "14px";
    div.style.gap = "12px";
    div.innerHTML = `
      <div class="cart-item-image" style="height: 60px; width: 60px; padding: 5px;">
        <img src="${p.image}" alt="${p.name}">
      </div>
      <div class="cart-item-info">
        <h3 style="font-size: 14px; font-weight: 500;">${p.name}</h3>
        <p class="cart-item-price" style="font-size: 13px;">${formatPrice(p.price)}</p>
      </div>
      <div style="margin-left: auto; display: flex; gap: 8px; align-items: center;">
        <button class="btn btn-primary" onclick="moveToCart('${p.id}')" style="padding: 6px 12px; font-size: 11px; border-radius: 8px;">
          <i class="fa-solid fa-cart-plus"></i> Add
        </button>
        <button class="cart-item-remove" onclick="toggleWishlist('${p.id}')" style="padding: 4px;"><i class="fa-solid fa-trash-can"></i></button>
      </div>
    `;
    container.appendChild(div);
  });
}

// Global Cart Actions (exposed on window object)
window.adjustCartQuantity = (id, amount) => {
  const idx = state.cart.findIndex(item => item.id === id);
  if (idx === -1) return;
  
  state.cart[idx].quantity += amount;
  if (state.cart[idx].quantity <= 0) {
    state.cart.splice(idx, 1);
  }
  
  saveCart();
  renderCartDrawerItems();
  
  // Re-render full Cart or Checkout views if currently viewing them
  if (window.location.hash === "#cart") {
    renderCartPage();
  }
};

window.removeFromCart = (id) => {
  state.cart = state.cart.filter(item => item.id !== id);
  saveCart();
  renderCartDrawerItems();
  if (window.location.hash === "#cart") {
    renderCartPage();
  }
};

window.moveToCart = (id) => {
  // Remove from wishlist
  state.wishlist = state.wishlist.filter(wId => wId !== id);
  saveWishlist();
  renderWishlistDrawerItems();

  // Add to cart
  const existing = state.cart.find(item => item.id === id);
  if (existing) {
    existing.quantity++;
  } else {
    state.cart.push({ id, quantity: 1 });
  }
  saveCart();
  
  // Flash fly effect or open cart drawer
  openCartDrawer();
};

window.toggleWishlist = (id) => {
  const idx = state.wishlist.indexOf(id);
  if (idx > -1) {
    state.wishlist.splice(idx, 1);
  } else {
    state.wishlist.push(id);
    
    // Heartbeat anim on button if exists
    const btn = document.querySelector(`.wishlist-toggle[data-id="${id}"]`);
    if (btn) {
      btn.style.animation = "heartBeat 0.4s ease";
      setTimeout(() => btn.style.animation = "", 400);
    }
  }
  saveWishlist();
  renderWishlistDrawerItems();
  
  // Update UI cards
  const toggles = document.querySelectorAll(`.wishlist-toggle[data-id="${id}"]`);
  toggles.forEach(t => t.classList.toggle("active", idx === -1));
};

// Add to Cart fly-in visual effect animation
window.addToCart = (id, event) => {
  const existing = state.cart.find(item => item.id === id);
  if (existing) {
    existing.quantity++;
  } else {
    state.cart.push({ id, quantity: 1 });
  }
  saveCart();

  // Check if click event source exists for Fly Animation
  if (event && event.currentTarget) {
    const btn = event.currentTarget;
    const btnRect = btn.getBoundingClientRect();
    const cartBtn = document.getElementById("btn-cart-toggle");
    const cartRect = cartBtn.getBoundingClientRect();

    // Create flying clone node
    const flyEl = document.createElement("div");
    flyEl.className = "cart-fly-item";
    flyEl.innerHTML = `<i class="fa-solid fa-cart-shopping"></i>`;
    flyEl.style.left = `${btnRect.left + btnRect.width/2 - 20}px`;
    flyEl.style.top = `${btnRect.top + btnRect.height/2 - 20}px`;
    document.body.appendChild(flyEl);

    // Force reflow
    flyEl.offsetWidth;

    // Animate to header cart badge
    flyEl.style.transform = `translate(${cartRect.left - btnRect.left}px, ${cartRect.top - btnRect.top}px) scale(0.4)`;
    flyEl.style.opacity = "0.2";

    // Clean up
    setTimeout(() => {
      flyEl.remove();
      // Add slight pop animation on header badge
      cartBtn.style.transform = "scale(1.2)";
      setTimeout(() => cartBtn.style.transform = "", 200);
      renderCartDrawerItems();
    }, 800);
  } else {
    renderCartDrawerItems();
  }
};


/* -------------------------------------------------------------
   SPA Routing Engine
------------------------------------------------------------- */
function showLoader() {
  const loader = document.getElementById("page-loader");
  if (loader) {
    loader.classList.add("loading");
    loader.style.transform = "translateX(0)";
  }
}

function hideLoader() {
  const loader = document.getElementById("page-loader");
  if (loader) {
    loader.style.transform = "translateX(100%)";
    setTimeout(() => {
      loader.classList.remove("loading");
      loader.style.transform = "translateX(-100%)";
    }, 400);
  }
}

// Router Handler
function handleRoute() {
  showLoader();
  const hash = window.location.hash || "#home";
  
  // Update navbar active link
  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.remove("active");
  });
  
  // Close navigation menu (in case mobile menu was open)
  const navLinks = document.querySelector(".nav-links");
  const mobileToggle = document.getElementById("btn-mobile-menu");
  if (navLinks) navLinks.classList.remove("open");
  if (mobileToggle) mobileToggle.innerHTML = `<i class="fa-solid fa-bars"></i>`;

  // Parse path and query
  const pathParts = hash.split("?");
  const path = pathParts[0];
  const queryStr = pathParts[1] || "";
  const queryParams = new URLSearchParams(queryStr);

  setTimeout(() => {
    // Route matching
    if (path === "#home") {
      document.getElementById("nav-link-home").classList.add("active");
      renderHomePage();
    } else if (path === "#products") {
      document.getElementById("nav-link-products").classList.add("active");
      renderProductsPage(queryParams);
    } else if (path.startsWith("#product/")) {
      const prodId = path.substring(9);
      renderProductDetailPage(prodId);
    } else if (path === "#cart") {
      renderCartPage();
    } else if (path === "#checkout") {
      renderCheckoutPage();
    } else if (path === "#success") {
      const orderId = queryParams.get("orderId");
      renderSuccessPage(orderId);
    } else {
      // Fallback
      window.location.hash = "#home";
    }
    hideLoader();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, 300);
}


/* -------------------------------------------------------------
   Page View Renderers
------------------------------------------------------------- */

// Page 1: HOME PAGE
function renderHomePage() {
  const container = document.getElementById("app-container");
  container.innerHTML = `
    <!-- Hero Section -->
    <section class="hero">
      <div class="container hero-grid">
        <div class="hero-content">
          <h1>Experience next-gen <span>digital luxury</span> shopping</h1>
          <p>Discover hand-curated design systems, cutting-edge electronics, modular lifestyle items, and high-performance gears. Shop with absolute precision.</p>
          <div class="hero-buttons">
            <a href="#products" class="btn btn-primary">Explore Catalog <i class="fa-solid fa-arrow-right"></i></a>
            <button onclick="openCartDrawer()" class="btn btn-outline">View Cart <i class="fa-solid fa-cart-shopping"></i></button>
          </div>
          <div class="hero-stats">
            <div class="stat-item">
              <h3>8+</h3>
              <p>Curated Items</p>
            </div>
            <div class="stat-item">
              <h3>3K+</h3>
              <p>Happy Members</p>
            </div>
            <div class="stat-item">
              <h3>301ms</h3>
              <p>Response SLA</p>
            </div>
          </div>
        </div>

        <div class="hero-visual">
          <div class="floating-scene" id="home-3d-scene">
            <!-- Card Back Left -->
            <div class="floating-card card-back-left" onclick="window.location.hash = '#product/urban-backpack'">
              <div class="product-card-badge" style="background: var(--accent); box-shadow: 0 4px 10px var(--accent-glow);">LIFESTYLE</div>
              <img src="/assets/backpack.png" alt="Backpack">
              <div class="floating-card-info">
                <h3>Urban Nomad Backpack</h3>
                <span class="price">₹6,999.00</span>
              </div>
            </div>
            <!-- Card Main Focus -->
            <div class="floating-card card-main" onclick="window.location.hash = '#product/aura-headphones'">
              <div class="product-card-badge">ELECTRONICS</div>
              <img src="/assets/headphones.png" alt="Headphones">
              <div class="floating-card-info">
                <h3>Aura Pro Headphones</h3>
                <span class="price">₹14,999.00</span>
              </div>
              <div class="floating-card-action">
                <div class="stars"><i class="fa-solid fa-star"></i> 4.8</div>
                <button class="float-btn" onclick="event.stopPropagation(); addToCart('aura-headphones', event)">
                  <i class="fa-solid fa-plus"></i>
                </button>
              </div>
            </div>
            <!-- Card Back Right -->
            <div class="floating-card card-back-right" onclick="window.location.hash = '#product/volt-smartwatch'">
              <div class="product-card-badge" style="background: #2196F3; box-shadow: 0 4px 10px rgba(33, 150, 243, 0.4);">ACTIVE</div>
              <img src="/assets/smartwatch.png" alt="Smartwatch">
              <div class="floating-card-info">
                <h3>VoltFit Smartwatch</h3>
                <span class="price">₹9,999.00</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Categories Grid section -->
    <section class="home-section" style="background: rgba(255,255,255,0.01);">
      <div class="container">
        <div class="section-header" style="text-align: center; flex-direction: column; align-items: center; justify-content: center;">
          <h2>Featured Niches</h2>
          <p>Curated categories tailored for high-fidelity lifestyles.</p>
        </div>
        <div class="categories-grid">
          <div class="category-card" onclick="window.location.hash='#products?category=electronics'">
            <i class="fa-solid fa-laptop-code"></i>
            <h3>Electronics</h3>
          </div>
          <div class="category-card" onclick="window.location.hash='#products?category=fashion'">
            <i class="fa-solid fa-shirt"></i>
            <h3>Fashion Wear</h3>
          </div>
          <div class="category-card" onclick="window.location.hash='#products?category=home-kitchen'">
            <i class="fa-solid fa-chair"></i>
            <h3>Home & Kitchen</h3>
          </div>
          <div class="category-card" onclick="window.location.hash='#products?category=sports'">
            <i class="fa-solid fa-dumbbell"></i>
            <h3>Sports Equipment</h3>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Products list -->
    <section class="home-section">
      <div class="container">
        <div class="section-header">
          <div>
            <h2>Trending Essentials</h2>
            <p>High-demand products chosen by design curators.</p>
          </div>
          <a href="#products" class="btn btn-outline" style="font-size: 13px; padding: 10px 20px;">View Full Catalog</a>
        </div>
        <div class="products-grid" id="home-featured-grid">
          <!-- Dynamically Rendered -->
        </div>
      </div>
    </section>
  `;

  // Render trending products (picking 4 random or specific products)
  const featuredGrid = document.getElementById("home-featured-grid");
  const list = PRODUCTS.slice(0, 4);
  list.forEach(p => {
    const card = renderProductCardHtml(p);
    featuredGrid.appendChild(card);
  });

  // Enable dynamic 3D mouse tracking tilt on Hero Cards
  initHeroTiltInteraction();
}

// 3D Card mousemove listener script
function initHeroTiltInteraction() {
  const scene = document.getElementById("home-3d-scene");
  if (!scene) return;
  
  scene.addEventListener("mousemove", (e) => {
    const rect = scene.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Convert to percentage bounds (-0.5 to 0.5)
    const px = (x / rect.width) - 0.5;
    const py = (y / rect.height) - 0.5;

    // Rotate cards slightly based on cursor delta
    const rx = py * -40; // max 20 deg
    const ry = px * 40;  // max 20 deg

    const mainCard = scene.querySelector(".card-main");
    if (mainCard) {
      mainCard.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(20px)`;
      mainCard.style.boxShadow = `${-px * 40}px ${-py * 40}px 50px rgba(0,0,0,0.5)`;
    }
  });

  // Reset rotation when cursor leaves the visual panel
  scene.addEventListener("mouseleave", () => {
    const mainCard = scene.querySelector(".card-main");
    if (mainCard) {
      mainCard.style.transform = `rotateX(4deg) rotateY(-4deg) translateZ(0)`;
      mainCard.style.boxShadow = `0 20px 40px rgba(0, 0, 0, 0.4)`;
    }
  });
}


// Page 2: PRODUCTS CATALOG PAGE
async function renderProductsPage(queryParams) {
  const container = document.getElementById("app-container");
  
  const searchVal = queryParams.get("search") || "";
  const catVal = queryParams.get("category") || "all";
  const minPVal = queryParams.get("minPrice") || "";
  const maxPVal = queryParams.get("maxPrice") || "";
  const sortVal = queryParams.get("sort") || "rating";

  container.innerHTML = `
    <div class="container products-page-container">
      <!-- Sidebar Filters Panel -->
      <aside class="filters-sidebar">
        <div class="filter-group">
          <h4>Search</h4>
          <div class="filter-search-box">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input type="text" placeholder="Type keyword..." id="filter-search" value="${searchVal}">
          </div>
        </div>

        <div class="filter-group">
          <h4>Category</h4>
          <ul class="filter-list">
            <li class="filter-item">
              <label class="filter-checkbox-label">
                <input type="radio" name="filter-cat" value="all" ${catVal === "all" ? "checked" : ""}> All Niches
              </label>
            </li>
            <li class="filter-item">
              <label class="filter-checkbox-label">
                <input type="radio" name="filter-cat" value="electronics" ${catVal === "electronics" ? "checked" : ""}> Electronics
              </label>
            </li>
            <li class="filter-item">
              <label class="filter-checkbox-label">
                <input type="radio" name="filter-cat" value="fashion" ${catVal === "fashion" ? "checked" : ""}> Fashion Wear
              </label>
            </li>
            <li class="filter-item">
              <label class="filter-checkbox-label">
                <input type="radio" name="filter-cat" value="home-kitchen" ${catVal.replace("&", "-") === "home-kitchen" || catVal === "home & kitchen" ? "checked" : ""}> Home & Kitchen
              </label>
            </li>
            <li class="filter-item">
              <label class="filter-checkbox-label">
                <input type="radio" name="filter-cat" value="sports" ${catVal === "sports" ? "checked" : ""}> Sports Equipment
              </label>
            </li>
          </ul>
        </div>

        <div class="filter-group">
          <h4>Price Limits (₹)</h4>
          <div class="price-range-inputs">
            <input type="number" id="filter-min-price" placeholder="Min" value="${minPVal}">
            <span style="color: var(--text-muted);">to</span>
            <input type="number" id="filter-max-price" placeholder="Max" value="${maxPVal}">
          </div>
        </div>

        <button class="btn btn-primary" id="btn-apply-filters" style="width: 100%;">Apply Filters</button>
      </aside>

      <!-- Products Grid Panel -->
      <section>
        <div class="catalog-head">
          <div class="catalog-info">
            <h2>Luxury Collection</h2>
            <p id="catalog-results-count">Showing 0 matching premium goods</p>
          </div>
          <div class="catalog-actions">
            <select class="sort-select" id="sort-select">
              <option value="rating" ${sortVal === "rating" ? "selected" : ""}>Highest Rated</option>
              <option value="price-low-high" ${sortVal === "price-low-high" ? "selected" : ""}>Price: Low to High</option>
              <option value="price-high-low" ${sortVal === "price-high-low" ? "selected" : ""}>Price: High to Low</option>
              <option value="name" ${sortVal === "name" ? "selected" : ""}>Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>

        <!-- Products Loader Grid -->
        <div class="products-grid" id="catalog-products-grid">
          <!-- Loaded via API -->
        </div>
      </section>
    </div>
  `;

  // Fetch products from Express REST API
  const gridContainer = document.getElementById("catalog-products-grid");
  const countText = document.getElementById("catalog-results-count");

  async function fetchAndRender() {
    gridContainer.innerHTML = `<div style="text-align: center; grid-column: 1/-1; padding: 60px 0; color: var(--text-muted);"><i class="fa-solid fa-spinner fa-spin" style="font-size: 32px; margin-bottom: 12px;"></i><p>Loading items...</p></div>`;
    
    // Construct Query String
    const params = new URLSearchParams();
    if (searchVal) params.append("search", searchVal);
    if (catVal && catVal !== "all") params.append("category", catVal);
    if (minPVal) params.append("minPrice", minPVal);
    if (maxPVal) params.append("maxPrice", maxPVal);
    if (sortVal) params.append("sort", sortVal);

    try {
      const res = await fetch(`/api/products?${params.toString()}`);
      const list = await res.json();
      
      gridContainer.innerHTML = "";
      countText.innerText = `Showing ${list.length} matching premium goods`;

      if (list.length === 0) {
        gridContainer.innerHTML = `
          <div style="grid-column: 1/-1; text-align: center; padding: 60px 0; color: var(--text-muted);">
            <i class="fa-regular fa-folder-open" style="font-size: 48px; margin-bottom: 16px;"></i>
            <p>No products match your parameters. Reset filters to see catalog.</p>
          </div>
        `;
        return;
      }

      list.forEach(p => {
        const card = renderProductCardHtml(p);
        gridContainer.appendChild(card);
      });
    } catch (err) {
      console.error("API error fetching products:", err);
    }
  }

  // Initial load
  await fetchAndRender();

  // Setup UI event actions
  document.getElementById("btn-apply-filters").addEventListener("click", () => {
    const s = document.getElementById("filter-search").value.trim();
    const cat = document.querySelector('input[name="filter-cat"]:checked').value;
    const min = document.getElementById("filter-min-price").value;
    const max = document.getElementById("filter-max-price").value;
    const sort = document.getElementById("sort-select").value;

    const newParams = new URLSearchParams();
    if (s) newParams.append("search", s);
    if (cat !== "all") newParams.append("category", cat);
    if (min) newParams.append("minPrice", min);
    if (max) newParams.append("maxPrice", max);
    newParams.append("sort", sort);

    window.location.hash = `#products?${newParams.toString()}`;
  });

  document.getElementById("sort-select").addEventListener("change", () => {
    document.getElementById("btn-apply-filters").click();
  });
}

// Generate DOM node of a single product card
function renderProductCardHtml(p) {
  const card = document.createElement("div");
  card.className = "product-card";
  card.setAttribute("onclick", `window.location.hash = '#product/${p.id}'`);
  
  const isWish = state.wishlist.includes(p.id) ? "active" : "";

  card.innerHTML = `
    <div class="product-card-image">
      <div class="product-card-badge">${p.category}</div>
      <button class="wishlist-toggle ${isWish}" data-id="${p.id}" onclick="event.stopPropagation(); toggleWishlist('${p.id}')" aria-label="Toggle Wishlist">
        <i class="fa-solid fa-heart"></i>
      </button>
      <img src="${p.image}" alt="${p.name}">
    </div>
    <div class="product-card-details">
      <div class="product-card-info">
        <span class="product-card-category">${p.category}</span>
        <h3>${p.name}</h3>
        <div class="rating-row">
          <span class="stars"><i class="fa-solid fa-star"></i></span>
          <span style="font-weight:600;">${p.rating}</span>
          <span style="color: var(--text-muted)">(${p.reviewsCount})</span>
        </div>
      </div>
      <div class="product-card-price-row">
        <span class="product-price">${formatPrice(p.price)}</span>
        <button class="btn-add-cart" onclick="event.stopPropagation(); addToCart('${p.id}', event)" aria-label="Add to Cart">
          <i class="fa-solid fa-cart-plus"></i>
        </button>
      </div>
    </div>
  `;
  return card;
}


// Page 3: PRODUCT DETAIL PAGE (with zoom magnifier)
async function renderProductDetailPage(id) {
  const container = document.getElementById("app-container");

  // Show placeholder while fetching
  container.innerHTML = `<div style="text-align: center; padding: 120px 0; color: var(--text-muted);"><i class="fa-solid fa-spinner fa-spin" style="font-size: 40px; margin-bottom: 16px;"></i><p>Loading specifications...</p></div>`;

  try {
    const res = await fetch(`/api/products/${id}`);
    if (res.status === 404) {
      container.innerHTML = `
        <div class="container" style="text-align: center; padding: 80px 0;">
          <i class="fa-solid fa-triangle-exclamation" style="font-size: 60px; color: var(--accent); margin-bottom: 24px;"></i>
          <h2>Product Not Found</h2>
          <p style="color: var(--text-muted); margin-bottom: 30px;">The luxury item you are searching for is out of print or unavailable.</p>
          <a href="#products" class="btn btn-primary">Return to Shop</a>
        </div>
      `;
      return;
    }
    const { product, related } = await res.json();
    
    const isWish = state.wishlist.includes(product.id) ? "active" : "";

    container.innerHTML = `
      <div class="container">
        <!-- Breadcrumb -->
        <div style="font-size: 13px; color: var(--text-muted); padding: 30px 0 10px 0; display: flex; gap: 8px;">
          <a href="#home">Home</a> / <a href="#products?category=${product.category.toLowerCase()}">${product.category}</a> / <span style="color:#fff;">${product.name}</span>
        </div>

        <div class="product-detail-grid">
          <!-- Image Gallery Container -->
          <div class="product-gallery">
            <div class="main-image-container" id="detail-image-box">
              <img src="${product.image}" id="detail-main-img" alt="${product.name}">
              <!-- Zoom Lens overlay -->
              <div class="zoom-lens" id="detail-zoom-lens"></div>
            </div>
          </div>

          <!-- Product info details -->
          <div class="product-detail-info">
            <div class="product-meta-badge">${product.category}</div>
            <h1>${product.name}</h1>
            
            <div class="rating-row" style="font-size: 15px; margin-bottom: 20px;">
              <span class="stars"><i class="fa-solid fa-star"></i></span>
              <span style="font-weight:700;">${product.rating}</span>
              <span style="color: var(--text-muted)">(${product.reviewsCount} verified reviews)</span>
            </div>

            <div class="product-detail-price">${formatPrice(product.price)}</div>
            <p class="product-detail-desc">${product.description}</p>

            <!-- Specifications list -->
            <div class="product-specs">
              <h3 class="specs-title">Technical Specifications</h3>
              <ul class="specs-list">
                ${product.specs.map(s => `<li><i class="fa-solid fa-check"></i> ${s}</li>`).join("")}
              </ul>
            </div>

            <!-- Stepper Actions and Add Button -->
            <div class="purchase-controls">
              <div class="quantity-stepper">
                <button id="btn-qty-dec"><i class="fa-solid fa-minus"></i></button>
                <span id="detail-qty-value">1</span>
                <button id="btn-qty-inc"><i class="fa-solid fa-plus"></i></button>
              </div>
              <div class="buy-actions">
                <button class="btn btn-primary" id="btn-detail-add-cart">Add to Cart <i class="fa-solid fa-cart-shopping"></i></button>
                <button class="wishlist-toggle ${isWish}" data-id="${product.id}" id="btn-detail-wishlist" style="position: static; flex-shrink: 0;" aria-label="Add to Wishlist">
                  <i class="fa-solid fa-heart"></i>
                </button>
              </div>
            </div>

            <div style="font-size: 13px; color: var(--text-muted); display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; border-top: 1px solid var(--border-glass); padding-top: 24px;">
              <div><i class="fa-solid fa-truck-fast" style="color: var(--primary); margin-right: 8px;"></i> Premium shipping</div>
              <div><i class="fa-solid fa-shield-check" style="color: var(--primary); margin-right: 8px;"></i> 2 Year warranty</div>
              <div><i class="fa-solid fa-arrow-rotate-left" style="color: var(--primary); margin-right: 8px;"></i> 30-Day return SLA</div>
            </div>
          </div>
        </div>

        <!-- Customer reviews list -->
        <section class="reviews-section">
          <h2>Customer Reviews</h2>
          <div class="reviews-grid">
            ${product.reviews.map(r => `
              <div class="review-item">
                <div class="review-header">
                  <div>
                    <span class="review-author">${r.author}</span>
                    <div class="stars" style="font-size: 12px; margin-top: 4px;">
                      ${Array.from({ length: 5 }, (_, i) => `<i class="${i < r.rating ? 'fa-solid' : 'fa-regular'} fa-star"></i>`).join("")}
                    </div>
                  </div>
                  <span class="review-date">${r.date}</span>
                </div>
                <p class="review-comment">"${r.comment}"</p>
              </div>
            `).join("")}
          </div>
        </section>

        <!-- Related products section -->
        <section class="related-section">
          <h2 style="margin-bottom: 30px;">Related Masterpieces</h2>
          <div class="products-grid">
            ${related.map(p => `
              <div class="product-card" onclick="window.location.hash = '#product/${p.id}'">
                <div class="product-card-image">
                  <img src="${p.image}" alt="${p.name}">
                </div>
                <div class="product-card-details">
                  <div class="product-card-info">
                    <span class="product-card-category">${p.category}</span>
                    <h3>${p.name}</h3>
                  </div>
                  <div class="product-card-price-row">
                    <span class="product-price">${formatPrice(p.price)}</span>
                    <button class="btn-add-cart" onclick="event.stopPropagation(); addToCart('${p.id}', event)" aria-label="Add to Cart">
                      <i class="fa-solid fa-cart-plus"></i>
                    </button>
                  </div>
                </div>
              </div>
            `).join("")}
          </div>
        </section>
      </div>
    `;

    // Hook quantity adjusters
    let detailQty = 1;
    const qtyValue = document.getElementById("detail-qty-value");
    const qtyInc = document.getElementById("btn-qty-inc");
    const qtyDec = document.getElementById("btn-qty-dec");

    qtyInc.addEventListener("click", () => {
      detailQty++;
      qtyValue.innerText = detailQty;
    });

    qtyDec.addEventListener("click", () => {
      if (detailQty > 1) {
        detailQty--;
        qtyValue.innerText = detailQty;
      }
    });

    // Add to cart action with quantity
    document.getElementById("btn-detail-add-cart").addEventListener("click", (e) => {
      const existing = state.cart.find(item => item.id === product.id);
      if (existing) {
        existing.quantity += detailQty;
      } else {
        state.cart.push({ id: product.id, quantity: detailQty });
      }
      saveCart();
      
      // Perform Fly animation
      addToCart(product.id, e);
      openCartDrawer();
    });

    // Wishlist binding
    const wishBtn = document.getElementById("btn-detail-wishlist");
    wishBtn.addEventListener("click", () => {
      toggleWishlist(product.id);
      wishBtn.classList.toggle("active", state.wishlist.includes(product.id));
    });

    // Initialize the Zoom Magnifier
    initZoomMagnifier();

  } catch (err) {
    console.error("API error loading detail page:", err);
  }
}

// Coordinate based zoom lens script
function initZoomMagnifier() {
  const container = document.getElementById("detail-image-box");
  const img = document.getElementById("detail-main-img");
  const lens = document.getElementById("detail-zoom-lens");

  if (!container || !img || !lens) return;

  container.addEventListener("mouseenter", () => {
    lens.style.display = "block";
    // Set background image of lens to the main image path for high-fidelity zoom
    lens.style.backgroundImage = `url('${img.src}')`;
    // Double size zoom scaling
    lens.style.backgroundSize = `${img.width * 2}px ${img.height * 2}px`;
  });

  container.addEventListener("mouseleave", () => {
    lens.style.display = "none";
  });

  container.addEventListener("mousemove", (e) => {
    const rect = container.getBoundingClientRect();
    let x = e.clientX - rect.left;
    let y = e.clientY - rect.top;

    // Prevent lens from going outside the container bounds
    const lensWidth = lens.offsetWidth;
    const lensHeight = lens.offsetHeight;

    // Center lens on cursor
    let lensX = x - lensWidth / 2;
    let lensY = y - lensHeight / 2;

    if (lensX < 0) lensX = 0;
    if (lensY < 0) lensY = 0;
    if (lensX > rect.width - lensWidth) lensX = rect.width - lensWidth;
    if (lensY > rect.height - lensHeight) lensY = rect.height - lensHeight;

    lens.style.left = `${lensX}px`;
    lens.style.top = `${lensY}px`;

    // Map background image coordinates to inverse cursor displacement
    const bx = (lensX + lensWidth / 2) * 2 - lensWidth / 2;
    const by = (lensY + lensHeight / 2) * 2 - lensHeight / 2;

    lens.style.backgroundPosition = `-${bx}px -${by}px`;
  });
}


// Page 4: FULL CART PAGE VIEW
function renderCartPage() {
  const container = document.getElementById("app-container");

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="container" style="text-align: center; padding: 120px 0;">
        <i class="fa-solid fa-cart-flatbed" style="font-size: 64px; color: var(--secondary); margin-bottom: 24px;"></i>
        <h1>Your Shopping Cart is Empty</h1>
        <p style="color: var(--text-muted); margin-bottom: 30px; margin-top: 10px;">Select from our premium niches to fill your order.</p>
        <a href="#products" class="btn btn-primary">Return to Catalog</a>
      </div>
    `;
    return;
  }

  let subtotal = 0;
  const itemsHtml = state.cart.map(item => {
    const p = PRODUCTS.find(prod => prod.id === item.id);
    if (!p) return "";

    const itemTotal = p.price * item.quantity;
    subtotal += itemTotal;

    return `
      <div class="cart-item">
        <div class="cart-item-image">
          <img src="${p.image}" alt="${p.name}">
        </div>
        <div class="cart-item-info">
          <span class="cart-item-category">${p.category}</span>
          <h3><a href="#product/${p.id}">${p.name}</a></h3>
          <p class="cart-item-price">${formatPrice(p.price)}</p>
        </div>
        <div class="quantity-stepper">
          <button onclick="adjustCartQuantity('${p.id}', -1)"><i class="fa-solid fa-minus"></i></button>
          <span>${item.quantity}</span>
          <button onclick="adjustCartQuantity('${p.id}', 1)"><i class="fa-solid fa-plus"></i></button>
        </div>
        <div style="text-align: right; display: flex; align-items: center; gap: 20px;">
          <span style="font-family: var(--font-heading); font-weight: 700; font-size: 16px;">${formatPrice(itemTotal)}</span>
          <button class="cart-item-remove" onclick="removeFromCart('${p.id}')"><i class="fa-solid fa-trash-can"></i></button>
        </div>
      </div>
    `;
  }).join("");

  const tax = subtotal * 0.08; // Mock tax 8%
  const grandTotal = subtotal + tax;

  container.innerHTML = `
    <div class="container">
      <h1 style="margin: 40px 0 20px 0; font-size: 36px;">Review Cart</h1>
      <div class="cart-page-grid">
        <!-- List -->
        <div class="cart-items-container">
          ${itemsHtml}
        </div>
        <!-- Summary Panel -->
        <aside class="cart-summary-card">
          <h3 style="font-size: 18px; margin-bottom: 24px;">Order Summary</h3>
          <div class="summary-row">
            <span>Subtotal</span>
            <span>${formatPrice(subtotal)}</span>
          </div>
          <div class="summary-row">
            <span>Estimated GST/Tax (8%)</span>
            <span>${formatPrice(tax)}</span>
          </div>
          <div class="summary-row">
            <span>Premium Shipping</span>
            <span style="color: #4CAF50; font-weight: 600;">FREE</span>
          </div>
          <div class="summary-row total">
            <span>Estimated Total</span>
            <span style="color: var(--accent);">${formatPrice(grandTotal)}</span>
          </div>
          <a href="#checkout" class="btn btn-primary" style="width: 100%; margin-top: 24px;">Proceed to Checkout <i class="fa-solid fa-credit-card"></i></a>
          <a href="#products" class="btn btn-outline" style="width: 100%; margin-top: 12px; font-size: 13px;">Continue Shopping</a>
        </aside>
      </div>
    </div>
  `;
}


// Page 5: CHECKOUT PAGE
function renderCheckoutPage() {
  const container = document.getElementById("app-container");

  if (state.cart.length === 0) {
    window.location.hash = "#cart";
    return;
  }

  let subtotal = 0;
  const itemsHtml = state.cart.map(item => {
    const p = PRODUCTS.find(prod => prod.id === item.id);
    if (!p) return "";
    subtotal += p.price * item.quantity;
    return `
      <div style="display: flex; justify-content: space-between; font-size: 14px; margin-bottom: 12px; color: var(--text-muted);">
        <span>${p.name} (x${item.quantity})</span>
        <span>${formatPrice(p.price * item.quantity)}</span>
      </div>
    `;
  }).join("");

  const tax = subtotal * 0.08;
  const grandTotal = subtotal + tax;

  container.innerHTML = `
    <div class="container">
      <h1 style="margin: 40px 0 20px 0; font-size: 36px;">Checkout</h1>
      <div class="checkout-grid">
        <!-- Form Details -->
        <div class="checkout-form-section">
          <h2>Shipping Information</h2>
          <form id="checkout-shipping-form">
            <div class="form-group">
              <label>Full Name</label>
              <input type="text" placeholder="John Doe" required id="ship-name">
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Email Address</label>
                <input type="email" placeholder="john@example.com" required id="ship-email">
              </div>
              <div class="form-group">
                <label>Mobile Number</label>
                <input type="tel" placeholder="+91 99887 76655" required id="ship-phone">
              </div>
            </div>
            <div class="form-group">
              <label>Delivery Address</label>
              <textarea placeholder="Suite 404, Tech Plaza, MG Road" required id="ship-address" rows="3"></textarea>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>City</label>
                <input type="text" placeholder="Mumbai" required id="ship-city">
              </div>
              <div class="form-group">
                <label>Postal / Pin Code</label>
                <input type="text" placeholder="400001" required id="ship-zip">
              </div>
            </div>
            
            <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 20px;">
              Verify Address & Place Order
            </button>
          </form>
        </div>

        <!-- Checkout Receipt Summary -->
        <aside class="cart-summary-card">
          <h3 style="font-size: 18px; margin-bottom: 24px;">Items Summary</h3>
          <div style="border-bottom: 1px solid var(--border-glass); padding-bottom: 16px; margin-bottom: 16px;">
            ${itemsHtml}
          </div>
          <div class="summary-row">
            <span>Subtotal</span>
            <span>${formatPrice(subtotal)}</span>
          </div>
          <div class="summary-row">
            <span>GST/Tax (8%)</span>
            <span>${formatPrice(tax)}</span>
          </div>
          <div class="summary-row total">
            <span>Total Payable</span>
            <span style="color: var(--accent);">${formatPrice(grandTotal)}</span>
          </div>
        </aside>
      </div>
    </div>
  `;

  // Checkout submission handler
  const form = document.getElementById("checkout-shipping-form");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("ship-name").value;
    const email = document.getElementById("ship-email").value;
    const phone = document.getElementById("ship-phone").value;
    const address = document.getElementById("ship-address").value;
    const city = document.getElementById("ship-city").value;
    const zip = document.getElementById("ship-zip").value;

    const shippingDetails = { name, email, phone, address, city, zip };
    
    // Call server to create an order
    try {
      const response = await fetch("/api/order/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: state.cart,
          shippingDetails
        })
      });

      const orderContext = await response.json();
      if (orderContext.success) {
        state.currentOrder = orderContext;
        triggerRazorpaySimulatedUI(orderContext);
      } else {
        alert(orderContext.error || "Failed to initialize order transaction.");
      }
    } catch (err) {
      console.error("Order creation error:", err);
    }
  });
}

// Trigger simulated Razorpay overlay
function triggerRazorpaySimulatedUI(orderContext) {
  const modal = document.getElementById("payment-modal-overlay");
  const refText = document.getElementById("payment-order-reference");
  const amtText = document.getElementById("payment-amount-value");

  refText.innerText = `Order Ref: ${orderContext.orderId}`;
  amtText.innerText = formatPrice(orderContext.total);

  // Show modal
  modal.classList.add("open");

  // Reset panels
  const methodsMenu = document.getElementById("payment-methods-menu");
  const upiPanel = document.getElementById("payment-upi-panel");
  const cardPanel = document.getElementById("payment-card-panel");
  
  methodsMenu.style.display = "flex";
  upiPanel.style.display = "none";
  cardPanel.style.display = "none";

  // Bind cancel
  const cancelBtn = document.getElementById("btn-payment-cancel");
  cancelBtn.onclick = () => {
    modal.classList.remove("open");
    alert("Transaction cancelled by user.");
  };

  // UPI Method trigger
  document.getElementById("pay-method-upi").onclick = () => {
    methodsMenu.style.display = "none";
    upiPanel.style.display = "block";
  };

  // Back buttons
  document.getElementById("btn-back-to-payment-methods").onclick = () => {
    upiPanel.style.display = "none";
    methodsMenu.style.display = "flex";
  };
  document.getElementById("btn-back-to-methods-from-card").onclick = () => {
    cardPanel.style.display = "none";
    methodsMenu.style.display = "flex";
  };

  // UPI Apps callbacks
  const upiAppBtns = upiPanel.querySelectorAll(".upi-app-btn");
  upiAppBtns.forEach(btn => {
    btn.onclick = async () => {
      const appName = btn.getAttribute("data-app");
      // Simulate brief processing delay
      btn.style.opacity = "0.5";
      setTimeout(async () => {
        btn.style.opacity = "1";
        await completeMockPayment(orderContext.orderId, `pay_upi_${appName.toLowerCase()}_${Math.floor(Math.random()*900000)}`);
      }, 1000);
    };
  });

  // Card Method trigger
  document.getElementById("pay-method-card").onclick = () => {
    methodsMenu.style.display = "none";
    cardPanel.style.display = "block";
  };

  // Submit Card
  document.getElementById("btn-submit-card-payment").onclick = async () => {
    const cardNo = document.getElementById("pay-card-number").value.trim();
    if (!cardNo || cardNo.length < 12) {
      alert("Please enter a valid credit card number.");
      return;
    }
    document.getElementById("btn-submit-card-payment").innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Processing Securely...`;
    setTimeout(async () => {
      document.getElementById("btn-submit-card-payment").innerHTML = `Pay Securely`;
      await completeMockPayment(orderContext.orderId, `pay_card_${Math.floor(Math.random()*900000)}`);
    }, 1500);
  };
}

async function completeMockPayment(orderId, paymentId) {
  try {
    const res = await fetch("/api/order/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId,
        paymentId,
        status: "success"
      })
    });
    
    const result = await res.json();
    if (result.success) {
      // Clear Cart State
      state.cart = [];
      saveCart();
      
      // Close modal & route to success
      document.getElementById("payment-modal-overlay").classList.remove("open");
      window.location.hash = `#success?orderId=${orderId}`;
    } else {
      alert("Payment verification failed.");
    }
  } catch (err) {
    console.error("Verification endpoint failure:", err);
  }
}


// Page 6: ORDER SUCCESS & CONFIRMATION (with live tracking)
let trackingInterval = null;

async function renderSuccessPage(orderId) {
  const container = document.getElementById("app-container");
  
  if (!orderId) {
    container.innerHTML = `
      <div class="container" style="text-align: center; padding: 120px 0;">
        <h2>Order Context Missing</h2>
        <p style="color: var(--text-muted); margin-bottom: 20px;">We cannot fetch order metrics without a valid reference.</p>
        <a href="#home" class="btn btn-primary">Go to Home</a>
      </div>
    `;
    return;
  }

  // Clear past timers
  if (trackingInterval) clearInterval(trackingInterval);

  container.innerHTML = `
    <div class="container" style="padding: 40px 0;">
      <!-- Thank You Card -->
      <div class="success-card">
        <div class="success-icon">
          <i class="fa-solid fa-check"></i>
        </div>
        <h1>Order Confirmed!</h1>
        <p>Thank you for choosing ShopEase. Your payment was verified, and your premium selection is preparing for shipment.</p>
        <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-glass); border-radius: 12px; padding: 16px; margin-bottom: 20px; text-align: left;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span style="color: var(--text-muted);">Order Reference:</span>
            <span style="font-weight: 700; color:#fff;">${orderId}</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-muted);">Estimated Delivery:</span>
            <span style="font-weight: 700; color: var(--primary);">2 Business Days</span>
          </div>
        </div>
        <a href="#products" class="btn btn-primary">Continue Shopping</a>
      </div>

      <!-- Live Order Tracking panel -->
      <div class="order-tracking-card">
        <h2><i class="fa-solid fa-truck-ramp-box" style="color: var(--primary)"></i> Shipment Dispatch Status</h2>
        <p style="color: var(--text-muted); font-size: 13px; margin-bottom: 20px;">Your delivery is moving in real-time. Follow checkpoints below.</p>
        
        <div class="timeline" id="tracking-timeline-container">
          <!-- Timelines checkpoints loaded dynamically -->
        </div>
      </div>
    </div>
  `;

  // Start polling tracking endpoint
  async function pollTracking() {
    try {
      const res = await fetch(`/api/order/track/${orderId}`);
      if (res.status === 404) {
        clearInterval(trackingInterval);
        return;
      }
      const order = await res.json();
      renderTimelineHtml(order.trackingTimeline);

      // If already delivered, stop polling
      if (order.status === "delivered") {
        clearInterval(trackingInterval);
      }
    } catch (err) {
      console.error("Tracking status fetch error:", err);
    }
  }

  // Poll immediately and set interval of 5 seconds
  await pollTracking();
  trackingInterval = setInterval(pollTracking, 5000);
}

function renderTimelineHtml(timeline) {
  const container = document.getElementById("tracking-timeline-container");
  if (!container) return;

  container.innerHTML = timeline.map(step => {
    const isCompleted = step.completed ? "completed" : "";
    const formatTime = step.time ? new Date(step.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : "--:--";
    return `
      <div class="timeline-step ${isCompleted}">
        <div class="timeline-bullet"></div>
        <div class="timeline-content">
          <h3>${step.status}</h3>
          <p>${step.description}</p>
          <div class="timeline-time">${step.completed ? `<i class="fa-regular fa-clock"></i> Completed at ${formatTime}` : '<i class="fa-solid fa-hourglass-start"></i> Waiting response'}</div>
        </div>
      </div>
    `;
  }).join("");
}
