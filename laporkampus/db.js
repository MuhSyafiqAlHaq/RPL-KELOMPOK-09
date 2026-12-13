// Penyimpanan data JSON murni JavaScript (100% kompatibel Vercel & Lokal)
const bcrypt = require("bcryptjs");
const path = require("path");
const fs = require("fs");

const isVercel = Boolean(process.env.VERCEL);
const file = process.env.DB_PATH || (isVercel ? "/tmp/laporkampus.json" : path.join(__dirname, "data", "laporkampus.json"));

const nowStr = (offsetHours = 0) =>
  new Date(Date.now() - offsetHours * 3600e3).toISOString().slice(0, 19).replace("T", " ");

function createInitialData() {
  const kelas = ["AC", "Proyektor", "Lampu", "Stop kontak", "Kursi / Meja"];
  const ruangan = [
    { id: 1, nama: "Ruangan 1", ket: "Ruang Kelas" },
    { id: 2, nama: "Ruangan 2", ket: "Ruang Kelas" },
    { id: 3, nama: "Ruangan 3", ket: "Ruang Kelas" },
    { id: 4, nama: "Ruangan 4", ket: "Ruang Dosen" },
    { id: 5, nama: "Ruangan 5", ket: "Lab Komputer" },
    { id: 6, nama: "Ruangan 6", ket: "Perpustakaan" },
  ];
  const fasMap = [
    [1, kelas],
    [2, kelas],
    [3, kelas],
    [4, ["AC", "Lampu", "Stop kontak", "Kursi / Meja"]],
    [5, ["AC", "Komputer", "Proyektor", "Lampu", "Stop kontak"]],
    [6, ["AC", "Lampu", "Stop kontak", "Kursi / Meja"]],
  ];
  const fasilitas = [];
  let fidCounter = 1;
  for (const [id_ruangan, list] of fasMap) {
    for (const nama of list) {
      fasilitas.push({ id: fidCounter++, id_ruangan, nama });
    }
  }

  const users = [
    { id: 1, username: "andi", password_hash: bcrypt.hashSync("mhs123", 10), nama: "Andi", role: "mahasiswa" },
    { id: 2, username: "sari", password_hash: bcrypt.hashSync("mhs123", 10), nama: "Sari", role: "mahasiswa" },
    { id: 3, username: "dosen", password_hash: bcrypt.hashSync("dosen123", 10), nama: "Bapak Dosen", role: "dosen" },
    { id: 4, username: "admin", password_hash: bcrypt.hashSync("admin123", 10), nama: "Admin Kampus", role: "admin" },
  ];

  const findFid = (rNama, fNama) => {
    const r = ruangan.find((x) => x.nama === rNama);
    const f = fasilitas.find((x) => x.id_ruangan === r.id && x.nama === fNama);
    return f.id;
  };

  const makeLap = (id, uid, r, f, desc, status, catatan, h1, h2) => ({
    id,
    id_mahasiswa: uid,
    lokasi: r,
    fasilitas: f,
    deskripsi: desc,
    foto: null,
    status,
    catatan,
    created_at: nowStr(h1),
    updated_at: nowStr(h2),
    id_fasilitas: findFid(r, f),
  });

  const laporan = [
    makeLap(1, 1, "Ruangan 1", "Kursi / Meja", "Dua kursi patah di barisan belakang.", "Selesai", "Sudah diganti.", 50, 3),
    makeLap(2, 1, "Ruangan 2", "AC", "AC mengeluarkan air dan tidak dingin.", "Diproses", "Teknisi dijadwalkan.", 30, 10),
    makeLap(3, 1, "Ruangan 2", "Proyektor", "Proyektor tidak menyala.", "Menunggu", "", 8, 8),
    makeLap(4, 2, "Ruangan 5", "Stop kontak", "Stop kontak dekat pintu longgar.", "Menunggu", "", 6, 6),
    makeLap(5, 3, "Ruangan 4", "Lampu", "Lampu berkedip terus.", "Menunggu", "", 2, 2),
  ];

  return { users, ruangan, fasilitas, laporan };
}

let state = null;
try {
  if (fs.existsSync(file)) {
    state = JSON.parse(fs.readFileSync(file, "utf8"));
  }
} catch {}

if (!state || !Array.isArray(state.users)) {
  state = createInitialData();
  save();
}

function save() {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(state));
  } catch {}
}

module.exports = {
  state,
  save,
  nowStr,
};
