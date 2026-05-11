const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3000;

// Ubah username/password admin di sini.
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "fariel123";

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function parsePesanTxt(text) {
  const lines = String(text ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return lines
    .map((line) => {
      // Format: [Tanggal] Nama: ... | Email: ... | Pesan: ....
      const m = line.match(
        /^\[(?<tanggal>[^\]]+)\]\s+Nama:\s*(?<nama>.*?)\s*\|\s*Email:\s*(?<email>.*?)\s*\|\s*Pesan:\s*(?<pesan>.*)$/i,
      );
      if (!m?.groups) return null;
      return {
        tanggal: m.groups.tanggal,
        nama: m.groups.nama,
        email: m.groups.email,
        pesan: m.groups.pesan,
      };
    })
    .filter(Boolean);
}

function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const [type, token] = authHeader.split(" ");

  if (type !== "Basic" || !token) {
    res.setHeader("WWW-Authenticate", 'Basic realm="Admin Dashboard"');
    res
      .status(401)
      .set("Content-Type", "text/plain; charset=utf-8")
      .send("Akses Ditolak: Hanya Admin yang diperbolehkan masuk!");
    return;
  }

  let decoded = "";
  try {
    decoded = Buffer.from(token, "base64").toString("utf8");
  } catch {
    decoded = "";
  }

  const sepIndex = decoded.indexOf(":");
  const username = sepIndex >= 0 ? decoded.slice(0, sepIndex) : "";
  const password = sepIndex >= 0 ? decoded.slice(sepIndex + 1) : "";

  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
    res.setHeader("WWW-Authenticate", 'Basic realm="Admin Dashboard"');
    res
      .status(401)
      .set("Content-Type", "text/plain; charset=utf-8")
      .send("Akses Ditolak: Hanya Admin yang diperbolehkan masuk!");
    return;
  }

  next();
}

const publicPath = path.join(__dirname, "public");
app.use(express.urlencoded({ extended: false }));
app.use(express.static(publicPath));

app.get("/", (req, res) => {
  res.sendFile(path.join(publicPath, "index.html"));
});

app.post("/contact", (req, res) => {
  const { nama, email, pesan } = req.body ?? {};

  console.log("=== Pesan Kontak Masuk ===");
  console.log("Nama :", nama);
  console.log("Email:", email);
  console.log("Pesan:", pesan);
  console.log("==========================");

  const tanggal = new Date().toISOString();
  const baris = `[${tanggal}] Nama: ${nama} | Email: ${email} | Pesan: ${pesan}\n`;

  const outputFile = path.join(__dirname, "pesan.txt");
  fs.appendFile(outputFile, baris, { encoding: "utf8" }, (err) => {
    if (err) {
      console.error("Gagal menulis ke pesan.txt:", err);
      res
        .status(500)
        .set("Content-Type", "text/plain; charset=utf-8")
        .send("Maaf, terjadi kesalahan saat menyimpan pesan. Silakan coba lagi.");
      return;
    }

    res
      .status(200)
      .set("Content-Type", "text/html; charset=utf-8")
      .send(
        `<!doctype html><html lang="id"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><title>Pesan Diterima</title></head><body style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Inter,Arial,sans-serif;padding:24px;"><h2>Terima kasih, pesan Anda telah diterima!</h2><p><a href="/" style="color:#0D0D0D;">Kembali ke halaman utama</a></p></body></html>`,
      );
  });
});

app.get("/dashboard-admin", requireAdminAuth, (req, res) => {
  const filePath = path.join(__dirname, "pesan.txt");

  fs.readFile(filePath, { encoding: "utf8" }, (err, text) => {
    if (err && err.code !== "ENOENT") {
      console.error("Gagal membaca pesan.txt:", err);
      res
        .status(500)
        .set("Content-Type", "text/plain; charset=utf-8")
        .send("Gagal memuat dashboard. Coba lagi.");
      return;
    }

    const rows = parsePesanTxt(err?.code === "ENOENT" ? "" : text);
    const total = rows.length;

    const tableRowsHtml =
      total === 0
        ? `<tr>
            <td colspan="4" class="px-4 py-10 text-center text-slate-400">
              Belum ada pesan masuk.
            </td>
          </tr>`
        : rows
            .map((r, idx) => {
              const zebra = idx % 2 === 0 ? "bg-slate-900/40" : "bg-slate-900/10";
              return `<tr class="${zebra} align-top">
                <td class="whitespace-nowrap px-4 py-3 text-sm text-slate-200">${escapeHtml(r.tanggal)}</td>
                <td class="px-4 py-3 text-sm font-medium text-slate-100">${escapeHtml(r.nama)}</td>
                <td class="px-4 py-3 text-sm text-slate-200">${escapeHtml(r.email)}</td>
                <td class="px-4 py-3 text-sm text-slate-200">
                  <div class="max-w-[42rem] break-words leading-relaxed">${escapeHtml(r.pesan)}</div>
                </td>
              </tr>`;
            })
            .join("");

    res
      .status(200)
      .set("Content-Type", "text/html; charset=utf-8")
      .send(`<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Admin Dashboard - Pesan Masuk</title>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body class="min-h-screen bg-slate-950 text-slate-100">
    <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Dashboard Admin</p>
          <h1 class="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Pesan Masuk</h1>
          <p class="mt-2 text-sm text-slate-400">Total: <span class="font-medium text-slate-200">${total}</span></p>
        </div>
        <div class="flex gap-3">
          <a
            href="/dashboard-admin"
            class="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-100 hover:border-slate-500 hover:bg-slate-800"
          >
            Refresh
          </a>
          <a
            href="/"
            class="inline-flex items-center justify-center rounded-lg border border-slate-800 px-4 py-2 text-sm font-medium text-slate-200 hover:border-slate-600"
          >
            Kembali
          </a>
        </div>
      </div>

      <div class="mt-8 rounded-2xl border border-slate-800 bg-slate-950/60 shadow-xl shadow-black/30">
        <div class="border-b border-slate-800 px-4 py-4 sm:px-6">
          <p class="text-sm text-slate-300">
            Tips: di HP, geser tabel ke samping jika kolom tidak muat.
          </p>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-[900px] w-full border-collapse">
            <thead class="bg-slate-900/60">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-300">Tanggal</th>
                <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-300">Nama</th>
                <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-300">Email</th>
                <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-300">Pesan</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800">
              ${tableRowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </body>
</html>`);
  });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});

