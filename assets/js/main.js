/* =========================================================
   Gaspolin Badminton — interaksi beranda (index.html)
   Fungsi bersama ada di common.js (objek G)
   ========================================================= */
(function () {
  "use strict";
  const { $, $$, esc, rupiah, initials, palette, courtArt, media, ICON } = G;

  const upcoming = () =>
    EVENTS.filter((e) => G.status(e) !== "selesai").sort((a, b) => G.startDate(a) - G.startDate(b));

  /* ---------- Hero ---------- */
  $$("[data-court]").forEach((el) => (el.innerHTML = courtArt(+el.dataset.court)));
  $("#statVenues").textContent = VENUES.length;

  function renderNext() {
    const box = $("#nextMabar");
    if (G.sheet.loading) {
      box.innerHTML = `<span class="next-card__label"><span class="live-dot"></span>Memuat jadwal terbaru…</span><div class="next-card__row"><div class="next-card__date sk-bg"></div><div class="next-card__info"><span class="sk sk--title"></span><span class="sk sk--short"></span></div></div>`;
      box.hidden = false;
      return;
    }
    const e = upcoming().find((x) => x.type !== "Turnamen") || upcoming()[0];
    if (!e) return (box.hidden = true);
    const d = G.startDate(e);
    const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", timeZone: "Asia/Jakarta" }).format(d);
    const mon = new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "Asia/Jakarta" }).format(d);
    const wd = new Intl.DateTimeFormat("id-ID", { weekday: "long", timeZone: "Asia/Jakarta" }).format(d);
    const f = G.filled(e);
    const left = G.slotsLeft(e);
    box.innerHTML = `
      <span class="next-card__label"><span class="live-dot"></span>Mabar terdekat</span>
      <div class="next-card__row">
        <div class="next-card__date"><b>${day}</b><span>${mon}</span></div>
        <div class="next-card__info">
          <a href="${G.detailUrl(e)}"><h3>${esc(e.title)}</h3></a>
          <p>${wd} · ${G.fmtTime(e)} · ${esc(e.venue)}</p>
          <div class="slots__bar"><span style="width:${Math.min(100, (f / e.quota) * 100)}%"></span></div>
          <small>${f}/${e.quota} peserta · <b class="${left <= 3 ? "is-hot" : ""}">${left ? "sisa " + left + " slot" : "penuh"}</b></small>
        </div>
        ${G.joinButton(e)}
      </div>`;
    box.hidden = false;
  }

  /* ---------- Jadwal Mabar ---------- */
  const eventTrack = $("#eventTrack");
  const eventInfo = $("#eventInfo");
  const eventEmpty = $("#eventEmpty");
  let chip = "Semua";

  function renderEvents(keepScroll) {
    if (G.sheet.loading) {
      eventTrack.innerHTML = Array.from({ length: 4 }, G.skeletonCard).join("");
      eventEmpty.hidden = true;
      eventInfo.textContent = "Memuat jadwal terbaru…";
      return;
    }
    // "Semua Level" ikut tampil di filter Pemula/Menengah/Mahir; rentang level tampil di tiap level yang dicakup
    const match = (e) =>
      chip === "Semua" ||
      e.type === chip ||
      (chip !== "Turnamen" && (e.levels.includes(chip) || e.levels.includes("Semua Level")));
    const list = EVENTS.filter(match).sort((a, b) => {
      const done = (e) => (G.status(e) === "selesai" ? 1 : 0);
      return done(a) - done(b) || G.startDate(a) - G.startDate(b);
    });
    const x = eventTrack.scrollLeft;
    eventTrack.innerHTML = list.map(G.eventCard).join("");
    eventEmpty.hidden = list.length > 0;
    eventTrack.scrollLeft = keepScroll ? x : 0;
    const open = list.filter((e) => G.status(e) === "buka").length;
    eventInfo.textContent = `${list.length} jadwal · ${open} masih bisa didaftar`;
  }
  function setChip(value) {
    chip = value;
    $$("#eventChips .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.filter === value));
    renderEvents();
  }
  $("#eventChips").addEventListener("click", (ev) => {
    const btn = ev.target.closest(".chip");
    if (btn) setChip(btn.dataset.filter);
  });
  $("#resetFilter").addEventListener("click", () => setChip("Semua"));

  /* ---------- Jadwal rutin & lokasi ---------- */
  const DAY_COLORS = { Rabu: ["#2563eb", "#0ea5e9"], Jumat: ["#7c3aed", "#db2777"], Minggu: ["#16a34a", "#84cc16"] };
  function renderRoutine() {
    $("#routineGrid").innerHTML = Object.values(SESSIONS)
      .map((s) => {
        const v = VENUES.find((x) => x.id === s.venueId) || {};
        const next = upcoming().find((e) => e.day === s.day && e.venue === v.name && e.type !== "Turnamen");
        const [c1, c2] = DAY_COLORS[s.day] || ["#0f1b3d", "#1d4ed8"];
        const q = encodeURIComponent(v.mapsQuery || `${v.name}, ${v.city}`);
        return `
        <article class="routine">
          <div class="routine__top" style="--c1:${c1};--c2:${c2}">
            <span class="routine__day">${esc(s.day)}</span>
            <span class="routine__time">${s.start.replace(":", ".")} – ${s.end.replace(":", ".")} WIB</span>
          </div>
          <div class="routine__body">
            <div class="routine__head">
              <h3>${esc(s.title)}</h3>
              <span class="tag tag--lime">${esc(s.level)}</span>
            </div>
            <ul class="meta">
              <li>${ICON.pin}<span><b>${esc(v.name || "-")}</b><br />${esc(v.address || "")}</span></li>
              <li><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14"/></svg>${v.courts || "-"} lapangan · kuota ${s.quota} orang</li>
            </ul>
            <div class="facilities">${(v.facilities || []).map((f) => `<span>${esc(f)}</span>`).join("")}</div>
            <div class="routine__foot">
              <p class="price">${rupiah(s.price)}<small>${esc(s.priceUnit)}</small></p>
              <a class="d-link" href="https://www.google.com/maps/dir/?api=1&destination=${q}" target="_blank" rel="noopener">Petunjuk Jalan ↗</a>
            </div>
            ${
              next
                ? `<a class="btn btn--dark btn--block btn--sm" href="${G.detailUrl(next)}">Jadwal terdekat: ${G.fmtDate(next)}</a>`
                : `<span class="btn btn--block btn--sm btn--disabled">Jadwal berikutnya segera diumumkan</span>`
            }
          </div>
        </article>`;
      })
      .join("");
  }

  /* ---------- Banner event spesial ---------- */
  function renderPromo() {
    const sec = $("#event-spesial");
    // Prioritas: baris dengan kolom Banner = Ya di sheet, lalu FEATURED_EVENT_ID di data.js
    const e =
      upcoming().find((x) => x.featured) ||
      (G.sheet.fromSheet ? null : EVENTS.find((x) => String(x.id) === String(FEATURED_EVENT_ID)));
    if (G.sheet.loading || !e || G.status(e) === "selesai") return (sec.hidden = true);
    sec.hidden = false;
    $("#promoDate").textContent = `${G.fmtDate(e)} · ${e.venue}`;
    $("#promoTitle").textContent = e.title;
    $("#promoDesc").textContent = (e.description || [])[0] || "";
    $("#promoJoin").innerHTML = G.joinButton(e, "lg");
    $("#promoDetail").href = G.detailUrl(e);
  }

  /* ---------- Member teraktif ---------- */
  $("#playerTrack").innerHTML = PLAYERS.map((p, i) => {
    const [a, b] = palette(i);
    return `
      <article class="player" style="--c1:${a};--c2:${b}">
        <span class="player__rank">#${i + 1}</span>
        <div class="player__avatar">${initials(p.name)}</div>
        <h3>${esc(p.name)}</h3>
        <p>Member Gaspolin</p>
        <span class="tag tag--glass">${esc(p.level)}</span>
        <dl class="player__stats">
          <div><dt>Hadir</dt><dd>${p.sessions}x</dd></div>
          <div><dt>Menang</dt><dd>${p.winRate}%</dd></div>
          <div><dt>Poin</dt><dd>${p.points.toLocaleString("id-ID")}</dd></div>
        </dl>
      </article>`;
  }).join("");

  /* ---------- Carousel arrows ---------- */
  $$("[data-scroll]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const track = document.getElementById(btn.dataset.scroll);
      const card = track.firstElementChild;
      const step = card ? card.getBoundingClientRect().width + 20 : 300;
      track.scrollBy({ left: step * +btn.dataset.dir, behavior: "smooth" });
    })
  );

  /* ---------- Kabar ---------- */
  const [featured, ...others] = NEWS;
  const avatar = (name, i) => {
    const [a, b] = palette(i + 2);
    return `<span class="mini-avatar" style="--c1:${a};--c2:${b}">${initials(name)}</span>`;
  };
  if (featured) {
    $("#newsFeature").innerHTML = `
      <div class="news-feature__media">${media(featured, 20)}</div>
      <div class="news-feature__body">
        <div class="byline">
          ${avatar(featured.author, 0)}
          <div><b>${esc(featured.author)}</b><small>${esc(featured.date)} · ${esc(featured.read)} baca</small></div>
          <span class="tag tag--outline">${esc(featured.tag)}</span>
        </div>
        <h3>${esc(featured.title)}</h3>
        <p>${esc(featured.excerpt)}</p>
      </div>`;
  }
  $("#newsGrid").innerHTML = others
    .slice(0, 3)
    .map(
      (n, i) => `
    <article class="card news">
      <div class="card__media">${media(n, 21 + i)}</div>
      <div class="card__body">
        <div class="byline byline--sm">
          ${avatar(n.author, i + 1)}
          <div><b>${esc(n.author)}</b><small>${esc(n.date)} · ${esc(n.read)}</small></div>
          <span class="tag tag--outline">${esc(n.tag)}</span>
        </div>
        <h3>${esc(n.title)}</h3>
        <p>${esc(n.excerpt)}</p>
      </div>
    </article>`
    )
    .join("");

  /* ---------- FAQ ---------- */
  const faqTabs = $("#faqTabs");
  const faqList = $("#faqList");
  function renderFaq(idx) {
    $$("button", faqTabs).forEach((b, i) => {
      b.classList.toggle("is-active", i === idx);
      b.setAttribute("aria-selected", String(i === idx));
    });
    faqList.innerHTML = FAQ[idx].items
      .map(
        (it, i) => `
      <div class="acc ${i === 0 ? "is-open" : ""}">
        <button class="acc__q" aria-expanded="${i === 0}">${esc(it.q)}<span class="acc__icon"></span></button>
        <div class="acc__a"><p>${esc(it.a)}</p></div>
      </div>`
      )
      .join("");
  }
  faqTabs.innerHTML = FAQ.map((f, i) => `<button role="tab" data-i="${i}">${esc(f.category)}</button>`).join("");
  faqTabs.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (b) renderFaq(+b.dataset.i);
  });
  faqList.addEventListener("click", (ev) => {
    const q = ev.target.closest(".acc__q");
    if (!q) return;
    const item = q.parentElement;
    const open = !item.classList.contains("is-open");
    $$(".acc", faqList).forEach((a) => {
      a.classList.remove("is-open");
      $(".acc__q", a).setAttribute("aria-expanded", "false");
    });
    if (open) {
      item.classList.add("is-open");
      q.setAttribute("aria-expanded", "true");
    }
  });
  renderFaq(0);

  /* ---------- Video highlight ---------- */
  $("#videoBtn").addEventListener("click", () => {
    if (CONFIG.highlightVideo) window.open(CONFIG.highlightVideo, "_blank", "noopener");
    else G.toast("Video highlight segera hadir 🎬");
  });

  /* ---------- Render awal + update saat data sheet masuk ---------- */
  function renderLive(keepScroll) {
    renderNext();
    renderEvents(keepScroll);
    renderRoutine();
    renderPromo();
  }
  renderLive();
  document.addEventListener("gaspolin:counts", () => renderLive(true));
})();
