# 4. Diagram Sequence

## 4.1 Login
```mermaid
sequenceDiagram
    actor U as Mahasiswa / Admin
    participant UI as Halaman Web
    participant BE as Server (Backend)
    participant DB as Database

    U->>UI: Input username & password
    UI->>BE: POST /login
    BE->>DB: Cari user & verifikasi password
    DB-->>BE: Data user
    alt Kredensial valid
        BE-->>UI: Sesi/token + peran (role)
        UI-->>U: Arahkan ke dashboard sesuai role
    else Tidak valid
        BE-->>UI: Pesan error
        UI-->>U: Tampilkan "Login gagal"
    end
```

## 4.2 Kirim Laporan Kerusakan
```mermaid
sequenceDiagram
    actor M as Mahasiswa
    participant UI as Halaman Web
    participant BE as Server (Backend)
    participant DB as Database

    M->>UI: Isi form laporan (lokasi, fasilitas, deskripsi)
    UI->>BE: POST /laporan
    BE->>BE: Validasi data
    BE->>DB: INSERT laporan (status = Menunggu)
    DB-->>BE: ID laporan
    BE-->>UI: Berhasil
    UI-->>M: "Laporan terkirim" + nomor laporan
```

## 4.3 Cek Status Laporan
```mermaid
sequenceDiagram
    actor M as Mahasiswa
    participant UI as Halaman Web
    participant BE as Server (Backend)
    participant DB as Database

    M->>UI: Buka menu "Laporan Saya"
    UI->>BE: GET /laporan/saya
    BE->>DB: SELECT laporan WHERE id_mahasiswa
    DB-->>BE: Daftar laporan
    BE-->>UI: Data laporan + status
    UI-->>M: Tampilkan daftar & status
```

## 4.4 Update Status Perbaikan (Admin)
```mermaid
sequenceDiagram
    actor A as Admin Kampus
    participant UI as Halaman Web
    participant BE as Server (Backend)
    participant DB as Database

    A->>UI: Buka daftar laporan masuk
    UI->>BE: GET /admin/laporan
    BE->>DB: SELECT semua laporan
    DB-->>BE: Daftar laporan
    BE-->>UI: Data laporan
    A->>UI: Pilih laporan, ubah status & catatan
    UI->>BE: PUT /admin/laporan/{id}/status
    BE->>DB: UPDATE status, catatan
    DB-->>BE: OK
    BE-->>UI: Berhasil
    UI-->>A: "Status diperbarui"
```
