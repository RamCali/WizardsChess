// Wizards Chess — every menu option besides Play Bots, on the same board and engine.
// Open play-bot.html?mode=<name>. The game itself runs through game.js (WCGame.start),
// so every mode gets the same 3D board, move animations, sounds, clocks and bots.

(() => {
  const mode = new URLSearchParams(location.search).get("mode");
  if (!mode || !window.WCGame) return;

  const G = window.WCGame;
  const BOTS = G.BOTS;
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const TROPHY = `<svg viewBox="0 0 24 24" fill="#f2c94c"><path d="M7 3h10v5a5 5 0 0 1-10 0z"/><path d="M7 4.5H3.5a3.5 3.5 0 0 0 3.8 5M17 4.5h3.5a3.5 3.5 0 0 1-3.8 5" fill="none" stroke="#f2c94c" stroke-width="1.8"/><rect x="10.8" y="12.5" width="2.4" height="4.5"/><rect x="7" y="17" width="10" height="4" rx="1"/></svg>`;
  const glyph = (c) => `<div class="glyph-avatar ${c}">♚&#xFE0E;</div>`;
  const byRating = BOTS.slice().sort((a, b) => a.rating - b.rating);
  const strongest = byRating[byRating.length - 1];
  const coachBot = BOTS.find((b) => b.id === "tactician") || strongest;
  const coachAvatar = () => G.avatarSVG(coachBot);
  const me = () => WCStore.profile();
  const myName = () => me().name || "You";
  const nearest = (r, n = 3) => BOTS.slice().sort((a, b) => Math.abs(a.rating - r) - Math.abs(b.rating - r)).slice(0, n);
  const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, "0")}`;
  const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const dayNum = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };

  // header icons (24x24)
  const IC = {
    bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
    users: '<circle cx="8.5" cy="7.5" r="3.6"/><path d="M1.5 20c0-4 3.1-7 7-7s7 3 7 7z"/><circle cx="16.8" cy="8.5" r="3" opacity=".7"/><path d="M16.5 13.2c3.5 0 6 2.6 6 6h-5.3c0-2.4-.4-4.3-2.2-5.7.5-.2 1-.3 1.5-.3z" opacity=".7"/>',
    puzzle: '<path d="M4 7h4.2a2.4 2.4 0 1 1 4.6 0H17v4.2a2.4 2.4 0 1 1 0 4.6V20h-4.2a2.4 2.4 0 1 0-4.6 0H4v-4.2a2.4 2.4 0 1 0 0-4.6z"/>',
    target: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="2"/>',
    cap: '<path d="M12 3 1 8.5 12 14l9-4.5V16h2V8.5z"/><path d="M5.5 12.3V17c0 1.8 3 3.5 6.5 3.5s6.5-1.7 6.5-3.5v-4.7L12 15.6z"/>',
    book: '<path d="M2 5c3-1.3 6.5-1.3 9 .8V20c-2.5-2-6-2-9-.8z"/><path d="M22 5c-3-1.3-6.5-1.3-9 .8V20c2.5-2 6-2 9-.8z"/>',
    trophy: '<path d="M7 3h10v5a5 5 0 0 1-10 0z"/><rect x="10.8" y="12.5" width="2.4" height="4.5"/><rect x="7" y="17" width="10" height="4" rx="1"/>',
    chart: '<rect x="2.5" y="11" width="5.5" height="10" rx="1"/><rect x="9.25" y="5" width="5.5" height="16" rx="1"/><rect x="16" y="14" width="5.5" height="7" rx="1"/>',
    wand: '<path d="m3 21 12.5-12.5 2 2L5 23z"/><path d="m17 2 .9 2.6 2.6.9-2.6.9L17 9l-.9-2.6-2.6-.9 2.6-.9z"/>',
    user: '<circle cx="12" cy="8" r="4.5"/><path d="M3.5 21.5c0-4.7 3.8-8 8.5-8s8.5 3.3 8.5 8z"/>',
    gear: '<path d="M10.3 1.5h3.4l.6 2.8 2 .9 2.4-1.6 2.4 2.4-1.6 2.4.9 2 2.8.6v3.4l-2.8.6-.9 2 1.6 2.4-2.4 2.4-2.4-1.6-2 .9-.6 2.8h-3.4l-.6-2.8-2-.9-2.4 1.6-2.4-2.4 1.6-2.4-.9-2-2.8-.6v-3.4l2.8-.6.9-2-1.6-2.4 2.4-2.4 2.4 1.6 2-.9z"/>',
    help: '<circle cx="12" cy="12" r="10.5"/>',
    sword: '<path d="m3 3 9.5 9.5-2 2L1 5V3zM21 3l-9.5 9.5 2 2L23 5V3z"/>',
  };
  const svg = (k, color) => `<svg viewBox="0 0 24 24" fill="currentColor" style="color:${color || "#5ab4e5"}">${IC[k] || ""}</svg>`;

  // ---------- The side panel page for a mode ----------
  let backFn = null;
  function page({ title, icon, color, body = "", foot = "", back }) {
    G.stop();
    bar(null);
    $("#mode-title").textContent = title;
    $("#mode-ico").innerHTML = icon ? svg(icon, color) : "";
    $("#mode-body").innerHTML = body;
    $("#mode-foot").innerHTML = foot;
    $("#mode-foot").classList.toggle("hidden", !foot);
    $("#mode-body").scrollTop = 0;
    backFn = back || null;
    G.showView("mode");
    return $("#mode-body");
  }
  $("#mode-back").addEventListener("click", () => (backFn ? backFn() : (location.href = "index.html")));
  // click handler shortcut for elements inside the panel: on("[data-x]", fn(el))
  function on(sel, fn) {
    document.querySelectorAll(`#mode ${sel}, #mode-bar ${sel}`).forEach((el) => el.addEventListener("click", (e) => { e.preventDefault(); fn(el, e); }));
  }
  // the small bar under the chat bubble during a game (timers, scores, buttons)
  function bar(html) {
    const el = $("#mode-bar");
    if (html == null) { el.classList.add("hidden"); el.innerHTML = ""; return el; }
    el.innerHTML = html;
    el.classList.remove("hidden");
    return el;
  }
  const row = (o) => `<button class="mode-row ${o.cls || ""}" ${o.attr || ""}>
      ${o.left ? `<span class="row-left">${o.left}</span>` : ""}
      <span class="row-text"><strong>${o.title}</strong>${o.sub ? `<small>${o.sub}</small>` : ""}</span>
      ${o.right !== undefined ? `<span class="row-right">${o.right}</span>` : `<span class="row-arrow">›</span>`}
    </button>`;
  const segButtons = (id, items, active) => `<div class="seg cols-3" id="${id}">${items.map(([v, label]) =>
    `<button data-v="${v}" class="${String(v) === String(active) ? "active" : ""}">${label}</button>`).join("")}</div>`;
  function segValue(id, onChange) {
    const box = document.getElementById(id);
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-v]");
      if (!b) return;
      box.querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b));
      onChange && onChange(b.dataset.v);
    });
    return () => box.querySelector(".active")?.dataset.v;
  }
  const toggle = (id, label, sub, checked) => `<label class="toggle-row">
      <span class="toggle-text">${label}<small>${sub}</small></span>
      <input type="checkbox" id="${id}" ${checked ? "checked" : ""} /><span class="switch"></span></label>`;

  // Text for the end of a normal game
  function endText(info, oppName) {
    const c = info.chess;
    let sub = info.reason === "time" ? "on time" : info.reason === "resign" ? "by resignation"
      : c.in_checkmate() ? "by checkmate" : c.in_stalemate() ? "by stalemate"
      : c.in_threefold_repetition() ? "by repetition" : c.insufficient_material() ? "not enough pieces to checkmate" : "by the 50-move rule";
    const title = info.outcome === "win" ? "You won!" : info.outcome === "loss" ? `${oppName} won` : "Draw";
    const rec = WCStore.games()[0];
    if (rec && rec.change !== undefined) sub += ` · Rating ${me().rating} (${rec.change >= 0 ? "+" : ""}${rec.change})`;
    return { title, sub };
  }

  // =====================================================================
  // PLAY ONLINE: quick match against the wizard closest to your rating
  // =====================================================================
  const TIME_CONTROLS = [["1+0", "1 min"], ["3+0", "3 min"], ["3+2", "3 | 2"], ["5+0", "5 min"], ["10+0", "10 min"], ["15+10", "15 | 10"]];
  function online() {
    const last = WCStore.get("online.tc", "10+0");
    page({
      title: "Play Online", icon: "bolt", color: "#81b64c",
      body: `
        <div class="stat-card"><span>Your rating</span><strong>${me().rating}</strong></div>
        <p class="mode-note">Quick Match pairs you with the wizard closest to your rating. Games are rated.</p>
        <div class="section-label">Time control</div>
        ${segButtons("tc-pick", TIME_CONTROLS, last)}
        <div class="section-label">Recent games</div>
        <div class="mode-list">${recentRows("Online") || `<div class="empty">No online games yet.</div>`}</div>`,
      foot: `<button class="play-btn" id="find-btn">Play</button>`,
    });
    const tc = segValue("tc-pick", (v) => WCStore.set("online.tc", v));
    on("#find-btn", () => findMatch(tc()));
  }
  async function findMatch(tc) {
    page({
      title: "Play Online", icon: "bolt", color: "#81b64c", back: online,
      body: `<div class="searching"><div class="spinner"></div><strong>Finding an opponent…</strong><small>${tc.replace("+", " | ")} · around ${me().rating}</small></div>`,
    });
    const myTry = ++findMatch.n;
    await wait(1200 + Math.random() * 1400);
    if (myTry !== findMatch.n || $("#mode").classList.contains("hidden")) return;
    const bot = pick(nearest(me().rating, 3));
    const [min, inc] = tc.split("+").map(Number);
    const you = Math.random() < 0.5 ? "w" : "b";
    G.start({
      bot, you, timeMin: min, incSec: inc, modeName: "Online", rated: true,
      nextLabel: "Rematch", backLabel: "New Match", back: online,
      onEnd: (info) => ({ ...endText(info, bot.name) }),
    });
  }
  findMatch.n = 0;

  function recentRows(modeName, n = 5) {
    return WCStore.games().filter((g) => !modeName || g.mode === modeName).slice(0, n).map((g) => {
      const res = g.result === "win" ? "W" : g.result === "loss" ? "L" : "D";
      return `<div class="hist-row"><span class="res ${g.result}">${res}</span><span>${esc(g.opponent)}</span><small>${new Date(g.date).toLocaleDateString()}</small></div>`;
    }).join("");
  }

  // =====================================================================
  // PLAY A FRIEND: pass and play on this computer
  // =====================================================================
  function friendGame(preset) {
    const friends = WCStore.friends();
    page({
      title: "Play a Friend", icon: "users", color: "#ef7fb3",
      back: preset ? friendsList : null,
      body: `
        <p class="mode-note">Pass and play on this computer: take turns moving on the same board.</p>
        <div class="section-label">White</div>
        <input class="text-in" id="p-white" maxlength="24" value="${esc(me().name || "Player 1")}" />
        <div class="section-label">Black</div>
        <input class="text-in" id="p-black" maxlength="24" value="${esc(preset || "Player 2")}" list="friend-names" />
        <datalist id="friend-names">${friends.map((f) => `<option value="${esc(f.name)}">`).join("")}</datalist>
        <div class="section-label">Timer</div>
        ${segButtons("f-tc", [["0+0", "None"], ["3+2", "3 | 2"], ["5+0", "5 min"], ["10+0", "10 min"], ["15+10", "15 | 10"], ["30+0", "30 min"]], WCStore.get("friend.tc", "0+0"))}
        <div class="section-label">Options</div>
        <div class="toggle-group">${toggle("f-flip", "Turn the board", "Face whoever's turn it is", WCStore.get("friend.flip", true))}</div>`,
      foot: `<button class="play-btn" id="f-play">Play</button>`,
    });
    const tc = segValue("f-tc", (v) => WCStore.set("friend.tc", v));
    on("#f-play", () => {
      const white = $("#p-white").value.trim() || "Player 1";
      const black = $("#p-black").value.trim() || "Player 2";
      const flip = $("#f-flip").checked;
      WCStore.set("friend.flip", flip);
      if (black !== "Player 2" && !WCStore.friends().some((f) => f.name === black)) WCStore.addFriend(black);
      const [min, inc] = tc().split("+").map(Number);
      G.start({
        opponent: "human", you: "w", autoFlip: flip, timeMin: min, incSec: inc,
        top: { name: black, avatar: glyph("b") }, bottom: { name: white },
        modeName: "Friend", rated: false, backLabel: "New Game", back: () => friendGame(preset),
      });
    });
  }

  // =====================================================================
  // PUZZLES
  // =====================================================================
  const THEME_TEXT = { mate1: "Checkmate in 1.", mate2: "Checkmate in 2.", mate3: "Checkmate in 3.", fork: "Find the fork.", material: "Win material." };
  const GOOD = ["Yes! Keep going.", "Exactly.", "Good move. What's next?", "Right on target."];
  const WRONG = ["Not quite. Try again.", "Hmm, there's something stronger.", "Look again: what's the most forcing move?"];

  // Play one puzzle on the board. o: { title, onSolved(firstTry), onWrong(count) -> "retry" | "fail", back, retry }
  function runPuzzle(p, o = {}) {
    const you = p.fen.split(" ")[1];
    let i = 0, mistakes = 0;
    const hintFor = () => {
      const m = G.chess.moves({ verbose: true }).find((x) => x.san === p.line[i]);
      if (m) G.board.showHint(m.from, m.to);
    };
    G.start({
      fen: p.fen, you, bot: coachBot, coach: true, noEval: true, noUndo: true, noResign: true, noHint: true,
      record: false, noMarch: true, timeMin: 0, incSec: 0,
      top: { name: o.title || "Puzzle", rating: p.rating, avatar: coachAvatar() },
      bottom: { name: myName() },
      intro: `${you === "w" ? "White" : "Black"} to move. ${THEME_TEXT[p.theme] || ""}`,
      emptyText: "Find the best move",
      reply: () => (i < p.line.length ? p.line[i++] : null),
      replyDelay: 450,
      judge: (m, chess) => {
        const last = i === p.line.length - 1;
        if (m.san === p.line[i] || (last && /^mate/.test(p.theme) && chess.in_checkmate())) {
          i++;
          if (i >= p.line.length) return "done";
          G.say(pick(GOOD));
          return "ok";
        }
        mistakes++;
        const next = o.onWrong ? o.onWrong(mistakes) : "retry";
        if (next === "fail") return "wrong";
        G.say(mistakes >= 2 ? "Here's a hint: look at the highlighted piece." : pick(WRONG));
        if (mistakes >= 2) setTimeout(hintFor, 900);
        return "wrong";
      },
      onEnd: () => {
        const solvedFirst = mistakes === 0;
        if (o.onSolved) o.onSolved(solvedFirst);
        return { noOverlay: true, say: solvedFirst ? "Solved! Well played." : "Solved!" };
      },
      back: o.back,
    });
    return { hint: hintFor, get line() { return i; } };
  }

  // a bar whose text keeps changing (timers) while its buttons stay put
  function liveBar(buttons) {
    puzzleBar({ text: "", buttons });
    const el = $("#mode-bar .bar-text");
    return (html) => { if (el.isConnected) el.innerHTML = html; else { puzzleBar({ text: html, buttons }); } };
  }
  function puzzleBar(opts) {
    bar(`<div class="bar-row"><span class="bar-text">${opts.text}</span>
      <span class="bar-btns">${(opts.buttons || []).map(([id, label]) => `<button class="mini-btn" data-bar="${id}">${label}</button>`).join("")}</span></div>`);
    (opts.buttons || []).forEach(([id, , fn]) => on(`[data-bar="${id}"]`, fn));
  }

  // ---- Daily Puzzle ----
  function daily() {
    const pool = PUZZLES.filter((p) => p.rating >= 800);
    const p = pool[(dayNum() * 37) % pool.length];
    const st = WCStore.puzzles()[p.id];
    const streak = WCStore.get("daily.streak", { n: 0, last: null });
    page({
      title: "Daily Puzzle", icon: "puzzle", color: "#f7a43a",
      body: `
        <div class="stat-card"><span>${new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</span><strong>${THEME_TEXT[p.theme]}</strong></div>
        <div class="stat-grid">
          <div><small>Puzzle rating</small><strong>${p.rating}</strong></div>
          <div><small>Your streak</small><strong>${streak.n} 🔥</strong></div>
          <div><small>Today</small><strong>${st && st.solved ? "Solved ✓" : "Unsolved"}</strong></div>
        </div>
        <p class="mode-note">A new puzzle every day. Solve it to keep your streak going.</p>`,
      foot: `<button class="play-btn" id="go">${st && st.solved ? "Solve again" : "Solve"}</button>`,
    });
    G.show(p.fen, p.fen.split(" ")[1]);
    on("#go", () => {
      const ctl = runPuzzle(p, {
        title: "Daily Puzzle", back: daily,
        onSolved: (first) => {
          const today = dayNum();
          if (streak.last !== today) WCStore.set("daily.streak", { n: streak.last === today - 1 ? streak.n + 1 : 1, last: today });
          WCStore.puzzleResult(p.id, first, p.rating);
          puzzleBar({ text: "Solved! Come back tomorrow for a new one.", buttons: [["rush", "Puzzle Rush", () => (location.href = "?mode=rush")], ["back", "Done", daily]] });
        },
      });
      puzzleBar({ text: `Daily puzzle · ${p.rating}`, buttons: [["hint", "Hint", () => ctl.hint()], ["back", "Back", daily]] });
    });
  }

  // ---- Puzzle Rush: as many as you can in 3 minutes, 3 strikes and you're out ----
  function rushMenu() {
    page({
      title: "Puzzle Rush", icon: "puzzle", color: "#f7a43a",
      body: `
        <div class="stat-card"><span>Best score</span><strong>${WCStore.get("rush.best", 0)}</strong></div>
        <p class="mode-note">Solve as many puzzles as you can in 3 minutes. They get harder as you go. Three wrong moves and the rush ends.</p>`,
      foot: `<button class="play-btn" id="go">Start</button>`,
    });
    G.show();
    on("#go", () => rush());
  }
  function rushOrder() {
    // easy to hard, shuffled a little within each step
    return PUZZLES.slice().sort((a, b) => a.rating + Math.random() * 300 - (b.rating + Math.random() * 300));
  }
  function rush() {
    const list = rushOrder();
    let idx = 0, score = 0, strikes = 0, live = true;
    const endAt = Date.now() + 180000;
    let setText = null;
    const draw = () => {
      if (!setText || !$("#mode-bar .bar-text")) setText = liveBar([["quit", "End", () => finish()]]);
      setText(`<span class="timer">⏱ ${fmtTime(Math.ceil((endAt - Date.now()) / 1000))}</span> <span class="score">✓ ${score}</span> <span class="strikes">${"✗".repeat(strikes)}<i>${"✗".repeat(3 - strikes)}</i></span>`);
    };
    const timer = setInterval(() => { if (!live) return; if (Date.now() >= endAt) finish(); else draw(); }, 250);
    function next() {
      if (!live) return;
      const p = list[idx++ % list.length];
      runPuzzle(p, {
        title: `Rush · Puzzle ${idx}`,
        onSolved: () => { if (!live) return; score++; draw(); setTimeout(next, 500); },
        onWrong: () => {
          if (!live) return "fail";
          strikes++; draw();
          G.say("Strike! Next puzzle.");
          if (strikes >= 3) setTimeout(finish, 700); else setTimeout(next, 900);
          return "fail";
        },
      });
      draw();
    }
    function finish() {
      if (!live) return;
      live = false;
      clearInterval(timer);
      const best = WCStore.get("rush.best", 0);
      if (score > best) WCStore.set("rush.best", score);
      page({
        title: "Puzzle Rush", icon: "puzzle", color: "#f7a43a",
        body: `<div class="big-result">${TROPHY}<h2>${score}</h2><p>${score > best ? "New personal best!" : `Best: ${Math.max(best, score)}`}</p></div>`,
        foot: `<button class="play-btn" id="again">Play again</button>`,
      });
      on("#again", rush);
    }
    next();
  }

  // ---- Puzzle Battle: race a bot ----
  function battleMenu() {
    const opp = nearest(me().puzzleRating, 1)[0];
    page({
      title: "Puzzle Battle", icon: "sword", color: "#f7a43a",
      body: `
        <div class="vs-card"><div class="vs-avatar">${G.avatarSVG(opp)}</div><div class="vs-text"><div class="vs-label">Your rival</div><strong>${esc(opp.name)}</strong> <span class="rating">(${opp.rating})</span></div></div>
        <p class="mode-note">You both get 3 minutes and the same stream of puzzles. Whoever solves more wins. A wrong move skips the puzzle.</p>
        <div class="stat-card"><span>Battles won</span><strong>${WCStore.get("battle.wins", 0)}</strong></div>`,
      foot: `<button class="play-btn" id="go">Battle</button>`,
    });
    G.show();
    on("#go", () => battle(opp));
  }
  function battle(opp) {
    const list = rushOrder();
    let idx = 0, score = 0, theirs = 0, live = true;
    const endAt = Date.now() + 180000;
    // the bot solves a puzzle every few seconds; stronger bots are faster and miss less
    const pace = Math.max(6, 26 - opp.rating / 100) * 1000;
    let botNext = Date.now() + pace * (0.6 + Math.random() * 0.8);
    let setText = null;
    const draw = () => {
      if (!setText || !$("#mode-bar .bar-text")) setText = liveBar([["quit", "End", () => finish()]]);
      setText(`<span class="timer">⏱ ${fmtTime(Math.ceil((endAt - Date.now()) / 1000))}</span> <span class="score">You ${score}</span> <span class="score them">${esc(opp.name)} ${theirs}</span>`);
    };
    const timer = setInterval(() => {
      if (!live) return;
      if (Date.now() >= botNext) {
        if (Math.random() < Math.min(0.92, 0.55 + opp.rating / 4000)) theirs++;
        botNext = Date.now() + pace * (0.6 + Math.random() * 0.8);
      }
      if (Date.now() >= endAt) finish(); else draw();
    }, 250);
    function next() {
      if (!live) return;
      const p = list[idx++ % list.length];
      runPuzzle(p, {
        title: `Battle · Puzzle ${idx}`,
        onSolved: () => { if (!live) return; score++; draw(); setTimeout(next, 500); },
        onWrong: () => { if (live) { G.say("Missed! Next one."); setTimeout(next, 900); } return "fail"; },
      });
      draw();
    }
    function finish() {
      if (!live) return;
      live = false;
      clearInterval(timer);
      const won = score > theirs, draw_ = score === theirs;
      if (won) WCStore.set("battle.wins", WCStore.get("battle.wins", 0) + 1);
      page({
        title: "Puzzle Battle", icon: "sword", color: "#f7a43a",
        body: `<div class="big-result">${won ? TROPHY : `<div class="vs-avatar">${G.avatarSVG(opp)}</div>`}
          <h2>${won ? "You won!" : draw_ ? "Tie!" : `${esc(opp.name)} won`}</h2><p>You ${score} · ${esc(opp.name)} ${theirs}</p></div>`,
        foot: `<button class="play-btn" id="again">Rematch</button>`,
        back: battleMenu,
      });
      on("#again", () => battle(opp));
    }
    next();
  }

  // ---- Tactics drills by theme ----
  const DRILLS = [
    ["fork", "Forks", "Attack two things at once"],
    ["mate1", "Checkmate in 1", "Spot the finishing blow"],
    ["mate2", "Checkmate in 2", "Look one move deeper"],
    ["material", "Win Material", "Pins, skewers, hanging pieces and more"],
    ["mixed", "Mixed", "Anything goes"],
  ];
  function drills() {
    const solved = WCStore.puzzles();
    page({
      title: "Tactics Drills", icon: "target", color: "#e66a5c",
      body: `<div class="stat-card"><span>Puzzle rating</span><strong>${me().puzzleRating}</strong></div>
        <div class="mode-list">${DRILLS.map(([id, name, sub]) => {
          const list = id === "mixed" ? PUZZLES : PUZZLES.filter((p) => p.theme === id);
          const done = list.filter((p) => solved[p.id] && solved[p.id].solved).length;
          return row({ title: name, sub, right: `${done}/${list.length}`, attr: `data-drill="${id}"` });
        }).join("")}</div>`,
    });
    G.show();
    on("[data-drill]", (el) => drill(el.dataset.drill));
  }
  function drill(theme) {
    const solved = WCStore.puzzles();
    let list = theme === "mixed" ? PUZZLES.slice().sort(() => Math.random() - 0.5) : PUZZLES.filter((p) => p.theme === theme);
    const name = DRILLS.find((d) => d[0] === theme)[1];
    let idx = Math.max(0, list.findIndex((p) => !(solved[p.id] && solved[p.id].solved)));
    let firstTry = true;
    function next() {
      const p = list[idx % list.length];
      firstTry = true;
      const ctl = runPuzzle(p, {
        title: name, back: drills,
        onWrong: (n) => { firstTry = false; return "retry"; },
        onSolved: () => {
          const d = WCStore.puzzleResult(p.id, firstTry, p.rating);
          puzzleBar({ text: `Solved! Puzzle rating ${me().puzzleRating} (${d >= 0 ? "+" : ""}${d})`, buttons: [["next", "Next", () => { idx++; next(); }], ["back", "Back", drills]] });
        },
      });
      puzzleBar({ text: `${name} · ${(idx % list.length) + 1}/${list.length}`, buttons: [["hint", "Hint", () => { firstTry = false; ctl.hint(); }], ["skip", "Skip", () => { idx++; next(); }], ["back", "Back", drills]] });
    }
    next();
  }

  // =====================================================================
  // PRACTICE: ENDGAMES against the strongest bot
  // =====================================================================
  function endgames() {
    const done = WCStore.get("endgames", {});
    page({
      title: "Endgames", icon: "target", color: "#e66a5c",
      body: `<p class="mode-note">Practice the endings every wizard must know, against ${esc(strongest.name)}.</p>
        <div class="mode-list">${ENDGAMES.map((e) => row({ title: e.name, sub: e.desc, right: done[e.id] ? "✓" : "›", attr: `data-eg="${e.id}"` })).join("")}</div>`,
    });
    G.show();
    on("[data-eg]", (el) => endgameIntro(ENDGAMES.find((e) => e.id === el.dataset.eg)));
  }
  const GOAL_TEXT = { mate: "Checkmate the king.", promote: "Make a new queen that can't be taken.", draw: "Hold the draw." };
  function endgameIntro(e) {
    page({
      title: e.name, icon: "target", color: "#e66a5c", back: endgames,
      body: `<div class="stat-card"><span>Goal</span><strong>${GOAL_TEXT[e.goal]}${e.goal === "draw" ? ` Survive ${e.moves} moves.` : ""}</strong></div>
        <div class="section-label">Tip</div><p class="mode-note">${esc(e.tip)}</p>`,
      foot: `<button class="play-btn" id="go">Start</button>`,
    });
    G.show(e.fen, e.you || "w");
    on("#go", () => playEndgame(e));
  }
  function playEndgame(e) {
    let myMoves = 0;
    const you = e.you || "w";
    const win = () => { const d = WCStore.get("endgames", {}); d[e.id] = true; WCStore.set("endgames", d); };
    G.start({
      fen: e.fen, you, bot: strongest, noMarch: true, record: false, timeMin: 0, incSec: 0,
      intro: `${GOAL_TEXT[e.goal]} ${e.tip}`, coach: true,
      nextLabel: "Try again", backLabel: "Endgames", next: () => playEndgame(e), back: endgames,
      judge: e.goal === "mate" ? null : (m, chess) => {
        myMoves++;
        if (e.goal === "promote" && m.promotion && !chess.moves({ verbose: true }).some((x) => x.to === m.to)) return "done";
        if (e.goal === "draw" && myMoves >= e.moves) return "done";
        if (e.goal === "draw") bar(`<div class="bar-row"><span class="bar-text">Moves held: ${myMoves}/${e.moves}</span></div>`);
        return "ok";
      },
      onEnd: (info) => {
        const ok = info.reason === "done" || (e.goal === "mate" && info.outcome === "win") || (e.goal === "draw" && info.outcome === "draw");
        if (ok) win();
        return ok
          ? { title: "Endgame mastered!", sub: e.name, icon: TROPHY }
          : { title: "Not this time", sub: info.outcome === "draw" ? "It ended in a draw. Try again!" : "Try again!", icon: G.avatarSVG(strongest) };
      },
    });
  }

  // =====================================================================
  // LEARN: lessons (also Rules of Chess, Strategy, How to Play)
  // =====================================================================
  const LESSON_SETS = {
    lessons: { title: "Lessons", tag: "lessons", note: "Step-by-step lessons. Each step asks you to make a move on the board." },
    rules: { title: "Rules of Chess", tag: "rules", note: "How every piece moves, plus the special moves." },
    strategy: { title: "Strategy", tag: "strategy", note: "Plans, structure and ideas that win games." },
    howto: { title: "How to Play", tag: "howto", note: "The basics in a few minutes: the pieces, the goal, and how to start a game." },
  };
  function lessonList(setId) {
    const set = LESSON_SETS[setId];
    const prog = WCStore.get("lessons", {});
    const courses = COURSES.filter((c) => c.tags.includes(set.tag));
    page({
      title: set.title, icon: "cap", color: "#6aa0f2",
      body: `<p class="mode-note">${set.note}</p>
        <div class="mode-list">${courses.map((c) => {
          const n = Math.min(prog[c.id] || 0, c.steps.length);
          return row({ title: c.title, sub: c.desc, right: n >= c.steps.length ? "✓" : `${n}/${c.steps.length}`, attr: `data-course="${c.id}"` });
        }).join("")}</div>`,
    });
    G.show();
    on("[data-course]", (el) => {
      const c = COURSES.find((x) => x.id === el.dataset.course);
      const n = prog[c.id] || 0;
      runStep(c, n >= c.steps.length ? 0 : n, () => lessonList(setId));
    });
  }
  function matches(matcher, m, chess) {
    if (matcher === "#") return chess.in_checkmate();
    if (typeof matcher === "string") return m.san === matcher;
    if (Array.isArray(matcher)) return matcher.includes(m.san);
    return m.to === matcher.to && m.piece === matcher.piece;
  }
  function runStep(course, idx, back) {
    const st = course.steps[idx];
    const you = st.you || st.fen.split(" ")[1];
    let i = 0, wrong = 0;
    const hint = () => {
      const mt = st.seq[i];
      const moves = G.chess.moves({ verbose: true });
      const m = mt === "#" ? moves.find((x) => { G.chess.move(x); const r = G.chess.in_checkmate(); G.chess.undo(); return r; })
        : moves.find((x) => matches(mt, x, { in_checkmate: () => false }));
      if (m) G.board.showHint(m.from, m.to);
    };
    const showBar = (doneNow) => {
      const last = idx === course.steps.length - 1;
      const btns = doneNow
        ? (last ? [["fin", "Finish", back]] : [["next", "Next step", () => runStep(course, idx + 1, back)]])
        : [["hint", "Hint", hint], ["again", "Restart", () => runStep(course, idx, back)], ["back", "Back", back]];
      puzzleBar({ text: `${esc(course.title)} · Step ${idx + 1} of ${course.steps.length}${doneNow ? " ✓" : ""}`, buttons: btns });
    };
    G.start({
      fen: st.fen, you, bot: coachBot, coach: true, noEval: true, noUndo: true, noResign: true, noHint: true,
      record: false, noMarch: true, timeMin: 0, incSec: 0,
      top: { name: coachBot.name, avatar: coachAvatar() }, bottom: { name: myName() },
      intro: st.text, emptyText: "Your move",
      reply: () => (i < st.seq.length ? st.seq[i++] : null),
      replyDelay: 600,
      judge: (m, chess) => {
        if (matches(st.seq[i], m, chess)) { i++; return i >= st.seq.length ? "done" : "ok"; }
        wrong++;
        G.say(wrong >= 2 ? "Try the highlighted move." : "Not quite. " + st.text);
        if (wrong >= 2) setTimeout(hint, 900);
        return "wrong";
      },
      onEnd: () => {
        const prog = WCStore.get("lessons", {});
        prog[course.id] = Math.max(prog[course.id] || 0, idx + 1);
        WCStore.set("lessons", prog);
        setTimeout(() => showBar(true), 50);
        const last = idx === course.steps.length - 1;
        return { noOverlay: true, say: st.done + (last ? ` You finished "${course.title}"!` : "") };
      },
    });
    showBar(false);
  }

  // =====================================================================
  // OPENINGS: watch famous openings, then drill them
  // =====================================================================
  function popularOpenings() {
    page({
      title: "Popular Openings", icon: "book", color: "#d9a25f",
      body: `<div class="mode-list">${OPENINGS.map((o) => row({ title: o.name, sub: `${o.side === "w" ? "White" : "Black"} · ${o.line.split(" ").slice(0, 4).join(" ")}…`, attr: `data-op="${o.id}"` })).join("")}</div>`,
    });
    G.show();
    on("[data-op]", (el) => openingDetail(OPENINGS.find((o) => o.id === el.dataset.op), popularOpenings));
  }
  function sanLine(line) {
    return line.split(" ").map((m, i) => (i % 2 ? m : `<b>${i / 2 + 1}.</b> ${m}`)).join(" ");
  }
  function openingDetail(o, back) {
    const learned = WCStore.get("openings", {});
    page({
      title: o.name, icon: "book", color: "#d9a25f", back,
      body: `<p class="mode-note">${esc(o.desc)}</p>
        <div class="section-label">Main line</div><div class="line-box">${sanLine(o.line)}</div>
        <div class="stat-card"><span>You learn it as</span><strong>${o.side === "w" ? "White" : "Black"}${learned[o.id] ? " · Learned ✓" : ""}</strong></div>`,
      foot: `<div class="foot-row"><button class="act" id="watch">Watch</button><button class="play-btn" id="train">Practice</button></div>`,
    });
    G.show(null, o.side);
    on("#watch", () => watchOpening(o, back));
    on("#train", () => trainOpening(o, () => openingDetail(o, back)));
  }
  function watchOpening(o, back) {
    const moves = o.line.split(" ");
    let i = 0;
    G.start({
      you: "x", seat: o.side, opponent: "none", coach: true, noUndo: true, noResign: true, noHint: true, record: false,
      timeMin: 0, incSec: 0, top: { name: coachBot.name, avatar: coachAvatar() }, bottom: { name: myName() },
      intro: o.desc, emptyText: "Watch the opening…", replyDelay: 1100,
      reply: () => {
        if (i >= moves.length) {
          G.say(`That's the ${o.name}! Now try it yourself.`);
          return null;
        }
        const note = o.notes && o.notes[i];
        if (note) setTimeout(() => G.say(note), 1150);
        return moves[i++];
      },
    });
    puzzleBar({ text: o.name, buttons: [["train", "Practice it", () => trainOpening(o, () => openingDetail(o, back))], ["back", "Back", () => openingDetail(o, back)]] });
  }
  function trainOpening(o, back) {
    let moves = o.line.split(" ");
    // end the drill on one of your moves
    const mineIdx = o.side === "w" ? 0 : 1;
    while (moves.length && (moves.length - 1) % 2 !== mineIdx) moves = moves.slice(0, -1);
    let i = 0, wrong = 0;
    const bot = nearest(1000, 1)[0];
    const hint = () => {
      const m = G.chess.moves({ verbose: true }).find((x) => x.san === moves[i]);
      if (m) G.board.showHint(m.from, m.to);
    };
    G.start({
      you: o.side, bot, coach: true, noUndo: true, noResign: true, noHint: true, record: false, timeMin: 0, incSec: 0,
      top: { name: coachBot.name, avatar: coachAvatar() }, bottom: { name: myName() },
      intro: `Play the ${o.name} as ${o.side === "w" ? "White" : "Black"}. I'll play the other side.`,
      reply: () => (i < moves.length ? moves[i++] : null), replyDelay: 500,
      judge: (m) => {
        if (m.san === moves[i]) {
          i++;
          if (o.notes && o.notes[i - 1]) G.say(o.notes[i - 1]);
          return i >= moves.length ? "done" : "ok";
        }
        wrong++;
        G.say(wrong >= 2 ? `The book move is highlighted.` : `That's not the ${o.name} move. Try again.`);
        if (wrong >= 2) setTimeout(hint, 900);
        return "wrong";
      },
      onEnd: () => {
        const learned = WCStore.get("openings", {});
        learned[o.id] = true;
        WCStore.set("openings", learned);
        return { title: "Line complete!", sub: wrong ? `${o.name} · ${wrong} slip${wrong > 1 ? "s" : ""}` : `${o.name} · perfect!`, icon: TROPHY, nextLabel: "Practice again" };
      },
      next: () => trainOpening(o, back), back, backLabel: "Back",
    });
    puzzleBar({ text: `Practice · ${o.name}`, buttons: [["hint", "Hint", hint], ["back", "Back", back]] });
  }
  function openingTrainer() {
    const learned = WCStore.get("openings", {});
    page({
      title: "Opening Trainer", icon: "book", color: "#d9a25f",
      body: `<p class="mode-note">Pick a line and play your side's moves from memory. Wrong moves get taken back.</p>
        <div class="section-label">As White</div>
        <div class="mode-list">${OPENINGS.filter((o) => o.side === "w").map((o) => row({ title: o.name, sub: o.line.split(" ").slice(0, 5).join(" ") + "…", right: learned[o.id] ? "✓" : "›", attr: `data-op="${o.id}"` })).join("")}</div>
        <div class="section-label">As Black</div>
        <div class="mode-list">${OPENINGS.filter((o) => o.side === "b").map((o) => row({ title: o.name, sub: o.line.split(" ").slice(0, 5).join(" ") + "…", right: learned[o.id] ? "✓" : "›", attr: `data-op="${o.id}"` })).join("")}</div>`,
    });
    G.show();
    on("[data-op]", (el) => trainOpening(OPENINGS.find((o) => o.id === el.dataset.op), openingTrainer));
  }

  // =====================================================================
  // TOURNAMENTS
  // =====================================================================
  function upcoming() {
    const now = new Date();
    const events = [];
    for (let h = 0; h < 8; h++) {
      const t = new Date(now); t.setMinutes(0, 0, 0); t.setHours(now.getHours() + h + 1);
      events.push({ t, name: "Hourly Blitz Arena", sub: "3 min · 15 minutes long", go: () => arenaIntro("3+0", "Hourly Blitz Arena") });
      if (h % 2 === 0) { const k = new Date(t); k.setMinutes(30); events.push({ t: k, name: "Wizard Knockout Cup", sub: `5 | 3 · ${KO_SIZE} players`, go: () => knockoutIntro("5+3") }); }
      if (h % 3 === 1) { const b = new Date(t); b.setMinutes(15); events.push({ t: b, name: "Bullet Brawl", sub: "1 min · 10 minutes long", go: () => arenaIntro("1+0", "Bullet Brawl") }); }
    }
    events.sort((a, b) => a.t - b.t);
    page({
      title: "Upcoming", icon: "trophy", color: "#f2c94c",
      body: `<p class="mode-note">Join any event now and it starts right away.</p>
        <div class="mode-list">${events.map((e, i) => row({ left: `<span class="ev-time">${e.t.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>`, title: e.name, sub: e.sub, right: `<span class="mini-btn">Join</span>`, attr: `data-ev="${i}"` })).join("")}</div>`,
    });
    G.show();
    on("[data-ev]", (el) => events[Number(el.dataset.ev)].go());
  }

  // ---- Arena: back-to-back games for points until time runs out ----
  function arenaIntro(tc = "3+0", name = "Arena") {
    page({
      title: name, icon: "trophy", color: "#f2c94c",
      body: `<p class="mode-note">Play as many games as you can before the arena closes. Each new game pairs you with a wizard near your rating.</p>
        <div class="stat-grid"><div><small>Win</small><strong>2 pts</strong></div><div><small>Draw</small><strong>1 pt</strong></div><div><small>On a streak</small><strong>×2 🔥</strong></div></div>
        <div class="section-label">Arena length</div>${segButtons("ar-len", [["5", "5 min"], ["10", "10 min"], ["15", "15 min"]], name === "Bullet Brawl" ? "10" : "15")}
        <div class="section-label">Time control</div>${segButtons("ar-tc", [["1+0", "1 min"], ["3+0", "3 min"], ["3+2", "3 | 2"], ["5+0", "5 min"]], tc)}
        <div class="stat-card"><span>Best arena score</span><strong>${WCStore.get("arena.best", 0)}</strong></div>`,
      foot: `<button class="play-btn" id="go">Join Arena</button>`,
    });
    G.show();
    const len = segValue("ar-len"), tcv = segValue("ar-tc");
    on("#go", () => arena({ name, tc: tcv(), endsAt: Date.now() + Number(len()) * 60000 }));
  }
  function arena(a) {
    a.points = a.points || 0; a.streak = a.streak || 0; a.games = a.games || [];
    a.table = a.table || nearest(me().rating, 7).map((b) => ({ bot: b, pts: 0 }));
    const left = Math.max(0, Math.ceil((a.endsAt - Date.now()) / 1000));
    const standings = [{ name: myName() + " (you)", pts: a.points, you: true }, ...a.table.map((t) => ({ name: t.bot.name, pts: t.pts }))].sort((x, y) => y.pts - x.pts);
    const closed = left <= 0;
    if (closed) {
      const place = standings.findIndex((s) => s.you) + 1;
      if (a.points > WCStore.get("arena.best", 0)) WCStore.set("arena.best", a.points);
    }
    page({
      title: a.name, icon: "trophy", color: "#f2c94c", back: () => arenaIntro(a.tc, a.name),
      body: `<div class="stat-grid"><div><small>${closed ? "Arena" : "Time left"}</small><strong>${closed ? "Finished" : fmtTime(left)}</strong></div><div><small>Your points</small><strong>${a.points}${a.streak >= 2 ? " 🔥" : ""}</strong></div><div><small>Games</small><strong>${a.games.length}</strong></div></div>
        ${closed ? `<div class="big-result">${TROPHY}<h2>${ordinal(standings.findIndex((s) => s.you) + 1)} place</h2><p>${a.points} points</p></div>` : ""}
        <div class="section-label">Standings</div>
        <div class="table">${standings.map((s, i) => `<div class="t-row ${s.you ? "me" : ""}"><span class="rank">${i + 1}</span><span class="t-name">${esc(s.name)}</span><span class="t-pts">${s.pts}</span></div>`).join("")}</div>`,
      foot: closed ? `<button class="play-btn" id="again">New Arena</button>` : `<button class="play-btn" id="go">${a.games.length ? "Next Game" : "Start"}</button>`,
    });
    G.show();
    on("#again", () => arenaIntro(a.tc, a.name));
    on("#go", () => {
      const bot = pick(nearest(me().rating, 4));
      const [min, inc] = a.tc.split("+").map(Number);
      G.start({
        bot, you: Math.random() < 0.5 ? "w" : "b", timeMin: min, incSec: inc, modeName: "Arena", rated: true,
        nextLabel: "Back to Arena", next: () => arena(a), backLabel: "Standings", back: () => arena(a),
        onEnd: (info) => {
          const base = info.outcome === "win" ? 2 : info.outcome === "draw" ? 1 : 0;
          const gained = a.streak >= 2 && base ? base * 2 : base;
          a.streak = info.outcome === "win" ? a.streak + 1 : 0;
          a.points += gained;
          a.games.push(info.outcome);
          // the other wizards play their games too
          a.table.forEach((t) => { const r = Math.random(); t.pts += r < 0.45 ? 2 : r < 0.6 ? 1 : 0; });
          const t = endText(info, bot.name);
          return { ...t, sub: `${t.sub} · +${gained} arena point${gained === 1 ? "" : "s"}` };
        },
      });
    });
  }
  const ordinal = (n) => n + (["th", "st", "nd", "rd"][(n % 100 - 20) % 10] || ["th", "st", "nd", "rd"][n % 100] || "th");

  // ---- Knockout: an 8-player bracket, lose and you're out ----
  function knockoutIntro(tc = "5+3") {
    page({
      title: "Knockout", icon: "sword", color: "#f2c94c",
      body: `<p class="mode-note">${KO_SIZE} players, ${ROUND_NAMES.length} round${ROUND_NAMES.length > 1 ? "s" : ""}. Win and move on; lose and you're out. A drawn game is replayed with colors switched.</p>
        <div class="section-label">Time control</div>${segButtons("ko-tc", [["0+0", "None"], ["3+2", "3 | 2"], ["5+3", "5 | 3"], ["10+0", "10 min"]], tc)}
        <div class="stat-card"><span>Cups won</span><strong>${WCStore.get("ko.wins", 0)}</strong></div>`,
      foot: `<button class="play-btn" id="go">Enter</button>`,
    });
    G.show();
    const tcv = segValue("ko-tc");
    on("#go", () => {
      const field = nearest(me().rating, KO_SIZE - 1).sort(() => Math.random() - 0.5);
      const players = [{ name: myName(), you: true, rating: me().rating }, ...field.map((b) => ({ name: b.name, bot: b, rating: b.rating }))];
      knockout({ tc: tcv(), rounds: [players], round: 0, out: false, color: "w" });
    });
  }
  // bracket size: the biggest of 8, 4 or 2 players that the bots can fill
  const KO_SIZE = BOTS.length >= 7 ? 8 : BOTS.length >= 3 ? 4 : 2;
  const ROUND_NAMES = ["Quarterfinal", "Semifinal", "Final"].slice(-Math.log2(KO_SIZE));
  function knockout(k) {
    const cur = k.rounds[k.round];
    const pairs = [];
    for (let i = 0; i < cur.length; i += 2) pairs.push([cur[i], cur[i + 1]]);
    const myPair = pairs.find((p) => p.some((x) => x && x.you));
    const champion = cur.length === 1 ? cur[0] : null;
    const bracket = k.rounds.map((r, ri) => `<div class="section-label">${ri < ROUND_NAMES.length ? ROUND_NAMES[ri] : "Champion"}</div>
      <div class="bracket">${r.length === 1 ? `<div class="b-pair"><span class="${r[0].you ? "me" : ""}">👑 ${esc(r[0].name)}</span></div>` :
        chunk(r, 2).map(([a, b]) => {
          const nx = k.rounds[ri + 1];
          const win = (p) => nx && nx.includes(p) ? "won" : nx ? "lost" : "";
          return `<div class="b-pair"><span class="${a.you ? "me" : ""} ${win(a)}">${esc(a.name)} <small>${a.rating}</small></span><span class="${b.you ? "me" : ""} ${win(b)}">${esc(b.name)} <small>${b.rating}</small></span></div>`;
        }).join("")}</div>`).join("");
    const youWon = champion && champion.you;
    page({
      title: "Knockout", icon: "sword", color: "#f2c94c", back: () => knockoutIntro(k.tc),
      body: `${champion ? `<div class="big-result">${youWon ? TROPHY : ""}<h2>${youWon ? "Champion!" : `${esc(champion.name)} wins`}</h2><p>${youWon ? "You won the cup!" : k.out ? "You were knocked out. Try again!" : ""}</p></div>` : ""}${bracket}`,
      foot: champion ? `<button class="play-btn" id="again">New Knockout</button>`
        : k.out ? `<button class="play-btn" id="sim">See who wins</button>`
        : `<button class="play-btn" id="go">Play ${ROUND_NAMES[k.round]}</button>`,
    });
    G.show();
    on("#again", () => knockoutIntro(k.tc));
    on("#sim", () => { while (k.rounds[k.round].length > 1) advance(k, null); knockout(k); });
    on("#go", () => {
      const opp = myPair.find((x) => !x.you);
      const [min, inc] = k.tc.split("+").map(Number);
      G.start({
        bot: opp.bot, you: k.color, timeMin: min, incSec: inc, modeName: "Knockout", rated: true,
        nextLabel: "Continue", backLabel: "Bracket",
        onEnd: (info) => {
          const t = endText(info, opp.name);
          if (info.outcome === "draw") { k.color = k.color === "w" ? "b" : "w"; return { ...t, sub: `${t.sub} · Replay with colors switched` , nextLabel: "Replay" }; }
          advance(k, info.outcome === "win");
          return { ...t, sub: `${t.sub} · ${info.outcome === "win" ? (k.rounds[k.round].length === 1 ? "You won the cup!" : "You advance!") : "You're out."}` };
        },
        next: () => {
          if (k.rounds[k.round].length === 1 && k.rounds[k.round][0].you) WCStore.set("ko.wins", WCStore.get("ko.wins", 0) + 1);
          knockout(k);
        },
        back: () => knockout(k),
      });
    });
  }
  const chunk = (arr, n) => { const out = []; for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); return out; };
  // play out a round: your result (true/false), others by rating odds
  function advance(k, youWon) {
    const cur = k.rounds[k.round];
    const next = [];
    chunk(cur, 2).forEach(([a, b]) => {
      if (a.you || b.you) {
        const meP = a.you ? a : b, opp = a.you ? b : a;
        if (youWon) next.push(meP); else { next.push(opp); k.out = true; }
        return;
      }
      const pa = 1 / (1 + Math.pow(10, (b.rating - a.rating) / 400));
      next.push(Math.random() < pa ? a : b);
    });
    k.rounds.push(next);
    k.round++;
    k.color = "w";
  }

  // =====================================================================
  // LEADERBOARD
  // =====================================================================
  function leaderboard(kind) {
    let rows, title, note;
    const meRow = { name: `${myName()} (you)`, you: true };
    if (kind === "global") {
      title = "Global"; note = "Every wizard in the castle, ranked by rating.";
      rows = [{ ...meRow, val: me().rating }, ...BOTS.map((b) => ({ name: b.name, val: b.rating, ava: G.avatarSVG(b) }))].sort((a, b) => b.val - a.val);
    } else if (kind === "friends") {
      title = "Friends"; note = "You and your friends, ranked by wins in pass-and-play games.";
      const games = WCStore.games().filter((g) => g.mode === "Friend");
      const rec = (name) => {
        const gs = games.filter((g) => g.opponent === name);
        return { w: gs.filter((g) => g.result === "loss").length, l: gs.filter((g) => g.result === "win").length, d: gs.filter((g) => g.result === "draw").length };
      };
      const mine = { w: games.filter((g) => g.result === "win").length, l: games.filter((g) => g.result === "loss").length, d: games.filter((g) => g.result === "draw").length };
      rows = [{ ...meRow, val: mine.w, sub: `${mine.w}W ${mine.l}L ${mine.d}D` },
        ...WCStore.friends().map((f) => { const r = rec(f.name); return { name: f.name, val: r.w, sub: `${r.w}W ${r.l}L ${r.d}D` }; })].sort((a, b) => b.val - a.val);
    } else {
      title = "This Week"; note = "Points from games in the last 7 days: 1 for a win, ½ for a draw.";
      const since = Date.now() - 7 * 864e5;
      const games = WCStore.games().filter((g) => g.date >= since && g.mode !== "Friend");
      const pts = {};
      let mineP = 0;
      games.forEach((g) => {
        if (g.result === "win") mineP += 1;
        else if (g.result === "draw") { mineP += 0.5; pts[g.opponent] = (pts[g.opponent] || 0) + 0.5; }
        else pts[g.opponent] = (pts[g.opponent] || 0) + 1;
      });
      const change = games.reduce((s, g) => s + (g.change || 0), 0);
      rows = [{ ...meRow, val: mineP, sub: `Rating ${change >= 0 ? "+" : ""}${change} this week` },
        ...BOTS.map((b) => ({ name: b.name, val: pts[b.name] || 0, ava: G.avatarSVG(b) }))].sort((a, b) => b.val - a.val);
    }
    page({
      title: `Leaderboard · ${title}`, icon: "chart", color: "#a98bfa",
      body: `<div class="seg tabs" id="lb-tabs">${[["global", "Global"], ["friends", "Friends"], ["week", "This Week"]].map(([k, l]) => `<button data-v="${k}" class="${k === kind ? "active" : ""}">${l}</button>`).join("")}</div>
        <p class="mode-note">${note}</p>
        <div class="table">${rows.map((r, i) => `<div class="t-row ${r.you ? "me" : ""}"><span class="rank">${i + 1}</span>
          <span class="t-ava">${r.ava || glyph(r.you ? "w" : "b")}</span><span class="t-name">${esc(r.name)}${r.sub ? `<small>${esc(r.sub)}</small>` : ""}</span><span class="t-pts">${r.val}</span></div>`).join("")}</div>
        ${kind === "friends" && !WCStore.friends().length ? `<button class="act wide" id="add-f">Add a friend</button>` : ""}`,
    });
    G.show();
    on("#lb-tabs [data-v]", (el) => leaderboard(el.dataset.v));
    on("#add-f", () => addFriend());
  }

  // =====================================================================
  // FRIENDS
  // =====================================================================
  function friendsList() {
    const list = WCStore.friends();
    const games = WCStore.games().filter((g) => g.mode === "Friend");
    page({
      title: "Friends", icon: "users", color: "#ef7fb3",
      body: list.length ? `<div class="mode-list">${list.map((f) => {
          const gs = games.filter((g) => g.opponent === f.name);
          return `<div class="friend-row"><span class="t-ava">${glyph("b")}</span><span class="row-text"><strong>${esc(f.name)}</strong><small>${gs.length} game${gs.length === 1 ? "" : "s"} together</small></span>
            <button class="mini-btn" data-play="${esc(f.name)}">Play</button><button class="mini-btn ghost" data-rm="${esc(f.name)}" title="Remove">✕</button></div>`;
        }).join("")}</div>`
        : `<div class="empty">No friends yet. Add the people you play with on this computer.</div>`,
      foot: `<button class="play-btn" id="add">Add Friend</button>`,
    });
    G.show();
    on("[data-play]", (el) => friendGame(el.dataset.play));
    on("[data-rm]", (el) => { WCStore.removeFriend(el.dataset.rm); friendsList(); });
    on("#add", () => addFriend(friendsList));
  }
  function addFriend(back) {
    page({
      title: "Add Friend", icon: "users", color: "#ef7fb3", back,
      body: `<p class="mode-note">Add a friend by name. You'll play them pass-and-play on this computer, and your games show up on the Friends leaderboard.</p>
        <div class="section-label">Friend's name</div><input class="text-in" id="f-name" maxlength="24" placeholder="e.g. Merlin" />
        <div class="form-msg" id="f-msg"></div>`,
      foot: `<button class="play-btn" id="save">Add</button>`,
    });
    const input = $("#f-name");
    input.focus();
    const save = () => {
      if (WCStore.addFriend(input.value)) friendsList();
      else $("#f-msg").textContent = input.value.trim() ? "That friend is already on your list." : "Type a name first.";
    };
    on("#save", save);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") save(); });
  }
  // Daily challenges from the castle's wizards
  function challengesToday() {
    const day = dayNum();
    const pool = byRating.filter((b) => b.rating <= Math.max(me().rating + 400, 600));
    const pickBot = (n) => pool[(day * 7 + n * 13) % pool.length] || byRating[0];
    return [
      { id: "black", bot: pickBot(1), title: "Win with Black", desc: "Beat {bot} playing the black pieces.", cfg: { you: "b" } },
      { id: "fast", bot: pickBot(2), title: "Quick Win", desc: "Beat {bot} in 30 moves or fewer.", cfg: { you: "w" }, check: (info) => info.moves.length <= 60 },
      { id: "odds", bot: byRating[Math.max(0, byRating.indexOf(pickBot(3)) - 1)], title: "No Queen", desc: "Beat {bot} without your queen.", cfg: { you: "w", fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNB1KBNR w KQkq - 0 1" } },
    ];
  }
  function challenges() {
    const done = WCStore.get("challenges", {})[dayKey()] || {};
    const list = challengesToday();
    page({
      title: "Challenges", icon: "sword", color: "#ef7fb3",
      body: `<p class="mode-note">Three new challenges from the castle's wizards every day.</p>
        <div class="mode-list">${list.map((c) => row({ left: `<span class="t-ava">${G.avatarSVG(c.bot)}</span>`, title: c.title, sub: c.desc.replace("{bot}", esc(c.bot.name)), right: done[c.id] ? "✓" : `<span class="mini-btn">Play</span>`, attr: `data-ch="${c.id}"` })).join("")}</div>
        <div class="section-label">Challenge a friend</div>
        ${row({ title: "Pass and play", sub: "Play someone on this computer", attr: `id="ch-friend"` })}`,
    });
    G.show();
    on("#ch-friend", () => friendGame());
    on("[data-ch]", (el) => {
      const c = list.find((x) => x.id === el.dataset.ch);
      G.start({
        bot: c.bot, ...c.cfg, noMarch: !!c.cfg.fen, timeMin: 0, incSec: 0, modeName: "Challenge", rated: true,
        intro: c.desc.replace("{bot}", c.bot.name),
        nextLabel: "Try again", backLabel: "Challenges", back: challenges,
        onEnd: (info) => {
          const ok = info.outcome === "win" && (!c.check || c.check(info));
          if (ok) { const all = WCStore.get("challenges", {}); all[dayKey()] = { ...(all[dayKey()] || {}), [c.id]: true }; WCStore.set("challenges", all); }
          const t = endText(info, c.bot.name);
          return { ...t, sub: `${t.sub} · ${ok ? "Challenge complete!" : "Challenge not complete"}`, icon: ok ? TROPHY : G.avatarSVG(c.bot) };
        },
      });
    });
  }

  // =====================================================================
  // SPELLBOOK
  // =====================================================================
  const SPELLS = [
    ["shatter", "Stone Shatter", "A burst of breaking stone and sparks"],
    ["quake", "Earthquake", "The chamber shakes and stone flies"],
    ["flame", "Torchfire", "A flame bursts up from a square"],
    ["salute", "Sword Salute", "Every piece raises its weapon"],
    ["levitate", "Levitation", "The whole army floats into the air"],
  ];
  function spells() {
    page({
      title: "Spells", icon: "wand", color: "#c084fc",
      body: `<p class="mode-note">Magic the board can cast. Tap a spell to see it on the board.</p>
        <div class="mode-list">${SPELLS.map(([id, name, sub]) => row({ title: name, sub, right: `<span class="mini-btn">Cast</span>`, attr: `data-spell="${id}"` })).join("")}</div>`,
    });
    G.show();
    const b = G.board;
    const xz = (sq) => Board3D.sqToXZ(sq);
    const rnd = () => "abcdefgh"[Math.floor(Math.random() * 8)] + (3 + Math.floor(Math.random() * 4));
    const pieces = () => Object.values(b.pieces);
    on("[data-spell]", (el) => {
      const id = el.dataset.spell;
      try {
        if (id === "flame") { const p = xz(rnd()); b.fire(p.x, 0.05, p.z, 1.4); return; }
        if (!b.chamberStyle) return;
        if (id === "shatter") { const p = xz(rnd()); b._chamberShatter(p.x, p.z, Math.random() < 0.5 ? "w" : "b"); b._chamberShake(0.28); }
        if (id === "quake") {
          b._chamberShake(0.6);
          for (let i = 0; i < 5; i++) setTimeout(() => { const p = xz(rnd()); b._chamberShatter(p.x, p.z, i % 2 ? "w" : "b"); }, i * 120);
        }
        if (id === "salute") pieces().forEach((pc, i) => {
          const pivot = pc.userData.weaponPivot;
          if (!pivot) return;
          const rest = pivot.rotation.x;
          setTimeout(() => b._tween(900, (t) => { pivot.rotation.x = rest - 1.2 * Math.sin(Math.PI * t); }).then(() => { pivot.rotation.x = rest; }), i * 25);
        });
        if (id === "levitate") pieces().forEach((pc, i) => {
          b._tween(1800, (t) => { pc.position.y = Math.sin(Math.PI * t) * 0.9 * (0.8 + 0.2 * Math.sin(i)); }).then(() => { pc.position.y = 0; });
        });
      } catch (err) { console.warn(err); }
    });
  }
  function skins() {
    const cur = localStorage.getItem("wc.skin") || "statues";
    const SK = [["statues", "Stone Statues", "Carved soldiers, riders and robed wizards"], ["classic", "Carved Classic", "Traditional chess pieces in stone"], ["arcane", "Bronze & Frost", "Warm bronze against frost-glass armies (Obsidian Slab only)"]];
    page({
      title: "Piece Skins", icon: "wand", color: "#c084fc",
      body: `<p class="mode-note">Choose how your army looks in Play Bots. (The other modes use the Enchanted Chamber's stone wizards.)</p>
        ${row({ title: "Open Play Bots", sub: "See your pick on the board", attr: `id="open-pb"` })}
        <div class="section-label">Skins</div>
        <div class="mode-list">${SK.map(([id, n, s]) => row({ title: n, sub: s, cls: id === cur ? "active" : "", right: id === cur ? "✓" : "", attr: `data-skin="${id}"` })).join("")}</div>`,
    });
    G.show();
    on("#open-pb", () => (location.href = "play-bot.html"));
    on("[data-skin]", (el) => {
      localStorage.setItem("wc.skin", el.dataset.skin);
      if (el.dataset.skin === "arcane") localStorage.removeItem("wc.theme");
      skins();
    });
  }
  function themes() {
    const cur = localStorage.getItem("wc.theme") || "obsidian";
    const TH = [["obsidian", "Obsidian Slab", "Star-flecked obsidian with moonstone squares, a quicksilver channel and magic effects"], ["chamber", "Torch-lit Chamber", "The classic stone board in a torch-lit hall"]];
    page({
      title: "Board Themes", icon: "wand", color: "#c084fc",
      body: `<p class="mode-note">Pick your battlefield for Play Bots. (The other modes use the Enchanted Chamber's board.)</p>
        ${row({ title: "Open Play Bots", sub: "See your pick on the board", attr: `id="open-pb"` })}
        <div class="section-label">Themes</div>
        <div class="mode-list">${TH.map(([id, n, s]) => row({ title: n, sub: s, cls: id === cur ? "active" : "", right: id === cur ? "✓" : "", attr: `data-theme="${id}"` })).join("")}</div>`,
    });
    G.show();
    on("#open-pb", () => (location.href = "play-bot.html"));
    on("[data-theme]", (el) => {
      if (el.dataset.theme === "chamber") {
        localStorage.setItem("wc.theme", "chamber");
        if (localStorage.getItem("wc.skin") === "arcane") localStorage.setItem("wc.skin", "statues");
      } else localStorage.removeItem("wc.theme");
      themes();
    });
  }

  // =====================================================================
  // PROFILE
  // =====================================================================
  function profile() {
    const p = me();
    const games = WCStore.games();
    const wins = games.filter((g) => g.result === "win").length;
    page({
      title: "My Profile", icon: "user", color: "#b5b3ae",
      body: `<div class="profile-big">${glyph("w")}<div><strong>${esc(p.name || "Wizard")}</strong><small>Joined ${new Date(p.joined).toLocaleDateString()}</small></div></div>
        <div class="stat-grid"><div><small>Rating</small><strong>${p.rating}</strong></div><div><small>Puzzles</small><strong>${p.puzzleRating}</strong></div><div><small>Games</small><strong>${games.length}</strong></div></div>
        <div class="stat-grid"><div><small>Wins</small><strong>${wins}</strong></div><div><small>Rush best</small><strong>${WCStore.get("rush.best", 0)}</strong></div><div><small>Friends</small><strong>${WCStore.friends().length}</strong></div></div>
        <div class="section-label">Name</div><input class="text-in" id="pf-name" maxlength="24" value="${esc(p.name)}" placeholder="Your wizard name" />
        <div class="section-label">Recent games</div><div class="mode-list">${recentRows(null) || `<div class="empty">No games yet.</div>`}</div>`,
      foot: `<button class="play-btn" id="save">Save</button>`,
    });
    G.show();
    on("#save", () => { WCStore.setProfile({ name: $("#pf-name").value.trim().slice(0, 24) }); profile(); });
  }
  function stats() {
    const games = WCStore.games();
    const count = (f) => games.filter(f).length;
    const modes = [...new Set(games.map((g) => g.mode))];
    const best = games.filter((g) => g.result === "win" && g.rating && g.mode !== "Friend").sort((a, b) => b.rating - a.rating)[0];
    const solved = Object.values(WCStore.puzzles()).filter((p) => p.solved).length;
    const lessonsDone = COURSES.filter((c) => (WCStore.get("lessons", {})[c.id] || 0) >= c.steps.length).length;
    const peak = games.reduce((m, g) => Math.max(m, (g.before || 0) + (g.change || 0)), me().rating);
    page({
      title: "Stats", icon: "chart", color: "#b5b3ae",
      body: `<div class="stat-grid"><div><small>Rating</small><strong>${me().rating}</strong></div><div><small>Peak</small><strong>${peak}</strong></div><div><small>Games</small><strong>${games.length}</strong></div></div>
        <div class="stat-grid"><div><small>Wins</small><strong>${count((g) => g.result === "win")}</strong></div><div><small>Losses</small><strong>${count((g) => g.result === "loss")}</strong></div><div><small>Draws</small><strong>${count((g) => g.result === "draw")}</strong></div></div>
        <div class="section-label">By mode</div>
        <div class="table">${modes.length ? modes.map((m) => { const gs = games.filter((g) => g.mode === m); return `<div class="t-row"><span class="t-name">${esc(m)}</span><span class="t-pts">${gs.filter((g) => g.result === "win").length}W ${gs.filter((g) => g.result === "loss").length}L ${gs.filter((g) => g.result === "draw").length}D</span></div>`; }).join("") : `<div class="empty">Play a game to see stats.</div>`}</div>
        <div class="section-label">Highlights</div>
        <div class="table">
          <div class="t-row"><span class="t-name">Best win</span><span class="t-pts">${best ? `${esc(best.opponent)} (${best.rating})` : "—"}</span></div>
          <div class="t-row"><span class="t-name">Puzzle rating</span><span class="t-pts">${me().puzzleRating}</span></div>
          <div class="t-row"><span class="t-name">Puzzles solved</span><span class="t-pts">${solved}</span></div>
          <div class="t-row"><span class="t-name">Puzzle Rush best</span><span class="t-pts">${WCStore.get("rush.best", 0)}</span></div>
          <div class="t-row"><span class="t-name">Lessons finished</span><span class="t-pts">${lessonsDone}/${COURSES.length}</span></div>
          <div class="t-row"><span class="t-name">Endgames mastered</span><span class="t-pts">${Object.keys(WCStore.get("endgames", {})).length}/${ENDGAMES.length}</span></div>
          <div class="t-row"><span class="t-name">Openings learned</span><span class="t-pts">${Object.keys(WCStore.get("openings", {})).length}/${OPENINGS.length}</span></div>
        </div>`,
    });
    G.show();
  }
  function history() {
    const games = WCStore.games();
    page({
      title: "Game History", icon: "user", color: "#b5b3ae",
      body: games.length ? `<div class="mode-list">${games.slice(0, 100).map((g, i) => row({
          left: `<span class="res ${g.result}">${g.result === "win" ? "W" : g.result === "loss" ? "L" : "D"}</span>`,
          title: `${esc(g.opponent)}${g.rating ? ` <span class="rating">${g.rating}</span>` : ""}`,
          sub: `${esc(g.mode)} · ${Math.ceil(g.moves.length / 2)} moves · ${new Date(g.date).toLocaleDateString()}${g.change !== undefined ? ` · ${g.change >= 0 ? "+" : ""}${g.change}` : ""}`,
          attr: `data-g="${i}"`,
        })).join("")}</div>` : `<div class="empty">Your finished games show up here. Click one to replay it.</div>`,
    });
    G.show();
    on("[data-g]", (el) => {
      const g = games[Number(el.dataset.g)];
      const bot = BOTS.find((b) => b.name === g.opponent);
      G.replay({ ...g, avatar: bot ? G.avatarSVG(bot) : glyph("b") });
      puzzleBar({ text: "Replay · use ← → or click a move", buttons: [["back", "Back", history]] });
    });
  }

  // =====================================================================
  // SETTINGS
  // =====================================================================
  function prefs() { try { return JSON.parse(localStorage.getItem("wc.prefs") || "{}"); } catch (e) { return {}; } }
  function gameplay() {
    const p = prefs();
    const v = (k, d) => (k in p ? p[k] : d);
    const T = [["takebacks", "Takebacks", "Allow undo in games against bots", true], ["ratings", "Move badges", "Best, Blunder and other badges on your moves", true],
      ["legal", "Show legal moves", "Dots on the squares a piece can go to", true], ["hints", "Hints", "A Hint button that shows a good move", false],
      ["chat", "Bot chat", "Let bots talk during the game", true], ["coords", "Board coordinates", "Letters and numbers on the board edge", true]];
    page({
      title: "Gameplay", icon: "gear", color: "#b5b3ae",
      body: `<p class="mode-note">Your defaults for every game. You can still change them before a game.</p>
        <div class="toggle-group">${T.map(([k, l, s, d]) => toggle("pref-" + k, l, s, v(k, d))).join("")}</div>
        <div class="section-label">Graphics</div>${segButtons("gfx", [["simple", "Simple"], ["advanced", "Advanced"]], localStorage.getItem("wc.graphics") || "simple")}
        <div class="form-msg" id="saved"></div>`,
    });
    G.show();
    T.forEach(([k]) => $("#pref-" + k).addEventListener("change", (e) => {
      const cur = prefs(); cur[k] = e.target.checked; localStorage.setItem("wc.prefs", JSON.stringify(cur));
      $("#saved").textContent = "Saved. New games use these settings.";
    }));
    segValue("gfx", (val) => { localStorage.setItem("wc.graphics", val); G.board.setGraphics(val); });
  }
  function sound() {
    const p = prefs();
    page({
      title: "Sound", icon: "gear", color: "#b5b3ae",
      body: `<div class="toggle-group">${toggle("pref-sound", "Sound effects", "Move, capture and check sounds", "sound" in p ? p.sound : true)}</div>
        <div class="section-label">Volume</div>
        <input type="range" class="slider" id="vol" min="0" max="100" value="${Math.round(Sounds.getVolume() * 100)}" />
        <button class="act wide" id="test">Play a test sound</button>`,
    });
    G.show();
    $("#pref-sound").addEventListener("change", (e) => { const cur = prefs(); cur.sound = e.target.checked; localStorage.setItem("wc.prefs", JSON.stringify(cur)); });
    $("#vol").addEventListener("input", (e) => Sounds.setVolume(Number(e.target.value) / 100));
    on("#test", () => { Sounds.capture(); setTimeout(() => Sounds.check(), 300); });
  }

  // =====================================================================
  // HELP
  // =====================================================================
  function faq() {
    page({
      title: "FAQ", icon: "help", color: "#b5b3ae",
      body: `<div class="faq">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>`,
    });
    G.show();
  }
  function reportBug() {
    page({
      title: "Report a Bug", icon: "help", color: "#b5b3ae",
      body: `<p class="mode-note">Tell us what went wrong. This opens a bug report on the game's GitHub page with your text filled in.</p>
        <div class="section-label">What happened?</div>
        <textarea class="text-in" id="bug" rows="7" placeholder="I clicked..., expected..., but..."></textarea>
        <div class="toggle-group">${toggle("bug-info", "Include browser details", "Helps track the problem down", true)}</div>
        <div class="form-msg" id="bug-msg"></div>`,
      foot: `<button class="play-btn" id="send">Open bug report</button>`,
    });
    G.show();
    on("#send", () => {
      const text = $("#bug").value.trim();
      if (!text) { $("#bug-msg").textContent = "Describe the problem first."; return; }
      const info = $("#bug-info").checked ? `\n\n---\nBrowser: ${navigator.userAgent}\nScreen: ${innerWidth}x${innerHeight}\nGraphics: ${localStorage.getItem("wc.graphics") || "simple"}` : "";
      const body = text + info;
      const url = `https://github.com/RamCali/WizardsChess/issues/new?title=${encodeURIComponent("Bug: " + text.split("\n")[0].slice(0, 60))}&body=${encodeURIComponent(body)}`;
      window.open(url, "_blank", "noopener");
      navigator.clipboard?.writeText(body).catch(() => {});
      $("#bug-msg").textContent = "Opened the bug report in a new tab (the text is also copied).";
    });
  }

  // =====================================================================
  const MODES = {
    online, friend: () => friendGame(), daily, rush: rushMenu, battle: battleMenu,
    endgames, drills,
    lessons: () => lessonList("lessons"), rules: () => lessonList("rules"), strategy: () => lessonList("strategy"), howto: () => lessonList("howto"),
    trainer: openingTrainer, openings: popularOpenings,
    upcoming, arena: () => arenaIntro(), knockout: () => knockoutIntro(),
    global: () => leaderboard("global"), "friends-board": () => leaderboard("friends"), week: () => leaderboard("week"),
    friends: friendsList, "add-friend": () => addFriend(friendsList), challenges,
    spells, skins, themes,
    profile, stats, history,
    gameplay, sound,
    faq, bug: reportBug,
  };
  const start = MODES[mode];
  if (!start) return;
  document.title = "Wizards Chess — " + ($("#mode-title").textContent || "Play");
  start();
  document.title = "Wizards Chess — " + $("#mode-title").textContent;
})();
