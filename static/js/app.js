/* =========================================================
   Horizon Stream — asosiy JavaScript
   ---------------------------------------------------------
   Har bir HTML sahifada <body data-page="..."> bor.
   Shu atributga qarab kerakli funksiya ishga tushadi.
   ========================================================= */

/* ---------------------------------------------------------
   1. API QATLAMI
   Admin paneldan e'lon qilingan filmlarni Django API'dan oladi.
   --------------------------------------------------------- */
const API = {
  async getMovies() {
    const response = await fetch("/api/movies/");
    if (!response.ok) throw new Error("Filmlarni yuklab bo'lmadi.");
    return response.json();
  },
  async getMovie(id) {
    if (!/^\d+$/.test(id || "")) return null;
    const response = await fetch(`/api/movies/${id}/`);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error("Filmni yuklab bo'lmadi.");
    return response.json();
  }
};

/* ---------------------------------------------------------
   2. LOCALSTORAGE YORDAMCHILARI
   (foydalanuvchi, sevimlilar, izohlar — backendga o'tkaziladi)
   --------------------------------------------------------- */
const Store = {
  get(key, def) {
    try { return JSON.parse(localStorage.getItem(key)) ?? def; }
    catch { return def; }
  },
  set(key, val) { localStorage.setItem(key, JSON.stringify(val)); }
};

const Auth = {
  user() { return Store.get("hs_user", null); },
  login(user) { Store.set("hs_user", user); },
  logout() { localStorage.removeItem("hs_user"); }
};

const Favorites = {
  list() { return Store.get("hs_favorites", []); },
  has(id) { return this.list().includes(id); },
  toggle(id) {
    const list = this.list();
    const i = list.indexOf(id);
    if (i === -1) list.push(id); else list.splice(i, 1);
    Store.set("hs_favorites", list);
    return i === -1; // true = qo'shildi
  }
};

/* ---------------------------------------------------------
   3. UMUMIY YORDAMCHILAR
   --------------------------------------------------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function toast(msg, type = "") {
  let box = $(".toast-box");
  if (!box) {
    box = document.createElement("div");
    box.className = "toast-box";
    document.body.appendChild(box);
  }
  const t = document.createElement("div");
  t.className = `toast ${type}`;
  t.textContent = msg;
  box.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

function typeLabel(type) { return type === "series" ? "Serial" : "Film"; }

function gradient(m) {
  return `linear-gradient(135deg, ${m.colors[0]}, ${m.colors[1]})`;
}

/* Poster: agar m.poster (rasm URL) bo'lsa — rasm, bo'lmasa gradient */
function posterHTML(m) {
  if (m.poster) {
    return `<img src="${escapeHTML(m.poster)}" alt="${escapeHTML(m.title)}" loading="lazy">`;
  }
  return `
    <div class="poster-fallback" style="background:${gradient(m)}">
      <div class="pf-title">${escapeHTML(m.title)}</div>
      <div class="pf-year">${m.year}</div>
    </div>`;
}

function backdropStyle(m) {
  if (m.backdrop) return `background:url('${escapeHTML(m.backdrop)}') center/cover`;
  return `background:${gradient(m)}`;
}

function cardHTML(m) {
  return `
    <a class="card" href="movie.html?id=${m.id}">
      <div class="card-poster">
        <span class="card-badge">★ ${m.rating.toFixed(1)}</span>
        ${m.type === "series" ? `<span class="card-type">SERIAL</span>` : ""}
        ${posterHTML(m)}
        <div class="card-overlay"><div class="play-circle">▶</div></div>
      </div>
      <div class="card-info">
        <div class="card-title">${escapeHTML(m.title)}</div>
        <div class="card-sub">${m.year}${m.genres.length ? " · " + escapeHTML(m.genres[0]) : ""}</div>
      </div>
    </a>`;
}

function rowHTML(title, movies, link) {
  if (!movies.length) return "";
  return `
    <section class="section">
      <div class="container">
        <div class="section-head">
          <h2 class="section-title">${title}</h2>
          ${link ? `<a class="section-link" href="${link}">Barchasi →</a>` : ""}
        </div>
        <div class="row-wrap">
          <button class="row-arrow left" aria-label="Chapga">‹</button>
          <div class="row">${movies.map(cardHTML).join("")}</div>
          <button class="row-arrow right" aria-label="O'ngga">›</button>
        </div>
      </div>
    </section>`;
}

function bindRowArrows(root = document) {
  $$(".row-wrap", root).forEach(wrap => {
    const row = $(".row", wrap);
    $(".row-arrow.left", wrap).onclick = () => row.scrollBy({ left: -row.clientWidth * 0.8 });
    $(".row-arrow.right", wrap).onclick = () => row.scrollBy({ left: row.clientWidth * 0.8 });
  });
}

function favButtonHTML(id) {
  const on = Favorites.has(id);
  return `<button class="btn btn-ghost ${on ? "active" : ""}" data-fav="${id}">
            ${on ? "✓ Sevimlilarda" : "+ Sevimlilarga"}
          </button>`;
}

function bindFavButtons(root = document) {
  $$("[data-fav]", root).forEach(btn => {
    btn.onclick = () => {
      const id = Number(btn.dataset.fav);
      const added = Favorites.toggle(id);
      btn.classList.toggle("active", added);
      btn.textContent = added ? "✓ Sevimlilarda" : "+ Sevimlilarga";
      toast(added ? "Sevimlilarga qo'shildi" : "Sevimlilardan olib tashlandi", added ? "success" : "");
    };
  });
}

/* ---------------------------------------------------------
   4. HEADER VA FOOTER
   (Backendda — Django/Flask — bularni base.html shabloniga ko'chirasiz)
   --------------------------------------------------------- */
function renderHeader() {
  const page = document.body.dataset.page;
  const user = Auth.user();
  const params = new URLSearchParams(location.search);
  const typeParam = params.get("type");

  const navLinks = [
    { href: "index.html", label: "Bosh sahifa", active: page === "home" },
    { href: "catalog.html?type=movie", label: "Filmlar", active: page === "catalog" && typeParam === "movie" },
    { href: "catalog.html?type=series", label: "Seriallar", active: page === "catalog" && typeParam === "series" },
    { href: "catalog.html", label: "Katalog", active: page === "catalog" && !typeParam },
    { href: "favorites.html", label: "Sevimlilar", active: page === "favorites" }
  ];

  const userHTML = user
    ? `<div class="user-chip" title="Chiqish uchun bosing" id="logoutBtn" role="button">
         <div class="avatar">${escapeHTML(user.name[0].toUpperCase())}</div>
         <span class="name">${escapeHTML(user.name)}</span>
       </div>`
    : `<a class="btn btn-primary btn-sm" href="login.html">Kirish</a>`;

  const searchForm = cls => `
    <form class="search-form ${cls}" action="catalog.html">
      <span class="icon">⌕</span>
      <input type="search" name="q" placeholder="Film yoki serial qidirish..." value="${escapeHTML(params.get("q") || "")}">
    </form>`;

  $("#header").outerHTML = `
    <header class="header">
      <div class="container">
        <a class="logo" href="index.html">
          <div class="logo-mark">▶</div>
          <span>Horizon <b>Stream</b></span>
        </a>
        <nav class="nav" id="nav">
          ${navLinks.map(l => `<a href="${l.href}" class="${l.active ? "active" : ""}">${l.label}</a>`).join("")}
          ${searchForm("mobile-search")}
        </nav>
        <div class="header-right">
          ${searchForm("")}
          ${userHTML}
          <button class="burger" id="burger" aria-label="Menyu">☰</button>
        </div>
      </div>
    </header>`;

  $("#burger").onclick = () => $("#nav").classList.toggle("open");

  const logoutBtn = $("#logoutBtn");
  if (logoutBtn) {
    logoutBtn.onclick = () => {
      if (confirm("Hisobdan chiqmoqchimisiz?")) {
        Auth.logout();
        location.reload();
      }
    };
  }
}

function renderFooter() {
  const el = $("#footer");
  if (!el) return;
  el.outerHTML = `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a class="logo" href="index.html">
              <div class="logo-mark">▶</div>
              <span>Horizon <b>Stream</b></span>
            </a>
            <p class="footer-about">Sevimli film va seriallaringizni istalgan vaqtda, istalgan joyda yuqori sifatda tomosha qiling.</p>
          </div>
          <div>
            <h4>Bo'limlar</h4>
            <ul>
              <li><a href="catalog.html?type=movie">Filmlar</a></li>
              <li><a href="catalog.html?type=series">Seriallar</a></li>
              <li><a href="catalog.html?genre=Multfilm">Multfilmlar</a></li>
            </ul>
          </div>
          <div>
            <h4>Hisob</h4>
            <ul>
              <li><a href="login.html">Kirish</a></li>
              <li><a href="register.html">Ro'yxatdan o'tish</a></li>
              <li><a href="favorites.html">Sevimlilar</a></li>
            </ul>
          </div>
          <div>
            <h4>Aloqa</h4>
            <ul>
              <li><a href="#">Telegram</a></li>
              <li><a href="#">Instagram</a></li>
              <li><a href="#">Yordam</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">© ${new Date().getFullYear()} Horizon Stream. Barcha huquqlar himoyalangan.</div>
      </div>
    </footer>`;
}

/* ---------------------------------------------------------
   5. SAHIFALAR
   --------------------------------------------------------- */

/* ===== Bosh sahifa ===== */
async function initHome() {
  const movies = await API.getMovies();
  const featuredMovies = movies.filter(m => m.featured);
  const featured = featuredMovies.length ? featuredMovies : movies.slice(0, 1);

  // Hero slayder
  const hero = $("#hero");
  hero.hidden = movies.length === 0;
  if (!movies.length) {
    $("#rows").innerHTML = `<div class="container empty"><h3>Hozircha filmlar yo'q</h3><p>Yangi filmlar tez orada qo'shiladi.</p></div>`;
    return;
  }
  hero.innerHTML = featured.map((m, i) => `
    <div class="hero-slide ${i === 0 ? "active" : ""}">
      <div class="hero-bg" style="${backdropStyle(m)}"></div>
      <div class="container">
        <div class="hero-content">
          <span class="hero-badge">${i === 0 ? "🔥 Yangi premyera" : "⭐ Tavsiya etamiz"}</span>
          <h1 class="hero-title">${escapeHTML(m.title)}</h1>
          <div class="meta">
            <span class="rating">★ ${m.rating.toFixed(1)}</span>
            <span>${m.year}</span>
            <span>${escapeHTML(m.duration)}</span>
            <span class="age">${m.age}</span>
            <span>${m.genres.map(escapeHTML).join(", ")}</span>
          </div>
          <p class="hero-desc">${escapeHTML(m.description)}</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="movie.html?id=${m.id}#player">▶ Tomosha qilish</a>
            ${favButtonHTML(m.id)}
          </div>
        </div>
      </div>
    </div>`).join("") +
    `<div class="hero-dots">${featured.map((_, i) => `<button class="${i === 0 ? "active" : ""}" aria-label="Slayd ${i + 1}"></button>`).join("")}</div>`;

  const slides = $$(".hero-slide", hero);
  const dots = $$(".hero-dots button", hero);
  let current = 0;
  const show = i => {
    slides[current].classList.remove("active");
    dots[current].classList.remove("active");
    current = i;
    slides[current].classList.add("active");
    dots[current].classList.add("active");
  };
  dots.forEach((d, i) => d.onclick = () => { show(i); restart(); });
  let timer;
  const restart = () => {
    clearInterval(timer);
    timer = setInterval(() => show((current + 1) % slides.length), 7000);
  };
  if (slides.length > 1) restart();

  // Qatorlar
  const byRating = [...movies].sort((a, b) => b.rating - a.rating);
  $("#rows").innerHTML =
    rowHTML("🔥 Trenddagilar", movies.filter(m => m.trending), "catalog.html?sort=rating") +
    rowHTML("🆕 Yangi qo'shilganlar", movies.filter(m => m.isNew), "catalog.html?sort=new") +
    rowHTML("📺 Seriallar", movies.filter(m => m.type === "series"), "catalog.html?type=series") +
    rowHTML("🏆 Eng yuqori reyting", byRating.slice(0, 10), "catalog.html?sort=rating") +
    rowHTML("🇺🇿 O'zbek kinolari", movies.filter(m => m.country === "O'zbekiston"), null) +
    rowHTML("👨‍👩‍👧 Oilaviy va multfilmlar", movies.filter(m => m.genres.some(g => g === "Oilaviy" || g === "Multfilm")), "catalog.html?genre=Multfilm");

  bindRowArrows();
  bindFavButtons();
}

/* ===== Katalog ===== */
async function initCatalog() {
  const movies = await API.getMovies();
  const params = new URLSearchParams(location.search);

  const state = {
    type: params.get("type") || "all",
    genre: params.get("genre") || "",
    year: params.get("year") || "",
    sort: params.get("sort") || "rating",
    q: params.get("q") || ""
  };

  // Janr va yil ro'yxatini ma'lumotdan yig'amiz
  const genres = [...new Set(movies.flatMap(m => m.genres))].sort();
  const years = [...new Set(movies.map(m => m.year))].sort((a, b) => b - a);

  $("#genreSelect").innerHTML = `<option value="">Barcha janrlar</option>` +
    genres.map(g => `<option ${g === state.genre ? "selected" : ""}>${escapeHTML(g)}</option>`).join("");
  $("#yearSelect").innerHTML = `<option value="">Barcha yillar</option>` +
    years.map(y => `<option ${String(y) === state.year ? "selected" : ""}>${y}</option>`).join("");
  $("#sortSelect").value = state.sort;
  $("#searchInput").value = state.q;

  const title = { all: "Katalog", movie: "Filmlar", series: "Seriallar" };

  function render() {
    $$("#typeTabs button").forEach(b => b.classList.toggle("active", b.dataset.type === state.type));
    $("#pageTitle").textContent = state.q ? `"${state.q}" bo'yicha qidiruv` : title[state.type];

    const q = state.q.trim().toLowerCase();
    let list = movies.filter(m =>
      (state.type === "all" || m.type === state.type) &&
      (!state.genre || m.genres.includes(state.genre)) &&
      (!state.year || String(m.year) === state.year) &&
      (!q || m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q))
    );

    const sorters = {
      rating: (a, b) => b.rating - a.rating,
      new: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      old: (a, b) => a.year - b.year,
      title: (a, b) => a.title.localeCompare(b.title)
    };
    list.sort(sorters[state.sort] || sorters.rating);

    $("#resultCount").textContent = `${list.length} ta natija topildi`;
    $("#grid").innerHTML = list.length
      ? list.map(cardHTML).join("")
      : `<div class="empty" style="grid-column:1/-1">
           <div class="empty-icon">🎬</div>
           <h3>Hech narsa topilmadi</h3>
           <p>Filtrlarni o'zgartirib ko'ring</p>
         </div>`;

    // URL ni yangilaymiz (sahifa qayta yuklanmaydi)
    const p = new URLSearchParams();
    if (state.type !== "all") p.set("type", state.type);
    if (state.genre) p.set("genre", state.genre);
    if (state.year) p.set("year", state.year);
    if (state.sort !== "rating") p.set("sort", state.sort);
    if (state.q) p.set("q", state.q);
    history.replaceState(null, "", "catalog.html" + (p.toString() ? "?" + p : ""));
  }

  $$("#typeTabs button").forEach(b => b.onclick = () => { state.type = b.dataset.type; render(); });
  $("#genreSelect").onchange = e => { state.genre = e.target.value; render(); };
  $("#yearSelect").onchange = e => { state.year = e.target.value; render(); };
  $("#sortSelect").onchange = e => { state.sort = e.target.value; render(); };
  $("#searchInput").oninput = e => { state.q = e.target.value; render(); };
  $("#resetBtn").onclick = () => {
    Object.assign(state, { type: "all", genre: "", year: "", sort: "rating", q: "" });
    $("#genreSelect").value = ""; $("#yearSelect").value = "";
    $("#sortSelect").value = "rating"; $("#searchInput").value = "";
    render();
  };

  render();
}

// Oddiy YouTube havolasini pleyer uchun embed manziliga aylantirish.
function youtubeEmbedURL(value) {
  try {
    const url = new URL(value);
    if (!["https:", "http:"].includes(url.protocol)) return null;
    const host = url.hostname.toLowerCase();
    let id;
    if (host === "youtu.be") {
      id = url.pathname.split("/")[1];
    } else if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(host)) {
      const parts = url.pathname.split("/");
      id = url.pathname === "/watch" ? url.searchParams.get("v")
        : ["embed", "shorts", "live"].includes(parts[1]) ? parts[2] : null;
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id || "")
      ? `https://www.youtube.com/embed/${id}?playsinline=1` : null;
  } catch {
    return null;
  }
}

function videoPlayerHTML(movie) {
  if (!movie.video) return `<div class="empty"><p>Video hali qo'shilmagan.</p></div>`;
  const embedURL = youtubeEmbedURL(movie.video);
  if (embedURL) {
    return `<iframe id="youtubeVideo" src="${escapeHTML(embedURL)}"
      title="${escapeHTML(movie.title)} — YouTube video"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  }
  return `<video id="video" controls preload="metadata" playsinline>
    <source src="${escapeHTML(movie.video)}" type="video/mp4">
    Brauzeringiz video formatini qo'llab-quvvatlamaydi.
  </video>`;
}

/* ===== Film sahifasi ===== */
async function initMovie() {
  const id = new URLSearchParams(location.search).get("id");
  const m = await API.getMovie(id);
  const root = $("#movieRoot");

  if (!m) {
    root.innerHTML = `
      <div class="container empty">
        <div class="empty-icon">😕</div>
        <h3>Film topilmadi</h3>
        <p>Bunday film mavjud emas yoki o'chirilgan.</p>
        <a class="btn btn-primary" href="catalog.html">Katalogga qaytish</a>
      </div>`;
    return;
  }

  document.title = `${m.title} — Horizon Stream`;
  const seasons = (m.seasons || []).filter(s => s.episodes.length);
  const initialVideo = m.type === "series" && seasons.length ? seasons[0].episodes[0] : m;

  const playerHTML = item => `${videoPlayerHTML(item)}${youtubeEmbedURL(item.video)
    ? `<a class="youtube-link" href="${escapeHTML(item.video)}" target="_blank" rel="noopener noreferrer">YouTube'da ochish ↗</a>` : ""}`;

  root.innerHTML = `
    <section class="movie-hero">
      <div class="hero-bg" style="${backdropStyle(m)}"></div>
      <div class="container">
        <div class="movie-top">
          <div class="card-poster">${posterHTML(m)}</div>
          <div>
            <h1 class="movie-title">${escapeHTML(m.title)}</h1>
            <div class="meta">
              <span class="rating">★ ${m.rating.toFixed(1)}</span>
              <span>${m.year}</span>
              <span>${escapeHTML(m.duration)}</span>
              <span class="age">${m.age}</span>
              <span>${typeLabel(m.type)}</span>
            </div>
            <div class="genres">
              ${m.genres.map(g => `<a class="genre-tag" href="catalog.html?genre=${encodeURIComponent(g)}">${escapeHTML(g)}</a>`).join("")}
            </div>
            <p class="movie-desc">${escapeHTML(m.description)}</p>
            <dl class="info-table">
              <dt>Davlat</dt><dd>${escapeHTML(m.country)}</dd>
              <dt>Yil</dt><dd>${m.year}</dd>
              <dt>Turi</dt><dd>${typeLabel(m.type)}</dd>
              <dt>Davomiyligi</dt><dd>${escapeHTML(m.duration)}</dd>
              <dt>Yosh chegarasi</dt><dd>${m.age}</dd>
            </dl>
            <div class="hero-actions">
              <a class="btn btn-primary" href="#player">▶ Tomosha qilish</a>
              ${favButtonHTML(m.id)}
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="player-section" id="player">
      <div class="container">
        <h2 class="section-title" style="margin-bottom:16px">Onlayn tomosha</h2>
        <div class="player" id="videoPlayer">
          ${playerHTML(initialVideo)}
        </div>
        <p class="now-playing" id="nowPlaying"></p>
        ${m.type === "series" && seasons.length ? `
          <div class="episodes">
            <div class="tabs season-tabs" id="seasonTabs">
              ${seasons.map((s, i) => `<button data-season="${s.n}" class="${i === 0 ? "active" : ""}">${s.n}-mavsum</button>`).join("")}
            </div>
            <div class="episode-grid" id="episodeGrid"></div>
          </div>` : ""}
      </div>
    </section>

    <div id="similar"></div>

    <section class="comments">
      <div class="container">
        <h2 class="section-title" style="margin-bottom:16px">Izohlar</h2>
        <div id="commentFormWrap"></div>
        <div id="commentList"></div>
      </div>
    </section>`;

  bindFavButtons(root);

  // --- Seriyalar ---
  const nowPlaying = $("#nowPlaying");
  if (m.type === "series" && seasons.length) {
    let season = seasons[0].n;
    let episode = seasons[0].episodes[0].n;

    const showEpisode = () => {
      const selectedSeason = seasons.find(s => s.n === season);
      const selectedEpisode = selectedSeason.episodes.find(ep => ep.n === episode);
      $("#videoPlayer").innerHTML = playerHTML(selectedEpisode);
      renderEpisodes();
    };

    const renderEpisodes = () => {
      const s = seasons.find(x => x.n === season);
      $("#episodeGrid").innerHTML = s.episodes.map(ep =>
        `<button class="episode-btn ${ep.n === episode ? "active" : ""}" data-ep="${ep.n}" title="${escapeHTML(ep.title)}">${ep.n}-qism</button>`
      ).join("");
      $$(".episode-btn").forEach(b => b.onclick = () => {
        episode = Number(b.dataset.ep);
        showEpisode();
      });
      nowPlaying.innerHTML = `Hozir: <b>${season}-mavsum, ${episode}-qism</b>`;
    };

    $$("#seasonTabs button").forEach(b => b.onclick = () => {
      $$("#seasonTabs button").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      season = Number(b.dataset.season);
      episode = seasons.find(s => s.n === season).episodes[0].n;
      showEpisode();
    });
    renderEpisodes();
  } else {
    nowPlaying.innerHTML = `Hozir: <b>${escapeHTML(m.title)}</b> (${m.year})`;
  }

  // --- O'xshash filmlar ---
  const all = await API.getMovies();
  const similar = all
    .filter(x => x.id !== m.id && x.genres.some(g => m.genres.includes(g)))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 12);
  $("#similar").innerHTML = rowHTML("O'xshash filmlar", similar, m.genres.length ? `catalog.html?genre=${encodeURIComponent(m.genres[0])}` : "catalog.html");
  bindRowArrows($("#similar"));

  // --- Izohlar (hozircha localStorage) ---
  const key = `hs_comments_${m.id}`;
  const user = Auth.user();

  const renderComments = () => {
    const list = Store.get(key, []);
    $("#commentList").innerHTML = list.length
      ? list.map(c => `
          <div class="comment">
            <div class="avatar">${escapeHTML(c.name[0].toUpperCase())}</div>
            <div>
              <div class="comment-head"><b>${escapeHTML(c.name)}</b><span>${new Date(c.date).toLocaleString("uz-UZ")}</span></div>
              <p>${escapeHTML(c.text)}</p>
            </div>
          </div>`).join("")
      : `<p style="color:var(--muted)">Hozircha izohlar yo'q. Birinchi bo'lib fikr bildiring!</p>`;
  };

  if (user) {
    $("#commentFormWrap").innerHTML = `
      <form class="comment-form" id="commentForm">
        <textarea name="text" placeholder="Fikringizni yozing..." maxlength="1000" required></textarea>
        <button class="btn btn-primary btn-sm" type="submit">Yuborish</button>
      </form>`;
    $("#commentForm").onsubmit = e => {
      e.preventDefault();
      const text = e.target.elements.text.value.trim();
      if (!text) return;
      const list = Store.get(key, []);
      list.unshift({ name: user.name, text, date: Date.now() });
      Store.set(key, list);
      e.target.reset();
      renderComments();
      toast("Izoh qo'shildi", "success");
    };
  } else {
    $("#commentFormWrap").innerHTML = `
      <div class="login-hint">Izoh qoldirish uchun <a href="login.html">tizimga kiring</a>.</div>`;
  }
  renderComments();

  if (location.hash === "#player") $("#player").scrollIntoView();
}

/* ===== Sevimlilar ===== */
async function initFavorites() {
  const movies = await API.getMovies();
  const ids = Favorites.list();
  const list = movies.filter(m => ids.includes(m.id));
  $("#grid").innerHTML = list.length
    ? list.map(cardHTML).join("")
    : `<div class="empty" style="grid-column:1/-1">
         <div class="empty-icon">💛</div>
         <h3>Sevimlilar ro'yxati bo'sh</h3>
         <p>Yoqqan filmlarni "+ Sevimlilarga" tugmasi orqali qo'shing</p>
         <a class="btn btn-primary" href="catalog.html">Katalogni ko'rish</a>
       </div>`;
}

/* ===== Kirish / Ro'yxatdan o'tish ===== */
function setError(input, msg) {
  const field = input.closest(".field");
  field.classList.toggle("invalid", !!msg);
  $(".error", field).textContent = msg || "";
  return !msg;
}

function initLogin() {
  const form = $("#loginForm");
  form.onsubmit = e => {
    e.preventDefault();
    const { email, password } = form.elements;
    let ok = true;
    ok = setError(email, /^\S+@\S+\.\S+$/.test(email.value) ? "" : "To'g'ri email kiriting") && ok;
    ok = setError(password, password.value.length >= 6 ? "" : "Parol kamida 6 ta belgi") && ok;
    if (!ok) return;

    // BACKEND: bu yerda fetch('/api/login', { method:'POST', body: ... }) bo'ladi
    const users = Store.get("hs_users", []);
    const found = users.find(u => u.email === email.value.toLowerCase());
    if (!found || found.password !== password.value) {
      toast("Email yoki parol noto'g'ri", "error");
      return;
    }
    Auth.login({ name: found.name, email: found.email });
    toast("Xush kelibsiz!", "success");
    setTimeout(() => location.href = "index.html", 600);
  };
}

function initRegister() {
  const form = $("#registerForm");
  form.onsubmit = e => {
    e.preventDefault();
    const { name, email, password, password2 } = form.elements;
    let ok = true;
    ok = setError(name, name.value.trim().length >= 2 ? "" : "Ism kamida 2 ta harf") && ok;
    ok = setError(email, /^\S+@\S+\.\S+$/.test(email.value) ? "" : "To'g'ri email kiriting") && ok;
    ok = setError(password, password.value.length >= 6 ? "" : "Parol kamida 6 ta belgi") && ok;
    ok = setError(password2, password2.value === password.value ? "" : "Parollar mos emas") && ok;
    if (!ok) return;

    // BACKEND: bu yerda fetch('/api/register', { method:'POST', body: ... }) bo'ladi
    // DIQQAT: localStorage'da parol saqlash faqat demo uchun! Haqiqiy loyihada parol
    // faqat serverda, hash qilingan holda saqlanadi.
    const users = Store.get("hs_users", []);
    if (users.some(u => u.email === email.value.toLowerCase())) {
      setError(email, "Bu email allaqachon ro'yxatdan o'tgan");
      return;
    }
    const user = { name: name.value.trim(), email: email.value.toLowerCase(), password: password.value };
    users.push(user);
    Store.set("hs_users", users);
    Auth.login({ name: user.name, email: user.email });
    toast("Ro'yxatdan muvaffaqiyatli o'tdingiz!", "success");
    setTimeout(() => location.href = "index.html", 600);
  };
}

/* ---------------------------------------------------------
   6. ISHGA TUSHIRISH
   --------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", async () => {
  renderHeader();
  renderFooter();

  const pages = {
    home: initHome,
    catalog: initCatalog,
    movie: initMovie,
    favorites: initFavorites,
    login: initLogin,
    register: initRegister
  };
  const init = pages[document.body.dataset.page];
  if (init) {
    try {
      await init();
    } catch (error) {
      console.error(error);
      const main = $("main");
      if (main) main.innerHTML = `<div class="container empty"><h3>Ma'lumotlarni yuklab bo'lmadi</h3><p>Sahifani yangilab, qayta urinib ko'ring.</p><button class="btn btn-primary" id="retryLoad">Qayta urinish</button></div>`;
      $("#retryLoad")?.addEventListener("click", () => location.reload());
    }
  }
});
