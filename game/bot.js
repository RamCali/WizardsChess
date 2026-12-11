// Wizards Chess — bots.
// Archie is written out in full; the stronger bots below him are built from a short table.

const BOTS = [
  {
    id: "archie",
    name: "Archie",
    title: "Apprentice Wizard",
    group: "Beginner",
    rating: 200,
    // a beginner wizard: comfy hoodie with a star pin, a spellbook he mostly reads for the pictures
    // a 10-year-old beginner: round face, bowl cut, big excited eyes, gap-toothed grin
    look: { bg: ["#a99ad6", "#7e6fb0"], skin: "light", hair: ["#6a4024", "#8a5a36"], hairStyle: "bowl",
      outfit: { type: "hoodie", colors: ["#7c6aa8", "#584a80"], pin: true },
      face: "round", scale: [1.04, 0.96], eyes: "big", brows: "raised", mouth: "gap", nose: "button", blush: true },
    // How a ~200 player plays: knows the first move or two of an opening, loves bringing
    // the queen out early, often moves without checking what you can do back (hangs
    // pieces), regularly misses your free pieces, and sometimes plays a random move.
    depth: 2,            // half-moves it looks ahead on a "careful" move
    mistakes: 180,       // random "fuzz" in centipawns on careful moves
    careless: 0.65,      // chance a move is careless: doesn't check your reply
    carelessFuzz: 400,   // how sloppy careless moves are
    missCapture: 0.6,    // chance it doesn't notice one of your pieces is hanging (no free take)
    randomMove: 0.2,     // chance of a totally random legal move
    hangPiece: 0.22,     // chance it carelessly leaves a piece where you can take it for free
    seeMate: 0.35,       // chance it spots a mate in one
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

// Ratings climb slowly, in pairs of the same rating. Stronger bots come later.
// [id, name, group, rating, look, hello lines, strength]
// strength: depth, mistakes, careless, carelessFuzz, missCapture, randomMove, hangPiece, seeMate, bookMoves, deep (look at trades to the end)
[
  ["milo", "Milo", "Beginner", 200,
    { // the cheeky little brother: backwards cap, freckles, a wink and his tongue out
      bg: ["#9fd0ec", "#79b2d6"], skin: "tan", hair: ["#3a2516", "#5a3a24"], hat: { type: "cap", color: "#e0503a" },
      outfit: { type: "tee", colors: ["#f2c230", "#d9a51a"], number: "7", accent: "#e0503a" },
      face: "oval", scale: [1.02, 0.98], eyes: "wink", brows: "oneUp", mouth: "tongue", nose: "button", blush: true, extras: ["freckles"] },
    ["Hey! I've played a few games with my brother. He always wins, though.", "Hi! I know how all the pieces move now. Even the horsey!"],
    [2, 180, 0.62, 400, 0.58, 0.19, 0.2, 0.38, 2, false]],
  ["toby", "Toby", "Beginner", 300,
    { // the laid-back skater: long face, shaggy ginger hair under a beanie, sleepy eyes, half smile
      bg: ["#b8d4a8", "#93b383"], skin: "light", hair: ["#b5652a", "#d98a48"], hairStyle: "underLong", hat: { type: "beanie", color: "#3f7a5a", pom: "#f2efe6" },
      outfit: { type: "tee", colors: ["#3a3f4a", "#2a2e36"], stripe: true, accent: "#e0603a" },
      face: "long", scale: [0.95, 1.05], eyes: "sleepy", brows: "thin", mouth: "smirk", nose: "long" },
    ["Hi there! I'm getting better every week. Want to see?", "Hello! I've started thinking before I move. Mostly."],
    [2, 150, 0.5, 350, 0.45, 0.13, 0.15, 0.5, 3, false]],
  ["nico", "Nico", "Beginner", 300,
    { // the puzzle girl: curly puffs, headphones on, eyes shut, vibing to music
      bg: ["#c9b8e8", "#a796c9"], skin: "brown", hair: ["#1c130e", "#3a2a20"], hairStyle: "puffs",
      outfit: { type: "hoodie", colors: ["#2f6fa8", "#225585"] }, accent: "#f2cf6a",
      face: "heart", scale: [0.97, 1], eyes: "happy", lashes: true, brows: "thin", mouth: "grin", lips: "#8a3a3e", nose: "button",
      blush: true, marks: ["earrings"], extras: ["headphonesOn"] },
    ["Hey! I don't hang my pieces as much anymore. Let's see if you can catch one.", "Hi! I've been doing puzzles every day."],
    [2, 150, 0.5, 350, 0.45, 0.13, 0.15, 0.5, 3, false]],
  ["felix", "Felix", "Beginner", 400,
    { // the nervous bookworm: long face, neat side parting, round glasses, worried brows
      bg: ["#e8d6b0", "#cbb68e"], skin: "light", hair: ["#7a4426", "#9c5e38"], hairStyle: "sidepart",
      outfit: { type: "sweater", colors: ["#a83f4a", "#862f38"] },
      face: "long", scale: [0.93, 1.06], eyes: "wide", brows: "worried", mouth: "flat", nose: "long", age: "adult", extras: ["glasses"] },
    ["Hi! I know a few openings now. Let's have a good game.", "Hey there. I'm finally checking for captures every move."],
    [2, 120, 0.38, 300, 0.32, 0.08, 0.09, 0.65, 4, false]],
  ["ravi", "Ravi", "Beginner", 400,
    { // the jolly coffee lover: round cheerful face, big moustache, laughing
      bg: ["#e8b8a0", "#c99680"], skin: "brown", hair: ["#15100c", "#2e221a"], hairStyle: "swoop",
      outfit: { type: "scarf", colors: ["#5a6b7a", "#45535f"], accent: "#e0a030" },
      face: "round", scale: [1.08, 0.97], eyes: "happy", brows: "raised", mouth: "laugh", nose: "wide", beard: "mustache", age: "adult", blush: true },
    ["Hello! I play at the chess club on weekends. Ready?", "Hey! Let's play a nice long game."],
    [2, 120, 0.38, 300, 0.32, 0.08, 0.09, 0.65, 4, false]],
  ["omar", "Omar", "Intermediate", 500,
    { // the calm, patient one: bald head, big full beard, bushy brows, kind steady eyes
      bg: ["#a8c8c0", "#86a69e"], skin: "tan", hair: ["#1a120c", "#33241a"], hairStyle: "bald",
      outfit: { type: "sweater", colors: ["#3d5a4a", "#2a4234"] },
      face: "square", scale: [1.05, 1], eyes: "open", brows: "bushy", mouth: "calm", nose: "hooked", beard: "full", age: "adult" },
    ["Hi! I've been studying endgames lately. Be careful with your pawns.", "Hey. I like slow, careful games. Let's go."],
    [2, 90, 0.28, 250, 0.22, 0.05, 0.05, 0.8, 5, false]],
  ["jonah", "Jonah", "Intermediate", 500,
    { // the confident champion: square jaw, slicked hair, glancing sideways with a smirk, medal on
      bg: ["#9fb6dc", "#7c93ba"], skin: "light", hair: ["#2c2c30", "#55555c"], hairStyle: "slick",
      outfit: { type: "polo", colors: ["#f2efe6", "#d8d4c8"] },
      face: "square", scale: [1.03, 1.02], eyes: "side", brows: "focused", mouth: "smirk", nose: "line", extras: ["medal"] },
    ["Hey! I just won my school's chess tournament. This should be fun.", "Hi! I'll try to keep it friendly. No promises."],
    [2, 90, 0.28, 250, 0.22, 0.05, 0.05, 0.8, 5, false]],
  ["leo", "Leo", "Intermediate", 600,
    { // the fiery competitor: mohawk, fierce eyes, angry brows, teeth gritted, a scar
      bg: ["#3d3f5a", "#2a2b40"], skin: "deep", hair: ["#0f0b09", "#3a2c22"], hairStyle: "mohawk",
      outfit: { type: "jacket", colors: ["#2b2b30", "#1c1c20"], accent: "#c83a3a" },
      face: "oval", scale: [1, 1.02], eyes: "fierce", brows: "angry", mouth: "teeth", nose: "wide", marks: ["scar"] },
    ["Hi there. I've been playing since I was six. Show me something good.", "Hey! I love sharp positions. Let's make it exciting."],
    [2, 70, 0.2, 200, 0.14, 0.03, 0.03, 0.9, 6, true]],
  ["sami", "Sami", "Intermediate", 600,
    { // the coach: ponytail, square glasses, confident lipstick smile
      bg: ["#b8dcc0", "#93bb9c"], skin: "tan", hair: ["#4a2618", "#7a4630"], hairStyle: "ponytail",
      outfit: { type: "polo", colors: ["#2f4f7a", "#1f3759"], whistle: true },
      face: "heart", scale: [0.96, 1.01], eyes: "open", lashes: true, brows: "thin", mouth: "lips", lips: "#b0485a", nose: "button",
      marks: ["mole"], extras: ["squareGlasses"] },
    ["Hello! I help the younger kids at my club. Let's see how you play.", "Hi! I'll play my best. You should too."],
    [2, 70, 0.2, 200, 0.14, 0.03, 0.03, 0.9, 6, true]],
  ["dorian", "Dorian", "Intermediate", 700,
    { // the old grandmaster: white hair at the sides, bald on top, wrinkles, bushy white brows, goatee, knowing smirk
      bg: ["#4a3f5c", "#2e2740"], skin: "light", hair: ["#cfc6b8", "#f2ebe0"], hairStyle: "receding", beardColor: "#e4ddd0", browColor: "#d8d0c4",
      outfit: { type: "suit", colors: ["#26262e", "#18181e"], accent: "#7a2f3a" },
      face: "long", scale: [0.97, 1.05], eyes: "narrow", brows: "bushy", mouth: "smirk", nose: "hooked", beard: "goatee", age: "old" },
    ["Good to meet you. I play carefully, so make every move count.", "Hello. Let's have a serious game."],
    [2, 50, 0.12, 150, 0.08, 0.015, 0.015, 0.97, 7, true]],
].forEach(([id, name, group, rating, look, hello, st]) => {
  const [depth, mistakes, careless, carelessFuzz, missCapture, randomMove, hangPiece, seeMate, bookMoves, deep] = st;
  BOTS.push({
    id, name, group, rating, look,
    depth, mistakes, careless, carelessFuzz, missCapture, randomMove, hangPiece, seeMate, bookMoves, deep,
    book: MAIN_BOOK,
    lines: { hello },
  });
});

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
