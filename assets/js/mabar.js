/* =========================================================
   Gaspolin Badminton — halaman detail mabar (mabar.html?id=1)
   ========================================================= */
(function () {
  "use strict";
  const { $, esc, rupiah, initials, palette, media, ICON } = G;
  const root = $("#detail");

  const id = new URLSearchParams(location.search).get("id");
  let built = false;
  let builtVersion = null;
  let timer;

  function showLoading() {
    root.innerHTML = `
      <section class="d-hero"><div class="container d-hero__inner">
        <span class="sk sk--light sk--short"></span><span class="sk sk--light sk--h1"></span><span class="sk sk--light"></span>
      </div></section>
      <div class="container d-layout"><div class="d-main"><div class="d-cover sk-bg"></div></div>
      <aside class="d-aside"><div class="d-card"><span class="sk sk--title"></span><span class="sk"></span><span class="sk sk--btn"></span></div></aside></div>`;
  }

  function build() {
  const e = G.findEvent(id);
  built = true;
  builtVersion = G.sheet.version || "";

  if (!e) {
    document.title = "Mabar tidak ditemukan — Gaspolin Badminton";
    root.innerHTML = `
      <section class="d-hero d-hero--empty">
        <div class="container d-hero__inner">
          <h1>Jadwal mabar tidak ditemukan</h1>
          <p>Mungkin jadwalnya sudah dihapus atau link-nya salah.</p>
          <a href="index.html#mabar" class="btn btn--lime">Lihat semua jadwal</a>
        </div>
      </section>`;
    return;
  }

  document.title = `${e.title} — Gaspolin Badminton`;
  const unit = e.type === "Turnamen" ? "tim" : "peserta";
  const priceUnit = e.priceUnit === "/orang" ? "/peserta" : e.priceUnit;
  const rules = e.rules && e.rules.length ? e.rules : DEFAULT_RULES;
  const payment = e.payment || CONFIG.payment || "";
  const descList =
    e.description && e.description.length
      ? e.description
      : [
          `${e.type === "Turnamen" ? "Event" : "Mabar"} ${
            String(e.level).toLowerCase() === "semua level" ? "terbuka untuk semua level" : "level " + e.level
          } bersama komunitas Gaspolin Badminton di ${e.venue}. Datang, main, dan tambah teman baru!`
        ];
  const mapsQ = encodeURIComponent(e.mapsQuery);
  const adminWa = CONFIG.whatsapp;
  const [h1, h2] = palette(e.id + 1);

  /* ---------- Link Google Calendar ---------- */
  const gcalStamp = (d) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const gcal =
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(e.title + " — Gaspolin Badminton")}` +
    `&dates=${gcalStamp(G.startDate(e))}/${gcalStamp(G.endDate(e))}` +
    `&location=${encodeURIComponent(e.venue + ", " + e.address)}` +
    `&details=${encodeURIComponent((e.description || []).join("\n\n") + "\n\n" + location.href)}`;

  const SVG = {
    shuttle: '<svg viewBox="0 0 24 24"><path d="M5 3h14l-4 12H9L5 3Z"/><path d="M9 15h6v2a3 3 0 0 1-6 0v-2Z"/></svg>',
    level: '<svg viewBox="0 0 24 24"><path d="M4 20V14M10 20V9M16 20V4"/></svg>',
    score: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14M7 10v4M17 10v4"/></svg>',
    info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7L4 20Z"/><path d="M9 9.5c.3 1.8 1.7 3.4 3.5 4.2l1.2-1 1.6.8"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>'
  };

  /* ---------- Template statis ---------- */
  root.innerHTML = `
    <section class="d-hero" style="--h1:${h1};--h2:${h2}">
      <div class="d-hero__court" aria-hidden="true"></div>
      <img class="d-hero__shuttle" src="assets/img/shuttlecock.svg" alt="" aria-hidden="true" />
      <div class="container d-hero__inner">
        <nav class="crumbs" aria-label="Breadcrumb">
          <a href="index.html">Beranda</a><span>›</span>
          <a href="index.html#mabar">Jadwal Mabar</a><span>›</span>
          <b>${esc(e.title)}</b>
        </nav>
        <div class="d-hero__tags">
          <span class="pill pill--light">${SVG.shuttle}Badminton · ${esc(e.level)}</span>
          <span class="pill pill--glass">${esc(e.type)}</span>
          <span class="pill pill--glass" id="countdown"></span>
        </div>
        <h1>${esc(e.title)}</h1>
        <div class="d-hero__meta">
          <div class="avatars avatars--hero" id="heroAvatars"></div>
          <a href="#peserta" class="pill pill--light pill--link" id="heroJoined"></a>
          <span class="d-hero__host">${e.type === "Turnamen" ? "Event spesial" : "Sesi rutin setiap " + esc(e.day || "minggu")} · <b>Gaspolin Badminton</b></span>
        </div>
      </div>
    </section>

    <div class="container d-layout">
      <div class="d-main">
        <div class="d-cover">${media(e, e.id)}</div>

        <div class="d-facts">
          <div class="d-fact">${ICON.cal}<span>Tanggal</span><b>${G.fmtDate(e)}</b></div>
          <div class="d-fact">${ICON.clock}<span>Jam</span><b>${G.fmtTime(e)}</b></div>
          <div class="d-fact">${SVG.level}<span>Level</span><b>${esc(e.level)}</b></div>
          ${e.score ? `<div class="d-fact">${SVG.score}<span>Skor</span><b>${esc(e.score)}</b></div>` : e.courts ? `<div class="d-fact">${SVG.score}<span>Lapangan</span><b>${esc(e.courts)}</b></div>` : `<div class="d-fact">${SVG.score}<span>Kuota</span><b>${e.quota} ${unit}</b></div>`}
        </div>

        <section class="d-sec">
          <h2 class="d-title">Tentang ${e.type === "Turnamen" ? "Turnamen" : "Mabar"}</h2>
          <div class="d-desc">${descList.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
          <ul class="d-kv">
            <li><span>Biaya</span><b>${rupiah(e.price)}${esc(priceUnit)}</b></li>
            <li><span>Kuota</span><b>${e.quota} ${unit}</b></li>
            <li><span>Lokasi</span><b>${esc(e.venue)}</b></li>
            ${e.courts ? `<li><span>Lapangan</span><b>${esc(e.courts)}</b></li>` : ""}
            <li><span>Pembayaran</span><b>${payment ? "Transfer ke " + esc(payment) : "Transfer, QRIS, atau tunai ke admin"}</b></li>
          </ul>
        </section>

        ${
          e.includes && e.includes.length
            ? `<section class="d-sec">
                <h2 class="d-title">Sudah Termasuk</h2>
                <ul class="d-incl">${e.includes.map((i) => `<li>${SVG.check}${esc(i)}</li>`).join("")}</ul>
              </section>`
            : ""
        }

        <section class="d-sec">
          <h2 class="d-title">Peraturan</h2>
          <ol class="d-rules">${rules.map((r) => `<li>${esc(r)}</li>`).join("")}</ol>
        </section>

        <section class="d-sec" id="peserta">
          <h2 class="d-title">Peserta <span class="d-count" id="peopleCount"></span></h2>
          <div class="people" id="people"></div>
          <p class="d-muted" id="peopleNote"></p>
        </section>

        <section class="d-sec">
          <h2 class="d-title">Lokasi</h2>
          <p class="d-addr"><b>${esc(e.venue)}</b>${e.address ? "<br />" + esc(e.address) : ""}</p>
          <a class="d-link" href="${e.mapsUrl ? esc(e.mapsUrl) : "https://www.google.com/maps/dir/?api=1&destination=" + mapsQ}" target="_blank" rel="noopener">Petunjuk Jalan ${SVG.arrow}</a>
          <div class="d-map">
            <iframe title="Peta lokasi ${esc(e.venue)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
              src="https://maps.google.com/maps?q=${mapsQ}&z=15&output=embed"></iframe>
          </div>
        </section>
      </div>

      <aside class="d-aside">
        <div class="d-card d-card--price" id="joinCard">
          <p class="d-price">${rupiah(e.price)} <small>${esc(priceUnit)}</small></p>
          <p class="d-left" id="asideLeft"></p>
          <div class="slots__bar d-bar"><span id="asideBar"></span></div>
          <div id="asideBtn"></div>
          ${
            payment
              ? `<div class="pay-box">
                  <span class="pay-box__label">Pembayaran via transfer</span>
                  <div class="pay-box__row"><b>${esc(payment)}</b><button type="button" class="pay-box__copy" data-copy="${esc(payment)}">Salin</button></div>
                  <small>Transfer setelah mendaftar, lalu kirim bukti ke admin lewat WhatsApp.</small>
                </div>`
              : `<p class="d-note">${SVG.info}<span>Pembayaran ke admin Gaspolin (transfer, QRIS, atau tunai) setelah pendaftaran dikonfirmasi.</span></p>`
          }
          <hr />
          <div class="d-info">${ICON.cal}<div><b>Waktu &amp; Tanggal</b><span>${G.fmtDate(e)} · ${G.fmtTime(e)}</span></div></div>
          <div class="d-info">${ICON.pin}<div><b>Lapangan</b><span>${esc([e.venue, e.address].filter(Boolean).join(", "))}</span></div></div>
          <div class="d-actions">
            <a class="btn btn--outline btn--sm" href="${gcal}" target="_blank" rel="noopener">${SVG.plus}Kalender</a>
            <button class="btn btn--outline btn--sm" type="button" id="shareBtn">${SVG.share}Bagikan</button>
          </div>
        </div>

        <div class="d-card d-org">
          <div class="d-org__head">
            <img class="d-org__logo" src="assets/img/logo-gaspolin.png" alt="" width="48" height="48" />
            <div><b>Gaspolin Badminton</b><small>Penyelenggara</small></div>
          </div>
          <a class="btn btn--outline btn--sm btn--block" target="_blank" rel="noopener"
             href="${G.waLink(`Halo Admin Gaspolin, saya mau tanya soal "${e.title}" (${G.fmtDate(e)}).`, adminWa)}">${SVG.wa}Tanya Admin via WhatsApp</a>
          <p class="d-org__by">Koordinator sesi: <b>${esc(e.coordinator || "Admin Gaspolin")}</b></p>
        </div>
      </aside>
    </div>

    <section class="container d-reco">
      <div class="section__head section__head--split">
        <h2>Jadwal Mabar Lainnya</h2>
        <a href="index.html#mabar" class="btn btn--dark btn--sm">Lihat semua</a>
      </div>
      <div class="track" id="recoTrack"></div>
    </section>

    <div class="m-bar" id="mobileBar">
      <div><b>${rupiah(e.price)}</b><small>${esc(priceUnit)}</small><span id="mLeft"></span></div>
      <div id="mBtn"></div>
    </div>`;

  /* ---------- Bagian dinamis (berubah saat data sheet datang) ---------- */
  function renderDynamic() {
    const st = G.status(e);
    const f = G.filled(e);
    const left = G.slotsLeft(e);
    const pct = Math.min(100, Math.round((f / e.quota) * 100));
    const names = G.participants(e);
    const offline = e.filled || 0;

    // hero
    const shown = names.slice(-5);
    $("#heroAvatars").innerHTML =
      shown
        .map((n, i) => {
          const [a, b] = palette(i + 3);
          return `<span style="--c1:${a};--c2:${b}" title="${esc(n)}">${esc(initials(n))}</span>`;
        })
        .join("") + (f > shown.length ? `<span class="more">+${f - shown.length}</span>` : "");
    $("#heroJoined").innerHTML = `${f}/${e.quota} Bergabung ›`;

    // kartu harga
    const leftText =
      st === "buka"
        ? left <= 5
          ? `Hanya tersisa ${left} slot!`
          : `Tersisa ${left} dari ${e.quota} slot`
        : G.STATUS_LABEL[st];
    $("#asideLeft").textContent = leftText;
    $("#asideLeft").classList.toggle("is-hot", st === "buka" && left <= 5);
    $("#asideBar").style.width = pct + "%";
    const btnHtml =
      st === "buka"
        ? `<button class="btn btn--lime btn--block btn--lg" data-join="${esc(e.id)}">${e.type === "Turnamen" ? "Daftar Tim" : "Gabung Main Bareng"}</button>`
        : `<span class="btn btn--block btn--lg btn--disabled">${G.STATUS_LABEL[st]}</span>`;
    $("#asideBtn").innerHTML = btnHtml;
    $("#mBtn").innerHTML =
      st === "buka"
        ? `<button class="btn btn--lime" data-join="${esc(e.id)}">${e.type === "Turnamen" ? "Daftar" : "Gabung"}</button>`
        : `<span class="btn btn--disabled">${G.STATUS_LABEL[st]}</span>`;
    $("#mLeft").textContent = st === "buka" ? `Sisa ${left} slot` : "";

    // countdown
    const diff = G.startDate(e) - Date.now();
    let cd = "";
    if (st === "selesai") cd = "Sudah selesai";
    else if (st === "berlangsung") cd = "● Sedang berlangsung";
    else {
      const d = Math.floor(diff / 864e5);
      const h = Math.floor((diff % 864e5) / 36e5);
      const m = Math.floor((diff % 36e5) / 6e4);
      cd = d > 0 ? `Mulai ${d} hari ${h} jam lagi` : h > 0 ? `Mulai ${h} jam ${m} menit lagi` : `Mulai ${m} menit lagi`;
    }
    $("#countdown").textContent = cd;

    // daftar peserta
    $("#peopleCount").textContent = `${f}/${e.quota}`;
    const MAX_EMPTY = 8;
    const tiles = names.map((n, i) => {
      const [a, b] = palette(i + 3);
      return `<div class="person"><span class="person__av" style="--c1:${a};--c2:${b}">${esc(initials(n))}</span><span class="person__name">${esc(n)}</span></div>`;
    });
    if (offline > 0) {
      tiles.push(
        `<div class="person person--offline"><span class="person__av">+${offline}</span><span class="person__name">Daftar via admin</span></div>`
      );
    }
    const empties = Math.min(left, MAX_EMPTY);
    for (let i = 0; i < empties; i++) {
      tiles.push(`<div class="person person--empty"><span class="person__av"></span><span class="person__name">Slot kosong</span></div>`);
    }
    if (left > MAX_EMPTY) {
      tiles.push(`<div class="person person--empty"><span class="person__av person__av--text">+${left - MAX_EMPTY}</span><span class="person__name">slot lagi</span></div>`);
    }
    $("#people").innerHTML = tiles.join("");
    $("#peopleNote").textContent =
      st !== "buka"
        ? G.STATUS_LABEL[st] + "."
        : left === 1
        ? "Tinggal 1 slot terakhir, jangan sampai kehabisan!"
        : `Masih ada ${left} slot. Kamu bisa jadi ${unit} ke-${f + 1}!`;
  }

  /* ---------- Rekomendasi ---------- */
  function renderReco() {
    const others = EVENTS.filter((x) => x.id !== e.id && G.status(x) !== "selesai").sort((a, b) => {
      const score = (x) => (x.level === e.level ? 0 : 1);
      return score(a) - score(b) || G.startDate(a) - G.startDate(b);
    });
    $("#recoTrack").innerHTML = others.slice(0, 6).map(G.eventCard).join("");
  }

  /* ---------- Bagikan ---------- */
  $("#shareBtn").addEventListener("click", async () => {
    const data = { title: e.title, text: `Yuk ikut "${e.title}" — ${G.fmtDate(e)}, ${e.venue}`, url: location.href };
    if (navigator.share) {
      try {
        await navigator.share(data);
      } catch (err) {
        /* dibatalkan pengguna */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(location.href);
      G.toast("Link mabar disalin. Tinggal tempel ke grup WhatsApp!");
    } catch (err) {
      window.open(G.waLink(`${data.text}\n${data.url}`, ""), "_blank", "noopener");
    }
  });

  renderDynamic();
  renderReco();
  clearInterval(timer);
  timer = setInterval(renderDynamic, 60000); // perbarui countdown tiap menit
  G.refresh = () => {
    renderDynamic();
    renderReco();
  };
  }

  // Tunggu jadwal dari Google Sheet (kalau terhubung), lalu bangun halaman
  if (G.sheet.loading) showLoading();
  else build();
  document.addEventListener("gaspolin:counts", () => {
    if (G.sheet.loading) return;
    if (!built) return build();
    // jadwal dari sheet bisa berubah (judul, jam, dll) -> bangun ulang kalau data jadwal berganti
    if (G.sheet.fromSheet && (G.sheet.version || "") !== builtVersion) return build();
    if (G.refresh) G.refresh();
  });
})();
