// Wizards Chess — Spellbook: pick the 2D board theme and piece skin. Saved in this browser,
// and used by every 2D board (bot games, Openings, the Play page).

(() => {
  const $ = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  let tab = params.get("tab") === "pieces" ? "pieces" : "board";
  let { theme, pieces } = Board2D.look;

  // a preview with a real-looking position
  const board = new Board2D($("#preview-board"));
  const chess = new Chess();
  ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "c3", "Nf6"].forEach((m) => chess.move(m));
  board.setPosition(chess);
  board.setLastMove("g8", "f6");
  board.toggleArrow("c4", "f7");
  board.canDrag = () => false;

  // Piece Skins: a full army on a strip of board, big enough to see each piece
  function armyCard(key, t) {
    const sq = (i) => `background:${t.tex ? t.tex + "," : ""}${i % 2 ? t.d : t.l}`;
    const row = (c, r) => ["k", "q", "r", "b", "n", "p"].map((p, i) =>
      `<span style="${sq(i + r)}"><img src="${Board2D.pieceURL(c, p, key)}" alt=""></span>`).join("");
    return `<button class="swatch army" data-key="${key}">
      <span class="sw-army">${row("w", 0)}${row("b", 1)}</span>
      <span class="sw-name">${Board2D.PIECE_SETS[key].name}</span>
    </button>`;
  }
  function swatch(key, t, p) {
    // a 4x2 corner of the board with two pieces on it
    const cells = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<i style="background:${t.tex ? t.tex + "," : ""}${(i + (i > 3 ? 1 : 0)) % 2 ? t.d : t.l}"></i>`).join("");
    return `<button class="swatch" data-key="${key}">
      <span class="sw-board">${cells}
        <img src="${Board2D.pieceURL("w", "n", p)}" style="left:0;top:50%"><img src="${Board2D.pieceURL("b", "q", p)}" style="left:50%;top:0">
        <img src="${Board2D.pieceURL("w", "k", p)}" style="left:75%;top:50%"><img src="${Board2D.pieceURL("b", "p", p)}" style="left:25%;top:0">
      </span>
      <span class="sw-name">${tab === "board" ? t.name : Board2D.PIECE_SETS[key].name}</span>
    </button>`;
  }

  function render() {
    document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    const T = Board2D.THEMES, P = Board2D.PIECE_SETS;
    $("#swatches").innerHTML = tab === "board"
      ? Object.entries(T).map(([k, t]) => swatch(k, t, pieces)).join("")
      : Object.keys(P).filter((k) => !P[k].hidden || k === pieces).map((k) => armyCard(k, T[theme])).join("");
    $("#swatches").classList.toggle("wide", tab === "pieces");
    const cur = tab === "board" ? theme : pieces;
    document.querySelectorAll(".swatch").forEach((b) => b.classList.toggle("active", b.dataset.key === cur));
    const nc = "sadsnake1 (CC BY-NC-SA 4.0)";
    const art = { staunty: nc, maestro: nc, cardinal: nc, gioco: nc, tatiana: nc, fresca: nc,
      california: "Jerry S. (CC BY-NC-SA 4.0)", cburnett: "Colin M.L. Burnett (GPLv2+)", merida: "Armando Hernandez Marroquin (GPLv2+)", mpchess: "Maxime Chupin (GPLv3+)",
      chessnut: "Alexis Luengas (Apache 2.0)", fantasy: "Maurizio Monge (MIT)", celtic: "Maurizio Monge (MIT)", 
      rhosgfx: "RhosGFX (CC0)", totoy: "Kosal Sen (CC BY 4.0)", papercut: "Nikolay Anzarov (CC BY 4.0)" }[pieces];
    $("#credits").classList.toggle("hidden", !art);
    if (art) $("#credits").innerHTML = `${P[pieces].name} pieces by ${art}, from the free lichess project. <a href="img/pieces/CREDITS.md" target="_blank">All credits</a>`;
    $("#preview-cap").innerHTML = `<b>${T[theme].name}</b> board · <b>${P[pieces].name}</b> pieces`;
  }

  document.querySelector(".tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (!b) return;
    tab = b.dataset.tab;
    history.replaceState(null, "", `?tab=${tab}`);
    render();
  });
  $("#swatches").addEventListener("click", (e) => {
    const b = e.target.closest(".swatch");
    if (!b) return;
    if (tab === "board") { theme = b.dataset.key; localStorage.setItem("wc.board2d.theme", theme); }
    else { pieces = b.dataset.key; localStorage.setItem("wc.board2d.pieces", pieces); }
    board.applyTheme(theme, pieces);
    render();
  });

  render();
})();
