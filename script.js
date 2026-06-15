// ============================================
// Elysian Market - Complete E-commerce JavaScript
// Shopping Cart, Routing, Filters, Validation, and Dynamic Content
// ============================================

// ============================================
// MOCK PRODUCT DATABASE (Industry Standard)
// ============================================
const productsDB = [
  {
    id: 1,
    title: "Artisan Ceramic Coffee Mug",
    category: "Home",
    price: 24.99,
    rating: 4.8,
    image: "https://picsum.photos/id/20/400/300",
    description:
      "Handcrafted ceramic mug with elegant finish. Microwave and dishwasher safe. Perfect for your morning ritual.",
    stock: true,
    reviews: 128,
  },
  {
    id: 2,
    title: "Premium Wireless Headphones",
    category: "Electronics",
    price: 79.99,
    rating: 4.5,
    image: "https://picsum.photos/id/1/400/300",
    description:
      "Noise cancellation technology, 30-hour battery life, ultra-comfortable ear cushions.",
    stock: true,
    reviews: 342,
  },
  {
    id: 3,
    title: "Minimalist Laptop Backpack",
    category: "Fashion",
    price: 49.99,
    rating: 4.7,
    image: "https://picsum.photos/id/15/400/300",
    description:
      "Waterproof, anti-theft design with USB charging port. Fits 15.6-inch laptops.",
    stock: true,
    reviews: 215,
  },
  {
    id: 4,
    title: "Smart RGB LED Desk Lamp",
    category: "Electronics",
    price: 34.99,
    rating: 4.3,
    image: "https://picsum.photos/id/26/400/300",
    description:
      "Color changing, app controlled, multiple lighting modes for study and ambiance.",
    stock: true,
    reviews: 89,
  },
  {
    id: 5,
    title: "Eco-Friendly Yoga Mat",
    category: "Sports",
    price: 29.99,
    rating: 4.6,
    image: "https://picsum.photos/id/96/400/300",
    description:
      "Non-slip, 6mm thickness, made from natural rubber. Perfect for all floor exercises.",
    stock: true,
    reviews: 176,
  },
  {
    id: 6,
    title: "Organic Cotton T-Shirt",
    category: "Fashion",
    price: 19.99,
    rating: 4.4,
    image: "https://picsum.photos/id/36/400/300",
    description:
      "Soft, breathable, 100% organic cotton. Available in multiple colors.",
    stock: true,
    reviews: 423,
  },
  {
    id: 7,
    title: "Bamboo Desk Organizer",
    category: "Home",
    price: 22.99,
    rating: 4.2,
    image: "https://picsum.photos/id/42/400/300",
    description:
      "Sustainable bamboo, multi-compartment design for office supplies.",
    stock: true,
    reviews: 67,
  },
  {
    id: 8,
    title: "Professional Running Shoes",
    category: "Sports",
    price: 89.99,
    rating: 4.9,
    image: "https://picsum.photos/id/0/400/300",
    description:
      "Lightweight, cushioned sole, breathable mesh. Ideal for marathon training.",
    stock: true,
    reviews: 512,
  },
  {
    id: 9,
    title: "Smart Watch Fitness Tracker",
    category: "Electronics",
    price: 119.99,
    rating: 4.7,
    image: "https://picsum.photos/id/82/400/300",
    description: "Heart rate monitor, GPS, sleep tracking, 7-day battery life.",
    stock: true,
    reviews: 734,
  },
  {
    id: 10,
    title: "Leather Crossbody Bag",
    category: "Fashion",
    price: 59.99,
    rating: 4.6,
    image: "https://picsum.photos/id/28/400/300",
    description: "Genuine leather, adjustable strap, perfect for daily use.",
    stock: true,
    reviews: 198,
  },
];

// Get unique categories
const categories = [...new Set(productsDB.map((p) => p.category))];

// ============================================
// GLOBAL STATE
// ============================================
let cart = JSON.parse(localStorage.getItem("elysian_cart")) || []; // { id, quantity }
let currentPage = "home";
let currentProductViewId = null;
let searchQuery = "";
let currentCategoryFilter = "all";
let currentPriceMax = 200;

// ============================================
// HELPER FUNCTIONS
// ============================================

// Update cart count badge across all pages
function updateCartUI() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll(".cart-count").forEach((el) => {
    el.innerText = totalItems;
  });
  localStorage.setItem("elysian_cart", JSON.stringify(cart));

  // Re-render cart page if currently on cart
  if (currentPage === "cart") renderCartPage();
  if (currentPage === "checkout") renderCheckoutPage();
}

// Show toast notification
function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = "toast-message";
  toast.innerHTML = `<i class="fas ${type === "success" ? "fa-check-circle" : "fa-exclamation-circle"}"></i> ${message}`;
  toast.style.background = type === "success" ? "#10b981" : "#ef4444";
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

// Add to cart function
function addToCart(productId, quantity = 1) {
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.quantity += quantity;
    showToast(`Quantity updated! Total: ${existing.quantity}`);
  } else {
    cart.push({ id: productId, quantity: quantity });
    const product = getProduct(productId);
    showToast(`${product.title} added to cart!`);
  }
  updateCartUI();
}

// Update cart item quantity
function updateCartItemQty(id, newQuantity) {
  if (newQuantity <= 0) {
    cart = cart.filter((item) => item.id !== id);
    showToast("Item removed from cart", "info");
  } else {
    const item = cart.find((i) => i.id === id);
    if (item) item.quantity = newQuantity;
  }
  updateCartUI();
}

// Get product by ID
function getProduct(id) {
  return productsDB.find((p) => p.id === id);
}

// Get cart subtotal
function getCartSubtotal() {
  return cart.reduce((sum, item) => {
    const product = getProduct(item.id);
    return sum + (product?.price * item.quantity || 0);
  }, 0);
}

// Generate random order number
function generateOrderNumber() {
  return "ELYS-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
}

// ============================================
// PRODUCT CARD HTML GENERATOR
// ============================================
function productCardHtml(product, isClickable = true) {
  const clickAttr = isClickable
    ? `onclick="goToProductView(${product.id})"`
    : "";
  return `
        <div class="product-card" ${clickAttr}>
            <img class="product-img" src="${product.image}" alt="${product.title}" loading="lazy">
            <div class="product-info">
                <div class="product-title">${product.title}</div>
                <div class="price">$${product.price.toFixed(2)}</div>
                <div class="rating">
                    ${"★".repeat(Math.floor(product.rating))}${"☆".repeat(5 - Math.floor(product.rating))}
                    <span style="color:#64748b; font-size:0.75rem;">(${product.reviews})</span>
                </div>
                <button class="add-to-cart" data-id="${product.id}">
                    <i class="fas fa-shopping-cart"></i> Add to Cart
                </button>
            </div>
        </div>
    `;
}

// ============================================
// PAGE RENDERERS
// ============================================

// Home Page
function renderHomePage() {
  const latestProducts = productsDB.slice(0, 6);

  return `
        <div>
            <!-- Hero Slider -->
            <div class="slider-container" id="homeSlider">
                <div class="slider-track" id="sliderTrack">
                    <div class="slide"><h2>Summer Collection 2025</h2><p>Up to 40% off on latest arrivals</p><button class="btn-primary" style="margin-top:20px;" onclick="changePage('products')">Shop Now →</button></div>
                    <div class="slide"><h2>Free Shipping Worldwide</h2><p>On orders over $50 • Easy Returns</p><button class="btn-primary" style="margin-top:20px;" onclick="changePage('products')">Explore →</button></div>
                    <div class="slide"><h2>Premium Quality Guaranteed</h2><p>Curated products you'll love</p><button class="btn-primary" style="margin-top:20px;" onclick="changePage('products')">Shop Collection →</button></div>
                </div>
            </div>
            <div class="slider-controls">
                <button class="slider-btn" id="prevSlide"><i class="fas fa-chevron-left"></i></button>
                <button class="slider-btn" id="nextSlide"><i class="fas fa-chevron-right"></i></button>
            </div>
            
            <!-- Shop by Category -->
            <h2 class="section-title">🛍️ Shop by Category</h2>
            <div class="shop-category-grid" id="categoryGrid">
                ${categories.map((cat) => `<div class="cat-card" data-category="${cat}">${cat}</div>`).join("")}
            </div>
            
            <!-- Latest Products -->
            <h2 class="section-title">✨ Latest Products</h2>
            <div class="products-grid">
                ${latestProducts.map((p) => productCardHtml(p, true)).join("")}
            </div>
            
            <!-- Features Section -->
            <div class="features-list">
                <div class="feature-item"><i class="fas fa-truck-fast"></i><h4>Free Delivery</h4><p>On orders $50+</p></div>
                <div class="feature-item"><i class="fas fa-shield-alt"></i><h4>Secure Payment</h4><p>100% safe checkout</p></div>
                <div class="feature-item"><i class="fas fa-undo-alt"></i><h4>30 Day Returns</h4><p>Hassle-free returns</p></div>
                <div class="feature-item"><i class="fas fa-headset"></i><h4>24/7 Support</h4><p>Dedicated help center</p></div>
            </div>
        </div>
    `;
}

// Products Page with Filters
function renderProductsPage() {
  let filtered = productsDB.filter((p) => p.price <= currentPriceMax);
  if (currentCategoryFilter !== "all") {
    filtered = filtered.filter((p) => p.category === currentCategoryFilter);
  }

  return `
        <div>
            <h2 class="page-title">All Products</h2>
            <div class="filter-bar">
                <div class="filter-group">
                    <label><i class="fas fa-tag"></i> Category:</label>
                    <select id="categoryFilterSelect">
                        <option value="all" ${currentCategoryFilter === "all" ? "selected" : ""}>All Categories</option>
                        ${categories.map((c) => `<option value="${c}" ${currentCategoryFilter === c ? "selected" : ""}>${c}</option>`).join("")}
                    </select>
                </div>
                <div class="filter-group">
                    <label><i class="fas fa-dollar-sign"></i> Max Price: $<span id="priceValue">${currentPriceMax}</span></label>
                    <input type="range" id="priceRange" min="0" max="200" step="5" value="${currentPriceMax}">
                </div>
                <div class="filter-group">
                    <span>📦 ${filtered.length} products found</span>
                </div>
            </div>
            <div id="productsListContainer" class="products-grid">
                ${filtered.length > 0 ? filtered.map((p) => productCardHtml(p, true)).join("") : '<div class="text-center" style="padding:60px;">No products found. Try adjusting filters.</div>'}
            </div>
        </div>
    `;
}

// Product View Page
function renderProductViewPage() {
  const product = getProduct(currentProductViewId);
  if (!product)
    return "<div class='text-center'><h2>Product not found</h2></div>";

  const related = productsDB
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  return `
        <div>
            <div class="product-view-layout">
                <div class="product-view-image">
                    <img src="${product.image}" alt="${product.title}">
                </div>
                <div class="product-view-details">
                    <h1 class="product-view-title">${product.title}</h1>
                    <div class="rating" style="font-size:1rem;">
                        ${"★".repeat(Math.floor(product.rating))}${"☆".repeat(5 - Math.floor(product.rating))}
                        <span style="color:#64748b;">(${product.reviews} reviews)</span>
                    </div>
                    <div class="product-view-price">$${product.price.toFixed(2)}</div>
                    <p style="margin: 20px 0; line-height:1.6; color:#475569;">${product.description}</p>
                    <p style="margin-bottom: 20px;"><i class="fas fa-check-circle" style="color:#10b981;"></i> In Stock | Free Shipping</p>
                    <button id="productDetailAddToCart" class="btn-primary" style="width:100%; max-width:250px;" data-id="${product.id}">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                </div>
            </div>
            
            <h3 class="section-title">You May Also Like</h3>
            <div class="related-products" id="relatedProducts">
                ${related
                  .map(
                    (p) => `
                    <div class="related-product-card" onclick="goToProductView(${p.id})">
                        <img src="${p.image}" style="width:100%; height:160px; object-fit:cover; border-radius:16px;">
                        <div style="padding:12px;">
                            <strong>${p.title}</strong>
                            <div class="price" style="font-size:1rem;">$${p.price}</div>
                        </div>
                    </div>
                `,
                  )
                  .join("")}
            </div>
        </div>
    `;
}

// Category Page
function renderCategoryPage() {
  return `
        <div>
            <h2 class="page-title">Shop by Category</h2>
            <div class="products-grid">
                ${categories
                  .map(
                    (cat) => `
                    <div class="product-card" style="text-align:center; cursor:pointer;" onclick="filterByCategoryAndGo('${cat}')">
                        <div style="padding: 40px 20px;">
                            <i class="fas fa-folder-open" style="font-size: 3rem; color:#3b82f6;"></i>
                            <h3 style="margin: 16px 0 8px;">${cat}</h3>
                            <p>${productsDB.filter((p) => p.category === cat).length} products</p>
                            <button class="add-to-cart" style="margin-top:12px;">Browse →</button>
                        </div>
                    </div>
                `,
                  )
                  .join("")}
            </div>
        </div>
    `;
}

// Cart Page
function renderCartPage() {
  if (cart.length === 0) {
    return `
            <div class="text-center" style="padding: 60px 20px;">
                <i class="fas fa-shopping-bag" style="font-size: 4rem; color:#cbd5e1;"></i>
                <h2 style="margin: 20px 0;">Your cart is empty</h2>
                <button class="btn-primary" onclick="changePage('products')">Continue Shopping</button>
            </div>
        `;
  }

  let subtotal = 0;
  const itemsHtml = cart
    .map((item) => {
      const product = getProduct(item.id);
      if (!product) return "";
      const total = product.price * item.quantity;
      subtotal += total;
      return `
            <div class="cart-item">
                <img class="cart-img" src="${product.image}" alt="${product.title}">
                <div class="cart-details">
                    <strong>${product.title}</strong><br>
                    <span class="price" style="font-size:0.9rem;">$${product.price.toFixed(2)} each</span>
                </div>
                <div>
                    <label>Qty:</label>
                    <input type="number" class="quantity-input" data-id="${item.id}" value="${item.quantity}" min="1" max="99">
                </div>
                <div><strong>$${total.toFixed(2)}</strong></div>
                <button class="remove-item" data-id="${item.id}"><i class="fas fa-trash-alt"></i> Remove</button>
            </div>
        `;
    })
    .join("");

  const shipping = subtotal > 50 ? 0 : 5.99;
  const total = subtotal + shipping;

  return `
        <div>
            <h2 class="page-title"><i class="fas fa-shopping-cart"></i> Shopping Cart</h2>
            ${itemsHtml}
            <div style="background: white; border-radius: 24px; padding: 24px; margin-top: 20px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                    <span>Subtotal:</span><span>$${subtotal.toFixed(2)}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                    <span>Shipping:</span><span>${shipping === 0 ? "FREE" : "$" + shipping.toFixed(2)}</span>
                </div>
                <div style="display: flex; justify-content: space-between; font-weight: 800; font-size: 1.3rem; border-top: 1px solid #e2e8f0; padding-top: 16px;">
                    <span>Total:</span><span>$${total.toFixed(2)}</span>
                </div>
                <button class="btn-primary" id="proceedCheckoutBtn" style="margin-top: 24px; width: 100%;">Proceed to Checkout →</button>
            </div>
        </div>
    `;
}

// Checkout Page
function renderCheckoutPage() {
  const subtotal = getCartSubtotal();
  if (cart.length === 0) {
    changePage("cart");
    return "";
  }

  return `
        <div>
            <h2 class="page-title">Checkout</h2>
            <div class="contact-wrapper">
                <div class="order-summary">
                    <h3><i class="fas fa-receipt"></i> Order Summary</h3>
                    <p>Items: ${cart.reduce((s, i) => s + i.quantity, 0)}</p>
                    <p>Subtotal: $${subtotal.toFixed(2)}</p>
                    <p>Shipping: ${subtotal > 50 ? "FREE" : "$5.99"}</p>
                    <hr style="margin: 16px 0;">
                    <h3>Total: $${(subtotal + (subtotal > 50 ? 0 : 5.99)).toFixed(2)}</h3>
                </div>
                <div class="order-summary">
                    <h3><i class="fas fa-user"></i> Shipping Information</h3>
                    <form id="checkoutForm" class="checkout-form">
                        <input type="text" id="fullName" placeholder="Full Name" required>
                        <input type="email" id="email" placeholder="Email Address" required>
                        <input type="text" id="address" placeholder="Street Address" required>
                        <input type="text" id="city" placeholder="City" required>
                        <input type="text" id="zip" placeholder="ZIP Code" required>
                        <button type="submit" class="btn-primary" style="width:100%;">Place Order ✅</button>
                    </form>
                </div>
            </div>
        </div>
    `;
}

// Order Confirmation
function renderOrderConfirmation(orderNo) {
  return `
        <div class="text-center" style="padding: 60px 20px; background: white; border-radius: 32px; margin: 40px 0;">
            <i class="fas fa-check-circle" style="font-size: 5rem; color: #10b981;"></i>
            <h2 style="margin: 20px 0;">Order Confirmed!</h2>
            <p>Thank you for shopping with Elysian Market. Your order has been placed successfully.</p>
            <h3 style="margin: 20px 0; color: #3b82f6;">Order #: ${orderNo}</h3>
            <p>A confirmation email has been sent to your inbox.</p>
            <button class="btn-primary" id="continueShoppingBtn" style="margin-top: 30px;">Continue Shopping →</button>
        </div>
    `;
}

// About Us Page
function renderAboutUs() {
  return `
        <div>
            <h2 class="page-title">About Elysian Market</h2>
            <div style="display: flex; flex-wrap: wrap; gap: 40px; margin: 32px 0;">
                <img src="https://picsum.photos/id/104/500/350" style="border-radius: 28px; width:100%; max-width:500px;">
                <div style="flex:1;">
                    <h3>Our Story</h3>
                    <p style="line-height:1.7; color:#475569;">Founded in 2025, Elysian Market was born from a passion for quality products and exceptional customer service. We curate premium lifestyle products from around the world, ensuring every item meets our high standards.</p>
                    <p style="margin-top:16px; line-height:1.7;">Our mission is to provide a seamless, enjoyable shopping experience with products you'll love. We believe in sustainability, fair trade, and giving back to the community.</p>
                </div>
            </div>
            <div class="features-list">
                <div class="feature-item"><i class="fas fa-trophy"></i><h4>Award Winning</h4><p>Best E-commerce 2025</p></div>
                <div class="feature-item"><i class="fas fa-users"></i><h4>50k+ Customers</h4><p>Trusted worldwide</p></div>
                <div class="feature-item"><i class="fas fa-leaf"></i><h4>Eco-Friendly</h4><p>Sustainable packaging</p></div>
            </div>
            <div class="testimonial">
                <i class="fas fa-quote-left" style="color:#3b82f6; font-size:1.5rem;"></i>
                <p style="margin: 12px 0;">Absolutely love this store! The quality is amazing and shipping was super fast. Will definitely shop again.</p>
                <strong>- Sarah Johnson</strong> ⭐⭐⭐⭐⭐
            </div>
            <div class="testimonial">
                <p>Best online shopping experience. Customer support is very helpful and responsive.</p>
                <strong>- Michael Chen</strong> ⭐⭐⭐⭐⭐
            </div>
        </div>
    `;
}

// Contact Us Page with jQuery-style Validation
function renderContactUs() {
  return `
        <div>
            <h2 class="page-title">Contact Us</h2>
            <div class="contact-wrapper">
                <div class="contact-info-box">
                    <h3><i class="fas fa-map-pin"></i> Get in Touch</h3>
                    <ul class="contact-info" style="list-style:none; margin-top:20px;">
                        <li><i class="fas fa-map-marker-alt"></i> 123 Luxury Avenue, New York, NY 10001</li>
                        <li><i class="fas fa-phone"></i> +1 (800) 555-ELYSIAN</li>
                        <li><i class="fas fa-envelope"></i> hello@elysianmarket.com</li>
                        <li><i class="fas fa-clock"></i> Mon-Fri: 9AM - 6PM EST</li>
                    </ul>
                </div>
                <div class="contact-form-box">
                    <h3>Send us a Message</h3>
                    <form id="contactForm" class="checkout-form">
                        <input type="text" id="contactName" placeholder="Your Full Name" required>
                        <input type="email" id="contactEmail" placeholder="Email Address" required>
                        <input type="text" id="contactSubject" placeholder="Subject">
                        <textarea id="contactMessage" rows="4" placeholder="Your Message" required></textarea>
                        <button type="submit" class="btn-primary" style="width:100%;">Send Message ✉️</button>
                        <div id="formFeedback" class="form-feedback"></div>
                    </form>
                </div>
            </div>
        </div>
    `;
}

// Search Page
function renderSearchPage() {
  const filtered = productsDB.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return `
        <div>
            <h2 class="page-title">Search Products</h2>
            <div style="margin: 24px 0;">
                <input type="text" id="searchInputField" placeholder="Search by product name or category..." value="${searchQuery}" 
                    style="width:100%; padding: 16px 20px; border-radius: 60px; border: 1px solid #e2e8f0; font-size:1rem;">
            </div>
            <div class="products-grid">
                ${filtered.length > 0 ? filtered.map((p) => productCardHtml(p, true)).join("") : '<div class="text-center" style="padding:60px;">No products found matching your search.</div>'}
            </div>
        </div>
    `;
}

// ============================================
// PAGE CONTROLLER & ROUTING
// ============================================
function renderCurrentPage() {
  let content = "";

  switch (currentPage) {
    case "home":
      content = renderHomePage();
      break;
    case "products":
      content = renderProductsPage();
      break;
    case "productView":
      content = renderProductViewPage();
      break;
    case "category":
      content = renderCategoryPage();
      break;
    case "cart":
      content = renderCartPage();
      break;
    case "checkout":
      content = renderCheckoutPage();
      break;
    case "orderConfirmation":
      content = renderOrderConfirmation(generateOrderNumber());
      break;
    case "about":
      content = renderAboutUs();
      break;
    case "contact":
      content = renderContactUs();
      break;
    case "search":
      content = renderSearchPage();
      break;
    default:
      content = renderHomePage();
  }

  document.getElementById("appRoot").innerHTML = content;
  attachPageEvents();
  updateActiveNavLink();
}

// Attach events after each render
function attachPageEvents() {
  // Add to cart buttons
  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = parseInt(btn.dataset.id);
      addToCart(id, 1);
    });
  });

  // Home page slider and category filters
  if (currentPage === "home") {
    let slideIndex = 0;
    const track = document.getElementById("sliderTrack");
    const slides = document.querySelectorAll(".slide");
    if (track && slides.length) {
      const prevBtn = document.getElementById("prevSlide");
      const nextBtn = document.getElementById("nextSlide");
      if (prevBtn)
        prevBtn.onclick = () => {
          slideIndex = (slideIndex - 1 + slides.length) % slides.length;
          track.style.transform = `translateX(-${slideIndex * 100}%)`;
        };
      if (nextBtn)
        nextBtn.onclick = () => {
          slideIndex = (slideIndex + 1) % slides.length;
          track.style.transform = `translateX(-${slideIndex * 100}%)`;
        };
    }

    document.querySelectorAll(".cat-card").forEach((card) => {
      card.addEventListener("click", () => {
        const cat = card.dataset.category;
        currentCategoryFilter = cat;
        currentPage = "products";
        renderCurrentPage();
      });
    });
  }

  // Products page filters
  if (currentPage === "products") {
    const catSelect = document.getElementById("categoryFilterSelect");
    const priceSlider = document.getElementById("priceRange");
    const priceSpan = document.getElementById("priceValue");

    const applyFilters = () => {
      currentCategoryFilter = catSelect?.value || "all";
      currentPriceMax = parseInt(priceSlider?.value || 200);
      renderCurrentPage();
    };

    catSelect?.addEventListener("change", applyFilters);
    priceSlider?.addEventListener("input", (e) => {
      if (priceSpan) priceSpan.innerText = e.target.value;
      currentPriceMax = parseInt(e.target.value);
      applyFilters();
    });
  }

  // Cart page events
  if (currentPage === "cart") {
    document.querySelectorAll(".quantity-input").forEach((inp) => {
      inp.addEventListener("change", (e) => {
        const id = parseInt(inp.dataset.id);
        updateCartItemQty(id, parseInt(inp.value));
        renderCurrentPage();
      });
    });
    document.querySelectorAll(".remove-item").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = parseInt(btn.dataset.id);
        updateCartItemQty(id, 0);
        renderCurrentPage();
      });
    });
    const checkoutBtn = document.getElementById("proceedCheckoutBtn");
    if (checkoutBtn)
      checkoutBtn.onclick = () => {
        if (cart.length) {
          currentPage = "checkout";
          renderCurrentPage();
        }
      };
  }

  // Checkout form submission
  if (currentPage === "checkout") {
    const form = document.getElementById("checkoutForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("fullName")?.value;
        if (name && cart.length) {
          cart = [];
          updateCartUI();
          currentPage = "orderConfirmation";
          renderCurrentPage();
          showToast("Order placed successfully!");
        } else {
          showToast("Please fill all shipping details", "error");
        }
      });
    }
  }

  // Contact form validation (JavaScript & jQuery style)
  if (currentPage === "contact") {
    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
      contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("contactName")?.value.trim();
        const email = document.getElementById("contactEmail")?.value.trim();
        const message = document.getElementById("contactMessage")?.value.trim();
        const feedback = document.getElementById("formFeedback");

        // Email validation regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!name) {
          feedback.innerHTML =
            "<span style='color:#ef4444;'>❌ Please enter your name</span>";
          return;
        }
        if (!email || !emailRegex.test(email)) {
          feedback.innerHTML =
            "<span style='color:#ef4444;'>❌ Please enter a valid email address</span>";
          return;
        }
        if (!message) {
          feedback.innerHTML =
            "<span style='color:#ef4444;'>❌ Please enter your message</span>";
          return;
        }

        feedback.innerHTML =
          "<span style='color:#10b981;'>✓ Message sent successfully! We'll get back to you soon.</span>";
        contactForm.reset();
        setTimeout(() => (feedback.innerHTML = ""), 3000);
      });
    }
  }

  // Search page
  if (currentPage === "search") {
    const searchInput = document.getElementById("searchInputField");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderCurrentPage();
      });
    }
  }

  // Product detail add to cart
  const detailBtn = document.getElementById("productDetailAddToCart");
  if (detailBtn) {
    detailBtn.addEventListener("click", () => {
      const id = parseInt(detailBtn.dataset.id);
      addToCart(id, 1);
    });
  }

  // Order confirmation continue shopping
  const continueBtn = document.getElementById("continueShoppingBtn");
  if (continueBtn) {
    continueBtn.addEventListener("click", () => {
      currentPage = "home";
      renderCurrentPage();
    });
  }
}

// Navigation functions
function changePage(page) {
  currentPage = page;
  if (page === "search") searchQuery = "";
  if (page === "products") {
    currentCategoryFilter = "all";
    currentPriceMax = 200;
  }
  renderCurrentPage();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goToProductView(id) {
  currentProductViewId = id;
  currentPage = "productView";
  renderCurrentPage();
  window.scrollTo({ top: 0 });
}

function filterByCategoryAndGo(category) {
  currentCategoryFilter = category;
  currentPage = "products";
  renderCurrentPage();
}

function updateActiveNavLink() {
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.remove("active");
    if (link.dataset.page === currentPage) {
      link.classList.add("active");
    }
  });
}

// ============================================
// INITIALIZATION & EVENT LISTENERS
// ============================================
document.addEventListener("DOMContentLoaded", () => {
  renderCurrentPage();
  updateCartUI();

  // Mobile menu toggle
  const mobileBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");
  if (mobileBtn) {
    mobileBtn.addEventListener("click", () => {
      navLinks.classList.toggle("active");
    });
  }

  // Navigation links
  document.querySelectorAll("[data-page]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const page = link.dataset.page;
      changePage(page);
      if (navLinks) navLinks.classList.remove("active");
    });
  });

  // Scroll to top button visibility
  const scrollBtn = document.getElementById("scrollTopBtn");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 300) {
      scrollBtn.classList.add("show");
    } else {
      scrollBtn.classList.remove("show");
    }
  });

  scrollBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

// Expose global functions
window.goToProductView = goToProductView;
window.changePage = changePage;
window.filterByCategoryAndGo = filterByCategoryAndGo;
window.addToCart = addToCart;
