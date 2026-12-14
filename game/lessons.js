// Wizards Chess — teaching content: lessons, openings, endgames and the FAQ.
//
// A lesson step: { text, fen, seq, done }
//   seq lists the moves in order: yours, then the reply, then yours...
//   One of your moves can be a SAN string ("Nf3"), a list of SANs (["e4", "d4"]),
//   { to: "d7", piece: "r" } (any move of that piece to that square), or "#" (any checkmate).
//   Replies are plain SAN strings.

const COURSES = [
  {
    id: "pieces", title: "The Pieces", desc: "How each piece moves and captures", tags: ["rules", "lessons", "howto"],
    steps: [
      { text: "The rook moves in straight lines: up, down, left or right, as far as it likes. Capture the pawn on d7 with your rook.",
        fen: "4k3/3p4/8/8/8/8/8/3RK3 w - - 0 1", seq: [{ to: "d7", piece: "r" }], done: "Rooks love open lines." },
      { text: "The bishop moves diagonally, as far as it likes. Capture the pawn on h6 with your bishop.",
        fen: "4k3/8/7p/8/8/8/8/2B1K3 w - - 0 1", seq: [{ to: "h6", piece: "b" }], done: "A bishop always stays on its own color." },
      { text: "The queen moves like a rook and a bishop together. Capture the pawn on h5 with your queen.",
        fen: "k7/8/8/7p/8/8/8/3QK3 w - - 0 1", seq: [{ to: "h5", piece: "q" }], done: "The queen is your strongest piece." },
      { text: "The knight jumps in an L: two squares one way, then one square to the side. It can jump over pieces. Capture the pawn on e4.",
        fen: "4k3/8/8/8/4p3/8/5N2/4K3 w - - 0 1", seq: [{ to: "e4", piece: "n" }], done: "Knights are tricky: they hop over everything." },
      { text: "The king moves one square in any direction. Capture the knight next to your king.",
        fen: "7k/8/8/8/8/8/3n4/4K3 w - - 0 1", seq: [{ to: "d2", piece: "k" }], done: "Keep your king safe; it can never be captured." },
      { text: "Pawns move straight forward but capture one square diagonally. Capture the pawn on d4.",
        fen: "4k3/8/8/8/3p4/4P3/8/4K3 w - - 0 1", seq: [{ to: "d4", piece: "p" }], done: "Pawns never move backward." },
    ],
  },
  {
    id: "special", title: "Special Moves", desc: "Castling, en passant and promotion", tags: ["rules", "lessons"],
    steps: [
      { text: "Castling: move your king two squares toward a rook, and the rook jumps over to the other side. Castle on the king side.",
        fen: "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1", seq: ["O-O"], done: "Your king is tucked away safely." },
      { text: "Now castle on the queen side: the king moves two squares toward the a-rook.",
        fen: "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1", seq: ["O-O-O"], done: "Queen-side castling puts the rook right in the center." },
      { text: "En passant: Black's pawn just jumped two squares and landed beside yours. You can capture it as if it had moved one square. Capture it!",
        fen: "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", seq: ["exd6"], done: "En passant only works right after the pawn jumps." },
      { text: "Promotion: a pawn that reaches the last row turns into any piece you like, usually a queen. Push your pawn to a8.",
        fen: "4k3/P7/8/8/8/8/8/4K3 w - - 0 1", seq: [{ to: "a8", piece: "p" }], done: "A brand new queen!" },
      { text: "Check means the king is attacked. Here your king is in check from the rook. Get out of check!",
        fen: "4r2k/8/8/8/8/8/3P1P2/4K3 w - - 0 1", seq: [["Kd1", "Kf1"]], done: "You can move away, block, or capture the attacker." },
    ],
  },
  {
    id: "mates", title: "Checkmate Patterns", desc: "Finish the game in style", tags: ["lessons", "strategy", "howto"],
    steps: [
      { text: "Checkmate wins the game: the king is in check and has no way out. Black's king is trapped behind its own pawns. Deliver back-rank mate!",
        fen: "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", seq: ["#"], done: "Back-rank mate! Always give your king an escape square." },
      { text: "The queen and king work together. Find the checkmate.",
        fen: "7k/8/6K1/8/8/8/8/1Q6 w - - 0 1", seq: ["#"], done: "The king guards the escape squares while the queen strikes." },
      { text: "Smothered mate: the black king is surrounded by its own pieces. One knight jump finishes it.",
        fen: "6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1", seq: ["Nf7#"], done: "A smothered mate: beautiful!" },
      { text: "Two rooks can walk the king to the edge like a ladder. Find the mate in one.",
        fen: "7k/R7/8/8/8/8/8/1R4K1 w - - 0 1", seq: ["Rb8#"], done: "The ladder mate: one rook cuts off, the other checks." },
      { text: "Scholar's mate: the queen and bishop both hit f7. Take it with checkmate!",
        fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", seq: ["Qxf7#"], done: "Watch out for this trap in your own games." },
    ],
  },
  {
    id: "tactics", title: "Tactics", desc: "Forks, pins and skewers", tags: ["lessons", "strategy"],
    steps: [
      { text: "A fork attacks two things at once. Jump your knight to a square that checks the king and hits the rook.",
        fen: "r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1", seq: ["Nc7+", "Kd7", "Nxa8"], done: "Fork! The rook falls." },
      { text: "A pin freezes a piece because something bigger is behind it. Pin the knight on c6 to the black king with your bishop.",
        fen: "4k3/8/2n5/8/8/8/8/4KB2 w - - 0 1", seq: ["Bb5"], done: "The knight can't move without exposing its king." },
      { text: "A skewer is a pin in reverse: attack the king, and when it moves, take what's behind it. Check the king with your bishop.",
        fen: "8/7q/8/5k2/8/8/8/4KB2 w - - 0 1", seq: ["Bd3+", "Ke5", "Bxh7"], done: "Skewer! The queen is gone." },
      { text: "A discovered attack: move one piece out of the way so the piece behind it attacks. Move your bishop to give check from the rook and hit the queen at the same time.",
        fen: "4k3/8/2q5/8/8/8/4B3/4RK2 w - - 0 1", seq: ["Bf3+", "Kd7", "Bxc6+"], done: "Discovered check! The queen falls." },
    ],
  },
  {
    id: "opening", title: "Opening Principles", desc: "Center, develop, castle", tags: ["lessons", "strategy", "howto"],
    steps: [
      { text: "Rule 1: control the center. Push a center pawn two squares.",
        fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", seq: [["e4", "d4"]], done: "Pawns in the center give your pieces room." },
      { text: "Rule 2: bring out your knights and bishops. Develop a knight toward the center.",
        fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2", seq: [["Nf3", "Nc3"]], done: "Knights before bishops is a good habit." },
      { text: "Now develop your light-squared bishop to an active square.",
        fen: "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3", seq: [["Bc4", "Bb5"]], done: "The bishop eyes the center and the king." },
      { text: "Rule 3: castle early to keep your king safe.",
        fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4", seq: ["O-O"], done: "King safe, rook ready. That's a great start." },
      { text: "Now you play Black. Finish your development safely: castle, or support your e5 pawn with d6.",
        fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQ1RK1 b kq - 6 5", you: "b", seq: [["d6", "O-O"]], done: "Solid and safe, ready for the middlegame." },
    ],
  },
  {
    id: "middlegame", title: "Middlegame Plans", desc: "Rooks, weaknesses and passed pawns", tags: ["lessons", "strategy"],
    steps: [
      { text: "Rooks belong on open files, where no pawns block them. Put a rook on the open d-file.",
        fen: "2r3k1/pp3ppp/8/8/8/8/PP3PPP/R4RK1 w - - 0 1", seq: [["Rad1", "Rfd1"]], done: "Now your rook controls the whole file." },
      { text: "A passed pawn has no enemy pawns in front of it. Passed pawns must be pushed!",
        fen: "6k1/5ppp/8/1P6/8/8/5PPP/6K1 w - - 0 1", seq: ["b6"], done: "The pawn races toward promotion." },
      { text: "When you're ahead, trading pieces makes winning easier. You have an extra rook: take Black's rook, and look what happens!",
        fen: "3r2k1/5ppp/8/8/8/8/5PPP/R2R2K1 w - - 0 1", seq: ["Rxd8#"], done: "Even better: that trade was checkmate!" },
    ],
  },
];

// Popular openings. side: the color you learn to play in the trainer.
const OPENINGS = [
  { id: "italian", name: "Italian Game", side: "w", line: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O",
    desc: "One of the oldest openings. White aims the bishop at f7 and builds a slow, solid center with c3 and d3.",
    notes: { 4: "The bishop points straight at f7, Black's weakest square.", 6: "c3 prepares d4 to build a big center." } },
  { id: "ruy", name: "Ruy Lopez", side: "w", line: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3",
    desc: "The Spanish Game. White pressures the knight that defends e5, a favorite of world champions.",
    notes: { 4: "The bishop attacks the knight that guards e5.", 8: "White castles first and keeps the pressure." } },
  { id: "sicilian", name: "Sicilian Najdorf", side: "b", line: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6",
    desc: "Black's sharpest answer to 1.e4. Black trades a wing pawn for a center pawn and fights for the win.",
    notes: { 1: "c5 fights for d4 from the side.", 9: "a6, the Najdorf: it keeps White's pieces off b5." } },
  { id: "french", name: "French Defense", side: "b", line: "e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7",
    desc: "A solid defense. Black builds a strong pawn chain and counterattacks White's center later.",
    notes: { 1: "e6 prepares d5 to challenge the center.", 3: "Now both sides have pawns in the center." } },
  { id: "caro", name: "Caro-Kann Defense", side: "b", line: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6",
    desc: "Rock solid. Black gets the light-squared bishop out before locking the pawns.",
    notes: { 1: "c6 supports d5 next move.", 7: "The bishop comes out before e6 can block it." } },
  { id: "scandi", name: "Scandinavian Defense", side: "b", line: "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6",
    desc: "Black hits the e4 pawn right away and brings the queen out early, then hides it on a5.",
    notes: { 1: "d5 attacks e4 at once.", 5: "The queen steps away to a safe square." } },
  { id: "qgd", name: "Queen's Gambit Declined", side: "w", line: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3",
    desc: "White offers a wing pawn to win the center. Black declines and keeps a strong pawn on d5.",
    notes: { 2: "c4 is the gambit: it challenges d5.", 6: "The bishop pins the knight to the queen... almost." } },
  { id: "london", name: "London System", side: "w", line: "d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2",
    desc: "An easy system for White: the same setup against almost anything Black plays.",
    notes: { 2: "Bf4 first, before e3 locks the bishop in." } },
  { id: "kid", name: "King's Indian Defense", side: "b", line: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O",
    desc: "Black lets White take the center, then attacks it with pawns. Fighting chess.",
    notes: { 3: "g6 prepares a fianchetto: the bishop on the long diagonal.", 9: "Castle first, then strike with e5." } },
  { id: "english", name: "English Opening", side: "w", line: "c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6",
    desc: "White starts on the wing and plays like a Sicilian with an extra move.",
    notes: { 4: "g3 and Bg2 aim at the center from a distance." } },
  { id: "slav", name: "Slav Defense", side: "b", line: "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5",
    desc: "Black guards d5 with c6 and keeps the light-squared bishop free.",
    notes: { 3: "c6 keeps the pawn on d5 without blocking the bishop." } },
];

// Endgames to practice against the strongest bot.
// goal: "mate" (checkmate it), "promote" (make a queen it can't take right away), or "draw" (hold the draw for `moves` moves)
const ENDGAMES = [
  { id: "kq", name: "Queen Checkmate", desc: "King and queen against a lone king", fen: "8/8/8/4k3/8/8/8/3QK3 w - - 0 1", goal: "mate",
    tip: "Use the queen to shrink the king's box, a knight's move away. Bring your king up to help. Watch out for stalemate!" },
  { id: "krr", name: "Two Rooks Ladder", desc: "Two rooks walk the king to the edge", fen: "8/8/3k4/8/8/8/8/R3K2R w - - 0 1", goal: "mate",
    tip: "One rook cuts the king off, the other gives check. Climb the ladder to the edge." },
  { id: "kr", name: "Rook Checkmate", desc: "King and rook against a lone king", fen: "8/8/8/4k3/8/8/8/R3K3 w - - 0 1", goal: "mate",
    tip: "The rook cuts the board in two. Use your king to take away squares, then check on the edge." },
  { id: "kbb", name: "Two Bishops", desc: "Two bishops side by side", fen: "8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1", goal: "mate",
    tip: "Keep the bishops next to each other like a wall and push the king into a corner." },
  { id: "kp", name: "King and Pawn", desc: "Escort your pawn to promotion", fen: "4k3/8/4K3/4P3/8/8/8/8 w - - 0 1", goal: "promote",
    tip: "Your king leads the pawn. Take the opposition: face the enemy king with one square between you." },
  { id: "kp2", name: "Outside Passed Pawn", desc: "Use the far pawn as a decoy", fen: "8/8/1p3k2/1P6/P5K1/8/8/8 w - - 0 1", goal: "promote",
    tip: "Push the a-pawn to pull the black king away, then eat Black's pawns with your king." },
  { id: "philidor", name: "Rook Defense", desc: "Hold the draw a rook and pawn down", fen: "4k3/8/r7/4PK2/8/8/7R/8 b - - 0 1", goal: "draw", moves: 25, you: "b",
    tip: "Keep your rook on the third rank until the pawn moves up, then check the king from behind." },
];

const FAQ = [
  ["Is Wizards Chess free?", "Yes. Everything runs right here in your browser."],
  ["Where are my games saved?", "On this computer, in your browser's storage. Your rating, game history, friends and puzzle scores stay here between visits."],
  ["How does my rating work?", "You start at 400. Each rated game against a bot moves your rating up or down depending on the result and the bot's rating, like real Elo ratings."],
  ["How does Play Online work?", "Quick Match pairs you right away with a wizard from the castle whose rating is closest to yours, with a real clock, and the game counts for your rating."],
  ["How do I play a friend?", "Use Play a Friend (or Friends → Challenges) for pass-and-play on this computer. Each player moves when it's their turn, and the board can turn around for each move."],
  ["How do I move pieces?", "Click a piece and then a highlighted square, or drag it. Right-click squares to mark them."],
  ["Can I take back a move?", "In games against bots, turn on Takebacks in the game options (or in Settings → Gameplay)."],
  ["What do the badges on moves mean?", "After each move you make, the bot rates it: Brilliant, Great, Best, Excellent, Good, Book, Inaccuracy, Mistake, Miss or Blunder."],
  ["How do I change how the board looks?", "Spellbook → Piece Skins and Board Themes. Settings → Graphics switches between simple and advanced graphics."],
  ["The game is slow on my computer.", "Choose Settings → Graphics → Simple. It turns off reflections and makes everything lighter."],
];

if (typeof module !== "undefined") module.exports = { COURSES, OPENINGS, ENDGAMES, FAQ };
