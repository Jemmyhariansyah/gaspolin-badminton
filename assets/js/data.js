/* =========================================================
   DATA WEBSITE MABAR GASPOLIN BADMINTON
   ---------------------------------------------------------
   Semua isi website yang sering berubah ada di file ini.
   Admin cukup edit file ini lalu upload ulang ke GitHub.

   Gambar: field `image` (opsional) di jadwal/berita.
   - Kosongkan ("")  -> otomatis pakai ilustrasi lapangan.
   - Isi path foto, mis. "assets/img/mabar-rabu.jpg" -> pakai foto.
   ========================================================= */

const CONFIG = {
  brand: "Gaspolin Badminton",
  // Nomor WhatsApp admin (format internasional tanpa +). GANTI dengan nomor asli.
  whatsapp: "6281234567890",
  // Link undangan grup WhatsApp komunitas. Kosongkan = tombol chat admin.
  whatsappGroup: "",
  // Info rekening default (dipakai kalau jadwal tidak punya kolom "rekening" sendiri)
  payment: "",
  // Akun media sosial (kosongkan jika tidak ada)
  instagram: "",
  tiktok: "",
  youtube: "",
  // URL Web App Google Apps Script (berakhiran /exec). Lihat README.
  // Kosongkan = pendaftaran dikirim lewat WhatsApp saja.
  sheetUrl: "https://script.google.com/macros/s/AKfycbzLXXYI5jx4AAOxXtyhAu1vM_HzoKft2FSyUTPnuuN-dxZ0YnEgEW-ebzvenHJBxDrc/exec",
  // Link video highlight (YouTube, dll). Kosongkan jika belum ada.
  highlightVideo: "",
  // Angka di hero (silakan sesuaikan)
  stats: { members: "250+", sessionsPerWeek: "3x", since: "2023" },
};

/* ---------------------------------------------------------
   GOR LANGGANAN GASPOLIN
   mapsQuery (opsional): teks/koordinat untuk Google Maps,
   mis. "-6.2441,106.8007" supaya titik peta presisi.
   --------------------------------------------------------- */
const VENUES = [
  { id: 1, name: "GOR Bulungan", city: "Jakarta Selatan", address: "Jl. Bulungan, Kebayoran Baru, Jakarta Selatan", courts: 3, facilities: ["Parkir luas", "Musala", "Kantin", "Shower"] },
  { id: 2, name: "GOR Tebet", city: "Jakarta Selatan", address: "Tebet, Jakarta Selatan", courts: 2, facilities: ["Parkir", "Toilet", "Kantin"] },
  { id: 3, name: "GOR Cempaka Putih", city: "Jakarta Pusat", address: "Cempaka Putih, Jakarta Pusat", courts: 4, facilities: ["Parkir", "Kantin", "Toilet", "Tribun"] },
];

/* ---------------------------------------------------------
   SESI RUTIN (template)
   Isi detail yang sama setiap minggu cukup sekali di sini.
   Dipakai juga untuk bagian "Jadwal Rutin" di beranda.
   --------------------------------------------------------- */
const SESSIONS = {
  rabu: {
    day: "Rabu",
    type: "Mabar",
    level: "Menengah",
    venueId: 1,
    title: "Mabar Rabu Malam",
    start: "19:00",
    end: "22:00",
    quota: 16,
    price: 40000,
    priceUnit: "/orang",
    coordinator: "Rizal",
    score: "21 x 1 game",
    description: ["Sesi andalan Gaspolin di tengah minggu. Level menengah: sudah paham aturan, bisa servis dan rally dengan konsisten.", "Main ganda putra, putri, dan campuran. Antrean game pakai papan giliran supaya semua kebagian main."],
    includes: ["Sewa 3 lapangan", "Shuttlecock JP Gold", "Air mineral 1 botol"],
  },
  jumat: {
    day: "Jumat",
    type: "Mabar",
    level: "Mahir",
    venueId: 2,
    title: "Mabar Jumat Smash",
    start: "20:00",
    end: "23:00",
    quota: 12,
    price: 50000,
    priceUnit: "/orang",
    coordinator: "Kevin",
    score: "21 x 1 game",
    description: ["Sesi tempo cepat untuk member level mahir yang mau keringetan serius di akhir minggu kerja.", "Sistem winner stays: pemenang tetap di lapangan, maksimal 2 game berturut-turut."],
    includes: ["Sewa 2 lapangan", "Shuttlecock JP Gold", "Air mineral 1 botol"],
  },
  minggu: {
    day: "Minggu",
    type: "Mabar",
    level: "Pemula",
    venueId: 3,
    title: "Mabar Minggu Pagi",
    start: "07:00",
    end: "10:00",
    quota: 20,
    price: 30000,
    priceUnit: "/orang",
    coordinator: "Dewi",
    score: "21 x 1 game",
    description: ["Sesi santai ramah pemula. Cocok untuk yang baru mulai, lama tidak main, atau mau ajak teman pertama kali ikut mabar.", "Pasangan dirotasi tiap game, dan ada member senior yang siap bantu kasih tips."],
    includes: ["Sewa 4 lapangan", "Shuttlecock standar", "Air mineral 1 botol"],
  },
};

/* ---------------------------------------------------------
   JADWAL MABAR
   Tambah jadwal baru: salin satu baris, ganti `id` (harus unik,
   dipakai sebagai "ID Mabar" di Google Sheet) dan `dateISO`.
   - dateISO : tanggal YYYY-MM-DD (jam ikut template, WIB)
   - filled  : peserta yang daftar langsung ke admin (di luar website).
               Jumlah dari Google Sheet otomatis ditambahkan.
   Field apa pun dari template bisa ditimpa, mis. quota: 20.
   --------------------------------------------------------- */
const EVENTS = [
  { id: 1, ...SESSIONS.rabu, dateISO: "2026-12-09", filled: 5 },
  { id: 2, ...SESSIONS.jumat, dateISO: "2026-12-11", filled: 7 },
  { id: 3, ...SESSIONS.minggu, dateISO: "2026-12-13", filled: 9 },
  { id: 4, ...SESSIONS.rabu, dateISO: "2026-12-16", filled: 2 },
  { id: 5, ...SESSIONS.jumat, dateISO: "2026-12-18", filled: 4 },
  { id: 6, ...SESSIONS.minggu, dateISO: "2026-12-20", filled: 3 },
  {
    id: 7,
    type: "Turnamen",
    level: "Semua Level",
    venueId: 1,
    title: "Gaspolin Cup Akhir Tahun",
    dateISO: "2026-12-26",
    endDateISO: "2026-12-27",
    start: "08:00",
    end: "17:00",
    filled: 14,
    quota: 32,
    price: 150000,
    priceUnit: "/tim",
    coordinator: "Panitia Gaspolin Cup",
    score: "21 x 3 (rally point)",
    description: [
      "Turnamen internal penutup tahun khusus member Gaspolin. Kategori ganda putra, ganda putri, dan ganda campuran, dibagi kelas Pemula, Menengah, dan Mahir.",
      "Medali untuk juara, doorprize, dan kaos untuk semua peserta. Tulis nama pasangan di kolom catatan saat mendaftar.",
    ],
    includes: ["Shuttlecock turnamen", "Wasit & panitia", "Medali juara", "Kaos peserta", "Makan siang"],
    rules: ["Satu pendaftaran = satu tim (2 orang). Tulis nama pasangan di kolom catatan.", "Kelas ditentukan panitia berdasarkan level main di sesi rutin supaya adil.", "Technical meeting online H-3 lewat grup WhatsApp peserta."],
  },
  { id: 8, ...SESSIONS.minggu, title: "Mabar Pembuka Tahun", dateISO: "2027-01-03", filled: 1 },
];

/* Event yang ditampilkan di banner promo beranda (isi id, atau null untuk menyembunyikan) */
const FEATURED_EVENT_ID = 7;

/* Peraturan standar (dipakai kalau jadwal tidak punya `rules` sendiri) */
const DEFAULT_RULES = [
  "Datang 10 menit sebelum jam mulai untuk pemanasan.",
  "Wajib memakai sepatu olahraga non-marking (sol tidak meninggalkan bekas).",
  "Bawa raket sendiri. Raket pinjaman terbatas, tanyakan ke koordinator.",
  "Pembatalan paling lambat 6 jam sebelum mulai. Lewat dari itu, biaya tetap dibayar.",
  "Saling menghormati tanpa memandang level. Kita main untuk sehat dan senang-senang.",
];

const NEWS = [
  {
    id: 1,
    tag: "Tips",
    author: "Rina Kartika",
    date: "2 Des 2026",
    read: "4 menit",
    title: "Servis Pendek atau Panjang? Strategi Servis di Ganda",
    excerpt:
      "Servis adalah pukulan yang paling sering diremehkan di permainan ganda. Padahal, pilihan servis pendek atau panjang bisa menentukan siapa yang pegang kendali reli sejak pukulan pertama. Ini rangkuman sesi sharing di Mabar Rabu Malam kemarin…",
    image: "",
  },
  {
    id: 2,
    tag: "Liputan",
    author: "Bayu Saputra",
    date: "30 Nov 2026",
    read: "3 menit",
    title: "Rekap Gaspolin Cup Season 2",
    excerpt: "24 tim, dua hari, dan final ganda campuran yang dramatis sampai rubber game.",
    image: "",
  },
  {
    id: 3,
    tag: "Info",
    author: "Admin Gaspolin",
    date: "27 Nov 2026",
    read: "1 menit",
    title: "Sesi Minggu Pagi Pindah ke GOR Cempaka Putih",
    excerpt: "Mulai Desember, sesi Minggu pagi pindah ke GOR yang lebih luas dengan 4 lapangan.",
    image: "",
  },
  {
    id: 4,
    tag: "Kesehatan",
    author: "dr. Fajar Nugroho",
    date: "24 Nov 2026",
    read: "2 menit",
    title: "5 Pemanasan Wajib Sebelum Mabar",
    excerpt: "Lima gerakan singkat untuk menjaga pergelangan, lutut, dan bahu tetap aman.",
    image: "",
  },
];

/* Member teraktif bulan ini (poin dari kehadiran mabar & turnamen) */
const PLAYERS = [
  { name: "Andi Pratama", level: "Mahir", sessions: 12, winRate: 79, points: 2140 },
  { name: "Siti Rahmawati", level: "Mahir", sessions: 11, winRate: 74, points: 1985 },
  { name: "Kevin Wijaya", level: "Mahir", sessions: 11, winRate: 70, points: 1902 },
  { name: "Putri Ayu", level: "Menengah", sessions: 10, winRate: 68, points: 1750 },
  { name: "Rizky Ramadhan", level: "Menengah", sessions: 9, winRate: 64, points: 1612 },
  { name: "Maya Sari", level: "Menengah", sessions: 9, winRate: 61, points: 1540 },
  { name: "Bagas Hidayat", level: "Pemula", sessions: 8, winRate: 57, points: 1320 },
  { name: "Nadia Putri", level: "Pemula", sessions: 8, winRate: 55, points: 1205 },
];

const FAQ = [
  {
    category: "Tentang Gaspolin",
    items: [
      { q: "Apa itu Gaspolin Badminton?", a: "Gaspolin Badminton adalah komunitas mabar (main bareng) badminton yang rutin main 3 kali seminggu. Terbuka untuk semua level, dari pemula sampai mahir." },
      { q: "Harus jadi member dulu untuk ikut mabar?", a: "Tidak perlu. Siapa pun boleh ikut dengan mendaftar di jadwal yang tersedia. Kalau cocok, gabung grup WhatsApp supaya dapat info jadwal lebih dulu." },
      { q: "Saya pemula, boleh ikut?", a: "Boleh banget! Pilih sesi Minggu Pagi yang berlabel Pemula. Pasangan dirotasi supaya semua kebagian main, dan member senior siap bantu kasih tips." },
    ],
  },
  {
    category: "Pendaftaran",
    items: [
      { q: "Bagaimana cara daftar mabar?", a: "Pilih jadwal, klik “Gabung”, lalu isi nama dan nomor WhatsApp. Nama kamu langsung masuk daftar peserta dengan status Belum Lunas, lalu admin menghubungi lewat WhatsApp untuk pembayaran." },
      { q: "Apa yang perlu dibawa?", a: "Raket, sepatu badminton (non-marking), baju ganti, dan handuk. Shuttlecock dan air mineral sudah termasuk di biaya sesi." },
      { q: "Bagaimana kalau kuota sudah penuh?", a: "Hubungi admin lewat WhatsApp untuk masuk daftar tunggu. Kalau ada peserta yang batal, kamu akan dikabari lebih dulu." },
    ],
  },
  {
    category: "Pembayaran",
    items: [
      { q: "Metode pembayaran apa saja?", a: "Transfer bank, QRIS/e-wallet, atau tunai di lokasi sebelum main. Setelah dibayar, status kamu diubah admin menjadi Lunas." },
      { q: "Bagaimana jika saya batal datang?", a: "Kabari admin paling lambat 6 jam sebelum sesi dimulai supaya slot bisa diberikan ke daftar tunggu. Lewat dari itu, biaya sesi tetap dibayar." },
    ],
  },
];
