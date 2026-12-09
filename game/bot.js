// Wizards Chess — bots.
// Only one bot for now. More bots = more entries in BOTS with different depth/mistakes.

const BOTS = [
  {
    id: "archie",
    name: "Archie",
    title: "Apprentice Wizard",
    group: "Beginner",
    rating: 200,
    // How a ~200 player plays: knows the first move or two of an opening, loves bringing
    // the queen out early, often moves without checking what you can do back (hangs
    // pieces), regularly misses your free pieces, and sometimes plays a random move.
    depth: 2,            // half-moves it looks ahead on a "careful" move
    mistakes: 120,       // random "fuzz" in centipawns on careful moves
    careless: 0.5,       // chance a move is careless: doesn't check your reply
    carelessFuzz: 300,   // how sloppy careless moves are
    missCapture: 0.45,   // chance it doesn't notice one of your pieces is hanging (no free take)
    randomMove: 0.12,    // chance of a totally random legal move
    hangPiece: 0.12,     // chance it carelessly leaves a piece where you can take it for free
    seeMate: 0.5,        // chance it spots a mate in one
    bookMoves: 2,        // follows its openings for at most this many of its own moves
    book: [
      // as White
      "e4 e5 Qh5", "e4 e5 Bc4 Nc6 Qh5", "e4 e5 Qf3", "e4 c5 Qh5",
      "e4 e5 Nf3 Nc6", "e4 d5 exd5", "a4", "h4", "e4 e5 a4",
      // as Black
      "e4 e5 Nf3 Nc6", "e4 e5 Bc4 Qh4", "e4 e5 Qh5 Nc6", "e4 h5", "e4 a5",
      "d4 d5", "d4 e5", "d4 d5 c4 dxc4",
      "c4 e5", "Nf3 e5", "e3 e5", "d3 e5", "g3 e5", "Nc3 e5", "f4 e5", "b3 e5",
    ],
    color: "#a98bfa",
    // {piece} becomes the piece's name ("knight", "queen", ...)
    lines: {
      hello: [
        "Hi! I only just learned how the pieces move. Go easy on me!",
        "Oh, a game! My teacher says I need practice. Lots of practice.",
        "Hello! I've been reading a chess spellbook all week. Well, the pictures.",
      ],
      start: [
        "Okay... deep breath. Good luck!",
        "Let's have a fun game!",
        "I'll try my best. No magic tricks, I promise!",
      ],
      opening: [
        "The middle squares are important, right? I read that somewhere.",
        "I like this part. Nobody has lost anything yet!",
        "Hmm, which piece goes first... the horsey?",
      ],
      queenOut: [
        "Here comes my queen! She's the strongest, so she should go first. Right?",
        "Queen, attack! Is this how wizards play?",
      ],
      capture: [
        "Gotcha! Your {piece} is mine!",
        "Ooh, I took your {piece}! Wait, was that allowed? It was!",
        "Yes! One {piece} for my collection.",
        "I can't believe that worked!",
      ],
      lost: [
        "Hey! I was using that {piece}!",
        "Not my {piece}! I didn't even see that coming.",
        "Oh no... my poor {piece}.",
        "How did you do that?! Teach me later, okay?",
      ],
      lostBig: [
        "My QUEEN?! Oh no no no...",
        "That was my best piece! Can we pretend that didn't happen?",
      ],
      trade: [
        "A trade! That's fair, I think.",
        "You take mine, I take yours. Chess is so polite.",
      ],
      check: [
        "Check! Did I say that right?",
        "Check! Your king should probably run.",
        "Ha! Check! ...what happens now?",
      ],
      checked: [
        "Eek! My king is in danger!",
        "Check?! Where do I go, where do I go?",
        "Okay, okay, don't panic, king...",
      ],
      castle: ["I castled! My teacher will be so proud.", "The king hides in the tower now. Safe!"],
      youCastle: ["Ooh, the castle move! Fancy.", "Your king went into the tower. Smart."],
      promote: ["My little pawn grew up into a {piece}!", "Pawn power! Now it's a {piece}!"],
      youPromote: ["Wait, your pawn became a {piece}?! That's not fair... oh, it is fair.", "A new {piece}?! Oh no."],
      ahead: ["I'm actually winning? Don't tell anyone.", "Is this what being good feels like?"],
      behind: ["Hmm. I think I'm losing a little bit.", "This is fine. Totally fine.", "I'm still learning, okay?"],
      quiet: [
        "Hmm... interesting.",
        "Let me think... nope, still thinking.",
        "Every move looks good to me. That's probably bad.",
        "I wonder what that pawn is doing.",
        "Your turn! I mean, my turn. No, your turn.",
      ],
      undo: ["Want to try that again? Sure!", "Do-over! I like do-overs.", "Taking it back? I'll pretend I didn't see that."],
      win: ["I won?! I actually won! Good game!", "Checkmate! Wait until I tell my teacher!"],
      lose: ["You're way too good for me. Well played!", "Checkmate... I'll get you next time! Maybe. Good game!"],
      draw: ["A draw! That's like a tie, right? I'll take it!", "Nobody wins? Okay, nobody loses either!"],
      resign: ["You gave up? But it was getting exciting! Good game.", "Oh! Okay, good game! Rematch?"],
      timeWin: ["Your clock ran out! I guess I win? Good game!"],
      timeLose: ["My clock ran out! I was thinking really hard, I promise."],
    },
  },
];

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
  function search(chess, depth, alpha, beta, ply) {
    const moves = chess.moves({ verbose: true });
    if (moves.length === 0) return chess.in_check() ? -MATE + ply : 0;
    if (chess.insufficient_material() || chess.in_threefold_repetition()) return 0;
    if (depth === 0) {
      const s = evaluate(chess);
      return chess.turn() === "w" ? s : -s;
    }
    let best = -Infinity;
    for (const m of orderMoves(moves)) {
      chess.move(m);
      const v = -search(chess, depth - 1, -beta, -alpha, ply + 1);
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
    for (const m of moves) {
      chess.move(m);
      // mate in one is always spotted
      if (seesMate && chess.in_checkmate()) { chess.undo(); return m; }
      let v = -search(chess, depth - 1, -Infinity, Infinity, 1);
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

  return { pickMove, classify, bestMove, prepare };
})();
