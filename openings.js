// Wizards Chess — Openings: a library of lesson "videos" (the 3D board plays the line
// with captions and a few spoken lines), plus Practice, where you play your side's moves.

(() => {
  const $ = (s) => document.querySelector(s);
  const byId = Object.fromEntries(OPENINGS.map((o) => [o.id, o]));
  const lineOf = (o) => o.line.map((m) => m[0]);

  // saved progress: watched lessons, and practice results (1 = finished, 2 = mastered with no help)
  const load = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
  const watched = load("wc.openings.watched");
  const mastery = load("wc.openings.mastery");
  const save = () => {
    localStorage.setItem("wc.openings.watched", JSON.stringify(watched));
    localStorage.setItem("wc.openings.mastery", JSON.stringify(mastery));
  };

  // ======================================================================= library
  let group = "all", query = "";

  $("#chips").innerHTML = OPENING_GROUPS.map(([g, label]) =>
    `<button class="chip${g === group ? " active" : ""}" data-g="${g}">${label}</button>`).join("");
  $("#chips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-g]");
    if (!b) return;
    group = b.dataset.g;
    document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === b));
    renderGrid();
  });
  $("#search").addEventListener("input", (e) => { query = e.target.value.trim().toLowerCase(); renderGrid(); });

  function clock(sec) { sec = Math.max(0, Math.round(sec)); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`; }

  // a small flat board showing where the line ends up
  function miniBoard(o) {
    const c = new Chess();
    lineOf(o).forEach((m) => c.move(m));
    const flip = o.side === "b";
    let out = "";
    c.board().forEach((row, r) => row.forEach((p, f) => {
      const x = flip ? 7 - f : f, y = flip ? 7 - r : r;
      out += `<rect x="${x}" y="${y}" width="1" height="1" class="${(r + f) % 2 ? "sq-d" : "sq-l"}"/>`;
      if (p) out += `<image href="${Board2D.pieceURL(p.color, p.type)}" x="${x}" y="${y}" width="1" height="1"/>`;
    }));
    const t = Board2D.THEMES[Board2D.look.theme];
    return `<svg viewBox="0 0 8 8" class="mini" style="--sq-l:${t.l};--sq-d:${t.d}">${out}</svg>`;
  }

  function badge(id) {
    if (mastery[id] === 2) return '<span class="badge mastered" title="Mastered">★ Mastered</span>';
    if (mastery[id] === 1) return '<span class="badge done" title="Practiced">✓ Practiced</span>';
    if (watched[id]) return '<span class="badge seen">Watched</span>';
    return "";
  }

  function tags(o) {
    return `<b class="eco">${o.eco}</b><i class="lvl ${o.level.toLowerCase()}">${o.level}</i>
      <i class="side ${o.side}">as ${o.side === "w" ? "White" : "Black"}</i>`;
  }

  function renderGrid() {
    const list = OPENINGS.filter((o) =>
      (group === "all" || o.group === group) &&
      (!query || (o.name + " " + o.eco + " " + o.blurb).toLowerCase().includes(query)));
    $("#grid").innerHTML = list.map((o) => `
      <article class="card" data-id="${o.id}">
        <button class="thumb" data-act="watch" title="Watch the lesson">
          ${miniBoard(o)}
          <span class="play-ico"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>
          <span class="len">${clock(openingLength(o))}</span>
          ${o.trap ? '<span class="trap">Trap</span>' : ""}
        </button>
        <div class="card-body">
          <div class="tags">${tags(o)}</div>
          <strong>${o.name}</strong>
          <small>${o.blurb}</small>
          <div class="card-foot">
            ${badge(o.id)}
            <button class="mini-btn" data-act="practice">Practice ›</button>
          </div>
        </div>
      </article>`).join("");
    $("#none").classList.toggle("hidden", list.length > 0);
    const m = OPENINGS.filter((o) => mastery[o.id] === 2).length;
    $("#cta-stats").textContent = m ? `${m} of ${OPENINGS.length} lines mastered` : "Play the moves yourself";
  }
  $("#grid").addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const act = e.target.closest("[data-act]")?.dataset.act || "watch";
    open(card.dataset.id, act);
  });
  // the big button: practice the first line you haven't mastered yet
  $("#cta").addEventListener("click", () => {
    const next = OPENINGS.find((o) => mastery[o.id] !== 2) || OPENINGS[0];
    open(next.id, "practice");
  });

  // ======================================================================= shared board
  let board = null;
  let game = new Chess();
  let cur = null;     // the opening being shown
  let mode = "watch";

  function makeBoard() {
    board = new Board2D($("#stage"));
    board.setGraphics(localStorage.getItem("wc.graphics") || "simple");
    board.enableArcane();
    board.setPosition(game);
    board.awaken();
    board.onImpact = (m) => { m.smashed = true; Sounds.capture(); };
    setupInput();
  }

  function kingSquare(color) {
    const b = game.board();
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++)
      if (b[r][f] && b[r][f].type === "k" && b[r][f].color === color) return "abcdefgh"[f] + (8 - r);
  }
  function moveSound(m) {
    if (game.in_check()) Sounds.check();
    else if (m.flags.includes("k") || m.flags.includes("q")) Sounds.castle();
    else if (m.captured) { if (!m.smashed) Sounds.capture(); }
    else Sounds.move();
  }
  function afterMove(m) {
    moveSound(m);
    board.setLastMove(m.from, m.to);
    board.setCheck(game.in_check() ? kingSquare(game.turn()) : null);
  }
  // put the board at a given number of moves into the line, instantly
  function setPly(p) {
    game = new Chess();
    const line = lineOf(cur);
    for (let i = 0; i < p; i++) game.move(line[i]);
    board.clearMarks();
    board.setSelection(null);
    board.setPosition(game);
    const last = game.history({ verbose: true }).pop();
    board.setLastMove(last ? last.from : null, last ? last.to : null);
    board.setCheck(game.in_check() ? kingSquare(game.turn()) : null);
  }

  // ======================================================================= opening a lesson
  function open(id, wantMode = "watch", push = true) {
    const o = byId[id];
    if (!o) return;
    if (push) history.pushState({ id, mode: wantMode }, "", `?lesson=${id}${wantMode === "practice" ? "&practice" : ""}`);
    $("#library").classList.add("hidden");
    $("#lesson").classList.remove("hidden");
    document.body.classList.add("in-lesson");
    if (!board) makeBoard();
    stopWatch();
    cur = o;
    board.setOrientation(o.side, true);
    $("#l-tags").innerHTML = tags(o);
    $("#l-name").textContent = o.name;
    $("#l-blurb").textContent = o.blurb;
    const i = OPENINGS.indexOf(o), nx = OPENINGS[(i + 1) % OPENINGS.length];
    $("#l-next").innerHTML = `<button class="next-row" data-id="${nx.id}">${miniBoard(nx)}
      <span><strong>${nx.name}</strong><small>${clock(openingLength(nx))} · ${nx.level}</small></span></button>`;
    $("#end-next").innerHTML = `Up next: <b>${nx.name}</b> ›`;
    $("#end-next").dataset.id = nx.id;
    setMode(wantMode);
  }
  function backToLibrary(push = true) {
    stopWatch();
    if (push) history.pushState({}, "", "openings.html");
    $("#lesson").classList.add("hidden");
    $("#library").classList.remove("hidden");
    document.body.classList.remove("in-lesson");
    renderGrid();
  }
  $("#lesson-back").addEventListener("click", () => backToLibrary());
  $("#l-next").addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (b) open(b.dataset.id, "watch"); });
  $("#end-next").addEventListener("click", () => open($("#end-next").dataset.id, "watch"));
  $("#l-practice").addEventListener("click", () => setMode("practice"));
  $("#end-practice").addEventListener("click", () => setMode("practice"));
  $("#end-replay").addEventListener("click", () => { seek(0); play(); });
  window.addEventListener("popstate", (e) => {
    const s = e.state || {};
    if (s.id) open(s.id, s.mode || "watch", false); else backToLibrary(false);
  });

  $("#mode-tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-mode]"); if (b) setMode(b.dataset.mode); });
  function setMode(m) {
    mode = m;
    document.querySelectorAll("#mode-tabs [data-mode]").forEach((b) => b.classList.toggle("active", b.dataset.mode === m));
    $("#lesson").classList.toggle("practicing", m === "practice");
    $("#practice").classList.toggle("hidden", m !== "practice");
    $("#player").classList.toggle("hidden", m !== "watch");
    if (m === "watch") { stopPractice(); startWatch(); }
    else { stopWatch(); startPractice(); }
  }

  // ======================================================================= WATCH: the video player
  // The lesson is a list of segments: a narrator note, or one move. Each has a length in seconds.
  let segs = [], segAt = [], total = 0;
  let segIdx = 0, playing = false, runId = 0, segStart = 0, animating = Promise.resolve();
  let speed = 1, captions = localStorage.getItem("wc.openings.cc") !== "off";
  let voiceOn = localStorage.getItem("wc.openings.voice") !== "off";
  const SPEEDS = [0.75, 1, 1.5, 2];

  // The lesson is a list of segments, each with a length in seconds:
  //   say    - the narrator talks (intro, outro)
  //   move   - a main-line move is played
  //   why    - the narrator explains that move
  //   branch - a common reply by the other player is shown, then the board goes back
  // `pos` is how many main-line moves are on the board when the segment starts.
  function buildSegs() {
    const n = cur.line.length;
    segs = []; segAt = []; total = 0;
    segs.push({ type: "say", pos: 0, key: "intro", text: cur.intro, dur: sayLength(cur.intro) });
    for (let p = 0; p < n; p++) {
      (cur.replies || []).forEach((r, k) => {
        if (r.after === p) segs.push({ type: "branch", pos: p, k, reply: r,
          dur: 1.5 + r.line.reduce((t, [, why]) => t + MOVE_ANIM + sayLength(why), 0) });
      });
      const [san, why, arrows] = cur.line[p];
      segs.push({ type: "move", pos: p, dur: MOVE_ANIM });
      segs.push({ type: "why", pos: p + 1, key: `m${p}`, san, text: why, arrows, dur: sayLength(why) });
    }
    segs.push({ type: "say", pos: n, key: "outro", text: cur.outro, dur: sayLength(cur.outro) });
    segs.forEach((sg) => { segAt.push(total); total += sg.dur; });
    $("#ticks").innerHTML = segs.map((sg, i) => sg.type === "branch"
      ? `<i class="side" style="left:${(segAt[i] / total) * 100}%" title="${sg.reply.title.replace(/"/g, "&quot;")}"></i>` : "").join("");
  }

  function startWatch() {
    buildSegs();
    renderMoves();
    seek(0, true);
    play();
  }
  function stopWatch() {
    playing = false;
    runId++;
    speechSynthesis?.cancel();
    if (narrationAudio) { narrationAudio.pause(); narrationAudio = null; }
    updatePlayBtn();
  }

  // ---- narration
  // Use the most human-sounding voice on this computer. Windows/Edge "Natural" voices and
  // macOS "Premium"/"Enhanced" voices sound close to a real narrator; basic ones are the fallback.
  let voice = null;
  function voiceScore(v) {
    const n = v.name;
    if (!v.lang.startsWith("en")) return -1;
    let s = 0;
    if (/natural|neural/i.test(n)) s += 100;          // Microsoft Edge / Windows 11 natural voices
    if (/premium/i.test(n)) s += 90;                   // macOS downloadable premium voices
    if (/enhanced/i.test(n)) s += 80;
    if (/^Google UK English Male|^Google US English/.test(n)) s += 60;
    if (/Daniel|Arthur|Oliver|Ryan|Guy|Andrew|Brian|Christopher|Thomas/.test(n)) s += 25;
    if (/Samantha|Karen|Moira|Serena|Sonia|Libby|Aria|Jenny/.test(n)) s += 15;
    if (/Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Fred|Good News|Jester|Junior|Organ|Ralph|Superstar|Trinoids|Whisper|Wobble|Zarvox|Grandma|Grandpa|Rocko|Eddy|Flo|Reed|Sandy|Shelley/.test(n)) s -= 50;
    if (v.lang === "en-GB" || v.lang === "en-US") s += 5;
    return s;
  }
  function pickVoice() {
    const vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    voice = vs.filter((v) => voiceScore(v) >= 0).sort((a, b) => voiceScore(b) - voiceScore(a))[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // speak one sentence at a time with small breaths in between, like a person would
  function sayOne(text) {
    return new Promise((res) => {
      const u = new SpeechSynthesisUtterance(text);
      if (voice) { u.voice = voice; u.lang = voice.lang; }
      u.rate = 0.92 * Math.min(speed, 1.5);
      u.pitch = 1;
      let done = false;
      const fin = () => { if (!done) { done = true; res(); } };
      u.onend = fin; u.onerror = fin;
      setTimeout(fin, 15000);
      speechSynthesis.speak(u);
    });
  }
  // Recorded narration: audio/openings/<line>.m4a, made with tools/record-narration.sh.
  // If a file is missing, fall back to the computer's own voice.
  let narrationAudio = null;
  function playFile(key) {
    return new Promise((res) => {
      const a = new Audio(`audio/openings/${key}.m4a`);
      narrationAudio = a;
      a.playbackRate = speed;
      let started = false;
      a.onplaying = () => { started = true; };
      a.onended = () => res(true);
      a.onerror = () => res(started);
      a.play().catch(() => res(false));
    });
  }
  // say a line: the recorded file if there is one, otherwise the computer's voice.
  // With the voice off, just leave the caption up long enough to read.
  async function narrate(key, text) {
    if (!voiceOn) return wait((sayLength(text) * 1000) / speed);
    if (await playFile(key)) return;
    await speak(text);
  }
  async function speak(text) {
    const token = runId;
    const parts = text.match(/[^.!?]+[.!?]*/g) || [text];
    for (const part of parts) {
      if (token !== runId) return;
      await sayOne(part.trim());
      await wait(220);
    }
  }

  function moveLabel(ply, san) { return `${Math.floor(ply / 2) + 1}.${ply % 2 ? ".." : ""} ${san}`; }
  function showCaption(html, arrows = []) {
    $("#cap-text").innerHTML = html || "";
    $("#caption").classList.toggle("hidden", !html || !captions);
    $("#caption").classList.toggle("spoken", !!html && voiceOn);
    board.clearMarks();
    arrows.forEach(([a, b]) => board.toggleArrow(a, b));
  }
  function captionFor(sg) {
    if (!sg) return showCaption(null);
    if (sg.type === "say") return showCaption(sg.text);
    if (sg.type === "why") return showCaption(`<b class="cap-move">${moveLabel(sg.pos - 1, sg.san)}</b> ${sg.text}`, sg.arrows || []);
    if (sg.type === "branch") return showCaption(`<span class="cap-side">Side line</span> ${sg.reply.title}`);
  }
  // what the caption should say when the video is parked on segment i
  function captionAt(i) {
    for (let k = Math.min(i, segs.length - 1); k >= 0; k--) if (segs[k].type !== "move") return captionFor(segs[k].type === "branch" ? null : segs[k]);
    captionFor(null);
  }

  function animate(m) {
    board.clearMarks();
    animating = board.animateMove(m).then(() => afterMove(m));
    return animating;
  }

  async function runSeg(i, token) {
    const sg = segs[i];
    const live = () => token === runId;
    if (sg.type === "say" || sg.type === "why") {
      captionFor(sg);
      await narrate(`${cur.id}-${sg.key}`, sg.text);
      if (live()) await wait(300 / speed);
      return live();
    }
    if (sg.type === "move") {
      const m = game.move(cur.line[sg.pos][0]);
      await animate(m);
      renderMoves();
      if (live()) await wait(150 / speed);
      return live();
    }
    // a common reply by the other player: play it out, then go back to the main line
    setPly(sg.pos);
    renderMoves();
    captionFor(sg);
    await wait(900 / speed);
    for (let j = 0; j < sg.reply.line.length && live(); j++) {
      const [san, why, arrows] = sg.reply.line[j];
      const ply = game.history().length;
      const m = game.move(san);
      await animate(m);
      if (!live()) return false;
      showCaption(`<span class="cap-side">Side line</span><b class="cap-move">${moveLabel(ply, san)}</b> ${why}`, arrows || []);
      await narrate(`${cur.id}-b${sg.k}-${j}`, why);
      if (live()) await wait(250 / speed);
    }
    if (!live()) return false;
    showCaption(`<span class="cap-side">Back to the main line</span>`);
    await wait(900 / speed);
    if (!live()) return false;
    await animating;
    setPly(sg.pos);
    return live();
  }

  async function loop(token) {
    while (playing && token === runId) {
      if (segIdx >= segs.length) return finish();
      segStart = performance.now();
      const ok = await runSeg(segIdx, token);
      if (!ok) return;
      segIdx++;
    }
  }

  function play() {
    if (segIdx >= segs.length) seek(0, true);
    $("#endcard").classList.add("hidden");
    playing = true;
    updatePlayBtn();
    const token = ++runId;
    animating.then(() => { if (token === runId) loop(token); });
  }
  function pause() { stopWatch(); }
  function finish() {
    playing = false;
    updatePlayBtn();
    watched[cur.id] = true;
    save();
    $("#endcard").classList.remove("hidden");
  }

  async function seek(i, instant = false) {
    const was = playing && !instant;
    stopWatch();
    if (!instant) await animating;
    segIdx = Math.max(0, Math.min(i, segs.length));
    // a move segment that was cut off halfway still counts as played
    setPly(segIdx < segs.length ? segs[segIdx].pos : cur.line.length);
    captionAt(segIdx);
    renderMoves();
    $("#endcard").classList.add("hidden");
    if (was) play();
  }
  // jump so the board shows p main-line moves, with that move's explanation
  function seekPly(p) {
    const n = cur.line.length;
    p = Math.max(0, Math.min(n, p));
    const i = p === 0 ? 0 : segs.findIndex((sg) => sg.type === "why" && sg.pos === p);
    seek(i);
  }

  // ---- controls
  const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.2" height="16" rx="1"/><rect x="13.8" y="4" width="4.2" height="16" rx="1"/></svg>';
  const ICON_VOICE = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const ICON_MUTE = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="m16 9 6 6m0-6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  function updatePlayBtn() { $("#c-play").innerHTML = playing ? ICON_PAUSE : ICON_PLAY; }
  function updateToggles() {
    $("#c-voice").innerHTML = voiceOn ? ICON_VOICE : ICON_MUTE;
    $("#c-voice").classList.toggle("off", !voiceOn);
    $("#c-cc").classList.toggle("off", !captions);
    $("#c-speed").textContent = speed + "×";
  }
  updatePlayBtn(); updateToggles();

  $("#c-play").addEventListener("click", () => (playing ? pause() : play()));
  $("#c-prev").addEventListener("click", () => seekPly(game.history().length - 1));
  $("#c-next").addEventListener("click", () => seekPly(game.history().length + 1));
  $("#c-voice").addEventListener("click", () => {
    voiceOn = !voiceOn;
    localStorage.setItem("wc.openings.voice", voiceOn ? "on" : "off");
    if (!voiceOn) { speechSynthesis?.cancel(); narrationAudio?.pause(); }
    updateToggles();
  });
  $("#c-cc").addEventListener("click", () => {
    captions = !captions;
    localStorage.setItem("wc.openings.cc", captions ? "on" : "off");
    updateToggles();
    captionAt(segIdx);
  });
  $("#c-speed").addEventListener("click", () => { speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; updateToggles(); });
  $("#scrub").addEventListener("click", (e) => {
    const r = $("#scrub").getBoundingClientRect();
    const t = ((e.clientX - r.left) / r.width) * total;
    let i = segAt.findIndex((a, k) => t >= a && t < a + segs[k].dur);
    if (i < 0) i = t <= 0 ? 0 : segs.length;
    seek(i);
  });
  document.addEventListener("keydown", (e) => {
    if ($("#lesson").classList.contains("hidden") || e.target.tagName === "INPUT") return;
    if (e.key === "Escape") return backToLibrary();
    if (mode !== "watch") return;
    if (e.key === " ") { e.preventDefault(); playing ? pause() : play(); }
    if (e.key === "ArrowLeft") seekPly(game.history().length - 1);
    if (e.key === "ArrowRight") seekPly(game.history().length + 1);
  });

  // progress bar and clock, smooth while playing
  function tick() {
    requestAnimationFrame(tick);
    if (mode !== "watch" || !cur || !segs.length) return;
    let t = segIdx < segs.length ? segAt[segIdx] : total;
    if (playing && segIdx < segs.length) t += Math.min(segs[segIdx].dur * 0.98, ((performance.now() - segStart) / 1000) * speed);
    $("#scrub-fill").style.width = `${(t / total) * 100}%`;
    $("#c-time").textContent = `${clock(t)} / ${clock(total)}`;
  }
  requestAnimationFrame(tick);

  // move list on the side; click a move to jump there
  function renderMoves() {
    const line = lineOf(cur), at = game.history().length;
    let html = "";
    for (let i = 0; i < line.length; i += 2) {
      html += `<span class="mv-n">${i / 2 + 1}.</span>`;
      for (const k of [i, i + 1]) {
        if (k < line.length) html += `<button class="mv${k === at - 1 ? " cur" : ""}${k >= at ? " ahead" : ""}" data-k="${k}">${line[k]}</button>`;
        else html += "<span></span>";
      }
    }
    $("#l-moves").innerHTML = html;
  }
  $("#l-moves").addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) seekPly(+b.dataset.k + 1); });

  // ======================================================================= PRACTICE: you play your side
  let pIdx = 0, mistakes = 0, helped = false, busy = false, selected = null, legal = [], practicing = false, pToken = 0;

  function startPractice() {
    practicing = true;
    pToken++;
    pIdx = 0; mistakes = 0; helped = false; busy = false;
    selected = null; legal = [];
    animating.then(() => {
      setPly(0);
      showCaption(null);
      updatePractice();
      renderPList();
      status(`You play <b>${cur.side === "w" ? "White" : "Black"}</b>. Make the first move of the ${cur.name}.`, "info");
      if (game.turn() !== cur.side) replyLater(pToken, 700);
    });
  }
  function stopPractice() { practicing = false; pToken++; board?.setSelection(null); board?.clearMarks(); }

  function status(html, kind = "info") {
    const el = $("#p-status");
    el.innerHTML = html;
    el.className = `p-status ${kind}`;
  }
  function updatePractice() {
    const line = lineOf(cur);
    const mine = line.filter((_, k) => (k % 2 === 0) === (cur.side === "w")).length;
    const done = line.slice(0, pIdx).filter((_, k) => (k % 2 === 0) === (cur.side === "w")).length;
    $("#p-bar").style.width = `${(done / mine) * 100}%`;
    $("#p-count").textContent = `${done} / ${mine} moves`;
  }
  function renderPList() {
    const n = OPENINGS.filter((o) => mastery[o.id] === 2).length;
    $("#p-score").textContent = `${n} / ${OPENINGS.length} mastered`;
    const row = (o) => `<button class="p-row${o === cur ? " cur" : ""}" data-id="${o.id}">
        <span class="p-side ${o.side}"></span><span class="p-name">${o.name}</span>
        <span class="p-mark">${mastery[o.id] === 2 ? "★" : mastery[o.id] === 1 ? "✓" : ""}</span></button>`;
    $("#p-list").innerHTML =
      `<div class="p-group">Openings</div>${OPENINGS.filter((o) => !o.trap).map(row).join("")}` +
      `<div class="p-group">Traps &amp; Combinations</div>${OPENINGS.filter((o) => o.trap).map(row).join("")}`;
  }
  $("#p-list").addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (b) open(b.dataset.id, "practice"); });
  $("#p-restart").addEventListener("click", () => { if (!busy) startPractice(); });
  $("#p-hint").addEventListener("click", () => {
    if (busy || pIdx >= lineOf(cur).length || game.turn() !== cur.side) return;
    showHint();
  });
  function expected() { return new Chess(game.fen()).move(lineOf(cur)[pIdx]); }
  function showHint() {
    const m = expected();
    helped = true;
    board.clearMarks();
    board.showHint(m.from, m.to);
    status(`Try <b>${m.san}</b>.`, "info");
  }

  function replyLater(token, ms = 520) {
    busy = true;
    setTimeout(async () => {
      if (token !== pToken || !practicing) return;
      const m = game.move(lineOf(cur)[pIdx]);
      pIdx++;
      await board.animateMove(m);
      if (token !== pToken) return;
      afterMove(m);
      busy = false;
      if (pIdx >= lineOf(cur).length) return complete();
      status(`<span class="tip">They played <b>${m.san}</b>. ${cur.line[pIdx - 1][1]}</span>Your move.`, "info");
    }, ms);
  }

  async function tryMove(from, to) {
    const token = pToken;
    const want = expected();
    const test = new Chess(game.fen());
    // promote to whatever the line teaches (the Lasker Trap needs a knight), otherwise a queen
    const promo = want && want.from === from && want.to === to && want.promotion;
    const m = test.move({ from, to, promotion: promo || "q" });
    if (!m) { Sounds.illegal(); board.snapBack(from); deselect(); return; }
    if (m.san !== want.san) {
      Sounds.illegal();
      board.snapBack(from);
      deselect();
      mistakes++;
      if (mistakes % 2 === 0) { showHint(); status(`Not quite. The book move is shown with the arrow.`, "bad"); }
      else status(`<b>${m.san}</b> isn't the move in this line. Try again.`, "bad");
      return;
    }
    deselect();
    board.clearMarks();
    busy = true;
    const real = game.move(m.san);
    pIdx++;
    updatePractice();
    await board.animateMove(real);
    if (token !== pToken) return;
    afterMove(real);
    if (pIdx >= lineOf(cur).length) { busy = false; return complete(); }
    status(`<b>${real.san}</b> is right! <span class="tip">${cur.line[pIdx - 1][1]}</span>`, "good");
    replyLater(token);
  }

  function complete() {
    updatePractice();
    const clean = mistakes === 0 && !helped;
    mastery[cur.id] = Math.max(mastery[cur.id] || 0, clean ? 2 : 1);
    save();
    renderPList();
    const i = OPENINGS.indexOf(cur), nx = OPENINGS.find((o, k) => k > i && mastery[o.id] !== 2) || OPENINGS[(i + 1) % OPENINGS.length];
    status(`${clean ? "★ <b>Mastered!</b> No mistakes, no hints." : "✓ <b>Line finished.</b> Do it again with no mistakes to master it."}
      <span class="p-end"><button class="ghost-btn" id="p-again">↺ Again</button>
      <button class="gold-btn" id="p-nextline">Next: ${nx.name} ›</button></span>`, "done");
    $("#p-again").onclick = () => startPractice();
    $("#p-nextline").onclick = () => open(nx.id, "practice");
  }

  // ---- board input while practicing (click or drag your pieces)
  function myTurn() { return practicing && !busy && pIdx < lineOf(cur).length && game.turn() === cur.side; }
  function select(sq) {
    selected = sq;
    legal = game.moves({ square: sq, verbose: true });
    const seen = new Set();
    board.setSelection(sq, legal.filter((m) => !seen.has(m.to) && seen.add(m.to)).map((m) => ({ to: m.to, capture: !!m.captured })));
  }
  function deselect() { selected = null; legal = []; board.setSelection(null); }

  function setupInput() {
    board.canDrag = (sq) => myTurn() && game.get(sq)?.color === cur.side;
    board.isClickable = (sq) => myTurn() && (game.get(sq)?.color === cur.side || legal.some((m) => m.to === sq));
    board.preferSquare = (sq) => !!selected && legal.some((m) => m.to === sq);
    board.onDragStart = (sq) => { if (selected !== sq) select(sq); };
    board.onDrop = (from, to) => { if (!to) { board.snapBack(from); return; } tryMove(from, to); };
    board.onSquareClick = (sq) => {
      if (!myTurn()) return;
      if (selected && legal.some((m) => m.to === sq)) return tryMove(selected, sq);
      const p = game.get(sq);
      if (p && p.color === cur.side && sq !== selected) select(sq); else deselect();
    };
  }

  // ======================================================================= start
  renderGrid();
  const qs = new URLSearchParams(location.search);
  if (byId[qs.get("lesson")]) {
    history.replaceState({ id: qs.get("lesson"), mode: qs.has("practice") ? "practice" : "watch" }, "", location.href);
    open(qs.get("lesson"), qs.has("practice") ? "practice" : "watch", false);
  } else if (qs.has("practice")) {
    const next = OPENINGS.find((o) => mastery[o.id] !== 2) || OPENINGS[0];
    history.replaceState({ id: next.id, mode: "practice" }, "", `?lesson=${next.id}&practice`);
    open(next.id, "practice", false);
  }
})();
