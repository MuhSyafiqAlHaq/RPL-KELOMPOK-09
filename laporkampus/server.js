// Backend LaporKampus: endpoint sesuai Diagram Sequence
const express = require("express");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const multer = require("multer");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("./db");

const PORT = process.env.PORT || 3000;
const SECRET = process.env.JWT_SECRET || "ganti-rahasia-ini-sebelum-dipakai-sungguhan";
const STATUS = ["Menunggu", "Diproses", "Selesai"];
const FASILITAS = ["AC", "Proyektor", "Kursi / Meja", "Lampu", "Stop kontak", "Toilet", "Lainnya"];
const EXT = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const UP = path.join(__dirname, "uploads");
fs.mkdirSync(UP, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: UP,
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + EXT[file.mimetype]),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    EXT[file.mimetype] ? cb(null, true) : cb(new Error("Foto harus berformat JPG, PNG, atau WebP.")),
});

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(UP));

// Middleware: cek token dan peran (role)
function auth(role) {
  return (req, res, next) => {
    const t = (req.headers.authorization || "").replace("Bearer ", "");
    try {
      req.user = jwt.verify(t, SECRET);
    } catch {
      return res.status(401).json({ error: "Sesi tidak valid. Silakan login lagi." });
    }
    if (role && req.user.role !== role) return res.status(403).json({ error: "Akses ditolak." });
    next();
  };
}

// 4.1 Login
app.post("/login", (req, res) => {
  const { username, password } = req.body || {};
  const u = db.prepare("SELECT * FROM users WHERE username = ?").get(String(username || "").trim().toLowerCase());
  if (!u || !bcrypt.compareSync(String(password || ""), u.password_hash))
    return res.status(401).json({ error: "Login gagal. Periksa username dan password." });
  const user = { id: u.id, nama: u.nama, role: u.role };
  res.json({ token: jwt.sign(user, SECRET, { expiresIn: "8h" }), user });
});

// Daftar akun baru (selalu berperan mahasiswa, admin tidak bisa dibuat lewat sini)
app.post("/register", (req, res) => {
  const nama = String((req.body || {}).nama || "").trim();
  const username = String((req.body || {}).username || "").trim().toLowerCase();
  const password = String((req.body || {}).password || "");
  let error = "";
  if (nama.length < 2 || nama.length > 60) error = "Nama lengkap harus 2 sampai 60 karakter.";
  else if (!/^[a-z0-9_]{3,20}$/.test(username)) error = "Username 3 sampai 20 karakter: huruf kecil, angka, atau garis bawah.";
  else if (password.length < 6 || password.length > 72) error = "Password minimal 6 karakter.";
  if (error) return res.status(400).json({ error });
  if (db.prepare("SELECT 1 FROM users WHERE username = ?").get(username))
    return res.status(409).json({ error: "Username sudah dipakai. Pilih username lain." });
  const r = db
    .prepare("INSERT INTO users (username,password_hash,nama,role) VALUES (?,?,?, 'mahasiswa')")
    .run(username, bcrypt.hashSync(password, 10), nama);
  const user = { id: Number(r.lastInsertRowid), nama, role: "mahasiswa" };
  res.status(201).json({ token: jwt.sign(user, SECRET, { expiresIn: "8h" }), user });
});

// 4.2 Kirim laporan (mahasiswa)
app.post("/laporan", auth("mahasiswa"), upload.single("foto"), (req, res) => {
  const lokasi = String(req.body.lokasi || "").trim();
  const fasilitas = String(req.body.fasilitas || "");
  const deskripsi = String(req.body.deskripsi || "").trim();
  let error = "";
  if (!lokasi || !deskripsi) error = "Lokasi dan deskripsi wajib diisi.";
  else if (!FASILITAS.includes(fasilitas)) error = "Jenis fasilitas tidak valid.";
  else if (lokasi.length > 100 || deskripsi.length > 1000) error = "Teks terlalu panjang.";
  if (error) {
    if (req.file) fs.unlink(req.file.path, () => {});
    return res.status(400).json({ error });
  }
  const foto = req.file ? "/uploads/" + req.file.filename : null;
  const r = db
    .prepare("INSERT INTO laporan (id_mahasiswa,lokasi,fasilitas,deskripsi,foto) VALUES (?,?,?,?,?)")
    .run(req.user.id, lokasi, fasilitas, deskripsi, foto);
  res.status(201).json({ id: r.lastInsertRowid });
});

// 4.3 Cek status laporan milik sendiri
app.get("/laporan/saya", auth("mahasiswa"), (req, res) => {
  res.json(
    db
      .prepare(`SELECT l.*, u.nama AS pelapor FROM laporan l JOIN users u ON u.id = l.id_mahasiswa
                WHERE l.id_mahasiswa = ? ORDER BY l.id DESC`)
      .all(req.user.id)
  );
});

// 4.4 Admin: daftar semua laporan (boleh difilter ?status=)
app.get("/admin/laporan", auth("admin"), (req, res) => {
  const f = STATUS.includes(req.query.status) ? req.query.status : null;
  res.json(
    db
      .prepare(`SELECT l.*, u.nama AS pelapor FROM laporan l JOIN users u ON u.id = l.id_mahasiswa
                WHERE (? IS NULL OR l.status = ?) ORDER BY l.id DESC`)
      .all(f, f)
  );
});

// 4.4 Admin: ubah status dan catatan
app.put("/admin/laporan/:id/status", auth("admin"), (req, res) => {
  const { status, catatan } = req.body || {};
  if (!STATUS.includes(status)) return res.status(400).json({ error: "Status tidak valid." });
  const cat = String(catatan || "").trim().slice(0, 500);
  const r = db
    .prepare("UPDATE laporan SET status = ?, catatan = ?, updated_at = datetime('now') WHERE id = ?")
    .run(status, cat, Number(req.params.id));
  if (!r.changes) return res.status(404).json({ error: "Laporan tidak ditemukan." });
  res.json({ ok: true });
});

app.use((err, req, res, next) => {
  const msg = err.code === "LIMIT_FILE_SIZE" ? "Ukuran foto maksimal 2 MB." : err.message || "Terjadi kesalahan.";
  res.status(400).json({ error: msg });
});

app.listen(PORT, () => console.log("LaporKampus berjalan di http://localhost:" + PORT));
