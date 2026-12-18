// Wizards Chess — Leaderboard.
// All rankings come from LeaderboardData.fetch(). Right now it makes up sample wizards;
// when online play exists, replace the body of fetch() with a call to the server
// (it should resolve to the same shape: { players: [...], you: {...} | null, sample: false }).

const LeaderboardData = (() => {
  // ---- sample wizards (deterministic, so the page looks the same every visit) ----
  const FIRST = ["Morgana", "Aldous", "Vex", "Isolde", "Corvin", "Thessaly", "Bram", "Elowen", "Kael", "Nyx", "Orrin", "Sable",
    "Tamsin", "Ulric", "Wren", "Zephyr", "Ignatius", "Lyra", "Fenwick", "Rowan", "Seren", "Dorian", "Maelis", "Caspian",
    "Hollis", "Juniper", "Lucan", "Ottilie", "Percival", "Quill", "Rhiannon", "Silas", "Theron", "Vesper", "Wystan", "Yara"];
  const LAST = ["Ashgrove", "Blackthorn", "Cinderfell", "Duskmantle", "Emberly", "Frostvein", "Grimward", "Hollowmere", "Ironquill",
    "Moonwhistle", "Nightbloom", "Oakenshield", "Ravencroft", "Starfall", "Stormcaller", "Thornbury", "Umbervale", "Wyrmwood"];
  const EMBLEMS = ["♛", "♜", "♝", "♞", "♚", "♟"];

  function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

  function samplePlayers(mode) {
    const r = rng({ bullet: 11, blitz: 23, rapid: 37 }[mode] || 5);
    const used = new Set();
    const top = { bullet: 2710, blitz: 2655, rapid: 2580 }[mode] || 2600;
    const list = [];
    let rating = top;
    for (let i = 0; i < 100; i++) {
      let name;
      do { name = `${FIRST[Math.floor(r() * FIRST.length)]} ${LAST[Math.floor(r() * LAST.length)]}`; } while (used.has(name));
      used.add(name);
      const games = 80 + Math.floor(r() * 1400);
      const winRate = Math.max(0.38, Math.min(0.78, 0.72 - i * 0.003 + (r() - 0.5) * 0.08));
      const draws = Math.round(games * (0.06 + r() * 0.1));
      const wins = Math.round((games - draws) * winRate);
      list.push({
        id: `w${i}`,
        name,
        rating: Math.round(rating),
        wins, draws, losses: games - draws - wins,
        change: Math.round((r() - 0.38) * 90),
        week: Math.round(r() * r() * 180),
        streak: r() < 0.18 ? 3 + Math.floor(r() * 9) : 0,
        emblem: EMBLEMS[Math.floor(r() * EMBLEMS.length)],
        hue: Math.floor(r() * 360),
        online: r() < 0.3,
      });
      rating -= 4 + r() * 22;
    }
    return list;
  }

  // scope: "global" | "friends" | "week"; mode: "bullet" | "blitz" | "rapid"
  async function fetch({ scope, mode }) {
    // TODO(online): return (await window.fetch(`/api/leaderboard?scope=${scope}&mode=${mode}`)).json();
    if (scope === "friends") return { players: [], you: null, sample: true };
    let players = samplePlayers(mode);
    if (scope === "week") players = [...players].sort((a, b) => b.week - a.week).slice(0, 50);
    return { players, you: null, sample: true };
  }

  return { fetch };
})();

// --------------------------------------------------------------------------- the page
(() => {
  const $ = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  const state = {
    scope: ["global", "friends", "week"].includes(params.get("tab")) ? params.get("tab") : "global",
    mode: "blitz",
    query: "",
    shown: 25,
    data: null,
  };

  const TITLES = [[2500, "Grand Archmage"], [2200, "Archmage"], [1900, "Sorcerer"], [1600, "Adept"], [1200, "Apprentice"], [0, "Novice"]];
  const titleFor = (rating) => TITLES.find(([min]) => rating >= min)[1];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const winPct = (p) => Math.round((p.wins / Math.max(1, p.wins + p.draws + p.losses)) * 100);

  function avatar(p, size = "") {
    return `<span class="avatar ${size}" style="--h:${p.hue}">
      <span class="emblem">${p.emblem}</span>${p.online ? '<i class="dot" title="Online"></i>' : ""}
    </span>`;
  }

  function trend(p) {
    const v = state.scope === "week" ? p.week : p.change;
    if (!v) return `<span class="trend flat">—</span>`;
    return `<span class="trend ${v > 0 ? "up" : "down"}">${v > 0 ? "▲" : "▼"} ${Math.abs(v)}</span>`;
  }

  function podium(players) {
    const top = players.slice(0, 3);
    if (top.length < 3) return "";
    const order = [[top[1], 2], [top[0], 1], [top[2], 3]];
    return order.map(([p, place]) => `
      <div class="pod pod-${place}">
        ${place === 1 ? '<svg class="crown" viewBox="0 0 24 24" fill="currentColor"><path d="M2 7l5 5 5-8 5 8 5-5-2 12H4z"/><rect x="4" y="20" width="16" height="2.5" rx="1"/></svg>' : ""}
        ${avatar(p, "lg")}
        <strong class="pod-name">${esc(p.name)}</strong>
        <span class="pod-title">${titleFor(p.rating)}</span>
        <span class="pod-rating">${p.rating}</span>
        <div class="pillar"><span>${place}</span></div>
      </div>`).join("");
  }

  function row(p, rank) {
    return `<div class="row${rank <= 3 ? " top" + rank : ""}">
      <span class="c-rank"><b>${rank}</b></span>
      <span class="c-player">${avatar(p)}
        <span class="who"><strong>${esc(p.name)}</strong>
          <small><em class="title-badge">${titleFor(p.rating)}</em>${p.streak ? `<span class="streak" title="${p.streak} wins in a row">🔥 ${p.streak}</span>` : ""}</small>
        </span>
      </span>
      <span class="c-rating">${p.rating}</span>
      <span class="c-record"><span class="w">${p.wins}</span> / <span class="d">${p.draws}</span> / <span class="l">${p.losses}</span></span>
      <span class="c-win"><span class="bar"><i style="width:${winPct(p)}%"></i></span>${winPct(p)}%</span>
      <span class="c-trend">${trend(p)}</span>
    </div>`;
  }

  function render() {
    const d = state.data;
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === state.scope));
    document.querySelectorAll(".mode").forEach((m) => m.classList.toggle("active", m.dataset.mode === state.mode));
    $("#trend-head").textContent = state.scope === "week" ? "Gained" : "7 days";
    if (!d) return;
    $("#preview-note").classList.toggle("hidden", !d.sample || !d.players.length);

    // keep each player's real rank even when searching
    const ranked = d.players.map((p, i) => ({ p, rank: i + 1 }));
    const q = state.query.trim().toLowerCase();
    const list = q ? ranked.filter(({ p }) => p.name.toLowerCase().includes(q)) : ranked;

    $("#podium").innerHTML = q ? "" : podium(d.players);
    $("#podium").classList.toggle("hidden", !!q || d.players.length < 3);
    const body = q ? list : list.slice(3);
    $("#rows").innerHTML = body.slice(0, state.shown).map(({ p, rank }) => row(p, rank)).join("");
    $("#more").classList.toggle("hidden", body.length <= state.shown);

    const empty = $("#empty");
    if (!d.players.length) {
      empty.innerHTML = state.scope === "friends"
        ? `<span class="empty-ico">♞</span><strong>No friends on the board yet</strong><small>Once online play arrives, add friends to see how you rank against them.</small>`
        : `<span class="empty-ico">♜</span><strong>No rankings yet</strong><small>Play rated games online to fill the board.</small>`;
    } else if (!list.length) {
      empty.innerHTML = `<span class="empty-ico">♝</span><strong>No wizard named “${esc(state.query)}”</strong><small>Check the spelling, or try part of the name.</small>`;
    }
    empty.classList.toggle("hidden", !!list.length && !!d.players.length);
    document.querySelector(".table .head").classList.toggle("hidden", !list.length);

    $("#you").innerHTML = d.you
      ? `<span class="c-rank"><b>${d.you.rank}</b></span>${avatar(d.you)}<strong>You</strong><span class="you-rating">${d.you.rating}</span>`
      : `<span class="you-ico">♟</span><span><strong>You're not ranked yet</strong><small>Play rated games online to earn your place on the board.</small></span>`;
  }

  async function load() {
    state.shown = 25;
    state.data = null;
    $("#rows").innerHTML = Array.from({ length: 6 }, () => `<div class="row skeleton"><span></span></div>`).join("");
    render();
    const req = { scope: state.scope, mode: state.mode };
    const data = await LeaderboardData.fetch(req);
    if (req.scope !== state.scope || req.mode !== state.mode) return; // a newer request won
    state.data = data;
    render();
  }

  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => {
    state.scope = t.dataset.tab;
    history.replaceState(null, "", `?tab=${state.scope}`);
    load();
  }));
  document.querySelectorAll(".mode").forEach((m) => m.addEventListener("click", () => { state.mode = m.dataset.mode; load(); }));
  $("#search").addEventListener("input", (e) => { state.query = e.target.value; state.shown = 25; render(); });
  $("#more").addEventListener("click", () => { state.shown += 25; render(); });

  load();
})();
