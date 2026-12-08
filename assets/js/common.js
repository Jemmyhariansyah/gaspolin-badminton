/* =========================================================
   Gaspolin Badminton — fungsi bersama (semua halaman)
   - helper format, ilustrasi, kartu jadwal
   - koneksi Google Sheet (Apps Script)
   - modal "Gabung Mabar" + toast
   ========================================================= */
window.G = (function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rupiah = (n) => "Rp" + Number(n).toLocaleString("id-ID");
  const initials = (name) =>
    String(name).replace(/^dr\.\s*/i, "").split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";

  const PALETTES = [
    ["#16a34a", "#065f46", "#22c55e"],
    ["#2563eb", "#1e3a8a", "#3b82f6"],
    ["#0d9488", "#134e4a", "#14b8a6"],
    ["#7c3aed", "#3b0764", "#8b5cf6"],
    ["#ea580c", "#7c2d12", "#f97316"],
    ["#db2777", "#831843", "#ec4899"],
    ["#0891b2", "#164e63", "#06b6d4"],
    ["#65a30d", "#365314", "#84cc16"]
  ];
  const palette = (i) => PALETTES[Math.abs(i) % PALETTES.length];

  /* ---------- Ilustrasi lapangan (dipakai jika `image` kosong) ---------- */
  function courtArt(seed) {
    const [c1, c2, c3] = palette(seed);
    const sx = 70 + ((seed * 53) % 260);
    const sy = 70 + ((seed * 37) % 100);
    const rot = (seed * 47) % 360;
    const id = "g" + seed + Math.random().toString(36).slice(2, 6);
    return `
      <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
        <rect width="400" height="240" fill="url(#${id})"/>
        <circle cx="${360 - ((seed * 29) % 120)}" cy="${(seed * 41) % 60}" r="90" fill="#fff" opacity=".08"/>
        <rect x="40" y="47" width="320" height="146" fill="${c3}" opacity=".55"/>
        <g fill="none" stroke="#fff" stroke-width="2.4" opacity=".95">
          <rect x="40" y="47" width="320" height="146"/>
          <path d="M40 58H360M40 182H360M153 47V193M247 47V193M58 47V193M342 47V193M40 120H153M247 120H360"/>
        </g>
        <path d="M200 38V202" stroke="#0f1b3d" stroke-width="4" opacity=".75"/>
        <path d="M200 38V202" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 4"/>
        <g transform="translate(${sx} ${sy}) rotate(${rot}) scale(.32)">
          <path d="M12 8 L108 8 L76 112 L44 112 Z" fill="#fff"/>
          <path d="M40 110 H80 V122 A20 20 0 0 1 40 122 Z" fill="#d9f99d"/>
        </g>
      </svg>`;
  }
  function media(item, seed) {
    if (item.image) return `<img src="${esc(item.image)}" alt="${esc(item.title || item.name)}" loading="lazy" />`;
    return courtArt(seed);
  }

  /* ---------- Data mabar: venue, tanggal, status ---------- */
  const norm = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  function venueOf(e) {
    if (e.venueName) return VENUES.find((v) => norm(v.name) === norm(e.venueName)) || {};
    return VENUES.find((v) => v.id === e.venueId) || {};
  }
  const DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

  /* Level & tipe: huruf besar/kecil bebas, boleh rentang ("Pemula - Menengah") */
  const LEVEL_WORDS = [
    ["Pemula", /pemula|beginner|newbie|dasar|basic/i],
    ["Menengah", /menengah|intermediate|sedang|madya/i],
    ["Mahir", /mahir|advance|advanced|pro\b|expert|lanjut/i]
  ];
  function parseLevels(text) {
    const t = String(text || "");
    const found = LEVEL_WORDS.filter(([, re]) => re.test(t)).map(([name]) => name);
    return found.length ? found : ["Semua Level"];
  }
  const levelLabel = (levels) => (levels.length === 3 ? "Semua Level" : levels.join(" – "));
  function normType(t) {
    const v = String(t || "").toLowerCase();
    if (/turnamen|tournament|event|spesial|special|kompetisi|cup|liga/.test(v)) return "Turnamen";
    if (/sparring/.test(v)) return "Sparring";
    return "Mabar";
  }

  /** Lengkapi data jadwal: GOR, alamat, hari, default jam/tipe. */
  function enrichEvents() {
    EVENTS.forEach((e) => {
      const v = venueOf(e);
      e.venue = e.venueName || v.name || e.venue || "-";
      e.city = v.city || e.city || "";
      e.address = e.address || v.address || e.city;
      e.mapsQuery = e.mapsQuery || v.mapsQuery || [e.venue, e.address && e.address !== e.city ? e.address : e.city].filter(Boolean).join(", ");
      e.facilities = e.facilities || v.facilities || [];
      e.type = normType(e.type);
      e.levels = parseLevels(e.level);
      e.level = levelLabel(e.levels);
      e.priceUnit = e.priceUnit || (e.type === "Turnamen" ? "/tim" : "/orang");
      e.quota = Number(e.quota) || 0;
      e.price = Number(e.price) || 0;
      if (!e.start) { e.start = "00:00"; e.end = "23:59"; e.noTime = true; }
      if (!e.end) {
        const [h, m] = e.start.split(":").map(Number);
        e.end = `${String(Math.min(23, h + 2)).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
      }
      if (e.dateISO) e.day = DAY_NAMES[new Date(`${e.dateISO}T12:00:00+07:00`).getUTCDay()];
    });
  }
  enrichEvents();

  const place = (e) => [e.venue, e.city].filter(Boolean).join(", ");
  const startDate = (e) => new Date(`${e.dateISO}T${e.start}:00+07:00`);
  const endDate = (e) => new Date(`${e.endDateISO || e.dateISO}T${e.end}:00+07:00`);
  const fmtDay = (d, withYear = true) =>
    new Intl.DateTimeFormat("id-ID", {
      weekday: "short", day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}), timeZone: "Asia/Jakarta"
    }).format(d);
  function fmtDate(e) {
    if (e.endDateISO && e.endDateISO !== e.dateISO) return `${fmtDay(startDate(e), false)} – ${fmtDay(endDate(e))}`;
    return fmtDay(startDate(e));
  }
  const fmtTime = (e) => (e.noTime ? "Jam menyusul" : `${e.start.replace(":", ".")} – ${e.end.replace(":", ".")} WIB`);
  const detailUrl = (e) => `mabar.html?id=${encodeURIComponent(e.id)}`;
  const findEvent = (id) => EVENTS.find((x) => String(x.id) === String(id));

  /* ---------- Google Sheet ---------- */
  const sheet = {
    connected: typeof CONFIG !== "undefined" && !!CONFIG.sheetUrl,
    loaded: false,
    fromSheet: false, // true jika jadwal diambil dari tab Jadwal
    loading: false,   // true selama data pertama belum datang
    data: {}
  };
  sheet.loading = sheet.connected;
  const sheetEntry = (e) => sheet.data[String(e.id)] || { count: 0, names: [] };
  const filled = (e) => (Number(e.filled) || 0) + sheetEntry(e).count;
  const slotsLeft = (e) => (e.quota ? Math.max(0, e.quota - filled(e)) : 99);
  const participants = (e) => sheetEntry(e).names || [];

  function status(e) {
    const now = Date.now();
    if (now > endDate(e).getTime()) return "selesai";
    if (now >= startDate(e).getTime()) return "berlangsung";
    if (e.closed) return "tutup";
    if (e.quota && slotsLeft(e) === 0) return "penuh";
    return "buka";
  }
  const STATUS_LABEL = { selesai: "Sudah Selesai", berlangsung: "Sedang Berlangsung", penuh: "Kuota Penuh", tutup: "Pendaftaran Ditutup", buka: "" };

  function fetchWithTimeout(url, opts = {}, ms = 15000) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    return fetch(url, { ...opts, signal: ctrl.signal }).finally(() => clearTimeout(t));
  }

  /** Ganti isi EVENTS dengan jadwal dari tab Jadwal (digabung dengan template SESSIONS). */
  function applySchedule(list) {
    const merged = list.map((raw) => {
      const base = (raw.session && typeof SESSIONS !== "undefined" && SESSIONS[raw.session]) || {};
      const e = { ...base };
      Object.keys(raw).forEach((k) => {
        if (k !== "session" && k !== "venue") e[k] = raw[k];
      });
      if (raw.venue) e.venueName = raw.venue;
      else if (base.venueId) e.venueName = (VENUES.find((v) => v.id === base.venueId) || {}).name;
      if (!raw.title && !base.title) e.title = `Mabar ${raw.level || ""}`.trim();
      if (raw.id && /^\d+$/.test(String(raw.id))) e.id = Number(raw.id);
      return e;
    });
    EVENTS.splice(0, EVENTS.length, ...merged);
    enrichEvents();
  }

  const CACHE_KEY = "gaspolin:data:v1";
  function applyData(json) {
    if (Array.isArray(json.schedule)) {
      applySchedule(json.schedule);
      sheet.fromSheet = true;
    }
    sheet.data = json.counts || json.events || {};
    sheet.version = Array.isArray(json.schedule) ? JSON.stringify(json.schedule) : ""; // berubah hanya jika isi jadwal berubah
    sheet.loaded = true;
    sheet.loading = false;
    document.dispatchEvent(new CustomEvent("gaspolin:counts"));
  }

  /** Ambil jadwal + jumlah peserta dari Google Sheet (tampilkan cache dulu kalau ada). */
  async function loadData() {
    if (!sheet.connected) return;
    if (!sheet.loaded) {
      try {
        const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
        if (cached && Date.now() - cached.t < 12 * 36e5) applyData(cached.d);
      } catch (err) { /* storage tidak tersedia */ }
    }
    try {
      const res = await fetchWithTimeout(`${CONFIG.sheetUrl}?action=data&t=${Date.now()}`);
      const json = await res.json();
      if (!json.ok) throw new Error(json.message || "Respons tidak valid");
      applyData(json);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), d: json })); } catch (err) { /* abaikan */ }
    } catch (err) {
      console.warn("[Gaspolin] Gagal memuat data dari Google Sheet:", err);
      if (sheet.loading) {
        sheet.loading = false; // tampilkan jadwal cadangan dari data.js
        document.dispatchEvent(new CustomEvent("gaspolin:counts"));
      }
    }
  }
  const loadCounts = loadData;

  /* Kartu placeholder saat jadwal sedang dimuat */
  const skeletonCard = () => `
    <article class="card event is-skeleton" aria-hidden="true">
      <div class="card__media"></div>
      <div class="card__body"><span class="sk sk--title"></span><span class="sk"></span><span class="sk sk--short"></span><span class="sk sk--btn"></span></div>
    </article>`;

  async function submitRegistration(payload) {
    const body = JSON.stringify(payload); // dikirim sebagai text/plain agar tidak kena preflight CORS
    try {
      const res = await fetchWithTimeout(CONFIG.sheetUrl, { method: "POST", body });
      return await res.json();
    } catch (err) {
      // Cadangan: kirim tanpa membaca respons (mode no-cors).
      try {
        await fetch(CONFIG.sheetUrl, { method: "POST", mode: "no-cors", body });
        return { ok: true, unverified: true };
      } catch (err2) {
        return { ok: false, message: "Gagal terhubung ke server. Cek koneksi internet lalu coba lagi." };
      }
    }
  }

  /* ---------- WhatsApp ---------- */
  const waLink = (text, number = CONFIG.whatsapp) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
  const openWhatsApp = (text, number) => window.open(waLink(text, number), "_blank", "noopener");

  /* ---------- Toast ---------- */
  let toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 3600);
  }

  /* ---------- Ikon ---------- */
  const ICON = {
    pin: '<svg viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
  };

  /* ---------- Kartu jadwal (dipakai beranda & rekomendasi) ---------- */
  const typeClass = { Mabar: "tag--lime", Sparring: "tag--pink", Turnamen: "tag--violet" };

  function joinButton(e, size = "sm") {
    const st = status(e);
    if (st !== "buka") return `<span class="btn btn--${size} btn--disabled">${STATUS_LABEL[st]}</span>`;
    return `<button class="btn btn--lime btn--${size}" data-join="${esc(e.id)}">${e.type === "Turnamen" ? "Daftar Tim" : "Gabung"}</button>`;
  }

  function eventCard(e) {
    const f = filled(e);
    const left = slotsLeft(e);
    const pct = Math.min(100, Math.round((f / e.quota) * 100));
    const almost = left > 0 && left <= 2;
    const unit = e.type === "Turnamen" ? "tim" : "pemain";
    return `
      <article class="card event">
        <div class="card__media">
          ${media(e, e.id)}
          <span class="card__badge">${esc(e.type)}</span>
        </div>
        <div class="card__body">
          <h3><a href="${detailUrl(e)}" class="stretched">${esc(e.title)}</a></h3>
          <div class="tags">
            <span class="tag ${typeClass[e.type] || ""}">${esc(e.level)}</span>
            <span class="tag tag--outline">${e.type === "Turnamen" ? "Event Spesial" : "Sesi " + esc(e.day || "Rutin")}</span>
          </div>
          <ul class="meta">
            <li>${ICON.pin}${esc(place(e))}</li>
            <li>${ICON.cal}${fmtDate(e)}</li>
            <li>${ICON.clock}${fmtTime(e)}</li>
          </ul>
          <div class="slots">
            <div class="slots__bar"><span style="width:${pct}%"></span></div>
            <div class="slots__text"><span>${f}/${e.quota} ${unit}</span><b class="${almost || left === 0 ? "is-hot" : ""}">${left === 0 ? "Penuh" : almost ? "Sisa " + left + "!" : "Sisa " + left}</b></div>
          </div>
          <div class="card__foot">
            <p class="price">${rupiah(e.price)}<small>${esc(e.priceUnit)}</small></p>
            ${joinButton(e)}
          </div>
        </div>
      </article>`;
  }

  /* ---------- Modal Gabung Mabar ---------- */
  let modal, currentEvent, lastFocus;

  function buildModal() {
    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <div class="modal" id="joinModal" hidden>
        <div class="modal__backdrop" data-close></div>
        <div class="modal__box" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
          <button class="modal__close" data-close aria-label="Tutup">×</button>

          <div data-view="form">
            <span class="tag tag--lime" id="modalTag"></span>
            <h3 id="modalTitle"></h3>
            <ul class="modal__summary" id="modalSummary"></ul>
            <form id="joinForm" novalidate>
              <label>Nama lengkap
                <input name="nama" required maxlength="80" autocomplete="name" placeholder="Contoh: Rina Kartika" />
              </label>
              <label>Nomor WhatsApp
                <input name="wa" required inputmode="tel" autocomplete="tel" maxlength="20" placeholder="08xxxxxxxxxx" />
              </label>
              <label>Level bermain
                <select name="level"><option>Pemula</option><option>Menengah</option><option>Mahir</option></select>
              </label>
              <label><span>Catatan <span class="opt">(opsional)</span></span>
                <textarea name="catatan" rows="2" maxlength="200" placeholder="Contoh: datang bersama 1 teman"></textarea>
              </label>
              <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" />
              <p class="form-error" id="formError" role="alert" hidden></p>
              <button class="btn btn--lime btn--block" type="submit" id="joinSubmit">Daftar Sekarang</button>
              <small class="modal__note" id="modalNote"></small>
            </form>
          </div>

          <div data-view="success" hidden>
            <div class="success-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></div>
            <h3>Pendaftaran Berhasil!</h3>
            <p class="success-text" id="successText"></p>
            <dl class="success-detail" id="successDetail"></dl>
            <div id="successPay"></div>
            <div class="success-actions">
              <a class="btn btn--dark btn--block" id="successWa" target="_blank" rel="noopener">Konfirmasi ke Admin via WhatsApp</a>
              <button class="btn btn--ghost btn--block" type="button" data-close>Tutup</button>
            </div>
          </div>
        </div>
      </div>`;
    document.body.appendChild(wrap.firstElementChild);
    modal = $("#joinModal");

    $$("[data-close]", modal).forEach((el) => el.addEventListener("click", closeJoin));
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && !modal.hidden) closeJoin();
    });
    $("#joinForm").addEventListener("submit", onSubmit);
  }

  function showView(name) {
    $$("[data-view]", modal).forEach((v) => (v.hidden = v.dataset.view !== name));
  }

  function openJoin(e) {
    if (!e) return;
    if (!modal) buildModal();
    const st = status(e);
    if (st !== "buka") return toast(`Pendaftaran ditutup: ${STATUS_LABEL[st].toLowerCase()}.`);

    currentEvent = e;
    lastFocus = document.activeElement;
    showView("form");
    $("#joinForm").reset();
    $("#formError").hidden = true;
    $("#modalTag").textContent = `${e.type} · ${e.level}`;
    $("#modalTitle").textContent = e.title;
    $("#modalSummary").innerHTML = `
      <li>${ICON.cal}${fmtDate(e)}, ${fmtTime(e)}</li>
      <li>${ICON.pin}${esc(place(e))}</li>
      <li><b>${rupiah(e.price)}</b>${esc(e.priceUnit)} · sisa ${slotsLeft(e)} slot</li>`;
    const lvl = $("#joinForm select[name=level]");
    if (e.levels && e.levels[0] !== "Semua Level") lvl.value = e.levels[0];
    $("#joinForm textarea").placeholder = e.type === "Turnamen" ? "Nama pasangan / nama tim" : "Contoh: datang bersama 1 teman";
    $("#modalNote").textContent = sheet.connected
      ? "Data kamu masuk ke daftar peserta. Admin Gaspolin akan menghubungi lewat WhatsApp untuk pembayaran."
      : "Mode demo: Google Sheet belum terhubung, jadi pendaftaran dikirim lewat WhatsApp.";
    $("#joinSubmit").textContent = sheet.connected ? "Daftar Sekarang" : "Kirim via WhatsApp";

    modal.hidden = false;
    document.body.classList.add("no-scroll");
    setTimeout(() => $("#joinForm input[name=nama]").focus(), 50);
  }

  function closeJoin() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  }

  const normalizeWa = (v) => {
    let d = String(v || "").replace(/\D/g, "");
    if (d.startsWith("62")) d = "0" + d.slice(2);
    else if (d.startsWith("8")) d = "0" + d;
    return d;
  };

  function showError(msg) {
    const el = $("#formError");
    el.textContent = msg;
    el.hidden = false;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    const form = ev.target;
    const f = new FormData(form);
    const e = currentEvent;
    const nama = String(f.get("nama") || "").trim();
    const wa = normalizeWa(f.get("wa"));
    const level = f.get("level");
    const catatan = String(f.get("catatan") || "").trim();

    if (nama.length < 2) return showError("Nama wajib diisi.");
    if (!/^08\d{7,12}$/.test(wa)) return showError("Nomor WhatsApp tidak valid. Contoh: 081234567890");
    $("#formError").hidden = true;

    const jadwal = `${fmtDate(e)}, ${fmtTime(e)}`;
    const waText =
      `Halo Admin ${CONFIG.brand}, saya sudah daftar "${e.title}".\n` +
      `Jadwal: ${jadwal}\nLokasi: ${place(e)}\n\n` +
      `Nama: ${nama}\nNo. WA: ${wa}\nLevel: ${level}` + (catatan ? `\nCatatan: ${catatan}` : "") +
      (e.payment || CONFIG.payment ? `\n\nBerikut bukti transfernya:` : "");

    // Tanpa Google Sheet -> kirim lewat WhatsApp seperti sebelumnya
    if (!sheet.connected) {
      openWhatsApp(waText, e.hostWa);
      closeJoin();
      toast("Pendaftaran dibuka di WhatsApp. Tinggal kirim pesannya ke admin ✔");
      return;
    }

    const btn = $("#joinSubmit");
    btn.disabled = true;
    btn.classList.add("is-loading");
    btn.textContent = "Mengirim…";

    const res = await submitRegistration({
      action: "register",
      eventId: String(e.id),
      eventTitle: e.title,
      jadwal,
      nama, wa, level, catatan,
      quota: Math.max(0, e.quota - (e.filled || 0)),
      website: f.get("website") || ""
    });

    btn.disabled = false;
    btn.classList.remove("is-loading");
    btn.textContent = "Daftar Sekarang";

    if (!res || !res.ok) return showError((res && res.message) || "Pendaftaran gagal, coba lagi.");

    // Update angka peserta langsung di halaman
    const key = String(e.id);
    const entry = sheet.data[key] || (sheet.data[key] = { count: 0, names: [] });
    if (typeof res.count === "number") entry.count = res.count;
    else entry.count += 1;
    entry.names.push(res.name || nama.split(" ")[0]);
    document.dispatchEvent(new CustomEvent("gaspolin:counts"));
    setTimeout(loadCounts, 1500);

    $("#successText").textContent = res.unverified
      ? "Pendaftaran sudah dikirim. Kalau dalam beberapa menit admin belum menghubungi, konfirmasi lewat tombol WhatsApp di bawah."
      : "Kamu sudah masuk daftar peserta. Admin Gaspolin akan menghubungi lewat WhatsApp untuk info pembayaran.";
    $("#successDetail").innerHTML = `
      <div><dt>Mabar</dt><dd>${esc(e.title)}</dd></div>
      <div><dt>Jadwal</dt><dd>${esc(jadwal)}</dd></div>
      <div><dt>Nama</dt><dd>${esc(nama)}</dd></div>
      <div><dt>Status</dt><dd><span class="tag tag--amber">${esc(res.status || "Belum Lunas")}</span></dd></div>`;
    const pay = e.payment || CONFIG.payment || "";
    $("#successPay").innerHTML = pay
      ? `<div class="pay-box pay-box--modal">
          <span class="pay-box__label">Silakan transfer ${rupiah(e.price)}${esc(e.priceUnit)} ke</span>
          <div class="pay-box__row"><b>${esc(pay)}</b><button type="button" class="pay-box__copy" data-copy="${esc(pay)}">Salin</button></div>
          <small>Lalu kirim bukti transfer lewat tombol WhatsApp di bawah.</small>
        </div>`
      : "";
    $("#successWa").href = waLink(waText, e.hostWa);
    showView("success");
  }

  // Tombol "Salin" (nomor rekening, dll)
  document.addEventListener("click", async (ev) => {
    const btn = ev.target.closest("[data-copy]");
    if (!btn) return;
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
    } catch (err) {
      const ta = document.createElement("textarea");
      ta.value = btn.dataset.copy;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e2) { /* abaikan */ }
      ta.remove();
    }
    const old = btn.textContent;
    btn.textContent = "Tersalin ✓";
    setTimeout(() => (btn.textContent = old), 1800);
  });

  // Semua tombol [data-join] di halaman mana pun membuka modal
  document.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-join]");
    if (!btn) return;
    ev.preventDefault();
    openJoin(findEvent(btn.dataset.join));
  });

  /* ---------- Header (semua halaman) ---------- */
  function initHeader() {
    const header = $(".header");
    const nav = $("#nav");
    const toggle = $("#navToggle");
    if (!header || !nav || !toggle) return;
    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("no-scroll", open);
    };
    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
    $$("a", nav).forEach((a) => a.addEventListener("click", () => setOpen(false)));
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    const y = $("#year");
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------- Link grup WA, sosial media, angka statistik ---------- */
  function initLinks() {
    const groupHref = CONFIG.whatsappGroup || waLink(`Halo Admin ${CONFIG.brand}, saya mau gabung grup WhatsApp komunitas.`);
    $$("[data-wa-group]").forEach((a) => {
      a.href = groupHref;
      a.target = "_blank";
      a.rel = "noopener";
    });
    $$("[data-social]").forEach((a) => {
      const key = a.dataset.social;
      const url = key === "whatsapp" ? waLink(`Halo Admin ${CONFIG.brand}, saya mau tanya soal mabar.`) : CONFIG[key];
      if (url) a.href = url;
      else a.hidden = true;
    });
    const stats = CONFIG.stats || {};
    $$("[data-stat]").forEach((el) => {
      if (stats[el.dataset.stat]) el.textContent = stats[el.dataset.stat];
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHeader();
    initLinks();
    loadData();
  });

  return {
    $, $$, esc, rupiah, initials, palette, courtArt, media, ICON,
    venueOf, startDate, endDate, fmtDate, fmtTime, detailUrl, findEvent, place, skeletonCard,
    sheet, filled, slotsLeft, participants, status, STATUS_LABEL, loadCounts, loadData,
    waLink, openWhatsApp, toast, eventCard, joinButton, openJoin
  };
})();
