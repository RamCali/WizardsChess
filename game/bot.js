// Wizards Chess — bots.
// Bots with a `level` use the thinking engine in engine.js at that strength (see WizardEngine.LEVELS).

const BOTS = [
  {
    id: "pip",
    name: "Pip",
    title: "Novice Alchemist",
    group: "Beginner",
    rating: 400,
    level: 400,
    color: "#6fcf97",
    look: { bg: ["#9fc4a8", "#6f9a7b"], hood: ["#4f9a6a", "#357a50"], hair: "#c9772f" },
    bookMoves: 2,
    book: ["e4 e5 Nf3", "e4 e5 Bc4", "d4 d5 Nc3", "e4 c5 Nc3", "e4 e5", "d4 d5", "e4 e6", "c4 e5", "Nf3 d5"],
    lines: {
      hello: ["Hi! I mix potions, but chess is way harder to get right.", "Oh hello! Want to play? I've been practising!"],
      start: ["Okay, let's go!", "Good luck! I'll need it more than you."],
      capture: ["Ha! Got your {piece}!", "Into my cauldron goes your {piece}!"],
      lost: ["Hey, my {piece}! I needed that.", "Oops. That {piece} was important, wasn't it?"],
      lostBig: ["My queen?! That was not part of the recipe!"],
      check: ["Check! Did that work?", "Check! Bubble bubble!"],
      checked: ["Eep, my king!", "Uh oh. Where does the king go?"],
      ahead: ["Ooh, I think I'm winning!"],
      behind: ["This potion is going badly..."],
      undo: ["Sure, try again!"],
      win: ["I won! Best experiment ever!"],
      lose: ["You got me! Good game!"],
      draw: ["A draw! Not bad for me."],
      resign: ["Oh! Good game anyway!"],
      timeWin: ["Your clock ran out! I win?"],
      timeLose: ["My clock! I was stirring too slowly."],
    },
  },
  {
    id: "mabel",
    name: "Mabel",
    title: "Hedge Witch",
    group: "Beginner",
    rating: 600,
    level: 600,
    color: "#f2994a",
    look: { bg: ["#c9a98a", "#a07e60"], hood: ["#c96f2e", "#9a4f1c"], hair: "#2e2420" },
    bookMoves: 2,
    book: ["e4 e5 Nf3 Nc6 Bc4", "d4 d5 Bf4", "e4 c5 Nf3", "e4 e5 Nf3 Nc6", "d4 Nf6", "d4 d5", "e4 e5", "c4 e5", "Nf3 Nf6"],
    lines: {
      hello: ["Well met! I play chess in my garden, mostly against the crows.", "Fancy a game? The kettle's on."],
      start: ["Let's see what you've got, dear.", "Good luck to you!"],
      capture: ["I'll be taking that {piece}, thank you.", "Your {piece} goes in my basket."],
      lost: ["Oh, my {piece}! Cheeky.", "Well, I didn't need that {piece}. Probably."],
      lostBig: ["My queen! The crows never did that to me."],
      check: ["Check, dear.", "Check! Mind your king."],
      checked: ["Oh my, check.", "Hm, my king's in a spot of bother."],
      ahead: ["Things are looking up for me."],
      behind: ["You're better than the crows, I'll give you that."],
      undo: ["Take it back, then. I'm feeling generous."],
      win: ["Checkmate! Off you go, have some tea."],
      lose: ["Well played! You beat me fair and square."],
      draw: ["A draw. How very polite of us both."],
      resign: ["Giving up? Good game, dear."],
      timeWin: ["Out of time! I'll call that a win."],
      timeLose: ["My clock ran out. Too much tea."],
    },
  },
  {
    id: "corwin",
    name: "Corwin",
    title: "Rune Scholar",
    group: "Intermediate",
    rating: 800,
    level: 800,
    color: "#56ccf2",
    look: { bg: ["#93aecb", "#64819f"], hood: ["#2f6f9a", "#1d4d70"], hair: "#1c1c22" },
    bookMoves: 3,
    book: ["e4 e5 Nf3 Nc6 Bb5", "e4 e5 Nf3 Nc6 Bc4", "d4 d5 c4", "e4 c5 Nf3 d6", "e4 e5 Nf3 Nc6", "e4 c5", "d4 d5 c4 e6", "d4 Nf6 c4 e6", "c4 e5", "Nf3 d5"],
    lines: {
      hello: ["Greetings. I've studied the old chess runes. Let's test them.", "Ah, a challenger. Shall we?"],
      start: ["Let the runes decide.", "May the better mind win."],
      capture: ["Your {piece} is mine. As the runes foretold.", "A {piece}, captured. Interesting."],
      lost: ["Hm. I didn't read that in the runes.", "My {piece}... a miscalculation."],
      lostBig: ["My queen! I must have read the runes upside down."],
      check: ["Check.", "Check. Your move."],
      checked: ["Check? Let me think.", "Bold. Very bold."],
      ahead: ["The runes favour me today."],
      behind: ["You're playing well. I'll need to concentrate."],
      undo: ["Very well, take it back."],
      win: ["Checkmate. The runes were right."],
      lose: ["Checkmate... well played. I have more studying to do."],
      draw: ["A draw. A fair result."],
      resign: ["You resign? Good game."],
      timeWin: ["Your time has run out."],
      timeLose: ["I thought too long. Your win."],
    },
  },
  {
    id: "seraphine",
    name: "Seraphine",
    title: "Battle Mage",
    group: "Intermediate",
    rating: 1000,
    level: 1000,
    color: "#eb5757",
    look: { bg: ["#c59a9a", "#9a6c6c"], hood: ["#b63a3a", "#842424"], hair: "#e2c25a" },
    bookMoves: 3,
    book: ["e4 e5 Nf3 Nc6 Bc4", "e4 e5 f4", "d4 d5 c4", "e4 c5 Nf3 Nc6", "e4 e5 Nf3 Nc6 Bc4 Bc5", "e4 c5 Nf3 d6", "d4 Nf6 c4 g6", "d4 d5 c4 c6", "c4 e5 Nc3 Nf6", "Nf3 d5"],
    lines: {
      hello: ["Ready for a real fight? I don't go easy.", "A duel! Finally, someone brave."],
      start: ["Draw your wand. Let's go!", "No mercy. Good luck."],
      capture: ["Your {piece} falls!", "One less {piece} on your side!"],
      lost: ["Lucky shot on my {piece}.", "You'll pay for that {piece}."],
      lostBig: ["My queen?! Now I'm angry."],
      check: ["Check! Feel the heat.", "Check!"],
      checked: ["Ha, check? That won't stop me.", "Nice try."],
      ahead: ["You're falling behind, challenger."],
      behind: ["Not bad... but I'm not done yet."],
      undo: ["Fine, a do-over. Make it count."],
      win: ["Checkmate! Victory is mine!"],
      lose: ["You beat me... I demand a rematch!"],
      draw: ["A draw. We'll settle this another day."],
      resign: ["You surrender? Smart choice."],
      timeWin: ["Out of time! The duel is mine."],
      timeLose: ["My clock?! Next time I'll be faster."],
    },
  },
  {
    id: "aldric",
    name: "Aldric",
    title: "Archmage",
    group: "Advanced",
    rating: 1900,
    level: 1900,
    color: "#f2c94c",
    look: { bg: ["#7d7a95", "#4f4c66"], hood: ["#2a2350", "#171233"], hair: "#d8d8de", beard: "#e6e6ea" },
    bookMoves: 4,
    book: [
      // as White
      "e4 e5 Nf3 Nc6 Bb5 a6 Ba4", "e4 e5 Nf3 Nc6 Bb5", "e4 c5 Nf3 d6 d4", "e4 c5 Nf3 Nc6 d4", "e4 e6 d4 d5 Nc3",
      "e4 c6 d4 d5 Nc3", "d4 d5 c4 e6 Nc3", "d4 d5 c4 c6 Nf3", "d4 Nf6 c4 e6 Nc3", "d4 Nf6 c4 g6 Nc3",
      // as Black
      "e4 e5 Nf3 Nc6", "e4 c5 Nf3 d6", "e4 c5 Nf3 Nc6", "e4 e6 d4 d5", "d4 Nf6 c4 e6", "d4 d5 c4 e6", "d4 d5 c4 c6",
      "c4 e5 Nc3 Nf6", "c4 Nf6", "Nf3 d5 g3 Nf6", "Nf3 Nf6", "e3 e5", "d3 e5", "g3 d5", "Nc3 d5", "f4 d5", "b3 e5",
    ],
    lines: {
      hello: ["Ah. Another student. Sit, and let us see what you have learned.", "I have played this game for three hundred years. Shall we?"],
      start: ["Begin when you are ready.", "Show me your best."],
      capture: ["Your {piece} was left unguarded.", "I'll take the {piece}."],
      lost: ["A fine move. You may have my {piece}.", "Well seen. The {piece} is yours."],
      lostBig: ["My queen... impressive. Truly."],
      check: ["Check.", "Check. Choose carefully."],
      checked: ["Hm. Check.", "A worthy attack."],
      ahead: ["Every move has a reason. Look for mine."],
      behind: ["You play well. I am paying attention now."],
      undo: ["Take it back. Learn from it."],
      win: ["Checkmate. Study this game, and you will grow.", "Checkmate. Well fought, student."],
      lose: ["Checkmate. Remarkable. You have earned my respect."],
      draw: ["A draw. A respectable result against me."],
      resign: ["Resigning is no shame. Good game."],
      timeWin: ["Time, too, is a piece on the board."],
      timeLose: ["Even an archmage can run out of time. Well played."],
    },
  },
];

// Chat lines any bot can use when it doesn't have its own for a topic.
const DEFAULT_LINES = {
  start: ["Good luck, have fun!", "Let's play!", "Ready when you are."],
  opening: ["Let's see what you've got.", "Nice and calm so far.", "I like where this is going."],
  queenOut: ["The queen joins the party early today."],
  capture: ["I'll take that {piece}, thanks!", "Your {piece} is mine now.", "Gotcha!"],
  lost: ["Hey, I liked that {piece}!", "Oof, there goes my {piece}.", "Nice catch."],
  lostBig: ["My queen?! That hurts.", "Okay, that one stings."],
  trade: ["Fair trade.", "One for one. Fine by me."],
  check: ["Check!", "Watch your king!", "Check. Your move."],
  checked: ["Whoa, check!", "Okay, okay, king's moving.", "Didn't see that one."],
  castle: ["King's safe in the corner now.", "Castled. Time to get going."],
  youCastle: ["Good idea, castling.", "Tucking the king away, smart."],
  promote: ["New {piece} for me!", "My pawn made it! Hello, {piece}."],
  youPromote: ["A new {piece}? Uh oh.", "That pawn went all the way. Nice."],
  ahead: ["Feeling good about this one.", "Things are going my way."],
  behind: ["Hmm, I need a plan.", "You're playing well today.", "Not over yet!"],
  quiet: ["Hmm...", "Interesting.", "Let me think.", "Nice move.", "Your turn."],
  undo: ["Sure, take it back.", "Do-over? Okay.", "Try again!"],
  win: ["Checkmate! Good game!", "Got you this time. Good game!"],
  lose: ["Well played! Good game.", "You got me. Nice one!"],
  draw: ["A draw. Good fight!", "Nobody wins, nobody loses."],
  resign: ["Good game! Rematch?", "You resigned? Good game anyway!"],
  timeWin: ["Your clock ran out! Good game."],
  timeLose: ["Out of time! You win that one."],
};

// A solid opening book for the stronger bots.
const MAIN_BOOK = [
  "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6", "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6", "e4 e5 Nf3 Nc6 d4 exd4 Nxd4",
  "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3", "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4", "e4 e6 d4 d5 Nc3 Nf6",
  "e4 c6 d4 d5 Nc3 dxe4 Nxe4", "d4 d5 c4 e6 Nc3 Nf6 Bg5", "d4 d5 c4 c6 Nf3 Nf6 Nc3",
  "d4 Nf6 c4 e6 Nc3 Bb4", "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6", "c4 e5 Nc3 Nf6 g3", "Nf3 d5 g3 Nf6 Bg2",
];

// Show the bots from weakest to strongest within each rank.
BOTS.sort((a, b) => a.rating - b.rating);

const BotBrain = (() => {
  const VALUE = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

  // Piece-square tables (from White's side, rank 8 first): where each piece likes to stand.
  const PST = {
    p: [
      [0, 0, 0, 0, 0, 0, 0, 0], [50, 50, 50, 50, 50, 50, 50, 50], [10, 10, 20, 30, 30, 20, 10, 10],
      [5, 5, 10, 25, 25, 10, 5, 5], [0, 0, 0, 20, 20, 0, 0, 0], [5, -5, -10, 0, 0, -10, -5, 5],
      [5, 10, 10, -20, -20, 10, 10, 5], [0, 0, 0, 0, 0, 0, 0, 0],
    ],
    n: [
      [-50, -40, -30, -30, -30, -30, -40, -50], [-40, -20, 0, 0, 0, 0, -20, -40], [-30, 0, 10, 15, 15, 10, 0, -30],
      [-30, 5, 15, 20, 20, 15, 5, -30], [-30, 0, 15, 20, 20, 15, 0, -30], [-30, 5, 10, 15, 15, 10, 5, -30],
      [-40, -20, 0, 5, 5, 0, -20, -40], [-50, -40, -30, -30, -30, -30, -40, -50],
    ],
    b: [
      [-20, -10, -10, -10, -10, -10, -10, -20], [-10, 0, 0, 0, 0, 0, 0, -10], [-10, 0, 5, 10, 10, 5, 0, -10],
      [-10, 5, 5, 10, 10, 5, 5, -10], [-10, 0, 10, 10, 10, 10, 0, -10], [-10, 10, 10, 10, 10, 10, 10, -10],
      [-10, 5, 0, 0, 0, 0, 5, -10], [-20, -10, -10, -10, -10, -10, -10, -20],
    ],
    r: [
      [0, 0, 0, 0, 0, 0, 0, 0], [5, 10, 10, 10, 10, 10, 10, 5], [-5, 0, 0, 0, 0, 0, 0, -5],
      [-5, 0, 0, 0, 0, 0, 0, -5], [-5, 0, 0, 0, 0, 0, 0, -5], [-5, 0, 0, 0, 0, 0, 0, -5],
      [-5, 0, 0, 0, 0, 0, 0, -5], [0, 0, 0, 5, 5, 0, 0, 0],
    ],
    q: [
      [-20, -10, -10, -5, -5, -10, -10, -20], [-10, 0, 0, 0, 0, 0, 0, -10], [-10, 0, 5, 5, 5, 5, 0, -10],
      [-5, 0, 5, 5, 5, 5, 0, -5], [0, 0, 5, 5, 5, 5, 0, -5], [-10, 5, 5, 5, 5, 5, 0, -10],
      [-10, 0, 5, 0, 0, 0, 0, -10], [-20, -10, -10, -5, -5, -10, -10, -20],
    ],
    k: [
      [-30, -40, -40, -50, -50, -40, -40, -30], [-30, -40, -40, -50, -50, -40, -40, -30], [-30, -40, -40, -50, -50, -40, -40, -30],
      [-30, -40, -40, -50, -50, -40, -40, -30], [-20, -30, -30, -40, -40, -30, -30, -20], [-10, -20, -20, -20, -20, -20, -20, -10],
      [20, 20, 0, 0, 0, 0, 20, 20], [20, 30, 10, 0, 0, 10, 30, 20],
    ],
  };

  // Score from White's point of view (positive = good for White).
  function evaluate(chess) {
    const b = chess.board();
    let score = 0;
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const c = b[r][f];
        if (!c) continue;
        const pst = c.color === "w" ? PST[c.type][r][f] : PST[c.type][7 - r][f];
        const v = VALUE[c.type] + pst;
        score += c.color === "w" ? v : -v;
      }
    }
    return score;
  }

  const MATE = 100000;

  function orderMoves(moves) {
    // look at captures first (biggest victim first) so pruning works better
    return moves.sort((a, b) => (b.captured ? VALUE[b.captured] * 10 - VALUE[b.piece] : 0) - (a.captured ? VALUE[a.captured] * 10 - VALUE[a.piece] : 0));
  }

  // Negamax with alpha-beta: score from the side-to-move's point of view.
  function search(chess, depth, alpha, beta, ply, deep = false) {
    const moves = chess.moves({ verbose: true });
    if (moves.length === 0) return chess.in_check() ? -MATE + ply : 0;
    if (chess.insufficient_material() || chess.in_threefold_repetition()) return 0;
    if (depth === 0) {
      if (deep) return quiesce(chess, alpha, beta, 1); // finish the trades before judging
      const s = evaluate(chess);
      return chess.turn() === "w" ? s : -s;
    }
    let best = -Infinity;
    for (const m of orderMoves(moves)) {
      chess.move(m);
      const v = -search(chess, depth - 1, -beta, -alpha, ply + 1, deep);
      chess.undo();
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return best;
  }

  // Opening book: if the game so far matches one of the bot's lines, play its next move.
  function bookMove(chess, bot) {
    const hist = chess.history();
    if (chess.header().FEN) return null; // a game from a set-up position (puzzles, endgames): no book
    if (!bot.book || hist.length >= bot.bookMoves * 2) return null;
    const options = bot.book
      .map((line) => line.split(" "))
      .filter((l) => l.length > hist.length && hist.every((m, i) => l[i] === m))
      .map((l) => l[hist.length]);
    if (!options.length) return null;
    const san = options[Math.floor(Math.random() * options.length)];
    return chess.moves({ verbose: true }).find((m) => m.san === san) || null;
  }

  // squares where one of `color`'s pieces can be taken for free (or by a cheaper piece)
  function hangingTargets(chess) {
    const caps = chess.moves({ verbose: true }).filter((m) => m.captured);
    const hanging = new Set();
    for (const m of caps) {
      chess.move(m);
      const defended = chess.moves({ verbose: true }).some((r) => r.to === m.to);
      chess.undo();
      if (!defended || VALUE[m.captured] > VALUE[m.piece]) hanging.add(m.to);
    }
    return hanging;
  }

  // Pick a move the way a player of this bot's strength would.
  function pickMove(chess, bot) {
    const book = bookMove(chess, bot);
    if (book) return book;
    if (bot.level && typeof WizardEngine !== "undefined") {
      // earlier positions of this game, so the engine can see repetitions
      const replay = new Chess(chess.header().FEN || undefined);
      const history = [];
      for (const san of chess.history()) { history.push(replay.fen()); replay.move(san); }
      const m = WizardEngine.think(chess.fen(), { ...WizardEngine.LEVELS[bot.level], history });
      if (m) return chess.moves({ verbose: true }).find((x) => x.from === m.from && x.to === m.to &&
        (x.promotion || undefined) === m.promotion) || null;
    }

    let moves = orderMoves(chess.moves({ verbose: true }));
    if (bot.randomMove && Math.random() < bot.randomMove) return moves[Math.floor(Math.random() * moves.length)];

    // sometimes it just leaves something hanging: you get a free take
    if (bot.hangPiece && Math.random() < bot.hangPiece) {
      const hangs = [];
      for (const m of moves) {
        if (m.captured) continue;
        chess.move(m);
        const free = !chess.in_checkmate() && freeTakes(chess);
        chess.undo();
        // give away a pawn or a minor piece (rarely more), not the game
        if (free && free.value >= 100 && free.value <= 500) hangs.push(m);
      }
      if (hangs.length) return hangs[Math.floor(Math.random() * hangs.length)];
    }
    const seesMate = Math.random() < (bot.seeMate ?? 1);
    const careless = Math.random() < bot.careless;

    // sometimes it just doesn't notice your piece is hanging
    if (Math.random() < bot.missCapture) {
      const hanging = hangingTargets(chess);
      const unseen = moves.filter((m) => !(m.captured && hanging.has(m.to)));
      if (unseen.length) moves = unseen;
    }

    const depth = careless ? 1 : bot.depth;
    const fuzz = careless ? bot.carelessFuzz : bot.mistakes;
    let best = null, bestScore = -Infinity;
    const deep = !careless && !!bot.deep;
    for (const m of moves) {
      chess.move(m);
      // mate in one is always spotted
      if (seesMate && chess.in_checkmate()) { chess.undo(); return m; }
      // a move that can't beat the best one even with maximum fuzz doesn't need an exact score
      const floor = bestScore === -Infinity ? -Infinity : bestScore - 2 * fuzz;
      let v = -search(chess, depth - 1, -Infinity, -floor, 1, deep);
      chess.undo();
      if (Math.abs(v) < MATE / 2) v += (Math.random() - 0.5) * 2 * fuzz;
      if (v > bestScore) { bestScore = v; best = m; }
    }
    return best;
  }

  // The best free capture available to the side to move (piece left undefended
  // or attacked by something cheaper), or null.
  function freeTakes(chess) {
    let best = null;
    for (const m of chess.moves({ verbose: true })) {
      if (!m.captured) continue;
      chess.move(m);
      const defended = chess.moves({ verbose: true }).some((r) => r.to === m.to);
      chess.undo();
      const gain = defended ? VALUE[m.captured] - VALUE[m.piece] : VALUE[m.captured];
      if (gain >= 100 && (!best || gain > best.value)) best = { move: m, value: gain };
    }
    return best;
  }

  // ---------- Move review (for the Best / Blunder badges) ----------
  // Quiescence: keep looking at captures so a position isn't judged in the middle of a trade.
  function quiesce(chess, alpha, beta, qd) {
    const stand = chess.turn() === "w" ? evaluate(chess) : -evaluate(chess);
    if (stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    if (qd >= 4) return stand;
    const caps = orderMoves(chess.moves({ verbose: true }).filter((m) => m.captured || m.promotion));
    for (const m of caps) {
      chess.move(m);
      const v = -quiesce(chess, -beta, -alpha, qd + 1);
      chess.undo();
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }

  function reviewSearch(chess, depth, alpha, beta, ply) {
    const moves = chess.moves({ verbose: true });
    if (moves.length === 0) return chess.in_check() ? -MATE + ply : 0;
    if (chess.insufficient_material() || chess.in_threefold_repetition()) return 0;
    if (depth === 0) return quiesce(chess, alpha, beta, 0);
    let best = -Infinity;
    for (const m of orderMoves(moves)) {
      chess.move(m);
      const v = -reviewSearch(chess, depth - 1, -beta, -alpha, ply + 1);
      chess.undo();
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return best;
  }

  // Score every legal move in a position (from the mover's point of view, centipawns).
  // Results are remembered per position, so a position analyzed ahead of time
  // (while you are thinking) rates your move instantly.
  const scoreCache = new Map();
  function scoreMoves(fen) {
    if (scoreCache.has(fen)) return scoreCache.get(fen);
    const list = scoreMovesRaw(fen);
    scoreCache.set(fen, list);
    if (scoreCache.size > 12) scoreCache.delete(scoreCache.keys().next().value);
    return list;
  }
  function prepare(fen) { scoreMoves(fen); }

  function scoreMovesRaw(fen) {
    const chess = new Chess(fen);
    return chess.moves({ verbose: true }).map((m) => {
      chess.move(m);
      const v = -reviewSearch(chess, 1, -Infinity, Infinity, 1);
      chess.undo();
      return { move: m, score: v };
    }).sort((a, b) => b.score - a.score);
  }

  // Rate the move `played` (a chess.js verbose move) made from position `fen`.
  function classify(fen, played, plyIndex) {
    const clamp = (v) => Math.max(-2500, Math.min(2500, v));
    const list = scoreMoves(fen);
    if (!list.length) return null;
    const best = list[0];
    const mine = list.find((x) => x.move.from === played.from && x.move.to === played.to &&
      (x.move.promotion || "") === (played.promotion || ""));
    if (!mine) return null;
    const loss = clamp(best.score) - clamp(mine.score);
    const second = list[1] ? clamp(list[1].score) : -2500;

    const mates = new Chess(fen);
    mates.move(played);
    if (mates.in_checkmate()) return "best";
    if (plyIndex < 8 && loss <= 40) return "book";

    // a free piece (or mate) was there and you didn't take it
    const before = new Chess(fen);
    const free = freeTakes(before);
    const missedFree = free && loss >= 200 && !(played.from === free.move.from && played.to === free.move.to);
    const missedMate = best.score > MATE / 2 && mine.score < MATE / 2;
    const tookSomething = played.captured && VALUE[played.captured] >= 300;
    if ((missedMate || missedFree) && !tookSomething) return loss >= 500 && mine.score < -300 ? "blunder" : "miss";

    if (loss <= 10) {
      // brilliant: the best move, and it leaves a real piece en prise on purpose
      const after = new Chess(fen);
      after.move(played);
      const hung = played.piece !== "p" && played.piece !== "k" && freeTakes(after);
      if (hung && hung.move.to === played.to && clamp(mine.score) > -100) return "brilliant";
      // great: the only good move
      if (clamp(best.score) - second >= 150 && !played.captured) return "great";
      return "best";
    }
    // Taking something valuable that is free (or worth more than what can take back)
    // is never called bad, even if an even better move existed.
    const after2 = new Chess(fen);
    after2.move(played);
    const recapture = played.captured && after2.moves({ verbose: true }).some((r) => r.to === played.to);
    const gain = played.captured ? VALUE[played.captured] - (recapture ? VALUE[played.piece] : 0) : 0;
    const wonMaterial = gain >= 200 || (played.captured === "q" && gain >= 0);
    if (wonMaterial) return loss <= 60 ? "best" : loss <= 300 ? "excellent" : "good";

    // a 200-rated audience: be generous
    if (loss <= 60) return "excellent";
    if (loss <= 150) return "good";
    if (loss <= 300) return "inaccuracy";
    if (loss <= 550) return "mistake";
    return "blunder";
  }

  // the best move in a position (for the Hint button)
  function bestMove(fen) {
    const list = scoreMoves(fen);
    return list.length ? { from: list[0].move.from, to: list[0].move.to } : null;
  }

  // How good the position is for White, in centipawns (for the evaluation bar).
  function evaluatePos(fen) {
    const chess = new Chess(fen);
    if (chess.in_checkmate()) return chess.turn() === "w" ? -MATE : MATE;
    if (chess.game_over()) return 0;
    const v = reviewSearch(chess, 2, -Infinity, Infinity, 0);
    return chess.turn() === "w" ? v : -v;
  }

  return { pickMove, classify, bestMove, prepare, evaluatePos };
})();
