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
| Rekening default | `CONFIG.payment` (dipakai kalau jadwal tidak punya kolom rekening) |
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

### Menambah jadwal mabar di `data.js` (kalau tidak memakai tab Jadwal di Google Sheet)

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

**Kalau kode Apps Script diubah (termasuk saat update ke versi yang membaca tab Jadwal):** buka **Deploy → Manage deployments** → ikon pensil → *Version*: **New version** → **Deploy**. URL tetap sama.

> Catatan: baris lama yang kolom `ID Mabar`-nya kosong tidak dihitung ke mabar mana pun.

## Mengelola jadwal dari Google Sheet (tab "Jadwal")

Kalau spreadsheet punya tab bernama **Jadwal** (atau nama tab yang mengandung kata "jadwal"), website otomatis mengambil jadwal dari sana dan **mengabaikan `EVENTS` di `data.js`**. Admin cukup edit sheet, lalu website ikut berubah dalam beberapa detik setelah halaman di-refresh. Tidak perlu upload ulang ke GitHub.

Belum punya tab Jadwal? Di Apps Script, pilih fungsi **`buatTabJadwal`** di toolbar lalu klik **Run**. Tab contoh akan dibuat.

### Dua format yang didukung

**Format ke bawah** (label di kolom A, satu jadwal per kolom). Cocok kalau jadwalnya sedikit:

| A | B | C |
|---|---|---|
| judul | Mabar Badminton Rutin | Mabar Minggu Pagi |
| tanggal | Sabtu, 12 Desember 2026 | 13/12/2026 |
| jam | 19.00 - 22.00 WIB | 07.00 - 10.00 |
| lapangan | 2 Lapangan | 3 Lapangan |
| gor | GOR Badminton | GOR Tebet |
| maps | https://maps.google.com/?q=GOR+Badminton | |
| biaya | Rp 35.000 / orang | Rp 30.000 / orang |
| rekening | BCA 1234567890 a.n. Admin Mabar | BCA 1234567890 a.n. Admin Mabar |
| kuota | 16 | 20 |
| ID | 1 *(otomatis)* | 2 *(otomatis)* |

Tambah jadwal baru = isi kolom berikutnya (C, D, E, ...).

**Format ke samping** (judul kolom di baris 1, satu jadwal per baris). Cocok kalau jadwalnya banyak. Ini format yang dibuat oleh `buatTabJadwal`.

Script mendeteksi format secara otomatis.

**Kolom yang dikenali** (urutan bebas, huruf besar/kecil dan spasi diabaikan; nama lain di kurung juga dikenali):

| Kolom | Wajib? | Isi / contoh |
|---|---|---|
| **Tanggal** (Tgl, Hari/Tanggal) | ✅ | `2026-12-09`, `09/12/2026`, `9 Des 2026`, atau format tanggal Sheets |
| **Jam Mulai** & **Jam Selesai** — atau satu kolom **Jam** (Waktu) | disarankan | `19:00` / `19.00`, atau `19.00 - 22.00` di kolom Jam |
| **Judul** (Nama Mabar, Nama, Acara) | disarankan | `Mabar Rabu Malam` |
| **GOR** (Lokasi, Tempat) | disarankan | `GOR Bulungan`. Kalau namanya sama dengan di `VENUES`, alamat & fasilitas ikut terisi |
| **Level** (Tingkat) | | `Pemula`, `Menengah`, `Mahir`, `Semua Level` |
| **Kuota** (Slot, Kapasitas) | | `16` |
| **Harga** (Biaya, HTM) | | `40000`, `Rp40.000`, atau `Rp 35.000 / orang` (satuan setelah `/` ikut terbaca) |
| **Tipe** (Jenis) | | `Mabar` (default) atau `Turnamen` |
| **Sesi** | | `rabu` / `jumat` / `minggu`: kolom yang kosong diisi dari template `SESSIONS` di `data.js` |
| **Tampilkan** (Status) | | `Ya`/kosong = tampil · `Tutup`/`Penuh` = tampil tapi tidak bisa daftar · `Tidak`/`Sembunyikan`/`Batal` = disembunyikan |
| **Banner** (Unggulan) | | `Ya` = tampil di banner event spesial beranda |
| **Terisi Offline** | | jumlah peserta yang daftar langsung ke admin |
| **Lapangan** | | jumlah lapangan, mis. `2 Lapangan` |
| **Rekening** (No Rek, Pembayaran) | | mis. `BCA 1234567890 a.n. Admin Mabar`. Tampil di halaman detail dan layar sukses daftar, lengkap dengan tombol *Salin* |
| **Alamat**, **Link Maps** | | alamat, atau link Google Maps (tombol Petunjuk Jalan), atau koordinat `-6.24,106.80` |
| **Koordinator** (PIC), **Skor** (Format), **Deskripsi** (Keterangan) | | deskripsi boleh beberapa baris (Alt+Enter) |
| **Sudah Termasuk**, **Peraturan** | | pisahkan dengan baris baru atau `;` |
| **Gambar** (Foto) | | link gambar (opsional) |
| **ID** | otomatis | dibuat sendiri oleh script. **Jangan diubah** setelah ada pendaftar, karena dipakai di kolom *ID Mabar* tab pendaftaran |

Baris tanpa tanggal dilewati. Jadwal yang sudah lewat otomatis berlabel *Sudah Selesai*.

Bagian **Jadwal Rutin & Lokasi** di beranda tetap diambil dari `SESSIONS` dan `VENUES` di `data.js`, karena jarang berubah.

> Jadwal disimpan sementara di browser pengunjung, jadi kunjungan berikutnya langsung tampil lalu diperbarui di belakang layar. Kalau Google Sheet sedang tidak bisa diakses dan belum ada simpanan, website memakai `EVENTS` di `data.js` sebagai cadangan.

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

- Pembayaran online (QRIS/payment gateway) yang otomatis mengubah status menjadi Lunas.
- Login member, booking lapangan, serta input skor untuk ranking.
