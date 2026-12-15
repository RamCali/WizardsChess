// Title screen menu. Options without a screen yet just say "coming soon".
// The hover options for each menu item live in submenus.js.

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
  // Screens that exist so far:
  if (opt.dataset.label === "Play Bot") { window.location.href = "play-bot.html"; return; }
  if (opt.dataset.label === "Enchanted Chamber") { window.location.href = "chamber.html"; return; }
  const page = { "Opening Trainer": "openings.html?practice", "Popular Openings": "openings.html",
    "Friends List": "friends.html", "Add Friend": "friends.html",
    "Piece Skins": "spellbook.html?tab=pieces", "Board Themes": "spellbook.html?tab=board" }[opt.dataset.label];
  if (page) { window.location.href = page; return; }
  const board = { "Global": "global", "Friends": "friends", "This Week": "week" }[opt.dataset.label];
  if (board && activeItem?.dataset.action === "Leaderboard") { window.location.href = `leaderboard.html?tab=${board}`; return; }
  if (opt.dataset.label === "Graphics") { hideFlyout(); openGraphics(); return; }
  if (opt.dataset.label === "Board View") { hideFlyout(); openView(); return; }
  showToast(`${opt.dataset.label} — coming soon`);
});

// ---------- Menu buttons that open their own page ----------
const PAGES = { Play: "play.html", Openings: "openings.html", Friends: "friends.html", Leaderboard: "leaderboard.html",
  "Sign Up": "signup.html", "Log In": "login.html", Spellbook: "spellbook.html" };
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
document.querySelectorAll("[data-action]").forEach((btn) => {
  if (PAGES[btn.dataset.action]) return;   // these open their own page
  btn.addEventListener("click", () => {
    showToast(`${btn.dataset.action} — coming soon`);
  });
});
