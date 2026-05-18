async function initAuthPage() {
  try {
    const data = await api("public");
    const settings = { ...DEFAULT_SETTINGS, ...data.settings };
    updateStoreChrome(settings);

    if (document.getElementById("registerForm") && !settings.registerEnabled) {
      document.getElementById("registerForm").innerHTML = `<div class="auth-note">Register sedang dinonaktifkan admin.</div>`;
    }
  } catch (error) {
    showToast("Gagal memuat pengaturan.");
  }
}

document.getElementById("loginForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const result = await api("login", {
      method: "POST",
      body: {
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value
      }
    });

    setToken(result.token);
    setCurrentUser(result.user);
    showToast("Login berhasil.");
    setTimeout(() => {
      window.location.href = result.user.role === "admin" ? "admin.html" : "index.html";
    }, 500);
  } catch (error) {
    showToast(error.message);
  }
});

document.getElementById("registerForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const result = await api("register", {
      method: "POST",
      body: {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        address: document.getElementById("address").value.trim(),
        password: document.getElementById("password").value
      }
    });

    setToken(result.token);
    setCurrentUser(result.user);
    showToast("Register berhasil.");
    setTimeout(() => (window.location.href = "index.html"), 500);
  } catch (error) {
    showToast(error.message);
  }
});

initAuthPage();
