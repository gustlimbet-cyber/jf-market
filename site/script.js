let SESSION_ID = localStorage.getItem("jf_sid") || ("jf_" + Math.random().toString(36).slice(2, 11));
localStorage.setItem("jf_sid", SESSION_ID);
let stateData = { ny_mode: true, snow_on: true, logo_style: "", theme: "", server_ip: "127.0.0.1:27015", banner_text: "", items: [] };
let adminPass = "";
let curItem = null;
let curLang = "RU";
const I18N = {
    RU: { online_lbl: "Онлайн:", nav_store: "🛒 Магазин скинов", nav_craft: "🕹️ Осмотр в CS2", nav_settings: "⚙️ Настройки", nav_admin: "🔐 Админ-панель", btn_find: "🔍 Найти", btn_steam: "👤 Войти в Steam" },
    UA: { online_lbl: "Онлайн:", nav_store: "🛒 Магазин скінів", nav_craft: "🕹️ Огляд у CS2", nav_settings: "⚙️ Налаштування", nav_admin: "🔐 Адмін-панель", btn_find: "🔍 Знайти", btn_steam: "👤 Увійти в Steam" },
    EN: { online_lbl: "Online:", nav_store: "🛒 Skin Store", nav_craft: "🕹️ Inspect in CS2", nav_settings: "⚙️ Settings", nav_admin: "🔐 Admin Panel", btn_find: "🔍 Search", btn_steam: "👤 Sign in via Steam" },
    PL: { online_lbl: "Online:", nav_store: "🛒 Sklep ze skinami", nav_craft: "🕹️ Zbadaj w CS2", nav_settings: "⚙️ Ustawienia", nav_admin: "🔐 Panel Admina", btn_find: "🔍 Szukaj", btn_steam: "👤 Zaloguj przez Steam" },
    DE: { online_lbl: "Online:", nav_store: "🛒 Skin-Shop", nav_craft: "🕹️ In CS2 prüfen", nav_settings: "⚙️ Einstellungen", nav_admin: "🔐 Admin-Panel", btn_find: "🔍 Suchen", btn_steam: "👤 Mit Steam anmelden" },
    FR: { online_lbl: "En ligne:", nav_store: "🛒 Boutique Skins", nav_craft: "🕹️ Inspecter en CS2", nav_settings: "⚙️ Paramètres", nav_admin: "🔐 Administration", btn_find: "🔍 Chercher", btn_steam: "👤 Connexion Steam" },
    ES: { online_lbl: "En línea:", nav_store: "🛒 Tienda de Skins", nav_craft: "🕹️ Inspeccionar CS2", nav_settings: "⚙️ Ajustes", nav_admin: "🔐 Panel Admin", btn_find: "🔍 Buscar", btn_steam: "👤 Entrar con Steam" },
    TR: { online_lbl: "Çevrimiçi:", nav_store: "🛒 Skin Mağazası", nav_craft: "🕹️ CS2'de İncele", nav_settings: "⚙️ Ayarlar", nav_admin: "🔐 Yönetici Paneli", btn_find: "🔍 Ara", btn_steam: "👤 Steam ile Giriş" },
    PT: { online_lbl: "Online:", nav_store: "🛒 Loja de Skins", nav_craft: "🕹️ Inspecionar CS2", nav_settings: "⚙️ Configurações", nav_admin: "🔐 Painel Admin", btn_find: "🔍 Buscar", btn_steam: "👤 Entrar com Steam" },
    IT: { online_lbl: "Online:", nav_store: "🛒 Negozio Skin", nav_craft: "🕹️ Ispeziona CS2", nav_settings: "⚙️ Impostazioni", nav_admin: "🔐 Pannello Admin", btn_find: "🔍 Cerca", btn_steam: "👤 Accedi con Steam" },
    KZ: { online_lbl: "Онлайн:", nav_store: "🛒 Скиндер дүкені", nav_craft: "🕹️ CS2-де қарау", nav_settings: "⚙️ Баптаулар", nav_admin: "🔐 Админ панелі", btn_find: "🔍 Іздеу", btn_steam: "👤 Steam арқылы кіру" },
    BY: { online_lbl: "Анлайн:", nav_store: "🛒 Крама скінаў", nav_craft: "🕹️ Агляд у CS2", nav_settings: "⚙️ Налады", nav_admin: "🔐 Адмін-панэль", btn_find: "🔍 Знайсці", btn_steam: "👤 Увайсці праз Steam" }
};
let selectedTz = localStorage.getItem("jf_tz") || "auto";
let selectedCity = localStorage.getItem("jf_city") || "";
function detectAutoCity() {
    try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
        if (tz.includes("Kiev") || tz.includes("Kyiv")) return "Киев";
        if (tz.includes("Moscow")) return "Москва";
        if (tz.includes("Warsaw")) return "Варшава";
        if (tz.includes("Berlin")) return "Берлин";
        if (tz.includes("London")) return "Лондон";
        return tz.split("/").pop().replace("_", " ") || "Авто";
    } catch (e) { return "Авто"; }
}
function updateClock() {
    const opts = { hour: "2-digit", minute: "2-digit", second: "2-digit" };
    if (selectedTz !== "auto") opts.timeZone = selectedTz;
    document.getElementById("clock").textContent = new Date().toLocaleTimeString("ru-RU", opts);
    document.getElementById("clock-city").textContent = selectedTz === "auto" ? detectAutoCity() : selectedCity;
}
function toggleTzMenu(e) { e.stopPropagation(); document.getElementById("tz-dropdown").classList.toggle("open"); }
function setClockTz(tz, city) {
    selectedTz = tz; selectedCity = city;
    localStorage.setItem("jf_tz", tz); localStorage.setItem("jf_city", city);
    document.getElementById("tz-dropdown").classList.remove("open");
    updateClock();
}
document.addEventListener("click", () => { const dd = document.getElementById("tz-dropdown"); if (dd) dd.classList.remove("open"); });
setInterval(updateClock, 1000);
updateClock();
async function pingOnline() {
    try {
        const r = await fetch(`/api/ping?sid=${SESSION_ID}`);
        const d = await r.json();
        document.getElementById("live-users-count").textContent = d.online_users || 1;
    } catch (e) {}
}
setInterval(pingOnline, 4000);
pingOnline();
function showToast(msg) {
    let el = document.getElementById("jf-toast");
    if (!el) { el = document.createElement("div"); el.id = "jf-toast"; el.className = "toast-box"; document.body.appendChild(el); }
    el.textContent = msg; el.classList.add("show");
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}
function openPage(id, titleKey, btn) {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    document.getElementById("page-" + id).classList.add("active");
    if (btn) btn.classList.add("active");
    const pack = I18N[curLang] || I18N.RU;
    document.getElementById("header-title").textContent = pack[titleKey] || titleKey;
}
function applyLang(lang) {
    curLang = lang;
    const pack = I18N[lang] || I18N.RU;
    document.querySelectorAll("[data-t]").forEach(el => { const k = el.getAttribute("data-t"); if (pack[k]) el.textContent = pack[k]; });
}
function loginSteam() {
    const ret = encodeURIComponent(window.location.href), realm = encodeURIComponent(window.location.origin);
    window.open(`https://steamcommunity.com{ret}&openid.realm=${realm}&openid.identity=http://openid.net`, "_blank");
    document.getElementById("steam-btn").textContent = "🟢 Steam подключён";
}
function updateThemeLogoFile(theme, logoStyle) {
    const isNy = (logoStyle !== "logo-std");
    const map = {
        "theme-steam": isNy ? "jf_blue_ny.png" : "jf_blue.png",
        "theme-emerald": isNy ? "jf_green_ny.png" : "jf_green.png",
        "theme-ruby": isNy ? "jf_red_ny.png" : "jf_red.png",
        "theme-gold": isNy ? "jf_red_ny.png" : "jf_red.png"
    };
    const targetSrc = map[theme] || (isNy ? "jf_logo_ny.png" : "jf_logo.png");
    const imgEl = document.getElementById(isNy ? "logo-img-ny" : "logo-img-std");
    if (imgEl && !imgEl.src.endsWith(targetSrc)) {
        imgEl.onerror = () => { imgEl.src = isNy ? "jf_logo_ny.png" : "jf_logo.png"; };
        imgEl.src = targetSrc;
    }
}

function syncBodyClasses() {
    const sel = document.getElementById("user-theme");
    let theme = sel.value || "theme-oled";
    sel.value = theme;
    localStorage.setItem("jf_user_theme", theme);
    const logoStyle = stateData.logo_style || "";
    const snow = stateData.snow_on !== false;
    const rgb = document.getElementById("user-rgb").checked;
    const ny = stateData.ny_mode;
    document.body.className = [theme, logoStyle, ny ? "ny-active" : "", snow ? "snow-on" : "", rgb ? "rgb-on" : ""].filter(Boolean).join(" ");
    if (theme === "theme-oled" || theme === "theme-obsidian") {
        document.documentElement.style.setProperty("--accent", "#a855f7");
    } else {
        document.documentElement.style.removeProperty("--accent");
    }
    updateThemeLogoFile(theme, logoStyle);
}


function previewAdminChanges() {
    stateData.logo_style = document.getElementById("adm-logo-style").value;
    stateData.ny_mode = document.getElementById("adm-ny").checked;
    stateData.snow_on = document.getElementById("adm-snow").checked;
    const admTh = document.getElementById("adm-theme").value || "theme-oled";
    document.getElementById("user-theme").value = admTh;
    syncBodyClasses();
}

async function loadState() {
    const q = document.getElementById("search-input").value.trim();
    try {
        const r = await fetch(`/api/state?q=${encodeURIComponent(q)}`);
        stateData = await r.json();
        document.getElementById("ny-banner-box").textContent = stateData.banner_text || "🎄 Новогоднее обновление JF Market!";
                const savedTheme = localStorage.getItem("jf_user_theme");
        const validThemes = ["theme-oled", "theme-obsidian", "theme-steam", "theme-emerald", "theme-ruby", "theme-gold"];
        let activeTh = validThemes.includes(savedTheme) ? savedTheme : (validThemes.includes(stateData.theme) ? stateData.theme : "theme-oled");
        document.getElementById("user-theme").value = activeTh;
        document.getElementById("user-srv-ip").value = stateData.server_ip || "127.0.0.1:27015";
        document.getElementById("adm-ny").checked = !!stateData.ny_mode;
        if (document.getElementById("adm-snow")) document.getElementById("adm-snow").checked = stateData.snow_on !== false;
        document.getElementById("adm-logo-style").value = stateData.logo_style || "";
        document.getElementById("adm-theme").value = stateData.theme || "";
        document.getElementById("adm-banner").value = stateData.banner_text || "";
        document.getElementById("adm-ip").value = stateData.server_ip || "127.0.0.1:27015";
        syncBodyClasses();
        renderCards();
    } catch (e) {}
}
function renderCards() {
    document.getElementById("cards-grid").innerHTML = stateData.items.map((it, idx) => `
        <div class="item-card" onclick="openItemModal(${idx})">
            <div>
                <div style="font-size:11px; color:#a5b4fc;">${it.type || "CS2 Skin"}</div>
                <div style="font-size:14px; font-weight:800; margin-top:4px;">${it.hash_name}</div>
            </div>
            <div class="card-img-wrap">
                ${it.image ? `<img src="${it.image}" alt="" onerror="this.style.opacity='0.2'">` : `<span style="font-size:38px;">🔫</span>`}
            </div>
            <div class="card-price-btn">${it.price_text || "Открыть"}</div>
        </div>
    `).join("");
}
function openItemModal(idx) {
    curItem = stateData.items[idx];
    document.getElementById("m-title").textContent = curItem.hash_name;
    const pr = curItem.price_num || 1000;
    const sellers = [
        { nick: "JF_OfficialBot", p: (pr * 0.96).toFixed(2), f: "0.15120", s: 661 },
        { nick: "KyivTrader_CS", p: pr.toFixed(2), f: "0.18400", s: 321 }
    ];
    document.getElementById("m-sellers").innerHTML = sellers.map(x => `
        <div class="seller-row">
            <div><strong>👤 ${x.nick}</strong> • Float: ${x.f} • Seed: #${x.s}</div>
            <strong style="color:#c084fc;">${x.p} ₴</strong>
            <div style="display:flex; gap:6px;">
                <button class="btn-steam" onclick="window.location.href='steam://openurl/https://steamcommunity.com{encodeURIComponent(x.nick)}'">👤 Профиль</button>
                <button class="btn-glow" onclick="inspectCmd('${curItem.hash_name.replace(/'/g,"\\'")}', '${x.f}', ${x.s})">🕹️ В CS2</button>
            </div>
        </div>
    `).join("");
    document.getElementById("item-modal").style.display = "flex";
}
function inspectCmd(name, flt, seed) {
    navigator.clipboard.writeText(`!ws ${name} | !float ${flt} | !seed ${seed}`);
    showToast("📋 Команда скопирована! Запускаем CS2...");
    const ip = document.getElementById("user-srv-ip").value.trim() || stateData.server_ip || "127.0.0.1:27015";
    window.location.href = `steam://connect/${ip}`;
}
function updCmd() { document.getElementById("craft-cmd").textContent = `!ws ${document.getElementById("craft-name").value} | !float ${document.getElementById("craft-flt").value} | !seed ${document.getElementById("craft-seed").value}`; }
function joinCS2() { inspectCmd(document.getElementById("craft-name").value, document.getElementById("craft-flt").value, document.getElementById("craft-seed").value); }
async function doAdminLogin() {
    const pass = document.getElementById("admin-pass-input").value;
    const r = await fetch("/api/admin/login", { method: "POST", body: JSON.stringify({ password: pass }) });
    const d = await r.json();
    if (d.ok) {
        adminPass = pass;
        document.getElementById("admin-login-box").style.display = "none";
        document.getElementById("admin-controls-box").style.display = "block";
        renderAdminItems();
        showToast("👑 Вход в админ-панель выполнен!");
    } else showToast("❌ Неверный пароль!");
}
function renderAdminItems() {
    document.getElementById("admin-items-list").innerHTML = stateData.items.map((it, i) => `
        <div class="seller-row"><span>${it.hash_name} — <strong>${it.price_text}</strong></span>
        <button class="btn-danger" onclick="stateData.items.splice(${i},1); renderAdminItems()">🗑️ Удалить</button></div>
    `).join("");
}
function addAdminItem() {
    const name = document.getElementById("new-item-name").value.trim();
    const price = document.getElementById("new-item-price").value.trim() || "1 000 ₴";
    if (!name) return;
    stateData.items.unshift({ hash_name: name, base_name: name, type: "Admin Pick", price_text: price, price_num: parseFloat(price.replace(/\s+/g, "")) || 1000 });
    document.getElementById("new-item-name").value = "";
    document.getElementById("new-item-price").value = "";
    renderAdminItems();
    showToast("➕ Скин добавлен в список!");
}
async function saveAdminSettings() {
    const payload = {
        password: adminPass,
        ny_mode: document.getElementById("adm-ny").checked,
        snow_on: document.getElementById("adm-snow") ? document.getElementById("adm-snow").checked : true,
        logo_style: document.getElementById("adm-logo-style").value,
        theme: document.getElementById("adm-theme").value,
        banner_text: document.getElementById("adm-banner").value,
        server_ip: document.getElementById("adm-ip").value,
        items: stateData.items
    };
    const r = await fetch("/api/admin/save", { method: "POST", body: JSON.stringify(payload) });
    const d = await r.json();
    if (d.ok) { showToast("✅ Настройки сохранены для всех!"); loadState(); }
}
const snowCanvas = document.getElementById("snow-canvas");
const snowCtx = snowCanvas.getContext("2d");
let snowFlakes = [];
function initSnow() {
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
    snowFlakes = Array.from({ length: 85 }, () => ({
        x: Math.random() * snowCanvas.width, y: Math.random() * snowCanvas.height,
        r: Math.random() * 3.2 + 1.2, speedY: Math.random() * 1.4 + 0.5,
        drift: Math.random() * 0.8 - 0.4, alpha: Math.random() * 0.55 + 0.35
    }));
}
function animateSnow() {
    if (document.body.classList.contains("snow-on")) {
        snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
        for (const f of snowFlakes) {
            snowCtx.beginPath();
            snowCtx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
            snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            snowCtx.fill();
            f.y += f.speedY;
            f.x += f.drift + Math.sin(f.y * 0.015) * 0.35;
            if (f.y > snowCanvas.height + 5) { f.y = -5; f.x = Math.random() * snowCanvas.width; }
            if (f.x > snowCanvas.width) f.x = 0;
            if (f.x < 0) f.x = snowCanvas.width;
        }
    }
    requestAnimationFrame(animateSnow);
}
window.addEventListener("resize", initSnow);
initSnow();
animateSnow();
loadState();
