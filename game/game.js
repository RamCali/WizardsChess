// Wizards Chess — Play Bots: setup screen + game flow.
// Rules come from chess.js, the 3D board from board3d.js, the bot from bot.js.

(() => {
  const $ = (s) => document.querySelector(s);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- Bot portrait: a laid-back guy in a comfy hoodie, plain background ----------
  let avatarN = 0; // every copy gets its own ids (hidden copies would break shared ids)
  function avatarSVG(bot) {
    const u = `${bot.id}${avatarN++}`;
    // each bot can set its own colors; Archie's are the defaults
    const L = Object.assign({ bg: ["#8fa3a8", "#6f8489"], hood: ["#7c6aa8", "#584a80"], hair: "#4a2e1e" }, bot.look);
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg${u}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${L.bg[0]}"/><stop offset="1" stop-color="${L.bg[1]}"/>
        </linearGradient>
        <linearGradient id="hood${u}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="${L.hood[0]}"/><stop offset="1" stop-color="${L.hood[1]}"/>
        </linearGradient>
        <linearGradient id="skin${u}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#f3caa6"/><stop offset=".7" stop-color="#e3b08c"/><stop offset="1" stop-color="#c8916e"/>
        </linearGradient>
        <filter id="soft${u}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.3"/></filter>
        <clipPath id="face${u}"><path d="M37 40 C37 28 63 28 63 40 C63.5 50 62 57 58 62 C54.5 66 45.5 66 42 62 C38 57 36.5 50 37 40 Z"/></clipPath>
      </defs>

      <!-- plain background -->
      <rect width="100" height="100" fill="url(#bg${u})"/>

      <!-- comfy hoodie: hood down behind the neck, drawstrings -->
      <path d="M8 100 C10 82 24 72 40 70 L60 70 C76 72 90 82 92 100 Z" fill="url(#hood${u})"/>
      <path d="M33 74 C36 64 64 64 67 74 C62 70.5 38 70.5 33 74 Z" fill="#4a3d6e"/>
      <path d="M40 70 C44 76 56 76 60 70" fill="#3d3260"/>
      <path d="M45.5 75 L45 88 M54.5 75 L55 86" stroke="#ece6f6" stroke-width="1.1" stroke-linecap="round"/>
      <circle cx="45" cy="88.5" r="1" fill="#ece6f6"/><circle cx="55" cy="86.5" r="1" fill="#ece6f6"/>
      <path d="M22 100 C23 90 26 84 30 80 M78 100 C77 90 74 84 70 80" stroke="#463a66" stroke-width="1.2" fill="none" opacity=".7"/>
      <!-- tiny star pin, the only wizard thing -->
      <path d="M70 84 l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="#f2cf6a"/>

      <!-- neck -->
      <path d="M45 61 C45 66 44.5 69 43.5 72 L56.5 72 C55.5 69 55 66 55 61 Z" fill="#dba684"/>
      <path d="M45 62 C48 65.5 52 65.5 55 62 L55 66 L45 66 Z" fill="#b07a5a" opacity=".55" filter="url(#soft${u})"/>

      <!-- ears -->
      <ellipse cx="37.2" cy="48" rx="2.4" ry="3.8" fill="#e8b48f"/>
      <ellipse cx="62.8" cy="48" rx="2.4" ry="3.8" fill="#d39c79"/>

      <!-- face -->
      <path d="M37 40 C37 28 63 28 63 40 C63.5 50 62 57 58 62 C54.5 66 45.5 66 42 62 C38 57 36.5 50 37 40 Z" fill="url(#skin${u})"/>
      <g clip-path="url(#face${u})">
        <ellipse cx="42.5" cy="53" rx="3.6" ry="2.3" fill="#f0a28e" opacity=".3" filter="url(#soft${u})"/>
        <ellipse cx="57.5" cy="53" rx="3.6" ry="2.3" fill="#e8988a" opacity=".3" filter="url(#soft${u})"/>
      </g>

      <!-- messy, swoopy hair -->
      <path d="M35 43 C33 30 40 21 51 21 C61 21 67 28 65 41 C64 36 62 33 59 32 C56 34 50 34.5 45 33 C46.5 35 46.5 37 45.5 38.5 C42 36.5 40.5 35.5 39 35 C37 37 36 40 35 43 Z" fill="${L.hair}"/>
      <path d="M39 27 C44 23 52 22 58 24.5 M42 31 C47 28 55 28 60 30 M50 21.5 C53 19 57 19 59.5 21" stroke="#76503a" stroke-width=".8" fill="none" opacity=".85"/>
      <path d="M57 22 C60 19.5 63.5 20.5 64.5 23 C62.5 22.5 60.5 22.8 59 24 Z" fill="#3e2618"/>

      <!-- relaxed brows (one a bit raised) -->
      <path d="M40.8 43.4 C42.8 42.4 45.4 42.4 47 43.2" stroke="${L.hair}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      <path d="M53 42.6 C55 41.6 57.4 41.8 59.2 42.8" stroke="${L.hair}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      <!-- happy, relaxed eyes (soft upside-down curves) -->
      <path d="M41.6 47.4 C43 45.8 45.6 45.8 47 47.4" stroke="#2a1a14" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      <path d="M53 47.4 C54.4 45.8 57 45.8 58.4 47.4" stroke="#2a1a14" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      <path d="M41.8 48.6 C43 49.2 45.4 49.2 46.6 48.6 M53.4 48.6 C54.6 49.2 57 49.2 58.2 48.6" stroke="#c08a6e" stroke-width=".5" fill="none" opacity=".8"/>
      <!-- nose -->
      <path d="M50.4 47.5 C50.8 50.5 51.6 52.8 52.2 54 C51.2 54.8 49.6 54.8 48.6 54.2" stroke="#b07a5a" stroke-width=".65" fill="none"/>
      <!-- big easy smile -->
      <path d="M43.8 57.4 C46 61.6 54 61.6 56.4 57.2 C53 58.6 47 58.6 43.8 57.4 Z" fill="#fff" stroke="#7a3a2c" stroke-width=".9" stroke-linejoin="round"/>
      <path d="M43.4 57.2 C43 56.8 42.8 56.4 42.8 56 M56.8 57 C57.2 56.6 57.4 56.2 57.4 55.8" stroke="#7a3a2c" stroke-width=".7" fill="none" stroke-linecap="round"/>
      ${L.beard ? `<path d="M39 52 C39 68 45 80 50 86 C55 80 61 68 61 52 C59 60 55 63.5 50 63.5 C45 63.5 41 60 39 52 Z" fill="${L.beard}"/>
      <path d="M45 58.5 C47 57 53 57 55 58.5 C53 59.6 47 59.6 45 58.5 Z" fill="${L.beard}" stroke="#00000022" stroke-width=".6"/>` : ""}
    </svg>`;
  }

  let moveTags = [];   // rating per ply (only your moves get one)
  let lastLine = {};   // last line used per topic, so it doesn't repeat itself
  let quietCount = 0;  // moves since the bot last said something
  const GLYPH = { p: "♟", n: "♞", b: "♝", r: "♜", q: "♛", k: "♚" };
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  // ---------- State ----------
  const board = new Board3D($("#stage"));
  board.setGraphics(localStorage.getItem("wc.graphics") || "simple"); // chosen in Settings on the title screen
  let chess = new Chess();
  let bot = BOTS[0];
  let colorChoice = "w";
  let you = "w";
  let selected = null;
  let legal = [];
  let busy = false;
  let over = true;
  let timeMin = 0;           // 0 = no timer
  let takebacks = true;
  let switchSides = false;   // rematch with the other color
  let incSec = 0;            // bonus seconds added after each move
  let showRatings = true, showLegal = true, hints = false, botChat = true, soundOn = true, coords = true;
  // sounds that respect the Sound effects option
  const sfx = new Proxy(Sounds, { get: (t, k) => (soundOn ? t[k] : () => {}) });
  let clocks = { w: 0, b: 0 }; // ms left per color
  let lastTick = 0;
  let lowWarned = false;
  let gameId = 0; // bumps on every new game so a late bot move from an old game is ignored

  board.setPosition(chess);
  board.setOrientation("w", true);
  window.wizardsBoard = board; // handy for debugging in the browser console

  // ---------- Setup screens (pick a bot -> pick options) ----------
  const GROUPS = ["Beginner", "Intermediate", "Advanced", "Expert", "Master", "Grandmaster", "Legends", "Engine"];
  const openGroups = new Set(["Beginner"]); // which rank menus are open
  let greeted = null;
  colorChoice = "r";

  function renderSetup() {
    $("#hero-avatar").innerHTML = avatarSVG(bot);
    // greet once per bot, not every time a rank menu opens or closes
    if (greeted !== bot.id) { greeted = bot.id; $("#hero-bubble").textContent = line("hello"); }
    $("#hero-name").textContent = bot.name;
    $("#hero-rating").textContent = bot.rating;
    // only show ranks that have bots in them
    $("#bot-groups").innerHTML = GROUPS.filter((g) => BOTS.some((b) => b.group === g)).map((g) => {
      const list = BOTS.filter((b) => b.group === g);
      const open = openGroups.has(g);
      const body = list.length
        ? `<div class="bot-grid">${list.map((b) =>
            `<button class="bot-tile ${b.id === bot.id ? "active" : ""}" data-bot="${b.id}" title="${b.name} (${b.rating})">${avatarSVG(b)}</button>`
          ).join("")}</div>`
        : `<div class="group-soon">Coming soon</div>`;
      return `<div class="bot-group ${open ? "open" : ""}">
        <button class="group-head" data-group="${g}">
          <span>${g}</span>
          <span class="group-right">
            <span class="group-count">${list.length ? list.length : "Soon"}</span>
            <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
          </span>
        </button>
        ${open ? body : ""}
      </div>`;
    }).join("");
  }
  renderSetup();

  $("#bot-groups").addEventListener("click", (e) => {
    const head = e.target.closest("[data-group]");
    if (head) {
      const g = head.dataset.group;
      openGroups.has(g) ? openGroups.delete(g) : openGroups.add(g);
      renderSetup();
      return;
    }
    const tile = e.target.closest("[data-bot]");
    if (!tile) return;
    bot = BOTS.find((b) => b.id === tile.dataset.bot);
    renderSetup();
  });
  $("#bot-groups").addEventListener("dblclick", (e) => { if (e.target.closest("[data-bot]")) openOptions(); });

  function openOptions() {
    $("#opt-avatar").innerHTML = avatarSVG(bot);
    $("#opt-name").textContent = bot.name;
    $("#opt-rating").textContent = `(${bot.rating})`;
    showView("options");
  }
  $("#choose-btn").addEventListener("click", openOptions);
  $("#options-back").addEventListener("click", () => showView("setup"));

  $("#color-pick").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-color]");
    if (!btn) return;
    colorChoice = btn.dataset.color;
    document.querySelectorAll("#color-pick button").forEach((b) => b.classList.toggle("active", b === btn));
  });

  $("#time-pick").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-min]");
    if (!btn) return;
    timeMin = Number(btn.dataset.min);
    document.querySelectorAll("#time-pick button").forEach((b) => b.classList.toggle("active", b === btn));
  });
  $("#opt-takebacks").addEventListener("change", (e) => { takebacks = e.target.checked; });
  $("#opt-switch").addEventListener("change", (e) => { switchSides = e.target.checked; });
  $("#inc-pick").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-inc]");
    if (!btn) return;
    incSec = Number(btn.dataset.inc);
    document.querySelectorAll("#inc-pick button").forEach((b) => b.classList.toggle("active", b === btn));
  });
  const opt = (id, set) => $(id).addEventListener("change", (e) => set(e.target.checked));
  opt("#opt-ratings", (v) => { showRatings = v; });
  opt("#opt-legal", (v) => { showLegal = v; });
  opt("#opt-hints", (v) => { hints = v; });
  opt("#opt-chat", (v) => { botChat = v; });
  opt("#opt-sound", (v) => { soundOn = v; });
  opt("#opt-coords", (v) => { coords = v; board.setCoords(v); });

  $("#play-btn").addEventListener("click", startGame);

  function showView(id) {
    ["setup", "options", "ingame"].forEach((v) => $("#" + v).classList.toggle("hidden", v !== id));
  }

  // ---------- Game start ----------
  async function startGame(e, rematch = false) {
    gameId++;
    const myGame = gameId;
    $("#result").classList.add("hidden");
    chess = new Chess();
    you = rematch && switchSides ? (you === "w" ? "b" : "w")
      : colorChoice === "r" ? (Math.random() < 0.5 ? "w" : "b") : colorChoice;
    selected = null; legal = [];
    board.setPosition(chess);
    board.setLastMove(null);
    board.setCheck(null);
    board.setSelection(null);

    $("#bot-avatar").innerHTML = avatarSVG(bot);
    $("#bot-name").textContent = bot.name;
    $("#bot-rating").textContent = `(${bot.rating})`;
    resetResign();
    clocks = { w: timeMin * 60000, b: timeMin * 60000 };
    lastTick = performance.now();
    $("#clock-bot").classList.toggle("hidden", !timeMin);
    $("#clock-you").classList.toggle("hidden", !timeMin);
    $("#undo-btn").classList.toggle("hidden", !takebacks);
    $("#hint-btn").classList.toggle("hidden", !hints);
    $("#bot-bubble").classList.toggle("hidden", !botChat);
    board.setCoords(coords);
    renderClocks();
    showView("ingame");
    lastLine = {};
    moveTags = [];
    board.clearBadge();
    say(line("start"));
    renderMoves();
    renderCaptured();

    busy = true;
    over = false;
    lowWarned = false;
    sfx.start();
    await board.setOrientation(you);
    if (myGame !== gameId) return;
    if (you === "b") botTurn();
    else { busy = false; updateStatus(); }
  }

  // ---------- Clicking the board ----------
  board.isClickable = (sq) => {
    if (over || busy || chess.turn() !== you) return false;
    const p = chess.get(sq);
    return (p && p.color === you) || legal.some((m) => m.to === sq);
  };

  // drag & drop
  board.canDrag = (sq) => {
    if (over || busy || chess.turn() !== you) return false;
    const p = chess.get(sq);
    return !!p && p.color === you;
  };
  board.onDragStart = (sq) => { if (selected !== sq) select(sq); };
  board.onDrop = (from, to) => {
    const target = to && chess.moves({ square: from, verbose: true }).find((m) => m.to === to);
    if (!target) { if (to) sfx.illegal(); board.snapBack(from); return; }
    if (target.flags.includes("p")) askPromotion(from, to);
    else playMove({ from, to });
  };

  // a click on one of the selected piece's target squares always counts
  board.preferSquare = (sq) => !!selected && legal.some((m) => m.to === sq);

  // clicking the board before a game has started: point at the button
  board.isIdle = () => over;
  board.onIdleClick = () => {
    const onSetup = !$("#setup").classList.contains("hidden");
    const onOptions = !$("#options").classList.contains("hidden");
    const btn = onSetup ? $("#choose-btn") : onOptions ? $("#play-btn") : null;
    if (!btn) return;
    $("#start-hint").textContent = onSetup ? "Pick your bot, then press Choose to start" : "Press Play to start the game";
    $("#start-hint").classList.remove("hidden");
    btn.classList.remove("nudge");
    void btn.offsetWidth;
    btn.classList.add("nudge");
    clearTimeout(board._hintT);
    board._hintT = setTimeout(() => $("#start-hint").classList.add("hidden"), 3500);
  };

  board.onSquareClick = (sq) => {
    if (over || busy || chess.turn() !== you) return;
    const target = legal.find((m) => m.to === sq);
    if (selected && target) {
      if (target.flags.includes("p")) askPromotion(target.from, target.to);
      else playMove({ from: target.from, to: target.to });
      return;
    }
    const p = chess.get(sq);
    if (p && p.color === you && sq !== selected) select(sq);
    else deselect();
  };

  function select(sq) {
    selected = sq;
    legal = chess.moves({ square: sq, verbose: true });
    const seen = new Set();
    board.setSelection(
      sq,
      showLegal ? legal.filter((m) => !seen.has(m.to) && seen.add(m.to)).map((m) => ({ to: m.to, capture: !!m.captured })) : []
    );
  }

  function deselect() {
    selected = null;
    legal = [];
    board.setSelection(null);
  }

  function askPromotion(from, to) {
    const box = $("#promo-choices");
    box.innerHTML = ["q", "r", "b", "n"]
      .map((t) => `<button class="${you}" data-p="${t}">${GLYPH[t]}&#xFE0E;</button>`)
      .join("");
    $("#promo").classList.remove("hidden");
    box.onclick = (e) => {
      const b = e.target.closest("[data-p]");
      if (!b) return;
      $("#promo").classList.add("hidden");
      playMove({ from, to, promotion: b.dataset.p });
    };
  }
  $("#promo").addEventListener("click", (e) => {
    if (e.target.id === "promo") { $("#promo").classList.add("hidden"); if (selected) board.snapBack(selected); deselect(); }
  });

  // ---------- Making moves ----------
  async function playMove(input) {
    const myGame = gameId;
    busy = true;
    deselect();
    board.clearMarks();
    // your rating badge stays until your next move (or until that piece is taken)
    if (chess.turn() === you || board.badgeSquare === input.to) board.clearBadge();
    const fenBefore = chess.fen();
    const m = chess.move(input);
    if (m) m.fenBefore = fenBefore;
    if (!m) { busy = false; return; }
    // start rating right away so the badge is ready when the piece lands
    if (showRatings && m.color === you) m.rating = reviewMove(m, chess.history().length - 1);
    updateStatus();
    await board.animateMove(m);
    if (myGame !== gameId) return;
    afterMove(m);
  }

  function moveSound(m) {
    if (chess.in_check()) sfx.check();
    else if (m.promotion) sfx.promote();
    else if (m.flags.includes("k") || m.flags.includes("q")) sfx.castle();
    else if (m.captured) sfx.capture();
    else sfx.move();
  }

  function afterMove(m) {
    moveSound(m);
    if (showRatings && m.color === you && m.fenBefore) rateMove(m, chess.history().length - 1);
    if (timeMin && incSec) { clocks[m.color] += incSec * 1000; renderClocks(); }
    board.setLastMove(m.from, m.to);
    board.setCheck(chess.in_check() ? kingSquare(chess.turn()) : null);
    renderMoves();
    renderCaptured();
    react(m);

    if (chess.game_over()) return endGame();
    if (chess.turn() !== you) botTurn();
    else { busy = false; updateStatus(); }
  }

  async function botTurn() {
    const myGame = gameId;
    busy = true;
    updateStatus(true);
    // "thinking" so it feels natural; the strongest bot already takes about a second to think for real
    await wait(bot.level >= 1900 ? 150 : 450 + Math.random() * 550);
    if (myGame !== gameId || over) return;
    const m = BotBrain.pickMove(chess, bot);
    if (myGame !== gameId || over || !m) return;
    await playMove({ from: m.from, to: m.to, promotion: m.promotion });
  }

  function kingSquare(color) {
    const b = chess.board();
    for (let r = 0; r < 8; r++)
      for (let f = 0; f < 8; f++)
        if (b[r][f] && b[r][f].type === "k" && b[r][f].color === color) return String.fromCharCode(97 + f) + (8 - r);
    return null;
  }

  // ---------- Bot talking ----------
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const NAME = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };

  function say(text) {
    if (!botChat) return;
    $("#bot-bubble").textContent = text || "";
    if (text) quietCount = 0;
  }

  // a random line from a topic, never the same one twice in a row
  function line(topic, piece) {
    const list = bot.lines[topic];
    if (!list || !list.length) return "";
    const options = list.length > 1 ? list.filter((l) => l !== lastLine[topic]) : list;
    const l = options[Math.floor(Math.random() * options.length)];
    lastLine[topic] = l;
    return piece ? l.replace("{piece}", NAME[piece]) : l;
  }

  // material balance from the bot's point of view (pawn = 1)
  function botMaterial() {
    let score = 0;
    chess.board().forEach((row) => row.forEach((c) => {
      if (c) score += (c.color === you ? -1 : 1) * VAL[c.type];
    }));
    return score;
  }

  // what the bot says after a move, based on what just happened
  function react(m) {
    const byBot = m.color !== you;
    const hist = chess.history({ verbose: true });
    const prev = hist[hist.length - 2]; // the move before this one
    const castled = m.flags.includes("k") || m.flags.includes("q");

    if (byBot) {
      if (chess.in_check()) return say(line("check"));
      if (m.promotion) return say(line("promote", m.promotion));
      if (m.captured && prev && prev.captured && prev.to === m.to) return say(line("trade"));
      if (m.captured) return say(line("capture", m.captured));
      if (castled) return say(line("castle"));
      if (m.piece === "q" && hist.length <= 10 && !hist.slice(0, -1).some((h) => h.color === m.color && h.piece === "q"))
        return say(line("queenOut"));
    } else {
      if (chess.in_check()) return say(line("checked"));
      if (m.captured === "q") return say(line("lostBig"));
      if (m.promotion) return say(line("youPromote", m.promotion));
      if (m.captured) return say(line("lost", m.captured));
      if (castled) return say(line("youCastle"));
    }

    // nothing special: sometimes chat, otherwise stay quiet
    quietCount++;
    if (quietCount < 3 || Math.random() > 0.35) {
      if (!byBot && quietCount >= 2) say("");
      return;
    }
    const bal = botMaterial();
    if (bal >= 3) return say(line("ahead"));
    if (bal <= -3) return say(line("behind"));
    if (hist.length <= 8) return say(line("opening"));
    return say(line("quiet"));
  }

  // ---------- Move ratings (like chess.com's Best / Blunder badges) ----------
  function rateMove(m, ply) {
    const myGame = gameId;
    // let the move animation/sound finish first, then think about it
    {
      (m.rating || reviewMove(m, ply)).then((kind) => {
      if (!kind || myGame !== gameId || chess.history().length <= ply) return;
      moveTags[ply] = kind;
      renderMoves();
      // the badge sits on the piece until the next move
      const h = chess.history({ verbose: true });
      const stillThere = h.length === ply + 1 || (h.length === ply + 2 && h[ply + 1].to !== m.to);
      if (stillThere) board.showBadge(m.to, kind);
      });
    }
  }

  // Analyze your position in the background while you think about your move.
  let preparedFen = null;
  function prepareReview() {
    if (!reviewer || !showRatings || over || chess.turn() !== you) return;
    const fen = chess.fen();
    if (fen === preparedFen) return;
    preparedFen = fen;
    reviewer.postMessage({ id: 0, type: "prep", fen });
  }

  // Rate a move in a background worker; fall back to doing it here if workers aren't available.
  let reviewer = null, reviewId = 0;
  const pending = {};
  try {
    reviewer = new Worker("game/review-worker.js");
    reviewer.onmessage = (e) => { const r = pending[e.data.id]; delete pending[e.data.id]; if (r) r(e.data.kind); };
    reviewer.onerror = () => { reviewer = null; };
  } catch (err) { reviewer = null; }

  function reviewMove(m, ply) {
    const plain = { from: m.from, to: m.to, promotion: m.promotion, piece: m.piece, captured: m.captured, color: m.color, flags: m.flags, san: m.san };
    if (!reviewer) return Promise.resolve(BotBrain.classify(m.fenBefore, plain, ply));
    return new Promise((resolve) => {
      const id = ++reviewId;
      pending[id] = resolve;
      reviewer.postMessage({ id, type: "rate", fen: m.fenBefore, move: plain, ply });
    });
  }


  // ---------- Panel ----------
  function updateStatus(thinking = false) {
    const botEl = $("#bot-status"), youEl = $("#you-status");
    botEl.className = "status"; youEl.className = "status";
    botEl.textContent = ""; youEl.textContent = "";
    updateButtons();
    renderClocks();
    if (over) return;
    prepareReview();
    if (thinking || chess.turn() !== you) { botEl.textContent = "Thinking…"; botEl.classList.add("thinking"); }
    else { youEl.textContent = "Your move"; youEl.classList.add("turn"); }
  }

  function renderMoves() {
    const h = chess.history();
    const el = $("#moves");
    if (!h.length) { el.innerHTML = `<div class="moves-empty">Make your first move!</div>`; return; }
    let html = "";
    for (let i = 0; i < h.length; i += 2) {
      const lastW = i === h.length - 1, lastB = i + 1 === h.length - 1;
      const tag = (k) => {
        const B = moveTags[k] && Board3D.BADGES[moveTags[k]];
        return B ? `<img class="tag" src="${Board3D.badgeImage(moveTags[k])}" alt="${B.icon}" title="${B.label}">` : "";
      };
      html += `<div class="move-row"><span class="n">${i / 2 + 1}.</span>
        <span class="m ${lastW ? "last" : ""}">${tag(i)}${h[i]}</span>
        <span class="m ${lastB ? "last" : ""}">${h[i + 1] ? tag(i + 1) + h[i + 1] : ""}</span></div>`;
    }
    el.innerHTML = html;
    el.scrollTop = el.scrollHeight;
  }

  function renderCaptured() {
    const taken = { w: [], b: [] }; // pieces each side has captured
    chess.history({ verbose: true }).forEach((m) => { if (m.captured) taken[m.color].push(m.captured); });
    const order = "qrbnp";
    const show = (list, side) => {
      const other = side === "w" ? "b" : "w";
      const score = (arr) => arr.reduce((s, t) => s + VAL[t], 0);
      const adv = score(taken[side]) - score(taken[other]);
      return list.sort((a, b) => order.indexOf(a) - order.indexOf(b)).map((t) => GLYPH[t] + "︎").join("") +
        (adv > 0 ? `<span class="adv">+${adv}</span>` : "");
    };
    const botSide = you === "w" ? "b" : "w";
    $("#cap-you").innerHTML = show(taken[you], you);
    $("#cap-bot").innerHTML = show(taken[botSide], botSide);
  }

  // ---------- Clocks ----------
  function fmt(ms) {
    ms = Math.max(0, ms);
    if (ms < 10000) return (ms / 1000).toFixed(1);
    const t = Math.ceil(ms / 1000);
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  }

  function renderClocks() {
    if (!timeMin) return;
    const botSide = you === "w" ? "b" : "w";
    [["#clock-you", you], ["#clock-bot", botSide]].forEach(([id, c]) => {
      const el = $(id);
      el.textContent = fmt(clocks[c]);
      el.classList.toggle("running", !over && chess.turn() === c);
      el.classList.toggle("low", clocks[c] < 20000);
    });
  }

  setInterval(() => {
    const now = performance.now();
    const dt = now - lastTick;
    lastTick = now;
    if (over || !timeMin) return;
    const side = chess.turn();
    clocks[side] -= dt;
    if (side === you && !lowWarned && clocks[side] < 10000) { lowWarned = true; sfx.lowTime(); }
    if (clocks[side] <= 0) { clocks[side] = 0; gameId++; endGame("time"); }
    renderClocks();
  }, 100);

  // ---------- Takebacks ----------
  function canUndo() {
    if (!takebacks || over || busy || chess.turn() !== you) return false;
    return chess.history({ verbose: true }).some((m) => m.color === you);
  }

  function updateButtons() {
    $("#undo-btn").disabled = !canUndo();
    $("#hint-btn").disabled = over || busy || chess.turn() !== you;
  }

  $("#hint-btn").addEventListener("click", () => {
    if (over || busy || chess.turn() !== you) return;
    const myGame = gameId, ply = chess.history().length;
    const fen = chess.fen();
    const ask = reviewer
      ? new Promise((resolve) => { const id = ++reviewId; pending[id] = resolve; reviewer.postMessage({ id, type: "hint", fen }); })
      : Promise.resolve(BotBrain.bestMove(fen));
    ask.then((h) => {
      if (!h || myGame !== gameId || chess.history().length !== ply) return;
      board.showHint(h.from, h.to);
    });
  });

  $("#undo-btn").addEventListener("click", async () => {
    if (!canUndo()) return;
    const myGame = gameId;
    busy = true;
    deselect();
    board.clearMarks();
    updateButtons();
    // undo the bot's reply and your move, so it's your turn again
    let undoneMine = false;
    while (!undoneMine || chess.turn() !== you) {
      const m = chess.undo();
      if (!m) break;
      if (m.color === you) undoneMine = true;
      await board.animateUndo(m);
      sfx.move();
      if (myGame !== gameId) return;
    }
    moveTags.length = chess.history().length;
    board.clearBadge();
    const last = chess.history({ verbose: true }).pop();
    board.setLastMove(last ? last.from : null, last ? last.to : null);
    board.setCheck(chess.in_check() ? kingSquare(chess.turn()) : null);
    renderMoves();
    renderCaptured();
    say(line("undo"));
    busy = false;
    updateStatus();
  });

  // ---------- Buttons ----------
  $("#flip-btn").addEventListener("click", () => {
    board.setOrientation(board.orientation === "w" ? "b" : "w");
  });

  let resignTimer;
  function resetResign() {
    clearTimeout(resignTimer);
    const btn = $("#resign-btn");
    btn.classList.remove("confirm");
    btn.querySelector("span").textContent = "Resign";
  }
  $("#resign-btn").addEventListener("click", () => {
    if (over) return;
    const btn = $("#resign-btn");
    if (!btn.classList.contains("confirm")) {
      btn.classList.add("confirm");
      btn.querySelector("span").textContent = "Sure?";
      resignTimer = setTimeout(resetResign, 3000);
      return;
    }
    resetResign();
    endGame("resign");
  });

  $("#rematch-btn").addEventListener("click", (e) => startGame(e, true));
  $("#newbot-btn").addEventListener("click", () => {
    gameId++;
    over = true;
    $("#result").classList.add("hidden");
    chess = new Chess();
    board.setPosition(chess);
    board.setLastMove(null);
    board.setCheck(null);
    board.setSelection(null);
    showView("setup");
  });

  // ---------- Game over ----------
  const TROPHY = `<svg viewBox="0 0 24 24" fill="#f2c94c"><path d="M7 3h10v5a5 5 0 0 1-10 0z"/><path d="M7 4.5H3.5a3.5 3.5 0 0 0 3.8 5M17 4.5h3.5a3.5 3.5 0 0 1-3.8 5" fill="none" stroke="#f2c94c" stroke-width="1.8"/><rect x="10.8" y="12.5" width="2.4" height="4.5"/><rect x="7" y="17" width="10" height="4" rx="1"/></svg>`;

  function endGame(reason) {
    over = true;
    setTimeout(() => sfx.end(), 350);
    busy = false;
    updateStatus();
    let title, sub, icon;
    if (reason === "time") {
      const youWon = chess.turn() !== you;
      title = youWon ? "You won!" : `${bot.name} won`;
      sub = "on time";
      icon = youWon ? TROPHY : avatarSVG(bot);
      say(line(youWon ? "timeLose" : "timeWin"));
    } else if (reason === "resign") {
      title = `${bot.name} won`; sub = "You resigned."; icon = avatarSVG(bot);
      say(line("resign"));
    } else if (chess.in_checkmate()) {
      const youWon = chess.turn() !== you;
      title = youWon ? "You won!" : `${bot.name} won`;
      sub = "by checkmate";
      icon = youWon ? TROPHY : avatarSVG(bot);
      say(line(youWon ? "lose" : "win"));
    } else {
      title = "Draw";
      sub = chess.in_stalemate() ? "by stalemate"
        : chess.in_threefold_repetition() ? "by repetition"
        : chess.insufficient_material() ? "not enough pieces to checkmate"
        : "by the 50-move rule";
      icon = `<svg viewBox="0 0 24 24" fill="#b5b3ae"><path d="M5 9h14v2.5H5zM5 13h14v2.5H5z"/></svg>`;
      say(line("draw"));
    }
    $("#result-title").textContent = title;
    $("#result-sub").textContent = sub;
    $("#result-icon").innerHTML = icon;
    setTimeout(() => $("#result").classList.remove("hidden"), 700);
  }
})();
