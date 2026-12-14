// Wizards Chess — sound effects, made in code with WebAudio (no sound files needed).
// Aim: clean, "official" chess-site sounds: soft wooden clicks for moves and gentle
// marimba-like notes for game start/end. No beeps.

const Sounds = (() => {
  let ctx = null, noiseBuf = null, master = null, room = null, volume = null;

  function audio() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

      // master: gentle compression so nothing pokes out
      master = ctx.createDynamicsCompressor();
      master.threshold.value = -18;
      master.ratio.value = 3;
      // Settings → Sound: overall volume (0..1)
      volume = ctx.createGain();
      volume.gain.value = Sounds.getVolume();
      master.connect(volume).connect(ctx.destination);

      // a tiny, short "room" so clicks don't sound dry and synthetic
      room = ctx.createConvolver();
      const len = Math.floor(ctx.sampleRate * 0.25);
      const ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const ch = ir.getChannelData(c);
        for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
      }
      room.buffer = ir;
      const wet = ctx.createGain();
      wet.gain.value = 0.12;
      room.connect(wet).connect(master);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  ["pointerdown", "keydown"].forEach((ev) => window.addEventListener(ev, audio, { once: true }));

  function out(vol) {
    const g = audio().createGain();
    g.gain.value = vol;
    g.connect(master);
    g.connect(room);
    return g;
  }

  // A wooden piece set down on a wooden board: short filtered click + soft body.
  function click(t, { tone = 1, vol = 1, len = 1 } = {}) {
    const a = audio();
    const o = out(0.5 * vol);

    const n = a.createBufferSource();
    n.buffer = noiseBuf;
    const hp = a.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 400;
    // two wood resonances
    const r1 = a.createBiquadFilter();
    r1.type = "peaking"; r1.frequency.value = 1100 * tone; r1.Q.value = 4; r1.gain.value = 14;
    const r2 = a.createBiquadFilter();
    r2.type = "peaking"; r2.frequency.value = 2600 * tone; r2.Q.value = 5; r2.gain.value = 9;
    const lp = a.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 5200;
    const env = a.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.9, t + 0.0015);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.05 * len);
    n.connect(hp).connect(r1).connect(r2).connect(lp).connect(env).connect(o);
    n.start(t, Math.random() * 0.8, 0.09);

    // soft low body of the board
    const b = a.createOscillator();
    b.type = "sine";
    b.frequency.setValueAtTime(190 * tone, t);
    b.frequency.exponentialRampToValueAtTime(120 * tone, t + 0.06);
    const be = a.createGain();
    be.gain.setValueAtTime(0.0001, t);
    be.gain.linearRampToValueAtTime(0.35, t + 0.003);
    be.gain.exponentialRampToValueAtTime(0.0001, t + 0.07 * len);
    b.connect(be).connect(o);
    b.start(t);
    b.stop(t + 0.1);
  }

  // A soft marimba-like note (sine + a quiet overtone, quick mellow decay).
  function note(t, freq, vol = 0.18, dur = 0.6) {
    const a = audio();
    const o = out(vol);
    const lp = a.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 2500;
    lp.connect(o);
    [[1, 1], [4, 0.12], [10, 0.03]].forEach(([mult, g]) => {
      const osc = a.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq * mult;
      const e = a.createGain();
      e.gain.setValueAtTime(0.0001, t);
      e.gain.linearRampToValueAtTime(g, t + 0.005);
      e.gain.exponentialRampToValueAtTime(0.0001, t + dur / (mult > 1 ? mult * 0.6 : 1));
      osc.connect(e).connect(lp);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    });
  }

  const now = () => audio().currentTime + 0.005;

  return {
    getVolume() { const v = parseFloat(localStorage.getItem("wc.volume")); return isNaN(v) ? 0.8 : Math.max(0, Math.min(1, v)); },
    setVolume(v) { localStorage.setItem("wc.volume", String(v)); if (volume) volume.gain.value = v; },
    move() { click(now()); },
    capture() {
      // sharper, slightly louder knock: piece taken off and set down
      const t = now();
      click(t, { tone: 1.35, vol: 1.15, len: 0.8 });
      click(t + 0.028, { tone: 1.0, vol: 0.6 });
    },
    castle() {
      const t = now();
      click(t);
      click(t + 0.09, { tone: 0.95, vol: 0.9 });
    },
    check() {
      // a firmer click with a quiet high note under it
      const t = now();
      click(t, { tone: 1.2, vol: 1.1 });
      note(t + 0.01, 1318.5, 0.08, 0.35);
    },
    promote() {
      const t = now();
      click(t);
      note(t + 0.03, 783.99, 0.1, 0.5);
      note(t + 0.1, 1174.66, 0.09, 0.6);
    },
    illegal() {
      // dull, quiet thud
      click(now(), { tone: 0.55, vol: 0.6, len: 1.4 });
    },
    start() {
      const t = now();
      note(t, 587.33, 0.16, 0.7);
      note(t + 0.11, 880, 0.14, 0.9);
    },
    end() {
      const t = now();
      note(t, 880, 0.15, 0.7);
      note(t + 0.12, 659.25, 0.14, 0.8);
      note(t + 0.24, 587.33, 0.14, 1.1);
    },
    lowTime() {
      const t = now();
      note(t, 1046.5, 0.1, 0.25);
      note(t + 0.16, 1046.5, 0.1, 0.25);
    },
  };
})();
