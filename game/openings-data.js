// Wizards Chess — openings and combinations.
// Each entry is one lesson "video" and one practice line.
//   side:     the color you learn to play ("w" or "b")
//   intro / outro: what the narrator says at the start and the end
//   line:     the main line. Each move: [move, why it's played, optional arrows]
//   replies:  common other moves your opponent plays instead. `after` = how many main-line
//             moves come first; then the side line is shown and the video returns to the main line.

const OPENINGS = [
  // ------------------------------------------------------------------ 1.e4 openings
  {
    id: "italian", name: "Italian Game", eco: "C50", group: "e4", side: "w", level: "Beginner",
    blurb: "Quick development and a bishop aimed straight at Black's weakest square, f7.",
    intro: "Welcome to the Italian Game. It's one of the oldest openings in chess, and still one of the best.",
    line: [
      ["e4", "White opens with the king's pawn. It grabs the center and frees the queen and the bishop."],
      ["e5", "Black answers the same way and claims an equal share of the center."],
      ["Nf3", "The knight comes out toward the center and attacks the pawn on e5."],
      ["Nc6", "Black defends e5 with a knight, and develops a piece at the same time."],
      ["Bc4", "Here's the Italian bishop. It aims straight at f7, the weakest square near Black's king.", [["c4", "f7"]]],
      ["Bc5", "Black copies the idea. This bishop points at f2, White's weak spot.", [["c5", "f2"]]],
      ["c3", "c3 gets ready to push d4, to build a big pawn center and chase the bishop away."],
      ["Nf6", "Black brings out the other knight and attacks the pawn on e4."],
      ["d3", "d3 calmly protects e4. White chooses a slow and solid plan."],
      ["d6", "Black does the same. It supports e5 and opens a path for the other bishop."],
      ["O-O", "White castles. The king is safe, and the rook can join the game."],
      ["O-O", "Black castles too. Both sides are ready for the middlegame."],
    ],
    replies: [
      { after: 5, title: "If Black plays 3...Nf6", line: [
        ["Nf6", "Instead of the bishop move, many players choose knight f6. It's called the Two Knights Defense, and it attacks e4 right away."],
        ["d3", "The calm answer is d3. It protects the pawn and keeps everything solid."],
      ] },
      { after: 5, title: "If Black plays 3...Be7", line: [
        ["Be7", "Bishop e7 is the Hungarian Defense. It's safe, but a bit passive."],
        ["d4", "White takes the chance to grab more space with d4."],
      ] },
    ],
    outro: "That's the Italian Game: fast development, a safe king, and steady pressure on f7.",
  },
  {
    id: "ruy", name: "Ruy Lopez", eco: "C84", group: "e4", side: "w", level: "Intermediate",
    blurb: "Pressure on the knight that guards e5. A long-lasting squeeze loved by world champions.",
    intro: "The Ruy Lopez, also called the Spanish Game. World champions have played it for centuries.",
    line: [
      ["e4", "White takes the center with the king's pawn."],
      ["e5", "Black matches it."],
      ["Nf3", "The knight attacks the pawn on e5."],
      ["Nc6", "Black defends it with the knight."],
      ["Bb5", "The Spanish bishop attacks the knight that guards e5. If that knight disappears, e5 can fall later.", [["b5", "c6"], ["c6", "e5"]]],
      ["a6", "Black asks the bishop a question right away: retreat, or trade?"],
      ["Ba4", "White keeps the bishop, and keeps the pressure on the knight."],
      ["Nf6", "Black develops and counterattacks the pawn on e4."],
      ["O-O", "White castles. If Black takes on e4, the rook will win the pawn back."],
      ["Be7", "A calm developing move. It gets Black ready to castle."],
      ["Re1", "The rook protects e4. Now White really does threaten to win the pawn on e5."],
      ["b5", "Black gains space on the queenside and pushes the bishop away."],
      ["Bb3", "The bishop steps back, but it still aims at f7 from far away.", [["b3", "f7"]]],
      ["d6", "Black supports e5 firmly."],
      ["c3", "c3 prepares d4, and gives the bishop a safe home later."],
      ["O-O", "Black castles. It's a rich position, and White will push d4 next."],
    ],
    replies: [
      { after: 5, title: "If Black plays 3...Nf6, the Berlin", line: [
        ["Nf6", "Many players skip pawn a6 and play knight f6 at once. That's the Berlin Defense, famous for being very solid."],
        ["O-O", "White simply castles, and the fight over e4 begins."],
      ] },
      { after: 5, title: "If Black plays 3...Bc5", line: [
        ["Bc5", "Bishop c5 is the Classical Defense. The bishop develops to an active square."],
        ["c3", "White answers with c3, so the d4 push will hit the bishop with tempo."],
      ] },
    ],
    outro: "That's the Ruy Lopez: slow, steady pressure that lasts the whole game.",
  },
  {
    id: "sicilian", name: "Sicilian Najdorf", eco: "B90", group: "e4", side: "b", level: "Advanced",
    blurb: "Black fights for the center from the side and plays for the win.",
    intro: "The Sicilian Najdorf. It's the sharpest weapon Black has against e4.",
    line: [
      ["e4", "White opens with the king's pawn."],
      ["c5", "The Sicilian. Black fights for d4 from the side, instead of copying White.", [["c5", "d4"]]],
      ["Nf3", "White develops the knight and prepares d4."],
      ["d6", "d6 controls e5 and opens a path for the bishop."],
      ["d4", "White opens up the center."],
      ["cxd4", "Black trades a side pawn for White's center pawn. That's a good deal for Black."],
      ["Nxd4", "The knight takes back and lands in the middle of the board."],
      ["Nf6", "Black develops with an attack on e4."],
      ["Nc3", "White defends e4 with the other knight."],
      ["a6", "This is the Najdorf. A small move with big ideas: it stops knight b5 and bishop b5, and prepares e5 or b5 later."],
    ],
    replies: [
      { after: 2, title: "If White plays 2.c3, the Alapin", line: [
        ["c3", "Some players choose c3, the Alapin. It prepares d4, so White can take back with a pawn."],
        ["Nf6", "The best answer attacks e4 at once. White usually pushes e5, and the knight jumps to d5."],
      ] },
      { after: 2, title: "If White plays 2.Nc3, the Closed Sicilian", line: [
        ["Nc3", "Knight c3 is the Closed Sicilian. White keeps the game slow."],
        ["Nc6", "Black develops and keeps an eye on d4."],
      ] },
    ],
    outro: "That's the Najdorf. Black gets an unbalanced position, and real chances to win.",
  },
  {
    id: "french", name: "French Defense", eco: "C11", group: "e4", side: "b", level: "Intermediate",
    blurb: "A solid pawn chain, then a counterattack on White's center.",
    intro: "The French Defense. It's patient and solid, with sharp counterpunches.",
    line: [
      ["e4", "White takes the center."],
      ["e6", "The French Defense. e6 prepares d5, to challenge White's pawn."],
      ["d4", "White builds a two-pawn center."],
      ["d5", "Now Black strikes, and the pawn on e4 is attacked.", [["d5", "e4"]]],
      ["Nc3", "White defends e4 with the knight."],
      ["Nf6", "Black adds a second attacker on e4."],
      ["Bg5", "White pins the knight to the queen, so it can't really move.", [["g5", "d8"]]],
      ["Be7", "Black breaks the pin by putting the bishop in between."],
      ["e5", "White pushes forward and kicks the knight. The pawn chains are now locked together."],
      ["Nfd7", "The knight steps back. Next, Black will hit the chain with c5.", [["c7", "c5"]]],
    ],
    replies: [
      { after: 4, title: "If White plays 3.e5, the Advance", line: [
        ["e5", "White can lock the center right away. This is the Advance Variation."],
        ["c5", "Black attacks the base of White's pawn chain immediately."],
      ] },
      { after: 4, title: "If White plays 3.exd5, the Exchange", line: [
        ["exd5", "In the Exchange Variation, White trades pawns, and the position becomes very balanced."],
        ["exd5", "Black takes back. Both sides get open lines for their pieces."],
      ] },
    ],
    outro: "That's the French. Black lets White have space, then attacks the pawn chain.",
  },
  {
    id: "carokann", name: "Caro-Kann Defense", eco: "B18", group: "e4", side: "b", level: "Beginner",
    blurb: "Rock-solid. Black gets the light-squared bishop out before locking the pawns.",
    intro: "The Caro-Kann. A favorite of players who like a safe and sturdy position.",
    line: [
      ["e4", "White opens with the king's pawn."],
      ["c6", "The Caro-Kann. c6 gets ready to support a pawn on d5."],
      ["d4", "White builds the classic center."],
      ["d5", "Black challenges e4, and d5 is backed up by the c6 pawn."],
      ["Nc3", "White defends e4 with the knight."],
      ["dxe4", "Black takes. It gives up the center in exchange for easy development."],
      ["Nxe4", "White takes back with a nicely centered knight."],
      ["Bf5", "This is the key idea. The light bishop comes out before e6 can lock it in, and it hits the knight."],
      ["Ng3", "The knight moves away and attacks the bishop back."],
      ["Bg6", "The bishop retreats to a safe square. Black is solid and comfortable."],
    ],
    replies: [
      { after: 4, title: "If White plays 3.e5, the Advance", line: [
        ["e5", "In the Advance Variation, White grabs space."],
        ["Bf5", "Black still brings the bishop out before e6. That's the whole Caro-Kann idea."],
      ] },
      { after: 4, title: "If White plays 3.exd5, the Exchange", line: [
        ["exd5", "White can trade in the center. This is the Exchange Variation."],
        ["cxd5", "Black takes back with the c-pawn and gets a solid, even position."],
      ] },
    ],
    outro: "That's the Caro-Kann: sturdy pawns, and every piece with a good square.",
  },
  {
    id: "scandi", name: "Scandinavian Defense", eco: "B01", group: "e4", side: "b", level: "Beginner",
    blurb: "Hit the e4 pawn on move one and bring the queen out with a plan.",
    intro: "The Scandinavian Defense. Black strikes at the center on the very first move.",
    line: [
      ["e4", "White takes the center."],
      ["d5", "The Scandinavian. Black attacks e4 right away."],
      ["exd5", "White takes the pawn."],
      ["Qxd5", "Black takes back with the queen. She's out early..."],
      ["Nc3", "...so White develops a knight and attacks her at the same time."],
      ["Qa5", "The queen goes to a5. She's safe there, and she pins the c3 knight to the king.", [["a5", "e1"]]],
      ["d4", "White grabs the center."],
      ["Nf6", "Black develops the knight."],
      ["Nf3", "White develops too."],
      ["c6", "c6 gives the queen a way back to c7, and keeps Black solid."],
    ],
    replies: [
      { after: 2, title: "If White plays 2.e5", line: [
        ["e5", "White can skip the capture and push past with e5."],
        ["c5", "Black grabs space on the side. The bishop on c8 stays free."],
      ] },
      { after: 4, title: "If White plays 3.Nf3", line: [
        ["Nf3", "Some players develop the king's knight first."],
        ["Bg4", "Black pins the knight with the bishop and develops comfortably."],
      ] },
    ],
    outro: "That's the Scandinavian: a fast fight for the center, with a queen that knows where to go.",
  },

  // ------------------------------------------------------------------ 1.d4 and others
  {
    id: "qgd", name: "Queen's Gambit Declined", eco: "D53", group: "d4", side: "w", level: "Intermediate",
    blurb: "White offers a pawn to pull Black's center apart.",
    intro: "The Queen's Gambit. It's not really a gambit, because White usually wins the pawn back.",
    line: [
      ["d4", "White opens with the queen's pawn."],
      ["d5", "Black claims the center too."],
      ["c4", "The Queen's Gambit. White offers a side pawn to pull Black's d5 pawn away.", [["c4", "d5"]]],
      ["e6", "Black declines and keeps d5 firmly protected."],
      ["Nc3", "The knight adds more pressure on d5."],
      ["Nf6", "Black defends d5 again."],
      ["Bg5", "The bishop pins the knight that guards d5.", [["g5", "f6"]]],
      ["Be7", "Black breaks the pin by putting the bishop in between."],
      ["e3", "e3 opens a path for White's other bishop."],
      ["O-O", "Black castles to safety."],
      ["Nf3", "White finishes developing. A long, strategic battle is coming."],
    ],
    replies: [
      { after: 3, title: "If Black takes: the Queen's Gambit Accepted", line: [
        ["dxc4", "Black can take the pawn. That's the Queen's Gambit Accepted."],
        ["e3", "White calmly gets ready to take it back with the bishop."],
      ] },
      { after: 3, title: "If Black plays 2...c6, the Slav", line: [
        ["c6", "In the Slav, Black protects d5 with c6 and keeps the bishop free."],
        ["Nf3", "White develops and keeps up the pressure."],
      ] },
    ],
    outro: "That's the Queen's Gambit Declined: classical chess at its best.",
  },
  {
    id: "london", name: "London System", eco: "D02", group: "d4", side: "w", level: "Beginner",
    blurb: "The same easy setup almost every game. Great for building good habits.",
    intro: "The London System. One setup you can play against almost anything.",
    line: [
      ["d4", "White starts with the queen's pawn."],
      ["d5", "Black meets it in the center."],
      ["Bf4", "The London bishop comes out early, before e3 can block it in."],
      ["Nf6", "Black develops."],
      ["e3", "e3 supports d4 and frees the other bishop."],
      ["e6", "Black builds a solid setup."],
      ["Nf3", "The knight develops and controls e5."],
      ["c5", "Black attacks White's center from the side."],
      ["c3", "c3 makes a strong pawn pyramid. Now d4 is rock solid."],
      ["Nc6", "Black adds more pressure on d4."],
      ["Nbd2", "The other knight develops, and keeps c3 free for the pawn."],
      ["Bd6", "Black offers to trade bishops."],
      ["Bg3", "White keeps the bishop. If Black trades, the h-pawn takes back and the h-file opens for the rook."],
    ],
    replies: [
      { after: 1, title: "If Black plays 1...Nf6", line: [
        ["Nf6", "Against knight f6, the plan stays exactly the same."],
        ["Bf4", "Same bishop, same setup. That's the beauty of the London."],
      ] },
      { after: 3, title: "If Black plays 2...c5", line: [
        ["c5", "Black can hit the center right away."],
        ["e3", "White just keeps building the London setup."],
      ] },
    ],
    outro: "That's the London: simple, solid, and easy to play every game.",
  },
  {
    id: "kid", name: "King's Indian Defense", eco: "E92", group: "d4", side: "b", level: "Advanced",
    blurb: "Let White build a big center, then attack it, and later the king.",
    intro: "The King's Indian Defense. A fighting choice for players who love to attack.",
    line: [
      ["d4", "White takes the center."],
      ["Nf6", "Black develops and stops e4 for now."],
      ["c4", "White grabs more space."],
      ["g6", "Black gets ready to put the bishop on the long diagonal."],
      ["Nc3", "White prepares e4."],
      ["Bg7", "The bishop on g7 looks through the whole center.", [["g7", "a1"]]],
      ["e4", "White builds a huge center. Black lets it happen, on purpose."],
      ["d6", "d6 stops e5, and prepares Black's own e5 push."],
      ["Nf3", "White develops."],
      ["O-O", "Black castles, safe behind the bishop."],
      ["Be2", "White gets ready to castle."],
      ["e5", "Now Black strikes the center. Later, f5 will start an attack on White's king.", [["f7", "f5"]]],
    ],
    replies: [
      { after: 8, title: "If White plays 5.f3, the Sämisch", line: [
        ["f3", "The Sämisch. f3 supports e4 and prepares a pawn storm on the kingside."],
        ["O-O", "Black castles and gets ready to hit back in the center."],
      ] },
      { after: 8, title: "If White plays 5.f4, the Four Pawns Attack", line: [
        ["f4", "White grabs as much space as possible."],
        ["O-O", "Black stays calm. A big center can become a big target."],
      ] },
    ],
    outro: "That's the King's Indian: give up the center, then strike back hard.",
  },
  {
    id: "english", name: "English Opening", eco: "A29", group: "other", side: "w", level: "Intermediate",
    blurb: "A Sicilian with an extra move: control d5 from the side.",
    intro: "The English Opening. Flexible, and full of quiet pressure.",
    line: [
      ["c4", "The English Opening. White controls d5 from the side."],
      ["e5", "Black takes the center. It's like a Sicilian with the colors reversed."],
      ["Nc3", "White adds more control over d5."],
      ["Nf6", "Black develops."],
      ["g3", "g3 gets ready to put the bishop on the long diagonal."],
      ["d5", "Black grabs the center right away."],
      ["cxd5", "White trades the side pawn for Black's center pawn."],
      ["Nxd5", "Black takes back with the knight."],
      ["Bg2", "The bishop hits the d5 knight and rakes the whole diagonal.", [["g2", "b7"]]],
      ["Nb6", "The knight steps back. White has quiet, lasting pressure."],
    ],
    replies: [
      { after: 1, title: "If Black plays 1...c5, the Symmetrical", line: [
        ["c5", "Black can copy White. This is the Symmetrical English."],
        ["Nc3", "White develops, and the game stays slow and strategic."],
      ] },
      { after: 3, title: "If Black plays 2...Nc6", line: [
        ["Nc6", "Black can bring out the other knight first."],
        ["g3", "Same plan for White. The bishop goes to g2."],
      ] },
    ],
    outro: "That's the English: patient pressure from the side.",
  },

  // ------------------------------------------------------------------ traps and combinations
  {
    id: "scholar", name: "Scholar's Mate", eco: "C20", group: "traps", side: "w", level: "Beginner", trap: true,
    blurb: "The four-move checkmate everyone falls for once. Learn it so it never happens to you.",
    intro: "Scholar's Mate. Short and sneaky, and worth knowing from both sides.",
    line: [
      ["e4", "White opens with the king's pawn."],
      ["e5", "Black answers normally."],
      ["Bc4", "The bishop aims at f7."],
      ["Nc6", "Black develops, but doesn't watch f7."],
      ["Qh5", "The queen joins in. Now two pieces attack f7, and only the king defends it.", [["h5", "f7"], ["c4", "f7"]]],
      ["Nf6", "Black attacks the queen... and forgets about f7."],
      ["Qxf7#", "Checkmate! The bishop protects the queen, so the king can't take her."],
    ],
    replies: [
      { after: 5, title: "How Black should defend: 3...g6", line: [
        ["g6", "The right defense is g6. It blocks the queen."],
        ["Qf3", "The queen goes for f7 again..."],
        ["Nf6", "...and knight f6 shuts the door for good."],
      ] },
      { after: 5, title: "Another defense: 3...Qe7", line: [
        ["Qe7", "Queen e7 also guards f7 safely."],
        ["Nf3", "White develops. The quick attack didn't work, so the game goes on."],
      ] },
    ],
    outro: "Now you know Scholar's Mate. Use it carefully, and never fall for it yourself.",
  },
  {
    id: "legal", name: "Légal's Mate", eco: "C41", group: "traps", side: "w", level: "Intermediate", trap: true,
    blurb: "Give up your queen on purpose, then checkmate with the minor pieces.",
    intro: "Légal's Mate. A real queen sacrifice, from the 1700s.",
    line: [
      ["e4", "White opens with the king's pawn."],
      ["e5", "Black answers in kind."],
      ["Nf3", "The knight attacks e5."],
      ["d6", "Black defends with a pawn. This is the Philidor Defense."],
      ["Bc4", "The bishop looks at f7."],
      ["Bg4", "Black pins the knight to the queen.", [["g4", "d1"]]],
      ["Nc3", "White develops."],
      ["g6", "A slow move. Black's pieces aren't ready to defend."],
      ["Nxe5", "The trick! White ignores the pin and lets the queen go."],
      ["Bxd1", "Black grabs the queen. That's the mistake."],
      ["Bxf7+", "Check! The king has only one square."],
      ["Ke7", "Forced."],
      ["Nd5#", "Checkmate, with just three small pieces!"],
    ],
    replies: [
      { after: 9, title: "What Black should play: 5...dxe5", line: [
        ["dxe5", "The right move: take the knight, not the queen."],
        ["Qxg4", "White wins the bishop back and is a pawn up, but Black is still in the game."],
      ] },
    ],
    outro: "That's Légal's Mate. Sometimes the queen is worth giving away.",
  },
  {
    id: "friedliver", name: "Fried Liver Attack", eco: "C57", group: "traps", side: "w", level: "Intermediate", trap: true,
    blurb: "A knight sacrifice on f7 drags Black's king into the open.",
    intro: "The Fried Liver Attack. Wild, fun, and very dangerous for Black.",
    line: [
      ["e4", "White opens with the king's pawn."],
      ["e5", "Black answers in kind."],
      ["Nf3", "The knight attacks e5."],
      ["Nc6", "Black defends."],
      ["Bc4", "The bishop aims at f7."],
      ["Nf6", "The Two Knights Defense. Black counterattacks e4."],
      ["Ng5", "The knight jumps in. Now the knight and the bishop both attack f7.", [["g5", "f7"], ["c4", "f7"]]],
      ["d5", "Black blocks the bishop with a pawn."],
      ["exd5", "White takes."],
      ["Nxd5", "Black takes back with the knight. That's risky!"],
      ["Nxf7", "The sacrifice! The knight gives itself up to pull the king out."],
      ["Kxf7", "Black takes, and the king is out in the open."],
      ["Qf3+", "Check! And the queen attacks the knight on d5 too."],
      ["Ke6", "The king has to step forward to keep that knight protected."],
      ["Nc3", "Another piece joins the attack. Black's king is in deep trouble."],
    ],
    replies: [
      { after: 9, title: "The best defense: 5...Na5", line: [
        ["Na5", "The best defense is knight a5. It attacks the bishop."],
        ["Bb5+", "White keeps the bishop with check."],
        ["c6", "Black blocks, and gets fast development for the pawn."],
      ] },
    ],
    outro: "That's the Fried Liver. One knight sacrifice, and the king is running for its life.",
  },
  {
    id: "blackburne", name: "Blackburne Shilling Trap", eco: "C50", group: "traps", side: "b", level: "Intermediate", trap: true,
    blurb: "Leave a pawn hanging as bait, then swing the queen in for mate.",
    intro: "The Blackburne Shilling Trap. First the bait, then the sting.",
    line: [
      ["e4", "White opens with the king's pawn."],
      ["e5", "Black answers in kind."],
      ["Nf3", "The knight attacks e5."],
      ["Nc6", "Black defends."],
      ["Bc4", "The bishop aims at f7."],
      ["Nd4", "Black sets the bait. The pawn on e5 is left hanging."],
      ["Nxe5", "White grabs the pawn. Greedy!"],
      ["Qg5", "The queen attacks the knight and the g2 pawn at the same time.", [["g5", "g2"]]],
      ["Nxf7", "White goes for even more, forking the queen and rook."],
      ["Qxg2", "Now the queen attacks the rook on h1."],
      ["Rf1", "The rook escapes."],
      ["Qxe4+", "Check! And the queen grabs another pawn."],
      ["Be2", "White blocks the check."],
      ["Nf3#", "Smothered mate! The king is boxed in by its own pieces."],
    ],
    replies: [
      { after: 6, title: "What White should play: 4.Nxd4", line: [
        ["Nxd4", "The right reply is to just take the knight."],
        ["exd4", "Black takes back. The game is equal, with no trap and no harm done."],
      ] },
      { after: 6, title: "Or White simply castles", line: [
        ["O-O", "Castling is also good. White ignores the bait."],
        ["Bc5", "Black develops, and the game goes on normally."],
      ] },
    ],
    outro: "That's the Blackburne Shilling Trap. A cheap trick, but a beautiful finish.",
  },
  {
    id: "elephant", name: "Elephant Trap", eco: "D51", group: "traps", side: "b", level: "Advanced", trap: true,
    blurb: "When White grabs the d5 pawn too greedily, Black wins a piece.",
    intro: "The Elephant Trap, hidden inside the Queen's Gambit.",
    line: [
      ["d4", "White opens with the queen's pawn."],
      ["d5", "Black claims the center."],
      ["c4", "The Queen's Gambit."],
      ["e6", "Black declines."],
      ["Nc3", "The knight adds pressure on d5."],
      ["Nf6", "Black defends d5."],
      ["Bg5", "The bishop pins the knight to the queen."],
      ["Nbd7", "This looks like it leaves d5 weak. It's actually a trap."],
      ["cxd5", "White trades pawns."],
      ["exd5", "Black takes back."],
      ["Nxd5", "White grabs the pawn, thinking the f6 knight is pinned."],
      ["Nxd5", "Black ignores the pin and gives up the queen!"],
      ["Bxd8", "White takes the queen..."],
      ["Bb4+", "...but this check wins it right back.", [["b4", "e1"]]],
      ["Qd2", "White has to block with the queen."],
      ["Bxd2+", "Black takes the queen with check."],
      ["Kxd2", "White takes back."],
      ["Kxd8", "Black takes the bishop, and is a whole knight up."],
    ],
    replies: [
      { after: 8, title: "What White should play: 5.e3", line: [
        ["e3", "The safe move is e3. White just develops instead of grabbing."],
        ["c6", "Black supports d5, and the game is normal."],
      ] },
      { after: 8, title: "Or 5.Nf3", line: [
        ["Nf3", "Developing the knight is also good."],
        ["c6", "Black keeps d5 solid."],
      ] },
    ],
    outro: "That's the Elephant Trap. A pin is only a pin if it really works.",
  },
  {
    id: "englund", name: "Englund Gambit Trap", eco: "A40", group: "traps", side: "b", level: "Beginner", trap: true,
    blurb: "A cheeky gambit against 1.d4 with a queen checkmate on the back rank.",
    intro: "The Englund Gambit. It's risky, but it sets a nasty trap.",
    line: [
      ["d4", "White opens with the queen's pawn."],
      ["e5", "The Englund Gambit. Black gives away a pawn."],
      ["dxe5", "White takes."],
      ["Nc6", "Black attacks the pawn on e5."],
      ["Nf3", "White defends it."],
      ["Qe7", "The queen attacks e5 too."],
      ["Bf4", "White defends again."],
      ["Qb4+", "Check! And the queen eyes the pawn on b2.", [["b4", "b2"]]],
      ["Bd2", "White blocks the check."],
      ["Qxb2", "Black grabs the pawn and attacks the rook."],
      ["Bc3", "White attacks the queen."],
      ["Bb4", "Black adds an attacker and offers a trade."],
      ["Qd2", "A natural move, but it's a blunder."],
      ["Bxc3", "Black takes the bishop."],
      ["Qxc3", "White takes back."],
      ["Qc1#", "Checkmate on the back rank!"],
    ],
    replies: [
      { after: 2, title: "If White declines with 2.Nf3", line: [
        ["Nf3", "White can simply decline the gambit."],
        ["e4", "Black pushes and kicks the knight, but that pawn can become a target."],
      ] },
    ],
    outro: "That's the Englund Gambit trap. It only works if White isn't careful.",
  },
];

const OPENING_GROUPS = [
  ["all", "All"], ["e4", "1.e4"], ["d4", "1.d4"], ["other", "Other"], ["traps", "Traps & Combinations"],
];

// How long the narrator talks over a line, in seconds (about 2.6 words a second, plus a pause).
function sayLength(text) { return Math.max(1.6, text.split(" ").length / 2.6 + 0.5); }
const MOVE_ANIM = 0.6;

// Seconds a lesson takes at normal speed.
function openingLength(o) {
  let t = sayLength(o.intro) + sayLength(o.outro);
  o.line.forEach(([, why]) => { t += MOVE_ANIM + sayLength(why); });
  (o.replies || []).forEach((r) => { t += 1.5 + r.line.reduce((s, [, why]) => s + MOVE_ANIM + sayLength(why), 0); });
  return Math.round(t);
}
