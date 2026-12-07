# LaporKampus (Backend + Database)

Sistem pelaporan kerusakan fasilitas kampus.
Teknologi: Node.js, Express, SQLite, JWT, bcrypt.

## Cara menjalankan
1. Pasang Node.js versi 18 atau lebih baru (https://nodejs.org).
2. Buka terminal di folder project, lalu jalankan:
   npm install
   npm start
3. Untuk user Buka http://localhost:3000](https://refactored-umbrella-966qvgwr6996fp69j-3000.app.github.dev/ di browser.

Database `data/laporkampus.db` dan folder `uploads/` dibuat otomatis
saat server pertama kali dijalankan.

## Akun contoh
| Peran     | Username | Password |
|-----------|----------|----------|
| Mahasiswa | andi     | mhs123   |
| Mahasiswa | sari     | mhs123   |
| Admin     | admin    | admin123 |

## Endpoint (sesuai Diagram Sequence)
| Metode | Path                          | Akses     | Fungsi                         |
|--------|-------------------------------|-----------|--------------------------------|
| POST   | /login                        | Semua     | Login, mengembalikan token     |
| POST   | /register                     | Semua     | Daftar akun mahasiswa baru     |
| POST   | /laporan                      | Mahasiswa | Kirim laporan (foto opsional)  |
| GET    | /laporan/saya                 | Mahasiswa | Daftar laporan milik sendiri   |
| GET    | /admin/laporan?status=        | Admin     | Semua laporan, bisa difilter   |
| PUT    | /admin/laporan/:id/status     | Admin     | Ubah status dan catatan        |

## Struktur database
users(id, username, password_hash, nama, role)
laporan(id, id_mahasiswa, lokasi, fasilitas, deskripsi, foto,
        status, catatan, created_at, updated_at)

Status laporan: Menunggu, Diproses, Selesai.

## Struktur folder
server.js         -> API (Backend)
db.js             -> pembuatan tabel dan data awal (Database)
public/index.html -> tampilan (Frontend)
uploads/          -> foto laporan (dibuat otomatis)
data/             -> file database (dibuat otomatis)

## Catatan keamanan
- Password disimpan sebagai hash (bcrypt), bukan teks asli.
- Sebelum dipakai sungguhan, set rahasia token:
  JWT_SECRET=isi-acak-yang-panjang npm start
- Ganti password akun contoh di atas.
