// Shiva Parvathi Ayurveda Centre - storefront interactions
// Static front end: products are loaded from products.js. No server/API key is required.

const WHATSAPP_NUMBER = "917981502710";
const UPI_ID = "7981502710-2@ybl";
const DISCOUNT_PERCENT = 20;
const BUSINESS_NAME = "Shiva Parvathi Ayurveda Centre";
const LAUNCH_DATE = new Date("2027-01-01T00:00:00+05:30");
const RIBBON_END = new Date("2027-01-03T00:00:00+05:30");
const CART_KEY = "spac_v2_cart";
const INAUGURATION_KEY = "spac_2027_ribbon_cut";
const PAGE_SIZE = 24;

let selectedCategory = "All";
let visibleCount = PAGE_SIZE;
let searchTerm = "";
let cart = readCart();

const $ = (selector) => document.querySelector(selector);
const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
const numberText = (value) => Number(value).toString();

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(saved)
      ? saved.filter(
          (item) => item && typeof item.id === "string" && Number(item.qty) > 0,
        )
      : [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function getProduct(id) {
  return window.PRODUCTS.find((product) => product.id === id);
}

function categories() {
  const counts = new Map();
  window.PRODUCTS.forEach((product) =>
    counts.set(product.category, (counts.get(product.category) || 0) + 1),
  );
  return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}

function renderCategoryChips() {
  const chips = $("#categoryChips");
  const all = [["All", window.PRODUCTS.length], ...categories()];
  chips.innerHTML = all
    .map(
      ([name, count]) => `
    <button class="category-chip ${selectedCategory === name ? "active" : ""}" data-category="${escapeHtml(name)}">
      ${escapeHtml(name)} <span>${count}</span>
    </button>`,
    )
    .join("");
  $("#categoryCount").textContent = `${categories().length} COLLECTIONS`;
}
//
function discountedPrice(price) {
  return Math.round(Number(price) * (1 - DISCOUNT_PERCENT / 100));
}
//
function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
}

function getFilteredProducts() {
  let list = window.PRODUCTS.filter((product) => {
    const categoryMatch =
      selectedCategory === "All" || product.category === selectedCategory;
    const query = searchTerm.trim().toLowerCase();
    const textMatch =
      !query ||
      `${product.name} ${product.code} ${product.category}`
        .toLowerCase()
        .includes(query);
    return categoryMatch && textMatch;
  });
  const sort = $("#sortSelect").value;
  if (sort === "name-asc") list.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "price-asc")
    list.sort((a, b) => a.dp - b.dp || a.name.localeCompare(b.name));
  if (sort === "price-desc")
    list.sort((a, b) => b.dp - a.dp || a.name.localeCompare(b.name));
  return list;
}

function productCard(product) {
  const image = escapeHtml(product.image || "");
  const id = escapeHtml(product.id);

  return `
    <article class="product-card" data-id="${id}">

      <div class="product-visual">

        <div class="photo-placeholder">
          <span class="photo-plus">+</span>
          <strong>PRODUCT PHOTO</strong>
          <small>Square 5:5 image slot<br>${escapeHtml(product.code)}</small>
        </div>

        <img
          class="product-image"
          src="${image}"
          alt="${escapeHtml(product.name)}"
          loading="lazy"
          onload="this.previousElementSibling.style.display='none';"
          onerror="this.style.display='none'; this.previousElementSibling.style.display='flex';"
        >

        <span class="product-code">CODE ${escapeHtml(product.code)}</span>

        <span class="product-category-tag">
          ${escapeHtml(product.category)}
        </span>

      </div>

      <div class="product-card-body">

        <h3 class="product-name">${escapeHtml(product.name)}</h3>

        <div class="product-meta">
          <div class="product-price">
            <small>MRP</small>
          <del>${money(product.dp)}</del>
          <strong>${money(discountedPrice(product.dp))}</strong>
          <span class="discount-badge">20% OFF</span>
    </div>    
      </div>

          <div class="product-points">
            SP: ${numberText(product.sp)}<br>
            
          </div>
        </div>

        <div class="product-actions">
          <button class="add-btn" data-action="add" data-id="${id}">
            ＋ ADD TO CART
          </button>

          <button class="buy-btn" data-action="buy" data-id="${id}">
            BUY NOW ↗
          </button>
        </div>

        <button class="quick-view" data-action="view" data-id="${id}">
          VIEW PRODUCT DETAILS
        </button>

      </div>
    </article>
  `;
}

function renderProducts(reset = false) {
  if (reset) visibleCount = PAGE_SIZE;
  const filtered = getFilteredProducts();
  const shown = filtered.slice(0, visibleCount);
  $("#productGrid").innerHTML = shown.map(productCard).join("");
  $("#totalProducts").textContent = window.PRODUCTS.length;
  $("#resultsLabel").textContent =
    `Showing ${shown.length} of ${filtered.length} matching products`;
  $("#emptyState").hidden = filtered.length !== 0;
  $("#productGrid").hidden = filtered.length === 0;
  $("#loadMore").hidden = shown.length >= filtered.length;
  $("#pageStatus").textContent = filtered.length
    ? `Showing ${shown.length} / ${filtered.length}`
    : "";
  renderCategoryChips();
}

function addToCart(id, qty = 1) {
  const product = getProduct(id);
  if (!product) return;
  const existing = cart.find((item) => item.id === id);
  if (existing) existing.qty += qty;
  else cart.push({ id, qty });
  saveCart();
  renderCart();
  showToast(`${product.name} added to your bag`);
}

function buyNow(id) {
  const product = getProduct(id);
  if (!product) return;
  const message = [
    `Hello ${BUSINESS_NAME},`,
    "",
    "I would like to order this product:",
    `Product: ${product.name}`,
    `Product code: ${product.code}`,
    "Quantity: 1",
    `Original MRP: ${money(product.dp)}`,
    `Discount: ${DISCOUNT_PERCENT}%`,
    `Offer Price: ${money(discountedPrice(product.dp))}`,
    "",
    `UPI ID: ${UPI_ID}`,
    "Please confirm availability, final amount and delivery charges before I make payment.",
    "",
    "Thank you.",
  ].join("\n");
  openWhatsApp(message);
}

function openWhatsApp(message) {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function cartLines() {
  return cart
    .map((item) => {
      const product = getProduct(item.id);
      if (!product) return null;
      const finalPrice = discountedPrice(product.dp);

      return {
        ...product,
        qty: item.qty,
        originalPrice: product.dp,
        finalPrice,
        lineTotal: finalPrice * item.qty,
      };
    })
    .filter(Boolean);
}

function cartTotal() {
  return cartLines().reduce((sum, item) => sum + item.lineTotal, 0);
}

function renderCart() {
  const items = cartLines();
  const isEmpty = items.length === 0;
  $("#cartEmpty").style.display = isEmpty ? "block" : "none";
  $("#cartSummary").style.display = isEmpty ? "none" : "block";
  $("#cartItems").innerHTML = items
    .map(
      (item) => `
    <div class="cart-item">
      <div class="cart-thumb"><span>SP</span>${item.image ? `<img src="${escapeHtml(item.image)}" onerror="this.remove()" alt="">` : ""}</div>
      <div class="cart-item-info"><strong>${escapeHtml(item.name)}</strong><small>Code ${escapeHtml(item.code)} · ${money(item.dp)} each</small><b>${money(item.lineTotal)}</b><div class="qty-controls"><button data-cart-action="decrease" data-id="${escapeHtml(item.id)}" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button data-cart-action="increase" data-id="${escapeHtml(item.id)}" aria-label="Increase quantity">＋</button></div></div>
      <button class="remove-item" data-cart-action="remove" data-id="${escapeHtml(item.id)}">REMOVE</button>
    </div>`,
    )
    .join("");
  $("#cartSubtotal").textContent = money(cartTotal());
  updateCartCount();
}

function updateCartCount() {
  const count = cart.reduce((total, item) => total + item.qty, 0);
  $("#cartCount").textContent = count;
}

function openCart() {
  $("#cartDrawer").classList.add("open");
  $("#drawerBackdrop").classList.add("open");
  $("#cartDrawer").setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}
function closeCart() {
  $("#cartDrawer").classList.remove("open");
  $("#drawerBackdrop").classList.remove("open");
  $("#cartDrawer").setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
}

function checkoutWhatsApp() {
  const items = cartLines();
  if (!items.length) return;
  const lines = items.map(
    (item) =>
      `• ${item.name} (Code ${item.code}) × ${item.qty} = ${money(item.lineTotal)}`,
  );
  const message = [
    `Hello ${BUSINESS_NAME},`,
    "",
    "I would like to place an order for:",
    ...lines,
    "",
    `Special discount: ${DISCOUNT_PERCENT}%`,
    `Discounted order total: ${money(cartTotal())}`,
    "Please confirm stock, shipping charges and the final payable amount.",
    "",
    `UPI ID for payment after confirmation: ${UPI_ID}`,
    "",
    "Please share the next steps. Thank you.",
  ].join("\n");
  openWhatsApp(message);
}

function payWithUpi() {
  if (!cart.length) return;
  const total = cartTotal();
  const params = new URLSearchParams({
    pa: UPI_ID,
    pn: BUSINESS_NAME,
    am: total.toFixed(2),
    cu: "INR",
    tn: "Shiva Parvathi order",
  });
  window.location.href = `upi://pay?${params.toString()}`;
}

function copyUpi() {
  const text = UPI_ID;
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard
      .writeText(text)
      .then(() => showToast("UPI ID copied"))
      .catch(() => fallbackCopy(text));
  } else fallbackCopy(text);
}
function fallbackCopy(text) {
  const input = document.createElement("textarea");
  input.value = text;
  document.body.appendChild(input);
  input.select();
  try {
    document.execCommand("copy");
    showToast("UPI ID copied");
  } catch {
    showToast(`UPI ID: ${UPI_ID}`);
  }
  input.remove();
}

function openProductModal(id) {
  const p = getProduct(id);

  if (!p) return;

  const imagePath = escapeHtml(p.image || "");

  $("#productModalContent").innerHTML = `

    <div class="modal-product-layout">

      <div class="modal-product-image">

        <div class="photo-placeholder">
          <span class="photo-plus">+</span>
          <strong>PRODUCT PHOTO</strong>
          <small>Square image slot<br>${escapeHtml(p.code)}</small>
        </div>

        <img
          src="${imagePath}"
          alt="${escapeHtml(p.name)}"
          onload="this.previousElementSibling.style.display='none';"
          onerror="this.style.display='none'; this.previousElementSibling.style.display='flex';"
        >

      </div>

      <div class="modal-product-copy">

        <span class="eyebrow-dark">
          ${escapeHtml(p.category)} · CODE ${escapeHtml(p.code)}
        </span>

        <h2>${escapeHtml(p.name)}</h2>

        <div class="product-description">
          ${escapeHtml(
            p.description ||
              "Product information coming soon. Please contact us for details.",
          )}
        </div>

        <div class="modal-price">
          ${money(p.dp)}
          <small>MRP</small>
        </div>


        <div class="modal-actions">

          <button
            class="add-btn"
            data-modal-action="add"
            data-id="${escapeHtml(p.id)}">
            ＋ ADD TO CART
          </button>

          <button
            class="buy-btn"
            data-modal-action="buy"
            data-id="${escapeHtml(p.id)}">
            BUY NOW ↗
          </button>

        </div>

      </div>

    </div>
  `;

  $("#productModalBackdrop").classList.add("open");
  $("#productModal").classList.add("open");

  document.body.classList.add("no-scroll");
}

// CLOSE PRODUCT DETAILS

function closeProductModal() {
  $("#productModalBackdrop").classList.remove("open");

  $("#productModal").classList.remove("open");

  document.body.classList.remove("no-scroll");
}

function closeProductModal() {
  $("#productModalBackdrop").classList.remove("open");
  $("#productModal").classList.remove("open");
  document.body.classList.remove("no-scroll");
}

function showToast(message) {
  let toast = $("#siteToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "siteToast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

// Grand-opening experience. Ribbon is active only from Jan 1 through Jan 2, 2027 (IST).
function updateLaunchExperience() {
  const now = new Date();
  const countdown = $("#countdown");
  const status = $("#launchStatus");
  const diff = LAUNCH_DATE.getTime() - now.getTime();
  if (diff > 0) {
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff / 3600000) % 24);
    const minutes = Math.floor((diff / 60000) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    countdown.textContent = `${days} DAYS : ${hours} HOURS : ${minutes} MINUTES : ${seconds} SECONDS`;
    status.textContent = "GRAND OPENING ON 01 JANUARY 2027";
  } else {
    countdown.textContent = "";
    status.textContent = "WE ARE OPEN · WELCOME TO OUR CENTRE";
  }
  const active = now >= LAUNCH_DATE && now < RIBBON_END;
  $("#ribbonArea").style.display = active ? "block" : "none";
  if (active && localStorage.getItem(INAUGURATION_KEY) === "yes")
    showRibbonComplete();
}

function showRibbonComplete() {
  $("#ribbonStage").classList.add("cut");
  $("#cutBtn").style.display = "none";
  $("#ribbonNote").textContent = "Thank you for celebrating our grand opening!";
}
function cutRibbon() {
  if (localStorage.getItem(INAUGURATION_KEY) === "yes") return;
  $("#ribbonStage").classList.add("cut");
  localStorage.setItem(INAUGURATION_KEY, "yes");
  $("#cutBtn").style.display = "none";
  $("#ribbonNote").textContent = "Thank you for celebrating our grand opening!";
  for (let i = 0; i < 45; i++) {
    const petal = document.createElement("div");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 100}vw`;
    petal.style.animationDuration = `${4 + Math.random() * 3}s`;
    petal.style.animationDelay = `${Math.random() * 1.2}s`;
    document.body.appendChild(petal);
    setTimeout(() => petal.remove(), 8000);
  }
}

// Simple on-site FAQ assistant. It answers store questions locally and routes other questions to WhatsApp.
function assistantAnswer(question) {
  const q = question.toLowerCase();
  if (/order|buy|purchase|checkout|cart/.test(q))
    return "Browse the catalogue, choose Add to Cart for multiple items or Buy Now for one item. Open your bag and choose Checkout on WhatsApp. We will confirm availability and delivery details.";
  if (/upi|payment|pay|qr|bank/.test(q))
    return `Our UPI ID is ${UPI_ID}. Please message us first so we can confirm your order total and shipping. This website cannot verify payments automatically.`;
  if (/ship|deliver|delivery|nizamabad|location|address|where/.test(q))
    return "We are based at CBN Colony, Nizamabad, Telangana - 503001. Nearby-area shipping is available subject to confirmation. Share your PIN code on WhatsApp to check.";
  if (/price|cost|rate|dp|amount/.test(q))
    return "The catalogue displays the DP values from the supplied product list. SP and RSP are retained as separate reference values. Please confirm current prices and availability on WhatsApp before payment.";
  if (/product|catalog|category|search|photo|image/.test(q))
    return "There are 530 products across 15 catalogue sections. Use the search bar for a product name or product code, or choose a category chip. Product photos can be added later in the images folder.";
  if (/time|hour|open|working/.test(q))
    return "Please contact us on WhatsApp for current assistance hours. The website does not publish fixed store hours yet.";
  if (
    /health|diabetes|thyroid|pain|disease|medicine|cure|treatment|dose|dosage|symptom/.test(
      q,
    )
  )
    return "I can help with catalogue and order information, but I cannot diagnose, recommend treatment or provide dosage advice. Please consult a qualified healthcare professional. For product-label information, message our team.";
  if (/awpl|asclepius|company|official/.test(q))
    return "Shiva Parvathi Ayurveda Centre is an independent business associated with AWPL (Asclepius Wellness Pvt. Ltd.). This is not the official AWPL website.";
  return "I can help with product searches, ordering, UPI details, shipping and store information. For a question I cannot answer, please message our team on WhatsApp.";
}

function appendChatMessage(text, who) {
  const div = document.createElement("div");
  div.className = who === "user" ? "user-message" : "bot-message";
  div.textContent = text;
  $("#chatMessages").appendChild(div);
  $("#chatMessages").scrollTop = $("#chatMessages").scrollHeight;
}
function sendChatQuestion(text) {
  const question = String(text || "").trim();
  if (!question) return;
  appendChatMessage(question, "user");
  setTimeout(() => appendChatMessage(assistantAnswer(question), "bot"), 180);
}

// Event wiring
$("#productGrid").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "add") addToCart(id);
  if (action === "buy") buyNow(id);
  if (action === "view") openProductModal(id);
});
$("#categoryChips").addEventListener("click", (event) => {
  const chip = event.target.closest("[data-category]");
  if (!chip) return;
  selectedCategory = chip.dataset.category;
  renderProducts(true);
});
$("#productSearch").addEventListener("input", (event) => {
  searchTerm = event.target.value;
  renderProducts(true);
});
$("#sortSelect").addEventListener("change", () => renderProducts(true));
$("#clearFilters").addEventListener("click", () => {
  selectedCategory = "All";
  searchTerm = "";
  $("#productSearch").value = "";
  $("#sortSelect").value = "featured";
  renderProducts(true);
});
$("#resetSearch").addEventListener("click", () => $("#clearFilters").click());
$("#loadMore").addEventListener("click", () => {
  visibleCount += PAGE_SIZE;
  renderProducts(false);
});
$("#openCart").addEventListener("click", openCart);
$("#closeCart").addEventListener("click", closeCart);
$("#drawerBackdrop").addEventListener("click", closeCart);
$("#continueShopping").addEventListener("click", closeCart);
$("#checkoutWhatsApp").addEventListener("click", checkoutWhatsApp);
$("#payUpi").addEventListener("click", payWithUpi);
$("#copyUpi").addEventListener("click", copyUpi);
$("#cartItems").addEventListener("click", (event) => {
  const button = event.target.closest("[data-cart-action]");
  if (!button) return;
  const item = cart.find((entry) => entry.id === button.dataset.id);
  if (!item) return;
  const action = button.dataset.cartAction;
  if (action === "increase") item.qty += 1;
  if (action === "decrease") item.qty -= 1;
  if (action === "remove" || item.qty <= 0)
    cart = cart.filter((entry) => entry.id !== button.dataset.id);
  saveCart();
  renderCart();
});
$("#closeProductModal").addEventListener("click", closeProductModal);
$("#productModalBackdrop").addEventListener("click", closeProductModal);
$("#productModalContent").addEventListener("click", (event) => {
  const button = event.target.closest("[data-modal-action]");
  if (!button) return;
  if (button.dataset.modalAction === "add") {
    addToCart(button.dataset.id);
    closeProductModal();
  }
  if (button.dataset.modalAction === "buy") buyNow(button.dataset.id);
});
$("#cutBtn").addEventListener("click", cutRibbon);
$("#menuBtn").addEventListener("click", () => {
  const open = $("#navLinks").classList.toggle("show");
  $("#menuBtn").setAttribute("aria-expanded", String(open));
});
document.querySelectorAll(".nav-links a").forEach((link) =>
  link.addEventListener("click", () => {
    $("#navLinks").classList.remove("show");
    $("#menuBtn").setAttribute("aria-expanded", "false");
  }),
);
$("#chatLauncher").addEventListener("click", () => {
  const open = $("#chatWidget").classList.toggle("open");
  $("#chatWidget").setAttribute("aria-hidden", String(!open));
});
$("#closeChat").addEventListener("click", () => {
  $("#chatWidget").classList.remove("open");
  $("#chatWidget").setAttribute("aria-hidden", "true");
});
$("#chatForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#chatInput");
  sendChatQuestion(input.value);
  input.value = "";
});
document
  .querySelectorAll(".quick-questions button")
  .forEach((button) =>
    button.addEventListener("click", () =>
      sendChatQuestion(button.dataset.question),
    ),
  );
$("#copyright").textContent =
  `© ${new Date().getFullYear()} ${BUSINESS_NAME}. All rights reserved.`;

// Initial page state
if (!Array.isArray(window.PRODUCTS) || window.PRODUCTS.length === 0) {
  $("#productGrid").innerHTML =
    "<p>Catalogue data could not be loaded. Check that products.js is in the same folder as index.html.</p>";
} else {
  renderProducts(true);
}
renderCart();
updateLaunchExperience();
setInterval(updateLaunchExperience, 1000);
window.addEventListener("load", () =>
  setTimeout(() => $("#loader").classList.add("hidden"), 350),
);
