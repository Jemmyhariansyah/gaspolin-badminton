/* =========================================================
   DATA STATIS Gaspolin Badminton
   ---------------------------------------------------------
   Semua konten dinamis ada di file ini. Untuk mengubah isi
   website cukup edit array di bawah. Nanti kalau sudah ada
   backend/database, ganti isi array ini dengan hasil fetch API.

   Gambar: setiap item punya field `image` (opsional).
   - Kosongkan ("") -> otomatis pakai ilustrasi lapangan.
   - Isi path foto, mis. "assets/img/mabar-1.jpg" -> pakai foto.
   ========================================================= */

const CONFIG = {
  brand: "Gaspolin Badminton",
  // Nomor WhatsApp admin/host (format internasional tanpa +). GANTI dengan nomor asli.
  whatsapp: "6281234567890",
  // Link video highlight (YouTube, dll). Kosongkan jika belum ada.
  highlightVideo: ""
};

const EVENTS = [
  {
    id: 1, type: "Mabar", level: "Pemula",
    title: "Mabar Santai Rabu Malam",
    venue: "GOR Bulungan", city: "Jakarta Selatan",
    date: "Rab, 9 Des 2026", time: "19.00 – 22.00",
    filled: 9, quota: 12, price: 35000, priceUnit: "/orang",
    host: "Klub Rajawali", image: ""
  },
  {
    id: 2, type: "Mabar", level: "Menengah",
    title: "Mabar Kamis Ceria",
    venue: "GOR Cempaka Putih", city: "Jakarta Pusat",
    date: "Kam, 10 Des 2026", time: "18.30 – 21.30",
    filled: 10, quota: 16, price: 40000, priceUnit: "/orang",
    host: "PB Merpati", image: ""
  },
  {
    id: 3, type: "Sparring", level: "Mahir",
    title: "Sparring Antar Klub",
    venue: "Sport Center Kelapa Gading", city: "Jakarta Utara",
    date: "Sab, 12 Des 2026", time: "08.00 – 12.00",
    filled: 6, quota: 8, price: 60000, priceUnit: "/orang",
    host: "Smash Kings", image: ""
  },
  {
    id: 4, type: "Mabar", level: "Pemula",
    title: "Mabar Pagi Minggu",
    venue: "GOR Pajajaran", city: "Bogor",
    date: "Min, 13 Des 2026", time: "07.00 – 10.00",
    filled: 14, quota: 20, price: 30000, priceUnit: "/orang",
    host: "Bogor Shuttlers", image: ""
  },
  {
    id: 5, type: "Mabar", level: "Menengah",
    title: "Mabar Ladies Night",
    venue: "Arena Badminton BSD", city: "Tangerang Selatan",
    date: "Sel, 15 Des 2026", time: "19.00 – 21.00",
    filled: 5, quota: 10, price: 45000, priceUnit: "/orang",
    host: "Srikandi BC", image: ""
  },
  {
    id: 6, type: "Mabar", level: "Mahir",
    title: "Mabar Smash Keras",
    venue: "GOR Tebet", city: "Jakarta Selatan",
    date: "Jum, 18 Des 2026", time: "20.00 – 23.00",
    filled: 11, quota: 12, price: 50000, priceUnit: "/orang",
    host: "Klub Rajawali", image: ""
  },
  {
    id: 7, type: "Turnamen", level: "Semua Level",
    title: "Gaspolin Cup Akhir Tahun",
    venue: "GOR Bulungan", city: "Jakarta Selatan",
    date: "26–27 Des 2026", time: "08.00 – selesai",
    filled: 32, quota: 48, price: 150000, priceUnit: "/tim",
    host: "Panitia Gaspolin", image: ""
  },
  {
    id: 8, type: "Mabar", level: "Pemula",
    title: "Mabar Pembuka Tahun",
    venue: "GOR Cempaka Putih", city: "Jakarta Pusat",
    date: "Sab, 2 Jan 2027", time: "08.00 – 11.00",
    filled: 3, quota: 16, price: 35000, priceUnit: "/orang",
    host: "PB Merpati", image: ""
  }
];

const VENUES = [
  { id: 1, name: "GOR Bulungan", city: "Jakarta Selatan", rating: 4.8, reviews: 312, price: 90000, courts: 6, open: "06.00 – 23.00", facilities: ["Parkir", "Musala", "Kantin", "Shower"], image: "" },
  { id: 2, name: "GOR Cempaka Putih", city: "Jakarta Pusat", rating: 4.6, reviews: 208, price: 75000, courts: 4, open: "07.00 – 22.00", facilities: ["Parkir", "Kantin", "Toilet"], image: "" },
  { id: 3, name: "Sport Center Kelapa Gading", city: "Jakarta Utara", rating: 4.9, reviews: 421, price: 120000, courts: 8, open: "06.00 – 24.00", facilities: ["AC", "Parkir", "Shower", "Pro Shop"], image: "" },
  { id: 4, name: "Arena Badminton BSD", city: "Tangerang Selatan", rating: 4.7, reviews: 167, price: 100000, courts: 5, open: "06.00 – 23.00", facilities: ["AC", "Parkir", "Kafe"], image: "" },
  { id: 5, name: "GOR Pajajaran", city: "Bogor", rating: 4.5, reviews: 98, price: 60000, courts: 4, open: "06.00 – 22.00", facilities: ["Parkir", "Musala", "Kantin"], image: "" },
  { id: 6, name: "GOR Tebet", city: "Jakarta Selatan", rating: 4.6, reviews: 254, price: 85000, courts: 5, open: "07.00 – 23.00", facilities: ["Parkir", "Toilet", "Kantin"], image: "" }
];

const NEWS = [
  {
    id: 1, tag: "Tips", author: "Rina Kartika", date: "2 Des 2026", read: "4 menit",
    title: "Servis Pendek atau Panjang? Strategi Servis di Ganda",
    excerpt: "Servis adalah pukulan yang paling sering diremehkan di permainan ganda. Padahal, pilihan servis pendek atau panjang bisa menentukan siapa yang pegang kendali reli sejak pukulan pertama. Ini cara membacanya…",
    image: ""
  },
  {
    id: 2, tag: "Liputan", author: "Bayu Saputra", date: "30 Nov 2026", read: "3 menit",
    title: "Rekap Gaspolin Cup Season 2",
    excerpt: "48 tim, dua hari, dan final ganda campuran yang dramatis sampai rubber game.",
    image: ""
  },
  {
    id: 3, tag: "Kesehatan", author: "dr. Fajar Nugroho", date: "27 Nov 2026", read: "2 menit",
    title: "5 Pemanasan Wajib Sebelum Mabar",
    excerpt: "Lima gerakan singkat untuk menjaga pergelangan, lutut, dan bahu tetap aman.",
    image: ""
  },
  {
    id: 4, tag: "Komunitas", author: "Dewi Lestari", date: "24 Nov 2026", read: "2 menit",
    title: "Mabar Ladies Night Hadir Tiap Selasa",
    excerpt: "Sesi rutin khusus perempuan di BSD, terbuka untuk pemula sampai menengah.",
    image: ""
  }
];

const PLAYERS = [
  { name: "Andi Pratama", city: "Jakarta Selatan", level: "Mahir", matches: 48, winRate: 79, points: 2140 },
  { name: "Siti Rahmawati", city: "Tangerang Selatan", level: "Mahir", matches: 41, winRate: 74, points: 1985 },
  { name: "Kevin Wijaya", city: "Jakarta Utara", level: "Mahir", matches: 44, winRate: 70, points: 1902 },
  { name: "Putri Ayu", city: "Jakarta Pusat", level: "Menengah", matches: 39, winRate: 68, points: 1750 },
  { name: "Rizky Ramadhan", city: "Bogor", level: "Menengah", matches: 36, winRate: 64, points: 1612 },
  { name: "Maya Sari", city: "Jakarta Selatan", level: "Menengah", matches: 33, winRate: 61, points: 1540 },
  { name: "Bagas Hidayat", city: "Jakarta Pusat", level: "Pemula", matches: 30, winRate: 57, points: 1320 },
  { name: "Nadia Putri", city: "Bogor", level: "Pemula", matches: 27, winRate: 55, points: 1205 }
];

const FAQ = [
  {
    category: "Tentang Gaspolin",
    items: [
      { q: "Apa itu Gaspolin Badminton?", a: "Gaspolin Badminton adalah komunitas mabar (main bareng) badminton. Kami mempertemukan pemain yang ingin main rutin, host yang punya jadwal lapangan, dan klub yang mencari lawan sparring." },
      { q: "Apakah gratis untuk bergabung?", a: "Gabung komunitas gratis. Kamu hanya membayar biaya sesi mabar (patungan lapangan dan kok) sesuai harga yang tertera di setiap jadwal." },
      { q: "Di kota mana saja Gaspolin ada?", a: "Saat ini paling aktif di Jabodetabek, dengan host komunitas di lebih dari 40 kota. Kota baru terus bertambah setiap bulan." }
    ]
  },
  {
    category: "Main Bareng",
    items: [
      { q: "Saya pemula, boleh ikut mabar?", a: "Boleh banget! Pilih jadwal berlabel Pemula. Host akan mengatur rotasi pasangan supaya semua pemain kebagian main dengan seimbang." },
      { q: "Bagaimana cara mendaftar sesi mabar?", a: "Klik tombol “Gabung Mabar” di jadwal yang kamu mau, isi nama dan nomor WhatsApp, lalu pesan pendaftaran akan terkirim langsung ke host." },
      { q: "Apa yang perlu dibawa?", a: "Raket, sepatu badminton (non-marking), dan air minum. Kok biasanya sudah disediakan host dan termasuk di biaya sesi." }
    ]
  },
  {
    category: "Sewa Lapangan",
    items: [
      { q: "Bagaimana cara sewa lapangan?", a: "Pilih GOR di bagian Lapangan Populer, lalu klik “Cek Jadwal”. Untuk sementara pemesanan dilakukan lewat WhatsApp admin." },
      { q: "Apakah harga sudah termasuk kok?", a: "Harga sewa lapangan per jam belum termasuk kok, kecuali disebutkan lain oleh pengelola GOR." },
      { q: "Saya pemilik GOR, bisa didaftarkan?", a: "Bisa. Hubungi kami lewat formulir Gabung Komunitas atau WhatsApp, tim kami akan membantu proses pendaftaran." }
    ]
  },
  {
    category: "Pembayaran",
    items: [
      { q: "Metode pembayaran apa saja?", a: "Saat ini pembayaran dilakukan langsung ke host: transfer bank, e-wallet, atau tunai di lokasi." },
      { q: "Bagaimana jika saya batal datang?", a: "Kabari host paling lambat 6 jam sebelum sesi dimulai. Kebijakan pengembalian dana mengikuti aturan masing-masing host." }
    ]
  }
];
