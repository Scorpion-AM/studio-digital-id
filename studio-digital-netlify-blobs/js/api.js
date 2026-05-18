const API_URL = "/api";

const DEFAULT_SETTINGS = {
  storeName: "Studio_Digital.ID",
  logo: "💻",
  logoImage: "",
  heroLabel: "",
  heroTitle: "",
  heroDescription: "",
  promoTitle: "",
  promoText: "",
  promoActive: true,
  promoRate: 10,
  promoMinPurchase: 500000,
  checkoutEnabled: true,
  registerEnabled: true,
  showRating: true,
  showStock: true,
  allowGuestCheckout: true,
  categories: ["Website", "Branding", "Social Media", "Marketing"],
  paymentMethods: ["Transfer Bank", "QRIS Simulasi", "COD"],
  orderStatuses: ["Menunggu Konfirmasi", "Diproses", "Dikirim", "Selesai", "Dibatalkan"],
  footerText: ""
};

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
});

function getToken() {
  return localStorage.getItem("studio_admin_token") || "";
}

function setToken(token) {
  localStorage.setItem("studio_admin_token", token);
}

function clearToken() {
  localStorage.removeItem("studio_admin_token");
  localStorage.removeItem("studio_user");
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("studio_user") || "null");
  } catch {
    return null;
  }
}

function setCurrentUser(user) {
  localStorage.setItem("studio_user", JSON.stringify(user));
}

async function api(resource, options = {}) {
  const headers = { "content-type": "application/json", ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}?resource=${resource}`, {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.ok === false) {
    throw new Error(data.message || "Request gagal.");
  }
  return data;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) {
    alert(message);
    return;
  }
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

function logoHTML(settings) {
  if (settings.logoImage) return `<img src="${settings.logoImage}" alt="${settings.storeName} Logo">`;
  return settings.logo || "💻";
}

function productVisual(product) {
  if (product.image) return `<img src="${product.image}" alt="${product.name}">`;
  return product.emoji || "📦";
}

function statusClass(status) {
  if (status === "Menunggu Konfirmasi") return "waiting";
  if (status === "Diproses") return "process";
  if (status === "Dikirim") return "shipped";
  if (status === "Selesai") return "done";
  if (status === "Dibatalkan") return "cancelled";
  return "";
}

function textToList(value) {
  return String(value || "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function listToText(list) {
  return Array.isArray(list) ? list.join("\n") : "";
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve("");
    if (!file.type.startsWith("image/")) return reject(new Error("File harus gambar."));
    if (file.size > 1.8 * 1024 * 1024) return reject(new Error("Ukuran gambar maksimal sekitar 1,8 MB."));
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });
}

function updateStoreChrome(settings) {
  document.querySelectorAll("[data-store-name]").forEach((el) => (el.textContent = settings.storeName));
  document.querySelectorAll("[data-store-logo]").forEach((el) => (el.innerHTML = logoHTML(settings)));

  const authArea = document.getElementById("authArea");
  if (!authArea) return;

  const user = getCurrentUser();
  if (!user) {
    authArea.innerHTML = `
      <a href="login.html" class="btn btn-secondary">Login</a>
      ${settings.registerEnabled ? '<a href="register.html" class="btn btn-primary">Register</a>' : ""}
    `;
    return;
  }

  authArea.innerHTML = `
    <a href="${user.role === "admin" ? "admin.html" : "orders.html"}" class="user-pill">${user.name}</a>
    <button class="btn btn-secondary" id="logoutButton">Logout</button>
  `;

  document.getElementById("logoutButton")?.addEventListener("click", () => {
    clearToken();
    showToast("Logout berhasil.");
    setTimeout(() => (window.location.href = "index.html"), 500);
  });
}

function requireAdmin() {
  const user = getCurrentUser();
  if (!user || user.role !== "admin" || !getToken()) {
    window.location.href = "login.html";
    return false;
  }
  return true;
}
