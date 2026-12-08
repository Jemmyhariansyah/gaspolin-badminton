# Gaspolin Badminton — Website Mabar Komunitas

Website statis (HTML + CSS + JavaScript murni) khusus untuk mabar (main bareng) badminton komunitas **Gaspolin**.
Tidak memakai framework, build tool, atau database. Cukup upload ke GitHub Pages.
Pendaftaran mabar bisa disimpan langsung ke **Google Sheet** lewat Google Apps Script (gratis, tanpa server).

## Isi website

**Beranda (`index.html`)**
- **Hero**: ajakan main, tombol *Lihat Jadwal* dan *Gabung Grup WA*, kartu **mabar terdekat** dengan sisa slot, dan angka statistik komunitas.
- **Kenapa Gaspolin**: 4 keunggulan komunitas.
- **Jadwal Mabar Terdekat**: carousel dengan filter Pemula / Menengah / Mahir / Event Spesial.
- **Cara Gabung**: 4 langkah dari pilih jadwal sampai datang main.
- **Jadwal Rutin & Lokasi**: sesi tetap mingguan (Rabu, Jumat, Minggu) beserta GOR, fasilitas, harga, petunjuk jalan, dan link ke jadwal terdekat.
- **Banner Event Spesial** (mis. Gaspolin Cup), **Member Teraktif**, **Kabar Gaspolin**, **FAQ**, dan ajakan **gabung grup WhatsApp**.

**Detail mabar (`mabar.html?id=1`)**: hitung mundur, kartu harga yang menempel saat scroll, Tentang, Sudah Termasuk, Peraturan, daftar peserta, peta Google Maps, petunjuk jalan, tambah ke Google Calendar, bagikan, dan jadwal lainnya. Di HP ada bar *Gabung* di bawah layar.

**Pendaftaran**: data masuk ke Google Sheet (status otomatis *Belum Lunas*), dengan cek nomor ganda dan cek kuota. Kalau Sheet belum terhubung, pendaftaran dikirim lewat WhatsApp ke admin.

Responsif (desktop, tablet, HP) dan aksesibel (navigasi keyboard, `prefers-reduced-motion`).

## Struktur folder

```
gaspolin-badminton/
├── index.html               ← beranda
├── mabar.html               ← halaman detail mabar (mabar.html?id=1)
├── google-apps-script/
│   └── Code.gs              ← kode penghubung Google Sheet (ditempel di Apps Script)
├── assets/
│   ├── css/style.css
│   ├── js/
│   │   ├── data.js      ← SEMUA konten (jadwal, lapangan, berita, pemain, FAQ, config)
│   │   ├── common.js    ← fungsi bersama: kartu jadwal, modal Gabung, koneksi Google Sheet
│   │   ├── main.js      ← interaksi beranda
│   │   └── mabar.js     ← halaman detail mabar
│   └── img/
│       ├── logo-gaspolin.png      ← logo utama (lingkaran transparan)
│       ├── favicon.png
│       ├── apple-touch-icon.png
│       └── shuttlecock.svg
└── README.md
```

## Mengubah konten

Semua konten yang sering berubah ada di **`assets/js/data.js`**:

| Yang diubah | Bagian di `data.js` |
|---|---|
| Nomor WhatsApp admin | `CONFIG.whatsapp` (format `628xxxx`, tanpa `+`) |
| Link grup WhatsApp | `CONFIG.whatsappGroup` (kosong = tombol chat admin) |
| Instagram / TikTok / YouTube | `CONFIG.instagram`, `CONFIG.tiktok`, `CONFIG.youtube` (kosong = ikon disembunyikan) |
| Angka di hero | `CONFIG.stats` |
| URL Google Sheet (Apps Script) | `CONFIG.sheetUrl` |
| GOR langganan | `VENUES` |
| Sesi rutin mingguan (hari, jam, level, harga, kuota, deskripsi) | `SESSIONS` |
| Jadwal mabar per tanggal | `EVENTS` |
| Event yang tampil di banner | `FEATURED_EVENT_ID` |
| Peraturan standar | `DEFAULT_RULES` |
| Kabar / berita | `NEWS` (item pertama jadi artikel utama) |
| Member teraktif | `PLAYERS` |
| FAQ | `FAQ` |

### Menambah jadwal mabar minggu depan

Detail sesi rutin cukup ditulis sekali di `SESSIONS`. Untuk jadwal baru, salin satu baris di `EVENTS` lalu ganti `id` dan tanggalnya:

```js
{ id: 9, ...SESSIONS.rabu, dateISO: "2027-01-06", filled: 0 },
```

- `id` harus **unik** dan jangan diubah setelah ada pendaftar, karena dipakai sebagai *ID Mabar* di Google Sheet.
- Field apa pun bisa ditimpa, misalnya `quota: 20` atau `title: "Mabar Spesial Imlek"`.
- Jadwal yang sudah lewat otomatis berlabel *Sudah Selesai* dan pindah ke paling belakang.

**Foto:** setiap jadwal, lapangan, dan berita punya field `image`. Kalau dikosongkan, otomatis muncul ilustrasi lapangan.
Untuk memakai foto asli, taruh file di `assets/img/` lalu isi, misalnya, `image: "assets/img/gor-bulungan.jpg"`.

Teks statis lainnya (judul hero, Kenapa Gaspolin, Cara Gabung, menu, footer) ada langsung di `index.html`.

**Logo:** ganti file `assets/img/logo-gaspolin.png` (disarankan PNG persegi, latar transparan). Favicon ada di `favicon.png` dan `apple-touch-icon.png`.

## Menghubungkan ke Google Sheet

Pendaftaran dari tombol **Gabung** akan masuk ke spreadsheet dengan kolom:

`Timestamp | Nama | No WA | Level | Status | Catatan | ID Mabar | Mabar | Jadwal`

Kolom dicocokkan berdasarkan **nama header di baris 1**. Kalau sheet kamu baru punya 6 kolom pertama, kolom `ID Mabar`, `Mabar`, dan `Jadwal` akan ditambahkan otomatis di sebelah kanan saat pendaftaran pertama masuk.

1. Buka spreadsheet → menu **Extensions → Apps Script**.
2. Hapus isi `Code.gs` bawaan, lalu tempel seluruh isi file `google-apps-script/Code.gs`. Kalau nama tab sheet bukan `Sheet1`, ubah `SHEET_NAME` di baris atas (kalau tidak ditemukan, script otomatis memakai tab pertama). Klik **Save**.
3. Klik **Deploy → New deployment** → ikon gerigi → **Web app**.
   - *Execute as*: **Me**
   - *Who has access*: **Anyone**
4. Klik **Deploy**, lalu **Authorize access**. Pilih akun Google kamu. Kalau muncul peringatan *Google hasn't verified this app*, klik **Advanced → Go to … (unsafe)**. Ini normal untuk script buatan sendiri.
5. Salin **Web app URL** (berakhiran `/exec`), lalu tempel ke `assets/js/data.js`:
   ```js
   sheetUrl: "https://script.google.com/macros/s/XXXXXXXX/exec",
   ```
6. Upload ulang `data.js` ke GitHub. Selesai: coba daftar di salah satu mabar, baris baru akan muncul di sheet.

**Cara kerja kuota:** angka peserta = `filled` di `data.js` (peserta yang daftar langsung ke admin) + jumlah baris di sheet untuk `ID Mabar` tersebut. Baris dengan Status **Batal** tidak dihitung. Ubah Status menjadi **Lunas** setelah peserta membayar.

**Privasi:** halaman web hanya menampilkan nama pendek peserta (mis. "Lin D."). Nomor WhatsApp tidak pernah dikirim ke website. Spreadsheet tetap privat, tidak perlu dibagikan ke publik.

**Kalau kode Apps Script diubah:** buka **Deploy → Manage deployments** → ikon pensil → *Version*: **New version** → **Deploy**. URL tetap sama.

> Catatan: baris lama yang kolom `ID Mabar`-nya kosong tidak dihitung ke mabar mana pun.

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

- Ambil daftar jadwal mabar dari sheet/API juga (sekarang masih di `data.js`).
- Pembayaran online (QRIS/payment gateway) yang otomatis mengubah status menjadi Lunas.
- Login member, booking lapangan, serta input skor untuk ranking.
