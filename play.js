// Wizards Chess — the Play page (like chess.com's): pick a time control and start,
// or choose another way to play. Start Game opens an online-style match (play-bot.html?mode=online).

(() => {
  const $ = (s) => document.querySelector(s);

  // ---------- the board in the background, set up and waiting ----------
  const board = new (localStorage.getItem("wc.view") === "2d" ? Board2D : Board3D)($("#stage"));
  board.setGraphics(localStorage.getItem("wc.graphics") || "simple");
  if (board.enableChamberStyle) board.enableChamberStyle(); else board.enableArcane();
  board.setPosition(new Chess());
  board.setOrientation("w", true);
  board.canDrag = () => false;   // just for looking at
  board.awaken();

  // ---------- toast ----------
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2000);
  }

  // ---------- time controls ----------
  const ICON = {
    bullet: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>',
    blitz: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5c1 4 5.5 6 5.5 11.5a5.5 5.5 0 0 1-11 0c0-2.5 1.2-4.2 2.5-5.5 0 2 1 3 2 3.5C10.5 7.5 11 4.5 12 1.5z"/></svg>',
    rapid: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="13.5" r="8.5"/><rect x="9" y="1.5" width="6" height="2.5" rx="1"/><path d="M12 9v5l3 2" fill="none" stroke="#1b1820" stroke-width="2.2" stroke-linecap="round"/></svg>',
  };
  const CONTROLS = [
    ["bullet", "Bullet", ["1 min", "1 | 1", "2 | 1"]],
    ["blitz", "Blitz", ["3 min", "3 | 2", "5 min"]],
    ["rapid", "Rapid", ["10 min", "15 | 10", "30 min"]],
  ];
  const kindOf = (tc) => CONTROLS.find(([, , list]) => list.includes(tc))[0];
  let tc = localStorage.getItem("wc.timeControl");
  if (!CONTROLS.some(([, , list]) => list.includes(tc))) tc = "10 min";

  $("#tc-list").innerHTML = CONTROLS.map(([kind, name, list]) => `
    <div class="tc-group">
      <div class="tc-name"><span class="tc-ico ${kind}">${ICON[kind]}</span>${name}</div>
      <div class="seg cols-3">${list.map((t) => `<button data-tc="${t}">${t}</button>`).join("")}</div>
    </div>`).join("");

  function showTc() {
    const kind = kindOf(tc);
    $("#tc-label").textContent = tc;
    $("#tc-ico").className = `tc-ico ${kind}`;
    $("#tc-ico").innerHTML = ICON[kind];
    document.querySelectorAll("[data-tc]").forEach((b) => b.classList.toggle("active", b.dataset.tc === tc));
  }
  function toggleList(open) {
    const list = $("#tc-list");
    open = open ?? list.classList.contains("hidden");
    list.classList.toggle("hidden", !open);
    $("#tc-current").setAttribute("aria-expanded", open);
    $("#tc-current").classList.toggle("open", open);
  }
  $("#tc-current").addEventListener("click", () => toggleList());
  $("#tc-list").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tc]");
    if (!b) return;
    tc = b.dataset.tc;
    localStorage.setItem("wc.timeControl", tc);
    showTc();
    toggleList(false);
  });
  showTc();

  $("#start-btn").addEventListener("click", () => { location.href = `play-bot.html?mode=online&tc=${encodeURIComponent(tc)}`; });

  // ---------- other ways to play ----------
  const MODES = [
    { name: "Play Bots", desc: "Challenge a computer opponent", href: "play-bot.html",
      icon: '<rect x="11" y="1.5" width="2" height="3.5"/><rect x="4" y="5.5" width="16" height="12" rx="3"/><rect x="7" y="18.5" width="10" height="3.5" rx="1"/><circle cx="9" cy="11" r="1.8" fill="#2a1c08"/><circle cx="15" cy="11" r="1.8" fill="#2a1c08"/>' },
    { name: "Play a Friend", desc: "Invite someone you know", href: "play-bot.html?mode=friend",
      icon: '<circle cx="8.5" cy="7.5" r="3.6"/><path d="M1.5 20c0-4 3.1-7 7-7s7 3 7 7z"/><circle cx="16.8" cy="8.5" r="3" opacity=".7"/><path d="M16.5 13.2c3.5 0 6 2.6 6 6h-5.3c0-2.4-.4-4.3-2.2-5.7.5-.2 1-.3 1.5-.3z" opacity=".7"/>' },
    { name: "Enchanted Chamber", desc: "Stone pieces battle in a torch-lit 3D hall", href: "chamber.html",
      icon: '<path d="m3 21 12.5-12.5 2 2L5 23z"/><path d="m17 2 .9 2.6 2.6.9-2.6.9L17 9l-.9-2.6-2.6-.9 2.6-.9zM21 9.5l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z"/>' },
    { name: "Tournaments", desc: "Compete for glory", href: "play-bot.html?mode=upcoming",
      icon: '<path d="M7 3h10v5a5 5 0 0 1-10 0z"/><path d="M7 4.5H3.5a3.5 3.5 0 0 0 3.8 5M17 4.5h3.5a3.5 3.5 0 0 1-3.8 5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="10.8" y="12.5" width="2.4" height="4.5"/><rect x="7" y="17" width="10" height="4" rx="1"/>' },
  ];
  $("#modes").innerHTML = MODES.map((m, i) => `
    <button class="mode-row${m.href ? "" : " soon"}" data-i="${i}">
      <span class="mode-ico"><svg viewBox="0 0 24 24" fill="currentColor">${m.icon}</svg></span>
      <span class="mode-text"><strong>${m.name}</strong><small>${m.desc}</small></span>
      ${m.href ? '<svg class="mode-go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>' : '<span class="mode-soon">Soon</span>'}
    </button>`).join("");
  $("#modes").addEventListener("click", (e) => {
    const row = e.target.closest(".mode-row");
    if (!row) return;
    const m = MODES[row.dataset.i];
    if (m.href) location.href = m.href;
    else toast(`${m.name} — coming soon`);
  });
})();
