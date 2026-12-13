// Backend LaporKampus: API, real time (SSE), dan denah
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
const PELAPOR = ["mahasiswa", "dosen"]; // peran yang boleh membuat laporan
const RANK = { Normal: 0, Selesai: 1, Diproses: 2, Menunggu: 3 };
const DAY = 24 * 3600 * 1000;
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

// Real time: setiap ada perubahan, semua browser yang terbuka diberi tahu lalu mengambil data terbaru
const clients = new Set();
app.get("/events", (req, res) => {
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive", "X-Accel-Buffering": "no" });
  res.flushHeaders();
  res.write("retry: 3000\n\n");
  clients.add(res);
  req.on("close", () => clients.delete(res));
});
const broadcast = () => clients.forEach((c) => c.write("data: update\n\n"));
setInterval(() => clients.forEach((c) => c.write(": ping\n\n")), 25000).unref();

// Middleware: cek token dan peran. roles boleh kosong (semua peran), string, atau daftar.
function auth(roles) {
  return (req, res, next) => {
    const t = (req.headers.authorization || "").replace("Bearer ", "");
    try {
      req.user = jwt.verify(t, SECRET);
    } catch {
      return res.status(401).json({ error: "Sesi tidak valid. Silakan login lagi." });
    }
    if (roles && ![].concat(roles).includes(req.user.role)) return res.status(403).json({ error: "Akses ditolak." });
    next();
  };
}
const sign = (u) => {
  const user = { id: u.id, nama: u.nama, role: u.role };
  return { token: jwt.sign(user, SECRET, { expiresIn: "8h" }), user };
};

// Login
app.post("/login", (req, res) => {
  const { username, password } = req.body || {};
  const u = db.prepare("SELECT * FROM users WHERE username = ?").get(String(username || "").trim().toLowerCase());
  if (!u || !bcrypt.compareSync(String(password || ""), u.password_hash))
    return res.status(401).json({ error: "Login gagal. Periksa username dan password." });
  res.json(sign(u));
});

// Daftar akun: peran mahasiswa atau dosen (admin tidak bisa dibuat lewat sini)
app.post("/register", (req, res) => {
  const b = req.body || {};
  const nama = String(b.nama || "").trim();
  const username = String(b.username || "").trim().toLowerCase();
  const password = String(b.password || "");
  const role = PELAPOR.includes(b.role) ? b.role : "mahasiswa";
  let error = "";
  if (nama.length < 2 || nama.length > 60) error = "Nama lengkap harus 2 sampai 60 karakter.";
  else if (!/^[a-z0-9_]{3,20}$/.test(username)) error = "Username 3 sampai 20 karakter: huruf kecil, angka, atau garis bawah.";
  else if (password.length < 6 || password.length > 72) error = "Password minimal 6 karakter.";
  if (error) return res.status(400).json({ error });
  if (db.prepare("SELECT 1 FROM users WHERE username = ?").get(username))
    return res.status(409).json({ error: "Username sudah dipakai. Pilih username lain." });
  const r = db.prepare("INSERT INTO users (username,password_hash,nama,role) VALUES (?,?,?,?)").run(username, bcrypt.hashSync(password, 10), nama, role);
  res.status(201).json(sign({ id: Number(r.lastInsertRowid), nama, role }));
});

// Profil: lihat data diri dan ubah peran (mahasiswa atau dosen)
app.get("/profil", auth(), (req, res) => {
  res.json(db.prepare("SELECT id,username,nama,role FROM users WHERE id = ?").get(req.user.id));
});
app.put("/profil/role", auth(PELAPOR), (req, res) => {
  const role = (req.body || {}).role;
  if (!PELAPOR.includes(role)) return res.status(400).json({ error: "Peran tidak valid." });
  db.prepare("UPDATE users SET role = ? WHERE id = ?").run(role, req.user.id);
  res.json(sign({ id: req.user.id, nama: req.user.nama, role }));
});

// Denah: ruangan, fasilitas, dan status warnanya (semua peran boleh melihat)
function worst(list) {
  let b = { status: "Normal", oleh: null };
  for (const l of list) {
    // laporan Selesai hanya tampil hijau selama 24 jam
    if (l.status === "Selesai" && Date.now() - Date.parse(l.updated_at.replace(" ", "T") + "Z") > DAY) continue;
    if (RANK[l.status] > RANK[b.status]) b = { status: l.status, oleh: l.oleh };
  }
  return b;
}
app.get("/denah", auth(), (req, res) => {
  const by = {};
  db.prepare("SELECT l.id,l.id_fasilitas,l.status,l.deskripsi,l.created_at,l.updated_at,u.username AS oleh FROM laporan l JOIN users u ON u.id = l.id_mahasiswa WHERE l.id_fasilitas IS NOT NULL ORDER BY l.id DESC")
    .all().forEach((l) => (by[l.id_fasilitas] = by[l.id_fasilitas] || []).push(l));
  const fas = db.prepare("SELECT id,id_ruangan,nama FROM fasilitas ORDER BY id").all();
  res.json(
    db.prepare("SELECT id,nama,ket FROM ruangan ORDER BY id").all().map((r) => {
      const fasilitas = fas.filter((f) => f.id_ruangan === r.id).map((f) => {
        const L = by[f.id] || [];
        return { id: f.id, nama: f.nama, ...worst(L), laporan: L.slice(0, 5) };
      });
      const status = fasilitas.reduce((a, f) => (RANK[f.status] > RANK[a] ? f.status : a), "Normal");
      return { ...r, status, fasilitas };
    })
  );
});

// Kirim laporan (mahasiswa atau dosen): memilih fasilitas di salah satu ruangan
app.post("/laporan", auth(PELAPOR), upload.single("foto"), (req, res) => {
  const deskripsi = String(req.body.deskripsi || "").trim();
  const f = db
    .prepare("SELECT f.id, f.nama AS fas, r.nama AS ruang FROM fasilitas f JOIN ruangan r ON r.id = f.id_ruangan WHERE f.id = ?")
    .get(Number(req.body.id_fasilitas));
  let error = "";
  if (!f) error = "Pilih ruangan dan fasilitas yang valid.";
  else if (!deskripsi) error = "Deskripsi kerusakan wajib diisi.";
  else if (deskripsi.length > 1000) error = "Deskripsi terlalu panjang.";
  if (error) {
    if (req.file) fs.unlink(req.file.path, () => {});
    return res.status(400).json({ error });
  }
  const foto = req.file ? "/uploads/" + req.file.filename : null;
  const r = db
    .prepare("INSERT INTO laporan (id_mahasiswa,lokasi,fasilitas,deskripsi,id_fasilitas,foto) VALUES (?,?,?,?,?,?)")
    .run(req.user.id, f.ruang, f.fas, deskripsi, f.id, foto);
  broadcast();
  res.status(201).json({ id: r.lastInsertRowid });
});

// Laporan milik sendiri
app.get("/laporan/saya", auth(PELAPOR), (req, res) => {
  res.json(
    db.prepare(`SELECT l.*, u.nama AS pelapor, u.role AS peran FROM laporan l JOIN users u ON u.id = l.id_mahasiswa
                WHERE l.id_mahasiswa = ? ORDER BY l.id DESC`).all(req.user.id)
  );
});

// Admin: semua laporan (boleh difilter ?status=)
app.get("/admin/laporan", auth("admin"), (req, res) => {
  const f = STATUS.includes(req.query.status) ? req.query.status : null;
  res.json(
    db.prepare(`SELECT l.*, u.nama AS pelapor, u.role AS peran FROM laporan l JOIN users u ON u.id = l.id_mahasiswa
                WHERE (? IS NULL OR l.status = ?) ORDER BY l.id DESC`).all(f, f)
  );
});

// Admin: ubah status dan catatan
app.put("/admin/laporan/:id/status", auth("admin"), (req, res) => {
  const { status, catatan } = req.body || {};
  if (!STATUS.includes(status)) return res.status(400).json({ error: "Status tidak valid." });
  const r = db
    .prepare("UPDATE laporan SET status = ?, catatan = ?, updated_at = datetime('now') WHERE id = ?")
    .run(status, String(catatan || "").trim().slice(0, 500), Number(req.params.id));
  if (!r.changes) return res.status(404).json({ error: "Laporan tidak ditemukan." });
  broadcast();
  res.json({ ok: true });
});

app.use((err, req, res, next) => {
  const msg = err.code === "LIMIT_FILE_SIZE" ? "Ukuran foto maksimal 2 MB." : err.message || "Terjadi kesalahan.";
  res.status(400).json({ error: msg });
});

app.listen(PORT, () => console.log("LaporKampus berjalan di http://localhost:" + PORT));
