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
  function hair(style, c1, c2) {
    const hl = c2;
    switch (style) {
      case "swoop":
        return `<path d="M35 43 C33 30 40 21 51 21 C61 21 67 28 65 41 C64 36 62 33 59 32 C56 34 50 34.5 45 33 C46.5 35 46.5 37 45.5 38.5 C42 36.5 40.5 35.5 39 35 C37 37 36 40 35 43 Z" fill="${c1}"/>
          <path d="M39 27 C44 23 52 22 58 24.5 M42 31 C47 28 55 28 60 30 M50 21.5 C53 19 57 19 59.5 21" stroke="${hl}" stroke-width=".8" fill="none" opacity=".85"/>
          <path d="M57 22 C60 19.5 63.5 20.5 64.5 23 C62.5 22.5 60.5 22.8 59 24 Z" fill="${shade(c1, -0.2)}"/>`;
      case "short":
        return `<path d="M36.4 42 C35 29 41 23.5 50 23.5 C59 23.5 65 29 63.6 42 C62.6 36.5 60.5 33 57 32 C52 31 46 31.3 42 32.6 C39 34 37.5 37.5 36.4 42 Z" fill="${c1}"/>
          <path d="M41 28 C45 25.5 55 25.5 59 28" stroke="${hl}" stroke-width=".7" fill="none" opacity=".7"/>`;
      case "curly":
        return `<g fill="${c1}">
            ${[[38, 36, 4.2], [41, 30, 4.8], [46.5, 26.5, 5], [53, 26, 5], [58.6, 29.5, 4.8], [62, 35.5, 4.2], [44, 32, 4], [50, 31, 4], [56, 32.5, 4]]
              .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}
          </g>
          <g fill="none" stroke="${hl}" stroke-width=".7" opacity=".7">
            <path d="M44 25 a3 3 0 0 1 4 -1 M52 24.5 a3 3 0 0 1 4 1 M39 31 a3 3 0 0 1 3 -2.5 M59.5 29 a3 3 0 0 1 2.5 3"/>
          </g>`;
      case "spiky":
        return `<path d="M36 42 C35 35 36.5 31 38 29 L36 22 L42 26 L43 18 L47.5 24.5 L51 16.5 L54 24 L59 18.5 L59.5 26 L65 23 L62.5 30 C64 33 64.5 37 64 42 C62.5 37 60 34 56 33 C50 32 44 32.5 41 34.5 C38.5 36.5 37 39 36 42 Z" fill="${c1}"/>
          <path d="M43 22 L45 28 M51 19 L51.5 27 M58 22 L56 28" stroke="${hl}" stroke-width=".8" opacity=".75"/>`;
      case "slick":
        return `<path d="M36.5 41 C35 28 41 22 50.5 22 C60 22 65.5 28 63.6 41 C63 35 61 31.5 57 30.5 C51 29.5 45 30 41.5 31.5 C38.8 33.5 37.3 37 36.5 41 Z" fill="${c1}"/>
          <path d="M42 26.5 C48 23.5 56 23.5 61 27.5 M40.5 30 C46 27 55 26.5 62 31 M45 23.5 C51 22 56 22.5 59 24.5" stroke="${hl}" stroke-width=".8" fill="none" opacity=".85"/>`;
      case "buzz":
        return `<path d="M36.6 41 C35.5 29 41 24.5 50 24.5 C59 24.5 64.5 29 63.4 41 C62.5 36.5 60.5 34 57 33.4 C52 32.8 47 32.8 43 33.4 C39.5 34 37.5 36.5 36.6 41 Z" fill="${c1}" opacity=".9"/>`;
      case "under":
        // only a little shows under a cap or beanie
        return `<path d="M36.5 40 C36.5 44 37 46 37.6 48 L39.2 41 Z M63.5 40 C63.5 44 63 46 62.4 48 L60.8 41 Z" fill="${c1}"/>`;
    }
    return "";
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
  function eyes(kind) {
    if (kind === "happy") return `
      <path d="M41.6 47.4 C43 45.8 45.6 45.8 47 47.4" stroke="#2a1a14" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      <path d="M53 47.4 C54.4 45.8 57 45.8 58.4 47.4" stroke="#2a1a14" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
    const ry = kind === "narrow" ? 1.05 : kind === "wide" ? 1.75 : 1.45;
    const lid = kind === "narrow" ? `<path d="M41.8 45.9 C43 45.2 45.6 45.2 46.8 45.9 M53.2 45.9 C54.4 45.2 57 45.2 58.2 45.9" stroke="#2a1a14" stroke-width="1" fill="none" stroke-linecap="round"/>` : "";
    return `
      <ellipse cx="44.3" cy="47" rx="2.3" ry="${ry}" fill="#fff"/><ellipse cx="55.7" cy="47" rx="2.3" ry="${ry}" fill="#fff"/>
      <circle cx="44.5" cy="47.1" r="${Math.min(1.35, ry)}" fill="#3b2a20"/><circle cx="55.9" cy="47.1" r="${Math.min(1.35, ry)}" fill="#3b2a20"/>
      <circle cx="45" cy="46.6" r=".45" fill="#fff"/><circle cx="56.4" cy="46.6" r=".45" fill="#fff"/>
      <path d="M41.9 46 C43 ${46 - ry} 45.6 ${46 - ry} 46.8 46 M53.2 46 C54.4 ${46 - ry} 57 ${46 - ry} 58.1 46" stroke="#2a1a14" stroke-width=".8" fill="none" stroke-linecap="round"/>
      ${lid}`;
  }

  function brows(kind, c) {
    const s = `stroke="${c}" stroke-width="1.15" fill="none" stroke-linecap="round"`;
    if (kind === "raised") return `<path d="M40.8 42.6 C42.8 41.4 45.4 41.4 47 42.4" ${s}/><path d="M53 41.4 C55 39.8 57.4 39.8 59.2 41.2" ${s}/>`;
    if (kind === "focused") return `<path d="M40.8 42.6 C42.8 42.3 45.4 42.6 47 43.4" ${s}/><path d="M53 43.4 C54.6 42.6 57.2 42.3 59.2 42.6" ${s}/>`;
    return `<path d="M40.8 43.4 C42.8 42.4 45.4 42.4 47 43.2" ${s}/><path d="M53 42.6 C55 41.6 57.4 41.8 59.2 42.8" ${s}/>`;
  }

  function mouth(kind) {
    if (kind === "grin") return `
      <path d="M43.8 57.4 C46 61.6 54 61.6 56.4 57.2 C53 58.6 47 58.6 43.8 57.4 Z" fill="#fff" stroke="#7a3a2c" stroke-width=".9" stroke-linejoin="round"/>
      <path d="M43.4 57.2 C43 56.8 42.8 56.4 42.8 56 M56.8 57 C57.2 56.6 57.4 56.2 57.4 55.8" stroke="#7a3a2c" stroke-width=".7" fill="none" stroke-linecap="round"/>`;
    if (kind === "laugh") return `
      <path d="M43.2 56.8 C45.5 63.5 54.5 63.5 56.8 56.8 C53 57.8 47 57.8 43.2 56.8 Z" fill="#7a2f28" stroke="#6a2a22" stroke-width=".8" stroke-linejoin="round"/>
      <path d="M44.2 57.3 C47 58.2 53 58.2 55.8 57.3 L55.3 58.6 C52.5 59.3 47.5 59.3 44.7 58.6 Z" fill="#fff"/>
      <path d="M47 61.6 C48.8 60.6 51.2 60.6 53 61.6" stroke="#e0807a" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
    if (kind === "smirk") return `
      <path d="M45 58.4 C48 59.4 52.5 59 56.2 56.6" stroke="#7a3a2c" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      <path d="M56.2 56.6 C56.7 56.2 57 55.8 57.1 55.4" stroke="#7a3a2c" stroke-width=".7" fill="none" stroke-linecap="round"/>`;
    // calm, gentle closed smile
    return `<path d="M44.5 57.6 C47 60.2 53 60.2 55.5 57.6" stroke="#7a3a2c" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  }

  function beard(kind, c) {
    if (kind === "full") return `
      <path d="M37.5 46 C37.5 56 41 65.5 50 66.5 C59 65.5 62.5 56 62.5 46 C61.5 52.5 59.5 57 56 58.8 C53 56.8 47 56.8 44 58.8 C40.5 57 38.5 52.5 37.5 46 Z" fill="${c}"/>
      <path d="M44.5 56.6 C46.5 55.2 48.8 55.4 50 56.2 C51.2 55.4 53.5 55.2 55.5 56.6 C53.5 57.6 46.5 57.6 44.5 56.6 Z" fill="${c}"/>`;
    if (kind === "stubble") return `
      <path d="M38.5 50 C39 58 43 65 50 65.6 C57 65 61 58 61.5 50 C60 56 56 61 50 61.4 C44 61 40 56 38.5 50 Z" fill="${c}" opacity=".28"/>`;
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

  // ---------- the whole portrait ----------
  let n = 0;
  function svg(bot) {
    const u = `${bot.id}${n++}`;
    const L = Object.assign({
      bg: ["#8fa3a8", "#6f8489"], skin: "light", hair: ["#4a2e1e", "#76503a"], hairStyle: "swoop",
      outfit: { type: "hoodie", colors: ["#7c6aa8", "#584a80"] }, eyes: "happy", brows: "relaxed", mouth: "grin",
    }, bot.look);
    const S = SKINS[L.skin] || SKINS.light;
    const [o1, o2] = L.outfit.colors;
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.bg[0]}"/><stop offset="1" stop-color="${L.bg[1]}"/></linearGradient>
        <linearGradient id="cloth${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${o1}"/><stop offset="1" stop-color="${o2}"/></linearGradient>
        <linearGradient id="skin${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${S[0]}"/><stop offset=".7" stop-color="${S[1]}"/><stop offset="1" stop-color="${S[2]}"/></linearGradient>
        <filter id="soft${u}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.3"/></filter>
        <clipPath id="face${u}"><path d="${FACE}"/></clipPath>
      </defs>
      <rect width="100" height="100" fill="url(#bg${u})"/>
      ${L.prop && PROPS[L.prop] ? PROPS[L.prop](L) : ""}

      ${outfit(L.outfit, u)}

      <path d="M45 61 C45 66 44.5 69 43.5 72 L56.5 72 C55.5 69 55 66 55 61 Z" fill="${S[3]}"/>
      <path d="M45 62 C48 65.5 52 65.5 55 62 L55 66 L45 66 Z" fill="${S[4]}" opacity=".55" filter="url(#soft${u})"/>
      ${L.outfit.type === "scarf" ? outfit({ ...L.outfit, type: "scarfTop" }, u) : ""}
      ${(L.extras || []).includes("headphones") ? extras(["headphones"], u, L) : ""}

      <ellipse cx="37.2" cy="48" rx="2.4" ry="3.8" fill="${S[5]}"/>
      <ellipse cx="62.8" cy="48" rx="2.4" ry="3.8" fill="${S[6]}"/>
      <path d="${FACE}" fill="url(#skin${u})"/>
      <g clip-path="url(#face${u})">
        <ellipse cx="42.5" cy="53" rx="3.6" ry="2.3" fill="${S[7]}" opacity=".3" filter="url(#soft${u})"/>
        <ellipse cx="57.5" cy="53" rx="3.6" ry="2.3" fill="${S[7]}" opacity=".3" filter="url(#soft${u})"/>
      </g>
      ${beard(L.beard, L.hair[0])}

      ${hair(L.hat ? "under" : L.hairStyle, L.hair[0], L.hair[1])}
      ${L.hat ? hat(L.hat) : ""}

      ${brows(L.brows, L.hair[0])}
      ${eyes(L.eyes)}
      <path d="M50.4 47.5 C50.8 50.5 51.6 52.8 52.2 54 C51.2 54.8 49.6 54.8 48.6 54.2" stroke="${S[4]}" stroke-width=".65" fill="none"/>
      ${mouth(L.mouth)}
      ${extras((L.extras || []).filter((x) => x !== "headphones"), u, L)}
      ${L.hold && HOLD[L.hold] ? HOLD[L.hold](S, L) : ""}
    </svg>`;
  }

  return { svg, shade };
})();
