# 2. Diagram Use Case

```mermaid
flowchart LR
    M(["👤 Mahasiswa"])
    A(["👤 Admin Kampus"])

    subgraph SYS["Sistem LaporKampus"]
        UC1([Login])
        UC2([Kirim Laporan Kerusakan])
        UC3([Cek Status Laporan])
        UC4([Update Status Perbaikan])
    end

    M --- UC1
    M --- UC2
    M --- UC3
    A --- UC1
    A --- UC4

    UC2 -.->|include| UC1
    UC3 -.->|include| UC1
    UC4 -.->|include| UC1
```

## Deskripsi Use Case
| ID | Use Case | Aktor | Deskripsi |
|---|---|---|---|
| UC-01 | Login | Mahasiswa, Admin | Masuk ke sistem sesuai peran |
| UC-02 | Kirim Laporan Kerusakan | Mahasiswa | Mengisi form laporan fasilitas rusak |
| UC-03 | Cek Status Laporan | Mahasiswa | Melihat daftar laporan sendiri dan statusnya |
| UC-04 | Update Status Perbaikan | Admin | Mengubah status laporan (Menunggu → Diproses → Selesai) |

## Skenario Singkat
**UC-02 Kirim Laporan**
- *Prasyarat:* Mahasiswa sudah login.
- *Alur utama:* Buka form → isi lokasi, fasilitas, deskripsi → kirim → sistem menyimpan dengan status "Menunggu".
- *Alur alternatif:* Data wajib kosong → sistem menampilkan pesan kesalahan.

**UC-04 Update Status**
- *Prasyarat:* Admin sudah login.
- *Alur utama:* Pilih laporan → ubah status + catatan → simpan → sistem memperbarui database.
