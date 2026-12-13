// Backend LaporKampus (Kompatibel Vercel Serverless, Codespaces & Lokal)
const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { state, save, nowStr } = require("./db");

const PORT = process.env.PORT || 3000;
const SECRET = process.env.JWT_SECRET || "ganti-rahasia-ini-sebelum-dipakai-sungguhan";
const STATUS = ["Menunggu", "Diproses", "Selesai"];
const PELAPOR = ["mahasiswa", "dosen"];
const RANK = { Normal: 0, Selesai: 1, Diproses: 2, Menunggu: 3 };
const DAY = 24 * 3600 * 1000;
const EXT = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const candidatePublicDirs = [
  path.join(__dirname, "public"),
  path.join(__dirname, "..", "public"),
  path.join(process.cwd(), "public"),
];
const PUBLIC_DIR = candidatePublicDirs.find((d) => fs.existsSync(path.join(d, "index.html"))) || candidatePublicDirs[0];
const INDEX_HTML = path.join(PUBLIC_DIR, "index.html");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    EXT[file.mimetype] ? cb(null, true) : cb(new Error("Foto harus berformat JPG, PNG, atau WebP.")),
});

const app = express();
const router = express.Router();
app.use(express.json());
app.use(express.static(PUBLIC_DIR));

// Normalisasi jalur URL dari Vercel catch-all route
app.use((req, res, next) => {
  if (req.query && req.query.route) {
    const raw = Array.isArray(req.query.route) ? req.query.route.join("/") : String(req.query.route);
    req.url = "/" + raw.replace(/^\/+/, "");
  }
  next();
});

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
router.post("/login", (req, res) => {
  const { username, password } = req.body || {};
  const uname = String(username || "").trim().toLowerCase();
  const u = state.users.find((x) => x.username === uname);
  if (!u || !bcrypt.compareSync(String(password || ""), u.password_hash))
    return res.status(401).json({ error: "Login gagal. Periksa username dan password." });
  res.json(sign(u));
});

// Daftar akun
router.post("/register", (req, res) => {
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
  if (state.users.some((x) => x.username === username))
    return res.status(409).json({ error: "Username sudah dipakai. Pilih username lain." });

  const id = state.users.reduce((m, x) => Math.max(m, x.id), 0) + 1;
  state.users.push({ id, username, password_hash: bcrypt.hashSync(password, 10), nama, role });
  save();
  res.status(201).json(sign({ id, nama, role }));
});

// Profil
router.get("/profil", auth(), (req, res) => {
  const u = state.users.find((x) => x.id === req.user.id);
  if (!u) return res.status(404).json({ error: "Pengguna tidak ditemukan." });
  res.json({ id: u.id, username: u.username, nama: u.nama, role: u.role });
});

router.put("/profil/role", auth(PELAPOR), (req, res) => {
  const role = (req.body || {}).role;
  if (!PELAPOR.includes(role)) return res.status(400).json({ error: "Peran tidak valid." });
  const u = state.users.find((x) => x.id === req.user.id);
  if (u) {
    u.role = role;
    save();
  }
  res.json(sign({ id: req.user.id, nama: req.user.nama, role }));
});

// Denah
function worst(list) {
  let b = "Normal";
  for (const l of list) {
    if (l.status === "Selesai" && Date.now() - Date.parse(l.updated_at.replace(" ", "T") + "Z") > DAY) continue;
    if (RANK[l.status] > RANK[b]) b = l.status;
  }
  return b;
}

router.get("/denah", auth(), (req, res) => {
  const by = {};
  [...state.laporan]
    .filter((l) => l.id_fasilitas != null)
    .sort((a, b) => b.id - a.id)
    .forEach((l) => {
      (by[l.id_fasilitas] = by[l.id_fasilitas] || []).push({
        id: l.id,
        id_fasilitas: l.id_fasilitas,
        status: l.status,
        deskripsi: l.deskripsi,
        created_at: l.created_at,
        updated_at: l.updated_at,
      });
    });

  const rooms = [...state.ruangan].sort((a, b) => a.id - b.id).map((r) => {
    const fasilitas = state.fasilitas
      .filter((f) => f.id_ruangan === r.id)
      .sort((a, b) => a.id - b.id)
      .map((f) => {
        const L = by[f.id] || [];
        return { id: f.id, nama: f.nama, status: worst(L), laporan: L.slice(0, 5) };
      });
    const status = fasilitas.reduce((a, f) => (RANK[f.status] > RANK[a] ? f.status : a), "Normal");
    return { id: r.id, nama: r.nama, ket: r.ket, status, fasilitas };
  });
  res.json(rooms);
});

// Kirim laporan
router.post("/laporan", auth(PELAPOR), upload.single("foto"), (req, res) => {
  const deskripsi = String(req.body.deskripsi || "").trim();
  const f = state.fasilitas.find((x) => x.id === Number(req.body.id_fasilitas));
  const rObj = f ? state.ruangan.find((x) => x.id === f.id_ruangan) : null;
  let error = "";
  if (!f || !rObj) error = "Pilih ruangan dan fasilitas yang valid.";
  else if (!deskripsi) error = "Deskripsi kerusakan wajib diisi.";
  else if (deskripsi.length > 1000) error = "Deskripsi terlalu panjang.";
  if (error) return res.status(400).json({ error });

  const foto = req.file
    ? `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`
    : null;
  const id = state.laporan.reduce((m, x) => Math.max(m, x.id), 0) + 1;
  const now = nowStr();
  state.laporan.push({
    id,
    id_mahasiswa: req.user.id,
    lokasi: rObj.nama,
    fasilitas: f.nama,
    deskripsi,
    foto,
    status: "Menunggu",
    catatan: "",
    created_at: now,
    updated_at: now,
    id_fasilitas: f.id,
  });
  save();
  res.status(201).json({ id });
});

function enrichLaporan(list) {
  return [...list]
    .sort((a, b) => b.id - a.id)
    .map((l) => {
      const u = state.users.find((x) => x.id === l.id_mahasiswa) || { nama: "Pengguna", role: "mahasiswa" };
      return { ...l, pelapor: u.nama, peran: u.role };
    });
}

// Laporan milik sendiri
router.get("/laporan/saya", auth(PELAPOR), (req, res) => {
  res.json(enrichLaporan(state.laporan.filter((l) => l.id_mahasiswa === req.user.id)));
});

// Admin: semua laporan
router.get("/admin/laporan", auth("admin"), (req, res) => {
  const f = STATUS.includes(req.query.status) ? req.query.status : null;
  res.json(enrichLaporan(state.laporan.filter((l) => !f || l.status === f)));
});

// Admin: ubah status dan catatan
router.put("/admin/laporan/:id/status", auth("admin"), (req, res) => {
  const { status, catatan } = req.body || {};
  if (!STATUS.includes(status)) return res.status(400).json({ error: "Status tidak valid." });
  const l = state.laporan.find((x) => x.id === Number(req.params.id));
  if (!l) return res.status(404).json({ error: "Laporan tidak ditemukan." });
  l.status = status;
  l.catatan = String(catatan || "").trim().slice(0, 500);
  l.updated_at = nowStr();
  save();
  res.json({ ok: true });
});

app.use("/api", router);
app.use("/", router);

app.get("/", (req, res) => {
  res.sendFile(INDEX_HTML);
});

app.use((err, req, res, next) => {
  const msg = err.code === "LIMIT_FILE_SIZE" ? "Ukuran foto maksimal 2 MB." : err.message || "Terjadi kesalahan.";
  res.status(400).json({ error: msg });
});

if (require.main === module) {
  app.listen(PORT, () => console.log("LaporKampus berjalan di http://localhost:" + PORT));
}

module.exports = app;
