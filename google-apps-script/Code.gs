/**
 * =========================================================
 *  Gaspolin Badminton — Penghubung Website ↔ Google Sheet
 * =========================================================
 *  Spreadsheet berisi 2 tab:
 *   1. Tab PENDAFTARAN  (default "Sheet1")  -> diisi otomatis saat orang klik Gabung
 *   2. Tab JADWAL       (default "Jadwal")  -> diisi admin, tampil di website
 *      Boleh format KE BAWAH (label di kolom A, 1 jadwal per kolom B, C, D...)
 *      atau KE SAMPING (judul kolom di baris 1, 1 jadwal per baris).
 *
 *  Cara pasang (detail ada di README.md):
 *  1. Spreadsheet → Extensions → Apps Script.
 *  2. Hapus isi Code.gs bawaan, tempel SELURUH file ini, Save.
 *  3. (Opsional) Kalau belum punya tab Jadwal: pilih fungsi "buatTabJadwal"
 *     di toolbar lalu klik Run. Tab Jadwal + contoh isinya akan dibuat.
 *  4. Deploy → New deployment → Web app
 *       Execute as: Me   |   Who has access: Anyone
 *  5. Salin "Web app URL" (/exec) ke CONFIG.sheetUrl di assets/js/data.js.
 *
 *  Setiap kali kode ini diubah: Deploy → Manage deployments →
 *  ikon pensil → Version: New version → Deploy (URL tetap sama).
 * =========================================================
 */

/* ---------- Pengaturan ---------- */
const SHEET_NAME = 'Sheet1';          // tab pendaftaran
const JADWAL_SHEET_NAME = 'Jadwal';   // tab jadwal
const DEFAULT_STATUS = 'Belum Lunas';
const TIMEZONE = 'Asia/Jakarta';

/* ---------- Kolom tab PENDAFTARAN ---------- */
const COL = {
  timestamp: 'Timestamp',
  nama: 'Nama',
  wa: 'No WA',
  level: 'Level',
  status: 'Status',
  catatan: 'Catatan',
  eventId: 'ID Mabar',
  eventTitle: 'Mabar',
  jadwal: 'Jadwal'
};
const REQUIRED_HEADERS = Object.values(COL);

/* ---------- Kolom tab JADWAL ----------
   Dicocokkan berdasarkan nama header (huruf besar/kecil, spasi, dan
   tanda baca diabaikan). Nama di kiri = nama yang dibuat oleh buatTabJadwal. */
const JADWAL_COLUMNS = [
  { key: 'id',          header: 'ID',             alias: ['id', 'idmabar', 'kode', 'no', 'nomor'] },
  { key: 'session',     header: 'Sesi',           alias: ['sesi', 'template', 'sesirutin'] },
  { key: 'title',       header: 'Judul',          alias: ['judul', 'namamabar', 'nama', 'mabar', 'namaacara', 'acara', 'event', 'namaevent', 'kegiatan'] },
  { key: 'type',        header: 'Tipe',           alias: ['tipe', 'jenis', 'kategori', 'type'] },
  { key: 'level',       header: 'Level',          alias: ['level', 'tingkat', 'levelpemain'] },
  { key: 'date',        header: 'Tanggal',        alias: ['tanggal', 'tgl', 'date', 'tanggalmulai', 'haritanggal', 'haritgl'] },
  { key: 'endDate',     header: 'Tanggal Selesai',alias: ['tanggalselesai', 'tglselesai', 'sampaitanggal', 'tanggalakhir'] },
  { key: 'time',        header: 'Jam',            alias: ['jam', 'waktu', 'pukul'] },
  { key: 'start',       header: 'Jam Mulai',      alias: ['jammulai', 'mulai', 'start', 'waktumulai'] },
  { key: 'end',         header: 'Jam Selesai',    alias: ['jamselesai', 'selesai', 'end', 'waktuselesai'] },
  { key: 'venue',       header: 'GOR',            alias: ['gor', 'lokasi', 'tempat', 'venue', 'namagor', 'namatempat'] },
  { key: 'courts',      header: 'Lapangan',       alias: ['lapangan', 'jumlahlapangan', 'jmllapangan', 'court', 'courts'] },
  { key: 'address',     header: 'Alamat',         alias: ['alamat', 'alamatgor', 'address'] },
  { key: 'maps',        header: 'Link Maps',      alias: ['linkmaps', 'maps', 'googlemaps', 'koordinat', 'titikpeta', 'peta'] },
  { key: 'quota',       header: 'Kuota',          alias: ['kuota', 'slot', 'maks', 'maksimal', 'kapasitas', 'kuotapeserta', 'jumlahslot'] },
  { key: 'price',       header: 'Harga',          alias: ['harga', 'biaya', 'htm', 'iuran', 'hargaorang', 'hargaperorang'] },
  { key: 'priceUnit',   header: 'Satuan Harga',   alias: ['satuanharga', 'satuan', 'per'] },
  { key: 'payment',     header: 'Rekening',       alias: ['rekening', 'norekening', 'nomorrekening', 'norek', 'rekeningpembayaran', 'pembayaran', 'bank', 'transfer', 'infopembayaran'] },
  { key: 'filled',      header: 'Terisi Offline', alias: ['terisioffline', 'offline', 'pesertaoffline', 'daftaroffline', 'pesertaluar'] },
  { key: 'coordinator', header: 'Koordinator',    alias: ['koordinator', 'pic', 'host', 'penanggungjawab', 'admin'] },
  { key: 'score',       header: 'Skor',           alias: ['skor', 'format', 'sistemskor', 'formatskor'] },
  { key: 'description', header: 'Deskripsi',      alias: ['deskripsi', 'keterangan', 'tentang', 'info', 'catatan'] },
  { key: 'includes',    header: 'Sudah Termasuk', alias: ['sudahtermasuk', 'termasuk', 'fasilitas', 'include'] },
  { key: 'rules',       header: 'Peraturan',      alias: ['peraturan', 'aturan', 'rules'] },
  { key: 'image',       header: 'Gambar',         alias: ['gambar', 'foto', 'image', 'linkgambar', 'linkfoto'] },
  { key: 'featured',    header: 'Banner',         alias: ['banner', 'unggulan', 'tampilkandibanner', 'highlight'] },
  { key: 'visible',     header: 'Tampilkan',      alias: ['tampilkan', 'tampil', 'status', 'aktif', 'publish', 'statusjadwal'] }
];

/* =========================================================
   POST: simpan pendaftaran
   ========================================================= */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
  } catch (err) {
    return json({ ok: false, message: 'Server sedang sibuk, coba lagi sebentar.' });
  }

  try {
    const data = parseBody(e);
    if (data.website) return json({ ok: true }); // honeypot anti-spam

    const nama = clean(data.nama, 80);
    const wa = normalizeWa(data.wa);
    const level = clean(data.level, 20);
    const catatan = clean(data.catatan, 200);
    const eventId = clean(data.eventId, 40);
    let eventTitle = clean(data.eventTitle, 120);
    let jadwal = clean(data.jadwal, 120);
    let quota = Number(data.quota) || 0;

    if (nama.length < 2) return json({ ok: false, message: 'Nama wajib diisi.' });
    if (!/^08\d{7,12}$/.test(wa)) return json({ ok: false, message: 'Nomor WhatsApp tidak valid.' });
    if (!eventId) return json({ ok: false, message: 'Data mabar tidak lengkap.' });

    // Kalau tab Jadwal ada, kuota & status diambil dari sana (lebih bisa dipercaya)
    const sched = readSchedule(false);
    if (sched) {
      const ev = sched.filter(function (x) { return String(x.id) === eventId; })[0];
      if (!ev || ev.hidden) return json({ ok: false, code: 'notfound', message: 'Jadwal ini tidak ditemukan atau sudah dihapus.' });
      if (ev.closed) return json({ ok: false, code: 'closed', message: 'Pendaftaran untuk jadwal ini sudah ditutup.' });
      if (ev.quota) quota = Math.max(0, ev.quota - (ev.filled || 0));
      if (ev.title) eventTitle = clean(ev.title, 120);
    }

    const sheet = getRegSheet();
    const headers = ensureHeaders(sheet);
    const rows = readRows(sheet, headers);

    const active = rows.filter(function (r) {
      return String(r[COL.eventId]) === eventId && !isCancelled(r[COL.status]);
    });
    if (active.some(function (r) { return normalizeWa(r[COL.wa]) === wa; })) {
      return json({ ok: false, code: 'duplicate', message: 'Nomor WhatsApp ini sudah terdaftar di mabar ini.' });
    }
    if (quota > 0 && active.length >= quota) {
      return json({ ok: false, code: 'full', message: 'Maaf, kuota mabar ini sudah penuh.' });
    }

    const values = {};
    values[COL.timestamp] = Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd H:mm:ss');
    values[COL.nama] = nama;
    values[COL.wa] = "'" + wa; // tanda ' agar angka 0 di depan tidak hilang
    values[COL.level] = level;
    values[COL.status] = DEFAULT_STATUS;
    values[COL.catatan] = catatan;
    values[COL.eventId] = eventId;
    values[COL.eventTitle] = eventTitle;
    values[COL.jadwal] = jadwal;

    sheet.appendRow(headers.map(function (h) { return values[h] !== undefined ? values[h] : ''; }));

    return json({ ok: true, status: DEFAULT_STATUS, count: active.length + 1, name: shortName(String(data.nama || '')) });
  } catch (err) {
    return json({ ok: false, message: 'Terjadi kesalahan: ' + err.message });
  } finally {
    lock.releaseLock();
  }
}

/* =========================================================
   GET
   ?action=data    -> { schedule: [...] | null, counts: {...} }
   ?action=counts  -> { events: {...} }  (jumlah peserta saja)
   Nomor WA tidak pernah dikirim, hanya nama pendek (mis. "Lin D.").
   ========================================================= */
function doGet(e) {
  // Huruf besar/kecil & spasi diabaikan; aksi yang tidak dikenal dianggap "data"
  let action = String((e && e.parameter && e.parameter.action) || 'data').trim().toLowerCase();
  if (action !== 'counts') action = 'data';
  try {
    if (action === 'counts') return json({ ok: true, events: readCounts() });
    if (action === 'data') {
      const lock = LockService.getScriptLock();
      const locked = lock.tryLock(10000); // cegah ID ganda saat isi ID otomatis
      let sched;
      try { sched = readSchedule(locked); } finally { if (locked) lock.releaseLock(); }
      return json({
        ok: true,
        schedule: sched ? sched.filter(function (x) { return !x.hidden; }).map(publicEvent) : null,
        counts: readCounts(),
        updated: new Date().toISOString(),
        version: 'jadwal-v2'
      });
    }
  } catch (err) {
    return json({ ok: false, message: 'Terjadi kesalahan: ' + err.message });
  }
}

function readCounts() {
  const sheet = getRegSheet();
  const headers = ensureHeaders(sheet);
  const counts = {};
  readRows(sheet, headers).forEach(function (r) {
    const id = String(r[COL.eventId] || '').trim();
    if (!id || isCancelled(r[COL.status])) return;
    if (!counts[id]) counts[id] = { count: 0, names: [] };
    counts[id].count += 1;
    counts[id].names.push(shortName(r[COL.nama]));
  });
  return counts;
}

/* =========================================================
   Tab JADWAL
   ========================================================= */
function getJadwalSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const exact = ss.getSheetByName(JADWAL_SHEET_NAME);
  if (exact) return exact;
  return ss.getSheets().filter(function (s) { return /jadwal/i.test(s.getName()); })[0] || null;
}

/** Membaca jadwal dari tab Jadwal (format ke samping atau ke bawah). assignIds=true -> isi ID kosong otomatis. */
function readSchedule(assignIds) {
  const sheet = getJadwalSheet();
  if (!sheet) return null;
  const lastCol = sheet.getLastColumn();
  const lastRow = sheet.getLastRow();
  if (lastCol < 1 || lastRow < 1) return [];

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = (ss.getSpreadsheetTimeZone && ss.getSpreadsheetTimeZone()) || TIMEZONE;
  const range = sheet.getRange(1, 1, lastRow, lastCol);
  const allV = range.getValues();
  const allD = range.getDisplayValues(); // teks persis seperti terlihat (dipakai untuk jam)

  /* Deteksi format:
     - KE SAMPING : judul kolom di baris 1, satu jadwal per baris
     - KE BAWAH   : label di kolom A, satu jadwal per kolom (B, C, D, ...) */
  const rowHeaders = allV[0].map(str);
  const colHeaders = allV.map(function (r) { return str(r[0]); });
  const vertical = countMatches(colHeaders) >= 3 && countMatches(colHeaders) > countMatches(rowHeaders);

  let headers, values, display, writeCell, addIdHeader;
  if (!vertical) {
    headers = rowHeaders;
    values = allV.slice(1);
    display = allD.slice(1);
    writeCell = function (i, c, v) { sheet.getRange(i + 2, c + 1).setValue(v); };
    addIdHeader = function () { sheet.getRange(1, headers.length + 1).setValue('ID').setFontWeight('bold'); };
  } else {
    headers = colHeaders;
    values = [];
    display = [];
    for (let j = 1; j < lastCol; j++) {
      values.push(allV.map(function (r) { return r[j]; }));
      display.push(allD.map(function (r) { return r[j]; }));
    }
    writeCell = function (i, c, v) { sheet.getRange(c + 1, i + 2).setValue(v); };
    addIdHeader = function () { sheet.getRange(headers.length + 1, 1).setValue('ID').setFontWeight('bold'); };
  }

  const colIndex = mapColumns(headers);
  if (!values.length) return [];

  // ID otomatis (ditulis ke sheet supaya tetap sama walau urutan berubah)
  if (assignIds) {
    if (colIndex.id === undefined) {
      addIdHeader();
      colIndex.id = headers.length;
      headers.push('ID');
      values.forEach(function (row) { row.push(''); });
      display.forEach(function (row) { row.push(''); });
    }
    const idCol = colIndex.id;
    let maxId = 0;
    values.forEach(function (row) {
      const n = Number(row[idCol]);
      if (n > maxId) maxId = n;
    });
    values.forEach(function (row, i) {
      const hasContent = row.some(function (v, j) { return j !== idCol && headers[j] && v !== '' && v !== null; });
      if (hasContent && (row[idCol] === '' || row[idCol] === null)) {
        maxId += 1;
        row[idCol] = maxId;
        writeCell(i, idCol, maxId);
      }
    });
  }

  const get = function (row, key) { return colIndex[key] === undefined ? '' : row[colIndex[key]]; };
  const list = [];

  values.forEach(function (row, r) {
    const shown = display[r];
    const id = str(get(row, 'id'));
    const dateISO = toDateISO(get(row, 'date'), tz) || toDateISO(get(shown, 'date'), tz);
    if (!id || !dateISO) return; // kolom/baris kosong atau tanpa tanggal dilewati

    let start = toTime(get(shown, 'start'));
    let end = toTime(get(shown, 'end'));
    const combined = String(get(shown, 'time') || '');
    if ((!start || !end) && combined) {
      const parts = combined.split(/\s*(?:-|–|—|s\.?\s?d\.?|sampai|to)\s*/i).filter(String);
      if (!start && parts[0]) start = toTime(parts[0]);
      if (!end && parts[1]) end = toTime(parts[1]);
    }

    const visVal = get(row, 'visible');
    const visibleRaw = normKey(visVal);
    const hidden = visVal === false || ['tidak', 'no', 'false', 'sembunyi', 'sembunyikan', 'hide', 'hidden', 'draft', 'batal', 'nonaktif', 'off', 'n'].indexOf(visibleRaw) !== -1;
    const closed = ['tutup', 'ditutup', 'closed', 'penuh', 'full'].indexOf(visibleRaw) !== -1;

    // Link maps: simpan link untuk tombol "Petunjuk Jalan", dan ambil ?q= untuk peta
    const maps = str(get(row, 'maps'));
    const isUrl = /^https?:\/\//i.test(maps);
    let mapsQuery = isUrl ? '' : maps;
    if (isUrl) {
      const q = maps.match(/[?&](?:q|query|destination)=([^&#]+)/i);
      if (q) { try { mapsQuery = decodeURIComponent(q[1].replace(/\+/g, ' ')); } catch (err) { mapsQuery = q[1]; } }
    }

    // Harga: "Rp 35.000 / orang" -> 35000 + satuan "/orang"
    const priceText = str(get(shown, 'price')) || str(get(row, 'price'));
    let priceUnit = str(get(row, 'priceUnit'));
    const unitMatch = priceText.match(/\/\s*([a-zA-Z]+)/);
    if (!priceUnit && unitMatch) priceUnit = '/' + unitMatch[1].toLowerCase();
    if (priceUnit && priceUnit.charAt(0) !== '/') priceUnit = '/' + priceUnit.replace(/^per\s*/i, '').toLowerCase();

    // "Lapangan": jumlah lapangan ("2 Lapangan"). Kalau tidak ada kolom GOR dan isinya
    // bukan angka, dianggap nama tempat.
    let venue = str(get(row, 'venue'));
    let courts = str(get(row, 'courts'));
    if (!venue && courts && !/^\d/.test(courts)) { venue = courts; courts = ''; }
    if (/^\d+$/.test(courts)) courts = courts + ' lapangan';

    list.push({
      id: id,
      session: normKey(get(row, 'session')),
      title: str(get(row, 'title')),
      type: str(get(row, 'type')),
      level: str(get(row, 'level')),
      dateISO: dateISO,
      endDateISO: toDateISO(get(row, 'endDate'), tz),
      start: start,
      end: end,
      venue: venue,
      courts: courts,
      address: str(get(row, 'address')),
      mapsUrl: isUrl ? maps : '',
      mapsQuery: mapsQuery,
      quota: toNumber(get(row, 'quota')),
      price: toNumber(priceText.replace(/\/.*$/, '')),
      priceUnit: priceUnit,
      payment: str(get(row, 'payment')),
      filled: toNumber(get(row, 'filled')),
      coordinator: str(get(row, 'coordinator')),
      score: str(get(row, 'score')),
      description: toList(get(row, 'description'), true),
      includes: toList(get(row, 'includes')),
      rules: toList(get(row, 'rules')),
      image: str(get(row, 'image')),
      featured: get(row, 'featured') === true || ['ya', 'yes', 'true', 'y', '1', 'banner'].indexOf(normKey(get(row, 'featured'))) !== -1,
      hidden: hidden,
      closed: closed
    });
  });
  return list;
}

/** Cocokkan nama header/label dengan JADWAL_COLUMNS. Hasil: { key: indexKolom } */
function mapColumns(headers) {
  const colIndex = {};
  headers.forEach(function (h, i) {
    const n = normKey(h);
    if (!n) return;
    for (let c = 0; c < JADWAL_COLUMNS.length; c++) {
      const def = JADWAL_COLUMNS[c];
      if (colIndex[def.key] === undefined && def.alias.indexOf(n) !== -1) { colIndex[def.key] = i; break; }
    }
  });
  return colIndex;
}

function countMatches(labels) {
  return Object.keys(mapColumns(labels)).length;
}

/** Hanya kirim field yang terisi (supaya website bisa pakai nilai default dari template Sesi). */
function publicEvent(ev) {
  const out = {};
  Object.keys(ev).forEach(function (k) {
    const v = ev[k];
    if (k === 'hidden') return;
    if (v === '' || v === null || v === undefined || v === false) return;
    if (Array.isArray(v) && !v.length) return;
    if (k === 'filled' || k === 'quota' || k === 'price') { if (v === 0 && k !== 'price') return; }
    out[k] = v;
  });
  return out;
}

/** Jalankan sekali dari editor (pilih fungsi ini lalu Run) untuk membuat tab Jadwal contoh. */
function buatTabJadwal() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName(JADWAL_SHEET_NAME)) {
    SpreadsheetApp.getUi && SpreadsheetApp.getUi().alert('Tab "' + JADWAL_SHEET_NAME + '" sudah ada.');
    return;
  }
  const sh = ss.insertSheet(JADWAL_SHEET_NAME);
  const headers = ['ID', 'Sesi', 'Judul', 'Tipe', 'Level', 'Tanggal', 'Jam Mulai', 'Jam Selesai', 'GOR', 'Kuota', 'Harga', 'Terisi Offline', 'Koordinator', 'Deskripsi', 'Tampilkan', 'Banner'];
  const rows = [
    [1, 'rabu', 'Mabar Rabu Malam', 'Mabar', 'Menengah', '2026-12-09', '19:00', '22:00', 'GOR Bulungan', 16, 40000, 0, 'Rizal', '', 'Ya', ''],
    [2, 'jumat', 'Mabar Jumat Smash', 'Mabar', 'Mahir', '2026-12-11', '20:00', '23:00', 'GOR Tebet', 12, 50000, 0, 'Kevin', '', 'Ya', ''],
    [3, 'minggu', 'Mabar Minggu Pagi', 'Mabar', 'Pemula', '2026-12-13', '07:00', '10:00', 'GOR Cempaka Putih', 20, 30000, 0, 'Dewi', '', 'Ya', ''],
    [4, '', 'Gaspolin Cup Akhir Tahun', 'Turnamen', 'Semua Level', '2026-12-26', '08:00', '17:00', 'GOR Bulungan', 32, 150000, 0, 'Panitia', 'Turnamen internal penutup tahun khusus member Gaspolin.', 'Ya', 'Ya']
  ];
  sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#0f1b3d').setFontColor('#ffffff');
  sh.getRange(2, 1, rows.length, headers.length).setValues(rows);
  sh.getRange(2, 6, 200, 1).setNumberFormat('yyyy-mm-dd');
  sh.getRange(2, 7, 200, 2).setNumberFormat('@'); // jam sebagai teks "19:00"
  sh.setFrozenRows(1);
  sh.autoResizeColumns(1, headers.length);
}

/* =========================================================
   Helpers
   ========================================================= */
function getRegSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const names = [SHEET_NAME, 'Pendaftaran', 'Peserta', 'Sheet1'];
  for (let i = 0; i < names.length; i++) {
    const s = ss.getSheetByName(names[i]);
    if (s) return s;
  }
  // tab pertama yang bukan tab jadwal
  return ss.getSheets().filter(function (s) { return !/jadwal/i.test(s.getName()); })[0] || ss.getSheets()[0];
}

function ensureHeaders(sheet) {
  const lastCol = sheet.getLastColumn();
  let headers = lastCol > 0
    ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h).trim(); })
    : [];
  while (headers.length && !headers[headers.length - 1]) headers.pop();
  const missing = REQUIRED_HEADERS.filter(function (h) { return headers.indexOf(h) === -1; });
  if (missing.length) {
    sheet.getRange(1, headers.length + 1, 1, missing.length).setValues([missing]).setFontWeight('bold');
    headers = headers.concat(missing);
  }
  return headers;
}

function readRows(sheet, headers) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet.getRange(2, 1, lastRow - 1, headers.length).getValues().map(function (v) {
    const o = {};
    headers.forEach(function (h, i) { o[h] = v[i]; });
    return o;
  });
}

const BULAN = { jan: 1, januari: 1, feb: 2, februari: 2, mar: 3, maret: 3, apr: 4, april: 4, mei: 5, may: 5, jun: 6, juni: 6, jul: 7, juli: 7, agu: 8, agt: 8, ags: 8, agustus: 8, aug: 8, sep: 9, sept: 9, september: 9, okt: 10, oktober: 10, oct: 10, nov: 11, november: 11, des: 12, desember: 12, dec: 12 };
const pad2 = function (n) { return (n < 10 ? '0' : '') + n; };

function toDateISO(v, tz) {
  if (v === '' || v === null || v === undefined) return '';
  if (v instanceof Date) return isNaN(v) ? '' : Utilities.formatDate(v, tz, 'yyyy-MM-dd');
  const s = String(v).trim().toLowerCase();
  let m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return m[1] + '-' + pad2(+m[2]) + '-' + pad2(+m[3]);
  m = s.match(/(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/); // dd/mm/yyyy (format Indonesia)
  if (m) return (m[3].length === 2 ? '20' + m[3] : m[3]) + '-' + pad2(+m[2]) + '-' + pad2(+m[1]);
  m = s.match(/(\d{1,2})\s+([a-z]+)\.?\s+(\d{4})/); // 9 Des 2026 / Rabu, 9 Desember 2026
  if (m && BULAN[m[2]]) return m[3] + '-' + pad2(BULAN[m[2]]) + '-' + pad2(+m[1]);
  return '';
}

/** Teks jam -> "HH:mm". Menerima "19:00", "19.00", "19:00:00", "7:00 PM", "19". */
function toTime(v) {
  const s = String(v === null || v === undefined ? '' : v).trim();
  if (!s) return '';
  const m = s.match(/(\d{1,2})(?:[:.](\d{2}))?/);
  if (!m) return '';
  let h = +m[1];
  if (/pm/i.test(s) && h < 12) h += 12;
  if (/am/i.test(s) && h === 12) h = 0;
  if (h > 24) return '';
  return pad2(h % 24) + ':' + (m[2] || '00');
}

function toNumber(v) {
  if (typeof v === 'number') return v;
  const d = String(v || '').replace(/[^\d]/g, '');
  return d ? Number(d) : 0;
}

function toList(v, paragraphs) {
  const s = String(v || '').trim();
  if (!s) return [];
  const parts = paragraphs ? s.split(/\n+/) : s.split(/\n|;|•/);
  return parts.map(function (x) { return x.replace(/^[\s\-–•*]+/, '').trim(); }).filter(String);
}

function str(v) {
  if (v === null || v === undefined) return '';
  return String(v).trim();
}

function normKey(v) {
  return String(v === null || v === undefined ? '' : v).toLowerCase().replace(/[^a-z0-9]/g, '');
}

function parseBody(e) {
  if (e && e.postData && e.postData.contents) {
    try { return JSON.parse(e.postData.contents); } catch (err) { /* bukan JSON */ }
  }
  return (e && e.parameter) || {};
}

function normalizeWa(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.indexOf('62') === 0) d = '0' + d.slice(2);
  else if (d.indexOf('8') === 0) d = '0' + d;
  return d;
}

function isCancelled(status) {
  return String(status || '').trim().toLowerCase() === 'batal';
}

function shortName(nama) {
  const parts = String(nama || '').trim().split(/\s+/).filter(String);
  if (!parts.length) return 'Peserta';
  return parts.length > 1 ? parts[0] + ' ' + parts[1].charAt(0).toUpperCase() + '.' : parts[0];
}

function clean(v, max) {
  const s = String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s; // cegah teks dibaca sebagai rumus
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
