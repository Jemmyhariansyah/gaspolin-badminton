/**
 * =========================================================
 *  Gaspolin Badminton — Penghubung Website ↔ Google Sheet
 * =========================================================
 *  Cara pasang (ringkas, detail ada di README.md):
 *  1. Buka spreadsheet pendaftaran → Extensions → Apps Script.
 *  2. Hapus isi Code.gs bawaan, tempel SELURUH file ini, lalu Save.
 *  3. Deploy → New deployment → Select type: Web app
 *       Execute as      : Me
 *       Who has access  : Anyone
 *  4. Authorize, lalu salin "Web app URL" (berakhiran /exec).
 *  5. Tempel URL itu ke CONFIG.sheetUrl di assets/js/data.js.
 *
 *  Setiap kali kode ini diubah: Deploy → Manage deployments →
 *  ikon pensil → Version: New version → Deploy (URL tetap sama).
 *
 *  Kolom yang dipakai (dicocokkan berdasarkan NAMA header di baris 1,
 *  jadi urutan kolom bebas). Kolom yang belum ada akan ditambahkan
 *  otomatis di sebelah kanan:
 *    Timestamp | Nama | No WA | Level | Status | Catatan | ID Mabar | Mabar | Jadwal
 *
 *  Kolom "Status" diisi "Belum Lunas" saat pendaftaran masuk.
 *  Admin bisa mengubahnya menjadi "Lunas" atau "Batal".
 *  Baris berstatus "Batal" tidak dihitung ke kuota.
 * =========================================================
 */

// Nama tab sheet. Jika tidak ditemukan, otomatis pakai tab pertama.
const SHEET_NAME = 'Sheet1';
const TIMEZONE = 'Asia/Jakarta';
const DEFAULT_STATUS = 'Belum Lunas';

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

/* ---------- Endpoint POST: simpan pendaftaran ---------- */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
  } catch (err) {
    return json({ ok: false, message: 'Server sedang sibuk, coba lagi sebentar.' });
  }

  try {
    const data = parseBody(e);

    // Honeypot anti-spam: field "website" harus kosong.
    if (data.website) return json({ ok: true });

    const nama = clean(data.nama, 80);
    const wa = normalizeWa(data.wa);
    const level = clean(data.level, 20);
    const catatan = clean(data.catatan, 200);
    const eventId = clean(data.eventId, 20);
    const eventTitle = clean(data.eventTitle, 120);
    const jadwal = clean(data.jadwal, 120);
    const quota = Number(data.quota) || 0;

    if (nama.length < 2) return json({ ok: false, message: 'Nama wajib diisi.' });
    if (!/^08\d{7,12}$/.test(wa)) return json({ ok: false, message: 'Nomor WhatsApp tidak valid.' });
    if (!eventId) return json({ ok: false, message: 'Data mabar tidak lengkap.' });

    const sheet = getSheet();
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

    const row = headers.map(function (h) { return values[h] !== undefined ? values[h] : ''; });
    sheet.appendRow(row);

    return json({
      ok: true,
      status: DEFAULT_STATUS,
      count: active.length + 1,
      name: shortName(String(data.nama || ''))
    });
  } catch (err) {
    return json({ ok: false, message: 'Terjadi kesalahan: ' + err.message });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Endpoint GET: jumlah peserta per mabar ----------
   Contoh: <WEB_APP_URL>?action=counts
   Hanya mengembalikan nama pendek (mis. "Lin D."), nomor WA tidak pernah dikirim. */
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'counts';
  if (action !== 'counts') return json({ ok: false, message: 'Aksi tidak dikenal.' });

  const sheet = getSheet();
  const headers = ensureHeaders(sheet);
  const rows = readRows(sheet, headers);
  const events = {};

  rows.forEach(function (r) {
    const id = String(r[COL.eventId] || '').trim();
    if (!id || isCancelled(r[COL.status])) return;
    if (!events[id]) events[id] = { count: 0, names: [] };
    events[id].count += 1;
    events[id].names.push(shortName(r[COL.nama]));
  });

  return json({ ok: true, events: events, updated: new Date().toISOString() });
}

/* ---------- Helpers ---------- */
function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
}

function ensureHeaders(sheet) {
  const lastCol = sheet.getLastColumn();
  let headers = lastCol > 0
    ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h).trim(); })
    : [];
  // buang kolom kosong di ujung kanan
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
  const values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  return values.map(function (v) {
    const o = {};
    headers.forEach(function (h, i) { o[h] = v[i]; });
    return o;
  });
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
  // Cegah teks dibaca sebagai rumus (mis. diawali "=").
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
