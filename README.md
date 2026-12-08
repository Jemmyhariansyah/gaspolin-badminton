# Gaspolin Badminton — Landing Page Komunitas Mabar Badminton

Landing page statis (HTML + CSS + JavaScript murni) untuk komunitas main bareng badminton.
Tidak memakai framework, build tool, atau database: cukup buka `index.html` atau upload ke GitHub Pages.

## Fitur

- **Hero + pencarian**: tab *Cari Mabar / Sewa Lapangan / Sparring*, dengan filter kota dan level.
- **Fitur komunitas**: Main Bareng, Sewa Lapangan, Sparring, Turnamen & Liga, Ranking, Klub.
- **Jadwal mabar**: carousel dengan filter level/tipe, progres kuota pemain, dan harga per orang.
- **Gabung mabar**: form di modal yang mengirim pendaftaran ke host lewat **WhatsApp** (tanpa backend).
- **Lapangan populer**: rating, harga per jam, jam buka, fasilitas, dan tombol *Cek Jadwal* (via WhatsApp).
- **Berita**: satu artikel utama dan 3 artikel terbaru.
- **FAQ**: kategori di kiri, accordion di kanan.
- **Pemain teraktif**: kartu ranking dengan statistik.
- **Banner "Jadi Host Mabar"**, newsletter, dan footer.
- Responsif (desktop, tablet, mobile), menu mobile, dan aksesibel (navigasi keyboard, `prefers-reduced-motion`).

## Struktur folder

```
gaspolin-badminton/
├── index.html
├── assets/
│   ├── css/style.css
│   ├── js/
│   │   ├── data.js      ← SEMUA konten (jadwal, lapangan, berita, pemain, FAQ, config)
│   │   └── main.js      ← logika interaksi
│   └── img/
│       ├── logo-gaspolin.png      ← logo utama (lingkaran transparan)
│       ├── favicon.png
│       ├── apple-touch-icon.png
│       └── shuttlecock.svg
└── README.md
```

## Mengubah konten

Semua konten ada di **`assets/js/data.js`**:

| Yang diubah | Bagian di `data.js` |
|---|---|
| Nomor WhatsApp admin | `CONFIG.whatsapp` (format `628xxxx`, tanpa `+`) |
| Link video highlight | `CONFIG.highlightVideo` |
| Jadwal mabar / sparring / turnamen | `EVENTS` |
| Lapangan / GOR | `VENUES` |
| Berita | `NEWS` (item pertama jadi artikel utama) |
| Ranking pemain | `PLAYERS` |
| FAQ | `FAQ` |

**Foto:** setiap jadwal, lapangan, dan berita punya field `image`. Kalau dikosongkan, otomatis muncul ilustrasi lapangan.
Untuk memakai foto asli, taruh file di `assets/img/` lalu isi, misalnya, `image: "assets/img/gor-bulungan.jpg"`.

Teks statis lainnya (judul hero, nama brand, menu, footer) ada langsung di `index.html`.

**Logo:** ganti file `assets/img/logo-gaspolin.png` (disarankan PNG persegi, latar transparan). Favicon ada di `favicon.png` dan `apple-touch-icon.png`.

## Menjalankan secara lokal

Cukup buka `index.html` di browser. Bisa juga pakai server lokal:

```bash
npx serve .
# atau
python3 -m http.server 8000
```

## Upload ke GitHub & publikasi dengan GitHub Pages

```bash
git init
git add .
git commit -m "Landing page Gaspolin Badminton"
git branch -M main
git remote add origin https://github.com/USERNAME/gaspolin-badminton.git
git push -u origin main
```

Setelah itu buka **Settings → Pages → Build and deployment**, pilih *Deploy from a branch*, branch `main`, folder `/ (root)`, lalu **Save**.
Website akan tayang di `https://USERNAME.github.io/gaspolin-badminton/`.

## Rencana berikutnya (saat sudah ada backend)

- Ganti array di `data.js` dengan `fetch()` ke API.
- Ganti alur WhatsApp di form *Gabung Mabar* dengan `POST` ke endpoint pendaftaran.
- Tambahkan login member, booking dan pembayaran lapangan, serta input skor untuk ranking.
