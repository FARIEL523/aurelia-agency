# Aurelia Agency - Premium Landing Page with Node.js Backend ✨

🔗 Live Demo (Frontend): https://fariel-agency.vercel.app/

Website agensi modern dengan sistem manajemen pesan klien. 🚀

## ✨ Fitur

- 📱 **Landing Page responsif** (mobile-friendly)
- 🎞️ **Animasi Scroll** (AOS)
- 🧾 **Admin Dashboard** untuk melihat semua pesan masuk
- 🔐 **Sistem Keamanan (Auth)** pada halaman admin (`/dashboard-admin`)
- 📝 **Logging pesan ke `.txt`** (disimpan permanen ke `pesan.txt`)

## 🧰 Tech Stack

- 🟩 **Node.js**
- ⚡ **Express**
- 🎨 **Tailwind CSS** (CDN)
- 🌀 **AOS (Animate On Scroll)** (CDN)

## 🗂️ Struktur Proyek (ringkas)

- `public/` — file landing page (termasuk `index.html`)
- `server.js` — backend Express (route form, logging, dashboard admin)
- `pesan.txt` — penyimpanan pesan yang masuk

## ▶️ Cara Menjalankan

Pastikan Anda berada di folder proyek `Live Portofolio`.

1. Install dependencies:

```bash
npm install
```

2. Jalankan server (mode dev):

```bash
npm run dev
```

3. Buka di browser:

- 🌐 **Landing page**: `http://localhost:3000`
- 🧑‍💻 **Admin dashboard**: `http://localhost:3000/dashboard-admin`

## 📨 Cara Kerja Contact Form

- Form akan mengirim data ke **POST** `/contact`
- Server akan:
  - menampilkan data ke console terminal
  - menambahkan (append) data ke `pesan.txt` dengan format:
    - `[Tanggal] Nama: ... | Email: ... | Pesan: ...`

## 🔐 Login Admin Dashboard

Halaman `GET /dashboard-admin` menggunakan **Basic Auth**.

- 👤 **Username**: `admin`
- 🔑 **Password**: `fariel123`

### 🔧 Mengubah Password

Edit bagian ini di file `server.js`:

- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`

Lalu restart server (`npm run dev`). ✅
