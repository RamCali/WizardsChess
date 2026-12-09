// Draws the title-screen background: a giant stone chess chamber with
// realistic-looking stone, torchlight, shadows and fog. Static (no animation).
// It builds one SVG and puts it inside #scene.

(function () {
  // ---------- Scene geometry (a simple perspective camera) ----------
  const W = 1600, H = 900;
  const CX = 800;        // vanishing point x
  const YH = 380;        // horizon y
  const F = 220;         // horizontal spread
  const K = 700;         // vertical spread
  const SC = 2.0;        // how giant the pieces are

  const sx = (X, z) => CX + (X * F) / z;
  const sy = (z) => YH + K / z;

  const X0 = -6, DX = 1.5;
  const Z0 = 1.8, DZ = 0.6;
  const colX = (c) => X0 + DX * c;
  const rowZ = (r) => Z0 + DZ * r;
  const WALL_Z = 7.6;
  const WALL_Y = sy(WALL_Z);

  const f = (n) => Math.round(n * 10) / 10;

  // ---------- Piece shapes: carved stone STATUES (local units, base at the bottom) ----------
  // Each piece is a list of parts (filled + outlined) and detail lines (pencil strokes).
  // A part is either a path string or { d, t } where t is an SVG transform.
  const HORSE = "translate(0 70)"; // the knight's horse sits lower, under its rider
  const RIDER = "translate(-50 2) scale(1.32)"; // rider sits up on the horse's neck
  const P = {
    // Foot soldier with helmet, shield and sword
    pawn: {
      w: 100, h: 200,
      parts: [
        "M10 200 L90 200 L86 186 L14 186 Z",
        "M28 186 L32 120 L68 120 L72 186 Z",
        "M24 122 C22 100 24 84 30 76 L70 76 C76 84 78 100 76 122 Z",
        "M20 86 C22 74 30 70 38 72 L36 92 Z",
        "M80 86 C78 74 70 70 62 72 L64 92 Z",
        "M38 74 C36 56 40 44 50 42 C60 44 64 56 62 74 Z",
        "M46 44 L50 30 L54 44 Z",
        "M12 96 C12 122 18 142 30 152 C40 142 44 122 42 96 Z",
        "M71 124 L77 124 L76 182 L72 182 Z",
        "M63 118 L85 118 L85 124 L63 124 Z",
        "M72 104 L76 104 L76 118 L72 118 Z",
      ],
      details: [
        "M18 193 L82 193", "M42 58 L58 58", "M30 120 L70 120", "M50 80 L50 118",
        "M27 104 L27 140", "M18 112 L38 112", "M40 140 L42 184", "M60 140 L58 184",
      ],
    },
    // Fortress tower with gate and arrow slits
    rook: {
      w: 120, h: 210,
      parts: [
        "M6 210 L114 210 L108 192 L12 192 Z",
        "M20 192 L28 64 L92 64 L100 192 Z",
        "M16 64 L104 64 L104 22 L88 22 L88 36 L70 36 L70 22 L50 22 L50 36 L32 36 L32 22 L16 22 Z",
      ],
      details: [
        "M12 201 L108 201", "M24 160 L96 160", "M26 128 L94 128", "M28 96 L92 96", "M20 50 L100 50",
        "M60 64 L60 96", "M44 128 L44 160", "M76 128 L76 160",
        "M46 192 L46 168 A14 14 0 0 1 74 168 L74 192", "M60 154 L60 192",
        "M42 102 L42 120", "M78 102 L78 120", "M60 104 L60 120",
      ],
    },
    // Crowned king, cloaked, hands resting on a sword planted point-down
    king: {
      w: 130, h: 280,
      parts: [
        "M6 280 L124 280 L118 262 L12 262 Z",
        "M14 262 C22 220 30 170 36 120 L94 120 C100 170 108 220 116 262 Z",
        "M34 124 C32 104 40 92 52 88 L78 88 C90 92 98 104 96 124 Z",
        "M54 90 C52 78 56 70 65 70 C74 70 78 78 76 90 C74 102 56 102 54 90 Z",
        "M54 74 L52 54 L59 64 L65 48 L71 64 L78 54 L76 74 Z",
        "M63 150 L67 150 L66 258 L64 258 Z",
        "M50 146 L80 146 L80 152 L50 152 Z",
        "M63 130 L67 130 L67 146 L63 146 Z",
        "M56 134 C56 126 74 126 74 134 C74 141 56 141 56 134 Z",
      ],
      details: [
        "M14 271 L116 271", "M36 124 C30 180 24 230 20 260", "M94 124 C100 180 106 230 110 260",
        "M48 160 C46 200 44 230 40 258", "M82 160 C84 200 86 230 90 258",
        "M60 92 C62 98 68 98 70 92", "M58 82 L62 82 M68 82 L72 82", "M40 104 C50 112 80 112 90 104",
      ],
    },
    // Crowned queen in a flared gown, scepter raised
    queen: {
      w: 120, h: 270,
      parts: [
        "M6 270 L114 270 L108 254 L12 254 Z",
        "M14 254 C26 210 38 160 44 124 L76 124 C82 160 94 210 106 254 Z",
        "M42 126 C40 110 44 98 50 94 L70 94 C76 98 80 110 78 126 Z",
        "M42 102 C32 110 28 122 34 134 L40 132 C38 122 42 114 46 108 Z",
        "M76 100 C86 96 92 86 92 72 L86 72 C86 84 82 90 74 94 Z",
        "M87 74 L91 74 L91 30 L87 30 Z",
        "M89 32 A6 6 0 1 1 89.01 32 Z",
        "M52 94 C50 84 52 76 60 76 C68 76 70 84 68 94 Z",
        "M50 78 L48 60 L54 70 L60 56 L66 70 L72 60 L70 78 Z",
      ],
      details: [
        "M14 262 L106 262", "M44 124 L76 124", "M50 140 C46 180 38 220 30 252",
        "M60 140 L60 252", "M70 140 C74 180 82 220 90 252", "M48 104 L72 104",
        "M54 86 C57 90 63 90 66 86",
      ],
    },
    // Robed bishop with tall mitre and hooked staff
    bishop: {
      w: 116, h: 250,
      parts: [
        "M8 250 L102 250 L96 234 L14 234 Z",
        "M22 234 C28 190 34 140 38 110 L72 110 C76 140 82 190 88 234 Z",
        "M30 116 C30 100 38 90 55 88 C72 90 80 100 80 116 Z",
        "M45 90 C43 80 47 72 55 72 C63 72 67 80 65 90 Z",
        "M43 74 C40 58 46 46 55 34 C64 46 70 58 67 74 Z",
        "M88 238 L92 238 L92 70 L88 70 Z",
        "M88 72 C86 52 98 42 108 50 C113 56 108 66 100 62 L102 57 C104 54 97 51 93 57 L92 72 Z",
        "M72 120 L90 128 L90 138 L70 132 Z",
      ],
      details: [
        "M16 242 L94 242", "M48 140 C46 180 44 210 40 232", "M62 140 C64 180 66 210 70 232",
        "M55 38 L55 72", "M44 64 L66 64", "M38 112 L72 112", "M50 84 C53 87 57 87 60 84",
      ],
    },
    // Armored rider with lance, on a horse
    knight: {
      w: 160, h: 320,
      parts: [
        { d: "M10 250 L140 250 L134 230 L16 230 Z", t: HORSE },
        { d: "M24 230 L126 230 L120 212 L30 212 Z", t: HORSE },
        { d: "M36 212 C40 180 52 160 60 140 C44 136 26 128 14 116 C8 108 10 96 20 92 C34 86 50 80 58 70 C62 50 70 34 80 24 L86 10 L94 26 C116 36 132 62 136 100 C140 140 130 180 120 212 Z", t: HORSE },
        { d: "M102 124 C100 100 104 84 114 78 L130 78 C138 84 142 100 140 124 Z", t: RIDER },
        { d: "M114 78 C112 64 116 56 122 56 C128 56 132 64 130 78 Z", t: RIDER },
        { d: "M120 56 C118 44 126 34 136 36 C130 40 127 46 126 56 Z", t: RIDER },
        { d: "M104 104 L110 108 L42 14 L36 10 Z", t: RIDER },
        { d: "M46 22 L64 28 L52 36 Z", t: RIDER },
        { d: "M130 100 C130 116 134 128 142 134 C150 126 152 114 150 100 Z", t: RIDER },
      ],
      details: [
        { d: "M18 240 L132 240 M30 221 L120 221", t: HORSE },
        { d: "M66 56 A5 5 0 1 1 66.01 56", t: HORSE },
        { d: "M20 100 C24 97 27 101 25 105 M14 116 C26 112 34 115 42 120", t: HORSE },
        { d: "M96 56 C106 76 112 100 114 128 M58 72 C68 92 72 114 62 142 M90 150 C96 170 98 190 94 210", t: HORSE },
        { d: "M116 66 L128 66", t: RIDER }, { d: "M106 100 L138 100", t: RIDER }, { d: "M140 108 L140 128", t: RIDER },
      ],
    },
    // Tiny cloaked wizard with a wand (shows how giant the pieces are)
    wizard: {
      w: 44, h: 100,
      parts: [
        "M8 100 C12 72 14 52 16 38 L28 38 C30 52 32 72 36 100 Z",
        "M14 40 C12 26 16 16 22 12 C28 16 32 26 30 40 Z",
        "M27 46 L40 32 L42 34 L30 50 Z",
      ],
      details: ["M22 40 C21 60 20 80 18 98", "M41 31 L44 26 M41 31 L46 32 M41 31 L38 27"],
    },
  };
  const asPart = (p) => (typeof p === "string" ? { d: p, t: "" } : p);
  const pathEl = (p, attrs) => {
    const q = asPart(p);
    return `<path d="${q.d}"${q.t ? ` transform="${q.t}"` : ""} ${attrs}/>`;
  };

  // ---------- Small helpers ----------
  const pts = (arr) => arr.map(([x, y]) => `${f(x)},${f(y)}`).join(" ");
  const sq = (c, r) => [
    [sx(colX(c), rowZ(r)), sy(rowZ(r))],
    [sx(colX(c + 1), rowZ(r)), sy(rowZ(r))],
    [sx(colX(c + 1), rowZ(r + 1)), sy(rowZ(r + 1))],
    [sx(colX(c), rowZ(r + 1)), sy(rowZ(r + 1))],
  ];
  const sqCenter = (c, r) => {
    const X = colX(c) + DX / 2, z = rowZ(r) + DZ / 2;
    return { x: sx(X, z), y: sy(z), s: SC / z, z };
  };

  // ---------- <defs>: stone material, lighting gradients, clip shapes ----------
  function defs() {
    const clips = Object.entries(P)
      .map(([k, p]) => `<clipPath id="clip-${k}" clipPathUnits="userSpaceOnUse">${p.parts.map((pp) => pathEl(pp, "")).join("")}</clipPath>`)
      .join("");

    // Stone = colour x (rough noise lit from the upper left), kept inside the shape.
    const stone = (id, freq, bump, seed) => `
      <filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="4" seed="${seed}" result="noise"/>
        <feDiffuseLighting in="noise" surfaceScale="${bump}" diffuseConstant="1.15" lighting-color="#ffffff" result="lit">
          <feDistantLight azimuth="220" elevation="52"/>
        </feDiffuseLighting>
        <feComposite in="lit" in2="SourceGraphic" operator="arithmetic" k1="1.05" k2="0" k3="0" k4="0" result="tex"/>
        <feComposite in="tex" in2="SourceGraphic" operator="in"/>
      </filter>`;

    return `<defs>
      ${stone("stone-piece", 0.08, 1.4, 3)}
      ${stone("stone-floor", 0.045, 1.2, 8)}
      ${stone("stone-wall", 0.03, 2.2, 14)}

      <filter id="blur-s" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
      <filter id="blur-m" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>
      <filter id="blur-l" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>
      <filter id="film-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="5"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>

      <!-- piece materials -->
      <linearGradient id="mat-light" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fbf8f2"/>
        <stop offset="1" stop-color="#d2cdc5"/>
      </linearGradient>
      <linearGradient id="mat-dark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2c2933"/>
        <stop offset="1" stop-color="#121117"/>
      </linearGradient>
      <linearGradient id="mat-figure" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1b1726"/>
        <stop offset="1" stop-color="#0d0b14"/>
      </linearGradient>

      <!-- lighting overlays, in each piece's own box -->
      <linearGradient id="shade-side" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#ffcf9a" stop-opacity="0.22"/>
        <stop offset="0.28" stop-color="#ffcf9a" stop-opacity="0"/>
        <stop offset="0.5" stop-color="#05030f" stop-opacity="0.05"/>
        <stop offset="0.85" stop-color="#05030f" stop-opacity="0.72"/>
        <stop offset="0.97" stop-color="#05030f" stop-opacity="0.55"/>
        <stop offset="1" stop-color="#8aa2ff" stop-opacity="0.35"/>
      </linearGradient>
      <linearGradient id="shade-ao" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff" stop-opacity="0.10"/>
        <stop offset="0.25" stop-color="#ffffff" stop-opacity="0"/>
        <stop offset="0.8" stop-color="#05030f" stop-opacity="0"/>
        <stop offset="1" stop-color="#05030f" stop-opacity="0.65"/>
      </linearGradient>

      <!-- room -->
      <linearGradient id="wall-col" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#16131f"/>
        <stop offset="1" stop-color="#35303f"/>
      </linearGradient>
      <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#6d6596" stop-opacity="0"/>
        <stop offset="0.35" stop-color="#6d6596" stop-opacity="0.55"/>
        <stop offset="1" stop-color="#6d6596" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="floor-depth" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2a2540" stop-opacity="0.85"/>
        <stop offset="0.35" stop-color="#2a2540" stop-opacity="0.25"/>
        <stop offset="1" stop-color="#05030f" stop-opacity="0.55"/>
      </linearGradient>
      <linearGradient id="shaft" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#b9c6ff" stop-opacity="0.22"/>
        <stop offset="1" stop-color="#b9c6ff" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="torch-glow">
        <stop offset="0" stop-color="#ffb35c" stop-opacity="0.75"/>
        <stop offset="0.25" stop-color="#ff8a2a" stop-opacity="0.28"/>
        <stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="door-glow">
        <stop offset="0" stop-color="#7f8cff" stop-opacity="0.45"/>
        <stop offset="1" stop-color="#7f8cff" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="flame" cx="0.5" cy="0.75" r="0.7">
        <stop offset="0" stop-color="#fffbe6"/>
        <stop offset="0.35" stop-color="#ffd46b"/>
        <stop offset="0.7" stop-color="#ff8a1f"/>
        <stop offset="1" stop-color="#c2410c" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.78">
        <stop offset="0.5" stop-color="#04030c" stop-opacity="0"/>
        <stop offset="1" stop-color="#04030c" stop-opacity="0.9"/>
      </radialGradient>
      ${clips}
    </defs>`;
  }

  // ---------- Back wall ----------
  function wall() {
    let s = `<rect x="0" y="0" width="${W}" height="${f(WALL_Y)}" fill="url(#wall-col)" filter="url(#stone-wall)"/>`;

    // stone block mortar lines
    let bricks = "";
    const rowH = 34;
    for (let y = rowH, i = 0; y < WALL_Y; y += rowH, i++) {
      bricks += `M0 ${y} L${W} ${y} `;
      const off = i % 2 ? 46 : 0;
      for (let x = off; x < W; x += 92) bricks += `M${x} ${y} L${x} ${y + rowH} `;
    }
    s += `<path d="${bricks}" stroke="#07050e" stroke-opacity="0.55" stroke-width="2" fill="none"/>`;
    s += `<path d="${bricks}" stroke="#ffffff" stroke-opacity="0.05" stroke-width="1" fill="none" transform="translate(0 2)"/>`;

    // archway with blue light beyond
    const ax = 640, aw = 320, ar = aw / 2, top = 170;
    const arch = `M${ax} ${f(WALL_Y)} L${ax} ${top + ar} A${ar} ${ar} 0 0 1 ${ax + aw} ${top + ar} L${ax + aw} ${f(WALL_Y)} Z`;
    const archOuter = `M${ax - 28} ${f(WALL_Y)} L${ax - 28} ${top + ar} A${ar + 28} ${ar + 28} 0 0 1 ${ax + aw + 28} ${top + ar} L${ax + aw + 28} ${f(WALL_Y)} Z`;
    s += `<path d="${archOuter}" fill="#3a3448" filter="url(#stone-wall)"/>`;
    s += `<path d="${arch}" fill="#06050f"/>`;
    s += `<ellipse cx="800" cy="${f(WALL_Y - 60)}" rx="170" ry="150" fill="url(#door-glow)"/>`;
    let vous = "";
    for (let a = 0; a <= 180; a += 12) {
      const rad = (Math.PI * (180 + a)) / 180;
      vous += `M${f(800 + Math.cos(rad) * ar)} ${f(top + ar + Math.sin(rad) * ar)} L${f(800 + Math.cos(rad) * (ar + 28))} ${f(top + ar + Math.sin(rad) * (ar + 28))} `;
    }
    s += `<path d="${vous}" stroke="#07050e" stroke-opacity="0.7" stroke-width="2"/>`;
    s += `<path d="${arch}" fill="none" stroke="#07050e" stroke-width="5" stroke-opacity="0.8"/>`;

    // pillars with torches
    [230, 1370].forEach((px) => {
      const pw = 100;
      s += `<rect x="${px - pw / 2}" y="0" width="${pw}" height="${f(WALL_Y)}" fill="#3b3546" filter="url(#stone-wall)"/>`;
      s += `<rect x="${px - pw / 2}" y="0" width="${pw}" height="${f(WALL_Y)}" fill="url(#shade-side)"/>`;
      s += `<rect x="${px - pw / 2 - 12}" y="${f(WALL_Y - 22)}" width="${pw + 24}" height="22" fill="#2e2938" filter="url(#stone-wall)"/>`;
      s += `<rect x="${px - pw / 2 - 12}" y="48" width="${pw + 24}" height="18" fill="#2e2938" filter="url(#stone-wall)"/>`;

      const ty = 220;
      s += `<circle cx="${px}" cy="${ty - 20}" r="260" fill="url(#torch-glow)" style="mix-blend-mode:screen"/>`;
      // iron bracket and cup
      s += `<path d="M${px} ${ty + 46} L${px} ${ty + 14}" stroke="#0b0a10" stroke-width="5"/>`;
      s += `<path d="M${px - 18} ${ty} L${px + 18} ${ty} L${px + 10} ${ty + 16} L${px - 10} ${ty + 16} Z" fill="#141219" stroke="#000" stroke-width="1.5"/>`;
      // flame
      s += `<ellipse cx="${px}" cy="${ty - 22}" rx="22" ry="40" fill="url(#flame)" filter="url(#blur-s)"/>`;
      s += `<path d="M${px - 11} ${ty} C${px - 15} ${ty - 20} ${px - 4} ${ty - 28} ${px} ${ty - 50} C${px + 5} ${ty - 32} ${px + 15} ${ty - 20} ${px + 11} ${ty} Z" fill="url(#flame)"/>`;
      s += `<ellipse cx="${px}" cy="${ty - 8}" rx="5" ry="10" fill="#fffbe6"/>`;
    });

    // seam where wall meets floor
    s += `<rect x="0" y="${f(WALL_Y - 4)}" width="${W}" height="8" fill="#05040b" opacity="0.7" filter="url(#blur-s)"/>`;
    return s;
  }

  // ---------- Floor: giant marble/slate chessboard ----------
  function floor() {
    let s = `<rect x="0" y="${f(WALL_Y)}" width="${W}" height="${f(H - WALL_Y)}" fill="#2a2633" filter="url(#stone-floor)"/>`;

    let tiles = "";
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const dark = (r + c) % 2 === 0;
        tiles += `<polygon points="${pts(sq(c, r))}" fill="${dark ? "#1b1822" : "#76717f"}"/>`;
      }
    }
    s += `<g filter="url(#stone-floor)">${tiles}</g>`;

    // grout lines between squares
    let grid = "";
    for (let c = 0; c <= 8; c++) grid += `M${f(sx(colX(c), rowZ(0)))} ${f(sy(rowZ(0)))} L${f(sx(colX(c), rowZ(8)))} ${f(sy(rowZ(8)))} `;
    for (let r = 0; r <= 8; r++) grid += `M${f(sx(colX(0), rowZ(r)))} ${f(sy(rowZ(r)))} L${f(sx(colX(8), rowZ(r)))} ${f(sy(rowZ(r)))} `;
    s += `<path d="${grid}" stroke="#05040a" stroke-opacity="0.75" stroke-width="2.5" fill="none"/>`;

    // warm torch light pooling on the floor + cool sheen from the archway
    s += `<ellipse cx="230" cy="620" rx="420" ry="200" fill="#ff9a3c" opacity="0.10" filter="url(#blur-l)" style="mix-blend-mode:screen"/>`;
    s += `<ellipse cx="1370" cy="620" rx="420" ry="200" fill="#ff9a3c" opacity="0.10" filter="url(#blur-l)" style="mix-blend-mode:screen"/>`;
    s += `<ellipse cx="800" cy="${f(WALL_Y + 70)}" rx="260" ry="60" fill="#8f9cff" opacity="0.18" filter="url(#blur-m)" style="mix-blend-mode:screen"/>`;

    // fog band across the back of the board (behind the pieces)
    s += `<rect x="0" y="${f(WALL_Y - 120)}" width="${W}" height="240" fill="url(#fog)" opacity="0.4"/>`;

    // depth: darker and foggier toward the back
    s += `<rect x="0" y="${f(WALL_Y)}" width="${W}" height="${f(H - WALL_Y)}" fill="url(#floor-depth)"/>`;
    return s;
  }

  // ---------- One giant stone piece ----------
  function piece(type, x, y, s, side, flip = false) {
    const p = P[type];
    const tx = x - (p.w / 2) * s, ty = y - p.h * s;

    let g = "";
    // soft contact shadow + long shadow cast away from the torches
    g += `<ellipse cx="${f(x + p.w * s * 0.25)}" cy="${f(y)}" rx="${f(p.w * s * 0.8)}" ry="${f(p.w * s * 0.14)}" fill="#03020a" opacity="0.7" filter="url(#blur-s)"/>`;

    // flip = mirror the piece so it faces right (black knights face the white army)
    const k = f(s * 1000) / 1000;
    g += flip
      ? `<g transform="translate(${f(tx + p.w * s)} ${f(ty)}) scale(${-k} ${k})">`
      : `<g transform="translate(${f(tx)} ${f(ty)}) scale(${k})">`;
    // stone body
    g += `<g filter="url(#stone-piece)">${p.parts.map((pp) => pathEl(pp, `fill="url(#mat-${side})"`)).join("")}</g>`;
    // lighting: warm key light on the left, deep shadow on the right, darker toward the base
    g += `<g clip-path="url(#clip-${type})">
            <rect x="0" y="0" width="${p.w}" height="${p.h}" fill="url(#shade-side)"/>
            <rect x="0" y="0" width="${p.w}" height="${p.h}" fill="url(#shade-ao)"/>
          </g>`;
    // carved edges: a dark groove with a faint highlight under it
    const sw = f((0.7 + 0.45 * s) / s);
    if (side === "dark") {
      // cool rim light so the dark army separates from the dark room
      g += `<g opacity="0.45">${p.parts.map((pp) => pathEl(pp, `fill="none" stroke="#a9b6ff" stroke-width="${f(sw * 1.6)}" stroke-linejoin="round"`)).join("")}</g>`;
    }
    if (side !== "figure") {
      g += `<g opacity="0.55">${p.parts.map((pp) => pathEl(pp, `fill="none" stroke="#07050d" stroke-width="${sw}" stroke-linejoin="round"`)).join("")}</g>`;
      g += `<g opacity="0.4">${p.details.map((pp) => pathEl(pp, `fill="none" stroke="#0a0812" stroke-width="${sw}" stroke-linecap="round"`)).join("")}</g>`;
      g += `<g opacity="0.18" transform="translate(0.8 1)">${p.details.map((pp) => pathEl(pp, `fill="none" stroke="#ffffff" stroke-width="${f(sw * 0.7)}" stroke-linecap="round"`)).join("")}</g>`;
    }
    g += `</g>`;
    return g;
  }

  // ---------- Rubble from a smashed piece ----------
  function rubble(x, y, s) {
    const rocks = [
      [[-60, 0], [-40, -34], [-8, -40], [6, -14], [-10, 0]],
      [[10, 2], [18, -26], [48, -30], [62, -4]],
      [[-96, 4], [-88, -14], [-70, -16], [-64, 2]],
      [[66, 6], [74, -12], [96, -10], [100, 6]],
      [[-28, 10], [-22, -6], [-4, -4], [0, 10]],
      [[-130, 10], [-124, 0], [-112, 2], [-110, 10]],
      [[112, 12], [118, 2], [130, 4], [132, 12]],
    ];
    let g = `<ellipse cx="${f(x)}" cy="${f(y + 4 * s)}" rx="${f(130 * s)}" ry="${f(20 * s)}" fill="#03020a" opacity="0.65" filter="url(#blur-s)"/>`;
    let body = "";
    rocks.forEach((rock) => {
      body += `<polygon points="${pts(rock.map(([a, b]) => [x + a * s, y + b * s]))}" fill="url(#mat-light)"/>`;
    });
    body += `<path d="M${f(x - 36 * s)} ${f(y - 4 * s)} L${f(x + 36 * s)} ${f(y - 4 * s)} L${f(x + 30 * s)} ${f(y - 20 * s)} L${f(x + 14 * s)} ${f(y - 30 * s)} L${f(x + 2 * s)} ${f(y - 22 * s)} L${f(x - 14 * s)} ${f(y - 34 * s)} L${f(x - 30 * s)} ${f(y - 20 * s)} Z" fill="url(#mat-light)"/>`;
    g += `<g filter="url(#stone-piece)">${body}</g>`;
    // shadowed faces
    rocks.forEach((rock) => {
      const [a, b] = rock[rock.length - 2];
      const [c, d] = rock[rock.length - 1];
      g += `<polygon points="${pts([[x + a * s, y + b * s], [x + c * s, y + d * s], [x + ((a + c) / 2 - 6) * s, y + d * s]])}" fill="#05030f" opacity="0.55"/>`;
    });
    return g;
  }

  // ---------- Arrange the armies ----------
  // [row (0 = nearest), col, type, side, size]
  // A real game: the Italian Game (1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5).
  // Written in chess terms: [rank (0 = rank 1), file (0 = a-file), piece, side].
  // We look at the board from the side: Black on the LEFT, White on the RIGHT.
  const ARMY = [
    // White
    [0, 0, "rook", "light"], [0, 1, "knight", "light"], [0, 2, "bishop", "light"], [0, 3, "queen", "light"],
    [0, 4, "king", "light"], [0, 7, "rook", "light"],
    [1, 0, "pawn", "light"], [1, 1, "pawn", "light"], [1, 2, "pawn", "light"], [1, 3, "pawn", "light"],
    [1, 5, "pawn", "light"], [1, 6, "pawn", "light"], [1, 7, "pawn", "light"],
    [3, 4, "pawn", "light"],   // e4
    [2, 5, "knight", "light"], // Nf3
    [3, 2, "bishop", "light"], // Bc4
    // Black
    [7, 0, "rook", "dark"], [7, 2, "bishop", "dark"], [7, 3, "queen", "dark"], [7, 4, "king", "dark"],
    [7, 6, "knight", "dark"], [7, 7, "rook", "dark"],
    [6, 0, "pawn", "dark"], [6, 1, "pawn", "dark"], [6, 2, "pawn", "dark"], [6, 3, "pawn", "dark"],
    [6, 5, "pawn", "dark"], [6, 6, "pawn", "dark"], [6, 7, "pawn", "dark"],
    [4, 4, "pawn", "dark"],   // e5
    [5, 2, "knight", "dark"], // Nc6
    [4, 2, "bishop", "dark"], // Bc5
  ];
  const RUBBLE = [];

  function armies() {
    const items = [
      // file -> depth (row), rank -> left/right (col): rank 1 on the far right, rank 8 on the far left
      ...ARMY.map(([rank, file, type, side, k = 1]) => ({
        r: file, c: 7 - rank,
        draw: (p) => piece(type, p.x, p.y, p.s * k, side, type === "knight" && side === "dark"),
      })),
      ...RUBBLE.map(([r, c]) => ({ r, c, draw: (p) => rubble(p.x, p.y, p.s * 0.9) })),
    ];
    items.sort((a, b) => b.r - a.r);
    return items.map((it) => it.draw(sqCenter(it.c, it.r))).join("");
  }

  // ---------- Atmosphere ----------
  function atmosphere() {
    let s = "";
    // light shafts falling from high above
    s += `<g filter="url(#blur-m)" style="mix-blend-mode:screen">
            <polygon points="520,0 610,0 760,${f(WALL_Y + 120)} 560,${f(WALL_Y + 120)}" fill="url(#shaft)"/>
            <polygon points="980,0 1060,0 1120,${f(WALL_Y + 160)} 930,${f(WALL_Y + 160)}" fill="url(#shaft)"/>
          </g>`;
    // dust motes
    const dust = [[560, 120], [600, 260], [650, 180], [700, 330], [1010, 90], [1050, 230], [1090, 300], [1000, 360], [580, 380]];
    dust.forEach(([x, y], i) => {
      s += `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.2 : 1.8}" fill="#e7ecff" opacity="${i % 2 ? 0.35 : 0.55}"/>`;
    });
    // colour grade: cool purple/blue shadows
    s += `<rect width="${W}" height="${H}" fill="#3a2f8a" opacity="0.16" style="mix-blend-mode:color"/>`;
    // film grain + vignette
    s += `<rect width="${W}" height="${H}" filter="url(#film-grain)" opacity="0.06" style="mix-blend-mode:overlay"/>`;
    s += `<rect width="${W}" height="${H}" fill="url(#vignette)"/>`;
    // darken the top so the title reads
    s += `<rect width="${W}" height="240" fill="#05030f" opacity="0.35"/>`;
    return s;
  }

  const svg = `
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      ${defs()}
      <rect width="${W}" height="${H}" fill="#0b0912"/>
      ${wall()}
      ${floor()}
      ${armies()}
      ${atmosphere()}
    </svg>`;

  document.getElementById("scene").innerHTML = svg;
})();
