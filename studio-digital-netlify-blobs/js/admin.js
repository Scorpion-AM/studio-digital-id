let settings = DEFAULT_SETTINGS;
let products = [];
let users = [];
let orders = [];

const tabs = document.querySelectorAll(".admin-tabs button");
const sections = {
  settings: document.getElementById("settingsSection"),
  products: document.getElementById("productsSection"),
  orders: document.getElementById("ordersSection"),
  users: document.getElementById("usersSection"),
  system: document.getElementById("systemSection")
};

function activateTab(tab) {
  tabs.forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === tab));
  Object.entries(sections).forEach(([key, section]) => section.classList.toggle("active", key === tab));
}
tabs.forEach((btn) => btn.addEventListener("click", () => activateTab(btn.dataset.tab)));

function previewImage(container, image, empty = "Belum ada gambar.") {
  container.innerHTML = image ? `<img src="${image}" alt="Preview">` : empty;
}

async function loadImageInput(fileInput, hiddenInput, preview) {
  const file = fileInput.files[0];
  if (!file) return;
  const dataUrl = await readFileAsDataUrl(file);
  hiddenInput.value = dataUrl;
  previewImage(preview, dataUrl);
  showToast("Gambar dipilih. Klik Simpan agar tersimpan online.");
}

document.getElementById("logoFile").addEventListener("change", () => loadImageInput(
  document.getElementById("logoFile"),
  document.getElementById("logoImage"),
  document.getElementById("logoPreview")
));
document.getElementById("clearLogo").addEventListener("click", () => {
  document.getElementById("logoImage").value = "";
  document.getElementById("logoFile").value = "";
  previewImage(document.getElementById("logoPreview"), "");
});

document.getElementById("productFile").addEventListener("change", () => loadImageInput(
  document.getElementById("productFile"),
  document.getElementById("productImage"),
  document.getElementById("productPreview")
));
document.getElementById("clearProductImage").addEventListener("click", () => {
  document.getElementById("productImage").value = "";
  document.getElementById("productFile").value = "";
  previewImage(document.getElementById("productPreview"), "");
});

function renderMetrics() {
  const revenue = orders.filter((order) => order.status !== "Dibatalkan").reduce((sum, order) => sum + Number(order.grandTotal), 0);
  document.getElementById("metricGrid").innerHTML = `
    <div class="metric-card"><span>Total Produk</span><strong>${products.length}</strong></div>
    <div class="metric-card"><span>Total Pesanan</span><strong>${orders.length}</strong></div>
    <div class="metric-card"><span>Total User</span><strong>${users.length}</strong></div>
    <div class="metric-card"><span>Omzet</span><strong>${rupiah.format(revenue)}</strong></div>
  `;
}

function fillSettingsForm() {
  document.getElementById("storeName").value = settings.storeName || "";
  document.getElementById("logo").value = settings.logo || "💻";
  document.getElementById("logoImage").value = settings.logoImage || "";
  document.getElementById("heroLabel").value = settings.heroLabel || "";
  document.getElementById("heroTitle").value = settings.heroTitle || "";
  document.getElementById("heroDescription").value = settings.heroDescription || "";
  document.getElementById("promoTitle").value = settings.promoTitle || "";
  document.getElementById("promoText").value = settings.promoText || "";
  document.getElementById("promoRate").value = settings.promoRate || 0;
  document.getElementById("promoMinPurchase").value = settings.promoMinPurchase || 0;
  document.getElementById("footerText").value = settings.footerText || "";
  document.getElementById("promoActive").checked = !!settings.promoActive;
  document.getElementById("checkoutEnabled").checked = !!settings.checkoutEnabled;
  document.getElementById("registerEnabled").checked = !!settings.registerEnabled;
  document.getElementById("showRating").checked = !!settings.showRating;
  document.getElementById("showStock").checked = !!settings.showStock;
  document.getElementById("allowGuestCheckout").checked = !!settings.allowGuestCheckout;
  document.getElementById("categories").value = listToText(settings.categories);
  document.getElementById("paymentMethods").value = listToText(settings.paymentMethods);
  document.getElementById("orderStatuses").value = listToText(settings.orderStatuses);
  previewImage(document.getElementById("logoPreview"), settings.logoImage);
}

function collectSettings() {
  return {
    ...settings,
    storeName: document.getElementById("storeName").value.trim(),
    logo: document.getElementById("logo").value.trim(),
    logoImage: document.getElementById("logoImage").value,
    heroLabel: document.getElementById("heroLabel").value.trim(),
    heroTitle: document.getElementById("heroTitle").value.trim(),
    heroDescription: document.getElementById("heroDescription").value.trim(),
    promoTitle: document.getElementById("promoTitle").value.trim(),
    promoText: document.getElementById("promoText").value.trim(),
    promoRate: Number(document.getElementById("promoRate").value),
    promoMinPurchase: Number(document.getElementById("promoMinPurchase").value),
    footerText: document.getElementById("footerText").value.trim(),
    promoActive: document.getElementById("promoActive").checked,
    checkoutEnabled: document.getElementById("checkoutEnabled").checked,
    registerEnabled: document.getElementById("registerEnabled").checked,
    showRating: document.getElementById("showRating").checked,
    showStock: document.getElementById("showStock").checked,
    allowGuestCheckout: document.getElementById("allowGuestCheckout").checked,
    categories: textToList(document.getElementById("categories").value),
    paymentMethods: textToList(document.getElementById("paymentMethods").value),
    orderStatuses: textToList(document.getElementById("orderStatuses").value)
  };
}

document.getElementById("settingsForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    settings = collectSettings();
    await api("save", { method: "POST", body: { type: "settings", settings } });
    updateStoreChrome(settings);
    renderAll();
    showToast("Pengaturan tersimpan online.");
  } catch (error) {
    showToast(error.message);
  }
});

function fillDynamicSelects() {
  document.getElementById("productCategory").innerHTML = settings.categories.map((cat) => `<option value="${cat}">${cat}</option>`).join("");
  document.getElementById("orderStatusFilter").innerHTML = `<option value="all">Semua Status</option>` + settings.orderStatuses.map((status) => `<option value="${status}">${status}</option>`).join("");
}

function resetProductForm() {
  document.getElementById("productForm").reset();
  document.getElementById("productId").value = "";
  document.getElementById("productCategory").value = settings.categories[0] || "";
  document.getElementById("productRating").value = "4.5";
  document.getElementById("productEmoji").value = "📦";
  document.getElementById("productImage").value = "";
  previewImage(document.getElementById("productPreview"), "");
  document.getElementById("productFormTitle").textContent = "Tambah Produk";
}
document.getElementById("resetProductForm").addEventListener("click", resetProductForm);

function renderProductsTable() {
  const keyword = document.getElementById("productSearch").value.trim().toLowerCase();
  const list = products.filter((p) => p.name.toLowerCase().includes(keyword) || p.category.toLowerCase().includes(keyword));

  document.getElementById("productsTable").innerHTML = list.map((product) => `
    <tr>
      <td><div style="display:flex;gap:12px;align-items:flex-start;"><span class="admin-thumb">${productVisual(product)}</span><div><strong>${product.name}</strong><br><span class="order-meta">${product.description}</span></div></div></td>
      <td>${product.category}</td>
      <td>${rupiah.format(product.price)}</td>
      <td>${product.stock}</td>
      <td>★ ${product.rating}</td>
      <td><div class="table-actions"><button class="btn btn-secondary btn-small" onclick="editProduct(${product.id})">Edit</button><button class="btn btn-dark btn-small" onclick="duplicateProduct(${product.id})">Duplikat</button><button class="btn btn-danger btn-small" onclick="deleteProduct(${product.id})">Hapus</button></div></td>
    </tr>
  `).join("") || `<tr><td colspan="6">Produk kosong.</td></tr>`;
}
document.getElementById("productSearch").addEventListener("input", renderProductsTable);

function editProduct(id) {
  const product = products.find((p) => Number(p.id) === Number(id));
  if (!product) return;
  document.getElementById("productId").value = product.id;
  document.getElementById("productName").value = product.name;
  document.getElementById("productCategory").value = product.category;
  document.getElementById("productPrice").value = product.price;
  document.getElementById("productStock").value = product.stock;
  document.getElementById("productRating").value = product.rating;
  document.getElementById("productEmoji").value = product.emoji || "";
  document.getElementById("productImage").value = product.image || "";
  document.getElementById("productDescription").value = product.description || "";
  previewImage(document.getElementById("productPreview"), product.image);
  document.getElementById("productFormTitle").textContent = "Edit Produk";
  activateTab("products");
}

function duplicateProduct(id) {
  const product = products.find((p) => Number(p.id) === Number(id));
  if (!product) return;
  products = [{ ...product, id: Date.now(), name: product.name + " Copy" }, ...products];
  saveProductsOnline();
}

function deleteProduct(id) {
  if (!confirm("Hapus produk?")) return;
  products = products.filter((p) => Number(p.id) !== Number(id));
  saveProductsOnline();
}

async function saveProductsOnline() {
  await api("save", { method: "POST", body: { type: "products", products } });
  renderAll();
  showToast("Produk tersimpan online.");
}

document.getElementById("productForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const id = document.getElementById("productId").value;
    const product = {
      id: id ? Number(id) : Date.now(),
      name: document.getElementById("productName").value.trim(),
      category: document.getElementById("productCategory").value,
      price: Number(document.getElementById("productPrice").value),
      stock: Number(document.getElementById("productStock").value),
      rating: Number(document.getElementById("productRating").value),
      emoji: document.getElementById("productEmoji").value.trim() || "📦",
      image: document.getElementById("productImage").value,
      description: document.getElementById("productDescription").value.trim()
    };

    products = id ? products.map((p) => (Number(p.id) === Number(id) ? product : p)) : [product, ...products];
    await saveProductsOnline();
    resetProductForm();
  } catch (error) {
    showToast(error.message);
  }
});

function renderOrders() {
  const keyword = document.getElementById("orderSearch").value.trim().toLowerCase();
  const status = document.getElementById("orderStatusFilter").value;
  const list = orders.filter((order) => {
    const matchesKeyword = order.orderNumber.toLowerCase().includes(keyword) || order.customerName.toLowerCase().includes(keyword) || order.customerEmail.toLowerCase().includes(keyword);
    const matchesStatus = status === "all" || order.status === status;
    return matchesKeyword && matchesStatus;
  });

  document.getElementById("adminOrderList").innerHTML = list.map((order) => {
    const items = order.items.map((item) => `<div class="order-item-line"><span>${item.image ? `<span class="admin-thumb" style="display:inline-grid;width:34px;height:34px;margin-right:8px;vertical-align:middle;">${productVisual(item)}</span>` : item.emoji} ${item.name} × ${item.qty}</span><strong>${rupiah.format(Number(item.price) * Number(item.qty))}</strong></div>`).join("");
    return `
      <article class="order-card">
        <div class="order-card-header"><div><h3>${order.orderNumber}</h3><div class="order-meta">${new Date(order.createdAt).toLocaleString("id-ID")}<br>${order.customerName}<br>${order.customerEmail}</div></div><span class="status-badge ${statusClass(order.status)}">${order.status}</span></div>
        <div class="form-grid">
          <label>Nama<input value="${order.customerName}" onchange="updateOrderField(${order.id}, 'customerName', this.value)"></label>
          <label>Email<input value="${order.customerEmail}" onchange="updateOrderField(${order.id}, 'customerEmail', this.value)"></label>
          <label>WhatsApp<input value="${order.customerPhone}" onchange="updateOrderField(${order.id}, 'customerPhone', this.value)"></label>
          <label>Pembayaran<input value="${order.paymentMethod}" onchange="updateOrderField(${order.id}, 'paymentMethod', this.value)"></label>
        </div>
        <label style="display:grid;gap:7px;margin-top:12px;font-weight:900;">Alamat<textarea onchange="updateOrderField(${order.id}, 'customerAddress', this.value)">${order.customerAddress}</textarea></label>
        <label style="display:grid;gap:7px;margin-top:12px;font-weight:900;">Catatan Admin<textarea onchange="updateOrderField(${order.id}, 'notes', this.value)">${order.notes || ""}</textarea></label>
        <div class="order-items">${items}</div>
        <div class="summary-row"><span>Total</span><strong>${rupiah.format(order.grandTotal)}</strong></div>
        <div class="admin-order-controls"><select onchange="updateOrderStatus(${order.id}, this.value)">${settings.orderStatuses.map((s) => `<option value="${s}" ${order.status === s ? "selected" : ""}>${s}</option>`).join("")}</select><button class="btn btn-danger btn-small" onclick="deleteOrder(${order.id})">Hapus</button></div>
      </article>
    `;
  }).join("") || `<div class="panel">Belum ada pesanan.</div>`;
}
document.getElementById("orderSearch").addEventListener("input", renderOrders);
document.getElementById("orderStatusFilter").addEventListener("change", renderOrders);

function updateOrderField(id, field, value) {
  orders = orders.map((o) => Number(o.id) === Number(id) ? { ...o, [field]: value, updatedAt: new Date().toISOString() } : o);
  saveOrdersOnline(false);
}
function updateOrderStatus(id, status) {
  orders = orders.map((o) => Number(o.id) === Number(id) ? { ...o, status, updatedAt: new Date().toISOString() } : o);
  saveOrdersOnline(true);
}
function deleteOrder(id) {
  if (!confirm("Hapus pesanan?")) return;
  orders = orders.filter((o) => Number(o.id) !== Number(id));
  saveOrdersOnline(true);
}
async function saveOrdersOnline(notifyUser = true) {
  await api("save", { method: "POST", body: { type: "orders", orders } });
  renderAll();
  if (notifyUser) showToast("Pesanan tersimpan online.");
}

function resetUserForm() {
  document.getElementById("userForm").reset();
  document.getElementById("userId").value = "";
  document.getElementById("userRole").value = "customer";
  document.getElementById("userFormTitle").textContent = "Tambah User";
}
document.getElementById("resetUserForm").addEventListener("click", resetUserForm);

function renderUsers() {
  document.getElementById("usersTable").innerHTML = users.map((user) => `
    <tr>
      <td><strong>${user.name}</strong></td>
      <td>${user.email}</td>
      <td>${user.role}</td>
      <td>${user.phone || "-"}</td>
      <td><div class="table-actions"><button class="btn btn-secondary btn-small" onclick="editUser(${user.id})">Edit</button><button class="btn btn-danger btn-small" onclick="deleteUser(${user.id})">Hapus</button></div></td>
    </tr>
  `).join("");
}

function editUser(id) {
  const user = users.find((u) => Number(u.id) === Number(id));
  if (!user) return;
  document.getElementById("userId").value = user.id;
  document.getElementById("userName").value = user.name;
  document.getElementById("userEmail").value = user.email;
  document.getElementById("userPassword").value = "";
  document.getElementById("userRole").value = user.role;
  document.getElementById("userPhone").value = user.phone || "";
  document.getElementById("userAddress").value = user.address || "";
  document.getElementById("userFormTitle").textContent = "Edit User";
  activateTab("users");
}

function deleteUser(id) {
  if (!confirm("Hapus user?")) return;
  users = users.filter((u) => Number(u.id) !== Number(id));
  saveUsersOnline();
}

document.getElementById("userForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = document.getElementById("userId").value;
  const user = {
    id: id ? Number(id) : Date.now(),
    name: document.getElementById("userName").value.trim(),
    email: document.getElementById("userEmail").value.trim(),
    password: document.getElementById("userPassword").value,
    role: document.getElementById("userRole").value,
    phone: document.getElementById("userPhone").value.trim(),
    address: document.getElementById("userAddress").value.trim()
  };
  users = id ? users.map((u) => Number(u.id) === Number(id) ? { ...u, ...user, password: user.password || u.password } : u) : [user, ...users];
  await saveUsersOnline();
  resetUserForm();
});

async function saveUsersOnline() {
  const result = await api("save", { method: "POST", body: { type: "users", users } });
  users = result.users;
  renderAll();
  showToast("User tersimpan online.");
}

document.getElementById("resetOnlineData").addEventListener("click", async () => {
  if (!confirm("Reset semua data online?")) return;
  await api("reset", { method: "POST", body: {} });
  await loadAdminData();
  showToast("Data online direset.");
});

function renderAll() {
  updateStoreChrome(settings);
  renderMetrics();
  fillSettingsForm();
  fillDynamicSelects();
  renderProductsTable();
  renderOrders();
  renderUsers();
}

async function loadAdminData() {
  const data = await api("admin");
  settings = { ...DEFAULT_SETTINGS, ...data.settings };
  products = data.products || [];
  users = data.users || [];
  orders = data.orders || [];
  renderAll();
}

async function initAdmin() {
  if (!requireAdmin()) return;
  try {
    await loadAdminData();
    resetProductForm();
    resetUserForm();
  } catch (error) {
    showToast(error.message);
  }
}

initAdmin();
