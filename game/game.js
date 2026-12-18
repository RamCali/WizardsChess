// Wizards Chess — Play Bots: setup screen + game flow.
// Rules come from chess.js, the 3D board from board3d.js, the bot from bot.js.

(() => {
  const $ = (s) => document.querySelector(s);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let nextBotMove = null; // the bot's reply, worked out while your move animates
  let undoTarget = null;  // during a takeback: how many moves should be left when it's done

  // ---------- Bot portrait (drawn in portraits.js) ----------
  const avatarSVG = (b) => Portraits.svg(b);

  let moveTags = [];   // rating per ply (only your moves get one)
  let lastLine = {};   // last line used per topic, so it doesn't repeat itself
  let quietCount = 0;  // moves since the bot last said something
  const GLYPH = { p: "♟", n: "♞", b: "♝", r: "♜", q: "♛", k: "♚" };
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  // ---------- State ----------
  // Settings → Board View picks the flat 2D board or the 3D one
  const board = new (localStorage.getItem("wc.view") === "2d" ? Board2D : Board3D)($("#stage"));
  board.setGraphics(localStorage.getItem("wc.graphics") || "simple"); // chosen in Settings on the title screen
  // Every 3D game, Play Bots and the other modes alike, uses the Enchanted Chamber's board, pieces
  // and animations in the Play Bots room (chamber-style.js). The 2D board keeps its own look.
  if (board.enableChamberStyle) board.enableChamberStyle();
  else board.enableArcane();
  let chess = new Chess();
  let bot = BOTS[0];
  let colorChoice = "w";
  let you = "w";
  let selected = null;
  let legal = [];
  let busy = false;
  let over = true;
  let timeMin = 0;           // 0 = no timer
  let userTime = 0, userInc = 0; // what you picked on the options screen (modes can set their own)
  let takebacks = true;
  let switchSides = false;   // rematch with the other color
  let incSec = 0;            // bonus seconds added after each move
  let showRatings = true, showLegal = true, hints = false, botChat = true, soundOn = true, coords = true;
  // defaults chosen in Settings → Gameplay / Sound on the title screen
  const PREFS = (() => { try { return JSON.parse(localStorage.getItem("wc.prefs") || "{}"); } catch (e) { return {}; } })();
  if ("takebacks" in PREFS) takebacks = PREFS.takebacks;
  if ("ratings" in PREFS) showRatings = PREFS.ratings;
  if ("legal" in PREFS) showLegal = PREFS.legal;
  if ("hints" in PREFS) hints = PREFS.hints;
  if ("chat" in PREFS) botChat = PREFS.chat;
  if ("sound" in PREFS) soundOn = PREFS.sound;
  if ("coords" in PREFS) coords = PREFS.coords;
  // A game mode (puzzles, lessons, a friend...) can change how a game runs. See WCGame.start below.
  // cfg: { fen, you, opponent: "bot" | "human" | "none", top: {name, rating, avatar}, bottom: {name},
  //        reply(chess) -> SAN or null (scripted opponent moves; null = let the bot play),
  //        judge(move, chess) -> "ok" | "wrong" | "done" (checks your moves, for puzzles and lessons),
  //        onEnd(info) -> optional {title, sub, icon, nextLabel}, next(), back(), record: false keeps it out of the game history,
  //        noEval, noUndo, noResign, noMarch }
  let cfg = {};
  let seat = "w"; // the color shown at the bottom of the panel (you; with a friend, whoever started at the bottom)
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
    timeMin = userTime = Number(btn.dataset.min);
    document.querySelectorAll("#time-pick button").forEach((b) => b.classList.toggle("active", b === btn));
  });
  $("#opt-takebacks").addEventListener("change", (e) => { takebacks = e.target.checked; });
  $("#opt-switch").addEventListener("change", (e) => { switchSides = e.target.checked; });
  $("#inc-pick").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-inc]");
    if (!btn) return;
    incSec = userInc = Number(btn.dataset.inc);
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
    document.querySelectorAll(".panel > .view").forEach((v) => v.classList.toggle("hidden", v.id !== id));
  }

  // ---------- Game start ----------
  async function startGame(e, rematch = false) {
    gameId++; nextBotMove = null;
    const myGame = gameId;
    $("#result").classList.add("hidden");
    chess = cfg.fen ? new Chess(cfg.fen) : new Chess();
    you = cfg.you ? cfg.you : rematch && switchSides ? (seat === "w" ? "b" : "w")
      : colorChoice === "r" ? (Math.random() < 0.5 ? "w" : "b") : colorChoice;
    if (cfg.opponent === "human" && !cfg.you) you = rematch && switchSides ? (seat === "w" ? "b" : "w") : "w";
    seat = cfg.seat || you;
    if (cfg.opponent === "human") you = chess.turn();
    selected = null; legal = [];
    viewPly = null; $("#history-note").classList.add("hidden");
    $("#eval-bar").classList.toggle("hidden", !!cfg.noEval);
    $("#topview-btn").classList.remove("hidden");
    $("#eval-bar").classList.toggle("flip", seat === "b");
    setEval(0);
    board.setSelection(null);
    board.setCheck(null);
    if (!cfg.noMarch && board.marchHome) await board.marchHome();   // banished pieces rise from the quicksilver and march home, then bow
    if (myGame !== gameId) return;
    if (board.awaken) board.awaken();
    board.setPosition(chess);
    board.setLastMove(null);
    board.setCheck(null);
    board.setSelection(null);

    renderPlayers();
    resetResign();
    clocks = { w: timeMin * 60000, b: timeMin * 60000 };
    lastTick = performance.now();
    $("#clock-bot").classList.toggle("hidden", !timeMin);
    $("#clock-you").classList.toggle("hidden", !timeMin);
    $("#undo-btn").classList.toggle("hidden", !takebacks || !!cfg.noUndo);
    $("#hint-btn").classList.toggle("hidden", !!cfg.noHint || (!hints && !cfg.hints));
    $("#resign-btn").classList.toggle("hidden", !!cfg.noResign);
    $("#bot-bubble").classList.toggle("hidden", !botChat && !cfg.coach);
    board.setCoords(coords);
    renderClocks();
    showView("ingame");
    lastLine = {};
    moveTags = [];
    board.clearBadge();
    say(cfg.intro !== undefined ? cfg.intro : line("start"));
    renderMoves();
    renderCaptured();

    busy = true;
    over = false;
    lowWarned = false;
    sfx.start();
    await board.setOrientation(seat);
    if (myGame !== gameId) return;
    if (cfg.onStart) cfg.onStart();
    if (chess.turn() !== you) botTurn();
    else { busy = false; updateStatus(); }
  }

  // the two player rows: the bot (or friend) on top, you at the bottom
  function renderPlayers() {
    const top = cfg.top || { name: bot.name, rating: bot.rating, avatar: avatarSVG(bot) };
    $("#bot-avatar").innerHTML = top.avatar || avatarSVG(bot);
    $("#bot-name").textContent = top.name;
    $("#bot-rating").textContent = top.rating ? `(${top.rating})` : "";
    $("#bot-rating").classList.toggle("hidden", !top.rating);
    $("#you-name").textContent = (cfg.bottom && cfg.bottom.name) || "You";
  }

  // ---------- Clicking the board ----------
  board.isClickable = (sq) => {
    if (viewPly !== null) return true; // a click goes back to the game
    if (over || busy || chess.turn() !== you) return false;
    const p = chess.get(sq);
    return (p && p.color === you) || legal.some((m) => m.to === sq);
  };

  // drag & drop
  board.canDrag = (sq) => {
    if (viewPly !== null || over || busy || chess.turn() !== you) return false;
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
    if (viewPly !== null) { if (!over) goLive(); return; }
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
    if (showRatings && !cfg.judge && cfg.opponent !== "human" && m.color === you) m.rating = reviewMove(m, chess.history().length - 1);
    // the bot starts thinking the moment you let go, while your piece is still sliding
    const botReplies = !cfg.reply && !cfg.judge && cfg.opponent !== "human" && cfg.opponent !== "none";
    nextBotMove = botReplies && m.color === you && !chess.game_over() ? thinkMove() : null;
    updateStatus();
    if (viewPly !== null) goLive();
    await board.animateMove(m);
    if (myGame !== gameId) return;
    afterMove(m);
  }

  // captures make their sound the moment the piece gets smashed
  board.onImpact = (m) => { m.smashed = true; sfx.capture(); };

  function moveSound(m) {
    if (chess.in_check()) sfx.check();
    else if (m.promotion) sfx.promote();
    else if (m.flags.includes("k") || m.flags.includes("q")) sfx.castle();
    else if (m.captured) { if (!m.smashed) sfx.capture(); }
    else sfx.move();
  }

  async function afterMove(m) {
    moveSound(m);
    if (m.rating && m.color === you && m.fenBefore) rateMove(m, chess.history().length - 1);
    if (timeMin && incSec) { clocks[m.color] += incSec * 1000; renderClocks(); }
    board.setLastMove(m.from, m.to);
    board.setCheck(chess.in_check() ? kingSquare(chess.turn()) : null);
    renderMoves();
    renderCaptured();
    requestEval();
    if (!cfg.coach) react(m);

    // puzzles and lessons check your moves
    if (cfg.judge && m.color === you) {
      const myGame = gameId;
      const verdict = cfg.judge(m, chess);
      if (verdict === "wrong") {
        await wait(650);
        if (myGame !== gameId) return;
        chess.undo();
        await board.animateUndo(m);
        if (myGame !== gameId) return;
        const last = chess.history({ verbose: true }).pop();
        board.setLastMove(last ? last.from : null, last ? last.to : null);
        board.setCheck(chess.in_check() ? kingSquare(chess.turn()) : null);
        renderMoves(); renderCaptured();
        busy = false; updateStatus();
        return;
      }
      if (verdict === "done") return endGame("done");
    }

    if (chess.game_over()) return endGame();
    if (cfg.opponent === "human") {
      you = chess.turn();
      if (cfg.autoFlip) await board.setOrientation(you);
      busy = false; updateStatus();
      return;
    }
    if (chess.turn() !== you) botTurn();
    else { busy = false; updateStatus(); }
  }

  async function botTurn() {
    const myGame = gameId;
    busy = true;
    updateStatus(true);
    // think while a short natural pause runs
    const scripted = cfg.reply ? cfg.reply(chess) : null;
    let m = scripted && chess.moves({ verbose: true }).find((x) => x.san === scripted);
    if (m) { nextBotMove = null; await wait(cfg.replyDelay ?? 500); }
    else if (cfg.opponent === "none") { nextBotMove = null; busy = false; updateStatus(); return; }
    else {
      // the move is usually ready already, but a real player takes a moment:
      // quick when there's only one sensible reply, a little longer later in the game
      const ready = nextBotMove || thinkMove();
      nextBotMove = null;
      const forced = chess.moves().length <= 2 || chess.in_check();
      const later = Math.min(chess.history().length, 30) * 10;
      const pause = forced ? 300 + Math.random() * 200 : 500 + later + Math.random() * 500;
      [m] = await Promise.all([ready, wait(pause)]);
    }
    if (myGame !== gameId || over || !m) return;
    await playMove({ from: m.from, to: m.to, promotion: m.promotion });
  }

  function kingSquare(color, game = chess) {
    const b = game.board();
    for (let r = 0; r < 8; r++)
      for (let f = 0; f < 8; f++)
        if (b[r][f] && b[r][f].type === "k" && b[r][f].color === color) return String.fromCharCode(97 + f) + (8 - r);
    return null;
  }

  // ---------- Bot talking ----------
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const NAME = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };

  function say(text) {
    if ((!botChat && !cfg.coach) || (cfg.opponent === "human" && !cfg.coach)) return;
    $("#bot-bubble").textContent = text || "";
    if (text) quietCount = 0;
  }

  // a random line from a topic, never the same one twice in a row
  function line(topic, piece) {
    const list = (bot.lines && bot.lines[topic]) || DEFAULT_LINES[topic];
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
      if (over) renderReview();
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

  // The bot thinks in its own worker (falls back to thinking here).
  let thinker = null, thinkId = 0;
  const thinking = {};
  try {
    thinker = new Worker("game/bot-worker.js");
    thinker.onmessage = (e) => { const r = thinking[e.data.id]; delete thinking[e.data.id]; if (r) r(e.data.move); };
    thinker.onerror = () => { thinker = null; };
  } catch (err) { thinker = null; }

  function thinkMove() {
    if (!thinker) return Promise.resolve(BotBrain.pickMove(chess, bot));
    return new Promise((resolve) => {
      const id = ++thinkId;
      thinking[id] = resolve;
      thinker.postMessage({ id, botId: bot.id, moves: chess.history(), fen: chess.header().FEN });
    });
  }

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
    if (cfg.opponent === "human") {
      const el = chess.turn() === seat ? youEl : botEl;
      el.textContent = chess.turn() === "w" ? "White to move" : "Black to move"; el.classList.add("turn");
      return;
    }
    if (thinking || chess.turn() !== you) { botEl.textContent = cfg.opponent === "none" ? "" : "Thinking…"; botEl.classList.add("thinking"); }
    else { youEl.textContent = cfg.yourTurnText || "Your move"; youEl.classList.add("turn"); }
  }

  function renderMoves() {
    const h = chess.history();
    const el = $("#moves");
    if (!h.length) { el.innerHTML = `<div class="moves-empty">${cfg.emptyText || "Make your first move!"}</div>`; return; }
    let html = "";
    for (let i = 0; i < h.length; i += 2) {
      const cur = viewPly === null ? h.length - 1 : viewPly - 1;
      const lastW = i === cur, lastB = i + 1 === cur;
      const tag = (k) => {
        const B = moveTags[k] && Board3D.BADGES[moveTags[k]];
        return B ? `<img class="tag" src="${Board3D.badgeImage(moveTags[k])}" alt="${B.icon}" title="${B.label}">` : "";
      };
      html += `<div class="move-row"><span class="n">${i / 2 + 1}.</span>
        <span class="m ${lastW ? "last" : ""}" data-ply="${i + 1}">${tag(i)}${h[i]}</span>
        <span class="m ${lastB ? "last" : ""}" ${h[i + 1] ? `data-ply="${i + 2}"` : ""}>${h[i + 1] ? tag(i + 1) + h[i + 1] : ""}</span></div>`;
    }
    el.innerHTML = html;
    if (viewPly === null) el.scrollTop = el.scrollHeight;
  }

  // ---------- Looking back through the game (← → keys, or click a move) ----------
  let viewPly = null; // null = the live position; otherwise how many moves are shown
  function showPly(n) {
    const h = chess.history({ verbose: true });
    if (n >= h.length) return goLive();
    n = Math.max(0, n);
    viewPly = n;
    const past = new Chess(chess.header().FEN || undefined);
    h.slice(0, n).forEach((m) => past.move(m.san));
    deselect();
    board.clearBadge();
    board.setPosition(past);
    const last = h[n - 1];
    board.setLastMove(last ? last.from : null, last ? last.to : null);
    board.setCheck(past.in_check() ? kingSquare(past.turn(), past) : null);
    $("#history-note").classList.remove("hidden");
    renderMoves();
    updateButtons();
    sfx.move();
  }
  function goLive() {
    if (viewPly === null) return;
    viewPly = null;
    board.setPosition(chess);
    const last = chess.history({ verbose: true }).pop();
    board.setLastMove(last ? last.from : null, last ? last.to : null);
    board.setCheck(chess.in_check() ? kingSquare(chess.turn()) : null);
    $("#history-note").classList.add("hidden");
    renderMoves();
    updateButtons();
  }
  document.addEventListener("keydown", (e) => {
    if ($("#ingame").classList.contains("hidden") || !chess.history().length) return;
    if (e.target.closest && e.target.closest("input, textarea")) return;
    const len = chess.history().length;
    const cur = viewPly === null ? len : viewPly;
    if (e.key === "ArrowLeft") { e.preventDefault(); showPly(cur - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); if (viewPly !== null) showPly(cur + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); showPly(0); }
    else if (e.key === "ArrowDown") { e.preventDefault(); goLive(); }
  });
  $("#moves").addEventListener("click", (e) => {
    const m = e.target.closest("[data-ply]");
    if (m) showPly(Number(m.dataset.ply));
  });

  // ---------- Evaluation bar ----------
  let evalId = 0;
  function setEval(cp) {
    const mate = Math.abs(cp) > 50000;
    const pct = mate ? (cp > 0 ? 100 : 0) : 100 / (1 + Math.exp(-cp / 350));
    $("#eval-fill").style.height = pct.toFixed(1) + "%";
    const ahead = cp >= 0 ? "w" : "b";
    $("#eval-num").textContent = mate ? "M" : (Math.abs(cp) / 100).toFixed(1);
    $("#eval-bar").dataset.ahead = ahead;
  }
  function requestEval() {
    const fen = chess.fen();
    const my = ++evalId;
    const done = (cp) => { if (my === evalId && typeof cp === "number") setEval(cp); };
    if (!reviewer) return done(BotBrain.evaluatePos(fen));
    const id = ++reviewId;
    pending[id] = done;
    reviewer.postMessage({ id, type: "eval", fen });
  }

  // ---------- Game review: accuracy and badge counts for your moves ----------
  const ACC = { brilliant: 100, great: 100, best: 100, book: 100, excellent: 92, good: 80, inaccuracy: 55, miss: 35, mistake: 30, blunder: 5 };
  function renderReview() {
    const el = $("#result-review");
    const mine = moveTags.filter((k, i) => k && (i % 2 === 0) === (seat === "w"));
    if (!showRatings || !mine.length) { el.classList.add("hidden"); return; }
    const acc = mine.reduce((s, k) => s + (ACC[k] ?? 70), 0) / mine.length;
    const order = ["brilliant", "great", "best", "excellent", "good", "book", "inaccuracy", "mistake", "miss", "blunder"];
    const counts = order.map((k) => [k, mine.filter((x) => x === k).length]).filter(([, n]) => n);
    el.innerHTML = `<div class="acc"><span>Accuracy</span><strong>${acc.toFixed(1)}</strong></div>
      <div class="review-tags">${counts.map(([k, n]) =>
        `<span title="${Board3D.BADGES[k].label}"><img src="${Board3D.badgeImage(k)}" alt="">${n}</span>`).join("")}</div>`;
    el.classList.remove("hidden");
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
    const botSide = seat === "w" ? "b" : "w";
    $("#cap-you").innerHTML = show(taken[seat], seat);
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
    const botSide = seat === "w" ? "b" : "w";
    [["#clock-you", seat], ["#clock-bot", botSide]].forEach(([id, c]) => {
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
    if (clocks[side] <= 0) { clocks[side] = 0; gameId++; nextBotMove = null; endGame("time"); }
    renderClocks();
  }, 100);

  // ---------- Takebacks ----------
  function canUndo() {
    if (!takebacks || cfg.noUndo || over || busy || chess.turn() !== you) return false;
    if (cfg.opponent === "human") return chess.history().length > 0;
    return chess.history({ verbose: true }).some((m) => m.color === you);
  }

  function updateButtons() {
    const browsing = viewPly !== null && takebacks && !over && !busy;
    $("#undo-btn").disabled = !(canUndo() || browsing || undoTarget !== null);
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

  // Each press takes back one more of your moves (presses during a takeback add up).
  // Looking at an earlier move (← or clicking the list) and pressing Undo plays on from there.
  function yourTurnAt(len) { // games start with White unless the mode set up a position
    const first = (chess.header().FEN || "").split(" ")[1] || "w";
    return (len % 2 === 0) === (you === first);
  }
  function oneMoveBack(len) {
    // the latest earlier point where it's your turn and you have something to take back
    for (let n = len - 1; n >= 0; n--) if (yourTurnAt(n)) return n;
    return null;
  }
  $("#undo-btn").addEventListener("click", async () => {
    if (!takebacks || over) return;
    const len = chess.history().length;
    let target;
    if (undoTarget !== null) target = oneMoveBack(undoTarget);           // another press during a takeback
    else if (viewPly !== null) {
      if (busy) return;
      target = yourTurnAt(viewPly) ? viewPly : oneMoveBack(viewPly) ?? (you === "w" ? 0 : 1);
    }
    else { if (!canUndo()) return; target = oneMoveBack(len); }
    if (target === null || target >= len || (undoTarget !== null && target >= undoTarget)) return;
    if (undoTarget !== null) { undoTarget = target; return; }             // the running takeback picks it up
    undoTarget = target;
    const myGame = gameId;
    busy = true; nextBotMove = null;
    deselect();
    board.clearMarks();
    board.clearBadge();
    const jump = viewPly !== null;
    if (jump) { viewPly = null; $("#history-note").classList.add("hidden"); }
    updateButtons();
    if (cfg.opponent === "human" && !jump) {  // with a friend: take back just the last move
      const m = chess.undo();
      if (m) { await board.animateUndo(m); sfx.move(); }
      if (myGame !== gameId) { undoTarget = null; return; }
      you = chess.turn();
      undoTarget = chess.history().length;
    }
    while (chess.history().length > undoTarget) {
      const m = chess.undo();
      if (!m) break;
      // a long way back: skip the slides and just set the board
      if (jump || chess.history().length - undoTarget > 3) continue;
      await board.animateUndo(m);
      sfx.move();
      if (myGame !== gameId) { undoTarget = null; return; }
    }
    undoTarget = null;
    if (cfg.opponent === "human") you = chess.turn();
    board.setPosition(chess);
    moveTags.length = chess.history().length;
    const last = chess.history({ verbose: true }).pop();
    board.setLastMove(last ? last.from : null, last ? last.to : null);
    board.setCheck(chess.in_check() ? kingSquare(chess.turn()) : null);
    renderMoves();
    renderCaptured();
    requestEval();
    if (!cfg.coach && cfg.opponent !== "human") say(line("undo"));
    busy = false;
    updateStatus();
  });

  // ---------- Buttons ----------
  $("#topview-btn").addEventListener("click", () => {
    const on = !board.topView;
    $("#topview-btn").classList.toggle("active", on);
    board.setTopView(on);
  });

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

  $("#rematch-btn").addEventListener("click", (e) => {
    if (cfg.next) { $("#result").classList.add("hidden"); return cfg.next(); }
    startGame(e, true);
  });
  $("#newbot-btn").addEventListener("click", () => {
    if (cfg.back) { stopGame(); $("#result").classList.add("hidden"); return cfg.back(); }
    gameId++; nextBotMove = null;
    over = true;
    $("#result").classList.add("hidden");
    $("#eval-bar").classList.add("hidden");
    $("#topview-btn").classList.add("hidden");
    viewPly = null; $("#history-note").classList.add("hidden");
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
    const top = cfg.top || { name: bot.name, rating: bot.rating, avatar: avatarSVG(bot) };
    const human = cfg.opponent === "human";
    const botName = top.name;
    const youName = (cfg.bottom && cfg.bottom.name) || "You";
    const topIcon = top.avatar || avatarSVG(bot);
    // who won, from the bottom player's side: "win" | "loss" | "draw"
    let outcome = "draw";
    if (reason === "time") outcome = chess.turn() === seat ? "loss" : "win";
    else if (reason === "resign") outcome = you === seat ? "loss" : "win";
    else if (reason === "done") outcome = "win";
    else if (chess.in_checkmate()) outcome = chess.turn() === seat ? "loss" : "win";
    if (chess.in_checkmate() && board.kingFalls) board.kingFalls(kingSquare(chess.turn()));
    const info = { reason, outcome, chess, you: seat, moves: chess.history(), fen: chess.header().FEN || null };
    if (cfg.record !== false && reason !== "done") WCStore.addGame({
      mode: cfg.modeName || "Play Bots", opponent: botName, rating: top.rating || null,
      you: seat, result: outcome, reason: reason || (chess.in_checkmate() ? "checkmate" : "draw"),
      moves: chess.history(), fen: info.fen, rated: cfg.rated !== false && !human,
    });
    const custom = cfg.onEnd ? cfg.onEnd(info) : null;
    $("#rematch-btn").textContent = (custom && custom.nextLabel) || cfg.nextLabel || "Rematch";
    $("#newbot-btn").textContent = cfg.backLabel || "New Game";
    $("#result-review").classList.add("hidden");
    if (custom) {
      $("#result-title").textContent = custom.title || "";
      $("#result-sub").textContent = custom.sub || "";
      $("#result-icon").innerHTML = custom.icon || (outcome === "win" ? TROPHY : topIcon);
      if (custom.say !== undefined) say(custom.say);
      if (!cfg.judge) renderReview();
      if (custom.noOverlay) return;
      setTimeout(() => $("#result").classList.remove("hidden"), custom.delay ?? 700);
      return;
    }
    if (human) {
      let t, s;
      const nameOf = (c) => (c === seat ? youName : botName);
      const other = (c) => (c === "w" ? "b" : "w");
      if (reason === "time") { t = `${nameOf(other(chess.turn()))} won`; s = "on time"; }
      else if (reason === "resign") { t = `${nameOf(other(you))} won`; s = `${nameOf(you)} resigned.`; }
      else if (chess.in_checkmate()) { t = `${nameOf(other(chess.turn()))} won`; s = "by checkmate"; }
      if (t) {
        $("#result-title").textContent = t; $("#result-sub").textContent = s; $("#result-icon").innerHTML = TROPHY;
        setTimeout(() => $("#result").classList.remove("hidden"), 700);
        return;
      }
    }
    let title, sub, icon;
    if (reason === "time") {
      const youWon = chess.turn() !== seat;
      title = youWon ? "You won!" : `${botName} won`;
      sub = "on time";
      icon = youWon ? TROPHY : topIcon;
      say(line(youWon ? "timeLose" : "timeWin"));
    } else if (reason === "resign") {
      title = `${botName} won`; sub = "You resigned."; icon = topIcon;
      say(line("resign"));
    } else if (chess.in_checkmate()) {
      const youWon = chess.turn() !== seat;
      title = youWon ? "You won!" : `${botName} won`;
      sub = "by checkmate";
      icon = youWon ? TROPHY : topIcon;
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
    renderReview();
    setTimeout(() => $("#result").classList.remove("hidden"), 700);
  }

  // ---------- For the other game modes (modes.js) ----------
  function stopGame() {
    gameId++; nextBotMove = null;
    over = true; busy = false;
    deselect();
    $("#result").classList.add("hidden");
    $("#eval-bar").classList.add("hidden");
    $("#topview-btn").classList.add("hidden");
    viewPly = null; $("#history-note").classList.add("hidden");
  }

  window.WCGame = {
    board, BOTS, avatarSVG, showView, say,
    get chess() { return chess; },
    get over() { return over; },
    get turnIsYours() { return !over && !busy && chess.turn() === you; },
    // start a game with a mode's settings (see cfg above)
    start(c = {}) {
      stopGame();
      cfg = c;
      if (c.bot) bot = c.bot;
      timeMin = "timeMin" in c ? c.timeMin : userTime;
      incSec = "incSec" in c ? c.incSec : userInc;
      return startGame(null, !!c.rematch);
    },
    stop: stopGame,
    // back to the normal Play Bots screens
    reset() { stopGame(); cfg = {}; timeMin = userTime; incSec = userInc; },
    // just show a position on the board (no game running)
    show(fen, orientation) {
      stopGame();
      chess = fen ? new Chess(fen) : new Chess();
      board.setPosition(chess);
      board.setLastMove(null); board.setCheck(null); board.setSelection(null); board.clearMarks();
      if (orientation) board.setOrientation(orientation);
    },
    // replay a finished game from the history: use ← → or click the moves
    replay(rec, extra = {}) {
      stopGame();
      cfg = { record: false, noUndo: true, noResign: true, noEval: true, ...extra,
        top: { name: rec.opponent, rating: rec.rating, avatar: rec.avatar || `<span class="you-avatar">♚&#xFE0E;</span>` } };
      chess = new Chess(rec.fen || undefined);
      rec.moves.forEach((m) => chess.move(m));
      seat = you = rec.you || "w";
      moveTags = [];
      timeMin = 0;
      ["#clock-bot", "#clock-you"].forEach((id) => $(id).classList.add("hidden"));
      ["#undo-btn", "#hint-btn", "#resign-btn"].forEach((id) => $(id).classList.add("hidden"));
      $("#bot-bubble").classList.add("hidden");
      board.setPosition(chess);
      const last = chess.history({ verbose: true }).pop();
      board.setLastMove(last ? last.from : null, last ? last.to : null);
      board.setCheck(chess.in_check() ? kingSquare(chess.turn()) : null);
      board.setOrientation(seat);
      renderPlayers(); renderMoves(); renderCaptured(); updateStatus();
      $("#topview-btn").classList.remove("hidden");
      showView("ingame");
      if (chess.history().length) showPly(0);
    },
  };
})();
