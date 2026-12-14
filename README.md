<div align="center">

<img src="./assets/banner.jpg" alt="Banner LaporKampus" width="100%"/>

<img src="https://img.shields.io/badge/Status-In_Progress-22c55e?style=for-the-badge" alt="Status"/> <img src="https://img.shields.io/badge/Mata_Kuliah-RPL_04-3b82f6?style=for-the-badge" alt="Mata_Kuliah"/> <img src="https://img.shields.io/badge/Kelompok-9-a855f7?style=for-the-badge" alt="Kelompok"/> <img src="https://img.shields.io/badge/Platform-Web-06b6d4?style=for-the-badge" alt="Platform"/>

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=22&duration=3000&pause=800&color=22D3EE&center=true&vCenter=true&width=600&lines=Lapor+kerusakan+fasilitas+kampus;Pantau+status+perbaikan;Lapor+Cepat%2C+Kampus+Hebat" alt="Teks animasi"/>

<div align="center">
  <a href="https://refactored-umbrella-966qvgwr6996fp69j-3000.app.github.dev/" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/%F0%9F%9A%80_BUKA_WEBSITE-LaporKampus-a855f7?style=for-the-badge" alt="Buka Website LaporKampus" height="45"/>
  </a>
</div>

### ✦ Satu laporan, satu langkah menuju kampus yang lebih nyaman ✦

*Platform pelaporan kerusakan sarana dan prasarana kampus yang cepat, transparan, dan terpantau secara real-time.*

</div>

<img src="./assets/garis.jpg" alt="" width="100%"/>

<p align="center"><img src="./assets/header-tim.jpg" alt="Kenalan Dengan Tim" width="70%"/></p>

<p align="center">
<a href="https://github.com/akbar-kaizo"><img src="./assets/anggota1.jpg" alt="Muhammad Akbar" width="24%"/></a>
<a href="https://github.com/MuhSyafiqAlHaq"><img src="./assets/anggota2.jpg" alt="Muhammad Syafiq Al Haq" width="24%"/></a>
<img src="./assets/anggota3.jpg" alt="Riski Ananda" width="24%"/>
<img src="./assets/anggota4.jpeg" alt="M. Qadafi Sahputra" width="24%"/>
</p>

<img src="./assets/garis.jpg" alt="" width="100%"/>

<p align="center"><img src="./assets/header-proyek.jpg" alt="Tentang Proyek" width="70%"/></p>

<div align="center">

**LaporKampus** adalah aplikasi berbasis web yang mempermudah mahasiswa melaporkan kerusakan fasilitas kampus (juga untuk dosen)<br>
(AC mati, proyektor rusak, kursi patah, atau gangguan jaringan) kepada pihak Sarana dan Prasarana (Sarpras).<br>
Sistem ini menggantikan pelaporan manual agar setiap laporan tercatat rapi dan progresnya dapat dipantau.

| 🏫 Masalah di Kampus | ⇄ | 💻 Di LaporKampus |
|:---:|:---:|:---:|
| Fasilitas rusak | **Lapor** | Formulir + bukti foto |
| Menunggu kabar | **Pantau** | Status real-time |
| Perbaikan | **Tindak lanjut** | Dashboard admin |

</div>

<img src="./assets/garis.jpg" alt="" width="100%"/>

<p align="center"><img src="./assets/header-fitur.jpg" alt="Fitur Utama" width="70%"/></p>

<div align="center">

| 🔐 | 📝 | 📡 | 🛠️ |
|:---:|:---:|:---:|:---:|
| **Autentikasi** | **Pengaduan** | **Pelacakan Status** | **Tindak Lanjut** |
| Login Mahasiswa, Dosen, dan Admin | Kategori, lokasi, deskripsi, foto | Pantau progres laporan | Admin verifikasi dan perbarui status |

</div>

<img src="./assets/garis.jpg" alt="" width="100%"/>

<div align="center">

### 🔥 Fitur Unggulan

| Fitur | Keterangan |
|:---|:---|
| 🗺️ **Denah Ruangan** | Status setiap ruangan dan fasilitas ditandai warna |
| ⚡ **Update Real-Time** | Data diperbarui otomatis tanpa refresh (Server-Sent Events) |
| 🟢 **Penanda Selesai** | Status selesai tampil di denah selama 24 jam |
| 👥 **Daftar Akun** | Mahasiswa dan dosen bisa mendaftar serta mengubah peran |
| 🔐 **Keamanan** | Token JWT (8 jam) dan password di-hash dengan bcrypt |
| 📸 **Bukti Foto** | JPG, PNG, atau WebP, maksimal 2 MB |
| 📋 **Laporan Saya** | Pelapor melihat riwayat laporannya sendiri |
| 🧑‍💼 **Panel Admin** | Filter status, ubah status, dan beri catatan |

### 🛠️ Teknologi

<img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js"/> <img src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express"/> <img src="https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=jsonwebtokens" alt="JWT"/>

</div>

<details>
<summary><b>🔌 Daftar API (klik untuk buka)</b></summary>

| Method | Endpoint | Akses | Fungsi |
|:---|:---|:---|:---|
| POST | `/register` | Umum | Daftar akun |
| POST | `/login` | Umum | Masuk |
| GET | `/profil` | Login | Lihat profil |
| PUT | `/profil/role` | Mahasiswa, Dosen | Ubah peran |
| GET | `/denah` | Login | Status ruangan |
| POST | `/laporan` | Mahasiswa, Dosen | Kirim laporan |
| GET | `/laporan/saya` | Mahasiswa, Dosen | Laporan sendiri |
| GET | `/admin/laporan` | Admin | Semua laporan |
| PUT | `/admin/laporan/:id/status` | Admin | Ubah status |
| GET | `/events` | Umum | Sinyal real-time |

</details>

<img src="./assets/garis.jpg" alt="" width="100%"/>

<p align="center"><img src="./assets/header-alur.jpg" alt="Alur Pengaduan" width="70%"/></p>

<div align="center">

<img src="https://img.shields.io/badge/1-Menunggu-f59e0b?style=for-the-badge" alt="1"/> ➜ <img src="https://img.shields.io/badge/2-Diproses-3b82f6?style=for-the-badge" alt="2"/> ➜ <img src="https://img.shields.io/badge/3-Selesai-22c55e?style=for-the-badge" alt="3"/>

</div>

---

```mermaid
flowchart LR
    A([Mahasiswa / Dosen login]) --> B[Isi laporan + foto]
    B --> C{{Menunggu}}
    C --> D[Admin Sarpras verifikasi]
    D --> E{{Diproses}}
    E --> F{{Selesai}}
```

<details>
<summary><b>❓ Cara melaporkan kerusakan (klik untuk buka)</b></summary>

1. Daftar atau login sebagai Mahasiswa atau Dosen.
2. Pilih kategori fasilitas serta gedung atau ruangan.
3. Tulis deskripsi kerusakan dan unggah foto.
4. Kirim, lalu pantau statusnya.

</details>

<p align="center"><img src="./assets/header-folder.jpg" alt="Navigasi Proyek" width="70%"/></p>

<div align="center">

| Folder | Isi | Status |
|:---|:---|:---:|
| 📁 **[Sprint-1](./Sprint-1/README.md)** | Profil Kelompok, Profil Project, Project Charter | ✅ Selesai |
| 📁 **[Sprint-2](./sprint-2/README.md)** | UML (Konteks, Use Case, Activity, Sequence, Deployment) & Mockup | ✅ Selesai |
| 📁 **[LaporKampus](./laporkampus/README.md)** | Source code & aset aplikasi web | ✅ Selesai |

<img src="./assets/garis.jpg" alt="" width="100%"/>

<sub>Dikembangkan untuk memenuhi tugas mata kuliah Rekayasa Perangkat Lunak (RPL 04) — 2026</sub>

</div>

<img src="./assets/footer.jpeg" alt="Terima kasih sudah berkunjung" width="100%"/>
