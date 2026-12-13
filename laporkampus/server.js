// Database SQLite: users, ruangan, fasilitas, laporan
const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const path = require("path");
const fs = require("fs");

const file = process.env.DB_PATH || path.join(__dirname, "data", "laporkampus.db");
fs.mkdirSync(path.dirname(file), { recursive: true });
const db = new Database(file);

const USERS = `(id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL,
  nama TEXT NOT NULL, role TEXT NOT NULL CHECK (role IN ('mahasiswa','dosen','admin')))`;

// Migrasi otomatis: database lama hanya mengenal peran mahasiswa dan admin.
// Isi tabel users disalin ke tabel baru yang juga mengenal peran dosen.
const old = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='users'").get();
if (old && !old.sql.includes("dosen")) {
  db.pragma("foreign_keys = OFF");
  db.exec(`BEGIN;
    CREATE TABLE users_baru ${USERS};
    INSERT INTO users_baru (id,username,password_hash,nama,role) SELECT id,username,password_hash,nama,role FROM users;
    DROP TABLE users; ALTER TABLE users_baru RENAME TO users;
  COMMIT;`);
}
db.pragma("foreign_keys = ON");

db.exec(`
CREATE TABLE IF NOT EXISTS users ${USERS};
CREATE TABLE IF NOT EXISTS ruangan (
  id INTEGER PRIMARY KEY AUTOINCREMENT, nama TEXT NOT NULL UNIQUE, ket TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS fasilitas (
  id INTEGER PRIMARY KEY AUTOINCREMENT, id_ruangan INTEGER NOT NULL REFERENCES ruangan(id), nama TEXT NOT NULL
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
  updated_at    TEXT NOT NULL DEFAULT (datetime('now')),
  id_fasilitas  INTEGER REFERENCES fasilitas(id)
);`);
// Database lama: tambahkan kolom penghubung laporan ke fasilitas
if (!db.prepare("PRAGMA table_info(laporan)").all().some((c) => c.name === "id_fasilitas"))
  db.exec("ALTER TABLE laporan ADD COLUMN id_fasilitas INTEGER REFERENCES fasilitas(id)");
db.exec(`CREATE INDEX IF NOT EXISTS idx_laporan_mhs ON laporan(id_mahasiswa);
         CREATE INDEX IF NOT EXISTS idx_laporan_fas ON laporan(id_fasilitas);`);

// Data awal ruangan dan fasilitas (hanya kalau masih kosong). Silakan ubah nama dan isinya.
if (!db.prepare("SELECT COUNT(*) c FROM ruangan").get().c) {
  const R = db.prepare("INSERT INTO ruangan (nama,ket) VALUES (?,?)");
  const F = db.prepare("INSERT INTO fasilitas (id_ruangan,nama) VALUES (?,?)");
  const kelas = ["AC", "Proyektor", "Lampu", "Stop kontak", "Kursi / Meja"];
  [
    ["Ruangan 1", "Ruang Kelas", kelas],
    ["Ruangan 2", "Ruang Kelas", kelas],
    ["Ruangan 3", "Ruang Kelas", kelas],
    ["Ruangan 4", "Ruang Dosen", ["AC", "Lampu", "Stop kontak", "Kursi / Meja"]],
    ["Ruangan 5", "Lab Komputer", ["AC", "Komputer", "Proyektor", "Lampu", "Stop kontak"]],
    ["Ruangan 6", "Perpustakaan", ["AC", "Lampu", "Stop kontak", "Kursi / Meja"]],
  ].forEach(([n, k, fs]) => {
    const id = R.run(n, k).lastInsertRowid;
    fs.forEach((f) => F.run(id, f));
  });
}

// Akun dan laporan contoh (hanya untuk database baru)
if (db.prepare("SELECT COUNT(*) c FROM users").get().c === 0) {
  const u = db.prepare("INSERT INTO users (username,password_hash,nama,role) VALUES (?,?,?,?)");
  u.run("andi", bcrypt.hashSync("mhs123", 10), "Andi", "mahasiswa");
  u.run("sari", bcrypt.hashSync("mhs123", 10), "Sari", "mahasiswa");
  u.run("dosen", bcrypt.hashSync("dosen123", 10), "Bapak Dosen", "dosen");
  u.run("admin", bcrypt.hashSync("admin123", 10), "Admin Kampus", "admin");
  const ago = (h) => new Date(Date.now() - h * 3600e3).toISOString().slice(0, 19).replace("T", " ");
  const fid = (r, f) =>
    db.prepare("SELECT f.id FROM fasilitas f JOIN ruangan r ON r.id=f.id_ruangan WHERE r.nama=? AND f.nama=?").get(r, f).id;
  const L = db.prepare(`INSERT INTO laporan (id_mahasiswa,lokasi,fasilitas,deskripsi,id_fasilitas,status,catatan,created_at,updated_at)
                        VALUES (?,?,?,?,?,?,?,?,?)`);
  const add = (uid, r, f, d, s, c, h1, h2) => L.run(uid, r, f, d, fid(r, f), s, c, ago(h1), ago(h2));
  add(1, "Ruangan 1", "Kursi / Meja", "Dua kursi patah di barisan belakang.", "Selesai", "Sudah diganti.", 50, 3);
  add(1, "Ruangan 2", "AC", "AC mengeluarkan air dan tidak dingin.", "Diproses", "Teknisi dijadwalkan.", 30, 10);
  add(1, "Ruangan 2", "Proyektor", "Proyektor tidak menyala.", "Menunggu", "", 8, 8);
  add(2, "Ruangan 5", "Stop kontak", "Stop kontak dekat pintu longgar.", "Menunggu", "", 6, 6);
  add(3, "Ruangan 4", "Lampu", "Lampu berkedip terus.", "Menunggu", "", 2, 2);
}
module.exports = db;
