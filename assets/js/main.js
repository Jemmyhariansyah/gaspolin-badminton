/* =========================================================
   Gaspolin Badminton — interaksi halaman (tanpa backend)
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
  const initials = (name) => name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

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

  /* Ilustrasi lapangan badminton (dipakai jika `image` kosong) */
  function courtArt(seed) {
    const [c1, c2, c3] = PALETTES[seed % PALETTES.length];
    const sx = 70 + ((seed * 53) % 260);
    const sy = 70 + ((seed * 37) % 100);
    const rot = (seed * 47) % 360;
    const id = "g" + seed + Math.random().toString(36).slice(2, 6);
    return `
      <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
          </linearGradient>
        </defs>
        <rect width="400" height="240" fill="url(#${id})"/>
        <circle cx="${360 - (seed * 29) % 120}" cy="${(seed * 41) % 60}" r="90" fill="#fff" opacity=".08"/>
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
    if (item.image) return `<img src="${item.image}" alt="${item.title || item.name}" loading="lazy" />`;
    return courtArt(seed);
  }

  /* ---------- Header: menu mobile + bayangan saat scroll ---------- */
  const header = $(".header");
  const nav = $("#nav");
  const navToggle = $("#navToggle");

  navToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    navToggle.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("no-scroll", open);
  });
  $$("a", nav).forEach((a) =>
    a.addEventListener("click", () => {
      nav.classList.remove("is-open");
      navToggle.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("no-scroll");
    })
  );
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Toast ---------- */
  const toast = $("#toast");
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-show"), 3200);
  }

  /* ---------- Hero thumbnails ---------- */
  $$("[data-court]").forEach((el) => (el.innerHTML = courtArt(+el.dataset.court)));

  /* ---------- Jadwal Mabar ---------- */
  const eventTrack = $("#eventTrack");
  const eventInfo = $("#eventInfo");
  const eventEmpty = $("#eventEmpty");
  const state = { chip: "Semua", city: "", level: "" };

  const typeClass = { Mabar: "tag--lime", Sparring: "tag--pink", Turnamen: "tag--violet" };

  function eventCard(e) {
    const pct = Math.round((e.filled / e.quota) * 100);
    const left = e.quota - e.filled;
    const almost = left <= 2;
    return `
      <article class="card event">
        <div class="card__media">
          ${media(e, e.id)}
          <span class="card__badge">${e.type}</span>
        </div>
        <div class="card__body">
          <h3>${e.title}</h3>
          <div class="tags">
            <span class="tag ${typeClass[e.type] || ""}">${e.level}</span>
            <span class="tag tag--outline">Host: ${e.host}</span>
          </div>
          <ul class="meta">
            <li><svg viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/></svg>${e.venue}, ${e.city}</li>
            <li><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>${e.date}</li>
            <li><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${e.time}</li>
          </ul>
          <div class="slots">
            <div class="slots__bar"><span style="width:${pct}%"></span></div>
            <div class="slots__text"><span>${e.filled}/${e.quota} ${e.type === "Turnamen" ? "tim" : "pemain"}</span><b class="${almost ? "is-hot" : ""}">${almost ? "Sisa " + left + "!" : "Sisa " + left}</b></div>
          </div>
          <div class="card__foot">
            <p class="price">${rupiah(e.price)}<small>${e.priceUnit}</small></p>
            <button class="btn btn--lime btn--sm" data-join="${e.id}">${e.type === "Turnamen" ? "Daftar Tim" : "Gabung"}</button>
          </div>
        </div>
      </article>`;
  }

  function filterEvents() {
    return EVENTS.filter((e) => {
      if (state.chip !== "Semua" && e.level !== state.chip && e.type !== state.chip) return false;
      if (state.city && e.city !== state.city) return false;
      if (state.level && e.level !== state.level && e.level !== "Semua Level") return false;
      return true;
    });
  }

  function renderEvents() {
    const list = filterEvents();
    eventTrack.innerHTML = list.map(eventCard).join("");
    eventEmpty.hidden = list.length > 0;
    eventTrack.scrollLeft = 0;
    const parts = [];
    if (state.city) parts.push(state.city);
    if (state.level) parts.push("level " + state.level);
    eventInfo.innerHTML =
      `${list.length} jadwal tersedia` +
      (parts.length ? ` · ${parts.join(", ")} <button class="link-btn" data-clear>Hapus filter ✕</button>` : "");
  }

  function setChip(value) {
    state.chip = value;
    $$("#eventChips .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.filter === value));
    renderEvents();
  }

  $("#eventChips").addEventListener("click", (ev) => {
    const btn = ev.target.closest(".chip");
    if (btn) setChip(btn.dataset.filter);
  });
  eventInfo.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-clear]")) {
      state.city = "";
      state.level = "";
      $("#searchCity").value = "";
      $("#searchLevel").value = "";
      renderEvents();
      renderVenues();
    }
  });
  $("#resetFilter").addEventListener("click", () => {
    state.city = "";
    state.level = "";
    $("#searchCity").value = "";
    $("#searchLevel").value = "";
    setChip("Semua");
  });

  // Link dengan data-chip (Sparring / Turnamen) langsung memfilter jadwal
  $$("[data-chip]").forEach((a) => a.addEventListener("click", () => setChip(a.dataset.chip)));

  /* ---------- Lapangan ---------- */
  const venueGrid = $("#venueGrid");
  function renderVenues() {
    const list = VENUES.filter((v) => !state.city || v.city === state.city);
    const shown = list.length ? list : VENUES;
    $("#venueInfo").textContent =
      state.city && list.length
        ? `${list.length} lapangan di ${state.city}.`
        : state.city
        ? `Belum ada lapangan di ${state.city}, ini rekomendasi lainnya.`
        : "GOR pilihan member dengan harga dan fasilitas yang transparan.";
    venueGrid.innerHTML = shown
      .map(
        (v) => `
      <article class="card venue">
        <div class="card__media">
          ${media(v, v.id + 3)}
          <span class="card__badge card__badge--light">★ ${v.rating.toFixed(1)} <small>(${v.reviews})</small></span>
        </div>
        <div class="card__body">
          <h3>${v.name}</h3>
          <ul class="meta">
            <li><svg viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/></svg>${v.city}</li>
            <li><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${v.open} · ${v.courts} lapangan</li>
          </ul>
          <div class="facilities">${v.facilities.map((f) => `<span>${f}</span>`).join("")}</div>
          <div class="card__foot">
            <p class="price"><small>Mulai</small> ${rupiah(v.price)}<small>/jam</small></p>
            <button class="btn btn--dark btn--sm" data-venue="${v.id}">Cek Jadwal</button>
          </div>
        </div>
      </article>`
      )
      .join("");
  }

  venueGrid.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-venue]");
    if (!btn) return;
    const v = VENUES.find((x) => x.id === +btn.dataset.venue);
    const msg = `Halo admin ${CONFIG.brand}, saya mau cek jadwal sewa lapangan di ${v.name} (${v.city}).`;
    openWhatsApp(msg);
  });

  /* ---------- Hero search ---------- */
  const citySelect = $("#searchCity");
  [...new Set([...EVENTS.map((e) => e.city), ...VENUES.map((v) => v.city)])]
    .sort()
    .forEach((c) => citySelect.insertAdjacentHTML("beforeend", `<option>${c}</option>`));

  let searchMode = "mabar";
  $$(".search__tabs button").forEach((btn) =>
    btn.addEventListener("click", () => {
      searchMode = btn.dataset.mode;
      $$(".search__tabs button").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      $("#searchLevel").closest(".search__field").classList.toggle("is-hidden", searchMode === "lapangan");
    })
  );

  $("#heroSearch").addEventListener("submit", (ev) => {
    ev.preventDefault();
    state.city = citySelect.value;
    state.level = searchMode === "lapangan" ? "" : $("#searchLevel").value;
    renderVenues();
    if (searchMode === "lapangan") {
      renderEvents();
      $("#lapangan").scrollIntoView({ behavior: "smooth" });
    } else {
      setChip(searchMode === "sparring" ? "Sparring" : "Semua");
      $("#mabar").scrollIntoView({ behavior: "smooth" });
    }
  });

  /* ---------- Carousel arrows ---------- */
  $$("[data-scroll]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const track = document.getElementById(btn.dataset.scroll);
      const card = track.firstElementChild;
      const step = card ? card.getBoundingClientRect().width + 20 : 300;
      track.scrollBy({ left: step * +btn.dataset.dir, behavior: "smooth" });
    })
  );

  /* ---------- Berita ---------- */
  const [featured, ...others] = NEWS;
  const avatar = (name, i) => {
    const [a, b] = PALETTES[(i + 2) % PALETTES.length];
    return `<span class="mini-avatar" style="--c1:${a};--c2:${b}">${initials(name.replace("dr. ", ""))}</span>`;
  };
  $("#newsFeature").innerHTML = `
    <div class="news-feature__media">${media(featured, 20)}</div>
    <div class="news-feature__body">
      <div class="byline">
        ${avatar(featured.author, 0)}
        <div><b>${featured.author}</b><small>${featured.date} · ${featured.read} baca</small></div>
        <span class="tag tag--outline">${featured.tag}</span>
      </div>
      <h3>${featured.title}</h3>
      <p>${featured.excerpt}</p>
      <a href="#berita" class="read-more">Baca selengkapnya ↗</a>
    </div>`;
  $("#newsGrid").innerHTML = others
    .map(
      (n, i) => `
    <article class="card news">
      <div class="card__media">${media(n, 21 + i)}</div>
      <div class="card__body">
        <div class="byline byline--sm">
          ${avatar(n.author, i + 1)}
          <div><b>${n.author}</b><small>${n.date} · ${n.read}</small></div>
          <span class="tag tag--outline">${n.tag}</span>
        </div>
        <h3>${n.title}</h3>
        <p>${n.excerpt}</p>
        <a href="#berita" class="read-more">Baca ↗</a>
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
        <button class="acc__q" aria-expanded="${i === 0}">${it.q}<span class="acc__icon"></span></button>
        <div class="acc__a"><p>${it.a}</p></div>
      </div>`
      )
      .join("");
  }
  faqTabs.innerHTML = FAQ.map((f, i) => `<button role="tab" data-i="${i}">${f.category}</button>`).join("");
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

  /* ---------- Pemain teraktif ---------- */
  $("#playerTrack").innerHTML = PLAYERS.map((p, i) => {
    const [a, b] = PALETTES[i % PALETTES.length];
    return `
      <article class="player" style="--c1:${a};--c2:${b}">
        <span class="player__rank">#${i + 1}</span>
        <div class="player__avatar">${initials(p.name)}</div>
        <h3>${p.name}</h3>
        <p>${p.city}</p>
        <span class="tag tag--glass">${p.level}</span>
        <dl class="player__stats">
          <div><dt>Main</dt><dd>${p.matches}</dd></div>
          <div><dt>Menang</dt><dd>${p.winRate}%</dd></div>
          <div><dt>Poin</dt><dd>${p.points.toLocaleString("id-ID")}</dd></div>
        </dl>
      </article>`;
  }).join("");

  /* ---------- WhatsApp helper ---------- */
  function openWhatsApp(text) {
    const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener");
  }

  /* ---------- Modal gabung mabar ---------- */
  const modal = $("#joinModal");
  let currentEvent = null;
  let lastFocus = null;

  function openModal(e) {
    currentEvent = e;
    lastFocus = document.activeElement;
    $("#modalTag").textContent = e.type + " · " + e.level;
    $("#modalTitle").textContent = e.title;
    $("#modalMeta").textContent = `${e.venue}, ${e.city} — ${e.date}, ${e.time} · ${rupiah(e.price)}${e.priceUnit}`;
    const lvl = $("#joinForm select[name=level]");
    if (["Pemula", "Menengah", "Mahir"].includes(e.level)) lvl.value = e.level;
    modal.hidden = false;
    document.body.classList.add("no-scroll");
    setTimeout(() => $("#joinForm input").focus(), 50);
  }
  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  }
  eventTrack.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-join]");
    if (btn) openModal(EVENTS.find((x) => x.id === +btn.dataset.join));
  });
  $$("[data-close]", modal).forEach((el) => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !modal.hidden) closeModal();
  });
  $("#joinForm").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const msg =
      `Halo ${currentEvent.host}, saya mau ikut "${currentEvent.title}".\n` +
      `Tanggal: ${currentEvent.date}, ${currentEvent.time}\n` +
      `Lokasi: ${currentEvent.venue}, ${currentEvent.city}\n\n` +
      `Nama: ${f.get("nama")}\nNo. WA: ${f.get("wa")}\nLevel: ${f.get("level")}`;
    openWhatsApp(msg);
    ev.target.reset();
    closeModal();
    showToast("Pendaftaran dibuka di WhatsApp. Tinggal kirim pesannya ke host ✔");
  });

  /* ---------- Newsletter ---------- */
  $("#subscribeForm").addEventListener("submit", (ev) => {
    ev.preventDefault();
    ev.target.reset();
    showToast("Terima kasih! Kamu akan dapat info mabar terbaru.");
  });

  /* ---------- Video highlight ---------- */
  $("#videoBtn").addEventListener("click", () => {
    if (CONFIG.highlightVideo) window.open(CONFIG.highlightVideo, "_blank", "noopener");
    else showToast("Video highlight segera hadir 🎬");
  });

  /* ---------- Misc ---------- */
  $("#year").textContent = new Date().getFullYear();
  renderEvents();
  renderVenues();
})();
