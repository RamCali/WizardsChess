// Wizards Chess — your saved data (profile, rating, games, friends, puzzle scores).
// Everything lives in this browser's localStorage, so it stays on this computer.

const WCStore = (() => {
  const KEY = "wc.data";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
  let data = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };

  function profile() {
    if (!data.profile) data.profile = { name: "", rating: 400, puzzleRating: 400, joined: Date.now() };
    return data.profile;
  }

  // Elo: how much your rating moves after a game against someone rated `opp`
  function eloChange(mine, opp, score, k = 32) {
    const expected = 1 / (1 + Math.pow(10, (opp - mine) / 400));
    return Math.round(k * (score - expected));
  }

  return {
    profile,
    setProfile(p) { Object.assign(profile(), p); save(); },
    signedIn() { return !!profile().name; },

    games() { return data.games || []; },
    // rec: { mode, opponent, rating, you, result: "win"|"loss"|"draw", reason, moves, fen, rated }
    addGame(rec) {
      const p = profile();
      rec = { ...rec, date: Date.now() };
      if (rec.rated && rec.rating) {
        const delta = eloChange(p.rating, rec.rating, rec.result === "win" ? 1 : rec.result === "draw" ? 0.5 : 0);
        rec.before = p.rating;
        p.rating = Math.max(100, p.rating + delta);
        rec.change = p.rating - rec.before;
      }
      data.games = [rec, ...(data.games || [])].slice(0, 300);
      save();
      return rec;
    },

    // puzzles: rating and which ones you solved
    puzzleResult(id, solved, puzzleRating = 1000) {
      const p = profile();
      const delta = eloChange(p.puzzleRating, puzzleRating, solved ? 1 : 0, 24);
      p.puzzleRating = Math.max(100, p.puzzleRating + delta);
      data.puzzles = data.puzzles || {};
      data.puzzles[id] = data.puzzles[id] || { tries: 0, solved: false };
      data.puzzles[id].tries++;
      if (solved) data.puzzles[id].solved = true;
      save();
      return delta;
    },
    puzzles() { return data.puzzles || {}; },

    // best scores (Puzzle Rush, tournaments...) and other small values
    get(key, def) { return key in data ? data[key] : def; },
    set(key, value) { data[key] = value; save(); },

    friends() { return data.friends || []; },
    addFriend(name) {
      name = String(name || "").trim().slice(0, 24);
      if (!name) return false;
      data.friends = data.friends || [];
      if (data.friends.some((f) => f.name.toLowerCase() === name.toLowerCase())) return false;
      data.friends.push({ name, added: Date.now() });
      save();
      return true;
    },
    removeFriend(name) { data.friends = (data.friends || []).filter((f) => f.name !== name); save(); },

    eloChange,
    reset() { data = {}; save(); },
  };
})();
