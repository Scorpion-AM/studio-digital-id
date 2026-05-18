let settings = DEFAULT_SETTINGS;
let products = [];
let cart = JSON.parse(localStorage.getItem("studio_cart") || "[]");
let promoApplied = localStorage.getItem("studio_promo") === "true";

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");

function saveCart() {
  localStorage.setItem("studio_cart", JSON.stringify(cart));
  localStorage.setItem("studio_promo", String(promoApplied));
}

function subtotal() {
  return cart.reduce((sum, item) => sum + Number(item.price) * Number(item.qty), 0);
}

function discount() {
  const sub = subtotal();
  if (!promoApplied || !settings.promoActive || sub < Number(settings.promoMinPurchase)) return 0;
  return Math.round(sub * (Number(settings.promoRate) / 100));
}

function grandTotal() {
  return subtotal() - discount();
}

function renderSettings() {
  updateStoreChrome(settings);
  document.title = settings.storeName;
  document.getElementById("heroLabel").textContent = settings.heroLabel || "";
  document.getElementById("heroTitle").textContent = settings.heroTitle || settings.storeName;
  document.getElementById("heroDescription").textContent = settings.heroDescription || "";
  document.getElementById("promoTitle").textContent = settings.promoTitle || "";
  document.getElementById("promoText").textContent = settings.promoText || "";
  document.getElementById("footerText").textContent = settings.footerText || "";
  document.getElementById("promoStrip").style.display = settings.promoActive ? "flex" : "none";
  document.getElementById("applyPromoHero").style.display = settings.promoActive ? "inline-flex" : "none";

  categoryFilter.innerHTML = `<option value="all">Semua Kategori</option>` + settings.categories.map((cat) => `<option value="${cat}">${cat}</option>`).join("");
  document.getElementById("paymentMethod").innerHTML = settings.paymentMethods.map((item) => `<option value="${item}">${item}</option>`).join("");
  document.getElementById("checkoutButton").disabled = !settings.checkoutEnabled;
  document.getElementById("checkoutButton").textContent = settings.checkoutEnabled ? "Checkout Sekarang" : "Checkout Dinonaktifkan";
}

function renderProducts() {
  const keyword = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value || "all";
  const sort = sortFilter.value;

  let list = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(keyword) || product.description.toLowerCase().includes(keyword);
    const matchesCategory = category === "all" || product.category === category;
    return matchesSearch && matchesCategory;
  });

  if (sort === "low-high") list.sort((a, b) => a.price - b.price);
  if (sort === "high-low") list.sort((a, b) => b.price - a.price);
  if (sort === "rating") list.sort((a, b) => b.rating - a.rating);

  if (!list.length) {
    productGrid.innerHTML = `<div class="panel">Produk tidak ditemukan.</div>`;
    return;
  }

  productGrid.innerHTML = list.map((product) => `
    <article class="product-card">
      <div class="product-image">${productVisual(product)}</div>
      <div class="product-body">
        <div class="product-meta">
          <span class="badge">${product.category}</span>
          ${settings.showRating ? `<span class="rating">★ ${product.rating}</span>` : ""}
        </div>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <div class="product-footer">
          <span class="price">${rupiah.format(product.price)}</span>
          <button class="btn btn-dark btn-small" onclick="addToCart(${product.id})" ${Number(product.stock) <= 0 ? "disabled" : ""}>${Number(product.stock) <= 0 ? "Habis" : "Tambah"}</button>
        </div>
        ${settings.showStock ? `<div class="stock">Stok: ${product.stock}</div>` : ""}
      </div>
    </article>
  `).join("");
}

function renderCart() {
  document.getElementById("cartCount").textContent = cart.reduce((sum, item) => sum + Number(item.qty), 0);
  document.getElementById("subtotal").textContent = rupiah.format(subtotal());
  document.getElementById("discount").textContent = rupiah.format(discount());
  document.getElementById("grandTotal").textContent = rupiah.format(grandTotal());

  const user = getCurrentUser();
  if (user) {
    document.getElementById("buyerName").value ||= user.name || "";
    document.getElementById("buyerEmail").value ||= user.email || "";
    document.getElementById("buyerPhone").value ||= user.phone || "";
    document.getElementById("buyerAddress").value ||= user.address || "";
  }

  if (!cart.length) {
    document.getElementById("cartItems").innerHTML = `<div class="loading">Keranjang masih kosong.</div>`;
    return;
  }

  document.getElementById("cartItems").innerHTML = cart.map((item) => `
    <div class="cart-item">
      <div class="cart-thumb">${productVisual(item)}</div>
      <div>
        <strong>${item.name}</strong>
        <p class="order-meta">${rupiah.format(item.price)} × ${item.qty}</p>
        <div class="qty-controls">
          <button onclick="updateQty(${item.id}, -1)">−</button>
          <strong>${item.qty}</strong>
          <button onclick="updateQty(${item.id}, 1)">+</button>
        </div>
      </div>
      <button class="remove-btn" onclick="removeFromCart(${item.id})">Hapus</button>
    </div>
  `).join("");
}

function addToCart(id) {
  const product = products.find((item) => Number(item.id) === Number(id));
  if (!product) return showToast("Produk tidak ditemukan.");
  if (Number(product.stock) <= 0) return showToast("Stok habis.");

  const existing = cart.find((item) => Number(item.id) === Number(id));
  if (existing) {
    if (existing.qty >= Number(product.stock)) return showToast("Jumlah sudah mencapai stok.");
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart();
  renderCart();
  showToast("Produk masuk keranjang.");
}

function updateQty(id, change) {
  cart = cart.map((item) => {
    if (Number(item.id) !== Number(id)) return item;
    return { ...item, qty: Number(item.qty) + change };
  }).filter((item) => Number(item.qty) > 0);

  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter((item) => Number(item.id) !== Number(id));
  saveCart();
  renderCart();
}

function openCartDrawer() {
  cartDrawer.classList.add("open");
  overlay.classList.add("show");
}

function closeCartDrawer() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("show");
}

document.getElementById("openCart").addEventListener("click", openCartDrawer);
document.getElementById("closeCart").addEventListener("click", closeCartDrawer);
overlay.addEventListener("click", closeCartDrawer);
searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);
sortFilter.addEventListener("change", renderProducts);

document.getElementById("applyPromo").addEventListener("click", () => {
  promoApplied = true;
  saveCart();
  renderCart();
  showToast("Promo aktif.");
});
document.getElementById("applyPromoHero").addEventListener("click", () => {
  promoApplied = true;
  saveCart();
  renderCart();
  showToast("Promo aktif.");
});

document.getElementById("checkoutForm").addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    if (!cart.length) return showToast("Keranjang masih kosong.");
    if (!settings.allowGuestCheckout && !getCurrentUser()) return showToast("Silakan login terlebih dahulu.");

    const payload = {
      customerName: document.getElementById("buyerName").value.trim(),
      customerEmail: document.getElementById("buyerEmail").value.trim(),
      customerPhone: document.getElementById("buyerPhone").value.trim(),
      customerAddress: document.getElementById("buyerAddress").value.trim(),
      paymentMethod: document.getElementById("paymentMethod").value,
      promoApplied,
      items: cart.map((item) => ({ id: item.id, qty: item.qty }))
    };

    const result = await api("checkout", { method: "POST", body: payload });
    cart = [];
    promoApplied = false;
    saveCart();
    products = result.products;
    renderProducts();
    renderCart();
    closeCartDrawer();
    alert(`Checkout berhasil. Nomor pesanan: ${result.order.orderNumber}`);
    window.location.href = "orders.html";
  } catch (error) {
    showToast(error.message);
  }
});

async function init() {
  try {
    const data = await api("public");
    settings = { ...DEFAULT_SETTINGS, ...data.settings };
    products = data.products || [];
    renderSettings();
    renderProducts();
    renderCart();
  } catch (error) {
    productGrid.innerHTML = `<div class="panel">Gagal memuat data. Pastikan project sudah deploy dengan Netlify Functions.</div>`;
    showToast(error.message);
  }
}

init();
