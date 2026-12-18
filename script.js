// Title screen menu. Every option opens its screen: Openings, Friends, Leaderboard and Spellbook
// have their own pages; the rest run on the Play Bots board (play-bot.html?mode=...), handled by game/modes.js.
// The hover options for each menu item live in submenus.js.

// Which screen each flyout option opens: "Menu/Option" or just "Option".
const ROUTES = {
  "Play Online": "online", "Play Bot": "play-bot.html", "Enchanted Chamber": "chamber.html", "Play a Friend": "friend",
  "Daily Puzzle": "daily", "Puzzle Rush": "rush", "Puzzle Battle": "battle",
  "Endgames": "endgames", "Tactics Drills": "drills",
  "Lessons": "lessons", "Rules of Chess": "rules", "Strategy": "strategy",
  "Opening Trainer": "trainer", "Popular Openings": "openings",
  "Upcoming": "upcoming", "Arena": "arena", "Knockout": "knockout",
  "Leaderboard/Global": "global", "Leaderboard/Friends": "friends-board", "Leaderboard/This Week": "week",
  "Friends List": "friends", "Add Friend": "add-friend", "Challenges": "challenges",
  "Spells": "spells", "Piece Skins": "skins", "Board Themes": "themes",
  "My Profile": "profile", "Stats": "stats", "Game History": "history",
  "Gameplay": "gameplay", "Sound": "sound",
  "How to Play": "howto", "FAQ": "faq", "Report a Bug": "bug",
};
function go(menu, label) {
  const r = ROUTES[`${menu}/${label}`] || ROUTES[label];
  if (!r) return false;
  window.location.href = r.endsWith(".html") ? r : `play-bot.html?mode=${r}`;
  return true;
}

// ---------- Toast ----------
const toast = document.getElementById("toast");
let toastTimer;

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
}

// ---------- Flyout panel (appears instantly, no animation) ----------
const flyout = document.createElement("div");
flyout.className = "flyout";
flyout.setAttribute("role", "menu");
document.body.appendChild(flyout);

let hideTimer;
let activeItem = null;

function openFlyout(item) {
  const name = item.dataset.action;
  const menu = SUBMENUS[name];
  if (!menu) return;
  clearTimeout(hideTimer);

  if (activeItem !== item) {
    activeItem?.classList.remove("open");
    activeItem = item;
    item.classList.add("open");

    const icon = item.querySelector(".ico");
    const svg = (key) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[key] || ""}</svg>`;
    const [featured, ...rest] = menu.items;

    flyout.style.setProperty("--accent", icon?.style.color || "#81b64c");
    flyout.innerHTML = `
      <div class="flyout-head">
        <span class="flyout-badge">${icon ? icon.innerHTML : ""}</span>
        <span class="flyout-title">
          <strong>${name}</strong>
          <small>${menu.tagline}</small>
        </span>
      </div>

      <button class="flyout-featured" role="menuitem" data-label="${featured[0]}">
        <span class="feat-icon">${svg(featured[2])}</span>
        <span class="flyout-text"><strong>${featured[0]}</strong><small>${featured[1]}</small></span>
        <span class="feat-arrow">›</span>
      </button>

      <div class="flyout-list">
        ${rest
          .map(
            ([label, desc, ic]) => `
          <button class="flyout-item" role="menuitem" data-label="${label}">
            <span class="item-icon">${svg(ic)}</span>
            <span class="flyout-text"><strong>${label}</strong><small>${desc}</small></span>
            <span class="item-arrow">›</span>
          </button>`
          )
          .join("")}
      </div>`;
  }

  // Line it up with the hovered item, but keep it on screen.
  const r = item.getBoundingClientRect();
  flyout.style.left = item.closest(".menu").getBoundingClientRect().right + "px";
  flyout.classList.add("show");
  const h = flyout.offsetHeight;
  flyout.style.top = Math.max(8, Math.min(r.top - 8, window.innerHeight - h - 8)) + "px";
}

function hideFlyout() {
  flyout.classList.remove("show");
  activeItem?.classList.remove("open");
  activeItem = null;
}

function scheduleHide() {
  clearTimeout(hideTimer);
  hideTimer = setTimeout(hideFlyout, 150); // short grace period to move the mouse onto the panel
}

document.querySelectorAll(".menu-item[data-action]").forEach((item) => {
  item.addEventListener("mouseenter", () => openFlyout(item));
  item.addEventListener("mouseleave", scheduleHide);
  item.addEventListener("focus", () => openFlyout(item));
  item.addEventListener("blur", scheduleHide);
});
flyout.addEventListener("mouseenter", () => clearTimeout(hideTimer));
flyout.addEventListener("mouseleave", scheduleHide);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") hideFlyout();
});

flyout.addEventListener("click", (e) => {
  const opt = e.target.closest(".flyout-item, .flyout-featured");
  if (!opt) return;
  if (opt.dataset.label === "Graphics") { hideFlyout(); openGraphics(); return; }
  if (opt.dataset.label === "Board View") { hideFlyout(); openView(); return; }
  const menu = activeItem ? activeItem.dataset.action : "";
  // options that have their own page
  const page = { "Opening Trainer": "openings.html?practice", "Popular Openings": "openings.html",
    "Friends List": "friends.html", "Add Friend": "friends.html",
    "Piece Skins": "spellbook.html?tab=pieces", "Board Themes": "spellbook.html?tab=board" }[opt.dataset.label];
  if (page) { window.location.href = page; return; }
  const board = { "Global": "global", "Friends": "friends", "This Week": "week" }[opt.dataset.label];
  if (board && menu === "Leaderboard") { window.location.href = `leaderboard.html?tab=${board}`; return; }
  // everything else runs on the Play Bots board
  if (!go(menu, opt.dataset.label)) showToast(opt.dataset.label);
});

// ---------- Menu buttons that open their own page ----------
const PAGES = { Play: "play.html", Openings: "openings.html", Friends: "friends.html", Leaderboard: "leaderboard.html",
  Spellbook: "spellbook.html" };
// Sign Up / Log In use the local account dialog below (signup.html / login.html wait for the server).
Object.entries(PAGES).forEach(([action, href]) => {
  document.querySelector(`[data-action="${action}"]`)?.addEventListener("click", () => { window.location.href = href; });
});

// ---------- Settings → Graphics (saved, used by the 3D game) ----------
const gfxDialog = document.getElementById("gfx-dialog");
function markGraphics() {
  const cur = localStorage.getItem("wc.graphics") || "simple";
  gfxDialog.querySelectorAll("[data-gfx]").forEach((b) => b.classList.toggle("active", b.dataset.gfx === cur));
}
function openGraphics() { markGraphics(); gfxDialog.classList.remove("hidden"); }
gfxDialog.addEventListener("click", (e) => {
  const b = e.target.closest("[data-gfx]");
  if (b) { localStorage.setItem("wc.graphics", b.dataset.gfx); markGraphics(); window.wcTitleScene?.refresh(); return; }
  if (e.target === gfxDialog || e.target.id === "gfx-done") gfxDialog.classList.add("hidden");
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") gfxDialog.classList.add("hidden"); });

// ---------- Settings → Board View: 2D or 3D chess (saved, used by the game pages) ----------
const viewDialog = document.getElementById("view-dialog");
function markView() {
  const cur = localStorage.getItem("wc.view") || "3d";
  viewDialog.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === cur));
}
function openView() { markView(); viewDialog.classList.remove("hidden"); }
viewDialog.addEventListener("click", (e) => {
  const b = e.target.closest("[data-view]");
  if (b) { localStorage.setItem("wc.view", b.dataset.view); markView(); return; }
  if (e.target === viewDialog || e.target.id === "view-done") viewDialog.classList.add("hidden");
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") viewDialog.classList.add("hidden"); });

// ---------- Clicks on the main menu ----------
document.querySelectorAll(".menu-item[data-action]").forEach((btn) => {
  if (PAGES[btn.dataset.action]) return;   // these open their own page
  btn.addEventListener("click", () => {
    const name = btn.dataset.action;
    if (name === "Play") { window.location.href = "play-bot.html"; return; }
    const menu = SUBMENUS[name];
    if (menu) go(name, menu.items[0][0]);
  });
});

// ---------- Sign Up / Log In: your wizard name and starting rating (saved on this computer) ----------
const accDialog = document.getElementById("acc-dialog");
function renderAccount() {
  const box = document.querySelector(".menu-account");
  if (WCStore.signedIn()) {
    const p = WCStore.profile();
    box.innerHTML = `<button class="acc-card" id="acc-card" title="My Profile"><span class="acc-ico">♚&#xFE0E;</span>
      <span class="acc-text"><strong></strong><small>Rating ${p.rating}</small></span></button>
      <button class="pill pill-dark" id="acc-out">Log Out</button>`;
    box.querySelector("strong").textContent = p.name;
    document.getElementById("acc-card").onclick = () => go("Profile", "My Profile");
    document.getElementById("acc-out").onclick = () => { localStorage.setItem("wc.lastName", p.name); WCStore.setProfile({ name: "" }); renderAccount(); showToast("Logged out"); };
  } else {
    box.innerHTML = `<button class="pill pill-green" id="acc-signup">Sign Up</button><button class="pill pill-dark" id="acc-login">Log In</button>`;
    document.getElementById("acc-signup").onclick = () => openAccount("signup");
    document.getElementById("acc-login").onclick = () => openAccount("login");
  }
}
function openAccount(kind) {
  const signup = kind === "signup";
  document.getElementById("acc-title").textContent = signup ? "Create your wizard" : "Welcome back";
  document.getElementById("acc-level").classList.toggle("hidden", !signup);
  document.getElementById("acc-go").textContent = signup ? "Sign Up" : "Log In";
  document.getElementById("acc-msg").textContent = signup ? "" : "Your games, rating and puzzles are saved on this computer.";
  const input = document.getElementById("acc-name");
  input.value = signup ? "" : localStorage.getItem("wc.lastName") || "";
  accDialog.dataset.kind = kind;
  accDialog.classList.remove("hidden");
  input.focus();
}
function submitAccount() {
  const name = document.getElementById("acc-name").value.trim().slice(0, 24);
  if (!name) { document.getElementById("acc-msg").textContent = "Pick a wizard name first."; return; }
  const p = { name };
  if (accDialog.dataset.kind === "signup") {
    const lvl = accDialog.querySelector("[data-level].active");
    p.rating = Number(lvl ? lvl.dataset.level : 400);
    if (!WCStore.games().length) p.puzzleRating = p.rating;
  }
  WCStore.setProfile(p);
  accDialog.classList.add("hidden");
  renderAccount();
  showToast(accDialog.dataset.kind === "signup" ? `Welcome, ${name}!` : `Welcome back, ${name}!`);
}
accDialog.addEventListener("click", (e) => {
  const lvl = e.target.closest("[data-level]");
  if (lvl) { accDialog.querySelectorAll("[data-level]").forEach((b) => b.classList.toggle("active", b === lvl)); return; }
  if (e.target.id === "acc-go") return submitAccount();
  if (e.target === accDialog || e.target.id === "acc-cancel") accDialog.classList.add("hidden");
});
document.getElementById("acc-name").addEventListener("keydown", (e) => { if (e.key === "Enter") submitAccount(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") accDialog.classList.add("hidden"); });
renderAccount();
