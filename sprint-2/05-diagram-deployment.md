# 5. Diagram Deployment

```mermaid
flowchart LR
    subgraph CLIENT["Perangkat Pengguna"]
        B1["Browser<br/>(Mahasiswa)"]
        B2["Browser<br/>(Admin Kampus)"]
    end

    subgraph SERVER["Web Server"]
        FE["Frontend<br/>HTML / CSS / JS"]
        BE["Backend / API<br/>(Aplikasi Web)"]
        FS[("Penyimpanan Foto<br/>/uploads")]
    end

    subgraph DBS["Database Server"]
        DB[("Database<br/>users, laporan")]
    end

    B1 -- "HTTPS" --> FE
    B2 -- "HTTPS" --> FE
    FE --> BE
    BE -- "SQL" --> DB
    BE --> FS
```

## Catatan
| Komponen | Keterangan (silakan sesuaikan dengan teknologi yang dipakai) |
|---|---|
| Client | Browser modern, desktop atau mobile |
| Web Server | Contoh: Apache/Nginx + PHP, atau Node.js |
| Database | Contoh: MySQL/MariaDB |
| Protokol | HTTPS (klien → server), SQL (server → database) |
