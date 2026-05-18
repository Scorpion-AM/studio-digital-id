# Studio_Digital.ID - Netlify Functions + Netlify Blobs

Versi ini dibuat untuk kebutuhan:

```text
Admin edit di dashboard → klik Simpan → perubahan langsung tersimpan online → semua pengunjung melihat perubahan terbaru
```

## Kenapa pakai versi ini?

Versi sebelumnya memakai LocalStorage, jadi perubahan hanya tersimpan di browser admin. Versi ini memakai:

- Netlify Functions untuk API serverless
- Netlify Blobs untuk penyimpanan online sederhana
- Tidak memakai MySQL/PostgreSQL

## Cara Deploy yang Disarankan

Gunakan GitHub + Netlify, bukan drag-and-drop biasa.

### 1. Upload ke GitHub

1. Ekstrak ZIP ini.
2. Buat repository GitHub baru, contoh:
   `studio-digital-id`
3. Upload semua file ke repository tersebut.

### 2. Hubungkan ke Netlify

1. Buka Netlify.
2. Klik **Add new site**.
3. Pilih **Import an existing project**.
4. Pilih GitHub.
5. Pilih repository project ini.
6. Build command:
   ```text
   npm run build
   ```
7. Publish directory:
   ```text
   .
   ```
8. Deploy.

### 3. Set Environment Variables di Netlify

Di Netlify, buka:

```text
Site configuration → Environment variables
```

Tambahkan:

```text
ADMIN_EMAIL=isi_email_admin_kamu
ADMIN_PASSWORD=isi_password_admin_kamu
ADMIN_TOKEN=isi_token_rahasia_bebas
```

Contoh token bisa berupa teks panjang acak. Jangan dibagikan.

### 4. Login Admin

Setelah deploy selesai, buka:

```text
https://nama-site.netlify.app/login.html
```

Login memakai email dan password yang kamu masukkan di Environment Variables.

## Fitur yang Tersimpan Online

- Nama toko
- Logo gambar
- Teks homepage
- Promo
- Kategori
- Metode pembayaran
- Status pesanan
- Produk
- Foto produk
- User
- Pesanan
- Catatan admin
- Status pesanan

## Catatan

Ini belum sekuat backend produksi penuh, tetapi sudah jauh lebih sesuai dibanding LocalStorage karena data tersimpan di Netlify Blobs dan bisa dibaca semua pengunjung.


## Jika Deploy Gagal

Pastikan Build settings di Netlify:

```text
Build command: npm run build
Publish directory: .
Functions directory: netlify/functions
```

Jangan isi Build command dengan `npm install`.
