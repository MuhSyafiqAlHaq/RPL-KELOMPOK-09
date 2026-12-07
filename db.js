// Database SQLite: tabel users dan laporan (sesuai Diagram Deployment)
const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const path = require("path");
const fs = require("fs");

const file = process.env.DB_PATH || path.join(__dirname, "data", "laporkampus.db");
fs.mkdirSync(path.dirname(file), { recursive: true });
const db = new Database(file);
db.pragma("foreign_keys = ON");

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  nama          TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('mahasiswa','admin'))
);
CREATE TABLE IF NOT EXISTS laporan (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  id_mahasiswa  INTEGER NOT NULL REFERENCES users(id),
  lokasi        TEXT NOT NULL,
  fasilitas     TEXT NOT NULL,
  deskripsi     TEXT NOT NULL,
  foto          TEXT,
  status        TEXT NOT NULL DEFAULT 'Menunggu' CHECK (status IN ('Menunggu','Diproses','Selesai')),
  catatan       TEXT NOT NULL DEFAULT '',
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_laporan_mhs ON laporan(id_mahasiswa);
`);

// Data awal (hanya diisi kalau tabel masih kosong)
if (db.prepare("SELECT COUNT(*) c FROM users").get().c === 0) {
  const u = db.prepare("INSERT INTO users (username,password_hash,nama,role) VALUES (?,?,?,?)");
  u.run("andi", bcrypt.hashSync("mhs123", 10), "Andi", "mahasiswa");
  u.run("sari", bcrypt.hashSync("mhs123", 10), "Sari", "mahasiswa");
  u.run("admin", bcrypt.hashSync("admin123", 10), "Admin Kampus", "admin");
  const l = db.prepare(`INSERT INTO laporan (id_mahasiswa,lokasi,fasilitas,deskripsi,status,catatan,created_at,updated_at)
                        VALUES (?,?,?,?,?,?,?,?)`);
  l.run(1, "R.110", "Kursi / Meja", "Dua kursi patah di barisan belakang.", "Selesai", "Sudah diganti.", "2026-12-01 08:00:00", "2026-12-03 10:00:00");
  l.run(1, "R.105", "AC", "AC mengeluarkan air dan tidak dingin.", "Diproses", "Teknisi dijadwalkan.", "2026-12-05 09:00:00", "2026-12-06 09:00:00");
  l.run(1, "R.201", "Proyektor", "Proyektor tidak menyala.", "Menunggu", "", "2026-12-07 07:30:00", "2026-12-07 07:30:00");
  l.run(2, "R.302", "Stop kontak", "Stop kontak dekat pintu longgar.", "Menunggu", "", "2026-12-06 13:00:00", "2026-12-06 13:00:00");
}
module.exports = db;
