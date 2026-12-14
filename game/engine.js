// Wizards Chess — the thinking engine used by the stronger bots.
//
// A self-contained chess engine (no other files needed), so both Play Bots and the
// Enchanted Chamber can use it:
//
//   WizardEngine.think(fen, options)  ->  { from: "e2", to: "e4", promotion: "q" | undefined }
//
// options (all optional):
//   timeMs      how long it may think (it stops early once it reaches maxDepth)
//   maxDepth    how many half-moves deep it may look
//   quiesce     keep looking at captures at the end of a line (false = it can walk into recaptures)
//   noise       random "fuzz" in centipawns added to each move's score (makes weaker play)
//   randomMove  chance of just playing any legal move
//   history     FENs of earlier positions in this game, so it can see repetitions
//
// The board is "0x88": square = rank * 16 + file, with rank 0 = the 8th rank (Black's back row).

const WizardEngine = (() => {
  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
  const WHITE = 8, BLACK = 16;
  const TYPE = 7;

  const NAMES = " pnbrqk";
  const MATE = 30000;
  const INF = 32000;

  // ----- Zobrist keys (two 32-bit halves) -----
  let seed = 1070372;
  function rnd() {
    seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
    return seed | 0;
  }
  const ZP1 = new Int32Array(32 * 128), ZP2 = new Int32Array(32 * 128);
  for (let i = 0; i < ZP1.length; i++) { ZP1[i] = rnd(); ZP2[i] = rnd(); }
  const ZC1 = new Int32Array(16), ZC2 = new Int32Array(16);
  for (let i = 0; i < 16; i++) { ZC1[i] = rnd(); ZC2[i] = rnd(); }
  const ZE1 = new Int32Array(128), ZE2 = new Int32Array(128);
  for (let i = 0; i < 128; i++) { ZE1[i] = rnd(); ZE2[i] = rnd(); }
  const ZS1 = rnd(), ZS2 = rnd();

  // ----- Evaluation tables (middlegame / endgame), from White's side, rank 8 first -----
  const MG_VAL = [0, 82, 337, 365, 477, 1025, 0];
  const EG_VAL = [0, 94, 281, 297, 512, 936, 0];
  const PHASE = [0, 0, 1, 1, 2, 4, 0];

  const MG_PST = [
    null,
    [0, 0, 0, 0, 0, 0, 0, 0, 98, 134, 61, 95, 68, 126, 34, -11, -6, 7, 26, 31, 65, 56, 25, -20, -14, 13, 6, 21, 23, 12, 17, -23, -27, -2, -5, 12, 17, 6, 10, -25, -26, -4, -4, -10, 3, 3, 33, -12, -35, -1, -20, -23, -15, 24, 38, -22, 0, 0, 0, 0, 0, 0, 0, 0],
    [-167, -89, -34, -49, 61, -97, -15, -107, -73, -41, 72, 36, 23, 62, 7, -17, -47, 60, 37, 65, 84, 129, 73, 44, -9, 17, 19, 53, 37, 69, 18, 22, -13, 4, 16, 13, 28, 19, 21, -8, -23, -9, 12, 10, 19, 17, 25, -16, -29, -53, -12, -3, -1, 18, -14, -19, -105, -21, -58, -33, -17, -28, -19, -23],
    [-29, 4, -82, -37, -25, -42, 7, -8, -26, 16, -18, -13, 30, 59, 18, -47, -16, 37, 43, 40, 35, 50, 37, -2, -4, 5, 19, 50, 37, 37, 7, -2, -6, 13, 13, 26, 34, 12, 10, 4, 0, 15, 15, 15, 14, 27, 18, 10, 4, 15, 16, 0, 7, 21, 33, 1, -33, -3, -14, -21, -13, -12, -39, -21],
    [32, 42, 32, 51, 63, 9, 31, 43, 27, 32, 58, 62, 80, 67, 26, 44, -5, 19, 26, 36, 17, 45, 61, 16, -24, -11, 7, 26, 24, 35, -8, -20, -36, -26, -12, -1, 9, -7, 6, -23, -45, -25, -16, -17, 3, 0, -5, -33, -44, -16, -20, -9, -1, 11, -6, -71, -19, -13, 1, 17, 16, 7, -37, -26],
    [-28, 0, 29, 12, 59, 44, 43, 45, -24, -39, -5, 1, -16, 57, 28, 54, -13, -17, 7, 8, 29, 56, 47, 57, -27, -27, -16, -16, -1, 17, -2, 1, -9, -26, -9, -10, -2, -4, 3, -3, -14, 2, -11, -2, -5, 2, 14, 5, -35, -8, 11, 2, 8, 15, -3, 1, -1, -18, -9, 10, -15, -25, -31, -50],
    [-65, 23, 16, -15, -56, -34, 2, 13, 29, -1, -20, -7, -8, -4, -38, -29, -9, 24, 2, -16, -20, 6, 22, -22, -17, -20, -12, -27, -30, -25, -14, -36, -49, -1, -27, -39, -46, -44, -33, -51, -14, -14, -22, -46, -44, -30, -15, -27, 1, 7, -8, -64, -43, -16, 9, 8, -15, 36, 12, -54, 8, -28, 24, 14],
  ];
  const EG_PST = [
    null,
    [0, 0, 0, 0, 0, 0, 0, 0, 178, 173, 158, 134, 147, 132, 165, 187, 94, 100, 85, 67, 56, 53, 82, 84, 32, 24, 13, 5, -2, 4, 17, 17, 13, 9, -3, -7, -7, -8, 3, -1, 4, 7, -6, 1, 0, -5, -1, -8, 13, 8, 8, 10, 13, 0, 2, -7, 0, 0, 0, 0, 0, 0, 0, 0],
    [-58, -38, -13, -28, -31, -27, -63, -99, -25, -8, -25, -2, -9, -25, -24, -52, -24, -20, 10, 9, -1, -9, -19, -41, -17, 3, 22, 22, 22, 11, 8, -18, -18, -6, 16, 25, 16, 17, 4, -18, -23, -3, -1, 15, 10, -3, -20, -22, -42, -20, -10, -5, -2, -20, -23, -44, -29, -51, -23, -15, -22, -18, -50, -64],
    [-14, -21, -11, -8, -7, -9, -17, -24, -8, -4, 7, -12, -3, -13, -4, -14, 2, -8, 0, -1, -2, 6, 0, 4, -3, 9, 12, 9, 14, 10, 3, 2, -6, 3, 13, 19, 7, 10, -3, -9, -12, -3, 8, 10, 13, 3, -7, -15, -14, -18, -7, -1, 4, -9, -15, -27, -23, -9, -23, -5, -9, -16, -5, -17],
    [13, 10, 18, 15, 12, 12, 8, 5, 11, 13, 13, 11, -3, 3, 8, 3, 7, 7, 7, 5, 4, -3, -5, -3, 4, 3, 13, 1, 2, 1, -1, 2, 3, 5, 8, 4, -5, -6, -8, -11, -4, 0, -5, -1, -7, -12, -8, -16, -6, -6, 0, 2, -9, -9, -11, -3, -9, 2, 3, -1, -5, -13, 4, -20],
    [-9, 22, 22, 27, 27, 19, 10, 20, -17, 20, 32, 41, 58, 25, 30, 0, -20, 6, 9, 49, 47, 35, 19, 9, 3, 22, 24, 45, 57, 40, 57, 36, -18, 28, 19, 47, 31, 34, 39, 23, -16, -27, 15, 6, 9, 17, 10, 5, -22, -23, -30, -16, -16, -23, -36, -32, -33, -28, -22, -43, -5, -32, -20, -41],
    [-74, -35, -18, -18, -11, 15, 4, -17, -12, 17, 14, 17, 17, 38, 23, 11, 10, 17, 23, 15, 20, 45, 44, 13, -8, 22, 24, 27, 26, 33, 26, 3, -18, -4, 21, 24, 27, 23, 9, -11, -19, -3, 11, 21, 23, 16, 7, -9, -27, -11, 4, 13, 14, 4, -5, -17, -53, -34, -21, -11, -28, -14, -24, -43],
  ];
  // per-piece, per-0x88-square tables for each color: MG[color][piece][sq]
  const MG = { [WHITE]: [], [BLACK]: [] }, EG = { [WHITE]: [], [BLACK]: [] };
  for (let t = 1; t <= 6; t++) {
    MG[WHITE][t] = new Int16Array(128); EG[WHITE][t] = new Int16Array(128);
    MG[BLACK][t] = new Int16Array(128); EG[BLACK][t] = new Int16Array(128);
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
      const sq = r * 16 + f;
      MG[WHITE][t][sq] = MG_VAL[t] + MG_PST[t][r * 8 + f];
      EG[WHITE][t][sq] = EG_VAL[t] + EG_PST[t][r * 8 + f];
      MG[BLACK][t][sq] = MG_VAL[t] + MG_PST[t][(7 - r) * 8 + f];
      EG[BLACK][t][sq] = EG_VAL[t] + EG_PST[t][(7 - r) * 8 + f];
    }
  }
  const PASSED_BONUS = [0, 10, 17, 25, 45, 75, 120, 0]; // by ranks advanced from start
  const SEE_VAL = [0, 100, 320, 330, 500, 900, 20000];

  const N_OFF = [-33, -31, -18, -14, 14, 18, 31, 33];
  const B_OFF = [-17, -15, 15, 17];
  const R_OFF = [-16, -1, 1, 16];
  const K_OFF = [-17, -16, -15, -1, 1, 15, 16, 17];

  // castling bits
  const WK = 1, WQ = 2, BK = 4, BQ = 8;
  const CASTLE_MASK = new Int8Array(128).fill(15);
  CASTLE_MASK[0x74] = 15 & ~(WK | WQ); CASTLE_MASK[0x77] = 15 & ~WK; CASTLE_MASK[0x70] = 15 & ~WQ;
  CASTLE_MASK[0x04] = 15 & ~(BK | BQ); CASTLE_MASK[0x07] = 15 & ~BK; CASTLE_MASK[0x00] = 15 & ~BQ;

  // move = from | to << 7 | promo << 14 | flag << 17   (flag: 1 en passant, 2 castle, 4 double pawn push)
  const F_EP = 1, F_CASTLE = 2, F_DOUBLE = 4;
  const mFrom = (m) => m & 127, mTo = (m) => (m >> 7) & 127, mPromo = (m) => (m >> 14) & 7, mFlag = (m) => (m >> 17) & 7;

  // ----- Position state -----
  const board = new Int8Array(128);
  let side = WHITE, castle = 0, ep = -1, halfmove = 0;
  let key1 = 0, key2 = 0;
  const kingSq = { [WHITE]: 0, [BLACK]: 0 };
  // undo stack
  const MAXPLY = 2048;
  const uCap = new Int8Array(MAXPLY), uCastle = new Int8Array(MAXPLY), uEp = new Int16Array(MAXPLY);
  const uHalf = new Int16Array(MAXPLY), uK1 = new Int32Array(MAXPLY), uK2 = new Int32Array(MAXPLY);
  const histK1 = new Int32Array(MAXPLY), histK2 = new Int32Array(MAXPLY);
  let hply = 0; // positions in histK* (game history + search path)
  let sp = 0;   // undo stack pointer

  function computeKey() {
    let a = 0, b = 0;
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      const p = board[sq];
      if (p) { a ^= ZP1[p * 128 + sq]; b ^= ZP2[p * 128 + sq]; }
    }
    a ^= ZC1[castle]; b ^= ZC2[castle];
    if (ep >= 0) { a ^= ZE1[ep]; b ^= ZE2[ep]; }
    if (side === BLACK) { a ^= ZS1; b ^= ZS2; }
    key1 = a; key2 = b;
  }

  function sqName(sq) { return "abcdefgh"[sq & 7] + (8 - (sq >> 4)); }
  function sqFromName(s) { return (8 - +s[1]) * 16 + (s.charCodeAt(0) - 97); }

  function loadFen(fen) {
    board.fill(0);
    const parts = fen.trim().split(/\s+/);
    let r = 0, f = 0;
    for (const ch of parts[0]) {
      if (ch === "/") { r++; f = 0; continue; }
      if (ch >= "1" && ch <= "8") { f += +ch; continue; }
      const lower = ch.toLowerCase();
      const color = ch === lower ? BLACK : WHITE;
      const t = NAMES.indexOf(lower);
      board[r * 16 + f] = color | t;
      if (t === K) kingSq[color] = r * 16 + f;
      f++;
    }
    side = parts[1] === "b" ? BLACK : WHITE;
    castle = 0;
    const c = parts[2] || "-";
    if (c.includes("K")) castle |= WK;
    if (c.includes("Q")) castle |= WQ;
    if (c.includes("k")) castle |= BK;
    if (c.includes("q")) castle |= BQ;
    ep = parts[3] && parts[3] !== "-" ? sqFromName(parts[3]) : -1;
    halfmove = parts[4] ? +parts[4] : 0;
    computeKey();
  }

  function attacked(sq, by) {
    // pawns
    if (by === WHITE) {
      if (!((sq + 15) & 0x88) && board[sq + 15] === (WHITE | P)) return true;
      if (!((sq + 17) & 0x88) && board[sq + 17] === (WHITE | P)) return true;
    } else {
      if (!((sq - 15) & 0x88) && board[sq - 15] === (BLACK | P)) return true;
      if (!((sq - 17) & 0x88) && board[sq - 17] === (BLACK | P)) return true;
    }
    for (let i = 0; i < 8; i++) {
      const t = sq + N_OFF[i];
      if (!(t & 0x88) && board[t] === (by | N)) return true;
    }
    for (let i = 0; i < 8; i++) {
      const t = sq + K_OFF[i];
      if (!(t & 0x88) && board[t] === (by | K)) return true;
    }
    for (let i = 0; i < 4; i++) {
      const d = B_OFF[i];
      let t = sq + d;
      while (!(t & 0x88)) {
        const p = board[t];
        if (p) { if (p === (by | B) || p === (by | Q)) return true; break; }
        t += d;
      }
    }
    for (let i = 0; i < 4; i++) {
      const d = R_OFF[i];
      let t = sq + d;
      while (!(t & 0x88)) {
        const p = board[t];
        if (p) { if (p === (by | R) || p === (by | Q)) return true; break; }
        t += d;
      }
    }
    return false;
  }

  const inCheck = (color) => attacked(kingSq[color], color ^ 24);

  // Pseudo-legal moves (captures only when capsOnly) into `out`; returns count.
  function genMoves(out, capsOnly) {
    let n = 0;
    const us = side, them = side ^ 24;
    const fwd = us === WHITE ? -16 : 16;
    const startRank = us === WHITE ? 6 : 1;
    const promoRank = us === WHITE ? 0 : 7;
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      const p = board[sq];
      if (!p || (p & us) === 0) continue;
      const t = p & TYPE;
      if (t === P) {
        const one = sq + fwd;
        const toRank = one >> 4;
        // captures
        for (const d of [fwd - 1, fwd + 1]) {
          const to = sq + d;
          if (to & 0x88) continue;
          if (board[to] && (board[to] & them)) {
            if (toRank === promoRank) {
              for (let pr = Q; pr >= N; pr--) out[n++] = sq | (to << 7) | (pr << 14);
            } else out[n++] = sq | (to << 7);
          } else if (to === ep) out[n++] = sq | (to << 7) | (F_EP << 17);
        }
        // pushes
        if (!board[one]) {
          if (toRank === promoRank) {
            for (let pr = Q; pr >= N; pr--) out[n++] = sq | (one << 7) | (pr << 14);
          } else if (!capsOnly) {
            out[n++] = sq | (one << 7);
            if ((sq >> 4) === startRank && !board[one + fwd]) out[n++] = sq | ((one + fwd) << 7) | (F_DOUBLE << 17);
          }
        }
        continue;
      }
      if (t === N || t === K) {
        const offs = t === N ? N_OFF : K_OFF;
        for (let i = 0; i < 8; i++) {
          const to = sq + offs[i];
          if (to & 0x88) continue;
          const q = board[to];
          if (q) { if (q & them) out[n++] = sq | (to << 7); }
          else if (!capsOnly) out[n++] = sq | (to << 7);
        }
        if (t === K && !capsOnly) {
          if (us === WHITE && sq === 0x74) {
            if ((castle & WK) && !board[0x75] && !board[0x76] && board[0x77] === (WHITE | R) &&
                !attacked(0x74, BLACK) && !attacked(0x75, BLACK) && !attacked(0x76, BLACK))
              out[n++] = 0x74 | (0x76 << 7) | (F_CASTLE << 17);
            if ((castle & WQ) && !board[0x73] && !board[0x72] && !board[0x71] && board[0x70] === (WHITE | R) &&
                !attacked(0x74, BLACK) && !attacked(0x73, BLACK) && !attacked(0x72, BLACK))
              out[n++] = 0x74 | (0x72 << 7) | (F_CASTLE << 17);
          } else if (us === BLACK && sq === 0x04) {
            if ((castle & BK) && !board[0x05] && !board[0x06] && board[0x07] === (BLACK | R) &&
                !attacked(0x04, WHITE) && !attacked(0x05, WHITE) && !attacked(0x06, WHITE))
              out[n++] = 0x04 | (0x06 << 7) | (F_CASTLE << 17);
            if ((castle & BQ) && !board[0x03] && !board[0x02] && !board[0x01] && board[0x00] === (BLACK | R) &&
                !attacked(0x04, WHITE) && !attacked(0x03, WHITE) && !attacked(0x02, WHITE))
              out[n++] = 0x04 | (0x02 << 7) | (F_CASTLE << 17);
          }
        }
        continue;
      }
      const dirs = t === B ? B_OFF : t === R ? R_OFF : K_OFF;
      for (let i = 0; i < dirs.length; i++) {
        const d = dirs[i];
        let to = sq + d;
        while (!(to & 0x88)) {
          const q = board[to];
          if (q) { if (q & them) out[n++] = sq | (to << 7); break; }
          if (!capsOnly) out[n++] = sq | (to << 7);
          to += d;
        }
      }
    }
    return n;
  }

  // Make a move. Returns false (and undoes it) if it leaves our king in check.
  function makeMove(m) {
    const from = mFrom(m), to = mTo(m), promo = mPromo(m), flag = mFlag(m);
    const p = board[from];
    const us = side;
    uCap[sp] = board[to]; uCastle[sp] = castle; uEp[sp] = ep; uHalf[sp] = halfmove;
    uK1[sp] = key1; uK2[sp] = key2;
    sp++;

    let k1 = key1, k2 = key2;
    // remove mover
    k1 ^= ZP1[p * 128 + from]; k2 ^= ZP2[p * 128 + from];
    const cap = board[to];
    if (cap) { k1 ^= ZP1[cap * 128 + to]; k2 ^= ZP2[cap * 128 + to]; }
    board[from] = 0;
    const placed = promo ? (us | promo) : p;
    board[to] = placed;
    k1 ^= ZP1[placed * 128 + to]; k2 ^= ZP2[placed * 128 + to];

    if (flag === F_EP) {
      const capSq = to + (us === WHITE ? 16 : -16);
      const cp = board[capSq];
      uCap[sp - 1] = cp; // remember the pawn taken en passant
      board[capSq] = 0;
      k1 ^= ZP1[cp * 128 + capSq]; k2 ^= ZP2[cp * 128 + capSq];
    } else if (flag === F_CASTLE) {
      let rf, rt;
      if (to === from + 2) { rf = from + 3; rt = from + 1; } else { rf = from - 4; rt = from - 1; }
      const rook = board[rf];
      board[rf] = 0; board[rt] = rook;
      k1 ^= ZP1[rook * 128 + rf] ^ ZP1[rook * 128 + rt];
      k2 ^= ZP2[rook * 128 + rf] ^ ZP2[rook * 128 + rt];
    }
    if ((p & TYPE) === K) kingSq[us] = to;

    k1 ^= ZC1[castle]; k2 ^= ZC2[castle];
    castle &= CASTLE_MASK[from] & CASTLE_MASK[to];
    k1 ^= ZC1[castle]; k2 ^= ZC2[castle];
    if (ep >= 0) { k1 ^= ZE1[ep]; k2 ^= ZE2[ep]; }
    ep = flag === F_DOUBLE ? (from + to) >> 1 : -1;
    if (ep >= 0) { k1 ^= ZE1[ep]; k2 ^= ZE2[ep]; }
    halfmove = (cap || (p & TYPE) === P) ? 0 : halfmove + 1;
    side ^= 24;
    k1 ^= ZS1; k2 ^= ZS2;
    key1 = k1; key2 = k2;
    histK1[hply] = k1; histK2[hply] = k2; hply++;

    if (attacked(kingSq[us], side)) { unmakeMove(m); return false; }
    return true;
  }

  function unmakeMove(m) {
    sp--; hply--;
    const from = mFrom(m), to = mTo(m), promo = mPromo(m), flag = mFlag(m);
    side ^= 24;
    const us = side;
    let p = board[to];
    if (promo) p = us | P;
    board[from] = p;
    if (flag === F_EP) {
      board[to] = 0;
      board[to + (us === WHITE ? 16 : -16)] = uCap[sp];
    } else {
      board[to] = uCap[sp];
      if (flag === F_CASTLE) {
        let rf, rt;
        if (to === from + 2) { rf = from + 3; rt = from + 1; } else { rf = from - 4; rt = from - 1; }
        board[rf] = board[rt]; board[rt] = 0;
      }
    }
    if ((p & TYPE) === K) kingSq[us] = from;
    castle = uCastle[sp]; ep = uEp[sp]; halfmove = uHalf[sp];
    key1 = uK1[sp]; key2 = uK2[sp];
  }

  function makeNull() {
    uCap[sp] = 0; uCastle[sp] = castle; uEp[sp] = ep; uHalf[sp] = halfmove; uK1[sp] = key1; uK2[sp] = key2; sp++;
    if (ep >= 0) { key1 ^= ZE1[ep]; key2 ^= ZE2[ep]; }
    ep = -1; side ^= 24; key1 ^= ZS1; key2 ^= ZS2; halfmove++;
    histK1[hply] = key1; histK2[hply] = key2; hply++;
  }
  function unmakeNull() {
    sp--; hply--; side ^= 24;
    castle = uCastle[sp]; ep = uEp[sp]; halfmove = uHalf[sp]; key1 = uK1[sp]; key2 = uK2[sp];
  }

  // ----- Evaluation (from the side to move's point of view) -----
  const pawnFiles = { [WHITE]: new Int8Array(8), [BLACK]: new Int8Array(8) };
  const pawnMost = { [WHITE]: new Int8Array(8), [BLACK]: new Int8Array(8) }; // most advanced rank-from-own-side
  const pawnLeast = { [WHITE]: new Int8Array(8), [BLACK]: new Int8Array(8) };
  function evaluate() {
    let mg = 0, eg = 0, phase = 0;
    let wb = 0, bb = 0;
    const wf = pawnFiles[WHITE], bf = pawnFiles[BLACK];
    wf.fill(0); bf.fill(0);
    const wMost = pawnMost[WHITE], bMost = pawnMost[BLACK];
    const wLeast = pawnLeast[WHITE], bLeast = pawnLeast[BLACK];
    wMost.fill(0); bMost.fill(0); wLeast.fill(9); bLeast.fill(9);
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      const p = board[sq];
      if (!p) continue;
      const t = p & TYPE, c = p & 24;
      phase += PHASE[t];
      const f = sq & 7, adv = c === WHITE ? 7 - (sq >> 4) : (sq >> 4); // ranks from own back row
      if (c === WHITE) {
        mg += MG[WHITE][t][sq]; eg += EG[WHITE][t][sq];
        if (t === B) wb++;
        else if (t === P) { wf[f]++; if (adv > wMost[f]) wMost[f] = adv; if (adv < wLeast[f]) wLeast[f] = adv; }
      } else {
        mg -= MG[BLACK][t][sq]; eg -= EG[BLACK][t][sq];
        if (t === B) bb++;
        else if (t === P) { bf[f]++; if (adv > bMost[f]) bMost[f] = adv; if (adv < bLeast[f]) bLeast[f] = adv; }
      }
    }
    if (wb >= 2) { mg += 30; eg += 50; }
    if (bb >= 2) { mg -= 30; eg -= 50; }

    // pawn structure: doubled, isolated, passed
    for (let f = 0; f < 8; f++) {
      if (wf[f]) {
        if (wf[f] > 1) { mg -= 10 * (wf[f] - 1); eg -= 20 * (wf[f] - 1); }
        if (!(f > 0 && wf[f - 1]) && !(f < 7 && wf[f + 1])) { mg -= 12; eg -= 15; }
        // passed: no black pawn ahead on this or neighbouring files
        const a = wMost[f];
        let passed = true;
        for (let g = Math.max(0, f - 1); g <= Math.min(7, f + 1); g++) {
          if (bf[g] && 7 - bLeast[g] > a) { passed = false; break; }
        }
        if (passed) { mg += PASSED_BONUS[a] >> 1; eg += PASSED_BONUS[a]; }
      }
      if (bf[f]) {
        if (bf[f] > 1) { mg += 10 * (bf[f] - 1); eg += 20 * (bf[f] - 1); }
        if (!(f > 0 && bf[f - 1]) && !(f < 7 && bf[f + 1])) { mg += 12; eg += 15; }
        const a = bMost[f];
        let passed = true;
        for (let g = Math.max(0, f - 1); g <= Math.min(7, f + 1); g++) {
          if (wf[g] && 7 - wLeast[g] > a) { passed = false; break; }
        }
        if (passed) { mg -= PASSED_BONUS[a] >> 1; eg -= PASSED_BONUS[a]; }
      }
    }
    // rooks on open / half-open files, simple king shelter
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      const p = board[sq];
      if ((p & TYPE) !== R) continue;
      const f = sq & 7;
      if (p & WHITE) { if (!wf[f]) { mg += bf[f] ? 10 : 20; eg += 8; } }
      else if (!bf[f]) { mg -= wf[f] ? 10 : 20; eg -= 8; }
    }
    mg += shelter(WHITE) - shelter(BLACK);

    if (phase > 24) phase = 24;
    let score = ((mg * phase + eg * (24 - phase)) / 24) | 0;
    // drive the losing king to the edge in simple endgames
    if (phase <= 6 && Math.abs(score) > 300) {
      const winner = score > 0 ? WHITE : BLACK, loser = winner ^ 24;
      const lk = kingSq[loser], wk = kingSq[winner];
      const lr = lk >> 4, lf = lk & 7;
      const centerDist = Math.max(3 - lr, lr - 4) + Math.max(3 - lf, lf - 4);
      const kingDist = Math.abs((wk >> 4) - lr) + Math.abs((wk & 7) - lf);
      const bonus = centerDist * 10 + (14 - kingDist) * 4;
      score += winner === WHITE ? bonus : -bonus;
    }
    return side === WHITE ? score + 10 : -score + 10; // small bonus for having the move
  }

  function shelter(color) {
    const k = kingSq[color];
    const f = k & 7, r = k >> 4;
    const homeRank = color === WHITE ? 7 : 0;
    if (r !== homeRank && r !== homeRank + (color === WHITE ? -1 : 1)) return 0;
    if (f >= 3 && f <= 4) return -15; // king left in the middle
    const fwd = color === WHITE ? -16 : 16;
    let s = 0;
    for (let df = -1; df <= 1; df++) {
      const ff = f + df;
      if (ff < 0 || ff > 7) continue;
      const one = k + df + fwd, two = one + fwd;
      if (!(one & 0x88) && board[one] === (color | P)) s += 12;
      else if (!(two & 0x88) && board[two] === (color | P)) s += 6;
      else s -= 12;
    }
    return s;
  }

  // ----- Transposition table -----
  const TT_SIZE = 1 << 18, TT_MASK = TT_SIZE - 1;
  const ttK1 = new Int32Array(TT_SIZE), ttK2 = new Int32Array(TT_SIZE);
  const ttMove = new Int32Array(TT_SIZE), ttScore = new Int16Array(TT_SIZE);
  const ttDepth = new Int8Array(TT_SIZE), ttFlag = new Int8Array(TT_SIZE);
  const T_EXACT = 1, T_LOWER = 2, T_UPPER = 3;

  // ----- Search -----
  const MAX_PLY = 64;
  const moveBuf = []; const scoreBuf = [];
  for (let i = 0; i < MAX_PLY + 16; i++) { moveBuf.push(new Int32Array(256)); scoreBuf.push(new Int32Array(256)); }
  const killer1 = new Int32Array(MAX_PLY + 16), killer2 = new Int32Array(MAX_PLY + 16);
  const histTable = new Int32Array(32 * 128);

  let nodes = 0, stopTime = 0, stopped = false, rootHply = 0, useQuiesce = true;

  function isRepetition() {
    // the same position, same side to move, since the last irreversible move
    const lim = Math.max(0, hply - 1 - halfmove);
    for (let i = hply - 3; i >= lim; i -= 2) {
      if (histK1[i] === key1 && histK2[i] === key2) return true;
    }
    return false;
  }

  function scoreMoves(moves, scores, n, ttm, ply) {
    for (let i = 0; i < n; i++) {
      const m = moves[i];
      if (m === ttm) { scores[i] = 2000000; continue; }
      const to = mTo(m);
      const victim = mFlag(m) === F_EP ? P : board[to] & TYPE;
      const promo = mPromo(m);
      if (victim || promo) {
        scores[i] = 1000000 + SEE_VAL[victim] * 10 - SEE_VAL[board[mFrom(m)] & TYPE] / 10 + (promo === Q ? 900 : 0);
      } else if (m === killer1[ply]) scores[i] = 900000;
      else if (m === killer2[ply]) scores[i] = 800000;
      else scores[i] = histTable[board[mFrom(m)] * 128 + to];
    }
  }
  function pickNext(moves, scores, i, n) {
    let best = i;
    for (let j = i + 1; j < n; j++) if (scores[j] > scores[best]) best = j;
    if (best !== i) {
      const m = moves[i]; moves[i] = moves[best]; moves[best] = m;
      const s = scores[i]; scores[i] = scores[best]; scores[best] = s;
    }
    return moves[i];
  }

  function checkTime() {
    if ((nodes & 2047) === 0 && Date.now() > stopTime) stopped = true;
  }

  function quiesce(alpha, beta, ply) {
    nodes++; checkTime();
    if (stopped) return 0;
    const stand = evaluate();
    if (ply >= MAX_PLY) return stand;
    if (stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    const moves = moveBuf[ply], scores = scoreBuf[ply];
    const n = genMoves(moves, true);
    scoreMoves(moves, scores, n, 0, ply);
    for (let i = 0; i < n; i++) {
      const m = pickNext(moves, scores, i, n);
      // skip captures that can't possibly raise alpha
      const victim = mFlag(m) === F_EP ? P : board[mTo(m)] & TYPE;
      if (!mPromo(m) && stand + SEE_VAL[victim] + 200 < alpha) continue;
      if (!makeMove(m)) continue;
      const v = -quiesce(-beta, -alpha, ply + 1);
      unmakeMove(m);
      if (stopped) return 0;
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }

  function hasPieces(color) {
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      const p = board[sq];
      if (p && (p & color) && (p & TYPE) !== P && (p & TYPE) !== K) return true;
    }
    return false;
  }

  function search(depth, alpha, beta, ply, allowNull) {
    if (ply > 0) {
      if (halfmove >= 100 || isRepetition()) return 0;
    }
    const check = inCheck(side);
    if (check) depth++;
    if (depth <= 0) return useQuiesce ? quiesce(alpha, beta, ply) : evaluate();
    nodes++; checkTime();
    if (stopped) return 0;
    if (ply >= MAX_PLY) return evaluate();

    const isPV = beta - alpha > 1;
    // transposition table
    const idx = key1 & TT_MASK;
    let ttm = 0;
    if (ttK1[idx] === key1 && ttK2[idx] === key2) {
      ttm = ttMove[idx];
      if (ply > 0 && ttDepth[idx] >= depth && !isPV) {
        let s = ttScore[idx];
        if (s > MATE - 200) s -= ply; else if (s < -MATE + 200) s += ply;
        const fl = ttFlag[idx];
        if (fl === T_EXACT || (fl === T_LOWER && s >= beta) || (fl === T_UPPER && s <= alpha)) return s;
      }
    }

    // null move: if passing still beats beta, this line is good enough
    if (allowNull && !check && !isPV && depth >= 3 && hasPieces(side) && evaluate() >= beta) {
      makeNull();
      const v = -search(depth - 3, -beta, -beta + 1, ply + 1, false);
      unmakeNull();
      if (stopped) return 0;
      if (v >= beta && v < MATE - 200) return beta;
    }

    const moves = moveBuf[ply], scores = scoreBuf[ply];
    const n = genMoves(moves, false);
    scoreMoves(moves, scores, n, ttm, ply);
    let legal = 0, best = -INF, bestMove = 0;
    const origAlpha = alpha;
    for (let i = 0; i < n; i++) {
      const m = pickNext(moves, scores, i, n);
      const capture = board[mTo(m)] || mFlag(m) === F_EP || mPromo(m);
      if (!makeMove(m)) continue;
      legal++;
      let v;
      if (legal === 1) {
        v = -search(depth - 1, -beta, -alpha, ply + 1, true);
      } else {
        // late quiet moves get a shallower look first
        let r = 0;
        if (depth >= 3 && legal > 3 && !capture && !check && m !== killer1[ply] && m !== killer2[ply] && !inCheck(side)) {
          r = legal > 8 ? 2 : 1;
        }
        v = -search(depth - 1 - r, -alpha - 1, -alpha, ply + 1, true);
        if (v > alpha && r) v = -search(depth - 1, -alpha - 1, -alpha, ply + 1, true);
        if (v > alpha && v < beta) v = -search(depth - 1, -beta, -alpha, ply + 1, true);
      }
      unmakeMove(m);
      if (stopped) return 0;
      if (v > best) { best = v; bestMove = m; }
      if (v > alpha) {
        alpha = v;
        if (v >= beta) {
          if (!capture) {
            if (killer1[ply] !== m) { killer2[ply] = killer1[ply]; killer1[ply] = m; }
            histTable[board[mFrom(m)] * 128 + mTo(m)] += depth * depth;
          }
          break;
        }
      }
    }
    if (legal === 0) return check ? -MATE + ply : 0;

    let s = best;
    if (s > MATE - 200) s += ply; else if (s < -MATE + 200) s -= ply;
    ttK1[idx] = key1; ttK2[idx] = key2; ttMove[idx] = bestMove; ttScore[idx] = s; ttDepth[idx] = depth;
    ttFlag[idx] = best >= beta ? T_LOWER : best > origAlpha ? T_EXACT : T_UPPER;
    return best;
  }

  function legalMoves() {
    const buf = new Int32Array(256);
    const n = genMoves(buf, false);
    const out = [];
    for (let i = 0; i < n; i++) {
      if (makeMove(buf[i])) { unmakeMove(buf[i]); out.push(buf[i]); }
    }
    return out;
  }

  function toResult(m) {
    const promo = mPromo(m);
    return { from: sqName(mFrom(m)), to: sqName(mTo(m)), promotion: promo ? NAMES[promo] : undefined };
  }

  // Set up the position and the game's earlier positions (for repetition).
  function setup(fen, history) {
    hply = 0; sp = 0;
    if (history) {
      for (const h of history) {
        loadFen(h);
        histK1[hply] = key1; histK2[hply] = key2; hply++;
        if (hply > MAXPLY - 200) break;
      }
    }
    loadFen(fen);
    histK1[hply] = key1; histK2[hply] = key2; hply++;
    rootHply = hply;
  }

  function think(fen, opts = {}) {
    const timeMs = opts.timeMs ?? 1500;
    const maxDepth = Math.min(opts.maxDepth ?? 40, MAX_PLY - 4);
    const noise = opts.noise ?? 0;
    useQuiesce = opts.quiesce !== false;
    setup(fen, opts.history);

    const root = legalMoves();
    if (!root.length) return null;
    if (opts.randomMove && Math.random() < opts.randomMove) return toResult(root[Math.floor(Math.random() * root.length)]);
    if (root.length === 1) return toResult(root[0]);

    nodes = 0; stopped = false;
    stopTime = Date.now() + timeMs;
    killer1.fill(0); killer2.fill(0); histTable.fill(0);

    if (noise > 0) {
      // Weaker play: score every move with an open window, add fuzz, take the best.
      // Mates are never fuzzed away, so a mate in one is still found.
      let best = root[0], bestScore = -Infinity;
      const scored = [];
      for (let d = 1; d <= maxDepth; d++) {
        const round = [];
        for (const m of root) {
          makeMove(m);
          const v = -search(d - 1, -INF, INF, 1, true);
          unmakeMove(m);
          if (stopped) break;
          round.push([m, v]);
        }
        if (stopped) break;
        scored.length = 0; scored.push(...round);
      }
      for (const [m, v] of scored) {
        const s = Math.abs(v) > MATE - 200 ? v : v + (Math.random() * 2 - 1) * noise;
        if (s > bestScore) { bestScore = s; best = m; }
      }
      return toResult(best);
    }

    // Full strength: iterative deepening, keep the best move of the last finished depth.
    let bestMove = root[0];
    const rootScores = new Map();
    for (let d = 1; d <= maxDepth; d++) {
      let alpha = -INF, beta = INF, iterBest = 0, iterScore = -INF;
      // search last iteration's best move first
      const order = root.slice().sort((a, b) => (b === bestMove) - (a === bestMove) || (rootScores.get(b) ?? -INF) - (rootScores.get(a) ?? -INF));
      for (let i = 0; i < order.length; i++) {
        const m = order[i];
        makeMove(m);
        let v;
        if (i === 0) v = -search(d - 1, -beta, -alpha, 1, true);
        else {
          v = -search(d - 1, -alpha - 1, -alpha, 1, true);
          if (!stopped && v > alpha) v = -search(d - 1, -beta, -alpha, 1, true);
        }
        unmakeMove(m);
        if (stopped) break;
        rootScores.set(m, v);
        if (v > iterScore) { iterScore = v; iterBest = m; }
        if (v > alpha) alpha = v;
      }
      if (stopped) {
        // a partly finished depth still counts if it already found something better
        if (iterBest && iterScore > (rootScores.get(bestMove) ?? -INF) && iterBest !== bestMove) bestMove = iterBest;
        break;
      }
      bestMove = iterBest;
      lastInfo = { depth: d, score: iterScore, nodes };
      if (iterScore > MATE - 200) break; // found a forced mate
      // don't start a new depth we likely can't finish
      if (Date.now() > stopTime - timeMs * 0.45) break;
    }
    return toResult(bestMove);
  }

  let lastInfo = null;

  // Count leaf positions (for testing move generation).
  function perft(fen, depth) {
    setup(fen);
    const go = (d) => {
      if (d === 0) return 1;
      const buf = new Int32Array(256);
      const n = genMoves(buf, false);
      let c = 0;
      for (let i = 0; i < n; i++) {
        if (!makeMove(buf[i])) continue;
        c += go(d - 1);
        unmakeMove(buf[i]);
      }
      return c;
    };
    return go(depth);
  }

  // Strength levels by rough rating. Lower levels look less far ahead, add fuzz to
  // their judgement and now and then play a random move.
  const LEVELS = {
    200: { maxDepth: 1, quiesce: false, noise: 250, randomMove: 0.2 },
    400: { maxDepth: 1, quiesce: false, noise: 200, randomMove: 0.15 },
    600: { maxDepth: 2, quiesce: false, noise: 150, randomMove: 0.08 },
    800: { maxDepth: 2, quiesce: true, noise: 100, randomMove: 0.04 },
    1000: { maxDepth: 3, quiesce: true, noise: 70, randomMove: 0.02 },
    1900: { maxDepth: 40, timeMs: 1200 },
  };

  return { think, perft, info: () => lastInfo, LEVELS };
})();

if (typeof module !== "undefined") module.exports = WizardEngine;
