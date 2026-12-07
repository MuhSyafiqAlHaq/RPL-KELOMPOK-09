# 3. Diagram Activity

Menggunakan swimlane: Mahasiswa, Sistem, dan Admin.

```mermaid
flowchart TD
    Start([Mulai]) --> M1

    subgraph MHS["Mahasiswa"]
        M1[Buka halaman login]
        M2[Input username & password]
        M3[Isi form laporan kerusakan]
        M4[Lihat status laporan]
    end

    subgraph SIS["Sistem"]
        S1{Kredensial valid?}
        S2{Data laporan lengkap?}
        S3[(Simpan laporan<br/>status = Menunggu)]
        S4[(Perbarui status<br/>di database)]
        S5[Tampilkan status terbaru]
    end

    subgraph ADM["Admin Kampus"]
        A1[Lihat daftar laporan masuk]
        A2[Pilih laporan]
        A3[Ubah status & isi catatan]
    end

    M1 --> M2 --> S1
    S1 -- Tidak --> M2
    S1 -- Ya --> M3
    M3 --> S2
    S2 -- Tidak --> M3
    S2 -- Ya --> S3
    S3 --> A1 --> A2 --> A3 --> S4
    S4 --> S5 --> M4 --> End([Selesai])
```
