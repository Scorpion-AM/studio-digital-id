import { getStore } from "@netlify/blobs";

const STORE_NAME = "studio-digital-store";

const DEFAULT_SETTINGS = {
  storeName: "Studio_Digital.ID",
  logo: "💻",
  logoImage: "",
  heroLabel: "Digital commerce online",
  heroTitle: "Jual produk dan jasa digital dengan dashboard admin yang tersimpan online.",
  heroDescription: "Admin dapat mengubah logo, teks, promo, produk, user, dan pesanan. Setelah klik Simpan, perubahan terbaca oleh semua pengunjung.",
  promoTitle: "Promo layanan digital",
  promoText: "Diskon 10% untuk pembelian minimal Rp500.000",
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
  footerText: "Studio_Digital.ID membantu UMKM dan bisnis lokal membangun aset digital yang profesional."
};

const DEFAULT_PRODUCTS = [
  {
    id: 1,
    name: "Website Company Profile",
    category: "Website",
    price: 1500000,
    stock: 12,
    rating: 4.9,
    emoji: "🌐",
    image: "",
    description: "Paket pembuatan website profil perusahaan responsif dan profesional."
  },
  {
    id: 2,
    name: "Landing Page Bisnis",
    category: "Website",
    price: 750000,
    stock: 20,
    rating: 4.8,
    emoji: "🚀",
    image: "",
    description: "Landing page promosi untuk iklan, campaign, dan penjualan digital."
  },
  {
    id: 3,
    name: "Desain Logo Premium",
    category: "Branding",
    price: 450000,
    stock: 30,
    rating: 4.7,
    emoji: "🎨",
    image: "",
    description: "Desain logo profesional untuk UMKM, personal brand, dan bisnis online."
  },
  {
    id: 4,
    name: "Paket Konten Instagram",
    category: "Social Media",
    price: 350000,
    stock: 25,
    rating: 4.6,
    emoji: "📱",
    image: "",
    description: "Template konten Instagram siap pakai untuk promosi produk dan jasa."
  }
];

function defaultUsers() {
  return [
    {
      id: 1,
      name: "Administrator",
      email: process.env.ADMIN_EMAIL || "admin@studio.local",
      password: process.env.ADMIN_PASSWORD || "admin123",
      role: "admin",
      phone: "",
      address: "Studio_Digital.ID"
    }
  ];
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

function error(message, status = 400) {
  return json({ ok: false, message }, status);
}

function getBearerToken(request) {
  const auth = request.headers.get("authorization") || "";
  return auth.startsWith("Bearer ") ? auth.slice(7) : "";
}

function makeToken(user) {
  const secret = process.env.ADMIN_TOKEN || "studio_demo_token_change_me";
  return btoa(`${user.id}:${user.email}:${user.role}:${secret}`);
}

function validAdminToken(request) {
  const token = getBearerToken(request);
  if (!token) return false;

  try {
    const secret = process.env.ADMIN_TOKEN || "studio_demo_token_change_me";
    const decoded = atob(token);
    return decoded.endsWith(`:${secret}`) && decoded.includes(":admin:");
  } catch {
    return false;
  }
}

function publicUser(user) {
  const { password, ...safeUser } = user;
  return safeUser;
}

async function readKey(store, key, fallback) {
  const value = await store.get(key, { type: "json", consistency: "strong" });
  if (value === null || value === undefined) {
    await store.setJSON(key, fallback);
    return fallback;
  }
  return value;
}

async function readAll(store) {
  const settings = await readKey(store, "settings", DEFAULT_SETTINGS);
  const products = await readKey(store, "products", DEFAULT_PRODUCTS);
  const users = await readKey(store, "users", defaultUsers());
  const orders = await readKey(store, "orders", []);
  return { settings, products, users, orders };
}

function nextId(items) {
  if (!items.length) return 1;
  return Math.max(...items.map((item) => Number(item.id) || 0)) + 1;
}

function orderNumber() {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${date}-${rand}`;
}

export default async function handler(request) {
  try {
    const store = getStore({ name: STORE_NAME, consistency: "strong" });
    const url = new URL(request.url);
    const resource = url.searchParams.get("resource") || "public";

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204 });
    }

    if (request.method === "GET" && resource === "public") {
      const { settings, products } = await readAll(store);
      return json({ ok: true, settings, products });
    }

    if (request.method === "GET" && resource === "admin") {
      if (!validAdminToken(request)) return error("Unauthorized", 401);
      const { settings, products, users, orders } = await readAll(store);
      return json({ ok: true, settings, products, users: users.map(publicUser), orders });
    }

    if (request.method === "POST" && resource === "login") {
      const body = await request.json();
      const { users } = await readAll(store);
      const user = users.find((item) => item.email === body.email && item.password === body.password);
      if (!user) return error("Email atau password salah.", 401);
      return json({ ok: true, user: publicUser(user), token: makeToken(user) });
    }

    if (request.method === "POST" && resource === "register") {
      const body = await request.json();
      const { users } = await readAll(store);
      if (users.some((item) => item.email === body.email)) return error("Email sudah terdaftar.", 409);

      const newUser = {
        id: nextId(users),
        name: body.name,
        email: body.email,
        password: body.password,
        role: "customer",
        phone: body.phone || "",
        address: body.address || ""
      };

      users.push(newUser);
      await store.setJSON("users", users);
      return json({ ok: true, user: publicUser(newUser), token: makeToken(newUser) });
    }

    if (request.method === "POST" && resource === "checkout") {
      const body = await request.json();
      const { settings, products, orders } = await readAll(store);

      if (!settings.checkoutEnabled) return error("Checkout sedang dinonaktifkan admin.", 403);
      if (!Array.isArray(body.items) || body.items.length === 0) return error("Keranjang kosong.", 400);

      let subtotal = 0;
      const orderItems = body.items.map((item) => {
        const product = products.find((prod) => Number(prod.id) === Number(item.id));
        if (!product) throw new Error("Produk tidak ditemukan.");
        const qty = Math.max(1, Number(item.qty) || 1);
        subtotal += Number(product.price) * qty;
        return {
          id: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          qty,
          emoji: product.emoji,
          image: product.image || ""
        };
      });

      const discount = body.promoApplied && settings.promoActive && subtotal >= Number(settings.promoMinPurchase)
        ? Math.round(subtotal * (Number(settings.promoRate) / 100))
        : 0;

      const grandTotal = subtotal - discount;
      const newOrder = {
        id: nextId(orders),
        orderNumber: orderNumber(),
        customerName: body.customerName,
        customerEmail: body.customerEmail || "guest@checkout.local",
        customerPhone: body.customerPhone,
        customerAddress: body.customerAddress,
        paymentMethod: body.paymentMethod,
        items: orderItems,
        subtotal,
        discount,
        grandTotal,
        status: settings.orderStatuses[0] || "Menunggu Konfirmasi",
        notes: "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const updatedProducts = products.map((product) => {
        const orderItem = orderItems.find((item) => item.id === product.id);
        if (!orderItem) return product;
        return { ...product, stock: Math.max(0, Number(product.stock) - Number(orderItem.qty)) };
      });

      orders.push(newOrder);
      await store.setJSON("orders", orders);
      await store.setJSON("products", updatedProducts);

      return json({ ok: true, order: newOrder, products: updatedProducts });
    }

    if (request.method === "POST" && resource === "save") {
      if (!validAdminToken(request)) return error("Unauthorized", 401);

      const body = await request.json();
      const { settings, products, users, orders } = await readAll(store);

      if (body.type === "settings") {
        await store.setJSON("settings", body.settings);
        return json({ ok: true, settings: body.settings });
      }

      if (body.type === "products") {
        await store.setJSON("products", body.products);
        return json({ ok: true, products: body.products });
      }

      if (body.type === "users") {
        const existingUsers = users;
        const nextUsers = body.users.map((incoming) => {
          const oldUser = existingUsers.find((item) => Number(item.id) === Number(incoming.id));
          return {
            ...incoming,
            password: incoming.password || oldUser?.password || "password123"
          };
        });
        await store.setJSON("users", nextUsers);
        return json({ ok: true, users: nextUsers.map(publicUser) });
      }

      if (body.type === "orders") {
        await store.setJSON("orders", body.orders);
        return json({ ok: true, orders: body.orders });
      }

      return error("Tipe data tidak dikenal.", 400);
    }

    if (request.method === "POST" && resource === "reset") {
      if (!validAdminToken(request)) return error("Unauthorized", 401);
      await store.setJSON("settings", DEFAULT_SETTINGS);
      await store.setJSON("products", DEFAULT_PRODUCTS);
      await store.setJSON("users", defaultUsers());
      await store.setJSON("orders", []);
      return json({ ok: true });
    }

    return error("Endpoint tidak ditemukan.", 404);
  } catch (err) {
    return error(err.message || "Terjadi kesalahan server.", 500);
  }
}
