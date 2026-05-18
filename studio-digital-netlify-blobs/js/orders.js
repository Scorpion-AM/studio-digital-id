async function initOrders() {
  try {
    const publicData = await api("public");
    updateStoreChrome({ ...DEFAULT_SETTINGS, ...publicData.settings });

    const user = getCurrentUser();
    if (!user) {
      document.getElementById("myOrderList").innerHTML = `<div class="panel">Silakan login untuk melihat pesanan.</div>`;
      return;
    }

    let orders = [];
    if (user.role === "admin") {
      const adminData = await api("admin");
      orders = adminData.orders;
    } else {
      document.getElementById("myOrderList").innerHTML = `<div class="panel">Riwayat pesanan pembeli akan tersimpan di dashboard admin. Untuk tahap ini, silakan hubungi admin untuk cek status pesanan.</div>`;
      return;
    }

    if (!orders.length) {
      document.getElementById("myOrderList").innerHTML = `<div class="panel">Belum ada pesanan.</div>`;
      return;
    }

    document.getElementById("myOrderList").innerHTML = orders.map(renderOrderCard).join("");
  } catch (error) {
    document.getElementById("myOrderList").innerHTML = `<div class="panel">${error.message}</div>`;
  }
}

function renderOrderCard(order) {
  const items = order.items.map((item) => `
    <div class="order-item-line">
      <span>${item.image ? `<span class="admin-thumb" style="display:inline-grid;width:34px;height:34px;margin-right:8px;vertical-align:middle;">${productVisual(item)}</span>` : item.emoji} ${item.name} × ${item.qty}</span>
      <strong>${rupiah.format(Number(item.price) * Number(item.qty))}</strong>
    </div>
  `).join("");

  return `
    <article class="order-card">
      <div class="order-card-header">
        <div>
          <h3>${order.orderNumber}</h3>
          <div class="order-meta">${new Date(order.createdAt).toLocaleString("id-ID")}<br>${order.customerName}<br>${order.customerPhone}</div>
        </div>
        <span class="status-badge ${statusClass(order.status)}">${order.status}</span>
      </div>
      <div class="order-items">${items}</div>
      <div class="summary-row"><span>Subtotal</span><strong>${rupiah.format(order.subtotal)}</strong></div>
      <div class="summary-row"><span>Diskon</span><strong>${rupiah.format(order.discount)}</strong></div>
      <div class="summary-row total"><span>Total</span><strong>${rupiah.format(order.grandTotal)}</strong></div>
      ${order.notes ? `<div class="auth-note"><strong>Catatan Admin:</strong><br>${order.notes}</div>` : ""}
    </article>
  `;
}

initOrders();
