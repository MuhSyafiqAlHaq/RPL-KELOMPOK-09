# 🚀 PROFIL PROJECT — LAPORKAMPUS

## 1. Informasi Umum Aplikasi
- **Nama Aplikasi:** LaporKampus (Sistem Informasi Pengaduan Fasilitas Kampus)
- **Jenis Aplikasi:** Sistem Informasi Berbasis Web (*Web-Based Application*)
- **Target Pengguna:** Mahasiswa dan Bagian Sarana & Prasarana (Sarpras) Kampus

---

## 2. Latar Belakang Masalah
Selama ini, proses pelaporan kerusakan fasilitas di lingkungan kampus (seperti pendingin ruangan tidak berfungsi, proyektor rusak, lampu mati, atau kerusakan perabot kelas) masih dilakukan secara manual atau melalui pesan berantai yang tidak terpusat. Hal tersebut menimbulkan beberapa kendala:
1. Laporan sering terlewat atau tertumpuk karena tidak memiliki sistem pencatatan terpusat.
2. Mahasiswa sebagai pelapor tidak mengetahui apakah keluhannya sudah diterima, sedang diperbaiki, atau sudah selesai ditangani.
3. Pihak pengelola fasilitas kesulitan merekap data riwayat kerusakan untuk keperluan evaluasi berkala.

---

## 3. Tujuan Proyek
1. Menyediakan wadah pelaporan kerusakan fasilitas kampus yang terpusat, mudah diakses, dan terstruktur.
2. Memberikan transparansi status penanganan laporan kepada mahasiswa secara *real-time*.
3. Mempermudah pihak admin kampus dalam memantau, memverifikasi, dan mendokumentasikan tindak lanjut perbaikan fasilitas.

---

## 4. Aktor (Pengguna Sistem)
Untuk menjaga efisiensi alur sistem, aplikasi ini dirancang untuk **2 aktor utama**:
1. **Mahasiswa:** Pengguna yang dapat masuk ke sistem, membuat laporan pengaduan baru beserta bukti foto, dan memantau riwayat serta status laporan miliknya.
2. **Admin (Petugas Sarpras):** Pengguna yang bertugas mengelola laporan masuk, memverifikasi keluhan, dan memperbarui status penanganan (`Menunggu` $\rightarrow$ `Diproses` $\rightarrow$ `Selesai`).

---

## 5. Rincian Fitur Utama
| Kode Fitur | Nama Fitur | Aktor | Deskripsi Singkat |
| :---: | :--- | :--- | :--- |
| **F-01** | Login / Autentikasi | Mahasiswa & Admin | Validasi hak akses pengguna sebelum masuk ke halaman utama. |
| **F-02** | Buat Pengaduan | Mahasiswa | Mengisi form lokasi, kategori kerusakan, deskripsi, dan upload foto bukti. |
| **F-03** | Cek Status Laporan | Mahasiswa | Melihat daftar laporan yang pernah dikirim beserta status terkininya. |
| **F-04** | Kelola & Update Status | Admin | Melihat semua laporan masuk dan mengubah status perbaikan fasilitas. |
