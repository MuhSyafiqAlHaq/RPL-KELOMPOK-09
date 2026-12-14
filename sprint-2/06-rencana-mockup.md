# 6. Rencana Mockup

## Daftar Layar
| No | Layar | Aktor | Use Case |
|---|---|---|---|
| 1 | Halaman Login | Mahasiswa, Admin | UC-01 |
| 2 | Dashboard Mahasiswa | Mahasiswa | UC-02, UC-03 |
| 3 | Form Laporan Kerusakan | Mahasiswa | UC-02 |
| 4 | Daftar & Status Laporan Saya | Mahasiswa | UC-03 |
| 5 | Dashboard / Daftar Laporan Masuk | Admin | UC-04 |
| 6 | Detail Laporan & Update Status | Admin | UC-04 |

## Wireframe

### 1. Login
```
+------------------------------+
|        🏫 LaporKampus        |
|                              |
|  Username  [______________]  |
|  Password  [______________]  |
|                              |
|          [  LOGIN  ]         |
+------------------------------+
```

### 2. Dashboard Mahasiswa
```
+--------------------------------------------+
| LaporKampus   [Beranda][Lapor][Laporan Saya]  (Keluar) |
+--------------------------------------------+
| Halo, <Nama Mahasiswa>                     |
| +---------+ +----------+ +---------+       |
| |Menunggu | | Diproses | | Selesai |       |
| |   2     | |    1     | |    5    |       |
| +---------+ +----------+ +---------+       |
|              [ + Buat Laporan Baru ]       |
+--------------------------------------------+
```

### 3. Form Laporan Kerusakan
```
+--------------------------------------------+
| Buat Laporan Kerusakan                     |
| Lokasi / Ruang   [____________________]    |
| Jenis Fasilitas  [AC ▼]                    |
| Deskripsi        [____________________]    |
|                  [____________________]    |
| Foto (opsional)  [Pilih File]              |
|                                            |
|            [Batal]   [Kirim Laporan]       |
+--------------------------------------------+
```

### 4. Daftar & Status Laporan Saya
```
+----------------------------------------------------+
| Laporan Saya                                       |
| No | Tanggal    | Fasilitas | Lokasi | Status      |
|----|------------|-----------|--------|-------------|
| 3  | 07-12-2026 | Proyektor | R.201  | 🟡 Menunggu |
| 2  | 05-12-2026 | AC        | R.105  | 🔵 Diproses |
| 1  | 01-12-2026 | Kursi     | R.110  | 🟢 Selesai  |
+----------------------------------------------------+
```

### 5. Daftar Laporan Masuk (Admin)
```
+----------------------------------------------------+
| Laporan Masuk     Filter: [Semua status ▼]        |
| No | Pelapor | Fasilitas | Lokasi | Status | Aksi  |
|----|---------|-----------|--------|--------|-------|
| 3  | Andi    | Proyektor | R.201  | Menunggu | [Detail] |
| 2  | Sari    | AC        | R.105  | Diproses | [Detail] |
+----------------------------------------------------+
```

### 6. Detail Laporan & Update Status (Admin)
```
+--------------------------------------------+
| Detail Laporan #3                          |
| Pelapor   : Andi                           |
| Fasilitas : Proyektor  | Lokasi: R.201     |
| Deskripsi : Proyektor tidak menyala        |
| Foto      : [thumbnail]                    |
|--------------------------------------------|
| Status  [Menunggu ▼ / Diproses / Selesai]  |
| Catatan [____________________________]    |
|                    [Batal] [Simpan]        |
+--------------------------------------------+
```

## Hasil Mockup

### 1. Halaman Login
![Halaman Login](mockup/01-login.png)

### 2. Dashboard Mahasiswa
![Dashboard Mahasiswa](mockup/02-dashboard-mahasiswa.png)

### 3. Form Laporan Kerusakan
![Form Laporan Kerusakan](mockup/03-form-laporan.png)

### 4. Daftar & Status Laporan Saya
![Daftar & Status Laporan Saya](mockup/04-laporan-saya.png)

### 5. Daftar Laporan Masuk (Admin)
![Daftar Laporan Masuk (Admin)](mockup/05-laporan-masuk.png)

### 6. Detail Laporan & Update Status (Admin)
![Detail Laporan & Update Status (Admin)](mockup/06-detail-laporan.png)

## Alur Navigasi
```mermaid
flowchart LR
    L[Login] -->|Mahasiswa| D1[Dashboard Mahasiswa]
    L -->|Admin| D2[Daftar Laporan Masuk]
    D1 --> F[Form Laporan]
    D1 --> S[Laporan Saya]
    F --> S
    D2 --> DT[Detail & Update Status]
    DT --> D2
```

## Rencana Tools
Figma / draw.io / Balsamiq. Hasil desain disimpan di folder `sprint-2/mockup/` (format PNG) dan ditampilkan pada bagian Hasil Mockup.
