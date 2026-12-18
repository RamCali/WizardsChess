// Wizards Chess — Friends list.
// All data comes from FriendsData. Right now it's sample wizards kept in this browser;
// when accounts and online play exist, replace each function body with a call to the server
// (keep the same shapes and the page keeps working).

const FriendsData = (() => {
  const EMBLEMS = ["♛", "♜", "♝", "♞", "♚", "♟"];
  const SAMPLE = [
    ["Morgana Ashgrove", "playing", 1840], ["Kael Starfall", "online", 1512], ["Lyra Moonwhistle", "online", 1695],
    ["Bram Ironquill", "offline", 1230, 2], ["Elowen Frostvein", "offline", 1388, 26], ["Quill Ravencroft", "playing", 2011],
    ["Seren Nightbloom", "offline", 1104, 5 * 24], ["Dorian Emberly", "online", 1466], ["Tamsin Thornbury", "offline", 1590, 0.5],
    ["Wren Duskmantle", "offline", 980, 14 * 24],
  ];
  const REQUESTS = [["Caspian Wyrmwood", 1622], ["Juniper Hollowmere", 1288]];
  const make = ([name, status, rating, hoursAgo], i) => ({
    id: "f" + i, name, status, rating, lastSeen: hoursAgo, emblem: EMBLEMS[i % EMBLEMS.length], hue: (i * 67 + 20) % 360,
  });
  const KEY = "wc.friends.sample";
  let store = null;
  function load() {
    if (store) return store;
    try { store = JSON.parse(localStorage.getItem(KEY)); } catch { store = null; }
    if (!store) store = { friends: SAMPLE.map(make), requests: REQUESTS.map(([n, r], i) => make([n, "online", r], 100 + i)), sent: [] };
    return store;
  }
  const persist = () => localStorage.setItem(KEY, JSON.stringify(store));

  // TODO(online): GET /api/friends  -> { friends, requests, sent, sample:false }
  async function list() { const s = load(); return { ...s, sample: true }; }
  // TODO(online): POST /api/friends/requests { username }
  async function sendRequest(username) { const s = load(); s.sent.push(username); persist(); return { ok: true }; }
  // TODO(online): POST /api/friends/requests/:id/accept  |  /decline
  async function answer(id, accept) {
    const s = load(); const r = s.requests.find((x) => x.id === id);
    s.requests = s.requests.filter((x) => x.id !== id);
    if (accept && r) s.friends.unshift(r);
    persist();
  }
  // TODO(online): DELETE /api/friends/:id
  async function remove(id) { const s = load(); s.friends = s.friends.filter((f) => f.id !== id); persist(); }

  return { list, sendRequest, answer, remove };
})();

// --------------------------------------------------------------------------- the page
(() => {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const params = new URLSearchParams(location.search);
  const state = { tab: ["all", "online", "requests"].includes(params.get("tab")) ? params.get("tab") : "all", query: "", data: null };

  let toastT;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2200);
  }

  const STATUS = { online: "Online", playing: "In a game" };
  function seen(h) {
    if (h == null) return "Offline";
    if (h < 1) return "Last seen just now";
    if (h < 24) return `Last seen ${Math.round(h)}h ago`;
    const d = Math.round(h / 24);
    return d < 7 ? `Last seen ${d}d ago` : `Last seen ${Math.round(d / 7)}w ago`;
  }
  const avatar = (p) => `<span class="avatar" style="--h:${p.hue}"><span class="emblem">${p.emblem}&#xFE0E;</span>${p.status !== "offline" ? `<span class="dot ${p.status}"></span>` : ""}</span>`;

  const SVG = {
    swords: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m3 3 9.5 9.5-2 2L1 5V3zM21 3l-9.5 9.5 2 2L23 5V3z"/><path d="m5 15 4 4-2 2-1.5-1.5L3 22l-1-1 2.5-2.5L3 17zM19 15l-4 4 2 2 1.5-1.5L21 22l1-1-2.5-2.5L21 17z"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H10l-5 4v-4H6a3 3 0 0 1-3-3z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 5C6.5 5 2.5 9.5 1 12c1.5 2.5 5.5 7 11 7s9.5-4.5 11-7c-1.5-2.5-5.5-7-11-7z"/><circle cx="12" cy="12" r="3.6" fill="#1b1820"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7"/></svg>',
  };

  function render() {
    const d = state.data;
    if (!d) return;
    const online = d.friends.filter((f) => f.status !== "offline");
    $("#n-all").textContent = d.friends.length;
    $("#n-online").textContent = online.length;
    $("#n-req").textContent = d.requests.length || "";
    $("#count-sub").textContent = `${d.friends.length} friends · ${online.length} online`;
    $("#preview-note").classList.toggle("hidden", !d.sample);
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === state.tab));

    const q = state.query.toLowerCase();
    const match = (p) => !q || p.name.toLowerCase().includes(q);
    let rows = "";
    if (state.tab === "requests") {
      const list = d.requests.filter(match);
      rows = list.map((p) => `
        <div class="frow" data-id="${p.id}">
          ${avatar(p)}
          <div class="who"><strong>${esc(p.name)}</strong><small>Wants to be your friend · ${p.rating}</small></div>
          <div class="acts">
            <button class="act accept" data-do="accept">${SVG.check}Accept</button>
            <button class="act" data-do="decline" title="Decline">${SVG.x}</button>
          </div>
        </div>`).join("");
      if (d.sent.length) rows += `<div class="sent">Requests you sent: ${d.sent.map(esc).join(", ")}</div>`;
      empty(!list.length && !d.sent.length, "✉", "No friend requests", "When someone wants to be your friend, it shows up here.");
    } else {
      const order = { playing: 0, online: 1, offline: 2 };
      const list = (state.tab === "online" ? online : d.friends).filter(match)
        .sort((a, b) => order[a.status] - order[b.status] || (a.lastSeen ?? 0) - (b.lastSeen ?? 0));
      rows = list.map((p) => `
        <div class="frow" data-id="${p.id}">
          ${avatar(p)}
          <div class="who"><strong>${esc(p.name)}</strong>
            <small class="st ${p.status}">${STATUS[p.status] || seen(p.lastSeen)}</small></div>
          <span class="f-rating" title="Rating">${p.rating}</span>
          <div class="acts">
            ${p.status === "playing" ? `<button class="act" data-do="watch" title="Watch their game">${SVG.eye}Watch</button>` : ""}
            <button class="act gold" data-do="challenge" title="Challenge to a game">${SVG.swords}Challenge</button>
            <button class="act icon" data-do="message" title="Message">${SVG.chat}</button>
            <button class="act icon" data-do="remove" title="Remove friend">${SVG.x}</button>
          </div>
        </div>`).join("");
      if (q) empty(!list.length, "⌕", "No friends match that name", "Check the spelling, or add them with the box above.");
      else if (state.tab === "online") empty(!list.length, "☾", "Nobody's online right now", "Your friends will show up here when they're on.");
      else empty(!list.length, "♞", "No friends yet", "Add a friend with their username to challenge them to games.");
    }
    $("#rows").innerHTML = rows;
  }
  function empty(show, ico, title, text) {
    $("#empty").classList.toggle("hidden", !show);
    if (show) $("#empty").innerHTML = `<span class="empty-ico">${ico}</span><strong>${title}</strong><small>${text}</small>`;
  }

  async function refresh() { state.data = await FriendsData.list(); render(); }

  document.querySelector(".tabs").addEventListener("click", (e) => {
    const t = e.target.closest("[data-tab]");
    if (!t) return;
    state.tab = t.dataset.tab;
    history.replaceState(null, "", `?tab=${state.tab}`);
    render();
  });
  $("#search").addEventListener("input", (e) => { state.query = e.target.value.trim(); render(); });

  $("#add-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("#add-name").value.trim();
    if (!name) return;
    await FriendsData.sendRequest(name);
    $("#add-name").value = "";
    toast(`Friend request sent to ${name}`);
    refresh();
  });

  $("#rows").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-do]");
    if (!b) return;
    const id = b.closest(".frow").dataset.id;
    const p = [...state.data.friends, ...state.data.requests].find((x) => x.id === id);
    const act = b.dataset.do;
    if (act === "accept" || act === "decline") {
      await FriendsData.answer(id, act === "accept");
      toast(act === "accept" ? `${p.name} is now your friend` : "Request declined");
      return refresh();
    }
    if (act === "remove") {
      if (!confirm(`Remove ${p.name} from your friends?`)) return;
      await FriendsData.remove(id);
      toast(`Removed ${p.name}`);
      return refresh();
    }
    if (act === "challenge") { location.href = "play-bot.html?mode=friend"; return; }
    const what = { challenge: "Challenges", message: "Messages", watch: "Watching games" }[act];
    toast(`${what} — coming soon with online play`);
  });

  refresh();
})();
