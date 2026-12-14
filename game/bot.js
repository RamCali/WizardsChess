// Wizards Chess — bots.
// The stone statue bots are built from a short table below. Bots with a `level` use the
// thinking engine in engine.js at that strength (see WizardEngine.LEVELS).

const BOTS = [
  {
    id: "soldier",
    name: "Foot Soldier",
    title: "Vanguard Pawn",
    group: "Beginner",
    rating: 200,
    // a stout, weathered stone infantryman: kettle helm, notched broadsword, dented round shield
    look: { statue: "soldier" },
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
        "Always the front row, never the glory...",
        "Me? Again? Alright, alright, I'm going!",
        "Another game? My shield still has dents from the last one.",
      ],
      start: ["Me? Again? Alright, alright, I'm going!", "Shield up... sword up... knees shaking. Ready!"],
      opening: ["One step at a time... keep your shield up...", "Why do the pawns always go first? Who decided that?"],
      quiet: ["One step at a time... keep your shield up...", "Always the front row, never the glory...", "Is it my turn? Please don't say it's my turn."],
      capture: ["Take that, you overgrown pebble!", "Ha! Your {piece} didn't see me coming!", "I got one! Somebody write that down!"],
      lost: ["My poor {piece}... I told them to keep their shield up.", "Ow, ow, ow. That {piece} was my friend."],
      lostBig: ["Our QUEEN?! We're doomed. Doomed, I say!"],
      check: ["Check! ...wait, did I do that? I did that!", "Your king's in trouble now!"],
      checked: ["Protect the king! Someone? Anyone?", "Not the king! Hide him, quick!"],
      promote: ["Haha! Look at me now! Who's expendable now?!", "Almost there—just hold together! ...I MADE IT!"],
      youPromote: ["Your pawn made it? Lucky. Mine never do."],
      ahead: ["We're winning? Nobody tell the bishops, they'll take the credit."],
      behind: ["This is why I hate the front row.", "Just hold together... just hold together..."],
      win: ["We won! Front row gets the glory for once!", "Checkmate! Haha! Who's expendable now?!"],
      lose: ["Well... at least I'm stone. I'll be glued back by morning.", "Good game. Can someone else go first next time?"],
      draw: ["A draw. Nobody got smashed. I'll take it!"],
      resign: ["You gave up? Phew. I mean... good game!"],
    },
  },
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

// Ratings climb slowly, in pairs of the same rating. Stronger bots come later.
// [id, name, group, rating, look, chat lines, strength]
// strength: depth, mistakes, careless, carelessFuzz, missCapture, randomMove, hangPiece, seeMate, bookMoves, deep (look at trades to the end)
[
  ["shieldbro", "Shield-Brother", "Beginner", 200,
    { statue: "shieldbro" },
    { hello: ["Shields up, lads! Keep the formation tight!", "Stand firm! Nothing breaks this wall!"],
      start: ["Shields up, lads! Keep the formation tight!"], opening: ["Advancing the line—hold steady!", "Stay close to your brother. Shields touching."],
      quiet: ["Advancing the line—hold steady!", "Stand firm! Nothing breaks this wall!", "Oi, move over, you're on my square."],
      capture: ["Together—strike!", "One thrust, one {piece}. Formation holds!"], lost: ["They broke our {piece}! Close the gap!", "Fill the line! Fill it!"],
      check: ["Together—strike! Check!"], checked: ["Shields round the king!"], promote: ["From the front line to the high command!"],
      win: ["The wall held! Checkmate!"], lose: ["The line broke... good fight, though."], behind: ["Stand firm! Nothing breaks this wall!"] },
    [2, 180, 0.62, 400, 0.58, 0.19, 0.2, 0.38, 2, false]],
  ["gargoyle", "Gargoyle", "Beginner", 300,
    { statue: "gargoyle" },
    { hello: ["Let's see if your brain matches your bravado.", "Oh good, a new victim. Sit, sit."],
      start: ["Let's see if your brain matches your bravado."], quiet: ["Any century now, grandmaster.", "Look at that fork brewing... don't miss it.", "I've watched statues think faster. I AM a statue."],
      capture: ["Ooh, a free {piece}. Did you mean to leave that there, or is this performance art?", "Thank you for the {piece}! So generous."],
      lostBig: ["Ooh, I handed you that on a silver platter, didn't I?"], lost: ["Fine. Keep the {piece}. I wasn't using it.", "Ooh, nicely done. Don't let it go to your head."],
      check: ["Check! Your king looks nervous. Adorable."], checked: ["Check? Rude."], ahead: ["Did you mean to fall this far behind, or is this performance art?"],
      behind: ["Hmph. Beginner's luck. Probably."], win: ["Checkmate! I'll be on the corner of the frame if you need to cry."], lose: ["Hmph. Enjoy it. I'll be mocking you again by morning."] },
    [2, 150, 0.5, 350, 0.45, 0.13, 0.15, 0.5, 3, false]],
  ["charger", "Charger", "Beginner", 300,
    { statue: "charger" },
    { hello: ["(Warhorse neighs) Give us the word! The hooves grow restless!", "Too many walls, not enough open field!"],
      start: ["(Neigh!) Give us the word! The hooves grow restless!"], opening: ["Over their heads and straight into their ranks!"], quiet: ["Too many walls, not enough open field!", "(Hooves paw at the stone) Send us in!"],
      capture: ["For glory and the vanguard—charge!", "Trampled! Your {piece} never stood a chance!"], check: ["Two targets, one leap—choose which one you lose!", "Charge! Check!"],
      lost: ["A fine {piece}... they fell with honor!"], checked: ["To the king! Ride!"], win: ["Victory! (A triumphant neigh)"], lose: ["We charged too far... well fought, rider."] },
    [2, 150, 0.5, 350, 0.45, 0.13, 0.15, 0.5, 3, false]],
  ["bastion", "Siege Bastion", "Beginner", 400,
    { statue: "bastion" },
    { hello: ["Stone... ready.", "Hold... the... line..."],
      start: ["Stone... ready."], opening: ["Path... clear. Advancing."], quiet: ["Hold... the... line...", "Path... clear. Advancing.", "...(grinding stone)..."],
      capture: ["Crush... them... flat.", "{piece}... gone."], castle: ["Wall... locked in place."], check: ["No... escape."], lost: ["{piece}... fell. Bad."],
      checked: ["Protect... king."], win: ["Line... held."], lose: ["Wall... broken. Good... game."] },
    [2, 120, 0.38, 300, 0.32, 0.08, 0.09, 0.65, 4, false]],
  ["templar", "Templar Cleric", "Beginner", 400,
    { statue: "templar" },
    { hello: ["The light reveals their every flaw.", "The light's judgment awaits us all, child. Let us begin."],
      start: ["The light reveals their every flaw."], opening: ["Across the radiant path, I stride."], quiet: ["Hold the diagonals. Let no shadow pass.", "Across the radiant path, I stride.", "The light sees all... even your next move."],
      capture: ["By sacred decree, be broken!", "Your {piece} has been judged!"], check: ["Step aside, and your monarch falls."], lost: ["A martyr's end for our {piece}."],
      checked: ["The light shall shield our king!"], win: ["The light's judgment is final. Checkmate."], lose: ["Even the faithful are humbled. Well played."] },
    [2, 120, 0.38, 300, 0.32, 0.08, 0.09, 0.65, 4, false]],
  ["inquisitor", "Shadow Inquisitor", "Intermediate", 500,
    { statue: "inquisitor" },
    { hello: ["A sacrifice here... a slaughter there...", "Shh... let us play quietly. The shadows are listening."],
      start: ["A sacrifice here... a slaughter there..."], opening: ["Unseen, until it is far too late."], quiet: ["Leave the pawns to push. Strike the heart.", "A sacrifice here... a slaughter there...", "Unseen, until it is far too late."],
      capture: ["You never saw the angle, did you?", "Your {piece} cracks from within..."], check: ["Move, and doom your king. Stay, and perish."], lost: ["Take the {piece}. It was bait... probably."],
      checked: ["Hmm. You found a shadow I missed."], win: ["The heart is struck. Checkmate."], lose: ["Clever... I shall remember this angle."] },
    [2, 90, 0.28, 250, 0.22, 0.05, 0.05, 0.8, 5, false]],
  ["valkyrie", "Valkyrie", "Intermediate", 500,
    { statue: "valkyrie" },
    { hello: ["Point me toward their strongest, and watch them crumble.", "Kneel, or be pulverized. Your choice."],
      start: ["Point me toward their strongest, and watch them crumble."], quiet: ["The whole board bends to my stride.", "Is that all? Send me something worth crushing."],
      capture: ["Dust to dust! Haha!", "Your {piece} is rubble! Haha!"], check: ["Nowhere left to hide."], lost: ["You dare strike my {piece}?!"], lostBig: ["Impossible... I do not fall!"],
      checked: ["You dare threaten my king?"], win: ["A fitting end to a pitiful defense."], lose: ["...You fought well. Do not expect mercy next time."] },
    [2, 90, 0.28, 250, 0.22, 0.05, 0.05, 0.8, 5, false]],
  ["sovereign", "Sovereign", "Intermediate", 600,
    { statue: "sovereign" },
    { hello: ["Speak quickly, tactician. A king does not wait.", "You stand before the crown. Make it worth my time."],
      start: ["Speak quickly, tactician. A king does not wait."], quiet: ["I advance on my own terms.", "A king does not retreat. He merely... repositions."],
      capture: ["Kneel before the crown—or shatter beneath it!"], checked: ["Is this the best defense you can muster, mortal?!"], castle: ["Reinforce the flank—move swiftly!"],
      check: ["Your king trembles before mine."], lost: ["That {piece} failed its sovereign."], win: ["Bow. The crown stands; yours has fallen."], lose: ["...A worthy foe. The crown concedes. This time."] },
    [2, 70, 0.2, 200, 0.14, 0.03, 0.03, 0.9, 6, true]],
  ["automaton", "Runic Automaton", "Intermediate", 600,
    { statue: "automaton" },
    { hello: ["(Deep resonant chime... grinding stone)", "(Ley-lines flicker on. A low hum fills the hall.)"],
      start: ["(Deep resonant chime followed by grinding stone)"], quiet: ["(Heavy rhythmic thuds with a low ley-line hum)", "(Stone plates rotate... and lock)"],
      capture: ["(High-pitched arcane charge... a thunderous crack)"], check: ["(Sharp metallic warning bell)"], lost: ["(A plate cracks... and begins to mend)"], checked: ["(Rapid chiming. Plates shift to guard the king.)"],
      win: ["(Triumphant chord. The ley-lines blaze.)"], lose: ["(Shattered fragments rattle and snap back into alignment)"], undo: ["(Fragments snap back into alignment)"] },
    [2, 70, 0.2, 200, 0.14, 0.03, 0.03, 0.9, 6, true]],
  ["tactician", "Fallen Tactician", "Intermediate", 700,
    { statue: "tactician" },
    { hello: ["Remember: every piece has a purpose, even the ones you must leave behind.", "Ah, a challenger. Let us see what the board teaches us today."],
      start: ["Remember: every piece has a purpose, even the ones you must leave behind."], quiet: ["Clean, disciplined, and right on tempo.", "Careful now! That square is under attack."],
      check: ["Careful now! Your king walks a narrow path."], capture: ["A piece left alone is a piece lost. Remember that."], lost: ["Clean, disciplined, and right on tempo. Well taken."],
      win: ["Checkmate. Every loss holds a lesson. Set the board again."], lose: ["Brilliant! Simply brilliant. Even I couldn't have played it cleaner."], draw: ["Balance. The rarest result of all."] },
    [2, 50, 0.12, 150, 0.08, 0.015, 0.015, 0.97, 7, true]],
].forEach(([id, name, group, rating, look, lines, st]) => {
  const [depth, mistakes, careless, carelessFuzz, missCapture, randomMove, hangPiece, seeMate, bookMoves, deep] = st;
  BOTS.push({
    id, name, group, rating, look,
    depth, mistakes, careless, carelessFuzz, missCapture, randomMove, hangPiece, seeMate, bookMoves, deep,
    book: MAIN_BOOK,
    lines,
  });
});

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
