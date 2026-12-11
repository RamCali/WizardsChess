// Wizards Chess — bot portraits, drawn in code.
// Every bot is built from the same friendly face, but with their own hair, outfit,
// accessories, expression and a background prop, so the picture shows who they are.

const Portraits = (() => {
  // skin tones: face gradient (3), neck, shadow, ears (2), cheeks
  const SKINS = {
    light: ["#f3caa6", "#e3b08c", "#c8916e", "#dba684", "#b07a5a", "#e8b48f", "#d39c79", "#f0a28e"],
    tan:   ["#e8b48a", "#d49a70", "#b57d58", "#c98f68", "#9a6644", "#d8a27a", "#c08862", "#e29a7e"],
    brown: ["#c68a5e", "#b07448", "#8f5a36", "#a86c44", "#7a4a2a", "#b87a50", "#9e6640", "#c88068"],
    deep:  ["#9a6442", "#84512f", "#6a3e22", "#7e4c2c", "#5a341c", "#8c5636", "#74462a", "#a86a54"],
  };

  // darken (amt < 0) or lighten (amt > 0) a hex color
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = (c) => Math.round(Math.min(255, Math.max(0, amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
    return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, "0")).join("");
  }

  const FACE = "M37 40 C37 28 63 28 63 40 C63.5 50 62 57 58 62 C54.5 66 45.5 66 42 62 C38 57 36.5 50 37 40 Z";
  const BODY = "M8 100 C10 82 24 72 40 70 L60 70 C76 72 90 82 92 100 Z";

  // ---------- background props (drawn behind the person) ----------
  const PROPS = {
    spellbook: (c) => `
      <g transform="translate(70 14) rotate(-10)" opacity=".9">
        <path d="M0 4 C6 1 11 2 14 5 C17 2 22 1 28 4 L28 22 C22 19 17 20 14 23 C11 20 6 19 0 22 Z" fill="#f4ecd8"/>
        <path d="M14 5 L14 23" stroke="#b9a98a" stroke-width=".8"/>
        <path d="M3 9h8M3 12h7M3 15h8M17 9h8M17 12h7M17 15h6" stroke="#b9a98a" stroke-width=".7"/>
      </g>
      <path d="M78 8 l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z M92 30 l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z" fill="#fff6c2"/>`,
    ball: () => `
      <g transform="translate(82 20)" opacity=".95">
        <circle r="10" fill="#fff"/>
        <path d="M0 -4 L3.8 -1.2 L2.4 3.2 L-2.4 3.2 L-3.8 -1.2 Z" fill="#2b2b2b"/>
        <path d="M0 -4 V-10 M3.8 -1.2 L9.5 -3 M2.4 3.2 L5.8 8 M-2.4 3.2 L-5.8 8 M-3.8 -1.2 L-9.5 -3" stroke="#2b2b2b" stroke-width="1"/>
      </g>`,
    skateboard: () => `
      <g transform="translate(82 22) rotate(-35)" opacity=".95">
        <rect x="-15" y="-3.5" width="30" height="7" rx="3.5" fill="#e0603a"/>
        <path d="M-11 -1.5 L11 -1.5" stroke="#f6b04a" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="-9" cy="5.5" r="2.2" fill="#f2efe6"/><circle cx="9" cy="5.5" r="2.2" fill="#f2efe6"/>
      </g>`,
    puzzle: () => `
      <g opacity=".85">
        <path d="M72 10 h7 a3 3 0 1 1 5 0 h7 v7 a3 3 0 1 0 0 5 v7 h-19 z" fill="#f2cf6a"/>
        <path d="M76 33 h6 a2.6 2.6 0 1 1 4.4 0 h6 v6 a2.6 2.6 0 1 1 0 4.4 v6 h-16.4 z" fill="#7cc4e8" transform="rotate(12 84 41)"/>
      </g>`,
    books: () => `
      <g transform="translate(70 12)" opacity=".95">
        <rect x="0" y="18" width="24" height="6" rx="1" fill="#b84a3e"/>
        <rect x="2" y="12" width="21" height="6" rx="1" fill="#3f6fa8"/>
        <rect x="-1" y="6" width="22" height="6" rx="1" fill="#5d8a4f"/>
        <path d="M3 21h17M5 15h15M2 9h16" stroke="#fff" stroke-width=".7" opacity=".6"/>
      </g>`,
    coffee: () => `
      <g transform="translate(74 14)" opacity=".95">
        <path d="M2 7 Q1 2 4 0 M8 7 Q7 2 10 0 M14 7 Q13 2 16 0" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".8"/>
        <path d="M0 9 h18 v11 a5 5 0 0 1 -5 5 h-8 a5 5 0 0 1 -5 -5 z" fill="#f2efe6"/>
        <path d="M18 12 a4 4 0 0 1 0 8" stroke="#f2efe6" stroke-width="2.2" fill="none"/>
        <path d="M5 15 c2 -2 5 -2 7 0 c-2 2 -5 2 -7 0z" fill="#8a5a3c"/>
      </g>`,
    hourglass: () => `
      <g transform="translate(76 9)" opacity=".95">
        <rect x="0" y="0" width="16" height="2.6" rx="1" fill="#8a6440"/>
        <rect x="0" y="27.4" width="16" height="2.6" rx="1" fill="#8a6440"/>
        <path d="M2 2.6 C2 10 7 12 7 15 C7 18 2 20 2 27.4 H14 C14 20 9 18 9 15 C9 12 14 10 14 2.6 Z" fill="#e6f2f5" opacity=".9"/>
        <path d="M4.5 7 H11.5 C10.5 10 8.5 11.5 8 13.5 C7.5 11.5 5.5 10 4.5 7 Z M3.5 27 C4 22.5 7 21 8 19 C9 21 12 22.5 12.5 27 Z" fill="#e8c06a"/>
      </g>`,
    trophy: () => `
      <g transform="translate(74 10)" opacity=".95">
        <path d="M3 0 h14 v7 a7 7 0 0 1 -14 0 z" fill="#f2c94c"/>
        <path d="M3 2 H0 a3.5 3.5 0 0 0 4 5 M17 2 h3 a3.5 3.5 0 0 1 -4 5" stroke="#f2c94c" stroke-width="1.6" fill="none"/>
        <rect x="8.6" y="13" width="2.8" height="5" fill="#d9ab2e"/>
        <rect x="4" y="18" width="12" height="4" rx="1" fill="#8a6440"/>
        <path d="M7 3 v5" stroke="#fff3c4" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>
      </g>`,
    bolts: () => `
      <path d="M80 6 L73 20 H79 L75 32 L88 15 H81 L85 6 Z" fill="#ffd84a" opacity=".95"/>
      <path d="M15 12 L11 20 H14.5 L12 27 L19.5 17 H15.5 L18 12 Z" fill="#ffd84a" opacity=".7"/>`,
    clipboard: () => `
      <g transform="translate(74 8) rotate(8)" opacity=".95">
        <rect x="0" y="2" width="18" height="24" rx="2" fill="#a8743f"/>
        <rect x="2.5" y="5" width="13" height="18.5" rx="1" fill="#fbf8f0"/>
        <rect x="5" y="0" width="8" height="4.5" rx="1.2" fill="#c9cdd3"/>
        <path d="M5 10 l1.5 1.5 3-3 M5 15 l1.5 1.5 3-3" stroke="#4f8a5b" stroke-width="1.1" fill="none" stroke-linecap="round"/>
        <path d="M11 10.5h3M11 15.5h3M5 20h9" stroke="#8a8a8a" stroke-width=".8"/>
      </g>`,
    crown: () => `
      <g transform="translate(73 12)" opacity=".9">
        <path d="M0 4 L5 11 L11 0 L17 11 L22 4 L20 18 H2 Z" fill="#e8c35a"/>
        <rect x="2" y="18" width="18" height="3.5" rx="1" fill="#c99d32"/>
        <circle cx="11" cy="12" r="1.8" fill="#b84a5a"/><circle cx="5.5" cy="14" r="1.2" fill="#4f7fbf"/><circle cx="16.5" cy="14" r="1.2" fill="#4f7fbf"/>
      </g>`,
  };

  // ---------- outfits ----------
  function outfit(o, u) {
    const [c1, c2] = o.colors;
    const base = `<path d="${BODY}" fill="url(#cloth${u})"/>`;
    const shadow = `<path d="M22 100 C23 90 26 84 30 80 M78 100 C77 90 74 84 70 80" stroke="${shade(c2, -0.25)}" stroke-width="1.2" fill="none" opacity=".7"/>`;
    switch (o.type) {
      case "hoodie":
        return base + shadow + `
          <path d="M33 74 C36 64 64 64 67 74 C62 70.5 38 70.5 33 74 Z" fill="${shade(c2, -0.18)}"/>
          <path d="M40 70 C44 76 56 76 60 70" fill="${shade(c2, -0.3)}"/>
          <path d="M45.5 75 L45 88 M54.5 75 L55 86" stroke="#f1ecf6" stroke-width="1.1" stroke-linecap="round"/>
          <circle cx="45" cy="88.5" r="1" fill="#f1ecf6"/><circle cx="55" cy="86.5" r="1" fill="#f1ecf6"/>
          ${o.pin ? `<path d="M70 84 l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="#f2cf6a"/>` : ""}`;
      case "tee":
        return base + shadow + `
          <path d="M41 70 C44 76.5 56 76.5 59 70" fill="none" stroke="${shade(c2, -0.2)}" stroke-width="2"/>
          ${o.number ? `<text x="64" y="93" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="12" fill="${o.accent || "#fff"}" opacity=".95">${o.number}</text>` : ""}
          ${o.stripe ? `<path d="M14 92 C30 86 70 86 86 92" stroke="${o.accent}" stroke-width="3" fill="none"/>` : ""}`;
      case "sweater":
        return base + shadow + `
          <path d="M42 70 L50 78 L45.5 80.5 L39.5 72.5 Z M58 70 L50 78 L54.5 80.5 L60.5 72.5 Z" fill="#f7f5ef"/>
          <path d="M50 78 L50 100" stroke="${shade(c2, -0.15)}" stroke-width=".8" opacity=".6"/>
          <path d="M20 96 h60" stroke="${shade(c2, -0.2)}" stroke-width="2.4" opacity=".55"/>`;
      case "scarf":
        return base + shadow;
      case "scarfTop":
        return `
          <path d="M38.5 68.5 C44 74.5 56 74.5 61.5 68.5 L63 74 C56 80.5 44 80.5 37 74 Z" fill="${o.accent}"/>
          <path d="M54 77 L58 96 L52 97 L50.5 78 Z" fill="${shade(o.accent, -0.12)}"/>
          <path d="M53.6 92 l5 -.6 M53.1 89 l5 -.6" stroke="${shade(o.accent, 0.35)}" stroke-width="1"/>
          <path d="M40 72 L60 72" stroke="${shade(o.accent, 0.35)}" stroke-width="1" opacity=".7"/>`;
      case "jacket":
        return base + `
          <path d="M41 70 L50 92 L59 70 Z" fill="${o.accent}"/>
          <path d="M41 70 L50 92 L45 100 L28 100 C30 86 34 76 41 70 Z M59 70 L50 92 L55 100 L72 100 C70 86 66 76 59 70 Z" fill="${shade(c1, -0.08)}"/>
          <path d="M41 70 L47 85 L43 86 Z M59 70 L53 85 L57 86 Z" fill="${shade(c1, 0.15)}"/>
          <path d="M33 88 L37 98 M67 88 L63 98" stroke="${shade(c1, 0.25)}" stroke-width=".8" opacity=".6"/>`;
      case "suit":
        return base + `
          <path d="M41 70 L50 94 L59 70 Z" fill="#f7f5ef"/>
          <path d="M48.4 73.5 H51.6 L52.6 77 L51.2 91 L50 93 L48.8 91 L47.4 77 Z" fill="${o.accent}"/>
          <path d="M48.4 73.5 H51.6 L51 76.5 H49 Z" fill="${shade(o.accent, -0.25)}"/>
          <path d="M41 70 L50 94 L45 100 L27 100 C29 86 33 76 41 70 Z M59 70 L50 94 L55 100 L73 100 C71 86 67 76 59 70 Z" fill="${shade(c1, 0.06)}"/>
          <path d="M41 70 L46.5 84 L42 85 Z M59 70 L53.5 84 L58 85 Z" fill="${shade(c1, 0.18)}"/>
          <path d="M64 86 l5 -1" stroke="#f7f5ef" stroke-width="1.6" stroke-linecap="round"/>`;
      case "polo":
        return base + shadow + `
          <path d="M42 70 L50 77 L46 80 L40 72.5 Z M58 70 L50 77 L54 80 L60 72.5 Z" fill="${shade(c1, 0.25)}"/>
          <path d="M50 77 V86" stroke="${shade(c2, -0.2)}" stroke-width="1"/><circle cx="50" cy="81" r=".8" fill="#fff"/><circle cx="50" cy="84" r=".8" fill="#fff"/>
          ${o.whistle ? `<path d="M43 72 C42 80 45 87 47 89 M57 72 C58 80 55 87 53 89" stroke="#e05a3a" stroke-width="1" fill="none"/>
            <rect x="46" y="88" width="9" height="4.5" rx="2.2" fill="#c9cdd3"/><circle cx="53" cy="90.2" r="1.2" fill="#8a8f96"/>` : ""}`;
    }
    return base;
  }

  // ---------- hair (drawn over the face) ----------
  // Hair is drawn in two layers: the back of the hair (behind the head and ears, so the
  // sides look natural) and the front (the hairline and fringe), shaded with a soft shine.
  const HAIR = {
    short: [`<path d="M36.5 41 C35.5 30 41 24 50 24 C59 24 64.5 30 63.5 41 C62.5 37 61 34.5 58.5 33.5 C54 32.3 46 32.3 41.5 33.5 C39 34.5 37.5 37 36.5 41 Z"/>`],
    swoop: [`<path d="M36.4 42 C35 30 41 23.2 50.5 23.2 C59.5 23.2 65 29.5 63.6 41 C62.8 37.6 61.6 35.6 59.6 34.6 C55 35.6 48.5 35 43.6 32.4 C42.6 35.4 40.6 37.4 38.6 38.4 C37.6 39.3 37 40.4 36.4 42 Z"/>`],
    slick: [`<path d="M36.6 40.5 C35.4 28.5 41 22.6 50.5 22.6 C60 22.6 65 28.5 63.5 40.5 C62.8 35.5 60.8 32 57.5 31 C52 29.8 46 30.2 42 31.6 C39.2 33.2 37.5 36.5 36.6 40.5 Z"/>`],
    buzz: [`<path d="M36.8 41 C35.8 29.5 41.2 24.6 50 24.6 C58.8 24.6 64.2 29.5 63.2 41 C62.4 37 60.6 34.6 57.2 33.8 C52.4 33.1 47.6 33.1 42.8 33.8 C39.4 34.6 37.6 37 36.8 41 Z"/>`],
    spiky: [`<path d="M36 42 C35 35 36.5 31 38 29 L36.5 22.5 L42 25.8 L43.2 18.6 L47.6 24.2 L51 17 L54 23.8 L58.8 19 L59.4 25.8 L64.5 23.4 L62.5 30 C64 33 64.5 37 64 42 C62.5 37.5 60 34.5 56 33.5 C50 32.5 44 33 41 34.8 C38.6 36.6 37 39 36 42 Z"/>`],
    curly: [[38, 37, 4.2], [40.5, 30.5, 4.8], [45.5, 26.5, 5], [51, 25.2, 5.2], [56.8, 27, 5], [61, 31.5, 4.6], [62.5, 37.2, 4], [44, 32.5, 4], [50, 31.4, 4.2], [56, 32.6, 4]]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`),
    under: [`<path d="M36.5 40 C36.5 44 37 46 37.6 48 L39.2 41 Z"/>`, `<path d="M63.5 40 C63.5 44 63 46 62.4 48 L60.8 41 Z"/>`],
    // shaggy locks poking out under a beanie
    underLong: [`<path d="M35.4 38 C34.6 45 35.4 50 37.4 53 C37.6 48 38.6 44 40.6 41.2 C42.6 40.2 44 40.6 45 41.6 C45.2 40.4 44.8 39.4 44 38.6 Z"/>`,
      `<path d="M64.6 38 C65.4 45 64.6 50 62.6 53 C62.4 48 61.4 44 59.4 41.2 C57.4 40.2 56 40.6 55 41.6 C54.8 40.4 55.2 39.4 56 38.6 Z"/>`],
    // a kid's bowl cut with a straight fringe
    bowl: [`<path d="M35.6 44 C34 29 40.6 22.4 50 22.4 C59.4 22.4 66 29 64.4 44 C63.8 41.6 63 40 62 39.4 C58 38.8 52 38.6 50 38.6 C48 38.6 42 38.8 38 39.4 C37 40 36.2 41.6 35.6 44 Z"/>`],
    // grey at the sides, bald on top
    receding: [`<path d="M36.2 44 C35.4 38 36 34 38 31.4 C38.6 34 39 37 39.2 40 C38.2 41 37 42.4 36.2 44 Z"/>`,
      `<path d="M63.8 44 C64.6 38 64 34 62 31.4 C61.4 34 61 37 60.8 40 C61.8 41 63 42.4 63.8 44 Z"/>`],
    bald: [],
    // a crest of spikes down the middle, sides shaved
    mohawk: [`<path d="M45.4 33 L44.2 23.4 L47.4 26 L48.4 18.4 L50.6 24.4 L53.2 19 L53.4 25.8 L56.6 23.6 L54.8 33 C52 32.2 48.4 32.2 45.4 33 Z"/>`],
    // long hair parted in the middle, falling past the shoulders
    long: [`<path d="M36.2 46 C34.6 30 41 22.6 50 22.6 C59 22.6 65.4 30 63.8 46 C63 40 61.4 35.6 58 32.6 C55 31 52 31.6 50 33.4 C48 31.6 45 31 42 32.6 C38.6 35.6 37 40 36.2 46 Z"/>`],
    // sleek hair pulled back, with a ponytail at the back
    ponytail: [`<path d="M36.6 42 C35.4 28.5 41 22.6 50.5 22.6 C60 22.6 65 28.5 63.5 42 C62.8 36 60.8 32.4 57.5 31.2 C52 29.6 46 30 42 31.6 C39.2 33.4 37.5 37 36.6 42 Z"/>`],
    // two big curly puffs, one on each side
    puffs: [[33.4, 30.5, 6.8], [66.6, 30.5, 6.8], [30.6, 25.6, 4.6], [69.4, 25.6, 4.6], [44.5, 27.5, 5.2], [55.5, 27.5, 5.2], [50, 25.6, 5.4], [40.4, 32.6, 3.8], [59.6, 32.6, 3.8]]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`),
    // short hair with a neat side part
    sidepart: [`<path d="M36.6 41.6 C35.4 29 41 23 50.6 23 C59.6 23 64.8 29 63.4 41.6 C62.6 37 61.2 34.4 58.6 33.2 C54 31.2 47.4 30.8 42.4 32.6 C39.8 34.6 37.8 37.6 36.6 41.6 Z"/>`],
  };
  const HAIR_BACK = `<path d="M34.8 47 C32.8 34 39 22.6 50 22.6 C61 22.6 67.2 34 65.2 47 C64.4 43 63.4 40.6 62.6 39.4 L37.4 39.4 C36.6 40.6 35.6 43 34.8 47 Z"/>`;

  function hairBack(style, c1) {
    if (!style || ["under", "buzz", "bald", "mohawk", "puffs", "bowl"].includes(style)) return "";
    if (style === "underLong") return `<g fill="${shade(c1, -0.18)}"><path d="M34.6 40 C33.6 48 34.6 54 36.6 57 L39 41 Z M65.4 40 C66.4 48 65.4 54 63.4 57 L61 41 Z"/></g>`;
    if (style === "receding") return `<g fill="${shade(c1, -0.12)}"><path d="M35.6 47 C34.6 40 35.6 35 37.6 32 L37.6 40 Z M64.4 47 C65.4 40 64.4 35 62.4 32 L62.4 40 Z"/></g>`;
    if (style === "long") return `<g fill="${shade(c1, -0.18)}"><path d="M34.4 44 C32.6 30 39 21.6 50 21.6 C61 21.6 67.4 30 65.6 44 C66.6 54 67.6 64 70 74 C64 76 59 74 57.6 70 L42.4 70 C41 74 36 76 30 74 C32.4 64 33.4 54 34.4 44 Z"/></g>`;
    if (style === "ponytail") return `<g fill="${shade(c1, -0.18)}">${HAIR_BACK}<path d="M61.4 27.4 C67.6 26 71.4 30 70.6 37 C70 43 67.6 48 68.8 55 C65 52 63.4 46 63.8 40 C64 35 63.4 31 61.4 27.4 Z"/></g>`;
    const back = style === "curly"
      ? `<path d="M33.8 47 C31.5 32 38.5 21.5 50 21.5 C61.5 21.5 68.5 32 66.2 47 C65 43 64 40.6 62.8 39.4 L37.2 39.4 C36 40.6 35 43 33.8 47 Z"/>`
      : HAIR_BACK;
    return `<g fill="${shade(c1, -0.18)}">${back}</g>`;
  }

  function hair(style, c1, c2, u) {
    const shapes = (HAIR[style] || []).join("");
    if (!shapes) return "";
    return `<defs>
        <linearGradient id="hg${u}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${shade(c2, 0.08)}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${shade(c1, -0.15)}"/></linearGradient>
        <clipPath id="hc${u}">${shapes}</clipPath>
      </defs>
      <g fill="url(#hg${u})">${shapes}</g>
      <g clip-path="url(#hc${u})">
        <ellipse cx="45" cy="27" rx="9" ry="3.2" fill="${shade(c2, 0.35)}" opacity=".45" filter="url(#soft${u})" transform="rotate(-12 45 27)"/>
        <path d="M37 41 C38 35 42 32.8 50 32.6 C58 32.8 62 35 63 41" stroke="${shade(c1, -0.35)}" stroke-width="1.6" fill="none" opacity=".35" filter="url(#soft${u})"/>
        ${style === "sidepart" ? `<path d="M43.6 24.6 C43 27.4 42.6 30 42.6 32.4" stroke="${shade(c1, -0.4)}" stroke-width=".7" fill="none"/>` : ""}
      </g>`;
  }

  // ---------- hats and accessories ----------
  function hat(a) {
    if (a.type === "cap") {
      const c = a.color;
      return `<path d="M35.3 40 C35 26 42 20.5 50 20.5 C58 20.5 65 26 64.7 40 C59 36.5 41 36.5 35.3 40 Z" fill="${c}"/>
        <path d="M35.3 40 C41 36.5 59 36.5 64.7 40 C67 40.5 71 41.5 73 43 C67 43 62 41.5 57 41 C51 40.3 42 40.5 35.3 40 Z" fill="${shade(c, -0.22)}"/>
        <path d="M50 20.5 V37.5" stroke="${shade(c, -0.15)}" stroke-width=".8"/>
        <circle cx="50" cy="21" r="1.3" fill="${shade(c, -0.15)}"/>
        <circle cx="45" cy="30" r="3.2" fill="#fff" opacity=".9"/><path d="M43.6 30 h2.8 M45 28.6 v2.8" stroke="${c}" stroke-width="1"/>`;
    }
    if (a.type === "beanie") {
      const c = a.color;
      return `<path d="M35.3 40 C34.5 25 41.5 18.5 50 18.5 C58.5 18.5 65.5 25 64.7 40 Z" fill="${c}"/>
        <path d="M40 22 C40 30 40.5 35 41 38 M45 19.5 C45 28 45.3 34 45.5 37.5 M50 18.6 V37.5 M55 19.5 C55 28 54.7 34 54.5 37.5 M60 22 C60 30 59.5 35 59 38" stroke="${shade(c, -0.15)}" stroke-width=".7" fill="none"/>
        <path d="M34.6 35.5 C42 32.5 58 32.5 65.4 35.5 L65.4 41.5 C58 38.5 42 38.5 34.6 41.5 Z" fill="${shade(c, -0.12)}"/>
        <circle cx="50" cy="17.5" r="3.4" fill="${a.pom || "#f2efe6"}"/>`;
    }
    return "";
  }

  function extras(list, u, L) {
    return (list || []).map((a) => {
      if (a === "glasses") return `
        <g fill="rgba(255,255,255,.12)" stroke="#2a2a30" stroke-width="1.2">
          <circle cx="44.2" cy="47" r="4.3"/><circle cx="55.8" cy="47" r="4.3"/>
        </g>
        <path d="M48.5 46.4 C49.5 45.6 50.5 45.6 51.5 46.4 M39.9 46.4 L37.3 45.4 M60.1 46.4 L62.7 45.4" stroke="#2a2a30" stroke-width="1" fill="none"/>`;
      if (a === "squareGlasses") return `
        <g fill="rgba(255,255,255,.1)" stroke="#3a3f4a" stroke-width="1">
          <rect x="39.6" y="44" width="9" height="6" rx="1.6"/><rect x="51.4" y="44" width="9" height="6" rx="1.6"/>
        </g>
        <path d="M48.6 46 C49.5 45.4 50.5 45.4 51.4 46 M39.6 46 L37.3 45.2 M60.4 46 L62.7 45.2" stroke="#3a3f4a" stroke-width=".9" fill="none"/>`;
      if (a === "headphones") return `
        <path d="M38 70 C40 77 60 77 62 70" stroke="#2c2f36" stroke-width="2.4" fill="none"/>
        <ellipse cx="37.8" cy="70.5" rx="3.6" ry="4.6" fill="#2c2f36"/><ellipse cx="62.2" cy="70.5" rx="3.6" ry="4.6" fill="#2c2f36"/>
        <ellipse cx="37.8" cy="70.5" rx="2" ry="3" fill="${L.accent || "#7cc4e8"}"/><ellipse cx="62.2" cy="70.5" rx="2" ry="3" fill="${L.accent || "#7cc4e8"}"/>`;
      if (a === "headphonesOn") return `
        <path d="M36 47 C33 22 67 22 64 47" stroke="#2c2f36" stroke-width="2.6" fill="none"/>
        <rect x="32.6" y="42.5" width="6.4" height="10" rx="3" fill="#2c2f36"/><rect x="61" y="42.5" width="6.4" height="10" rx="3" fill="#2c2f36"/>
        <rect x="34" y="44.5" width="3.6" height="6" rx="1.8" fill="${L.accent || "#7cc4e8"}"/><rect x="62.4" y="44.5" width="3.6" height="6" rx="1.8" fill="${L.accent || "#7cc4e8"}"/>
        <path d="M27 40 q2 -3 4 0 M70 38 q2 -3 4 0" stroke="#fff" stroke-width=".9" fill="none" opacity=".7"/>
        <circle cx="26.6" cy="41.2" r="1.1" fill="#fff" opacity=".7"/><circle cx="73.6" cy="39.2" r="1.1" fill="#fff" opacity=".7"/>`;
      if (a === "medal") return `
        <path d="M44 71 L49 86 M56 71 L51 86" stroke="#3f6fa8" stroke-width="3"/>
        <path d="M44 71 L49 86" stroke="#d9473f" stroke-width="1.2"/>
        <circle cx="50" cy="88" r="4.6" fill="#f2c94c" stroke="#c99d32" stroke-width="1"/>
        <path d="m50 85.4.8 1.6 1.8.2-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.2z" fill="#fff3c4"/>`;
      if (a === "freckles") return `
        <g fill="#b07a5a" opacity=".55">
          <circle cx="42" cy="51.5" r=".55"/><circle cx="43.8" cy="52.6" r=".55"/><circle cx="41.4" cy="53.4" r=".5"/>
          <circle cx="58" cy="51.5" r=".55"/><circle cx="56.2" cy="52.6" r=".55"/><circle cx="58.6" cy="53.4" r=".5"/>
        </g>`;
      return "";
    }).join("");
  }

  // ---------- face details ----------
  // Face shapes: each changes the jaw and chin, so heads have different silhouettes.
  const FACES = {
    oval:   "M37 40 C37 28 63 28 63 40 C63.5 50 62 57 58 62 C54.5 66 45.5 66 42 62 C38 57 36.5 50 37 40 Z",
    round:  "M35.6 42 C35.6 27.5 64.4 27.5 64.4 42 C64.8 52 62.4 58.6 57.4 62 C53.6 64.4 46.4 64.4 42.6 62 C37.6 58.6 35.2 52 35.6 42 Z",
    square: "M36.4 40 C36.4 28 63.6 28 63.6 40 C63.9 49 63.8 55 61.8 59.6 C58.8 65 41.2 65 38.2 59.6 C36.2 55 36.1 49 36.4 40 Z",
    long:   "M38.2 39 C38.2 26.6 61.8 26.6 61.8 39 C62.3 50 61 59.5 57 64.6 C54 68.2 46 68.2 43 64.6 C39 59.5 37.7 50 38.2 39 Z",
    heart:  "M36.4 40 C36.4 27.6 63.6 27.6 63.6 40 C63.6 48 61 55.2 56.4 60.8 C53.4 64.6 46.6 64.6 43.6 60.8 C39 55.2 36.4 48 36.4 40 Z",
  };

  const NOSES = {
    line:   (S) => `<path d="M50.4 47.5 C50.8 50.5 51.6 52.8 52.2 54 C51.2 54.8 49.6 54.8 48.6 54.2" stroke="${S[4]}" stroke-width=".65" fill="none"/>`,
    button: (S) => `<ellipse cx="50" cy="53" rx="2" ry="1.5" fill="${S[2]}" opacity=".35"/><path d="M48.4 53.6 C49.4 54.6 50.6 54.6 51.6 53.6" stroke="${S[4]}" stroke-width=".6" fill="none"/>`,
    long:   (S) => `<path d="M50.2 45.6 C50.8 50 51.8 53.8 52.6 55.6 C51.4 56.6 49.4 56.6 48.2 55.8" stroke="${S[4]}" stroke-width=".7" fill="none"/>`,
    wide:   (S) => `<path d="M50.2 47.5 C50.5 50.5 51 52.5 51.8 53.4" stroke="${S[4]}" stroke-width=".6" fill="none"/><path d="M46.6 53.6 C47 55.6 49 55.8 50 55 C51 55.8 53 55.6 53.4 53.6" stroke="${S[4]}" stroke-width=".75" fill="none"/>`,
    hooked: (S) => `<path d="M49.8 45.6 C52.8 49 53.6 52.8 52.4 55 C51.4 56 49.8 55.8 48.6 55" stroke="${S[4]}" stroke-width=".75" fill="none"/>`,
  };

  // eye positions can sit a little wider or closer, higher or lower
  function eyes(kind, o = {}) {
    const g = o.gap || 0, dy = o.dy || 0;
    const L = 44.3 - g, R = 55.7 + g, Y = 47 + dy;
    const ink = "#2a1a14", iris = o.iris || "#3b2a20";
    const arc = (cx, up = 1) => `<path d="M${cx - 2.7} ${Y + 0.4} C${cx - 1.3} ${Y - 1.2 * up} ${cx + 1.3} ${Y - 1.2 * up} ${cx + 2.7} ${Y + 0.4}" stroke="${ink}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
    const open = (cx, rx, ry, pr, look = 0) => `
      <ellipse cx="${cx}" cy="${Y}" rx="${rx}" ry="${ry}" fill="#fff"/>
      <circle cx="${cx + 0.2 + look}" cy="${Y + 0.1}" r="${pr}" fill="${iris}"/>
      <circle cx="${cx + 0.2 + look}" cy="${Y + 0.1}" r="${pr * 0.5}" fill="#120c08"/>
      <circle cx="${cx + 0.7 + look}" cy="${Y - 0.4}" r="${pr * 0.34}" fill="#fff"/>
      <path d="M${cx - rx - 0.2} ${Y - 0.9} C${cx - rx * 0.5} ${Y - ry - 0.5} ${cx + rx * 0.5} ${Y - ry - 0.5} ${cx + rx + 0.1} ${Y - 0.9}" stroke="${ink}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
    const lash = (cx, dir) => o.lashes ? `<path d="M${cx + dir * 2.4} ${Y - 1.4} l${dir * 1.3} -1.1 M${cx + dir * 1.6} ${Y - 1.9} l${dir * 0.9} -1.3" stroke="${ink}" stroke-width=".7" stroke-linecap="round"/>` : "";
    const lid = (cx, rx, amt) => `<path d="M${cx - rx - 0.4} ${Y + 0.2 - amt} L${cx - rx - 0.4} ${Y - 3} L${cx + rx + 0.4} ${Y - 3} L${cx + rx + 0.4} ${Y + 0.2 - amt} C${cx + rx * 0.4} ${Y + 0.6 - amt} ${cx - rx * 0.4} ${Y + 0.6 - amt} ${cx - rx - 0.4} ${Y + 0.2 - amt} Z" fill="${o.skin}"/>
      <path d="M${cx - rx - 0.3} ${Y + 0.2 - amt} C${cx - rx * 0.4} ${Y + 0.6 - amt} ${cx + rx * 0.4} ${Y + 0.6 - amt} ${cx + rx + 0.3} ${Y + 0.2 - amt}" stroke="${ink}" stroke-width="1" fill="none"/>`;
    switch (kind) {
      case "happy": return arc(L) + arc(R) + lash(L, -1) + lash(R, 1);
      case "big": return open(L, 2.7, 2.3, 1.7) + open(R, 2.7, 2.3, 1.7) + lash(L, -1) + lash(R, 1);
      case "wide": return open(L, 2.5, 2, 1.45) + open(R, 2.5, 2, 1.45);
      case "wink": return open(L, 2.4, 1.6, 1.35) + `<path d="M${R - 2.7} ${Y} C${R - 1.2} ${Y + 1} ${R + 1.2} ${Y + 1} ${R + 2.7} ${Y - 0.2}" stroke="${ink}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
      case "sleepy": return open(L, 2.4, 1.5, 1.3) + open(R, 2.4, 1.5, 1.3) + lid(L, 2.4, 0.3) + lid(R, 2.4, 0.3);
      case "narrow": return open(L, 2.4, 1.1, 1.05, 0.3) + open(R, 2.4, 1.1, 1.05, 0.3) + lid(L, 2.4, 0.5) + lid(R, 2.4, 0.5);
      case "side": return open(L, 2.3, 1.5, 1.3, 0.9) + open(R, 2.3, 1.5, 1.3, 0.9) + lash(L, -1) + lash(R, 1);
      case "fierce": return open(L, 2.4, 1.4, 1.3) + open(R, 2.4, 1.4, 1.3)
        + `<path d="M${L - 2.6} ${Y - 1.6} L${L + 2.6} ${Y - 0.6} M${R + 2.6} ${Y - 1.6} L${R - 2.6} ${Y - 0.6}" stroke="${ink}" stroke-width="1.1" stroke-linecap="round"/>`;
      default: return open(L, 2.3, 1.45, 1.3) + open(R, 2.3, 1.45, 1.3) + lash(L, -1) + lash(R, 1);
    }
  }

  function brows(kind, c, o = {}) {
    const g = o.gap || 0, dy = (o.dy || 0);
    const w = kind === "bushy" ? 2.3 : kind === "thin" ? 0.8 : 1.25;
    const s = `stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"`;
    const t = `transform="translate(0 ${dy})"`;
    const Lx = -g, Rx = g;
    const pair = (l, r) => `<g ${t}><path d="${l}" ${s} transform="translate(${Lx} 0)"/><path d="${r}" ${s} transform="translate(${Rx} 0)"/></g>`;
    switch (kind) {
      case "raised": return pair("M40.8 42 C42.8 40.6 45.4 40.6 47 41.8", "M53 41.8 C54.6 40.6 57.2 40.6 59.2 42");
      case "oneUp": return pair("M40.8 43.4 C42.8 42.6 45.4 42.6 47 43.2", "M53 41.6 C55 39.6 57.4 39.8 59.2 41.4");
      case "angry": return pair("M40.6 41.8 C42.6 42.2 45 43 47.2 44.2", "M52.8 44.2 C55 43 57.4 42.2 59.4 41.8");
      case "worried": return pair("M40.8 43.6 C42.8 43.2 45.2 42.2 47 41.2", "M53 41.2 C54.8 42.2 57.2 43.2 59.2 43.6");
      case "focused": return pair("M40.8 42.6 C42.8 42.3 45.4 42.6 47 43.4", "M53 43.4 C54.6 42.6 57.2 42.3 59.2 42.6");
      case "bushy": return pair("M40.4 43 C42.6 41.6 45.4 41.8 47.2 43", "M52.8 43 C54.6 41.8 57.4 41.6 59.6 43");
      case "thin": return pair("M41 42.6 C43 41.4 45.4 41.4 46.8 42.2", "M53.2 42.2 C54.6 41.4 57 41.4 59 42.6");
      default: return pair("M40.8 43.4 C42.8 42.4 45.4 42.4 47 43.2", "M53 42.6 C55 41.6 57.4 41.8 59.2 42.8");
    }
  }

  function mouth(kind, o = {}) {
    const lip = o.lips || "#7a3a2c";
    switch (kind) {
      case "grin": return `
        <path d="M43.8 57.4 C46 61.6 54 61.6 56.4 57.2 C53 58.6 47 58.6 43.8 57.4 Z" fill="#fff" stroke="${lip}" stroke-width=".9" stroke-linejoin="round"/>
        <path d="M43.4 57.2 C43 56.8 42.8 56.4 42.8 56 M56.8 57 C57.2 56.6 57.4 56.2 57.4 55.8" stroke="${lip}" stroke-width=".7" fill="none" stroke-linecap="round"/>`;
      case "gap": return `
        <path d="M43 56.8 C45.5 62.6 54.5 62.6 57 56.8 C53 58.2 47 58.2 43 56.8 Z" fill="#6a2a22" stroke="${lip}" stroke-width=".9" stroke-linejoin="round"/>
        <path d="M44 57.3 C46.5 58.3 48.6 58.4 49.4 58.4 L49.4 59.8 C47.6 59.8 45.6 59.2 44.4 58.5 Z M50.8 58.4 C51.6 58.4 53.6 58.3 56 57.3 L55.6 58.5 C54.4 59.2 52.4 59.8 50.8 59.8 Z" fill="#fff"/>
        <path d="M47.2 61.2 C48.8 60.4 51.2 60.4 52.8 61.2" stroke="#e0807a" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
      case "laugh": return `
        <path d="M43.2 56.8 C45.5 63.5 54.5 63.5 56.8 56.8 C53 57.8 47 57.8 43.2 56.8 Z" fill="#7a2f28" stroke="#6a2a22" stroke-width=".8" stroke-linejoin="round"/>
        <path d="M44.2 57.3 C47 58.2 53 58.2 55.8 57.3 L55.3 58.6 C52.5 59.3 47.5 59.3 44.7 58.6 Z" fill="#fff"/>
        <path d="M47 61.6 C48.8 60.6 51.2 60.6 53 61.6" stroke="#e0807a" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
      case "tongue": return `
        <path d="M44 57 C46.5 61.4 53.5 61.4 56 57 C53 58 47 58 44 57 Z" fill="#6a2a22" stroke="${lip}" stroke-width=".9" stroke-linejoin="round"/>
        <path d="M44.8 57.4 C47.4 58.2 52.6 58.2 55.2 57.4 L54.8 58.4 C52.4 58.9 47.6 58.9 45.2 58.4 Z" fill="#fff"/>
        <path d="M51 59.4 C51 63.6 56.4 64 56 59.6 C54.6 60.2 52.6 60.2 51 59.4 Z" fill="#e8737a" stroke="#b8505a" stroke-width=".6"/>
        <path d="M53.4 60.4 V62.2" stroke="#b8505a" stroke-width=".5"/>`;
      case "smirk": return `
        <path d="M45 58.4 C48 59.4 52.5 59 56.2 56.6" stroke="${lip}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
        <path d="M56.2 56.6 C56.7 56.2 57 55.8 57.1 55.4" stroke="${lip}" stroke-width=".7" fill="none" stroke-linecap="round"/>`;
      case "flat": return `<path d="M45.4 58.6 C47.4 58.2 49 58.8 50.6 58.4 C52.2 58 53.4 58.6 54.6 58.2" stroke="${lip}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
      case "o": return `<ellipse cx="50" cy="58.6" rx="2" ry="2.4" fill="#6a2a22" stroke="${lip}" stroke-width=".8"/>`;
      case "teeth": return `
        <path d="M43.4 56.8 C45 60.6 55 60.6 56.6 56.8 Z" fill="#fff" stroke="${lip}" stroke-width="1" stroke-linejoin="round"/>
        <path d="M43.8 57.8 C47 58.6 53 58.6 56.2 57.8 M47 57.2 V59.4 M50 57.4 V59.8 M53 57.2 V59.4" stroke="#c8bfb4" stroke-width=".45" fill="none"/>`;
      case "lips": return `
        <path d="M45 57.4 C46.6 56.4 48.6 56.4 50 57 C51.4 56.4 53.4 56.4 55 57.4 C53.4 58 46.6 58 45 57.4 Z" fill="${lip}"/>
        <path d="M45 57.4 C47 60.4 53 60.4 55 57.4 C53 58.2 47 58.2 45 57.4 Z" fill="${shade(lip, 0.15)}"/>
        <path d="M45 57.4 C47 58.4 53 58.4 55 57.4" stroke="${shade(lip, -0.35)}" stroke-width=".5" fill="none"/>`;
      default: return `<path d="M44.5 57.6 C47 60.2 53 60.2 55.5 57.6" stroke="${lip}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
    }
  }

  function beard(kind, c) {
    const lo = shade(c, -0.15);
    switch (kind) {
      case "full": return `
        <path d="M37.5 46 C37.5 56 41 65.5 50 66.5 C59 65.5 62.5 56 62.5 46 C61.5 52.5 59.5 57 56 58.8 C53 56.8 47 56.8 44 58.8 C40.5 57 38.5 52.5 37.5 46 Z" fill="${c}"/>
        <path d="M44.5 56.6 C46.5 55.2 48.8 55.4 50 56.2 C51.2 55.4 53.5 55.2 55.5 56.6 C53.5 57.6 46.5 57.6 44.5 56.6 Z" fill="${lo}"/>`;
      case "stubble": return `
        <path d="M38.5 50 C39 58 43 65 50 65.6 C57 65 61 58 61.5 50 C60 56 56 61 50 61.4 C44 61 40 56 38.5 50 Z" fill="${c}" opacity=".28"/>`;
      case "mustache": return `
        <path d="M43.6 57 C45 54.6 48.4 54.6 50 55.8 C51.6 54.6 55 54.6 56.4 57 C55.2 56.6 53.6 56.4 52.6 56.8 C51.6 57.2 48.4 57.2 47.4 56.8 C46.4 56.4 44.8 56.6 43.6 57 Z" fill="${c}"/>`;
      case "goatee": return `
        <path d="M44.4 56.8 C46 55 48.6 55.2 50 56 C51.4 55.2 54 55 55.6 56.8 C54.2 56.6 52.6 56.6 50 57 C47.4 56.6 45.8 56.6 44.4 56.8 Z" fill="${c}"/>
        <path d="M46.6 61 C47.6 66 52.4 66 53.4 61 C52 62 48 62 46.6 61 Z" fill="${c}"/>`;
    }
    return "";
  }

  // lines that show age: worry lines, crow's feet, smile lines, bags under the eyes
  function age(kind, S) {
    const st = `stroke="${S[4]}" fill="none" stroke-linecap="round"`;
    if (kind === "old") return `
      <path d="M42.5 35 C46 34 54 34 57.5 35 M44 37.4 C47 36.6 53 36.6 56 37.4" ${st} stroke-width=".55" opacity=".55"/>
      <path d="M38.8 47.4 l-1.4 -.8 M38.8 48.6 l-1.5 .3 M61.2 47.4 l1.4 -.8 M61.2 48.6 l1.5 .3" ${st} stroke-width=".5" opacity=".7"/>
      <path d="M42 50.2 C43.4 51 45.4 51 46.6 50.2 M53.4 50.2 C54.6 51 56.6 51 58 50.2" ${st} stroke-width=".5" opacity=".6"/>
      <path d="M46.4 53.4 C45 55 44.2 56.4 44 58.2 M53.6 53.4 C55 55 55.8 56.4 56 58.2" ${st} stroke-width=".6" opacity=".6"/>`;
    if (kind === "adult") return `<path d="M46.6 54 C45.4 55.4 44.8 56.4 44.6 57.6 M53.4 54 C54.6 55.4 55.2 56.4 55.4 57.6" ${st} stroke-width=".5" opacity=".4"/>`;
    return "";
  }

  // ---------- hands and arms: what each bot is holding or doing ----------
  // an arm coming up from the bottom of the picture (a sleeve), ending at the hand
  function arm(x1, y1, cx, cy, x2, y2, color) {
    return `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" stroke="${shade(color, -0.22)}" stroke-width="13" stroke-linecap="round" fill="none"/>
      <path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" stroke="${color}" stroke-width="11" stroke-linecap="round" fill="none"/>`;
  }
  // a hand gripping something (seen from the front); dir 1 = thumb to the right
  function grip(x, y, S, dir = 1, rot = 0) {
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${dir} 1)">
      <rect x="-5" y="-4.2" width="10" height="8.4" rx="3.6" fill="${S[1]}" stroke="${S[4]}" stroke-width=".5"/>
      <path d="M-4.6 -1.4 H2.6 M-4.6 1.4 H2.6" stroke="${S[4]}" stroke-width=".55" opacity=".7"/>
      <path d="M2.6 -4.2 C6.4 -4.4 7.2 -.4 5 1.6 C4 2.4 3 1.6 3 .6 Z" fill="${S[0]}" stroke="${S[4]}" stroke-width=".5"/>
    </g>`;
  }
  // thumbs up
  function thumbsUp(x, y, S) {
    return `<g transform="translate(${x} ${y})">
      <rect x="-5.5" y="-3" width="11" height="10" rx="3.6" fill="${S[1]}" stroke="${S[4]}" stroke-width=".5"/>
      <path d="M-5.2 0.4 H3.6 M-5.2 3.2 H3.6" stroke="${S[4]}" stroke-width=".55" opacity=".7"/>
      <path d="M-2.2 -2.8 C-3 -6 -2.6 -10.5 .2 -11.2 C2.4 -11.6 2.4 -8.6 1.8 -6.2 C1.4 -4.6 1.6 -3.6 2 -3 Z" fill="${S[0]}" stroke="${S[4]}" stroke-width=".5"/>
    </g>`;
  }

  const HOLD = {
    // Archie: reading his spellbook, a little magic floating off the page
    spellbook: (S, L) => {
      const sl = L.outfit.colors[0];
      return arm(14, 104, 18, 92, 31, 87, sl) + arm(86, 104, 82, 92, 69, 87, sl) + `
        <g transform="translate(50 84)">
          <path d="M-20 -6 C-12 -10 -4 -9 0 -5 C4 -9 12 -10 20 -6 L20 12 C12 8 4 9 0 13 C-4 9 -12 8 -20 12 Z" fill="#6b3a26"/>
          <path d="M-18.5 -7 C-11 -10.5 -4 -9.5 0 -5.6 C4 -9.5 11 -10.5 18.5 -7 L18.5 9.6 C11 6.6 4 7.4 0 11 C-4 7.4 -11 6.6 -18.5 9.6 Z" fill="#f6eedb"/>
          <path d="M0 -5.6 V11" stroke="#c9b894" stroke-width=".8"/>
          <path d="M-15 -3.5 C-11 -5 -6 -5 -3 -3.4 M-15 0 C-11 -1.5 -6 -1.5 -3 0 M-15 3.5 C-11 2 -7 2 -3 3.4 M3 -3.4 C6 -5 11 -5 15 -3.5 M3 0 C6 -1.5 11 -1.5 15 0" stroke="#bda98a" stroke-width=".7" fill="none"/>
          <circle cx="9" cy="4.5" r="2.6" fill="none" stroke="#9a7bd0" stroke-width=".8"/>
        </g>
        <path d="M58 64 l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z M66 56 l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z M46 66 l.5 1.1 1.1.5-1.1.5-.5 1.1-.5-1.1-1.1-.5 1.1-.5z" fill="#fff3b0"/>`
        + grip(31, 86, S, 1) + grip(69, 86, S, -1);
    },
    // Milo: holding his football, ready to play
    ball: (S, L) => {
      const sl = L.outfit.colors[0];
      return arm(12, 104, 16, 92, 36, 86, sl) + arm(88, 104, 84, 92, 64, 86, sl) + `
        <g transform="translate(50 86)">
          <circle r="12.5" fill="#fbfbf8" stroke="#cfcfc8" stroke-width=".6"/>
          <path d="M0 -5 L4.8 -1.5 L3 4 L-3 4 L-4.8 -1.5 Z" fill="#2b2b2b"/>
          <path d="M0 -5 V-12.5 M4.8 -1.5 L11.8 -3.8 M3 4 L7.2 10 M-3 4 L-7.2 10 M-4.8 -1.5 L-11.8 -3.8" stroke="#2b2b2b" stroke-width="1.1"/>
          <path d="M-8 -9 C-5 -11 -1 -12 2 -11.6" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/>
        </g>` + grip(37, 86, S, 1, 90) + grip(63, 86, S, -1, -90);
    },
    // Toby: leaning on his skateboard
    skateboard: (S, L) => {
      const sl = L.outfit.colors[0];
      return `<g transform="translate(78 78) rotate(-8)">
          <rect x="-5" y="-28" width="10" height="56" rx="5" fill="#e0603a"/>
          <path d="M0 -23 V23" stroke="#f6b04a" stroke-width="2.2" stroke-linecap="round"/>
          <rect x="-6.5" y="-18" width="13" height="2.4" rx="1" fill="#8f949c"/><rect x="-6.5" y="14" width="13" height="2.4" rx="1" fill="#8f949c"/>
          <circle cx="-6.8" cy="-17" r="2.4" fill="#f2efe6"/><circle cx="6.8" cy="-17" r="2.4" fill="#f2efe6"/>
        </g>` + arm(90, 104, 88, 90, 77, 74, sl) + grip(77, 73, S, -1);
    },
    // Nico: listening to music, turning a puzzle piece in his fingers
    puzzle: (S, L) => {
      const sl = L.outfit.colors[0];
      return arm(84, 104, 84, 84, 68, 74, sl) + `
        <path d="M61 58 h5 a2.4 2.4 0 1 1 4 0 h5 v5 a2.4 2.4 0 1 0 0 4 v5 h-14 z" fill="#f2cf6a" stroke="#c9a23a" stroke-width=".6" transform="rotate(-12 68 65)"/>`
        + grip(68, 73, S, -1, -10);
    },
    // Felix: hugging his favourite opening book
    book: (S, L) => {
      const sl = L.outfit.colors[0];
      return `<g transform="translate(40 84) rotate(-8)">
          <rect x="-11" y="-14" width="22" height="28" rx="1.6" fill="#2f5a8a"/>
          <rect x="-11" y="-14" width="3" height="28" fill="#244a73"/>
          <rect x="-5" y="-8" width="13" height="7" rx="1" fill="#f2cf6a"/>
          <path d="M-2 -5.6 h7 M-2 -3.4 h5" stroke="#8a6a2a" stroke-width=".8"/>
          <path d="M11 -13 V13" stroke="#f6eedb" stroke-width="1.4"/>
        </g>` + arm(88, 104, 78, 96, 52, 88, sl) + grip(52, 88, S, -1);
    },
    // Ravi: warm coffee in both hands
    coffee: (S, L) => {
      const sl = L.outfit.colors[0];
      return arm(12, 104, 18, 94, 40, 86, sl) + arm(88, 104, 82, 94, 60, 86, sl) + `
        <path d="M45 72 Q43.5 68 46 65 M50 71 Q48.5 67 51 64 M55 72 Q53.5 68 56 65" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".75"/>
        <g transform="translate(50 84)">
          <path d="M-8.5 -8 h17 v12 a6 6 0 0 1 -6 6 h-5 a6 6 0 0 1 -6 -6 z" fill="#f2efe6" stroke="#cfcac0" stroke-width=".6"/>
          <ellipse cx="0" cy="-8" rx="8.5" ry="2" fill="#7a4a2c"/>
          <path d="M-5 -1 c1.6 -1.6 3.4 -1.6 5 0 c1.6 1.6 3.4 1.6 5 0" stroke="#e0a030" stroke-width="1.1" fill="none"/>
        </g>` + grip(40.5, 86, S, 1) + grip(59.5, 86, S, -1);
    },
    // Omar: patient, an hourglass in his hand
    hourglass: (S, L) => {
      const sl = L.outfit.colors[0];
      return arm(84, 104, 84, 90, 66, 84, sl) + `
        <g transform="translate(66 66)">
          <rect x="-7" y="-1" width="14" height="2.4" rx="1" fill="#8a6440"/>
          <rect x="-7" y="19" width="14" height="2.4" rx="1" fill="#8a6440"/>
          <path d="M-5.5 1.4 C-5.5 7 -1 8.6 -1 10.2 C-1 11.8 -5.5 13.4 -5.5 19 H5.5 C5.5 13.4 1 11.8 1 10.2 C1 8.6 5.5 7 5.5 1.4 Z" fill="#e6f2f5" opacity=".92"/>
          <path d="M-3.6 4.4 H3.6 C2.8 6.6 1 7.6 0 9 C-1 7.6 -2.8 6.6 -3.6 4.4 Z M-4.4 18.6 C-4 15.6 -1.2 14.6 0 13.2 C1.2 14.6 4 15.6 4.4 18.6 Z" fill="#e8c06a"/>
        </g>` + grip(66, 86, S, -1);
    },
    // Jonah: lifting his trophy
    trophy: (S, L) => {
      const sl = L.outfit.colors[0];
      return arm(90, 104, 92, 72, 80, 52, sl) + `
        <g transform="translate(80 30)">
          <path d="M-7.5 0 h15 v7 a7.5 7.5 0 0 1 -15 0 z" fill="#f2c94c"/>
          <path d="M-7.5 2 H-10.5 a3.6 3.6 0 0 0 4 5.2 M7.5 2 h3 a3.6 3.6 0 0 1 -4 5.2" stroke="#f2c94c" stroke-width="1.6" fill="none"/>
          <rect x="-1.4" y="14" width="2.8" height="4" fill="#d9ab2e"/>
          <rect x="-5.5" y="18" width="11" height="4" rx="1" fill="#8a6440"/>
          <path d="M-3.8 2.6 v5" stroke="#fff3c4" stroke-width="1.2" stroke-linecap="round" opacity=".85"/>
        </g>
        <path d="M70 26 l.8 1.8 1.8.8-1.8.8-.8 1.8-.8-1.8-1.8-.8 1.8-.8z M91 24 l.7 1.5 1.5.7-1.5.7-.7 1.5-.7-1.5-1.5-.7 1.5-.7z" fill="#fff3b0"/>`
        + grip(80, 52, S, -1, -90);
    },
    // Leo: fired up, thumbs up
    thumbs: (S, L) => {
      const sl = L.outfit.colors[0];
      return arm(88, 104, 86, 88, 72, 80, sl) + thumbsUp(72, 77, S);
    },
    // Sami: the coach with his clipboard and pen
    clipboard: (S, L) => {
      const sl = L.outfit.colors[0];
      return `<g transform="translate(36 82) rotate(-10)">
          <rect x="-11" y="-14" width="22" height="28" rx="2" fill="#a8743f"/>
          <rect x="-8.5" y="-10.5" width="17" height="22.5" rx="1" fill="#fbf8f0"/>
          <rect x="-5" y="-16" width="10" height="5" rx="1.4" fill="#c9cdd3"/>
          <path d="M-6 -5 l1.6 1.6 3.2-3.2 M-6 1 l1.6 1.6 3.2-3.2" stroke="#4f8a5b" stroke-width="1.2" fill="none" stroke-linecap="round"/>
          <path d="M0 -4.4 h5 M0 1.6 h5 M-6 7 h11" stroke="#8a8a8a" stroke-width=".9"/>
        </g>` + arm(12, 104, 14, 96, 27, 90, sl) + grip(27, 89, S, 1)
        + arm(88, 104, 76, 98, 54, 86, sl) + `<path d="M52 84 L44 76" stroke="#2c2f36" stroke-width="1.6" stroke-linecap="round"/>` + grip(54, 86, S, -1, -40);
    },
    // Dorian: calmly holding up a king, as if to say "checkmate"
    king: (S, L) => {
      const sl = L.outfit.colors[0];
      return arm(88, 104, 86, 86, 70, 76, sl) + `
        <g transform="translate(70 62)">
          <path d="M-1 -10 h2 v2.4 h2.4 v2 h-2.4 v2.2 h-2 v-2.2 h-2.4 v-2 h2.4 z" fill="#e8e2d4"/>
          <path d="M-4 -3.4 C-4 -6 4 -6 4 -3.4 C4 -1.6 2.6 -.6 2.6 1 L3.4 8 H-3.4 L-2.6 1 C-2.6 -.6 -4 -1.6 -4 -3.4 Z" fill="#f2ede2"/>
          <rect x="-5.2" y="8" width="10.4" height="3.2" rx="1" fill="#d8d0bf"/>
          <path d="M-2 -3.6 v8" stroke="#fff" stroke-width="1" opacity=".7"/>
        </g>` + grip(70, 76, S, -1);
    },
  };


  // ---------- stone character busts (the bot characters) ----------
  // Each character is a carved statue: [highlight, mid, shadow] stone colors, a glow color, a background.
  const STATUES = {
    soldier:    { stone: ["#d9d2c4", "#a39a88", "#5e574c"], bg: ["#8a6a4a", "#4e3a28"], glow: "#ffd27a" },
    shieldbro:  { stone: ["#d2cdc2", "#9a9486", "#58534a"], bg: ["#4f7a78", "#2a4544"], glow: "#ffd27a" },
    gargoyle:   { stone: ["#a9a3a8", "#6e6870", "#38343c"], bg: ["#4a3560", "#1e1428"], glow: "#ff8a2a" },
    charger:    { stone: ["#dcd6ca", "#a29a8a", "#5a5348"], bg: ["#8a3434", "#401818"], glow: "#ff5a2a" },
    bastion:    { stone: ["#b4b0a8", "#7c776e", "#423e38"], bg: ["#4c5466", "#22262f"], glow: "#ffcc44" },
    templar:    { stone: ["#ece6d8", "#b8ae98", "#6e6656"], bg: ["#c9a85a", "#6e5422"], glow: "#ffd76a" },
    inquisitor: { stone: ["#6a6670", "#3e3a44", "#1a181e"], bg: ["#2a1e3a", "#0c0812"], glow: "#b48aff" },
    valkyrie:   { stone: ["#e4ddd0", "#aaa292", "#625a4e"], bg: ["#a8402a", "#4a1810"], glow: "#ffd27a" },
    sovereign:  { stone: ["#5a5662", "#2c2a32", "#0e0d12"], bg: ["#2e4a8a", "#121e40"], glow: "#ffd27a", veins: true },
    automaton:  { stone: ["#9aa2a8", "#5e666c", "#2c3236"], bg: ["#1c3a44", "#0a161c"], glow: "#4ad8ff" },
    tactician:  { stone: ["#e8f4ff", "#a8c4e0", "#5878a0"], bg: ["#1a2440", "#080c18"], glow: "#bfe6ff", ghost: true },
  };

  function statue(bot) {
    const u = `${bot.id}${n++}`;
    const kind = bot.look.statue;
    const C = STATUES[kind];
    const [hi, mid, lo] = C.stone;
    const ink = shade(lo, -0.5);
    const S = `url(#s${u})`, SV = `url(#sv${u})`;
    const soft = `filter="url(#soft${u})"`, blur = `filter="url(#gl${u})"`;
    const G = C.glow;

    // a carved stone face; o: eyes ("carved" | "glow" | "slit"), brow, mouth, beard
    const face = (cx, cy, rx, ry, o = {}) => {
      const ex = rx * 0.42, ey = cy - ry * 0.08;
      const eye = (x) => o.eyes === "glow"
        ? `<ellipse cx="${x}" cy="${ey}" rx="${rx * 0.2}" ry="${ry * 0.09}" fill="${G}" ${blur} opacity=".9"/><ellipse cx="${x}" cy="${ey}" rx="${rx * 0.13}" ry="${ry * 0.06}" fill="#fff8e0"/>`
        : `<ellipse cx="${x}" cy="${ey}" rx="${rx * 0.2}" ry="${ry * 0.1}" fill="${ink}" opacity=".85"/><ellipse cx="${x - rx * 0.05}" cy="${ey - ry * 0.03}" rx="${rx * 0.05}" ry="${ry * 0.03}" fill="${hi}" opacity=".5"/>`;
      const bw = rx * 0.32, by = ey - ry * 0.2;
      const brow = {
        angry: (s) => `M${cx + s * (ex + bw)} ${by - 2.4} L${cx + s * (ex - bw) * 0.55} ${by + 1.2}`,
        worried: (s) => `M${cx + s * (ex + bw)} ${by + 0.8} L${cx + s * (ex - bw) * 0.6} ${by - 2}`,
        stern: (s) => `M${cx + s * (ex + bw)} ${by - 1} L${cx + s * (ex - bw) * 0.6} ${by + 0.3}`,
        raised: (s) => `M${cx + s * (ex + bw)} ${by - 0.6} Q${cx + s * ex} ${by - 3.4} ${cx + s * (ex - bw) * 0.6} ${by - 1.2}`,
      }[o.brow || "stern"];
      const my = cy + ry * 0.55, mw = rx * 0.42;
      const mouth = {
        frown: `<path d="M${cx - mw} ${my + 1.2} Q${cx} ${my - 1.4} ${cx + mw} ${my + 1.2}" stroke="${ink}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`,
        flat: `<path d="M${cx - mw} ${my} L${cx + mw} ${my}" stroke="${ink}" stroke-width="1.2" stroke-linecap="round"/>`,
        grin: `<path d="M${cx - mw} ${my - 1} Q${cx} ${my + 3} ${cx + mw} ${my - 1}" stroke="${ink}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`,
        smirk: `<path d="M${cx - mw * 0.7} ${my + 0.6} Q${cx + mw * 0.2} ${my + 1.4} ${cx + mw} ${my - 1.4}" stroke="${ink}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
        grimace: `<rect x="${cx - mw}" y="${my - 1.6}" width="${mw * 2}" height="3.4" rx="1.4" fill="${ink}"/><path d="M${cx - mw + 0.8} ${my + 0.1} L${cx + mw - 0.8} ${my + 0.1} M${cx - mw * 0.4} ${my - 1.4} L${cx - mw * 0.4} ${my + 1.6} M${cx + mw * 0.3} ${my - 1.4} L${cx + mw * 0.3} ${my + 1.6}" stroke="${mid}" stroke-width=".6"/>`,
        shout: `<path d="M${cx - mw} ${my - 1.6} Q${cx} ${my - 2.6} ${cx + mw} ${my - 1.6} Q${cx + mw * 0.6} ${my + 4.6} ${cx} ${my + 4.8} Q${cx - mw * 0.6} ${my + 4.6} ${cx - mw} ${my - 1.6} Z" fill="${ink}"/><path d="M${cx - mw * 0.7} ${my - 1.2} L${cx + mw * 0.7} ${my - 1.2}" stroke="${hi}" stroke-width="1" opacity=".7"/>`,
        fangs: `<path d="M${cx - mw * 1.3} ${my - 1.6} Q${cx} ${my + 5.4} ${cx + mw * 1.3} ${my - 1.6} Z" fill="${ink}"/><path d="M${cx - mw * 0.9} ${my - 0.6} l1 3 l1 -2.6 M${cx + mw * 0.9} ${my - 0.6} l-1 3 l-1 -2.6 M${cx - mw * 0.3} ${my + 0.4} l.8 1.8 l.8 -1.6 M${cx + mw * 0.3} ${my + 0.4} l-.8 1.8 l-.8 -1.6" fill="${hi}" stroke="${hi}" stroke-width=".4"/>`,
        smile: `<path d="M${cx - mw} ${my - 0.6} Q${cx} ${my + 2.6} ${cx + mw} ${my - 0.6}" stroke="${ink}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`,
      }[o.mouth || "flat"];
      const beard = o.beard
        ? `<path d="M${cx - rx * 0.95} ${cy + ry * 0.1} Q${cx - rx * 0.9} ${cy + ry * (o.beard === "long" ? 1.9 : 1.4)} ${cx} ${cy + ry * (o.beard === "long" ? 2.2 : 1.55)} Q${cx + rx * 0.9} ${cy + ry * (o.beard === "long" ? 1.9 : 1.4)} ${cx + rx * 0.95} ${cy + ry * 0.1} Q${cx + rx * 0.6} ${cy + ry * 0.75} ${cx} ${my - 2.6} Q${cx - rx * 0.6} ${cy + ry * 0.75} ${cx - rx * 0.95} ${cy + ry * 0.1} Z" fill="${S}"/>
           ${[-0.6, -0.3, 0, 0.3, 0.6].map((k) => `<path d="M${cx + k * rx} ${my + 1.5} q${k * 2} ${ry * 0.5} ${k * 1.2} ${ry * (o.beard === "long" ? 1.1 : 0.7)}" stroke="${lo}" stroke-width=".7" fill="none" opacity=".7"/>`).join("")}`
        : "";
      return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${S}"/>
        <ellipse cx="${cx + rx * 0.45}" cy="${cy + ry * 0.2}" rx="${rx * 0.5}" ry="${ry * 0.8}" fill="${lo}" opacity=".35" ${soft}/>
        <ellipse cx="${cx - rx * 0.35}" cy="${cy - ry * 0.45}" rx="${rx * 0.4}" ry="${ry * 0.22}" fill="${hi}" opacity=".45" ${soft}/>
        <path d="M${cx - rx * 0.85} ${by + 2.2} Q${cx} ${by - 0.6} ${cx + rx * 0.85} ${by + 2.2}" stroke="${lo}" stroke-width="2.4" fill="none" opacity=".45" ${soft}/>
        ${eye(cx - ex)}${eye(cx + ex)}
        <path d="${brow(-1)} M${brow(1).slice(1)}" stroke="${ink}" stroke-width="1.7" stroke-linecap="round" fill="none"/>
        <path d="M${cx - 0.4} ${ey + 1} L${cx - 1.6} ${cy + ry * 0.3} L${cx + 1.4} ${cy + ry * 0.32}" stroke="${lo}" stroke-width="1" fill="none" stroke-linejoin="round"/>
        ${beard}${o.beard ? `<path d="M${cx - mw * 1.2} ${my - 1.8} Q${cx} ${my - 3.6} ${cx + mw * 1.2} ${my - 1.8}" stroke="${mid}" stroke-width="2.2" fill="none"/>` : ""}${mouth}`;
    };
    const shoulders = (w = 36, top = 72) => `<path d="M${50 - w} 101 C${50 - w + 2} ${top + 8} ${50 - 14} ${top} 50 ${top} C${50 + 14} ${top} ${50 + w - 2} ${top + 8} ${50 + w} 101 Z" fill="${S}"/>
      <path d="M${50 + 10} ${top + 2} C${50 + 26} ${top + 6} ${50 + w - 4} ${top + 14} ${50 + w} 101 L${50 + 14} 101 Z" fill="${lo}" opacity=".4" ${soft}/>`;
    const neck = (w = 7, y1 = 58, y2 = 76) => `<rect x="${50 - w}" y="${y1}" width="${w * 2}" height="${y2 - y1}" fill="${SV}"/>`;
    const glowDot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="${G}" opacity=".45" ${blur}/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff6d8"/>`;

    const ART = {
      soldier: () => `${shoulders(34, 74)}${neck(7, 60, 76)}
        <path d="M74 102 L74 46 L77 40 L80 46 L80 102 Z" fill="${S}"/>
        <path d="M74 56 l2 1.6 l-2 1.6 M80 66 l-2 1.4 l2 1.4 M74 74 l1.6 1.2 l-1.6 1.2" fill="${shade(G, -0.6)}" stroke="${lo}" stroke-width=".6"/>
        <path d="M77 42 L77 100" stroke="${hi}" stroke-width=".6" opacity=".7"/>
        <rect x="68" y="84" width="18" height="4" rx="1.5" fill="${SV}"/>
        <circle cx="30" cy="90" r="17" fill="${S}"/><circle cx="30" cy="90" r="17" fill="none" stroke="${lo}" stroke-width="2"/>
        <circle cx="30" cy="90" r="4.5" fill="${SV}" stroke="${lo}" stroke-width=".8"/>
        <path d="M19 81 q3 2 2 5 M37 97 q-2 -3 1 -5 M22 98 q2 -1 4 0" stroke="${ink}" stroke-width=".9" fill="none" opacity=".7"/>
        ${face(50, 52, 12.5, 13.5, { eyes: "carved", brow: "worried", mouth: "grimace" })}
        <path d="M64 46 q1.6 2.8 0 4 q-1.6 -1.2 0 -4 Z" fill="#cfe8ff" opacity=".85"/>
        <path d="M37 44 C37 28 63 28 63 44 Z" fill="${S}"/>
        <path d="M44 31 C47 29.6 53 29.6 56 31" stroke="${hi}" stroke-width="1.2" fill="none" opacity=".7"/>
        <ellipse cx="50" cy="44.5" rx="23" ry="4.6" fill="${S}"/><ellipse cx="50" cy="45.6" rx="22" ry="3" fill="${lo}" opacity=".5"/>
        ${[-14, -5, 5, 14].map((x) => `<circle cx="${50 + x}" cy="${40 - Math.abs(x) * 0.12}" r=".9" fill="${lo}"/>`).join("")}`,

      shieldbro: () => `${shoulders(35, 72)}${neck(7, 58, 74)}
        <path d="M80 102 L80 22" stroke="${mid}" stroke-width="3"/>
        <path d="M80 8 L84.5 20 L80 25 L75.5 20 Z" fill="${S}" stroke="${lo}" stroke-width=".6"/>
        ${face(50, 50, 12, 13.5, { eyes: "carved", brow: "stern", mouth: "smile" })}
        <path d="M37.5 45 C37 30 63 30 62.5 45 L60 45 C59 37 41 37 40 45 Z" fill="${S}"/>
        <path d="M37.5 45 L37.5 56 L40.6 58 L41 44 Z M62.5 45 L62.5 56 L59.4 58 L59 44 Z" fill="${S}"/>
        <path d="M48.6 40 L51.4 40 L51.2 54 L48.8 54 Z" fill="${SV}" stroke="${lo}" stroke-width=".4"/>
        <path d="M50 30 L50 40" stroke="${lo}" stroke-width=".8"/>
        <path d="M29 102 L29 80 Q50 72 71 80 L71 102 Z" fill="${S}" stroke="${lo}" stroke-width="1.6"/>
        <path d="M44 84 L50 84 L50 92 Q47 96 44 92 Z M50 86 L56 86 L56 94 Q53 98 50 94 Z" fill="${hi}" stroke="${ink}" stroke-width=".7" opacity=".9"/>`,

      gargoyle: () => `
        <path d="M34 72 C22 60 12 40 6 18 C12 26 16 26 18 22 C20 30 24 32 27 30 C28 40 32 46 38 50 Z" fill="${S}"/>
        <path d="M66 72 C78 60 88 40 94 18 C88 26 84 26 82 22 C80 30 76 32 73 30 C72 40 68 46 62 50 Z" fill="${S}"/>
        <path d="M6 18 L30 56 M18 22 L33 54 M27 30 L36 52 M94 18 L70 56 M82 22 L67 54 M73 30 L64 52" stroke="${lo}" stroke-width="1" opacity=".8"/>
        ${shoulders(38, 70)}
        <path d="M30 38 C22 34 18 26 20 16 C24 24 28 28 35 31 Z M70 38 C78 34 82 26 80 16 C76 24 72 28 65 31 Z" fill="${SV}" stroke="${lo}" stroke-width=".6"/>
        <path d="M34 44 L24 38 L34 50 Z M66 44 L76 38 L66 50 Z" fill="${S}"/>
        ${face(50, 50, 16, 15, { eyes: "glow", brow: "angry", mouth: "fangs" })}
        <ellipse cx="50" cy="52.5" rx="5" ry="3" fill="${S}"/><circle cx="48" cy="53.4" r=".9" fill="${ink}"/><circle cx="52" cy="53.4" r=".9" fill="${ink}"/>`,

      charger: () => `
        <path d="M84 6 L58 64" stroke="${mid}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M84 6 L80 18 L88 12 Z" fill="${hi}"/><path d="M82 12 L96 10 L92 16 L80 18 Z" fill="${G}" opacity=".85"/>
        <path d="M70 101 C72 84 74 70 70 56 C66 44 60 34 58 26 L60 14 L54 22 L50 14 L48 24 C40 26 30 34 22 44 C16 50 16 58 22 60 C28 62 34 58 40 58 C42 64 42 74 38 101 Z" fill="${S}"/>
        <path d="M58 26 C64 36 70 46 72 58 C74 70 72 86 70 101 L76 101 C80 84 80 66 76 52 C72 40 66 30 60 22 Z" fill="${shade(lo, -0.2)}"/>
        ${[30, 40, 50, 62, 74, 86].map((y, i) => `<path d="M${64 + i * 1.6} ${y} q8 ${2} ${10} ${7}" stroke="${lo}" stroke-width="1.6" fill="none" opacity=".8"/>`).join("")}
        <path d="M22 60 C28 62 34 58 40 58 L44 46 C36 44 28 48 22 52 Z" fill="${lo}" opacity=".35" ${soft}/>
        <ellipse cx="22.5" cy="53" rx="1.4" ry="1" fill="${ink}"/>
        <path d="M40 30 C34 38 28 44 22 50 M46 30 L44 58" stroke="${shade(G, -0.55)}" stroke-width="1.4" fill="none"/>
        ${glowDot(42, 36, 1.4)}
        <path d="M58 80 L84 80 L84 92 Q71 106 58 92 Z" fill="${S}" stroke="${lo}" stroke-width="1.2"/>
        <path d="M71 81 L71 98 M60 88 L82 88" stroke="${G}" stroke-width="1.6" opacity=".7"/>`,

      bastion: () => `
        <path d="M8 101 L10 76 L20 72 L20 66 L24 66 L24 70 L30 70 L30 66 L34 66 L34 72 L66 72 L66 66 L70 66 L70 70 L76 70 L76 66 L80 66 L80 72 L90 76 L92 101 Z" fill="${S}"/>
        <rect x="33" y="30" width="34" height="38" rx="2" fill="${S}"/>
        <rect x="56" y="30" width="11" height="38" fill="${lo}" opacity=".35"/>
        <path d="M31 22 h7 v8 h-7 Z M41.5 22 h7 v8 h-7 Z M51.5 22 h7 v8 h-7 Z M62 22 h7 v8 h-7 Z" fill="${S}" stroke="${lo}" stroke-width=".5"/>
        <path d="M31 30 h38" stroke="${lo}" stroke-width="1.4"/>
        ${[37, 44, 51, 58, 65].map((y, i) => `<path d="M33 ${y} h34 ${[0, 1, 2, 3].map((k) => `M${36 + k * 9 + (i % 2) * 4.5} ${y} v7`).join(" ")}" stroke="${lo}" stroke-width=".55" opacity=".7"/>`).join("")}
        <rect x="37" y="42" width="10" height="2.6" fill="${G}" ${blur}/><rect x="53" y="42" width="10" height="2.6" fill="${G}" ${blur}/>
        <rect x="38" y="42.6" width="8" height="1.4" fill="#fff4c8"/><rect x="54" y="42.6" width="8" height="1.4" fill="#fff4c8"/>
        <rect x="42" y="56" width="16" height="3" rx="1" fill="${ink}"/>
        <rect x="4" y="80" width="24" height="21" rx="6" fill="${S}" stroke="${lo}" stroke-width="1"/>
        <rect x="72" y="80" width="24" height="21" rx="6" fill="${S}" stroke="${lo}" stroke-width="1"/>
        <path d="M10 84 v8 M16 83 v9 M22 84 v8 M78 84 v8 M84 83 v9 M90 84 v8" stroke="${lo}" stroke-width="1" opacity=".8"/>`,

      templar: () => `${shoulders(36, 74)}
        <path d="M40 74 L46 101 M60 74 L54 101" stroke="${shade(G, -0.15)}" stroke-width="5" opacity=".85"/>
        <path d="M43 84 h6 M51 84 h6 M44 94 h5 M51 94 h5" stroke="${ink}" stroke-width=".8" opacity=".6"/>
        <path d="M22 101 L22 18" stroke="${mid}" stroke-width="3.4"/>
        <path d="M22 20 C22 8 36 8 34 18 C33 24 26 24 27 18" stroke="${S}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        ${[34, 46, 58, 70].map((y) => `<path d="M20.4 ${y} l1.6 -2 l1.6 2 l-1.6 2 Z" fill="${G}" ${blur} opacity=".9"/><path d="M20.8 ${y} l1.2 -1.4 l1.2 1.4 l-1.2 1.4 Z" fill="#fff2c0"/>`).join("")}
        <path d="M18 28 h8 M18 52 h8" stroke="${lo}" stroke-width="1.6"/>
        ${face(50, 52, 12, 13.5, { eyes: "carved", brow: "raised", mouth: "shout", beard: "short" })}
        <path d="M37 44 L39 18 L50 30 L61 18 L63 44 Q50 40 37 44 Z" fill="${S}"/>
        <path d="M50 30 L50 43 M44 36 L56 36" stroke="${G}" stroke-width="1.8" opacity=".75" ${blur}/>
        <path d="M50 30 L50 43 M44.5 36 L55.5 36" stroke="#fff0c0" stroke-width=".7"/>
        <path d="M37 44 Q50 40 63 44" stroke="${shade(G, -0.15)}" stroke-width="2.4" fill="none"/>`,

      inquisitor: () => `
        <path d="M20 101 C22 70 26 40 34 24 C40 12 60 12 66 24 C74 40 78 70 80 101 Z" fill="${S}"/>
        <path d="M60 18 C70 34 76 64 80 101 L66 101 C64 70 62 44 56 28 Z" fill="${lo}" opacity=".55"/>
        <path d="M36 70 C36 46 40 30 50 28 C60 30 64 46 64 70 Z" fill="${ink}"/>
        <g opacity=".9">${face(50, 52, 9.5, 13, { eyes: "glow", brow: "angry", mouth: "smirk" })}</g>
        <path d="M43 56 q2 4 1 8 M57 56 q-2 4 -1 8" stroke="${ink}" stroke-width="1" fill="none" opacity=".8"/>
        <path d="M38 40 C42 32 58 32 62 40 L62 34 C56 26 44 26 38 34 Z" fill="${ink}" opacity=".7" ${soft}/>
        <path d="M76 101 C74 90 80 82 76 72 C72 62 80 56 78 46" stroke="${mid}" stroke-width="3" fill="none"/>
        <path d="M78 46 L73 36 L78 24 L83 36 Z" fill="#141018" stroke="${G}" stroke-width=".6"/><path d="M78 26 L80 36 L78 44" stroke="#8c7cb0" stroke-width=".7" fill="none"/>
        <g opacity=".5" ${blur}>${[20, 40, 60, 80].map((x, i) => `<path d="M${x - 14} ${96 - i % 2 * 4} q10 -8 20 0 t20 0" stroke="${G}" stroke-width="3" fill="none" opacity=".6"/>`).join("")}</g>`,

      valkyrie: () => `${shoulders(34, 74)}
        <path d="M62 82 L90 14" stroke="${mid}" stroke-width="3" stroke-linecap="round"/>
        <circle cx="88" cy="16" r="8" fill="${S}" stroke="${lo}" stroke-width=".8"/>
        ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const r = a * Math.PI / 180; return `<path d="M${88 + Math.cos(r) * 7} ${16 + Math.sin(r) * 7} L${88 + Math.cos(r) * 12} ${16 + Math.sin(r) * 12} L${88 + Math.cos(r + 0.3) * 7.5} ${16 + Math.sin(r + 0.3) * 7.5} Z" fill="${hi}" stroke="${lo}" stroke-width=".4"/>`; }).join("")}
        <path d="M14 101 L26 78 L22 80 L28 70 L24 72 L30 62" stroke="${S}" stroke-width="2.6" fill="none" stroke-linejoin="bevel"/>
        <path d="M37 50 C33 62 34 76 38 90 M63 50 C67 62 66 76 62 90" stroke="${S}" stroke-width="5" fill="none" stroke-linecap="round"/>
        ${[56, 64, 72, 80].map((y) => `<path d="M${34.5} ${y} l5 2 M${65.5} ${y} l-5 2" stroke="${lo}" stroke-width=".8"/>`).join("")}
        ${face(50, 52, 12, 13.5, { eyes: "carved", brow: "angry", mouth: "shout" })}
        <path d="M37 46 C36 30 64 30 63 46 L60 46 C59 38 41 38 40 46 Z" fill="${S}"/>
        <path d="M48.8 40 h2.4 v9 h-2.4 Z" fill="${SV}"/>
        <path d="M37 40 C28 34 20 24 16 12 C22 18 28 20 30 18 C28 24 32 28 36 30 Z M63 40 C72 34 80 24 84 12 C78 18 72 20 70 18 C72 24 68 28 64 30 Z" fill="${S}" stroke="${lo}" stroke-width=".6"/>
        <path d="M20 16 L34 34 M26 20 L36 34 M80 16 L66 34 M74 20 L64 34" stroke="${lo}" stroke-width=".6" opacity=".8"/>`,

      sovereign: () => `${shoulders(40, 74)}
        <ellipse cx="22" cy="82" rx="16" ry="12" fill="${S}"/><ellipse cx="78" cy="82" rx="16" ry="12" fill="${S}"/>
        <path d="M10 80 q12 -8 24 0 M66 80 q12 -8 24 0" stroke="${lo}" stroke-width="1.2" fill="none"/>
        ${[[16, 84], [24, 88], [74, 86], [84, 84]].map(([x, y]) => `<path d="M${x} ${y} l2 -3 l2 3 l-2 3 Z M${x + 2} ${y - 3} v6" stroke="${G}" stroke-width=".7" fill="none" opacity=".85"/>`).join("")}
        <path d="M48 101 L48 90 L52 90 L52 101" fill="${hi}"/><path d="M47 92 L50 102 L53 92" fill="${hi}" opacity=".6"/>
        <rect x="38" y="87" width="24" height="3.4" rx="1.2" fill="${SV}" stroke="${lo}" stroke-width=".5"/>
        <rect x="48" y="76" width="4" height="11" fill="${S}"/>
        <rect x="43" y="77" width="14" height="5" rx="2.4" fill="${S}" stroke="${lo}" stroke-width=".6"/><rect x="43" y="82" width="14" height="5" rx="2.4" fill="${S}" stroke="${lo}" stroke-width=".6"/>
        <circle cx="50" cy="74" r="2.6" fill="${S}" stroke="${G}" stroke-width=".6"/>
        ${face(50, 50, 12, 14, { eyes: "carved", brow: "stern", mouth: "frown", beard: "long" })}
        <path d="M36 40 L36 30 L41 35 L45 24 L50 32 L55 24 L59 35 L64 30 L64 40 Z" fill="${S}" stroke="${lo}" stroke-width=".7"/>
        <rect x="35.5" y="38" width="29" height="5" rx="1" fill="${S}" stroke="${lo}" stroke-width=".7"/>
        ${[41, 50, 59].map((x) => `<circle cx="${x}" cy="40.5" r="1.3" fill="${G}" opacity=".85"/>`).join("")}
        ${[45, 55].map((x) => `<circle cx="${x}" cy="24" r="1.2" fill="${hi}"/>`).join("")}`,

      automaton: () => `
        <path d="M12 101 L16 80 L34 74 L66 74 L84 80 L88 101 Z" fill="${G}" opacity=".5" ${blur}/>
        <path d="M12 101 L15 82 L32 76 L47 76 L47 101 Z M88 101 L85 82 L68 76 L53 76 L53 101 Z" fill="${S}"/>
        <path d="M8 78 L28 70 L30 74 L12 82 Z M92 78 L72 70 L70 74 L88 82 Z" fill="${S}" stroke="${lo}" stroke-width=".5"/>
        <circle cx="50" cy="90" r="9" fill="${G}" opacity=".7" ${blur}/><circle cx="50" cy="90" r="5" fill="#e8fbff"/>
        <circle cx="50" cy="90" r="7" fill="none" stroke="${S}" stroke-width="2.4"/>
        <rect x="46" y="62" width="8" height="12" fill="${G}" opacity=".6" ${blur}/>
        <path d="M36 28 L64 28 L67 44 L50 48 L33 44 Z" fill="${G}" opacity=".55" ${blur}/>
        <path d="M37 26 L49 24 L49 40 L35 42 Z M51 24 L63 26 L65 42 L51 40 Z" fill="${S}" stroke="${lo}" stroke-width=".6"/>
        <path d="M35 46 L49 45 L49 62 L39 60 Z M51 45 L65 46 L61 60 L51 62 Z" fill="${S}" stroke="${lo}" stroke-width=".6"/>
        <path d="M37 43.5 L63 43.5" stroke="${G}" stroke-width="3" ${blur}/><path d="M38 43.5 L62 43.5" stroke="#e8fbff" stroke-width="1.2"/>
        <path d="M40 30 l4 3 M60 30 l-4 3 M42 52 h5 M53 52 h5 M44 56 h12" stroke="${G}" stroke-width=".6" opacity=".8"/>
        <path d="M22 86 l6 -6 l6 4 M78 86 l-6 -6 l-6 4" stroke="${G}" stroke-width=".8" fill="none" opacity=".8"/>`,

      tactician: () => `
        <ellipse cx="50" cy="60" rx="36" ry="40" fill="${G}" opacity=".18" ${blur}/>
        <g opacity=".82">
        <path d="M16 101 C18 84 30 74 50 72 C70 74 82 84 84 101 L80 96 L76 101 L72 95 L67 101 L62 96 L56 101 L50 95 L44 101 L38 96 L33 101 L28 95 L24 101 L20 96 Z" fill="${S}"/>
        <path d="M34 66 C30 52 32 36 40 30 C46 26 54 26 60 30 C68 36 70 52 66 66 Z" fill="${S}"/>
        ${face(50, 50, 11, 13, { eyes: "glow", brow: "raised", mouth: "smile", beard: "long" })}
        <path d="M38 42 C38 30 62 30 62 42 C58 36 42 36 38 42 Z" fill="${hi}" opacity=".8"/>
        </g>
        <path d="M70 92 L90 30" stroke="${G}" stroke-width="2.6" ${blur}/><path d="M70 92 L90 30" stroke="#ffffff" stroke-width="1"/>
        <path d="M90 22 L92 28 L98 30 L92 32 L90 38 L88 32 L82 30 L88 28 Z" fill="#ffffff"/><circle cx="90" cy="30" r="6" fill="${G}" opacity=".6" ${blur}/>
        <circle cx="72" cy="90" r="3.4" fill="${S}"/>`,
    };

    const veins = C.veins ? `<g opacity=".35" stroke="${hi}" stroke-width=".4" fill="none">
        <path d="M20 90 q8 -6 14 -2 t12 -6 M60 84 q8 4 14 -2 t10 4 M40 58 q4 -2 6 2"/></g>` : "";
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg[0]}"/><stop offset="1" stop-color="${C.bg[1]}"/></linearGradient>
        <linearGradient id="s${u}" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="${hi}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/></linearGradient>
        <linearGradient id="sv${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/></linearGradient>
        <filter id="soft${u}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.4"/></filter>
        <filter id="gl${u}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="1.6"/></filter>
        <radialGradient id="glow${u}" cx="0.5" cy="0.4" r="0.55"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <radialGradient id="vig${u}" cx="0.5" cy="0.5" r="0.75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></radialGradient>
      </defs>
      <rect width="100" height="100" fill="url(#bg${u})"/>
      <ellipse cx="50" cy="42" rx="40" ry="34" fill="url(#glow${u})"/>
      ${ART[kind]()}
      ${veins}
      <rect width="100" height="100" fill="url(#vig${u})"/>
    </svg>`;
  }

  // ---------- the whole portrait ----------
  let n = 0;
  function svg(bot) {
    if (bot.look && bot.look.statue) return statue(bot);
    const u = `${bot.id}${n++}`;
    const L = Object.assign({
      bg: ["#8fa3a8", "#6f8489"], skin: "light", hair: ["#4a2e1e", "#76503a"], hairStyle: "short",
      outfit: { type: "hoodie", colors: ["#7c6aa8", "#584a80"] }, eyes: "open", brows: "relaxed", mouth: "grin",
      face: "oval", nose: "line", age: "", scale: [1, 1],
    }, bot.look);
    const S = SKINS[L.skin] || SKINS.light;
    const [o1, o2] = L.outfit.colors;
    const FACE = FACES[L.face] || FACES.oval;
    const hs = L.hat ? (L.hairStyle === "underLong" ? "underLong" : "under") : L.hairStyle;
    const eo = { gap: L.eyeGap || 0, dy: L.eyeY || 0, skin: S[1], lashes: L.lashes, iris: L.iris };
    const [sx, sy] = L.scale;
    const head = `translate(50 47) scale(${sx} ${sy}) translate(-50 -47)`;
    // head-and-shoulders close-up (like chess.com bot avatars): the face fills the frame
    return `<svg viewBox="20 15 60 60" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.bg[0]}"/><stop offset="1" stop-color="${L.bg[1]}"/></linearGradient>
        <linearGradient id="cloth${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${o1}"/><stop offset="1" stop-color="${o2}"/></linearGradient>
        <linearGradient id="skin${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${S[0]}"/><stop offset=".7" stop-color="${S[1]}"/><stop offset="1" stop-color="${S[2]}"/></linearGradient>
        <filter id="soft${u}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.3"/></filter>
        <clipPath id="face${u}"><path d="${FACE}"/></clipPath>
        <radialGradient id="glow${u}" cx="0.5" cy="0.42" r="0.5"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <radialGradient id="vig${u}" cx="0.5" cy="0.5" r="0.75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>
        <linearGradient id="jaw${u}" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="${S[4]}" stop-opacity="0"/><stop offset="1" stop-color="${S[4]}" stop-opacity=".35"/></linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#bg${u})"/>
      <ellipse cx="50" cy="44" rx="34" ry="30" fill="url(#glow${u})"/>

      ${L.hairStyle === "long" && !L.hat ? hairBack("long", L.hair[0]) : ""}
      ${outfit(L.outfit, u)}

      <path d="M45 61 C45 66 44.5 69 43.5 72 L56.5 72 C55.5 69 55 66 55 61 Z" fill="${S[3]}"/>
      <path d="M45 62 C48 65.5 52 65.5 55 62 L55 66 L45 66 Z" fill="${S[4]}" opacity=".55" filter="url(#soft${u})"/>
      ${L.outfit.type === "scarf" ? outfit({ ...L.outfit, type: "scarfTop" }, u) : ""}
      ${(L.extras || []).includes("headphones") ? extras(["headphones"], u, L) : ""}

      <g transform="${head}">
        ${hs !== "long" ? hairBack(hs, L.hair[0]) : ""}
        <ellipse cx="37.2" cy="48" rx="2.4" ry="3.8" fill="${S[5]}"/>
        <ellipse cx="62.8" cy="48" rx="2.4" ry="3.8" fill="${S[6]}"/>
        <path d="${FACE}" fill="url(#skin${u})"/>
        <g clip-path="url(#face${u})">
          <ellipse cx="42.5" cy="53" rx="3.6" ry="2.3" fill="${S[7]}" opacity="${L.blush ? 0.5 : 0.3}" filter="url(#soft${u})"/>
          <ellipse cx="57.5" cy="53" rx="3.6" ry="2.3" fill="${S[7]}" opacity="${L.blush ? 0.5 : 0.3}" filter="url(#soft${u})"/>
          <rect x="30" y="28" width="40" height="42" fill="url(#jaw${u})"/>
          <path d="M60 36 C64 44 63 54 57 62" stroke="${S[4]}" stroke-width="4" fill="none" opacity=".22" filter="url(#soft${u})"/>
          <ellipse cx="44" cy="35" rx="6" ry="3" fill="#fff" opacity="${hs === "bald" || hs === "receding" ? 0.3 : 0.14}" filter="url(#soft${u})"/>
        </g>
        ${age(L.age, S)}
        ${L.beard === "full" || L.beard === "stubble" ? beard(L.beard, L.beardColor || L.hair[0]) : ""}
        ${hair(hs, L.hair[0], L.hair[1], u)}
        ${L.hat ? hat(L.hat) : ""}
        ${brows(L.brows, L.browColor || L.hair[0], eo)}
        ${eyes(L.eyes, eo)}
        ${(NOSES[L.nose] || NOSES.line)(S)}
        ${mouth(L.mouth, { lips: L.lips })}
        ${L.beard === "mustache" || L.beard === "goatee" ? beard(L.beard, L.beardColor || L.hair[0]) : ""}
        ${(L.marks || []).map((m) => m === "earrings"
          ? `<circle cx="37.2" cy="52.6" r="1.1" fill="#f2c94c" stroke="#b8892a" stroke-width=".4"/><circle cx="62.8" cy="52.6" r="1.1" fill="#f2c94c" stroke="#b8892a" stroke-width=".4"/>`
          : m === "mole" ? `<circle cx="56.6" cy="56" r=".6" fill="${S[4]}"/>`
          : m === "scar" ? `<path d="M56.4 40.6 L58.4 45" stroke="${S[2]}" stroke-width=".8" stroke-linecap="round" opacity=".8"/>` : "").join("")}
        ${extras((L.extras || []).filter((x) => x !== "headphones"), u, L)}
      </g>
      <rect width="100" height="100" fill="url(#vig${u})"/>
    </svg>`;
  }

  return { svg, shade };
})();
