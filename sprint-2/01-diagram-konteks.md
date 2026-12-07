# 1. Diagram Konteks

Sistem dipandang sebagai satu proses utama yang berinteraksi dengan dua entitas eksternal.

```mermaid
flowchart LR
    M["Mahasiswa"]
    A["Admin Kampus"]
    S(("Sistem<br/>LaporKampus"))

    M -- "Data login,<br/>laporan kerusakan" --> S
    S -- "Hasil login,<br/>status laporan" --> M

    A -- "Data login,<br/>update status & catatan" --> S
    S -- "Daftar & detail<br/>laporan masuk" --> A
```

## Aliran Data
| Dari | Ke | Data |
|---|---|---|
| Mahasiswa | Sistem | Username/password, lokasi, nama fasilitas, deskripsi, foto (opsional) |
| Sistem | Mahasiswa | Hasil login, daftar laporan dan status |
| Admin | Sistem | Username/password, status baru, catatan perbaikan |
| Sistem | Admin | Daftar laporan masuk, detail laporan |
