// Wizards Chess — the Slab of Whispering Obsidian.
// An enchanted board for Board3D: a star-flecked obsidian slab with moonstone and slate squares,
// a quicksilver channel under a shimmering dome, and two elemental armies:
//   the Dawn-Forged (warm bronze with amber crystals) and the Rime-Cast (frost-glass with silver veins).
// Captured pieces are banished: they sink through the stone and reappear standing in the quicksilver.
// Call board.enableArcane() once after the board is built.

(() => {
  const P = Board3D.prototype;
  const AMBER = 0xffa53a, FROST = 0x9fdcff;
  const colOf = (c) => (c === "w" ? AMBER : FROST);
  const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const outBack = (t) => { const k = 1.7; return 1 + (k + 1) * Math.pow(t - 1, 3) + k * Math.pow(t - 1, 2); };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  P.enableArcane = function () {
    if (this.arcane) return;
    this.arcane = true;
    // Spellbook → Piece Skins: "statues" (default), "classic" carved pieces, or "arcane" bronze vs frost-glass
    const skin = localStorage.getItem("wc.skin") || "statues";
    this.arcanePieces = skin === "arcane";
    if (!this.arcanePieces) this.setPieceStyle(skin === "classic" ? "classic" : "figures");
    else this.pieceStyle = "arcane";
    window.wcBoard = this;   // handy for poking at the board from the console
    this._fx = [];
    this.banished = { w: [], b: [] };
    this._lastMoveAt = performance.now();
    this._buildArcaneBoard();
    if (this.arcanePieces) {
      this._buildArcaneMaterials();
      this._arcTemplates = this._buildArcaneTemplates();
    }

    // swap in the arcane versions of the board's behaviour
    const orig = {
      setPosition: this.setPosition, animateMove: this.animateMove, animateUndo: this.animateUndo,
      setCheck: this.setCheck, showBadge: this.showBadge,
    };
    this._orig = orig;
    const origMake = this._makePiece;
    this._makePiece = this.arcanePieces ? this._makeArcanePiece : (type, color) => {
      // the original statue, with an inner group for the board's little motions
      const g = origMake.call(this, type, color);
      const body = g.userData.body, inner = new THREE.Group();
      [...body.children].forEach((ch) => inner.add(ch));
      body.add(inner);
      g.userData.inner = inner;
      g.userData.parts = null;
      g.userData.seed = Math.random() * 100;
      return g;
    };
    this._redrawHighlights = this._arcaneHighlights;
    this.setPosition = (chess) => { orig.setPosition.call(this, chess); this._rebuildBanished(chess); };
    this.animateMove = (m) => this._arcaneMove(m);
    this.animateUndo = async (m) => {
      const capColor = m.color === "w" ? "b" : "w";
      if (m.captured) {
        const list = this.banished[capColor];
        for (let i = list.length - 1; i >= 0; i--) {
          if (list[i].userData.type === m.captured) { this.scene.remove(list[i]); list.splice(i, 1); break; }
        }
      }
      await orig.animateUndo.call(this, m);
    };
    this.setCheck = (sq) => {
      const prev = this._check;
      orig.setCheck.call(this, sq);
      if (prev && prev !== sq) this._crownCalm(prev);
      if (sq && sq !== prev) this._sovereignWrath(sq);
    };
    this.showBadge = (sq, kind) => {
      orig.showBadge.call(this, sq, kind);
      if (kind === "blunder" || kind === "mistake") this._wardensProtest(this.pieces[sq] && this.pieces[sq].userData.color);
    };
    this.onFrame = (now, dt) => this._arcaneFrame(now, dt);
  };

  // ---------------------------------------------------------------- the slab
  P._obsidianTexture = function () {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1024;
    const g = cv.getContext("2d");
    g.fillStyle = "#0b0a0f";
    g.fillRect(0, 0, 1024, 1024);
    // faint smoky veins
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let v = 0; v < 26; v++) {
      g.strokeStyle = `rgba(${90 + rnd() * 40},${70 + rnd() * 30},${130 + rnd() * 60},${0.05 + rnd() * 0.08})`;
      g.lineWidth = 1 + rnd() * 5;
      g.beginPath();
      let x = rnd() * 1024, y = rnd() * 1024;
      g.moveTo(x, y);
      for (let k = 0; k < 8; k++) { x += (rnd() - 0.5) * 220; y += (rnd() - 0.5) * 220; g.lineTo(x, y); }
      g.stroke();
    }
    // star flecks
    for (let i = 0; i < 900; i++) {
      const a = rnd();
      g.fillStyle = `rgba(${200 + rnd() * 55},${200 + rnd() * 55},255,${0.25 + a * 0.75})`;
      const r = a > 0.97 ? 2.2 : a > 0.85 ? 1.3 : 0.7;
      g.beginPath(); g.arc(rnd() * 1024, rnd() * 1024, r, 0, Math.PI * 2); g.fill();
    }
    const t = new THREE.CanvasTexture(cv);
    t.encoding = THREE.sRGBEncoding;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    return t;
  };

  P._buildArcaneBoard = function () {
    const s = this.scene;
    const env = this.envMap;
    // hide the old marble frame and brass trim
    s.traverse((o) => { if (o.isMesh && (o.material === this.mat.frame || o.material === this.mat.brass)) o.visible = false; });

    const obs = new THREE.MeshPhysicalMaterial({
      map: this._obsidianTexture(), color: 0xffffff, roughness: 0.22, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.12,
      envMap: env, envMapIntensity: 0.9,
    });
    this.mat.obsidian = obs;
    const add = (geo, x, y, z) => {
      const m = new THREE.Mesh(geo, obs);
      m.position.set(x, y, z);
      m.receiveShadow = true;
      m.castShadow = true;
      s.add(m);
      return m;
    };
    const W = 10.9, IN = 4.1, OUT = 4.85;
    add(new THREE.BoxGeometry(W, 0.24, W), 0, -0.26, 0);                 // the slab
    add(new THREE.BoxGeometry(IN * 2, 0.13, IN * 2), 0, -0.075, 0);      // raised bed under the squares
    const rimW = W / 2 - OUT;
    [[0, OUT + rimW / 2, W, rimW], [0, -OUT - rimW / 2, W, rimW], [OUT + rimW / 2, 0, rimW, OUT * 2], [-OUT - rimW / 2, 0, rimW, OUT * 2]]
      .forEach(([x, z, w, d]) => add(new THREE.BoxGeometry(w, 0.15, d), x, -0.07, z));

    // the quicksilver channel
    this.mat.quick = new THREE.MeshPhysicalMaterial({
      color: 0xdfe4ec, metalness: 1, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05,
      envMap: env, envMapIntensity: 1.6, emissive: 0x1a2436, emissiveIntensity: 0.6,
    });
    this.quick = new THREE.Group();
    const cw = OUT - IN, cm = (OUT + IN) / 2;
    [[0, cm, OUT * 2, cw], [0, -cm, OUT * 2, cw], [cm, 0, cw, IN * 2], [-cm, 0, cw, IN * 2]].forEach(([x, z, w, d]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d, Math.round(w * 6), 1, Math.round(d * 6)), this.mat.quick);
      m.position.set(x, 0, z);
      m.receiveShadow = true;
      this.quick.add(m);
    });
    this.QS_LOW = -0.13; this.QS_HIGH = -0.075;
    this.quick.position.y = this.QS_LOW;
    this.QS_Y = this.QS_LOW + 0.02;
    s.add(this.quick);
    this.CH = cm;

    // coordinates move out onto the rim
    if (this.coordLabels) { this.coordLabels.scale.set(1.17, 1.17, 1); this.coordLabels.position.y = 0.004; }

    // the moonstone and slate squares
    const moon = new THREE.MeshPhysicalMaterial({
      map: this._marbleTexture("#e6ebf3", "#9fb2d0", 51, 0.3), color: 0x5a6070, roughness: 0.26, clearcoat: 0.4, clearcoatRoughness: 0.2,
      emissive: 0x2a3a60, emissiveIntensity: 0.25, envMap: env, envMapIntensity: 0.6,
    });
    const slate = new THREE.MeshPhysicalMaterial({
      map: this._marbleTexture("#2b2f37", "#59616f", 57, 0.45), color: 0xffffff, roughness: 0.7, clearcoat: 0.15,
      envMap: env, envMapIntensity: 0.3,
    });
    this.mat.moon = moon; this.mat.slate = slate;
    this.squareMeshes.forEach((m) => { m.material = m.material === this.mat.light ? moon : slate; });

    // the dome of static air (invisible until the game wakes the board)
    this._domeMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uStrength: { value: 0 }, uColor: { value: new THREE.Color(0x9fb8ff) } },
      vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vV = -mv.xyz; vN = normalMatrix * normal; vP = position;
          gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uTime; uniform float uStrength; uniform vec3 uColor; varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.6);
          float band = 0.55 + 0.45 * sin(vP.y * 16.0 - uTime * 1.3 + sin(vP.x * 2.0 + uTime * 0.7) * 1.6);
          float spark = pow(max(0.0, sin(vP.x * 9.0 + uTime * 2.1) * sin(vP.z * 9.0 - uTime * 1.7)), 12.0);
          gl_FragColor = vec4(uColor, (f * band * 0.32 + spark * 0.05) * uStrength); }`,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(8.2, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), this._domeMat);
    dome.scale.y = 0.36;
    dome.renderOrder = 5;
    s.add(dome);
    this.dome = dome;
  };

  // The quicksilver rises and hums, and the dome of static shimmers into being.
  P.awaken = function () {
    if (!this.arcane) return Promise.resolve();
    const y0 = this.quick.position.y, s0 = this._domeMat.uniforms.uStrength.value;
    return this._tween(1400, (t) => {
      const e = smooth(t);
      this.quick.position.y = y0 + (this.QS_HIGH - y0) * e;
      this.QS_Y = this.quick.position.y + 0.02;
      this._domeMat.uniforms.uStrength.value = s0 + (1 - s0) * e;
      ["w", "b"].forEach((c) => this.banished[c].forEach((p) => { p.position.y = this.QS_Y; }));
    });
  };

  // ---------------------------------------------------------------- the armies
  P._buildArcaneMaterials = function () {
    const env = this.envMap;
    this.arcMat = {
      w: new THREE.MeshPhysicalMaterial({
        color: 0xd09a52, metalness: 0.95, roughness: 0.24, clearcoat: 0.35, clearcoatRoughness: 0.3,
        map: this._marbleTexture("#ffffff", "#c99c62", 61, 0.22), vertexColors: true,
        envMap: env, envMapIntensity: 1.35, emissive: 0x2a1406, emissiveIntensity: 0.6,
      }),
      b: new THREE.MeshPhysicalMaterial({
        color: 0x7fa8cc, metalness: 0.25, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.04,
        map: this._marbleTexture("#b9c9dc", "#ffffff", 67, 0.55), vertexColors: true,
        transparent: true, opacity: 0.86, envMap: env, envMapIntensity: 1.7, emissive: 0x0c1828, emissiveIntensity: 0.8,
      }),
      gw: new THREE.MeshStandardMaterial({ color: 0xffc070, emissive: AMBER, emissiveIntensity: 1.25, roughness: 0.25, metalness: 0.1 }),
      gb: new THREE.MeshStandardMaterial({ color: 0xeaf8ff, emissive: 0x8fd0ff, emissiveIntensity: 1.0, roughness: 0.1, metalness: 0.1 }),
    };
  };

  P._buildArcaneTemplates = function () {
    const T = (g, o = {}) => {
      if (o.s) g.scale(...o.s);
      if (o.rx) g.rotateX(o.rx);
      if (o.ry) g.rotateY(o.ry);
      if (o.rz) g.rotateZ(o.rz);
      g.translate(o.x || 0, o.y || 0, o.z || 0);
      return g;
    };
    const cyl = (rt, rb, h, o, seg = 20) => T(new THREE.CylinderGeometry(rt, rb, h, seg), o);
    const ball = (r, o, ws = 18, hs = 12) => T(new THREE.SphereGeometry(r, ws, hs), o);
    const cone = (r, h, o, seg = 16) => T(new THREE.ConeGeometry(r, h, seg), o);
    const box = (w, h, d, o, bev = 0.014) => T(this._roundBox(w, h, d, bev), o);
    const ring = (R, t, o) => T(new THREE.TorusGeometry(R, t, 10, 48), o);
    const oct = (r, o) => T(new THREE.OctahedronGeometry(r, 0), o);
    const ico = (r, o) => T(new THREE.IcosahedronGeometry(r, 0), o);
    const dark = (g, c = 0.7) => {
      g = g.index ? g.toNonIndexed() : g;
      g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(c), 3));
      return g;
    };
    const limb = (a, b, r1, r2 = r1, seg = 12) => {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
      const d = B.clone().sub(A);
      const g = new THREE.CylinderGeometry(r2, r1, d.length(), seg);
      g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())));
      const m = A.add(B).multiplyScalar(0.5);
      g.translate(m.x, m.y, m.z);
      return g;
    };
    const plinth = (R = 0.3) => [cyl(R, R + 0.03, 0.06, { y: 0.03 }, 32), dark(cyl(R - 0.03, R, 0.035, { y: 0.075 }, 32), 0.8), ring(R - 0.015, 0.012, { rx: Math.PI / 2, y: 0.06 })];

    const tpl = {};

    // The Warden (pawn): a short, broad construct behind a tower shield, spear upright.
    tpl.p = [{
      body: [
        ...plinth(0.27),
        limb([-0.08, 0.09, 0], [-0.09, 0.3, 0.01], 0.055, 0.06), limb([0.08, 0.09, 0], [0.09, 0.3, 0.01], 0.055, 0.06),
        box(0.34, 0.26, 0.22, { y: 0.42 }), ball(0.075, { x: -0.18, y: 0.53 }), ball(0.075, { x: 0.18, y: 0.53 }),
        cyl(0.07, 0.08, 0.05, { y: 0.565 }),
        ball(0.085, { y: 0.64, z: -0.01, s: [1, 1.05, 1] }), cyl(0.09, 0.095, 0.03, { y: 0.62 }), // helm and brim
        cone(0.03, 0.06, { y: 0.74, z: -0.01 }, 8),
        box(0.36, 0.48, 0.045, { y: 0.4, z: 0.17 }), dark(box(0.3, 0.42, 0.03, { y: 0.4, z: 0.19 }), 0.78),   // tower shield
        limb([0.07, 0.36, 0.08], [0.15, 0.4, 0.12], 0.03), // arm on the shield
        limb([0.22, 0.1, 0.04], [0.22, 0.98, 0.04], 0.013), cone(0.03, 0.1, { x: 0.22, y: 1.03, z: 0.04 }, 6),
        limb([-0.16, 0.38, 0.02], [0.2, 0.42, 0.04], 0.028),
      ],
      gem: [oct(0.045, { y: 0.44, z: 0.205, s: [1, 1.3, 0.5] }), box(0.1, 0.014, 0.03, { y: 0.655, z: 0.07 }, 0.004),
        oct(0.018, { x: -0.1, y: 0.58, z: 0.195 }), oct(0.018, { x: 0.1, y: 0.58, z: 0.195 })],
    }];

    // The Monolith (rook): a hunched stone-and-metal golem with a brazier on its back. It splits open like a gate.
    const half = (s) => ({
      name: s < 0 ? "L" : "R", pivot: [0.24 * s, 0.05, -0.17],
      body: [
        limb([0.13 * s, 0.08, 0], [0.13 * s, 0.32, 0], 0.085, 0.09),
        box(0.22, 0.44, 0.36, { x: 0.105 * s, y: 0.5, z: 0.02 }),
        dark(box(0.2, 0.06, 0.34, { x: 0.105 * s, y: 0.36 }), 0.75),
        ball(0.12, { x: 0.25 * s, y: 0.68, z: 0.02, s: [1, 0.8, 1] }),
        limb([0.27 * s, 0.64, 0.04], [0.3 * s, 0.32, 0.14], 0.075, 0.07),
        limb([0.3 * s, 0.32, 0.14], [0.29 * s, 0.14, 0.16], 0.065, 0.06),
        box(0.15, 0.13, 0.15, { x: 0.29 * s, y: 0.1, z: 0.17 }),
        box(0.11, 0.15, 0.17, { x: 0.06 * s, y: 0.77, z: 0.12 }),            // half of the low, forward head
        ...[0.05, 0.13].map((dz) => box(0.05, 0.05, 0.05, { x: 0.2 * s, y: 0.76, z: dz })), // battlement shoulder
      ],
      gem: [box(0.045, 0.018, 0.02, { x: 0.055 * s, y: 0.8, z: 0.205 }, 0.005), oct(0.03, { x: 0.105 * s, y: 0.55, z: 0.2 })],
    });
    tpl.r = [
      { body: plinth(0.31) },
      half(-1), half(1),
      { name: "brazier", body: [cyl(0.15, 0.1, 0.1, { y: 0.97, z: -0.12 }, 18), ring(0.15, 0.015, { rx: Math.PI / 2, y: 1.02, z: -0.12 }),
        limb([0, 0.8, -0.12], [0, 0.92, -0.12], 0.04)],
        gem: [ico(0.055, { x: -0.04, y: 1.03, z: -0.1 }), ico(0.05, { x: 0.05, y: 1.03, z: -0.14 }), ico(0.045, { y: 1.04, z: -0.06 })] },
    ];

    // The Strider (knight): a clockwork-and-crystal stag.
    const legs = [], joints = [];
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz]) => {
      const x = 0.075 * sx, z = 0.15 * sz;
      legs.push(limb([x, 0.47, z], [x, 0.29, z + 0.03 * sz], 0.03, 0.022), limb([x, 0.29, z + 0.03 * sz], [x, 0.1, z], 0.02, 0.016),
        cyl(0.022, 0.026, 0.03, { x, y: 0.1, z }));
      joints.push(ball(0.026, { x, y: 0.29, z: z + 0.03 * sz }));
    });
    const antler = (s) => [
      limb([0.035 * s, 0.93, 0.29], [0.11 * s, 1.08, 0.24], 0.013, 0.01),
      limb([0.11 * s, 1.08, 0.24], [0.2 * s, 1.16, 0.28], 0.01, 0.006), limb([0.11 * s, 1.08, 0.24], [0.1 * s, 1.2, 0.17], 0.01, 0.006),
      limb([0.07 * s, 1.0, 0.27], [0.15 * s, 1.03, 0.34], 0.008, 0.005),
    ];
    tpl.n = [{
      body: [
        ...plinth(0.29),
        ball(0.13, { y: 0.52, s: [0.9, 0.85, 1.75] }), ...legs,
        ring(0.06, 0.012, { ry: Math.PI / 2, x: 0.112, y: 0.52 }), ring(0.06, 0.012, { ry: Math.PI / 2, x: -0.112, y: 0.52 }),
        limb([0, 0.58, 0.16], [0, 0.84, 0.27], 0.065, 0.045),
        ball(0.065, { y: 0.88, z: 0.32, s: [0.9, 0.85, 1.55], rx: 0.35 }),
        cone(0.025, 0.07, { x: -0.05, y: 0.94, z: 0.28, rz: 0.7 }, 6), cone(0.025, 0.07, { x: 0.05, y: 0.94, z: 0.28, rz: -0.7 }, 6),
        cone(0.03, 0.1, { y: 0.56, z: -0.24, rx: -2.2 }, 8),
      ],
      gem: [...joints, ...antler(-1), ...antler(1), oct(0.05, { y: 0.6, z: 0.17, s: [1, 1.3, 0.8] }),
        ball(0.014, { x: -0.045, y: 0.9, z: 0.37 }), ball(0.014, { x: 0.045, y: 0.9, z: 0.37 })],
    }];

    // The Oracle (bishop): a tall robed figure with a floating astrolabe for a head. It never touches the board.
    tpl.b = [
      {
        name: "float",
        body: [
          cyl(0.11, 0.25, 0.8, { y: 0.47 }, 28),
          ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * Math.PI * 2; return dark(limb([Math.sin(a) * 0.235, 0.09, Math.cos(a) * 0.235], [Math.sin(a) * 0.105, 0.86, Math.cos(a) * 0.105], 0.025, 0.012, 6), 0.82); }),
          ball(0.14, { y: 0.88, s: [1.15, 0.55, 0.95] }), cyl(0.05, 0.07, 0.08, { y: 0.95 }),
          ring(0.12, 0.014, { rx: Math.PI / 2, y: 0.9 }),
          limb([-0.13, 0.82, 0.02], [-0.04, 0.6, 0.12], 0.035, 0.03), limb([0.13, 0.82, 0.02], [0.04, 0.6, 0.12], 0.035, 0.03),
          ball(0.04, { y: 0.6, z: 0.13 }),
        ],
        gem: [ring(0.2, 0.01, { rx: Math.PI / 2, y: 0.02 }), oct(0.03, { y: 0.6, z: 0.17 })],
      },
      { name: "core", pivot: [0, 1.13, 0], gem: [oct(0.055, { y: 1.13 })] },
      { name: "ring1", pivot: [0, 1.13, 0], body: [ring(0.105, 0.011, { y: 1.13 })] },
      { name: "ring2", pivot: [0, 1.13, 0], body: [ring(0.135, 0.01, { rx: Math.PI / 2, y: 1.13 })] },
      { name: "ring3", pivot: [0, 1.13, 0], body: [ring(0.165, 0.008, { ry: Math.PI / 2, y: 1.13 }), ...[0, 1, 2, 3].map((i) => ball(0.014, { y: 1.13 + Math.sin(i * Math.PI / 2) * 0.165, z: Math.cos(i * Math.PI / 2) * 0.165 }))] },
    ];

    // The Archon (queen): a winged warrior-sorceress with a staff topped by a spinning polyhedron.
    const wing = new THREE.Shape();
    [[0, 0], [0.12, 0.08], [0.28, 0.24], [0.4, 0.46], [0.33, 0.4], [0.35, 0.33], [0.25, 0.27], [0.27, 0.19], [0.16, 0.14], [0.17, 0.07], [0.06, 0.03]]
      .forEach(([x, y], i) => (i ? wing.lineTo(x, y) : wing.moveTo(x, y)));
    const wingGeo = () => new THREE.ExtrudeGeometry(wing, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1 });
    tpl.q = [
      {
        body: [
          ...plinth(0.3),
          cyl(0.1, 0.27, 0.78, { y: 0.47 }, 28),
          ...[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2 + 0.3; return dark(limb([Math.sin(a) * 0.26, 0.1, Math.cos(a) * 0.26], [Math.sin(a) * 0.1, 0.84, Math.cos(a) * 0.1], 0.03, 0.012, 6), 0.8); }),
          cyl(0.085, 0.1, 0.26, { y: 0.98 }), ball(0.11, { y: 1.07, s: [1.2, 0.5, 0.9] }),
          cyl(0.035, 0.04, 0.06, { y: 1.13 }), ball(0.072, { y: 1.2 }),
          cyl(0.075, 0.08, 0.05, { y: 1.25 }), ...[0, 1, 2, 3, 4].map((i) => cone(0.016, 0.07, { x: Math.sin(i * 1.26) * 0.07, z: Math.cos(i * 1.26) * 0.07, y: 1.3 }, 6)),
          T(new THREE.CylinderGeometry(0.13, 0.33, 0.95, 24, 1, true, Math.PI / 2, Math.PI), { y: 0.6, z: -0.02 }),
          T(wingGeo(), { rz: 0.15, x: 0.04, y: 0.9, z: -0.12 }), T(wingGeo(), { ry: Math.PI, rz: -0.15, x: -0.04, y: 0.9, z: -0.1 }),
          limb([0.12, 1.05, 0.02], [0.2, 0.75, 0.08], 0.03, 0.026), limb([-0.12, 1.05, 0.02], [-0.12, 0.8, 0.14], 0.03, 0.026),
          limb([0.21, 0.08, 0.08], [0.21, 1.4, 0.08], 0.014), ring(0.03, 0.008, { rx: Math.PI / 2, x: 0.21, y: 1.4, z: 0.08 }),
        ],
        gem: [oct(0.022, { y: 1.29, z: 0.07 }), oct(0.03, { y: 1.0, z: 0.1 })],
      },
      { name: "orb", pivot: [0.21, 1.48, 0.08], gem: [ico(0.065, { x: 0.21, y: 1.48, z: 0.08 })] },
    ];

    // The Sovereign (king): a crowned, armored figure seated on a floating throne, scepter in hand.
    tpl.k = [
      { body: plinth(0.32), gem: [ring(0.22, 0.012, { rx: Math.PI / 2, y: 0.1 })] },
      {
        name: "throne",
        body: [
          box(0.5, 0.2, 0.42, { y: 0.3 }), dark(box(0.44, 0.04, 0.38, { y: 0.19 }), 0.75),
          box(0.5, 0.8, 0.08, { y: 0.72, z: -0.19 }), ...[-0.2, 0, 0.2].map((x) => cone(0.04, 0.14, { x, y: 1.17 + (x ? 0 : 0.05), z: -0.19 }, 6)),
          box(0.07, 0.16, 0.36, { x: -0.24, y: 0.47 }), box(0.07, 0.16, 0.36, { x: 0.24, y: 0.47 }),
          // the seated figure
          box(0.11, 0.09, 0.26, { x: -0.07, y: 0.45, z: 0.06 }), box(0.11, 0.09, 0.26, { x: 0.07, y: 0.45, z: 0.06 }),
          limb([-0.07, 0.44, 0.18], [-0.07, 0.24, 0.21], 0.045, 0.04), limb([0.07, 0.44, 0.18], [0.07, 0.24, 0.21], 0.045, 0.04),
          box(0.09, 0.05, 0.14, { x: -0.07, y: 0.22, z: 0.24 }), box(0.09, 0.05, 0.14, { x: 0.07, y: 0.22, z: 0.24 }),
          box(0.26, 0.34, 0.18, { y: 0.66, z: -0.04 }), dark(box(0.2, 0.18, 0.02, { y: 0.7, z: 0.06 }), 0.8),
          ball(0.08, { x: -0.16, y: 0.8, z: -0.03, s: [1.1, 0.8, 1] }), ball(0.08, { x: 0.16, y: 0.8, z: -0.03, s: [1.1, 0.8, 1] }),
          limb([-0.17, 0.77, -0.02], [-0.22, 0.56, 0.06], 0.04, 0.035), limb([-0.22, 0.56, 0.06], [-0.24, 0.56, 0.18], 0.035),
          limb([0.17, 0.77, -0.02], [0.2, 0.6, 0.1], 0.04, 0.035), limb([0.2, 0.6, 0.1], [0.19, 0.64, 0.2], 0.035),
          cyl(0.04, 0.05, 0.06, { y: 0.86, z: -0.03 }), ball(0.075, { y: 0.94, z: -0.02 }),
          cyl(0.085, 0.08, 0.06, { y: 1.02, z: -0.02 }),
          ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => cone(0.018, 0.08, { x: Math.sin(i * 0.785) * 0.075, z: -0.02 + Math.cos(i * 0.785) * 0.075, y: 1.08 }, 5)),
          limb([0.19, 0.38, 0.2], [0.19, 1.04, 0.2], 0.016), ball(0.03, { x: 0.19, y: 0.64, z: 0.2 }),
        ],
        gem: [ico(0.03, { x: -0.24, y: 0.4, z: 0.12 }), ico(0.03, { x: 0.24, y: 0.4, z: 0.12 }), box(0.1, 0.012, 0.02, { y: 0.945, z: 0.055 }, 0.004)],
      },
      { name: "crown", pivot: [0, 1.03, -0.02], gem: [oct(0.026, { y: 1.03, z: 0.055 }), oct(0.018, { x: -0.06, y: 1.03, z: 0.03 }), oct(0.018, { x: 0.06, y: 1.03, z: 0.03 })] },
      { name: "scepter", pivot: [0.19, 1.08, 0.2], gem: [ico(0.045, { x: 0.19, y: 1.08, z: 0.2 })] },
    ];

    // merge each part into (at most) one body mesh and one gem mesh
    const out = {};
    Object.entries(tpl).forEach(([type, parts]) => {
      out[type] = parts.map((p) => ({
        name: p.name, pivot: p.pivot,
        body: p.body && p.body.length ? this._merge(p.body) : null,
        gem: p.gem && p.gem.length ? this._merge(p.gem) : null,
      }));
      out[type].forEach((p) => {
        if (p.pivot) [p.body, p.gem].forEach((g) => g && g.translate(-p.pivot[0], -p.pivot[1], -p.pivot[2]));
        [p.body, p.gem].forEach((g) => g && g.computeVertexNormals());
      });
    });
    return out;
  };

  P._makeArcanePiece = function (type, color) {
    const group = new THREE.Group();
    const body = new THREE.Group();     // lifted a little when hovered or selected
    const inner = new THREE.Group();    // the piece's own little motions (hover, rearing, bowing)
    group.add(body);
    body.add(inner);
    group.userData.body = body;
    group.userData.inner = inner;
    const bodyMat = this.arcMat[color];
    let gemMat = color === "w" ? this.arcMat.gw : this.arcMat.gb;
    if (type === "k") gemMat = gemMat.clone();       // each king's crown can flare on its own
    const parts = {};
    this._arcTemplates[type].forEach((p) => {
      const holder = new THREE.Group();
      if (p.pivot) holder.position.set(...p.pivot);
      [[p.body, bodyMat], [p.gem, gemMat]].forEach(([g, m]) => {
        if (!g) return;
        const mesh = new THREE.Mesh(g, m);
        mesh.castShadow = true;
        mesh.receiveShadow = m === bodyMat;
        holder.add(mesh);
      });
      inner.add(holder);
      if (p.name) parts[p.name] = holder;
    });
    if (type === "r") {
      const fl = new THREE.Sprite(new THREE.SpriteMaterial({
        map: this._flameTexture(), color: color === "w" ? 0xffb060 : 0xa8e4ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      fl.position.set(0, 0.17, -0.11);
      fl.scale.set(0.2, 0.32, 1);
      parts.brazier.add(fl);
      parts.flame = fl;
    }
    group.userData.parts = parts;
    group.userData.gemMat = gemMat;
    group.userData.seed = Math.random() * 100;

    const H = { p: 0.8, r: 1.05, n: 1.15, b: 1.25, q: 1.45, k: 1.3 }[type];
    if (!this._hitMat) this._hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, H + 0.1, 12), this._hitMat);
    hit.position.y = (H + 0.1) / 2;
    group.add(hit);
    group.rotation.y = color === "w" ? Math.PI : 0;   // each army faces the other
    group.userData.type = type;
    group.userData.color = color;
    return group;
  };

  // ---------------------------------------------------------------- the quicksilver channel
  // Pieces taken from White wait along the left channel, pieces taken from Black along the right.
  P._slotPos = function (c, i) {
    const x = (c === "w" ? -1 : 1) * this.CH;
    const z = (c === "w" ? -1 : 1) * (-3.6 + i * 0.48);
    return { x, z, ry: c === "w" ? Math.PI / 2 : -Math.PI / 2 };
  };

  P._standInChannel = function (p, c) {
    const i = this.banished[c].length;
    this.banished[c].push(p);
    const s = this._slotPos(c, i);
    p.position.set(s.x, this.QS_Y, s.z);
    p.rotation.set(0, s.ry, 0);
    p.scale.setScalar(0.5);
    return s;
  };

  P._rebuildBanished = function (chess) {
    ["w", "b"].forEach((c) => { this.banished[c].forEach((p) => this.scene.remove(p)); this.banished[c] = []; });
    if (!chess.history) return;
    chess.history({ verbose: true }).forEach((m) => {
      if (!m.captured) return;
      const c = m.color === "w" ? "b" : "w";
      const p = this._makePiece(m.captured, c);
      this.scene.add(p);
      this._standInChannel(p, c);
    });
  };

  // ---------------------------------------------------------------- effects
  P._spark = function (color, x, y, z, o = {}) {
    const m = new THREE.SpriteMaterial({
      map: this._glowTexture(), color, transparent: true, depthWrite: false, opacity: o.opacity ?? 1,
      blending: o.mist ? THREE.NormalBlending : THREE.AdditiveBlending,
    });
    const s = new THREE.Sprite(m);
    s.position.set(x, y, z);
    const size = o.size ?? 0.09;
    s.scale.setScalar(size);
    this.scene.add(s);
    this._fx.push({ s, m, v: new THREE.Vector3(o.vx || 0, o.vy || 0, o.vz || 0), life: o.life ?? 0.6, age: 0, size, grow: o.grow ?? 0, op: o.opacity ?? 1, g: o.gravity ?? 0 });
  };

  P._burst = function (c, x, y, z, n = 18, power = 1) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = (0.4 + Math.random() * 1.2) * power;
      if (c === "w") this._spark(0xffb050, x, y + Math.random() * 0.4, z, { vx: Math.cos(a) * sp, vy: 0.6 + Math.random() * 1.6, vz: Math.sin(a) * sp, gravity: 3.5, life: 0.5 + Math.random() * 0.4, size: 0.06 + Math.random() * 0.05 });
      else this._spark(0xdff4ff, x, y + Math.random() * 0.4, z, { mist: true, opacity: 0.4, vx: Math.cos(a) * sp * 0.4, vy: 0.15 + Math.random() * 0.3, vz: Math.sin(a) * sp * 0.4, life: 0.9 + Math.random() * 0.5, size: 0.18, grow: 2.2 });
    }
  };

  P._trail = function (c, x, y, z) {
    if (c === "w") this._spark(0xffa040, x + (Math.random() - 0.5) * 0.1, y, z + (Math.random() - 0.5) * 0.1, { vy: 0.3, life: 0.4, size: 0.05 + Math.random() * 0.04, gravity: 1 });
    else this._spark(0xe8f6ff, x + (Math.random() - 0.5) * 0.2, y, z + (Math.random() - 0.5) * 0.2, { mist: true, opacity: 0.3, vy: 0.12, life: 0.9, size: 0.16, grow: 1.6 });
  };

  // a flat ribbon along a path of [x, z] points (veins of light, beams)
  P._ribbon = function (pts, w, y = 0.012) {
    const pos = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, z1] = pts[i], [x2, z2] = pts[i + 1];
      const len = Math.hypot(x2 - x1, z2 - z1) || 1;
      const nx = (-(z2 - z1) / len) * w / 2, nz = ((x2 - x1) / len) * w / 2;
      pos.push(x1 - nx, y, z1 - nz, x2 - nx, y, z2 - nz, x2 + nx, y, z2 + nz, x1 - nx, y, z1 - nz, x2 + nx, y, z2 + nz, x1 + nx, y, z1 + nz);
      if (i < pts.length - 2) { // a little joint so bends look smooth
        const c = new THREE.CircleGeometry(w / 2, 8).rotateX(-Math.PI / 2).translate(x2, y, z2).toNonIndexed();
        pos.push(...c.attributes.position.array);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return g;
  };

  P._shockwave = function (x, z, color, reach = 5, ms = 900) {
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 64).rotateX(-Math.PI / 2), m);
    ring.position.set(x, 0.02, z);
    ring.renderOrder = 4;
    this.scene.add(ring);
    return this._tween(ms, (t) => {
      const e = 1 - Math.pow(1 - t, 2.4);
      ring.scale.setScalar(0.2 + reach * e);
      m.opacity = 0.85 * (1 - t);
    }).then(() => { this.scene.remove(ring); ring.geometry.dispose(); m.dispose(); });
  };

  P._beam = function (from, to, color) {
    const a = Board3D.sqToXZ(from), b = Board3D.sqToXZ(to);
    const mk = (w, op) => {
      const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
      const mesh = new THREE.Mesh(this._ribbon([[a.x, a.z], [b.x, b.z]], w, 0.015), m);
      mesh.renderOrder = 3;
      this.scene.add(mesh);
      return { mesh, m, op };
    };
    const parts = [mk(0.05, 0.95), mk(0.3, 0.25)];
    return this._tween(700, (t) => parts.forEach((p) => { p.m.opacity = p.op * Math.sin(Math.PI * Math.min(1, t * 1.4)); }))
      .then(() => parts.forEach((p) => { this.scene.remove(p.mesh); p.mesh.geometry.dispose(); p.m.dispose(); }));
  };

  // ---------------------------------------------------------------- selection: glowing tile and veins of light
  P._tileGlowTexture = function () {
    if (this._tileTex) return this._tileTex;
    const cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    const g = cv.getContext("2d");
    const grd = g.createRadialGradient(64, 64, 10, 64, 64, 64);
    grd.addColorStop(0, "rgba(255,255,255,0.55)");
    grd.addColorStop(0.7, "rgba(255,255,255,0.25)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    g.shadowColor = "#fff"; g.shadowBlur = 14;
    g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 5;
    g.strokeRect(10, 10, 108, 108);
    this._tileTex = new THREE.CanvasTexture(cv);
    return this._tileTex;
  };

  const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };

  P._veinPath = function (from, to) {
    let s = hash(from + to) || 1;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const a = Board3D.sqToXZ(from), b = Board3D.sqToXZ(to);
    const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz);
    const nx = -dz / len, nz = dx / len;
    const n = Math.max(3, Math.round(len * 3));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const j = i === 0 || i === n ? 0 : (rnd() - 0.5) * 0.16;
      pts.push([a.x + dx * t + nx * j, a.z + dz * t + nz * j]);
    }
    const branches = [];
    for (let k = 0; k < Math.min(3, n - 1); k++) {
      if (rnd() < 0.45) continue;
      const i = 1 + Math.floor(rnd() * (n - 1));
      const [px, pz] = pts[i];
      const side = rnd() < 0.5 ? -1 : 1, bl = 0.15 + rnd() * 0.2;
      branches.push([[px, pz], [px + (dx / len) * bl * 0.6 + nx * side * bl, pz + (dz / len) * bl * 0.6 + nz * side * bl]]);
    }
    return { pts, branches };
  };

  P._arcaneHighlights = function () {
    this.hl.clear();
    this._last.forEach((sq) => this.hl.add(this._square(sq, this.hlMat.last)));
    if (this._check) this.hl.add(this._square(this._check, this.hlMat.check, this._hlPlane, 0.003));
    if (!this._select) return;
    const piece = this.pieces[this._select];
    const color = colOf(piece ? piece.userData.color : "w");
    if (!this._veinMats || this._veinColor !== color) {
      const mk = (op) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      this._veinMats = { tile: Object.assign(mk(0.9), { map: this._tileGlowTexture() }), core: mk(0.75), glow: mk(0.16), dot: Object.assign(mk(0.9), { map: this._glowTexture() }) };
      this._veinColor = color;
    }
    const M = this._veinMats;
    this.hl.add(this._square(this._select, M.tile, this._hlPlane, 0.005));
    this._legal.forEach(({ to, capture }) => {
      const { pts, branches } = this._veinPath(this._select, to);
      [[pts, 0.035, M.core], [pts, 0.16, M.glow], ...branches.map((b) => [b, 0.022, M.core])].forEach(([p, w, m]) => {
        const mesh = new THREE.Mesh(this._ribbon(p, w, 0.009), m);
        mesh.renderOrder = 2;
        this.hl.add(mesh);
      });
      if (!this._runeGeo) {
        this._runeGeo = new THREE.PlaneGeometry(0.5, 0.5).rotateX(-Math.PI / 2);
        this._capGeo = new THREE.RingGeometry(0.36, 0.44, 48).rotateX(-Math.PI / 2);
      }
      this.hl.add(this._square(to, M.dot, this._runeGeo, 0.011));
      if (capture) this.hl.add(this._square(to, M.core, this._capGeo, 0.012));
    });
  };

  // ---------------------------------------------------------------- moving
  // Dawn-Forged bronze marches in heavy, even steps; Rime-Cast glass glides, trailing mist.
  P._march = function (piece, x, z, ms) {
    const from = piece.position.clone();
    const inner = piece.userData.inner;
    const len = Math.hypot(x - from.x, z - from.z);
    const steps = Math.max(2, Math.round(len * 2.2));
    let lastStep = 0;
    return this._tween(ms, (t) => {
      const e = 0.15 * smooth(t) + 0.85 * t;
      piece.position.x = from.x + (x - from.x) * e;
      piece.position.z = from.z + (z - from.z) * e;
      const ph = steps * Math.PI * e;
      piece.position.y = Math.abs(Math.sin(ph)) * 0.06;
      inner.rotation.z = Math.sin(ph) * 0.06;
      const k = Math.floor(steps * e);
      if (k > lastStep) { lastStep = k; this._spark(0xffb060, piece.position.x, 0.03, piece.position.z, { size: 0.25, life: 0.25, opacity: 0.35 }); }
    }).then(() => {
      inner.rotation.z = 0;
      piece.position.set(x, 0, z);
      this._puff(x, z, 0.5);
      this.shake(0.012, 140);
    });
  };

  P._glide = function (piece, x, z, ms, bank = 0) {
    const from = piece.position.clone();
    const inner = piece.userData.inner;
    return this._tween(ms, (t) => {
      const e = smooth(t);
      piece.position.x = from.x + (x - from.x) * e;
      piece.position.z = from.z + (z - from.z) * e;
      piece.position.y = Math.sin(Math.PI * t) * 0.07;
      inner.rotation.x = Math.sin(Math.PI * t) * bank;
      if (Math.random() < 0.55) this._trail(piece.userData.color, piece.position.x, 0.05, piece.position.z);
    }).then(() => { inner.rotation.x = 0; piece.position.set(x, 0, z); });
  };

  // the Strider leaps, bursts into sparks (or frost-mist), streaks through the air, and re-forms
  P._leap = async function (piece, x, z) {
    const c = piece.userData.color;
    const from = piece.position.clone();
    await this._tween(170, (t) => piece.scale.setScalar(1 - 0.96 * t));
    piece.visible = false;
    this._burst(c, from.x, 0.3, from.z, 16, 0.8);
    const len = Math.hypot(x - from.x, z - from.z);
    const h = 0.7 + len * 0.15;
    await this._tween(260 + len * 45, (t) => {
      const px = from.x + (x - from.x) * t, pz = from.z + (z - from.z) * t, py = 0.35 + Math.sin(Math.PI * t) * h;
      for (let i = 0; i < 3; i++) this._trail(c, px, py + (Math.random() - 0.5) * 0.1, pz);
      if (c === "w") this._spark(0xfff0c0, px, py, pz, { size: 0.22, life: 0.18 });
    });
    piece.position.set(x, 0, z);
    piece.visible = true;
    this._burst(c, x, 0.3, z, 16, 0.8);
    await this._tween(240, (t) => piece.scale.setScalar(0.04 + 0.96 * outBack(t)));
    piece.scale.setScalar(1);
  };

  // how each piece travels to a point
  P._travel = function (piece, x, z, ms, from, to) {
    const { type, color } = piece.userData;
    if (type === "n") return this._leap(piece, x, z);
    if (type === "b" && from && to) this._beam(from, to, colOf(color));
    if (type === "q" || type === "b" || (color === "b" && this.arcanePieces)) return this._glide(piece, x, z, ms, type === "q" ? 0.12 : 0.05);
    return this._march(piece, x, z, ms);
  };

  P._turnTo = function (piece, ry, ms = 200) {
    const r0 = piece.rotation.y;
    let d = ry - r0;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    return this._tween(ms, (t) => { piece.rotation.y = r0 + d * smooth(t); });
  };

  P._arcaneMove = async function (m) {
    this._lastMoveAt = performance.now();
    const piece = this.pieces[m.from];
    if (!piece) return;
    delete this.pieces[m.from];
    let capSq = null;
    if (m.flags.includes("e")) capSq = m.to[0] + m.from[1];
    else if (m.captured) capSq = m.to;
    const victim = capSq ? this.pieces[capSq] : null;
    if (victim) delete this.pieces[capSq];
    piece.userData.square = m.to;
    this.pieces[m.to] = piece;

    const dist = Math.hypot(m.to.charCodeAt(0) - m.from.charCodeAt(0), m.to[1] - m.from[1]);
    const ms = 420 + dist * 90;
    const { x, z } = Board3D.sqToXZ(m.to);
    const castle = m.flags.includes("k") || m.flags.includes("q");

    if (castle) await this._castle(piece, m, ms);
    else if (victim) await this._duel(piece, victim, m, ms);
    else await this._travel(piece, x, z, ms, m.from, m.to);

    if (m.promotion) {
      this._burst(m.color, x, 0.3, z, 30, 1.3);
      this._shockwave(x, z, colOf(m.color), 1.6, 600);
      await this._tween(220, (t) => piece.scale.setScalar(1 - 0.95 * t));
      this.scene.remove(piece);
      const np = this._placeNew(m.to, m.promotion, m.color);
      np.scale.setScalar(0.05);
      await this._tween(380, (t) => np.scale.setScalar(0.05 + 0.95 * outBack(t)));
      np.scale.setScalar(1);
    }
  };

  // Castling: the Monolith splits open like a heavy gate, the Sovereign slips through, and it slams shut.
  P._castle = async function (king, m, ms) {
    const rank = m.from[1];
    const ks = m.flags.includes("k");
    const rf = (ks ? "h" : "a") + rank, rt = (ks ? "f" : "d") + rank;
    const rook = this.pieces[rf];
    if (!rook) return this._travel(king, Board3D.sqToXZ(m.to).x, Board3D.sqToXZ(m.to).z, ms);
    delete this.pieces[rf];
    rook.userData.square = rt;
    this.pieces[rt] = rook;
    const P0 = rook.userData.parts || {};
    const dummy = { rotation: {}, position: {} };
    const L = P0.L || dummy, R = P0.R || dummy, brazier = P0.brazier || dummy;
    await this._tween(320, (t) => {
      const e = smooth(t);
      L.rotation.y = -1.15 * e; R.rotation.y = 1.15 * e;
      brazier.position.y = 0.18 * e;
    });
    const a = Board3D.sqToXZ(rt), k = Board3D.sqToXZ(m.to);
    await Promise.all([this._glide(rook, a.x, a.z, ms), this._glide(king, k.x, k.z, ms * 0.9)]);
    await this._tween(160, (t) => {
      const e = t * t;
      L.rotation.y = -1.15 * (1 - e); R.rotation.y = 1.15 * (1 - e);
      brazier.position.y = 0.18 * (1 - e);
    });
    L.rotation.y = R.rotation.y = brazier.position.y = 0;
    this.shake(0.07, 300);
    this._puff(a.x, a.z, 1.2);
    this._shockwave(a.x, a.z, colOf(rook.userData.color), 1.4, 500);
  };

  // The Strike: the attacker marches up, faces its foe and strikes with weapon or focus.
  // Banishment: the defeated piece freezes, turns translucent, sinks through the stone,
  // and reappears standing in the quicksilver channel.
  P._duel = async function (piece, victim, m, ms) {
    const type = piece.userData.type;
    const ry0 = piece.rotation.y;
    const vx = victim.position.x, vz = victim.position.z;
    const { x: tx, z: tz } = Board3D.sqToXZ(m.to);
    const dx = vx - piece.position.x, dz = vz - piece.position.z;
    const len = Math.hypot(dx, dz) || 1;
    const ux = dx / len, uz = dz / len;
    const gap = type === "r" ? 0.72 : 0.62;
    const sx = vx - ux * gap, sz = vz - uz * gap;

    await this._travel(piece, sx, sz, ms * Math.max(0.4, (len - gap) / len), m.from, null);
    const face = Math.atan2(ux, uz);
    await this._turnTo(piece, face, 180);

    // the victim turns toward its attacker
    this._turnTo(victim, Math.atan2(-ux, -uz), 200);
    await this._strike(piece, victim, () => { if (this.onImpact) this.onImpact(m); });
    const banish = this._banish(victim);

    await wait(250);
    await this._travel(piece, tx, tz, 300, null, null);
    await this._turnTo(piece, ry0, 220);
    await banish;
  };

  P._strike = async function (piece, victim, impact) {
    const { type, color, inner, parts } = { ...piece.userData };
    const c = color;
    const hitAt = { x: victim.position.x, z: victim.position.z };
    const flash = () => {
      impact();
      this._burst(c, hitAt.x, 0.35, hitAt.z, 22, 1);
      this._spark(colOf(c), hitAt.x, 0.45, hitAt.z, { size: 1.1, life: 0.3 });
      this.shake(type === "r" || type === "k" ? 0.06 : 0.035, 220);
    };
    const fwd = (amt) => { inner.position.z = amt; };
    if (type === "b" && parts) {
      // tilt the astrolabe and fire a beam of light
      await this._tween(300, (t) => { parts.ring1.rotation.x = t * 1.2; parts.ring2.rotation.z = t * 1.2; inner.rotation.x = -0.15 * t; });
      const beamMat = new THREE.MeshBasicMaterial({ color: colOf(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      const p0 = piece.position, L = Math.hypot(hitAt.x - p0.x, hitAt.z - p0.z);
      const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, L, 8).rotateX(Math.PI / 2).translate(0, 0, L / 2), beamMat);
      ray.position.set(p0.x, 1.13, p0.z);
      ray.lookAt(hitAt.x, 0.45, hitAt.z);
      this.scene.add(ray);
      flash();
      await this._tween(320, (t) => { beamMat.opacity = 1 - t; });
      this.scene.remove(ray); ray.geometry.dispose(); beamMat.dispose();
      await this._tween(200, (t) => { parts.ring1.rotation.x = 1.2 * (1 - t); parts.ring2.rotation.z = 1.2 * (1 - t); inner.rotation.x = -0.15 * (1 - t); });
      return;
    }
    if (type === "n") {
      // rear up, then come down on the foe
      await this._tween(260, (t) => { inner.rotation.x = -0.55 * smooth(t); inner.position.y = 0.08 * t; });
      await this._tween(140, (t) => { inner.rotation.x = -0.55 + 0.75 * t * t; fwd(0.22 * t); inner.position.y = 0.08 * (1 - t); });
      flash();
      await this._tween(240, (t) => { inner.rotation.x = 0.2 * (1 - t); fwd(0.22 * (1 - t)); });
      return;
    }
    if (type === "q") {
      // a whirling turn, the staff swings round, and the orb lashes out
      const r0 = piece.rotation.y;
      await this._tween(420, (t) => { piece.rotation.y = r0 + Math.PI * 2 * smooth(t); fwd(0.15 * Math.sin(Math.PI * t)); inner.rotation.x = 0.15 * Math.sin(Math.PI * t); });
      piece.rotation.y = r0;
      flash();
      await wait(150);
      return;
    }
    // pawn shield-and-spear thrust, rook double-fist slam, king scepter blow: wind up, then strike
    const wind = { p: -0.1, r: -0.14, k: -0.1 }[type] || -0.1;
    const lean = { p: 0.18, r: 0.35, k: 0.28 }[type] || 0.2;
    const reach = { p: 0.2, r: 0.16, k: 0.12 }[type] || 0.15;
    await this._tween(230, (t) => { const e = smooth(t); fwd(wind * e); inner.rotation.x = -0.12 * e; });
    await this._tween(120, (t) => { fwd(wind + (reach - wind) * t * t); inner.rotation.x = -0.12 + (lean + 0.12) * t * t; });
    flash();
    await this._tween(260, (t) => { const e = smooth(t); fwd(reach * (1 - e)); inner.rotation.x = lean * (1 - e); });
    fwd(0); inner.rotation.x = 0;
  };

  P._banish = async function (victim) {
    const c = victim.userData.color;
    const inner = victim.userData.inner;
    // a translucent copy of each material, just for this piece
    const swapped = [];
    victim.traverse((o) => {
      if (!o.isMesh || o.material === this._hitMat) return;
      const m = o.material.clone();
      m.transparent = true;
      swapped.push([o, o.material, m]);
      o.material = m;
    });
    const base = swapped.map(([, orig]) => orig.opacity);
    // freeze in a pose of defeat
    await this._tween(260, (t) => { inner.rotation.x = -0.32 * smooth(t); inner.rotation.z = 0.12 * smooth(t); });
    await wait(160);
    // turn translucent and sink through the stone
    this._burst(c, victim.position.x, 0.1, victim.position.z, 10, 0.6);
    await this._tween(800, (t) => {
      swapped.forEach(([, , m], i) => { m.opacity = base[i] * (1 - 0.72 * Math.min(1, t * 1.6)); });
      victim.position.y = -1.25 * t * t;
    });
    // reappear, standing silently in the quicksilver
    inner.rotation.set(0, 0, 0);
    const s = this._standInChannel(victim, c);
    victim.position.y = this.QS_Y - 0.55;
    await this._tween(650, (t) => {
      const e = smooth(t);
      victim.position.y = this.QS_Y - 0.55 * (1 - e);
      swapped.forEach(([, , m], i) => { m.opacity = base[i] * (0.28 + 0.72 * e); });
      if (Math.random() < 0.3) this._spark(0xe6ecf5, s.x + (Math.random() - 0.5) * 0.3, this.QS_Y + 0.02, s.z + (Math.random() - 0.5) * 0.3, { size: 0.12, life: 0.4, opacity: 0.6 });
    });
    victim.position.y = this.QS_Y;
    swapped.forEach(([o, orig, m]) => { o.material = orig; m.dispose(); });
  };

  // ---------------------------------------------------------------- check, mate, reset
  // In check, the Sovereign's crown flares red and it slams its scepter, sending a shockwave across the board.
  P._sovereignWrath = async function (sq) {
    const king = this.pieces[sq];
    if (!king || king.userData.type !== "k") return;
    const gm = king.userData.gemMat || { color: new THREE.Color(), emissive: new THREE.Color(), emissiveIntensity: 1 };
    const inner = king.userData.inner;
    gm.color.setHex(0xff6a5a);
    gm.emissive.setHex(0xff2010);
    const { x, z } = Board3D.sqToXZ(sq);
    await this._tween(220, (t) => { inner.rotation.x = 0.22 * smooth(t); gm.emissiveIntensity = 1 + 2.5 * t; });
    this._shockwave(x, z, 0xff3a2a, 7, 1100);
    this.shake(0.07, 320);
    this._puff(x, z, 1.4);
    await this._tween(320, (t) => { inner.rotation.x = 0.22 * (1 - smooth(t)); gm.emissiveIntensity = 3.5 - 1.5 * t; });
  };

  P._crownCalm = function (sq) {
    const king = Object.values(this.pieces).find((p) => p.userData.type === "k" && p.userData.gemMat && p.userData.gemMat.emissive.getHex() === 0xff2010);
    if (!king) return;
    const base = king.userData.color === "w" ? this.arcMat.gw : this.arcMat.gb;
    const gm = king.userData.gemMat;
    gm.color.copy(base.color); gm.emissive.copy(base.emissive); gm.emissiveIntensity = base.emissiveIntensity;
  };

  // When checkmated, the Sovereign bows its head and its scepter goes dark.
  P.kingFalls = function (sq) {
    const king = this.pieces[sq];
    if (!this.arcane || !king) return;
    const gm = king.userData.gemMat || { color: new THREE.Color(), emissiveIntensity: 1 };
    const inner = king.userData.inner;
    const i0 = gm.emissiveIntensity;
    this._tween(1400, (t) => {
      const e = smooth(t);
      inner.rotation.x = 0.3 * e;
      gm.emissiveIntensity = i0 * (1 - e) + 0.05 * e;
    }).then(() => { gm.color.setHex(0x3a3a40); });
  };

  // A reckless move draws silent protest: the Wardens turn to look back at you and shake their shields.
  P._wardensProtest = function (color) {
    if (!color) return;
    const cam = this.camera.position;
    Object.values(this.pieces).forEach((p, i) => {
      if (p.userData.type !== "p" || p.userData.color !== color) return;
      const inner = p.userData.inner;
      const want = Math.atan2(cam.x - p.position.x, cam.z - p.position.z) - p.rotation.y;
      const d = Math.atan2(Math.sin(want), Math.cos(want)) * 0.7;
      wait(i * 40).then(() => this._tween(1600, (t) => {
        const turn = Math.sin(Math.PI * Math.min(1, t * 1.15));
        inner.rotation.y = d * turn;
        inner.rotation.z = Math.sin(t * Math.PI * 10) * 0.07 * turn;
      })).then(() => { inner.rotation.y = 0; inner.rotation.z = 0; });
    });
  };

  // At the start of a game, every banished piece rises out of the quicksilver, all march back
  // to their starting ranks in unison, and bow once to the opposing army.
  P.marchHome = async function () {
    if (!this.arcane) return;
    const home = { w: {}, b: {} };
    const files = "abcdefgh";
    const back = "rnbqkbnr";
    for (let f = 0; f < 8; f++) {
      [["w", 1, 2], ["b", 8, 7]].forEach(([c, r1, r2]) => {
        (home[c][back[f]] = home[c][back[f]] || []).push(files[f] + r1);
        (home[c].p = home[c].p || []).push(files[f] + r2);
      });
    }
    const everyone = [...Object.values(this.pieces), ...this.banished.w, ...this.banished.b];
    const jobs = [];
    const placed = {};
    everyone.forEach((p) => {
      const { type, color } = p.userData;
      const free = (home[color][type] || []).filter((sq) => !placed[sq]);
      if (!free.length) {   // an extra promoted piece simply fades away
        jobs.push(this._tween(500, (t) => p.scale.setScalar(Math.max(0.01, (p.scale.x) * (1 - t)))).then(() => this.scene.remove(p)));
        return;
      }
      const best = free.reduce((a, sq) => {
        const A = Board3D.sqToXZ(a), B = Board3D.sqToXZ(sq);
        return Math.hypot(B.x - p.position.x, B.z - p.position.z) < Math.hypot(A.x - p.position.x, A.z - p.position.z) ? sq : a;
      });
      placed[best] = p;
      const to = Board3D.sqToXZ(best);
      const from = p.position.clone(), s0 = p.scale.x;
      const r0 = p.rotation.y, r1 = color === "w" ? Math.PI : 0;
      const dr = Math.atan2(Math.sin(r1 - r0), Math.cos(r1 - r0));
      const inChannel = s0 < 0.9;
      jobs.push((async () => {
        if (inChannel) await this._tween(500, (t) => { p.position.y = from.y + 0.25 * smooth(t); p.scale.setScalar(s0 + (1 - s0) * smooth(t)); });
        const y0 = p.position.y;
        await this._tween(1200, (t) => {
          const e = smooth(t);
          p.position.x = from.x + (to.x - from.x) * e;
          p.position.z = from.z + (to.z - from.z) * e;
          p.position.y = y0 * (1 - e) + Math.abs(Math.sin(e * Math.PI * 4)) * 0.04;
          p.rotation.y = r0 + dr * e;
        });
        p.position.set(to.x, 0, to.z);
        p.rotation.set(0, r1, 0);
        p.scale.setScalar(1);
      })());
    });
    await Promise.all(jobs);
    // one bow, together
    const all = Object.values(placed);
    await this._tween(700, (t) => {
      const b = Math.sin(Math.PI * t) * 0.3;
      all.forEach((p) => { p.userData.inner.rotation.x = b; });
    });
    all.forEach((p) => { p.userData.inner.rotation.x = 0; });
    // leave them standing in place: setPosition will swap in fresh pieces on the very same squares
  };

  // ---------------------------------------------------------------- every frame
  P._arcaneFrame = function (now, dt) {
    const T = now / 1000;
    // effects
    for (let i = this._fx.length - 1; i >= 0; i--) {
      const f = this._fx[i];
      f.age += dt;
      const k = f.age / f.life;
      if (k >= 1) { this.scene.remove(f.s); f.m.dispose(); this._fx.splice(i, 1); continue; }
      f.v.y -= f.g * dt;
      f.s.position.addScaledVector(f.v, dt);
      f.s.scale.setScalar(f.size * (1 + f.grow * k));
      f.m.opacity = f.op * (1 - k);
    }
    if (this._domeMat) this._domeMat.uniforms.uTime.value = T;
    if (this.mat.quick) this.mat.quick.emissiveIntensity = 0.55 + 0.25 * Math.sin(T * 1.7) * this._domeMat.uniforms.uStrength.value;
    if (this.quick) this.quick.children.forEach((m, i) => { m.position.y = Math.sin(T * 2.3 + i) * 0.004; });
    if (this._veinMats) {
      const p = 0.5 + 0.5 * Math.sin(T * 3.2);
      this._veinMats.core.opacity = 0.55 + 0.35 * p;
      this._veinMats.glow.opacity = 0.1 + 0.1 * p;
      this._veinMats.tile.opacity = 0.7 + 0.25 * p;
    }
    // the pieces' own life
    const impatient = now - this._lastMoveAt > 9000 && this.canDrag;
    const mine = this.orientation;
    const beat = Math.pow(Math.max(0, Math.sin(T * 7.5)), 8) + 0.6 * Math.pow(Math.max(0, Math.sin(T * 7.5 - 0.9)), 8);
    for (const sq in this.pieces) {
      const p = this.pieces[sq];
      const { type, color, parts, inner, seed, gemMat } = p.userData;
      if (!parts) continue;
      const agitated = impatient && color === mine;
      if (type === "b") {
        const sp = agitated ? 3.5 : 1;
        parts.ring1.rotation.y += dt * 0.9 * sp;
        parts.ring2.rotation.x += dt * 0.7 * sp;
        parts.ring3.rotation.z += dt * 0.5 * sp;
        parts.core.rotation.y += dt * 1.5 * sp;
        parts.float.position.y = 0.035 + Math.sin(T * 1.6 + seed) * 0.012;
        parts.core.position.y = 1.13 + Math.sin(T * 2 + seed) * 0.01;
      } else if (type === "q") {
        parts.orb.rotation.y += dt * 1.6;
        parts.orb.rotation.x += dt * 0.6;
      } else if (type === "k") {
        parts.throne.position.y = Math.sin(T * 1.3 + seed) * 0.012;
        parts.crown.position.y = 1.03 + parts.throne.position.y;
        parts.scepter.position.y = 1.08 + parts.throne.position.y;
        if (gemMat.emissive.getHex() !== 0xff2010 && gemMat.color.getHex() !== 0x3a3a40) {
          gemMat.emissiveIntensity = 0.9 + 0.9 * beat;
          parts.scepter.scale.setScalar(1 + 0.15 * beat);
        }
      } else if (type === "r") {
        const f = parts.flame;
        const k = 1 + 0.12 * Math.sin(T * 11 + seed) + 0.06 * Math.sin(T * 27 + seed * 3);
        f.scale.set(0.2 * (2 - k), 0.32 * k, 1);
      } else if (type === "n" && agitated) {
        // pawing at the moonstone
        const ph = (T + seed) % 2.4;
        inner.rotation.x = ph < 0.5 ? -Math.sin((ph / 0.5) * Math.PI) * 0.14 : 0;
        p.userData.pawing = true;
      } else if (type === "n" && p.userData.pawing) {
        inner.rotation.x = 0;
        p.userData.pawing = false;
      }
    }
  };
})();
