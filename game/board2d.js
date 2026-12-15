// Wizards Chess — a flat 2D board with classic pieces.
// It answers the same calls as Board3D (setPosition, animateMove, setSelection, ...),
// so a page can use either one. 3D-only calls (awaken, marchHome, setGraphics...) do nothing here.

class Board2D {
  constructor(container) {
    this.container = container;
    this.orientation = "w";
    this.topView = false;
    this.pieces = {};          // square -> { type, color, el }
    this._last = []; this._select = null; this._legal = []; this._check = null;
    this._arrows = []; this._marks = new Set(); this._hint = null;
    this.badgeSquare = null;

    container.classList.add("b2d-stage");
    document.body.classList.add("board-2d");
    this.el = document.createElement("div");
    this.el.className = "b2d";
    this.el.innerHTML = `<div class="b2d-squares"></div><div class="b2d-hl"></div><div class="b2d-coords"></div>
      <div class="b2d-pieces"></div><svg class="b2d-marks" viewBox="0 0 8 8"></svg><div class="b2d-badge"></div>`;
    container.appendChild(this.el);
    this.$sq = this.el.querySelector(".b2d-squares");
    this.$hl = this.el.querySelector(".b2d-hl");
    this.$coords = this.el.querySelector(".b2d-coords");
    this.$pieces = this.el.querySelector(".b2d-pieces");
    this.$marks = this.el.querySelector(".b2d-marks");
    this.$badge = this.el.querySelector(".b2d-badge");
    Board2D.injectStyle();
    this.applyTheme();
    this._drawSquares();
    this._fit();
    new ResizeObserver(() => this._fit()).observe(container);
    this._initInput();
  }

  // ------------------------------------------------------------ geometry
  _xy(sq) {
    const f = sq.charCodeAt(0) - 97, r = Number(sq[1]) - 1;
    return this.orientation === "w" ? { x: f, y: 7 - r } : { x: 7 - f, y: r };
  }
  _sqAt(x, y) {
    if (x < 0 || x > 7 || y < 0 || y > 7) return null;
    const f = this.orientation === "w" ? x : 7 - x, r = this.orientation === "w" ? 7 - y : y;
    return String.fromCharCode(97 + f) + (r + 1);
  }
  _place(el, sq) { const { x, y } = this._xy(sq); el.style.transform = `translate(${x * 100}%, ${y * 100}%)`; }
  _fit() {
    const cs = getComputedStyle(this.container);
    const w = this.container.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = this.container.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const size = Math.floor(Math.min(w * 0.92, h * 0.9) / 8) * 8;
    this.el.style.width = this.el.style.height = Math.max(160, size) + "px";
  }

  _drawSquares() {
    let sq = "", co = "";
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const s = this._sqAt(x, y), dark = (s.charCodeAt(0) - 97 + Number(s[1])) % 2 === 0;
      sq += `<i class="${dark ? "d" : "l"}"></i>`;
      if (y === 7) co += `<span class="file ${dark ? "on-d" : "on-l"}" style="left:${x * 12.5}%">${s[0]}</span>`;
      if (x === 0) co += `<span class="rank ${dark ? "on-d" : "on-l"}" style="top:${y * 12.5}%">${s[1]}</span>`;
    }
    this.$sq.innerHTML = sq;
    this.$coords.innerHTML = co;
  }

  // ------------------------------------------------------------ pieces
  _newPiece(type, color, sq) {
    const el = document.createElement("div");
    el.className = "b2d-pc";
    el.style.backgroundImage = `url("${Board2D.pieceURL(color, type, this.pieceSet)}")`;
    this._place(el, sq);
    this.$pieces.appendChild(el);
    return { type, color, el };
  }
  setPosition(chess) {
    this.$pieces.innerHTML = "";
    this.pieces = {};
    this.clearBadge();
    chess.board().forEach((row, r) => row.forEach((p, f) => {
      if (!p) return;
      const sq = String.fromCharCode(97 + f) + (8 - r);
      this.pieces[sq] = this._newPiece(p.type, p.color, sq);
    }));
  }
  _slide(p, sq, ms = 170) {
    p.el.style.transition = `transform ${ms}ms ease`;
    p.el.style.zIndex = 3;
    this._place(p.el, sq);
    return new Promise((res) => setTimeout(() => { p.el.style.transition = ""; p.el.style.zIndex = ""; res(); }, ms + 10));
  }
  _remove(sq) { const p = this.pieces[sq]; if (p) { p.el.remove(); delete this.pieces[sq]; } }
  _setType(p, type) { p.type = type; p.el.style.backgroundImage = `url("${Board2D.pieceURL(p.color, type, this.pieceSet)}")`; }

  async animateMove(m) {
    const p = this.pieces[m.from];
    if (!p) return;
    if (this.badgeSquare === m.to || this.badgeSquare === m.from) this.clearBadge();
    const capSq = m.flags.includes("e") ? m.to[0] + m.from[1] : m.to;
    delete this.pieces[m.from];
    const slides = [this._slide(p, m.to)];
    if (m.flags.includes("k") || m.flags.includes("q")) {
      const r = m.from[1], [rf, rt] = m.flags.includes("k") ? ["h" + r, "f" + r] : ["a" + r, "d" + r];
      const rook = this.pieces[rf];
      if (rook) { delete this.pieces[rf]; this.pieces[rt] = rook; slides.push(this._slide(rook, rt)); }
    }
    await Promise.all(slides);
    if (m.captured) { this._remove(capSq); if (this.onImpact) this.onImpact(m); }
    if (m.promotion) this._setType(p, m.promotion);
    this.pieces[m.to] = p;
  }
  async animateUndo(m) {
    const p = this.pieces[m.to];
    if (!p) return;
    this.clearBadge();
    delete this.pieces[m.to];
    if (m.promotion) this._setType(p, "p");
    const slides = [this._slide(p, m.from)];
    if (m.flags.includes("k") || m.flags.includes("q")) {
      const r = m.from[1], [rf, rt] = m.flags.includes("k") ? ["h" + r, "f" + r] : ["a" + r, "d" + r];
      const rook = this.pieces[rt];
      if (rook) { delete this.pieces[rt]; this.pieces[rf] = rook; slides.push(this._slide(rook, rf)); }
    }
    await Promise.all(slides);
    this.pieces[m.from] = p;
    if (m.captured) {
      const capSq = m.flags.includes("e") ? m.to[0] + m.from[1] : m.to;
      this.pieces[capSq] = this._newPiece(m.captured, m.color === "w" ? "b" : "w", capSq);
    }
  }
  snapBack(sq) {
    const p = this.pieces[sq];
    return p ? this._slide(p, sq, 120) : Promise.resolve();
  }

  // ------------------------------------------------------------ highlights
  setLastMove(from, to) { this._last = from ? [from, to] : []; this._redrawHighlights(); }
  setSelection(sq, legal = []) { this._select = sq; this._legal = legal; this._redrawHighlights(); }
  setCheck(sq) { this._check = sq; this._redrawHighlights(); }
  _redrawHighlights() {
    let h = "";
    const at = (sq, cls) => { const { x, y } = this._xy(sq); h += `<i class="${cls}" style="left:${x * 12.5}%;top:${y * 12.5}%"></i>`; };
    this._last.forEach((s) => at(s, "last"));
    if (this._select) at(this._select, "sel");
    if (this._check) at(this._check, "check");
    this._marks.forEach((s) => at(s, "mark"));
    this._legal.forEach((m) => at(m.to, m.capture ? "cap" : "dot"));
    this.$hl.innerHTML = h;
  }

  // ------------------------------------------------------------ arrows and marks (right click)
  toggleMark(sq) { this._marks.has(sq) ? this._marks.delete(sq) : this._marks.add(sq); this._redrawHighlights(); }
  toggleArrow(from, to) {
    const i = this._arrows.findIndex(([a, b]) => a === from && b === to);
    i >= 0 ? this._arrows.splice(i, 1) : this._arrows.push([from, to]);
    this._redrawMarks();
  }
  showHint(from, to) { this._hint = [from, to]; this._redrawMarks(); }
  clearMarks() { this._arrows = []; this._hint = null; this._marks.clear(); this._redrawMarks(); this._redrawHighlights(); }
  _redrawMarks() {
    const arrow = ([a, b], cls) => {
      const A = this._xy(a), B = this._xy(b);
      const x1 = A.x + 0.5, y1 = A.y + 0.5, x2 = B.x + 0.5, y2 = B.y + 0.5;
      const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      const ex = x2 - ux * 0.38, ey = y2 - uy * 0.38;      // shaft ends where the head starts
      const hx = x2 - ux * 0.1, hy = y2 - uy * 0.1;
      const px = -uy * 0.25, py = ux * 0.25;
      return `<g class="${cls}"><line x1="${x1 + ux * 0.2}" y1="${y1 + uy * 0.2}" x2="${ex}" y2="${ey}"/>
        <polygon points="${hx},${hy} ${ex + px},${ey + py} ${ex - px},${ey - py}"/></g>`;
    };
    this.$marks.innerHTML = this._arrows.map((a) => arrow(a, "arw")).join("") + (this._hint ? arrow(this._hint, "arw hint") : "");
  }

  // ------------------------------------------------------------ move badges (Best, Blunder...)
  showBadge(sq, kind) {
    this.clearBadge();
    if (!window.Board3D || !Board3D.BADGES[kind] || !this.pieces[sq]) return;
    const { x, y } = this._xy(sq);
    this.$badge.innerHTML = `<img src="${Board3D.badgeCanvas(kind).toDataURL()}" style="left:${(x + 0.68) * 12.5}%;top:${(y - 0.18) * 12.5}%">`;
    this.badgeSquare = sq;
  }
  clearBadge() { this.$badge.innerHTML = ""; this.badgeSquare = null; }

  // ------------------------------------------------------------ view
  setOrientation(color, instant) {
    this.orientation = color;
    this._drawSquares();
    Object.entries(this.pieces).forEach(([sq, p]) => this._place(p.el, sq));
    this._redrawHighlights(); this._redrawMarks();
    if (this.badgeSquare) this.clearBadge();
    return Promise.resolve();
  }
  setCoords(on) { this.$coords.style.display = on ? "" : "none"; }
  setTopView(on) { this.topView = on; }
  setGraphics() {}
  setPieceStyle() {}
  enableArcane() {}
  awaken() {}
  shake() {}
  marchHome() { return Promise.resolve(); }
  kingFalls(sq) { const p = this.pieces[sq]; if (p) { p.el.style.transition = "transform 0.5s"; p.el.classList.add("fallen"); } }

  // ------------------------------------------------------------ mouse
  _evSq(e) {
    const r = this.el.getBoundingClientRect();
    return this._sqAt(Math.floor(((e.clientX - r.left) / r.width) * 8), Math.floor(((e.clientY - r.top) / r.height) * 8));
  }
  _initInput() {
    const el = this.el;
    let down = null, drag = null, rdown = null;
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    el.addEventListener("pointerdown", (e) => {
      if (e.button === 2) { rdown = this._evSq(e); return; }
      if (e.button !== 0) return;
      e.preventDefault();
      const sq = this._evSq(e);
      down = { x: e.clientX, y: e.clientY, sq };
      if (sq && this.pieces[sq] && this.canDrag && this.canDrag(sq)) drag = { sq, p: this.pieces[sq], started: false };
    });
    window.addEventListener("pointermove", (e) => {
      if (!down) {
        const sq = this._evSq(e);
        el.style.cursor = sq && this.canDrag && this.canDrag(sq) ? "grab" : sq && this.isClickable && this.isClickable(sq) ? "pointer" : "";
        return;
      }
      if (!drag) return;
      if (!drag.started && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4) {
        drag.started = true;
        drag.p.el.classList.add("dragging");
        if (this.onDragStart) this.onDragStart(drag.sq);
      }
      if (drag.started) {
        const r = el.getBoundingClientRect(), s = r.width / 8;
        drag.p.el.style.transform = `translate(${e.clientX - r.left - s / 2}px, ${e.clientY - r.top - s / 2}px)`;
      }
    });
    window.addEventListener("pointerup", (e) => {
      if (e.button === 2) {
        const sq = rdown && this._evSq(e);
        if (rdown && sq) sq === rdown ? this.toggleMark(sq) : this.toggleArrow(rdown, sq);
        rdown = null;
        return;
      }
      if (!down) return;
      const d = down, g = drag;
      down = null; drag = null;
      if (g && g.started) {
        g.p.el.classList.remove("dragging");
        const to = this._evSq(e);
        if (this.pieces[g.sq] === g.p) this._place(g.p.el, g.sq);   // back to its square until the move is made
        if (this.onDrop) this.onDrop(g.sq, to && to !== g.sq ? to : null);
        return;
      }
      if (this.isIdle && this.isIdle() && this.onIdleClick) { this.onIdleClick(); return; }
      this.clearMarks();
      if (d.sq && this.onSquareClick) this.onSquareClick(d.sq);
    });
  }

  // ------------------------------------------------------------ looks (chosen in Spellbook → Board Themes / Piece Skins)
  // board: light square, dark square, optional texture on top
  static get THEMES() {
    const grain = "repeating-linear-gradient(94deg, rgba(0,0,0,.06) 0 2px, transparent 2px 7px, rgba(255,255,255,.05) 7px 9px, transparent 9px 15px)";
    const veins = "linear-gradient(135deg, transparent 40%, rgba(0,0,0,.07) 45%, transparent 52%), linear-gradient(60deg, transparent 60%, rgba(255,255,255,.12) 64%, transparent 70%)";
    return {
      green:      { name: "Green",      l: "#ebecd0", d: "#779556" },
      brown:      { name: "Brown",      l: "#f0d9b5", d: "#b58863" },
      blue:       { name: "Blue",       l: "#dee3e6", d: "#8ca2ad" },
      ocean:      { name: "Ocean",      l: "#d6e4ef", d: "#4f7da3" },
      purple:     { name: "Purple",     l: "#efeaf6", d: "#8877b7" },
      gray:       { name: "Stone",      l: "#e2e2e2", d: "#8b8b8b" },
      ice:        { name: "Ice",        l: "#eef6fb", d: "#a9cbe0" },
      coral:      { name: "Coral",      l: "#f6e6dc", d: "#d98b6e" },
      sand:       { name: "Sand",       l: "#f4e8c8", d: "#c9a86a" },
      pink:       { name: "Bubblegum",  l: "#fbe9f1", d: "#e39ab9" },
      night:      { name: "Night",      l: "#8a93a8", d: "#3d4558" },
      tournament: { name: "Tournament", l: "#f2f2ea", d: "#5a7d5f" },
      walnut:     { name: "Walnut",     l: "#e2c08d", d: "#8a5a32", tex: grain },
      maple:      { name: "Maple",      l: "#f3dfb6", d: "#c08a52", tex: grain },
      marble:     { name: "Marble",     l: "#efeee9", d: "#9aa0a6", tex: veins },
      obsidian:   { name: "Obsidian",   l: "#6c6f7f", d: "#25262e", tex: veins },
    };
  }
  // pieces: fill / outline / inner lines for each side, plus optional shading
  static get PIECE_SETS() {
    return {
      classic: { name: "Classic", w: ["#ffffff", "#111", "#111"], b: ["#1e1e1e", "#111", "#e8e8e8"] },
      soft:    { name: "Soft",    w: ["#ffffff", "#2b2b2b", "#2b2b2b"], b: ["#3b3b3b", "#111", "#d6d6d6"], shade: true, width: 1.2 },
      wood:    { name: "Wood",    w: ["#f1d7a6", "#5a3a1a", "#5a3a1a"], b: ["#6b3f1f", "#2a160a", "#e6c48f"], shade: true },
      marble:  { name: "Marble",  w: ["#f6f3ec", "#4a4a4a", "#7a7a7a"], b: ["#3a3a44", "#121217", "#b9b9c8"], shade: true },
      royal:   { name: "Royal",   w: ["#f6e3a1", "#6b4a12", "#6b4a12"], b: ["#8a2c2c", "#2a0c0c", "#f1cf7a"], shade: true },
      frost:   { name: "Frost",   w: ["#f2fbff", "#3b6f8f", "#3b6f8f"], b: ["#1f3f5e", "#0a1826", "#bfe6ff"], shade: true },
      ink:     { name: "Ink",     w: ["#ffffff", "#111", "#111"], b: ["#111111", "#111", "#ffffff"], width: 2.2 },
      neon:    { name: "Neon",    w: ["#0e1020", "#38e8ff", "#38e8ff"], b: ["#16081c", "#ff4fd8", "#ff4fd8"], width: 1.8 },
    };
  }
  static get look() {
    const T = Board2D.THEMES, P = Board2D.PIECE_SETS;
    const t = localStorage.getItem("wc.board2d.theme"), p = localStorage.getItem("wc.board2d.pieces");
    return { theme: T[t] ? t : "green", pieces: P[p] ? p : "classic" };
  }
  applyTheme(theme = Board2D.look.theme, pieces = Board2D.look.pieces) {
    const t = Board2D.THEMES[theme];
    this.el.style.setProperty("--sq-l", t.l);
    this.el.style.setProperty("--sq-d", t.d);
    this.el.style.setProperty("--sq-tex", t.tex || "none");
    this.pieceSet = pieces;
    Object.values(this.pieces).forEach((p) => { p.el.style.backgroundImage = `url("${Board2D.pieceURL(p.color, p.type, pieces)}")`; });
  }

  // ------------------------------------------------------------ piece art (drawn here, 45x45)
  static pieceSVG(color, type, set = "classic") {
    const P = Board2D.PIECE_SETS[set] || Board2D.PIECE_SETS.classic;
    const [base0, line, detail] = P[color];
    const width = P.width || 1.5;
    const gid = `g${color}${type}`;
    const fill = P.shade ? `url(#${gid})` : base0;
    const defs = P.shade ? `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${base0}" stop-opacity="1"/><stop offset=".55" stop-color="${base0}"/>
        <stop offset="1" stop-color="${color === "w" ? "#b9b4aa" : "#000"}"/></linearGradient></defs>` : "";
    const S = `fill="${fill}" stroke="${line}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;
    const D = `fill="none" stroke="${detail}" stroke-width="1.3" stroke-linecap="round"`;
    const base = `<path ${S} d="M10 39.5h25c0-1.6-.9-2.8-2.5-3H12.5c-1.6.2-2.5 1.4-2.5 3z"/>`;
    const parts = {
      p: `<path ${S} d="M22.5 9.5a4.2 4.2 0 0 0-3.4 6.7c-2 1.2-3.3 3.3-3.3 5.8 0 2.1.9 3.9 2.4 5.1-3.1 1.2-7.2 5-7.2 12.4h23c0-7.4-4.1-11.2-7.2-12.4 1.5-1.2 2.4-3 2.4-5.1 0-2.5-1.3-4.6-3.3-5.8a4.2 4.2 0 0 0-3.4-6.7z"/>`,
      r: `${base}<path ${S} d="M13 36.5v-3.5h19v3.5z"/><path ${S} d="M14 33l1.5-3h14l1.5 3z"/>
          <path ${S} d="M15.5 30V17.5h14V30z"/><path ${S} d="M15.5 17.5 12.5 15h20l-3 2.5z"/>
          <path ${S} d="M12.5 15V9.5h4v2.2h4V9.5h4v2.2h4V9.5h4V15z"/>
          <path ${D} d="M15.5 17.5h14M15.5 30h14"/>`,
      n: `${base}<path ${S} d="M13 36.5c0-6 2.5-9.5 6-12.5 2-1.8 2.5-3.5 2-5.5-1 1.6-2.7 2.7-4.8 3.1-1.3 1.4-2.8 2.4-4.3 2.2-1.6-.2-2.4-1.6-1.9-3.3C11.2 16 15 11 19.5 9.6l.5-3.6 2.6 2.7 1.7-3 1.3 3.6C31.4 11.2 34 18 34 25.5v11z"/>
          <circle cx="17.2" cy="14.6" r="1.1" fill="${detail}"/><path ${D} d="M12.4 21.6c.6-.4 1.1-.9 1.4-1.5"/>
          <path ${D} d="M25.8 11.4c3.6 3 5.3 8 5.3 14.4"/>`,
      b: `${base}<path ${S} d="M15 36.5c1.5-1.7 3-2.3 7.5-2.3s6 .6 7.5 2.3z"/>
          <path ${S} d="M17 34.2c-.6-1.4-.6-2.6 0-3.7h11c.6 1.1.6 2.3 0 3.7z"/>
          <path ${S} d="M17 30.5c-3-2.3-4-5.6-3.2-9 .9-3.9 4.4-7.8 8.7-11.2 4.3 3.4 7.8 7.3 8.7 11.2.8 3.4-.2 6.7-3.2 9z"/>
          <circle ${S} cx="22.5" cy="7.8" r="2.5"/>
          <path ${D} d="M24.8 15.2 20.4 21.4M22.5 22.5v4.5M20.2 24.7h4.6"/>`,
      q: `${base}<path ${S} d="M12 36.5c.3-1.3.9-2.5 1.8-3.5h17.4c.9 1 1.5 2.2 1.8 3.5z"/>
          <path ${S} d="M13.8 33c1-2.6 1-5.3-.3-8.3L9.5 15l6.6 8.4 1.2-11.9 5.2 11.2 5.2-11.2 1.2 11.9 6.6-8.4-4 9.7c-1.3 3-1.3 5.7-.3 8.3z"/>
          <circle ${S} cx="9.5" cy="13.2" r="2.2"/><circle ${S} cx="16.6" cy="10" r="2.2"/><circle ${S} cx="22.5" cy="9.2" r="2.2"/>
          <circle ${S} cx="28.4" cy="10" r="2.2"/><circle ${S} cx="35.5" cy="13.2" r="2.2"/>
          <path ${D} d="M14.5 29.5c5.3-1.4 10.7-1.4 16 0"/>`,
      k: `${base}<path ${S} d="M12 36.5c.3-1.3.9-2.5 1.8-3.5h17.4c.9 1 1.5 2.2 1.8 3.5z"/>
          <path ${S} d="M13.8 33c-3.7-3.9-5.6-8.7-3.4-12.2 2.5-4 8.4-3.7 12.1 1.6 3.7-5.3 9.6-5.6 12.1-1.6 2.2 3.5.3 8.3-3.4 12.2z"/>
          <path ${S} d="M22.5 22.4c-1.6-2.4-2.9-4.4-2.9-6.3 0-1.8 1.3-3 2.9-3s2.9 1.2 2.9 3c0 1.9-1.3 3.9-2.9 6.3z"/>
          <path fill="none" stroke="${line}" stroke-width="1.6" stroke-linecap="round" d="M22.5 5.5v7.4M19.2 8.6h6.6"/>
          <path ${D} d="M14.6 29.6c5.2-1.6 10.6-1.6 15.8 0"/>`,
    };
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">${defs}${parts[type]}</svg>`;
  }
  static pieceURL(color, type, set = Board2D.look.pieces) {
    Board2D._urls = Board2D._urls || {};
    const k = set + color + type;
    return Board2D._urls[k] || (Board2D._urls[k] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(Board2D.pieceSVG(color, type, set)));
  }

  static injectStyle() {
    if (document.getElementById("b2d-style")) return;
    const st = document.createElement("style");
    st.id = "b2d-style";
    st.textContent = `
      .b2d-stage { display: grid; place-items: center; }
      .b2d { position: relative; border-radius: 4px; box-shadow: 0 0 0 6px #2a2531, 0 0 0 7px rgba(227,180,94,.45), 0 24px 60px rgba(0,0,0,.6); touch-action: none; user-select: none; }
      .b2d > * { position: absolute; inset: 0; }
      .b2d-squares { display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr); border-radius: 4px; overflow: hidden; }
      .b2d-squares .l { background: var(--sq-tex), var(--sq-l); } .b2d-squares .d { background: var(--sq-tex), var(--sq-d); }
      .b2d-hl i { position: absolute; width: 12.5%; height: 12.5%; }
      .b2d-hl .last, .b2d-hl .sel { background: rgba(255, 255, 51, .5); }
      .b2d-hl .check { background: radial-gradient(circle, rgba(255,0,0,.85) 0%, rgba(231,0,0,.55) 30%, rgba(169,0,0,0) 72%); }
      .b2d-hl .mark { background: rgba(235, 97, 80, .8); }
      .b2d-hl .dot::after { content: ""; position: absolute; left: 35%; top: 35%; width: 30%; height: 30%; border-radius: 50%; background: rgba(0,0,0,.14); }
      .b2d-hl .cap { border-radius: 50%; box-shadow: inset 0 0 0 calc(var(--s, 1px) * 0) transparent; background: radial-gradient(circle, transparent 58%, rgba(0,0,0,.14) 59%); }
      .b2d-coords span { position: absolute; font: 700 clamp(9px, 1.4vmin, 14px) "Inter", sans-serif; pointer-events: none; }
      .b2d-coords .file { bottom: 1.5%; width: 12.5%; text-align: right; padding-right: .5%; }
      .b2d-coords .rank { left: .6%; height: 12.5%; padding-top: .4%; }
      .b2d-coords .on-l { color: var(--sq-d); } .b2d-coords .on-d { color: var(--sq-l); }
      .b2d-pieces { pointer-events: none; }
      .b2d-pc { position: absolute; left: 0; top: 0; width: 12.5%; height: 12.5%; background-size: 100% 100%; will-change: transform; }
      .b2d-pc.dragging { z-index: 5; transform-origin: center; filter: drop-shadow(0 6px 6px rgba(0,0,0,.35)); }
      .b2d-pc.fallen { rotate: 90deg; opacity: .8; }
      .b2d-marks { pointer-events: none; width: 100%; height: 100%; }
      .b2d-marks .arw line { stroke: rgba(255, 170, 0, .8); stroke-width: .16; }
      .b2d-marks .arw polygon { fill: rgba(255, 170, 0, .8); }
      .b2d-marks .hint line { stroke: rgba(80, 170, 255, .85); } .b2d-marks .hint polygon { fill: rgba(80, 170, 255, .85); }
      .b2d-badge { pointer-events: none; }
      .b2d-badge img { position: absolute; width: 5.5%; height: 5.5%; }
      .board-2d #topview-btn { display: none !important; }
      .board-2d #stage.b2d-stage { padding-left: 48px; box-sizing: border-box; }
    `;
    document.head.appendChild(st);
  }
}
