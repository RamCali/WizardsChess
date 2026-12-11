// Wizards Chess — the 3D board.
// Builds the scene (chamber, board, pieces, lights), handles clicks on squares,
// and animates moves smoothly. Chess rules live elsewhere (chess.js + game.js).

class Board3D {
  constructor(container) {
    this.container = container;
    this.pieces = {};          // square -> piece group
    this.tweens = [];          // running animations
    this.debris = [];          // flying stone chunks from smashed pieces
    this.onSquareClick = null; // set by game.js
    this.orientation = "w";

    this._initRenderer();
    this._initScene();
    this._initLights();
    this._initEnvironment();
    this._buildMaterials();
    this._buildChamber();
    this._buildBoard();
    this._buildPieceTemplates();
    this._initHighlights();
    this._initInput();
    this.setGraphics("simple");

    window.addEventListener("resize", () => this._resize());
    this._resize();
    this._clock = performance.now();
    requestAnimationFrame((t) => this._loop(t));
  }

  // ---------------------------------------------------------------- setup
  _initRenderer() {
    const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    r.outputEncoding = THREE.sRGBEncoding;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 0.78;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(r.domElement);
    this.renderer = r;
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0c0a13);
    this.scene.fog = new THREE.Fog(0x0c0a13, 16, 38);

    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120);
    this.camera.position.set(0, 10.5, 10);

    const c = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    c.target.set(0, 0, 0.3);
    c.enableDamping = true;
    c.dampingFactor = 0.08;
    c.enablePan = false;
    c.minDistance = 8;
    c.maxDistance = 19;
    c.minPolarAngle = 0.45;        // not straight down
    c.maxPolarAngle = 0.95;        // not too flat
    c.rotateSpeed = 0.6;
    c.zoomSpeed = 0.7;
    c.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: null, RIGHT: null };
    c.enableZoom = false;          // fixed, comfortable distance: no zooming in or out
    this.controls = c;
  }

  _initLights() {
    const s = this.scene;
    this.hemi = new THREE.HemisphereLight(0x7a7ea8, 0x120c18, 0.2);
    s.add(this.hemi);

    // main light from high above, casting soft shadows
    const key = new THREE.DirectionalLight(0xf4ebe0, 1.3);
    key.position.set(5, 13, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(4096, 4096);
    const sc = key.shadow.camera;
    sc.left = -10; sc.right = 10; sc.top = 9; sc.bottom = -9; sc.near = 1; sc.far = 45;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    key.shadow.radius = 4;
    s.add(key);
    this.keyLight = key;

    // cool rim light from behind for nice edges
    const rim = new THREE.DirectionalLight(0x8a90c0, 0.4);
    rim.position.set(-4, 7, -11);
    s.add(rim);
    this.rimLight = rim;

    // a warm pool of light on the board, so the room falls off into shadow around it
    const pool = new THREE.SpotLight(0xffe2b8, 0.7, 40, 0.62, 0.75, 1.2);
    pool.position.set(0, 16, 1);
    pool.target.position.set(0, 0, 0);
    s.add(pool, pool.target);
    this.poolLight = pool;
  }

  _initEnvironment() {
    // A tiny "room" rendered into an environment map: gives the polished pieces reflections.
    const env = new THREE.Scene();
    const room = new THREE.Mesh(
      new THREE.BoxGeometry(30, 16, 30),
      new THREE.MeshBasicMaterial({ color: 0x0d0a14, side: THREE.BackSide })
    );
    env.add(room);
    const glow = (color, x, y, z, w, h, ry = 0) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
      m.position.set(x, y, z);
      m.rotation.y = ry;
      env.add(m);
    };
    glow(0x6a6670, 0, 7.5, 0, 12, 12);                 // soft light above
    env.children[env.children.length - 1].rotation.x = Math.PI / 2;
    glow(0x8a5028, -14.5, 3, 0, 6, 5, Math.PI / 2);    // warm torch side
    glow(0x8a5028, 14.5, 3, 0, 6, 5, -Math.PI / 2);
    glow(0x2c346e, 0, 4, -14.5, 10, 5);                // cool archway light

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envMap = pmrem.fromScene(env, 0.04).texture;
    this.scene.environment = this.envMap;
    pmrem.dispose();
  }

  // ---------------------------------------------------------------- materials
  _marbleTexture(base, vein, seed, veinAlpha = 0.18) {
    const size = 512;
    const cv = document.createElement("canvas");
    cv.width = cv.height = size;
    const g = cv.getContext("2d");
    g.fillStyle = base;
    g.fillRect(0, 0, size, size);
    let s = seed;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    // soft cloudy blotches
    for (let i = 0; i < 60; i++) {
      const x = rnd() * size, y = rnd() * size, r = 30 + rnd() * 90;
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, `rgba(${rnd() > 0.5 ? "255,255,255" : "0,0,0"},0.05)`);
      grd.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, size, size);
    }
    // veins
    g.strokeStyle = vein;
    for (let i = 0; i < 9; i++) {
      g.globalAlpha = veinAlpha * (0.4 + rnd());
      g.lineWidth = 0.6 + rnd() * 1.8;
      g.beginPath();
      let x = rnd() * size, y = rnd() * size;
      g.moveTo(x, y);
      for (let k = 0; k < 6; k++) {
        const nx = x + (rnd() - 0.3) * 160, ny = y + (rnd() - 0.5) * 160;
        g.quadraticCurveTo(x + (rnd() - 0.5) * 120, y + (rnd() - 0.5) * 120, nx, ny);
        x = nx; y = ny;
      }
      g.stroke();
    }
    g.globalAlpha = 1;
    const t = new THREE.CanvasTexture(cv);
    t.encoding = THREE.sRGBEncoding;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  // Bump texture with chisel and turning marks so pieces look carved by hand.
  _carveTexture(seed) {
    const size = 512;
    const cv = document.createElement("canvas");
    cv.width = cv.height = size;
    const g = cv.getContext("2d");
    let s = seed;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    g.fillStyle = "#808080";
    g.fillRect(0, 0, size, size);
    // turning rings around the piece (UV v runs up the piece)
    for (let i = 0; i < 140; i++) {
      const y = rnd() * size;
      g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${0.04 + rnd() * 0.08})` : `rgba(0,0,0,${0.04 + rnd() * 0.08})`;
      g.fillRect(0, y, size, 0.6 + rnd() * 2.2);
    }
    // little chisel facets
    for (let i = 0; i < 900; i++) {
      const x = rnd() * size, y = rnd() * size, w = 3 + rnd() * 10, h = 1 + rnd() * 3;
      g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${rnd() * 0.07})` : `rgba(0,0,0,${rnd() * 0.07})`;
      g.save();
      g.translate(x, y);
      g.rotate((rnd() - 0.5) * 0.8);
      g.fillRect(-w / 2, -h / 2, w, h);
      g.restore();
    }
    // fine stone grain
    const img = g.getImageData(0, 0, size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (rnd() - 0.5) * 18;
      img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
    }
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 1);
    return t;
  }

  _woodTexture(seed) {
    const w = 1024, h = 1024;
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const g = cv.getContext("2d");
    let s = seed;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const plankH = h / 6;
    for (let p = 0; p < 6; p++) {
      // each plank a slightly different walnut tone
      const tone = 0.85 + rnd() * 0.3;
      g.fillStyle = `rgb(${Math.round(92 * tone)},${Math.round(55 * tone)},${Math.round(32 * tone)})`;
      g.fillRect(0, p * plankH, w, plankH);
      // grain lines
      for (let i = 0; i < 46; i++) {
        const y0 = p * plankH + rnd() * plankH;
        g.strokeStyle = rnd() > 0.5 ? "rgba(40,20,8,0.35)" : "rgba(160,110,70,0.18)";
        g.lineWidth = 0.6 + rnd() * 2.2;
        g.beginPath();
        const amp = 2 + rnd() * 6, freq = 0.004 + rnd() * 0.01, ph = rnd() * 6;
        for (let x = 0; x <= w; x += 8) {
          const y = y0 + Math.sin(x * freq + ph) * amp + Math.sin(x * 0.03 + ph) * 0.8;
          x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
        }
        g.stroke();
      }
      // a knot now and then
      if (rnd() > 0.5) {
        const kx = rnd() * w, ky = p * plankH + plankH * (0.3 + rnd() * 0.4);
        for (let r = 18; r > 2; r -= 3) {
          g.strokeStyle = "rgba(35,18,6,0.35)";
          g.lineWidth = 1.2;
          g.beginPath();
          g.ellipse(kx, ky, r * 2.2, r * 0.8, 0, 0, Math.PI * 2);
          g.stroke();
        }
      }
      // gap between planks
      g.fillStyle = "rgba(20,10,4,0.8)";
      g.fillRect(0, p * plankH, w, 3);
    }
    const t = new THREE.CanvasTexture(cv);
    t.encoding = THREE.sRGBEncoding;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  _buildMaterials() {
    this.mat = {
      // hand-carved stone with a soft satin finish (not glossy)
      white: new THREE.MeshStandardMaterial({
        color: 0xb8b0a0, roughness: 0.65, metalness: 0,
        map: this._marbleTexture("#ffffff", "#a39a8a", 7, 0.2), envMapIntensity: 0.35,
        bumpMap: this._carveTexture(3), bumpScale: 0.024, vertexColors: true,
      }),
      black: new THREE.MeshStandardMaterial({
        color: 0x0f0d13, roughness: 0.5, metalness: 0,
        map: this._marbleTexture("#ffffff", "#8a8498", 21, 0.3), envMapIntensity: 0.35,
        bumpMap: this._carveTexture(8), bumpScale: 0.024, vertexColors: true,
      }),
      light: new THREE.MeshPhysicalMaterial({
        map: this._marbleTexture("#d9d1c0", "#9e9583", 3), color: 0xc8c2b6, roughness: 0.36, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 0.6,
      }),
      dark: new THREE.MeshPhysicalMaterial({
        map: this._marbleTexture("#3a3546", "#221e2c", 11, 0.35), roughness: 0.3, clearcoat: 0.45, clearcoatRoughness: 0.25,
      }),
      frame: new THREE.MeshPhysicalMaterial({
        map: this._marbleTexture("#2b2436", "#3d3450", 17, 0.4), roughness: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.35, envMapIntensity: 0.45,
      }),
      stone: new THREE.MeshStandardMaterial({
        map: this._marbleTexture("#2a2532", "#1c1823", 31, 0.5), roughness: 0.95, envMapIntensity: 0.25,
      }),
      floor: new THREE.MeshStandardMaterial({
        map: this._marbleTexture("#1c1824", "#2a2434", 41, 0.4), roughness: 0.92, metalness: 0, envMapIntensity: 0.15,
      }),
    };
    this.mat.floor.map.repeat.set(8, 8);
    // matte walnut table (no reflections)
    this.mat.wood = new THREE.MeshPhysicalMaterial({
      map: this._woodTexture(5), roughness: 0.9, envMapIntensity: 0, // matte: no reflections
    });
    this.mat.woodEdge = new THREE.MeshPhysicalMaterial({
      map: this._woodTexture(9), color: 0xb08a70, roughness: 0.9, envMapIntensity: 0,
    });
  }

  // ---------------------------------------------------------------- room
  _buildChamber() {
    const s = this.scene;
    this.TABLE_Y = -0.38;              // top of the table = bottom of the board
    this.FLOOR_Y = -5.6;
    this._buildTable();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), this.mat.floor);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = this.FLOOR_Y;
    floor.receiveShadow = true;
    s.add(floor);

    // stone pillars with magic torches around the board
    const pillarGeo = new THREE.CylinderGeometry(0.55, 0.65, 20, 24);
    const capGeo = new THREE.BoxGeometry(1.6, 0.4, 1.6);
    const spots = [[-9, -8], [9, -8], [-11, 4], [11, 4]];
    this.torches = [];
    spots.forEach(([x, z]) => {
      const p = new THREE.Mesh(pillarGeo, this.mat.stone);
      p.position.set(x, this.FLOOR_Y + 10, z);
      p.castShadow = false;
      p.receiveShadow = true;
      s.add(p);
      const base = new THREE.Mesh(capGeo, this.mat.stone);
      base.position.set(x, this.FLOOR_Y + 0.2, z);
      s.add(base);

      // torch: warm light + glowing flame
      const light = new THREE.PointLight(0xe8995a, 0.8, 22, 2);
      light.position.set(x * 0.92, 3.4, z * 0.92); // torch sits on the inner face of the pillar
      s.add(light);
      this.torches.push(light);
      this.fire(light.position.x, light.position.y - 0.25, light.position.z, 1.6);
    });

    // distant glowing archway
    const arch = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this._glowTexture(), color: 0x6f7cff, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    arch.scale.set(14, 10, 1);
    arch.position.set(0, 4, -22);
    s.add(arch);
    this.arch = arch;

    // little glowing embers drifting up through the chamber
    const N = 90;
    const pos = new Float32Array(N * 3);
    this._emberSeed = [];
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2, r = 8.5 + Math.random() * 9;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = -4 + Math.random() * 12;
      pos[i * 3 + 2] = Math.sin(a) * r - 2;
      this._emberSeed.push({ speed: 0.15 + Math.random() * 0.35, sway: Math.random() * Math.PI * 2 });
    }
    const eg = new THREE.BufferGeometry();
    eg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.embers = new THREE.Points(eg, new THREE.PointsMaterial({
      map: this._glowTexture(), color: 0xffa860, size: 0.22, transparent: true, opacity: 0.75,
      depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    s.add(this.embers);
  }

  // A big wooden table the board rests on.
  _buildTable() {
    const s = this.scene;
    const W = 17, D = 12.5, T = 0.55, top = this.TABLE_Y;

    const slabGeo = new THREE.BoxGeometry(W, T, D);
    // wood grain runs along the long side
    const uv = slabGeo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.6, uv.getY(i) * 1.2);
    const slab = new THREE.Mesh(slabGeo, [this.mat.woodEdge, this.mat.woodEdge, this.mat.wood, this.mat.woodEdge, this.mat.woodEdge, this.mat.woodEdge]);
    slab.position.y = top - T / 2;
    slab.receiveShadow = true;
    slab.castShadow = true;
    s.add(slab);

    // rounded lip along the edge
    const lipMat = this.mat.woodEdge;
    [[0, D / 2, W, 0], [0, -D / 2, W, 0], [W / 2, 0, D, Math.PI / 2], [-W / 2, 0, D, Math.PI / 2]].forEach(([x, z, len, ry]) => {
      const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, len, 16), lipMat);
      lip.rotation.z = Math.PI / 2;
      lip.rotation.y = ry;
      lip.position.set(x, top - 0.12, z);
      s.add(lip);
    });

    // apron under the top + four turned legs
    const apron = new THREE.Mesh(new THREE.BoxGeometry(W - 1.4, 0.7, D - 1.4), this.mat.woodEdge);
    apron.position.y = top - T - 0.35;
    s.add(apron);
    const legH = top - T - this.FLOOR_Y;
    const legPts = [[0, 0], [0.42, 0], [0.42, 0.3], [0.3, 0.5], [0.34, 1.2], [0.26, 2.4], [0.36, 3.2], [0.3, 3.6], [0.4, legH - 0.6], [0.45, legH], [0, legH]]
      .map(([r, y]) => new THREE.Vector2(r, y));
    const legGeo = new THREE.LatheGeometry(legPts, 32);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const leg = new THREE.Mesh(legGeo, this.mat.woodEdge);
      leg.position.set(sx * (W / 2 - 1.0), this.FLOOR_Y, sz * (D / 2 - 1.0));
      leg.castShadow = true;
      s.add(leg);
    });
  }

  // A painted flame: white-hot core, yellow, orange, then red tips fading out.
  _flameTexture() {
    if (this._flameTex) return this._flameTex;
    const W = 128, H = 256;
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    const tongue = (cx, w, top, color, blur) => {
      g.save();
      g.filter = `blur(${blur}px)`;
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(cx, top);
      g.bezierCurveTo(cx + w * 0.25, top + H * 0.25, cx + w, H * 0.55, cx + w * 0.7, H * 0.8);
      g.bezierCurveTo(cx + w * 0.4, H * 0.95, cx - w * 0.4, H * 0.95, cx - w * 0.7, H * 0.8);
      g.bezierCurveTo(cx - w, H * 0.55, cx - w * 0.25, top + H * 0.25, cx, top);
      g.fill();
      g.restore();
    };
    tongue(64, 50, 10, "rgba(200,40,10,0.55)", 8);     // red outer flame
    tongue(60, 44, 30, "rgba(255,110,20,0.85)", 6);    // orange
    tongue(66, 30, 70, "rgba(255,190,60,0.95)", 5);    // yellow
    tongue(64, 16, 130, "rgba(255,245,200,1)", 4);     // hot core
    this._flameTex = new THREE.CanvasTexture(cv);
    this._flameTex.encoding = THREE.sRGBEncoding;
    return this._flameTex;
  }

  // A small fire: the flame, a soft orange glow around it. size 1 = candle-sized.
  fire(x, y, z, size = 1) {
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this._flameTexture(), transparent: true, depthWrite: false, toneMapped: false,
    }));
    flame.center.set(0.5, 0.1);               // grows up from its base
    flame.scale.set(0.22 * size, 0.44 * size, 1);
    flame.position.set(x, y, z);
    this.scene.add(flame);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this._glowTexture(), color: 0xff7a26, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    halo.scale.set(1.1 * size, 1.1 * size, 1);
    halo.position.set(x, y + 0.16 * size, z);
    this.scene.add(halo);
    (this.flames = this.flames || []).push({ flame, halo, size, seed: Math.random() * 10 });
    return flame;
  }

  _glowTexture() {
    if (this._glowTex) return this._glowTex;
    const cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    const g = cv.getContext("2d");
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.25, "rgba(255,255,255,0.45)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    this._glowTex = new THREE.CanvasTexture(cv);
    return this._glowTex;
  }

  // ---------------------------------------------------------------- board
  static get BADGES() {
    return {
      brilliant:  { icon: "!!", color: "#26c2a3", label: "brilliant" },
      great:      { icon: "!",  color: "#749bbf", label: "a great move" },
      best:       { icon: "★",  color: "#81b64c", label: "best", draw: "star" },
      excellent:  { icon: "👍", color: "#6aa33e", label: "excellent", draw: "thumb" },
      good:       { icon: "✓",  color: "#95af8a", label: "good", draw: "check" },
      book:       { icon: "B",  color: "#a88865", label: "a book move", draw: "book" },
      inaccuracy: { icon: "?!", color: "#f7c045", label: "an inaccuracy" },
      mistake:    { icon: "?",  color: "#ffa459", label: "a mistake" },
      miss:       { icon: "✕",  color: "#ff7769", label: "a miss", draw: "x" },
      blunder:    { icon: "??", color: "#fa412d", label: "a blunder" },
    };
  }

  static sqToXZ(sq) {
    const f = sq.charCodeAt(0) - 97;     // a..h -> 0..7
    const r = Number(sq[1]) - 1;         // 1..8 -> 0..7
    return { x: f - 3.5, z: 3.5 - r };
  }

  _buildBoard() {
    const s = this.scene;
    this.squareMeshes = [];
    const geo = new THREE.BoxGeometry(1, 0.12, 1);
    for (let f = 0; f < 8; f++) {
      for (let r = 0; r < 8; r++) {
        const isLight = (f + r) % 2 === 1;
        const m = isLight ? this.mat.light : this.mat.dark;
        const mesh = new THREE.Mesh(geo, m);
        const sq = String.fromCharCode(97 + f) + (r + 1);
        const { x, z } = Board3D.sqToXZ(sq);
        mesh.position.set(x, -0.06, z);
        mesh.receiveShadow = true;
        mesh.userData.square = sq;
        s.add(mesh);
        this.squareMeshes.push(mesh);
      }
    }
    // give each square a different slice of the marble texture
    this.squareMeshes.forEach((mesh, i) => {
      mesh.geometry = geo.clone();
      const uv = mesh.geometry.attributes.uv;
      const ox = ((i * 37) % 8) / 8, oy = ((i * 53) % 8) / 8;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 0.25 + ox, uv.getY(k) * 0.25 + oy);
      uv.needsUpdate = true;
    });

    // frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.36, 9.5), this.mat.frame);
    frame.position.y = -0.2;
    frame.receiveShadow = true;
    frame.castShadow = true;
    s.add(frame);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(8.16, 0.04, 8.16), new THREE.MeshStandardMaterial({ color: 0x0e0b14, roughness: 0.6 }));
    lip.position.y = -0.03;
    s.add(lip);

    // a thin brass inlay around the squares, and a softly raised bevel on the frame
    this.mat.brass = new THREE.MeshStandardMaterial({ color: 0xc9a25a, metalness: 0.85, roughness: 0.35 });
    [[0, 4.11, 8.3, 0.06], [0, -4.11, 8.3, 0.06], [4.11, 0, 0.06, 8.3], [-4.11, 0, 0.06, 8.3]].forEach(([x, z, w, d]) => {
      const t = new THREE.Mesh(new THREE.BoxGeometry(w, 0.025, d), this.mat.brass);
      t.position.set(x, -0.005, z);
      s.add(t);
    });
    [[0, 4.72, 9.5, 0.06], [0, -4.72, 9.5, 0.06], [4.72, 0, 0.06, 9.5], [-4.72, 0, 0.06, 9.5]].forEach(([x, z, w, d]) => {
      const t = new THREE.Mesh(new THREE.BoxGeometry(w, 0.38, d), this.mat.brass);
      t.position.set(x, -0.2, z);
      s.add(t);
    });

    // coordinates (a-h, 1-8) painted on the frame
    const cv = document.createElement("canvas");
    cv.width = cv.height = 2048;
    const g = cv.getContext("2d");
    const px = 2048 / 9.5;
    g.fillStyle = "rgba(225,215,255,0.75)";
    g.font = `600 ${Math.round(px * 0.32)}px Inter, system-ui, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (let i = 0; i < 8; i++) {
      const c = 1024 + (i - 3.5) * px;
      const edge = 1024 + 4.38 * px;
      g.fillText(String.fromCharCode(97 + i), c, edge);
      g.fillText(String(8 - i), 1024 - 4.38 * px, c);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    const labels = new THREE.Mesh(
      new THREE.PlaneGeometry(9.5, 9.5),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
    );
    labels.rotation.x = -Math.PI / 2;
    labels.position.y = -0.015;
    s.add(labels);
    this.coordLabels = labels;
  }

  // ---------------------------------------------------------------- pieces
  _lathe(base, body, smooth = true, opts = {}) {
    let pts = base.map(([r, y]) => new THREE.Vector2(r, y));
    if (body.length) {
      if (smooth) {
        const ctrl = [base[base.length - 1], ...body].map(([r, y]) => new THREE.Vector3(r, y, 0));
        const curve = new THREE.CatmullRomCurve3(ctrl, false, "centripetal");
        const sm = curve.getPoints(body.length * 10).slice(1).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y));
        pts = pts.concat(sm);
      } else {
        pts = pts.concat(body.map(([r, y]) => new THREE.Vector2(r, y)));
      }
    }
    const g = new THREE.LatheGeometry(pts, opts.flutes || opts.bricks ? 144 : 96);
    const n = pts.length;

    // carved-in shadow: grooves and coves (where the profile dips in) are darker,
    // like dust and shade settling into the chisel cuts of a stone statue
    const ao = pts.map((p, i) => {
      let sum = 0, c = 0;
      for (let k = -4; k <= 4; k++) { const q = pts[i + k]; if (q && k) { sum += q.x; c++; } }
      const dip = c ? Math.max(0, sum / c - p.x) : 0;
      const foot = p.y < 0.03 ? 0.04 : 0;
      return 1 - Math.min(0.42, dip * 5.5 + foot);
    });

    // chisel facets: the round surfaces are cut into soft flat faces, with a slight
    // hand-carved wobble, so the piece looks carved by hand instead of machine-turned
    const F = 12, facet = 0.55;
    const pos = g.attributes.position;
    const col = new Float32Array(pos.count * 3);
    for (let v = 0; v < pos.count; v++) {
      const x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v);
      const r = Math.hypot(x, z);
      const shade = ao[v % n];
      col[v * 3] = col[v * 3 + 1] = col[v * 3 + 2] = shade;
      if (r < 0.01) continue;
      const a = Math.atan2(z, x);
      const seg = (2 * Math.PI) / F;
      const local = ((a % seg) + seg) % seg - seg / 2;
      const flat = Math.pow(Math.cos(seg / 2) / Math.cos(local), facet);
      const wobble = 1 + 0.014 * Math.sin(a * 3 + y * 17) + 0.009 * Math.sin(a * 7 - y * 29);
      let k = flat * wobble;
      // fluting: carved vertical channels, like a stone column
      const fl = opts.flutes;
      if (fl && y > fl.from && y < fl.to) {
        const env = Math.sin(Math.PI * (y - fl.from) / (fl.to - fl.from));
        const groove = Math.pow(0.5 + 0.5 * Math.cos(a * fl.n), 6) * Math.min(1, env * 2.5);
        k *= 1 - fl.depth * groove;
        const c = 1 - 0.45 * groove;
        col[v * 3] *= c; col[v * 3 + 1] *= c; col[v * 3 + 2] *= c;
      }
      // brick courses: mortar lines and staggered joints, like a castle tower
      const br = opts.bricks;
      if (br && y > br.from && y < br.to) {
        const row = (y - br.from) / ((br.to - br.from) / br.rows);
        const ri = Math.floor(row), fy = row - ri;
        const hz = Math.pow(Math.max(0, 1 - Math.min(fy, 1 - fy) / 0.09), 2);
        const off = ri % 2 ? Math.PI / br.n : 0;
        const vt = Math.pow(0.5 + 0.5 * Math.cos((a + off) * br.n), 40);
        const mortar = Math.max(hz, vt);
        k *= 1 - 0.035 * mortar;
        const c = 1 - 0.4 * mortar;
        col[v * 3] *= c; col[v * 3 + 1] *= c; col[v * 3 + 2] *= c;
      }
      pos.setX(v, x * k);
      pos.setZ(v, z * k);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }

  // every geometry drawn with a piece material needs a (plain white) color attribute
  _plain(g) {
    if (!g.attributes.color) {
      const c = new Float32Array(g.attributes.position.count * 3).fill(1);
      g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    }
    return g;
  }

  // join many geometries into one (one draw call per piece instead of dozens)
  _merge(list) {
    const parts = list.map((g) => this._plain(g.index ? g.toNonIndexed() : g));
    const names = ["position", "normal", "uv", "color"];
    const total = parts.reduce((t, g) => t + g.attributes.position.count, 0);
    const out = new THREE.BufferGeometry();
    names.forEach((name) => {
      const size = name === "uv" ? 2 : 3;
      const arr = new Float32Array(total * size);
      let o = 0;
      parts.forEach((g) => {
        const at = g.attributes[name];
        if (at) arr.set(at.array.subarray(0, at.count * size), o);
        o += g.attributes.position.count * size;
      });
      out.setAttribute(name, new THREE.BufferAttribute(arr, size));
    });
    return out;
  }

  // Age the stone: blotchy grime, darker dirt near the base, and faint rain streaks running down.
  _weather(g) {
    const pos = g.attributes.position, col = g.attributes.color;
    const n3 = (x, y, z, f) => Math.sin(x * f + Math.sin(y * f * 1.3)) * Math.sin(z * f * 1.1 + Math.sin(x * f * 0.7)) * Math.sin(y * f * 0.9 + z * f * 0.5);
    for (let v = 0; v < pos.count; v++) {
      const x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v);
      const blotch = 0.5 + 0.5 * n3(x, y, z, 9) * 0.7 + 0.5 * n3(x, y, z, 23) * 0.3;
      const streak = Math.pow(Math.abs(Math.sin(Math.atan2(z, x) * 13 + x * 5)), 14) * Math.min(1, y * 1.5);
      const grime = y < 0.3 ? 0.72 + 0.28 * (y / 0.3) : 1;
      const k = (0.78 + 0.22 * blotch) * (1 - 0.18 * streak) * grime;
      col.setXYZ(v, col.getX(v) * k, col.getY(v) * k, col.getZ(v) * k);
    }
    return g;
  }

  // a ring of little carved pearls
  _pearls(R, y, count, r = 0.018) {
    const list = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const g = new THREE.SphereGeometry(r, 8, 6);
      g.translate(Math.cos(a) * R, y, Math.sin(a) * R);
      list.push(g);
    }
    return list;
  }

  // a box with softly rounded, chiseled edges
  _roundBox(w, h, d, bevel = 0.018) {
    const sh = new THREE.Shape();
    sh.moveTo(-w / 2 + bevel, -h / 2 + bevel);
    sh.lineTo(w / 2 - bevel, -h / 2 + bevel);
    sh.lineTo(w / 2 - bevel, h / 2 - bevel);
    sh.lineTo(-w / 2 + bevel, h / 2 - bevel);
    sh.lineTo(-w / 2 + bevel, -h / 2 + bevel);
    const g = new THREE.ExtrudeGeometry(sh, {
      depth: d - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 4,
    });
    g.translate(0, 0, -(d - bevel * 2) / 2);
    g.computeVertexNormals();
    return g;
  }

  _base(R) {
    return [[0, 0], [R, 0], [R, 0.05], [R - 0.02, 0.08], [R - 0.035, 0.1], [R - 0.08, 0.14]];
  }

  _buildPieceTemplates() {
    const parts = {};
    const gems = { p: [], r: [], n: [], b: [], q: [], k: [] };
    const sphere = (r, y, ws = 32, hs = 24) => { const g = new THREE.SphereGeometry(r, ws, hs); g.translate(0, y, 0); return g; };
    const bead = (R, y, tube = 0.022) => {
      const g = new THREE.TorusGeometry(R, tube, 12, 72);
      g.rotateX(Math.PI / 2);
      g.translate(0, y, 0);
      return g;
    };
    // a stepped plinth like the base of a statue: foot, cove, bead, then the body
    const plinth = (R) => [[0, 0], [R, 0], [R, 0.045], [R - 0.015, 0.06], [R - 0.05, 0.075], [R - 0.05, 0.095],
      [R - 0.065, 0.11], [R - 0.1, 0.125], [R - 0.11, 0.15]];

    // PAWN: plinth, slim waist, collar, round head
    parts.p = [
      this._lathe(plinth(0.35), [[0.2, 0.19], [0.15, 0.27], [0.12, 0.36], [0.125, 0.4], [0.2, 0.425], [0.2, 0.455],
        [0.13, 0.475], [0.09, 0.49], [0, 0.5]], true, { flutes: { from: 0.2, to: 0.39, n: 12, depth: 0.09 } }),
      sphere(0.155, 0.62),
    ];
    parts.p.push(bead(0.2, 0.19), bead(0.205, 0.44, 0.018), ...this._pearls(0.29, 0.085, 28, 0.016));

    // ROOK: tower with a flared top and chiseled battlements
    const rook = [
      this._lathe(plinth(0.38), [[0.27, 0.19], [0.24, 0.27], [0.215, 0.45], [0.22, 0.58]], true, { bricks: { from: 0.24, to: 0.57, rows: 5, n: 8 } }),
      this._lathe([[0.22, 0.58], [0.27, 0.62], [0.3, 0.67], [0.3, 0.84], [0.22, 0.84], [0.22, 0.79], [0, 0.79]], [], false),
    ];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const g = this._roundBox(0.12, 0.12, 0.1, 0.02);
      g.translate(0, 0.9, 0);
      g.applyMatrix4(new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0.25, 0, 0)));
      rook.push(g);
    }
    rook.push(bead(0.27, 0.19), bead(0.225, 0.58, 0.026), bead(0.3, 0.665, 0.016), ...this._pearls(0.32, 0.085, 30, 0.016));
    // arrow-slit windows on the tower (front and back)
    [0, Math.PI].forEach((a) => {
      const w = this._roundBox(0.035, 0.12, 0.03, 0.008);
      w.translate(0, 0.46, 0.213);
      w.applyMatrix4(new THREE.Matrix4().makeRotationY(a));
      const c = new Float32Array(w.attributes.position.count * 3).fill(0.35);
      w.setAttribute("color", new THREE.BufferAttribute(c, 3));
      rook.push(w);
    });
    parts.r = rook;

    // KNIGHT: carved horse head with ears and a mane
    const head = new THREE.Shape();
    const hp = [
      [0.2, 0], [0.22, 0.18], [0.2, 0.38], [0.15, 0.56], [0.08, 0.7], [0.05, 0.82], [-0.01, 0.74],
      [-0.08, 0.71], [-0.19, 0.63], [-0.3, 0.5], [-0.34, 0.42], [-0.31, 0.36], [-0.2, 0.37], [-0.1, 0.34],
      [-0.14, 0.22], [-0.18, 0.1],
    ];
    head.moveTo(hp[0][0], hp[0][1]);
    head.splineThru(hp.slice(1).map(([x, y]) => new THREE.Vector2(x, y)));
    head.lineTo(-0.2, 0);
    head.lineTo(0.2, 0);
    const headGeo = new THREE.ExtrudeGeometry(head, {
      depth: 0.2, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 6, curveSegments: 48,
    });
    headGeo.translate(0, 0.24, -0.1);
    const ear = (z) => { const g = new THREE.ConeGeometry(0.035, 0.12, 10); g.rotateZ(0.25); g.translate(0.04, 1.08, z); return g; };
    const mane = [];
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const g = new THREE.SphereGeometry(0.05, 12, 10);
      g.scale(0.8, 1.3, 0.9);
      g.rotateZ(-0.5 + t * 0.4);
      g.translate(0.2 - t * 0.07 + Math.sin(t * Math.PI) * 0.02, 0.36 + t * 0.66, 0);
      mane.push(g);
    }
    const muzzle = new THREE.TorusGeometry(0.05, 0.012, 8, 24);
    muzzle.rotateY(Math.PI / 2);
    muzzle.translate(-0.33, 0.66, 0);
    parts.n = [
      this._lathe(plinth(0.37), [[0.26, 0.19], [0.25, 0.23], [0, 0.25]]),
      headGeo, ear(0.06), ear(-0.06), muzzle, ...mane,
      bead(0.255, 0.2), ...this._pearls(0.31, 0.085, 28, 0.016),
    ];
    // bridle strap across the face and a forelock between the ears
    const strap = new THREE.TorusGeometry(0.135, 0.011, 8, 40);
    strap.scale(1.25, 1, 1.05);
    strap.rotateZ(0.95);
    strap.translate(-0.17, 0.8, 0);
    const lock = new THREE.SphereGeometry(0.045, 12, 10);
    lock.scale(1.2, 0.6, 0.9);
    lock.rotateZ(-0.5);
    lock.translate(-0.02, 1.0, 0);
    parts.n.push(strap, lock);
    gems.n = [
      sphere(0.032, 0).translate(-0.12, 0.86, 0.13),  // eyes
      sphere(0.032, 0).translate(-0.12, 0.86, -0.13),
    ];

    // BISHOP: tall mitre with a carved collar
    parts.b = [
      this._lathe(plinth(0.37), [[0.22, 0.19], [0.17, 0.32], [0.12, 0.56], [0.115, 0.61], [0.21, 0.645], [0.21, 0.675],
        [0.12, 0.7], [0.13, 0.74], [0.17, 0.82], [0.175, 0.88], [0.15, 0.96], [0.1, 1.02], [0.04, 1.06], [0, 1.07]],
        true, { flutes: { from: 0.21, to: 0.6, n: 14, depth: 0.08 } }),
      bead(0.22, 0.19), bead(0.2, 0.66, 0.016), ...this._pearls(0.31, 0.085, 28, 0.016),
    ];
    // the mitre's cut: a slim carved groove across the head
    const cut = new THREE.TorusGeometry(0.168, 0.012, 8, 40, Math.PI * 0.9);
    cut.rotateY(Math.PI / 2);
    cut.rotateX(0.55);
    cut.translate(0, 0.9, 0);
    parts.b.push(cut);
    gems.b = [sphere(0.06, 1.11)];

    // QUEEN: slender body, flared crown with ball-tipped points
    const queen = [
      this._lathe(plinth(0.4), [[0.26, 0.19], [0.2, 0.34], [0.14, 0.62], [0.125, 0.76], [0.13, 0.79], [0.23, 0.82],
        [0.23, 0.86], [0.13, 0.89], [0.14, 0.94], [0.2, 1.04], [0.245, 1.12], [0.2, 1.14], [0, 1.1]],
        true, { flutes: { from: 0.22, to: 0.74, n: 16, depth: 0.08 } }),
      bead(0.26, 0.19), bead(0.125, 0.78, 0.022), bead(0.235, 1.115, 0.014),
      ...this._pearls(0.34, 0.085, 32, 0.016), ...this._pearls(0.232, 0.84, 24, 0.017),
    ];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const spike = new THREE.ConeGeometry(0.036, 0.1, 12);
      spike.translate(Math.cos(a) * 0.21, 1.18, Math.sin(a) * 0.21);
      queen.push(spike, sphere(0.026, 1.24, 12, 10).translate(Math.cos(a) * 0.21, 0, Math.sin(a) * 0.21));
    }
    parts.q = queen;
    gems.q = [sphere(0.09, 1.21)];

    // KING: tall body, crown, and a chiseled cross
    parts.k = [
      this._lathe(plinth(0.4), [[0.27, 0.19], [0.21, 0.36], [0.15, 0.66], [0.135, 0.84], [0.14, 0.87], [0.24, 0.9],
        [0.24, 0.94], [0.14, 0.97], [0.15, 1.02], [0.2, 1.12], [0.215, 1.18], [0.17, 1.2], [0, 1.17]],
        true, { flutes: { from: 0.22, to: 0.8, n: 16, depth: 0.08 } }),
      bead(0.27, 0.19), bead(0.135, 0.86, 0.022), bead(0.21, 1.17, 0.014),
      ...this._pearls(0.34, 0.085, 32, 0.016), ...this._pearls(0.242, 0.92, 24, 0.017),
    ];
    const cross = new THREE.Shape();
    [[-0.04, 0], [0.04, 0], [0.04, 0.2], [0.13, 0.2], [0.13, 0.28], [0.04, 0.28], [0.04, 0.38], [-0.04, 0.38],
      [-0.04, 0.28], [-0.13, 0.28], [-0.13, 0.2], [-0.04, 0.2]].forEach(([x, y], i) => (i ? cross.lineTo(x, y) : cross.moveTo(x, y)));
    const crossGeo = new THREE.ExtrudeGeometry(cross, {
      depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.016, bevelSegments: 3, curveSegments: 4,
    });
    crossGeo.translate(0, 1.18, -0.025);
    parts.k.push(crossGeo);

    // one merged mesh per piece type (body + gems share the stone material)
    this.templates = {};
    Object.keys(parts).forEach((t) => { this.templates[t] = [this._merge([...parts[t], ...gems[t]])]; });
    this.gemTemplates = { p: [], r: [], n: [], b: [], q: [], k: [] };
    this._classicTemplates = this.templates;
  }

  // "classic" = carved chess pieces; "figures" = tall stone statues of soldiers, riders and robed figures
  setPieceStyle(style) {
    this.pieceStyle = style;
    if (style === "figures") {
      if (!this._figTemplates) this._figTemplates = this._buildFigureTemplates();
      this.templates = this._figTemplates;
    } else {
      this.templates = this._classicTemplates;
    }
  }

  // Original statue designs. Each figure faces +z; _makePiece turns it toward the enemy.
  _buildFigureTemplates() {
    const T = (g, o = {}) => {
      if (o.s) g.scale(...o.s);
      if (o.rx) g.rotateX(o.rx);
      if (o.ry) g.rotateY(o.ry);
      if (o.rz) g.rotateZ(o.rz);
      g.translate(o.x || 0, o.y || 0, o.z || 0);
      return g;
    };
    const cyl = (rt, rb, h, o, seg = 16) => T(new THREE.CylinderGeometry(rt, rb, h, seg), o);
    const ball = (r, o, ws = 20, hs = 14) => T(new THREE.SphereGeometry(r, ws, hs), o);
    const cone = (r, h, o, seg = 16) => T(new THREE.ConeGeometry(r, h, seg), o);
    const box = (w, h, d, o, bev = 0.012) => T(this._roundBox(w, h, d, bev), o);
    const ring = (R, tube, o) => T(new THREE.TorusGeometry(R, tube, 8, 40), o);
    const shade = (g, c) => {
      g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(c), 3));
      return g;
    };
    // a limb (arm, leg, staff) from point a to point b
    const limb = (a, b, r1, r2 = r1) => {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
      const d = B.clone().sub(A);
      const g = new THREE.CylinderGeometry(r2, r1, d.length(), 12);
      g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())));
      const m = A.add(B).multiplyScalar(0.5);
      g.translate(m.x, m.y, m.z);
      return g;
    };
    const shift = (list, dz) => list.map((g) => g.translate(0, 0, dz));
    // rough octagonal plinth, like the base of a big statue
    const plinth = (R) => [cyl(R, R + 0.02, 0.07, { y: 0.035, ry: Math.PI / 8 }, 8), cyl(R - 0.05, R - 0.02, 0.06, { y: 0.1, ry: Math.PI / 8 }, 8)];
    // a long robe with carved drapery folds
    const robe = (bottom, top, h, n = 12) => this._lathe([[0, 0.13], [bottom, 0.13]],
      [[bottom * 0.96, 0.13 + h * 0.15], [(bottom + top) / 2 + 0.02, 0.13 + h * 0.55], [top, 0.13 + h * 0.92], [top * 0.55, 0.13 + h], [0, 0.135 + h]],
      true, { flutes: { from: 0.14, to: 0.13 + h * 0.85, n, depth: 0.13 } });
    const hand = (x, y, z, r = 0.035) => ball(r, { x, y, z }, 12, 10);
    const crownPoints = (R, y, n, h) => {
      const out = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        out.push(cone(0.022, h, { x: Math.cos(a) * R, y: y + h / 2, z: Math.sin(a) * R }, 8));
        out.push(ball(0.014, { x: Math.cos(a) * R, y: y + h + 0.01, z: Math.sin(a) * R }, 8, 6));
      }
      return out;
    };

    // PAWN: a helmeted foot soldier in a fighting crouch: knees bent, leaning in,
    // shield raised in front and spear levelled at the enemy
    const spearA = [0.16, 0.36, -0.2], spearB = [0.11, 0.84, 0.44];
    const sd = new THREE.Vector3(spearB[0] - spearA[0], spearB[1] - spearA[1], spearB[2] - spearA[2]).normalize();
    const P = [...plinth(0.34),
      // legs: front leg bent forward, back leg braced behind
      limb([-0.06, 0.46, 0.01], [-0.07, 0.32, 0.15], 0.045, 0.038),
      ball(0.036, { x: -0.07, y: 0.32, z: 0.15 }, 10, 8),
      limb([-0.07, 0.32, 0.15], [-0.07, 0.17, 0.13], 0.035, 0.03),
      box(0.06, 0.04, 0.11, { x: -0.07, y: 0.15, z: 0.16 }, 0.012),
      limb([0.06, 0.46, -0.02], [0.08, 0.3, -0.07], 0.045, 0.038),
      ball(0.036, { x: 0.08, y: 0.3, z: -0.07 }, 10, 8),
      limb([0.08, 0.3, -0.07], [0.08, 0.17, -0.17], 0.035, 0.03),
      box(0.06, 0.04, 0.11, { x: 0.08, y: 0.15, z: -0.15 }, 0.012),
      // short tunic and a torso leaning into the fight
      cyl(0.12, 0.17, 0.17, { y: 0.47 }, 14),
      ring(0.125, 0.018, { rx: Math.PI / 2, y: 0.55 }),
      limb([0, 0.52, 0], [0, 0.73, 0.08], 0.13, 0.115),
      ball(0.07, { s: [2, 0.8, 1.3], y: 0.75, z: 0.08 }),
      limb([0, 0.78, 0.1], [0, 0.83, 0.12], 0.045, 0.04),
      // helmet with nose guard and spike
      ball(0.073, { y: 0.88, z: 0.13 }),
      T(new THREE.SphereGeometry(0.086, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), { y: 0.875, z: 0.13 }),
      ring(0.086, 0.012, { rx: Math.PI / 2, y: 0.862, z: 0.13 }),
      box(0.016, 0.07, 0.02, { y: 0.855, z: 0.215 }, 0.006),
      cone(0.02, 0.07, { y: 0.975, z: 0.13 }, 8),
      // shield raised in front on the left arm
      limb([-0.13, 0.75, 0.07], [-0.1, 0.64, 0.2], 0.032, 0.036),
      cyl(0.14, 0.14, 0.03, { rx: Math.PI / 2 - 0.25, x: -0.09, y: 0.6, z: 0.25 }, 24),
      ring(0.14, 0.014, { rx: -0.25, x: -0.09, y: 0.6, z: 0.266 }),
      ball(0.034, { s: [1, 1, 0.7], x: -0.09, y: 0.6, z: 0.272 }, 12, 10),
      // spear levelled forward in the right hand
      limb([0.13, 0.75, 0.07], [0.135, 0.6, 0.15], 0.032, 0.036),
      hand(0.135, 0.6, 0.15),
      limb(spearA, spearB, 0.012),
      limb(spearB, [spearB[0] + sd.x * 0.11, spearB[1] + sd.y * 0.11, spearB[2] + sd.z * 0.11], 0.026, 0.002),
    ];

    // ROOK: a heavy castle tower with brickwork, a door, arrow slits and battlements
    const Rk = [...plinth(0.38),
      this._lathe([[0, 0.13], [0.31, 0.13]], [[0.3, 0.3], [0.28, 0.6], [0.27, 0.86], [0.33, 0.93], [0.33, 0.99], [0, 0.99]], false,
        { bricks: { from: 0.14, to: 0.85, rows: 7, n: 10 } }),
      ring(0.3, 0.018, { rx: Math.PI / 2, y: 0.5 }),
      shade(box(0.13, 0.2, 0.05, { y: 0.23, z: 0.285 }), 0.25),
      shade(cyl(0.065, 0.065, 0.05, { rx: Math.PI / 2, y: 0.33, z: 0.285 }, 16), 0.25),
    ];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      Rk.push(shade(box(0.03, 0.12, 0.04, { ry: -a + Math.PI / 2, x: Math.cos(a) * 0.272, y: 0.66, z: Math.sin(a) * 0.272 }, 0.006), 0.25));
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      Rk.push(box(0.13, 0.13, 0.09, { ry: -a + Math.PI / 2, x: Math.cos(a) * 0.28, y: 1.05, z: Math.sin(a) * 0.28 }));
    }

    // KNIGHT: an armored rider on a barded war horse
    const N = [...plinth(0.36)];
    const H = [];
    // horse body: chest, belly and rump blended together
    H.push(ball(0.13, { s: [1, 1, 1.75], y: 0.5 }));
    H.push(ball(0.12, { s: [1.05, 1.05, 1], y: 0.53, z: 0.14 }));          // chest
    H.push(ball(0.125, { s: [1.05, 1, 1], y: 0.52, z: -0.15 }));            // rump
    // legs: thigh, shin, hoof (front legs a step apart, like walking)
    [[0.075, 0.2, 0], [-0.075, 0.12, 0.05], [0.075, -0.17, 0], [-0.075, -0.2, 0.03]].forEach(([x, z, step]) => {
      H.push(limb([x, 0.48, z], [x, 0.3, z + step], 0.05, 0.035));
      H.push(ball(0.032, { x, y: 0.3, z: z + step }, 10, 8));               // knee
      H.push(limb([x, 0.3, z + step], [x, 0.16, z + step * 0.6], 0.028, 0.024));
      H.push(cyl(0.035, 0.03, 0.04, { x, y: 0.15, z: z + step * 0.6 }, 10)); // hoof
    });
    // neck arching up and forward
    H.push(limb([0, 0.56, 0.2], [0, 0.78, 0.3], 0.09, 0.07));
    H.push(limb([0, 0.78, 0.3], [0, 0.86, 0.34], 0.07, 0.065));
    // head: skull, long face, muzzle, jaw
    H.push(ball(0.065, { s: [0.9, 1, 1.1], y: 0.88, z: 0.36 }));
    H.push(limb([0, 0.87, 0.38], [0, 0.74, 0.5], 0.05, 0.04));              // face
    H.push(ball(0.045, { s: [1, 0.9, 1.1], y: 0.73, z: 0.51 }));             // muzzle
    H.push(ball(0.04, { s: [0.9, 0.8, 1.5], y: 0.79, z: 0.4 }));             // jaw
    H.push(shade(ball(0.01, { x: 0.022, y: 0.72, z: 0.55 }, 8, 6), 0.15));   // nostrils
    H.push(shade(ball(0.01, { x: -0.022, y: 0.72, z: 0.55 }, 8, 6), 0.15));
    H.push(shade(ball(0.013, { x: 0.05, y: 0.88, z: 0.4 }, 8, 6), 0.15));    // eyes
    H.push(shade(ball(0.013, { x: -0.05, y: 0.88, z: 0.4 }, 8, 6), 0.15));
    H.push(cone(0.02, 0.07, { x: 0.03, y: 0.97, z: 0.33, rx: -0.3 }, 8));   // ears
    H.push(cone(0.02, 0.07, { x: -0.03, y: 0.97, z: 0.33, rx: -0.3 }, 8));
    H.push(ball(0.03, { s: [1.2, 0.6, 1], y: 0.95, z: 0.37 }, 10, 8));        // forelock
    // flowing mane: a row of tufts down the neck
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      H.push(ball(0.032, { s: [0.7, 1.3, 1], x: 0.03 * Math.sin(i * 1.7), y: 0.92 - t * 0.32, z: 0.32 - t * 0.14 - 0.03 }, 10, 8));
    }
    // tail sweeping down
    H.push(limb([0, 0.58, -0.28], [0, 0.45, -0.36], 0.04, 0.05));
    H.push(limb([0, 0.45, -0.36], [0.02, 0.24, -0.35], 0.05, 0.03));
    // armor: chest plate, bridle, reins, saddle, saddle cloth, stirrups
    H.push(T(new THREE.SphereGeometry(0.135, 18, 10, -Math.PI / 2, Math.PI, 0.5, 1.6), { y: 0.55, z: 0.18 })); // peytral
    H.push(ring(0.055, 0.009, { ry: Math.PI / 2, y: 0.79, z: 0.47, rx: 0.6 }));  // noseband
    H.push(limb([0.04, 0.78, 0.44], [0.03, 0.69, 0.08], 0.006));                 // reins
    H.push(limb([-0.04, 0.78, 0.44], [-0.03, 0.69, 0.08], 0.006));
    H.push(T(new THREE.CylinderGeometry(0.15, 0.15, 0.22, 20, 1, true, -Math.PI / 2, Math.PI), { rx: Math.PI / 2, rz: Math.PI / 2, y: 0.56, z: -0.03, s: [1, 1, 1] })); // saddle cloth
    H.push(box(0.2, 0.05, 0.2, { y: 0.66, z: -0.03 }, 0.02));                     // saddle
    H.push(box(0.05, 0.06, 0.03, { y: 0.69, z: 0.06 }, 0.01));                    // pommel
    H.push(limb([0.14, 0.62, -0.02], [0.15, 0.46, 0.02], 0.007));                 // stirrup straps
    H.push(limb([-0.14, 0.62, -0.02], [-0.15, 0.46, 0.02], 0.007));
    H.push(ring(0.022, 0.007, { ry: Math.PI / 2, x: 0.15, y: 0.445, z: 0.02 }));
    H.push(ring(0.022, 0.007, { ry: Math.PI / 2, x: -0.15, y: 0.445, z: 0.02 }));
    // rider: legs in the stirrups, armored torso, shoulder plates
    H.push(limb([0.09, 0.68, -0.02], [0.15, 0.58, 0.06], 0.04, 0.035));
    H.push(limb([0.15, 0.58, 0.06], [0.15, 0.46, 0.03], 0.033, 0.03));
    H.push(limb([-0.09, 0.68, -0.02], [-0.15, 0.58, 0.06], 0.04, 0.035));
    H.push(limb([-0.15, 0.58, 0.06], [-0.15, 0.46, 0.03], 0.033, 0.03));
    H.push(cyl(0.085, 0.1, 0.24, { y: 0.8, z: -0.04 }, 16));                     // breastplate
    H.push(ring(0.095, 0.012, { rx: Math.PI / 2, y: 0.72, z: -0.04 }));            // belt
    H.push(ball(0.055, { s: [1.3, 0.8, 1.2], x: 0.1, y: 0.93, z: -0.04 }));       // pauldrons
    H.push(ball(0.055, { s: [1.3, 0.8, 1.2], x: -0.1, y: 0.93, z: -0.04 }));
    H.push(cyl(0.035, 0.045, 0.05, { y: 0.95, z: -0.04 }, 10));                    // gorget
    // great helm with a visor slit and a crest
    H.push(cyl(0.062, 0.066, 0.1, { y: 1.02, z: -0.04 }, 16));
    H.push(T(new THREE.SphereGeometry(0.062, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), { y: 1.07, z: -0.04 }));
    H.push(shade(box(0.09, 0.012, 0.02, { y: 1.04, z: 0.02 }, 0.004), 0.12));     // visor slit
    H.push(ball(0.03, { s: [0.35, 1, 1.9], y: 1.14, z: -0.06 }, 12, 8));           // crest
    // cape flowing back over the horse
    H.push(T(new THREE.CylinderGeometry(0.09, 0.15, 0.3, 14, 1, true, Math.PI / 2 + 0.3, Math.PI - 0.6), { y: 0.8, z: -0.06, rx: -0.35 }));
    // sword arm raised high
    H.push(limb([0.12, 0.92, -0.04], [0.17, 0.98, 0.08], 0.032, 0.03));
    H.push(limb([0.17, 0.98, 0.08], [0.18, 1.1, 0.12], 0.03, 0.028));
    H.push(hand(0.18, 1.11, 0.12, 0.03));
    H.push(box(0.1, 0.018, 0.025, { x: 0.18, y: 1.14, z: 0.13 }, 0.006));          // crossguard
    H.push(box(0.03, 0.34, 0.01, { x: 0.18, y: 1.32, z: 0.15, rx: 0.15 }, 0.004));  // blade
    // kite shield on the left arm, with a raised cross
    H.push(limb([-0.12, 0.92, -0.04], [-0.16, 0.8, 0.02], 0.032, 0.03));
    const kite = new THREE.Shape();
    kite.moveTo(0, -0.13); kite.quadraticCurveTo(0.09, -0.02, 0.08, 0.08); kite.lineTo(-0.08, 0.08); kite.quadraticCurveTo(-0.09, -0.02, 0, -0.13);
    const kg = new THREE.ExtrudeGeometry(kite, { depth: 0.015, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 10 });
    H.push(T(kg, { ry: -Math.PI / 2, x: -0.18, y: 0.8, z: 0.02 }));
    H.push(box(0.012, 0.14, 0.02, { x: -0.195, y: 0.79, z: 0.02 }, 0.004));
    H.push(box(0.012, 0.02, 0.1, { x: -0.195, y: 0.83, z: 0.02 }, 0.004));
    N.push(...shift(H, -0.07));

    // BISHOP: a hooded sage with a crook staff, face hidden in shadow
    const B = [...plinth(0.36),
      robe(0.27, 0.13, 0.85, 14),
      ring(0.16, 0.02, { rx: Math.PI / 2, y: 0.72 }),
      ball(0.085, { s: [1.9, 0.8, 1.3], y: 0.94 }),
      ball(0.11, { s: [1, 1.2, 1], y: 1.08 }),                          // hood
      cone(0.085, 0.24, { y: 1.27, z: -0.02, rx: -0.2 }, 14),           // pointed hood top
      shade(ball(0.068, { s: [1, 1.15, 0.6], y: 1.06, z: 0.07 }), 0.12), // shadowed face
      limb([-0.15, 0.92, 0], [-0.04, 0.74, 0.16], 0.04, 0.06),          // sleeves
      limb([0.15, 0.92, 0], [0.2, 0.82, 0.08], 0.04, 0.06),
      hand(-0.03, 0.74, 0.17),
      hand(0.2, 0.82, 0.08),
      limb([0.2, 0.13, 0.08], [0.2, 1.38, 0.08], 0.015),                // staff
      T(new THREE.TorusGeometry(0.05, 0.014, 8, 24, Math.PI * 1.3), { x: 0.2 + 0.05, y: 1.4, z: 0.08, rz: 0 }),
    ];

    // QUEEN: a crowned, cloaked figure holding a scepter
    const Q = [...plinth(0.38),
      robe(0.3, 0.12, 0.95, 16),
      T(new THREE.CylinderGeometry(0.16, 0.31, 0.92, 20, 1, true, Math.PI / 2, Math.PI), { y: 0.6, z: -0.03 }), // cloak
      ring(0.15, 0.018, { rx: Math.PI / 2, y: 0.83 }),
      ball(0.09, { s: [1.9, 0.8, 1.3], y: 1.03 }),
      cyl(0.04, 0.05, 0.07, { y: 1.1 }, 10),
      ball(0.075, { y: 1.18 }),
      cone(0.1, 0.22, { y: 1.12, z: -0.05 }, 14),                       // veil
      cyl(0.075, 0.068, 0.05, { y: 1.26 }, 16),
      ...crownPoints(0.07, 1.28, 8, 0.06),
      limb([0.17, 1.01, 0], [0.22, 0.86, 0.1], 0.035, 0.04),
      hand(0.22, 0.86, 0.1),
      limb([0.22, 0.6, 0.1], [0.22, 1.32, 0.1], 0.014),                 // scepter
      ball(0.035, { x: 0.22, y: 1.35, z: 0.1 }, 12, 10),
      cone(0.016, 0.06, { x: 0.22, y: 1.4, z: 0.1 }, 8),
      limb([-0.17, 1.01, 0], [-0.08, 0.84, 0.14], 0.035, 0.04),
      hand(-0.08, 0.84, 0.14),
    ];

    // KING: a bearded, crowned figure resting both hands on a great sword
    const K = [...plinth(0.4),
      robe(0.32, 0.14, 1.05, 16),
      T(new THREE.CylinderGeometry(0.19, 0.34, 1.0, 20, 1, true, Math.PI / 2, Math.PI), { y: 0.64, z: -0.03 }),
      ring(0.17, 0.02, { rx: Math.PI / 2, y: 0.9 }),
      ball(0.1, { s: [2.1, 0.85, 1.35], y: 1.13 }),
      cyl(0.045, 0.055, 0.07, { y: 1.21 }, 10),
      ball(0.082, { y: 1.3 }),
      cone(0.065, 0.14, { rx: Math.PI, y: 1.21, z: 0.045 }, 12),        // beard
      cyl(0.088, 0.078, 0.08, { y: 1.41 }, 16),
      ...crownPoints(0.082, 1.45, 5, 0.08),
      box(0.025, 0.12, 0.025, { y: 1.53 }, 0.006),
      box(0.08, 0.025, 0.025, { y: 1.55 }, 0.006),
      // great sword, point down
      box(0.045, 0.64, 0.014, { y: 0.5, z: 0.35 }, 0.005),
      box(0.2, 0.028, 0.035, { y: 0.83, z: 0.35 }, 0.008),
      cyl(0.017, 0.017, 0.09, { y: 0.89, z: 0.35 }, 8),
      ball(0.03, { y: 0.95, z: 0.35 }, 12, 10),
      limb([-0.19, 1.12, 0.02], [-0.04, 0.9, 0.33], 0.04, 0.045),
      limb([0.19, 1.12, 0.02], [0.04, 0.9, 0.33], 0.04, 0.045),
      hand(-0.035, 0.9, 0.34, 0.038),
      hand(0.035, 0.9, 0.34, 0.038),
    ];

    const out = {};
    Object.entries({ p: P, r: Rk, n: N, b: B, q: Q, k: K }).forEach(([t, list]) => { out[t] = [this._weather(this._merge(list))]; });
    return out;
  }

  _makePiece(type, color) {
    const group = new THREE.Group();
    const body = new THREE.Group();     // lifted a little when hovered or selected
    group.add(body);
    group.userData.body = body;
    const mat = color === "w" ? this.mat.white : this.mat.black;
    this.templates[type].forEach((geo) => {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = true;
      m.receiveShadow = true;
      body.add(m);
    });
    this.gemTemplates[type].forEach((geo) => {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = true;
      body.add(m);
    });
    // green felt pad on the bottom, like a real weighted chess piece
    if (!this._feltGeo) {
      this._feltGeo = new THREE.CylinderGeometry(0.33, 0.33, 0.012, 32);
      this._feltMat = new THREE.MeshStandardMaterial({ color: 0x24402f, roughness: 1 });
    }
    const felt = new THREE.Mesh(this._feltGeo, this._feltMat);
    felt.position.y = -0.004;
    body.add(felt);

    // invisible, generous click area so pieces are easy to grab
    const H = { p: 0.8, r: 1.0, n: 1.1, b: 1.2, q: 1.32, k: 1.55 }[type] * (this.pieceStyle === "figures" ? 1.1 : 1);
    if (!this._hitMat) this._hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, H + 0.1, 12), this._hitMat);
    hit.position.y = (H + 0.1) / 2;
    group.add(hit);
    if (this.pieceStyle === "figures") group.rotation.y = color === "w" ? Math.PI : 0;   // statues face the enemy
    else if (type === "n") group.rotation.y = color === "w" ? -Math.PI / 4 : (3 * Math.PI) / 4; // knights face the enemy, turned so you see the head
    group.userData.type = type;
    group.userData.color = color;
    return group;
  }

  // Put every piece where chess.js says it is.
  setPosition(chess) {
    Object.values(this.pieces).forEach((p) => this.scene.remove(p));
    this.pieces = {};
    const b = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const cell = b[r][f];
        if (!cell) continue;
        const sq = String.fromCharCode(97 + f) + (8 - r);
        this._placeNew(sq, cell.type, cell.color);
      }
    }
  }

  _placeNew(sq, type, color) {
    const p = this._makePiece(type, color);
    const { x, z } = Board3D.sqToXZ(sq);
    p.position.set(x, 0, z);
    p.userData.square = sq;
    this.scene.add(p);
    this.pieces[sq] = p;
    return p;
  }

  // ---------------------------------------------------------------- highlights
  _initHighlights() {
    this.hl = new THREE.Group();
    this.scene.add(this.hl);
    const plane = new THREE.PlaneGeometry(1, 1);
    plane.rotateX(-Math.PI / 2);
    this._hlPlane = plane;
    this._dotGeo = new THREE.CircleGeometry(0.15, 32).rotateX(-Math.PI / 2);
    this._ringGeo = new THREE.RingGeometry(0.36, 0.46, 48).rotateX(-Math.PI / 2);
    const mk = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
    this.hlMat = {
      last: mk(0xe8d36a, 0.38),
      select: mk(0x9be36b, 0.55),
      hover: mk(0xffffff, 0.12),
      dot: mk(0x1a1426, 0.45),
      ring: mk(0x1a1426, 0.45),
      check: mk(0xff3b3b, 0.55),
      mark: mk(0xe8392b, 0.82),
      arrow: mk(0xffaa00, 0.82),
      hint: mk(0x5fcf6b, 0.85),
    };
    this.hlMat.arrow.side = THREE.DoubleSide;
    this.hlMat.hint.side = THREE.DoubleSide;
    this._marks = new Set();
    this._arrows = new Map();
    this.marksGroup = new THREE.Group();
    this.scene.add(this.marksGroup);
    this._last = []; this._legal = []; this._select = null; this._check = null;
    this._hover = new THREE.Mesh(plane, this.hlMat.hover);
    this._hover.visible = false;
    this.scene.add(this._hover);
  }

  _square(sq, mat, geo = this._hlPlane, y = 0.002) {
    const m = new THREE.Mesh(geo, mat);
    const { x, z } = Board3D.sqToXZ(sq);
    m.position.set(x, y, z);
    m.renderOrder = 2;
    return m;
  }

  _redrawHighlights() {
    this.hl.clear();
    this._last.forEach((sq) => this.hl.add(this._square(sq, this.hlMat.last)));
    if (this._check) this.hl.add(this._square(this._check, this.hlMat.check, this._hlPlane, 0.003));
    if (this._select) this.hl.add(this._square(this._select, this.hlMat.select, this._hlPlane, 0.004));
    this._legal.forEach(({ to, capture }) =>
      this.hl.add(this._square(to, capture ? this.hlMat.ring : this.hlMat.dot, capture ? this._ringGeo : this._dotGeo, 0.006))
    );
  }

  setLastMove(from, to) { this._last = from ? [from, to] : []; this._redrawHighlights(); }
  setSelection(sq, legal = []) { this._select = sq; this._legal = legal; this._redrawHighlights(); }
  setCheck(sq) { this._check = sq; this._redrawHighlights(); }

  // ---------------------------------------------------------------- move rating badge
  // A round badge (like chess.com's) floating at the top corner of a piece.
  // Draws a badge icon on a canvas: a glossy coin with a crisp white symbol.
  // Shared by the 3D badge and the move list (as an image).
  static badgeCanvas(kind) {
    Board3D._badgeCv = Board3D._badgeCv || {};
    if (Board3D._badgeCv[kind]) return Board3D._badgeCv[kind];
    const B = Board3D.BADGES[kind];
    const S = 256, c = S / 2, R = 100;
    const cv = document.createElement("canvas");
    cv.width = cv.height = S;
    const g = cv.getContext("2d");

    // soft drop shadow
    g.save();
    g.shadowColor = "rgba(0,0,0,0.45)";
    g.shadowBlur = 18;
    g.shadowOffsetY = 7;
    g.fillStyle = B.color;
    g.beginPath(); g.arc(c, c, R, 0, Math.PI * 2); g.fill();
    g.restore();

    // body: lighter at the top, darker at the bottom
    const body = g.createLinearGradient(0, c - R, 0, c + R);
    body.addColorStop(0, Board3D._shade(B.color, 0.22));
    body.addColorStop(1, Board3D._shade(B.color, -0.18));
    g.fillStyle = body;
    g.beginPath(); g.arc(c, c, R, 0, Math.PI * 2); g.fill();

    // thin dark rim + white ring
    g.lineWidth = 5;
    g.strokeStyle = Board3D._shade(B.color, -0.35);
    g.beginPath(); g.arc(c, c, R - 2.5, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 7;
    g.strokeStyle = "rgba(255,255,255,0.95)";
    g.beginPath(); g.arc(c, c, R - 9, 0, Math.PI * 2); g.stroke();

    // glossy highlight on the top half
    g.save();
    g.beginPath(); g.arc(c, c, R - 13, 0, Math.PI * 2); g.clip();
    const gloss = g.createLinearGradient(0, c - R, 0, c);
    gloss.addColorStop(0, "rgba(255,255,255,0.38)");
    gloss.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gloss;
    g.beginPath(); g.ellipse(c, c - R * 0.42, R * 0.78, R * 0.5, 0, 0, Math.PI * 2); g.fill();
    g.restore();

    // the symbol, with a slight shadow so it reads on any color
    g.save();
    g.shadowColor = "rgba(0,0,0,0.3)";
    g.shadowOffsetY = 3;
    g.shadowBlur = 4;
    g.fillStyle = "#fff";
    g.strokeStyle = "#fff";
    g.lineCap = "round";
    g.lineJoin = "round";
    const text = (t, size) => {
      g.font = `900 ${size}px "Arial Black", Inter, Arial, sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(t, c, c + size * 0.06);
    };
    if (B.draw === "star") {
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? 26 : 60;
        g.lineTo(c + Math.cos(a) * r, c + 4 + Math.sin(a) * r);
      }
      g.closePath();
      g.lineWidth = 8;
      g.fill(); g.stroke();
    } else if (B.draw === "check") {
      g.lineWidth = 22;
      g.beginPath(); g.moveTo(c - 40, c + 2); g.lineTo(c - 12, c + 30); g.lineTo(c + 42, c - 30); g.stroke();
    } else if (B.draw === "thumb") {
      // thumbs up: a cuff plus a rounded hand with the thumb pointing up
      g.beginPath(); g.roundRect(c - 52, c - 6, 24, 58, 6); g.fill();
      g.beginPath();
      g.moveTo(c - 22, c - 4);
      g.lineTo(c - 4, c - 32);
      g.quadraticCurveTo(c + 2, c - 58, c + 14, c - 50);
      g.quadraticCurveTo(c + 22, c - 42, c + 14, c - 12);
      g.lineTo(c + 42, c - 12);
      g.quadraticCurveTo(c + 56, c - 10, c + 50, c + 8);
      g.lineTo(c + 42, c + 40);
      g.quadraticCurveTo(c + 38, c + 52, c + 24, c + 52);
      g.lineTo(c - 22, c + 52);
      g.closePath();
      g.fill();
    } else if (B.draw === "book") {
      // an open book
      g.lineWidth = 9;
      const page = (dir) => {
        g.beginPath();
        g.moveTo(c, c - 26);
        g.quadraticCurveTo(c + dir * 26, c - 42, c + dir * 54, c - 34);
        g.lineTo(c + dir * 54, c + 34);
        g.quadraticCurveTo(c + dir * 26, c + 26, c, c + 42);
        g.closePath();
        g.fill();
      };
      page(-1); page(1);
      g.strokeStyle = Board3D._shade(B.color, -0.25);
      g.lineWidth = 5;
      g.beginPath(); g.moveTo(c, c - 24); g.lineTo(c, c + 38); g.stroke();
    } else if (B.draw === "x") {
      g.lineWidth = 22;
      g.beginPath();
      g.moveTo(c - 32, c - 32); g.lineTo(c + 32, c + 32);
      g.moveTo(c + 32, c - 32); g.lineTo(c - 32, c + 32);
      g.stroke();
    } else {
      text(B.icon, B.icon.length > 1 ? 96 : 120);
    }
    g.restore();

    Board3D._badgeCv[kind] = cv;
    return cv;
  }

  static badgeImage(kind) {
    Board3D._badgeImg = Board3D._badgeImg || {};
    if (!Board3D._badgeImg[kind]) Board3D._badgeImg[kind] = Board3D.badgeCanvas(kind).toDataURL();
    return Board3D._badgeImg[kind];
  }

  // lighten (amt > 0) or darken (amt < 0) a hex color
  static _shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.round(Math.min(255, Math.max(0, amt > 0 ? v + (255 - v) * amt : v * (1 + amt))));
    const r = f(n >> 16), gg = f((n >> 8) & 255), b = f(n & 255);
    return `rgb(${r},${gg},${b})`;
  }

  _badgeTexture(kind) {
    this._badgeTex = this._badgeTex || {};
    if (this._badgeTex[kind]) return this._badgeTex[kind];
    const t = new THREE.CanvasTexture(Board3D.badgeCanvas(kind));
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    this._badgeTex[kind] = t;
    return t;
  }

  showBadge(sq, kind) {
    this.clearBadge();
    const piece = this.pieces[sq];
    if (!piece || !Board3D.BADGES[kind]) return;
    const H = { p: 0.85, r: 1.05, n: 1.15, b: 1.25, q: 1.4, k: 1.62 }[piece.userData.type] || 1;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this._badgeTexture(kind), depthTest: false, transparent: true }));
    sprite.renderOrder = 10;
    const { x, z } = Board3D.sqToXZ(sq);
    sprite.position.set(x + 0.32, H + 0.15, z);
    sprite.scale.setScalar(0.01);
    this.scene.add(sprite);
    this._badge = sprite;
    this.badgeSquare = sq;
    // pop in with a little bounce, like it lands on the piece
    const back = (t) => { const k = 2.2; return 1 + (k + 1) * Math.pow(t - 1, 3) + k * Math.pow(t - 1, 2); };
    const baseY = sprite.position.y;
    this._tween(340, (t) => {
      sprite.scale.setScalar(0.01 + back(t) * 0.47);
      sprite.position.y = baseY + (1 - t) * 0.18;
      sprite.material.opacity = Math.min(1, t * 3);
    });
  }

  clearBadge() {
    if (this._badge) { this.scene.remove(this._badge); this._badge.material.dispose(); this._badge = null; }
    this.badgeSquare = null;
  }

  // ---------------------------------------------------------------- marks (right mouse)
  // Right-click a square = red mark. Right-drag from one square to another = arrow.
  toggleMark(sq) {
    this._marks.has(sq) ? this._marks.delete(sq) : this._marks.add(sq);
    this._redrawMarks();
  }

  toggleArrow(from, to) {
    const k = from + to;
    this._arrows.has(k) ? this._arrows.delete(k) : this._arrows.set(k, [from, to]);
    this._redrawMarks();
  }

  clearMarks() {
    if (!this._marks.size && !this._arrows.size && !this._hint) return;
    this._marks.clear();
    this._arrows.clear();
    this._hint = null;
    this._redrawMarks();
  }

  // a green arrow for the Hint button
  showHint(from, to) { this._hint = [from, to]; this._redrawMarks(); }

  // letters and numbers on the frame
  // Two looks: "advanced" = glossy, reflective and vibrant; "simple" = matte, muted and dimmer.
  static get GRAPHICS() {
    const mat = (o) => o;
    return {
      advanced: {
        exposure: 0.9, hemi: [0x8088d8, 0.22], key: [0xfff0dd, 1.6], rim: [0x8a96ff, 0.55], torch: [0xff9a48, 1.1], arch: 0.55, env: true,
        mats: {
          white: mat({ color: 0xcdc2ab, roughness: 0.6, envMapIntensity: 0.45, tex: ["#ffffff", "#a8977a", 7, 0.2] }),
          black: mat({ roughness: 0.5, envMapIntensity: 0.45, tex: ["#ffffff", "#9a8cc8", 21, 0.3] }),
          light: mat({ color: 0xe6dfd2, roughness: 0.36, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 0.6 }),
          dark: mat({ roughness: 0.3, clearcoat: 0.45, clearcoatRoughness: 0.25, envMapIntensity: 1, tex: ["#3e3653", "#231d36", 11, 0.35] }),
          frame: mat({ roughness: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.35, envMapIntensity: 0.45 }),
          wood: mat({ roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.3, envMapIntensity: 0.5 }),
          woodEdge: mat({ roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.35, envMapIntensity: 0.4 }),
        },
      },
      simple: {
        exposure: 0.78, hemi: [0x7a7ea8, 0.4], key: [0xf4ebe0, 1.3], rim: [0x8a90c0, 0.4], torch: [0xe8995a, 0.8], arch: 0.35, env: false,
        mats: {
          white: mat({ color: 0xb8b0a0, roughness: 0.85, tex: ["#ffffff", "#a39a8a", 7, 0.2] }),
          black: mat({ roughness: 0.85, tex: ["#ffffff", "#8a8498", 21, 0.3] }),
          light: mat({ color: 0xc8c2b6, roughness: 0.85, clearcoat: 0 }),
          dark: mat({ roughness: 0.85, clearcoat: 0, tex: ["#3a3546", "#221e2c", 11, 0.35] }),
          frame: mat({ roughness: 0.85, clearcoat: 0 }),
          wood: mat({ roughness: 0.9, clearcoat: 0 }),
          woodEdge: mat({ roughness: 0.9, clearcoat: 0 }),
        },
      },
    };
  }

  setGraphics(mode) {
    const g = Board3D.GRAPHICS[mode] || Board3D.GRAPHICS.simple;
    this.graphics = mode;
    this.renderer.toneMappingExposure = g.exposure;
    this.hemi.color.setHex(g.hemi[0]); this.hemi.intensity = g.hemi[1];
    this.keyLight.color.setHex(g.key[0]); this.keyLight.intensity = g.key[1];
    this.rimLight.color.setHex(g.rim[0]); this.rimLight.intensity = g.rim[1];
    this.torches.forEach((l) => { l.color.setHex(g.torch[0]); l.intensity = g.torch[1]; });
    this.arch.material.opacity = g.arch;
    if (this.poolLight) this.poolLight.intensity = g.env ? 0.8 : 0.35;
    this.scene.environment = g.env ? this.envMap : null;
    this._texCache = this._texCache || {};
    Object.entries(g.mats).forEach(([name, o]) => {
      const m = this.mat[name];
      if (!m) return;
      const { tex, color, ...props } = o;
      Object.entries(props).forEach(([k, v]) => { if (k in m) m[k] = v; });
      if (!g.env) m.envMapIntensity = 0;
      if (color !== undefined) m.color.setHex(color);
      if (tex) {
        const key = tex.join("|");
        if (!this._texCache[key]) this._texCache[key] = this._marbleTexture(...tex);
        m.map = this._texCache[key];
      }
      m.needsUpdate = true;
    });
  }

  setCoords(on) { if (this.coordLabels) this.coordLabels.visible = on; }

  _redrawMarks() {
    this.marksGroup.children.forEach((m) => m.geometry !== this._hlPlane && m.geometry.dispose());
    this.marksGroup.clear();
    this._marks.forEach((sq) => this.marksGroup.add(this._square(sq, this.hlMat.mark, this._hlPlane, 0.007)));
    this._arrows.forEach(([a, b]) => this.marksGroup.add(this._arrowMesh(a, b)));
    if (this._hint) this.marksGroup.add(this._arrowMesh(this._hint[0], this._hint[1], this.hlMat.hint));
  }

  // A flat arrow lying on the board. Knight jumps get an L-shaped arrow.
  _arrowMesh(from, to, mat = this.hlMat.arrow) {
    const A = Board3D.sqToXZ(from), B = Board3D.sqToXZ(to);
    const dx = B.x - A.x, dz = B.z - A.z;
    const pts = [new THREE.Vector2(A.x, A.z)];
    if ((Math.abs(dx) === 1 && Math.abs(dz) === 2) || (Math.abs(dx) === 2 && Math.abs(dz) === 1)) {
      // go the long way first, then turn
      pts.push(Math.abs(dz) === 2 ? new THREE.Vector2(A.x, B.z) : new THREE.Vector2(B.x, A.z));
    }
    pts.push(new THREE.Vector2(B.x, B.z));

    const h = 0.1, H = 0.27, headLen = 0.42;
    const dir = (p, q) => q.clone().sub(p).normalize();
    const left = (d) => new THREE.Vector2(-d.y, d.x);
    const d0 = dir(pts[0], pts[1]);
    const dl = dir(pts[pts.length - 2], pts[pts.length - 1]);
    const start = pts[0].clone().addScaledVector(d0, 0.3);
    const tip = pts[pts.length - 1].clone().addScaledVector(dl, 0.12);
    const base = tip.clone().addScaledVector(dl, -headLen);
    const n0 = left(d0), nl = left(dl);

    const L = [start.clone().addScaledVector(n0, h)], R = [start.clone().addScaledVector(n0, -h)];
    if (pts.length === 3) {
      const c = pts[1];
      L.push(c.clone().addScaledVector(n0, h).addScaledVector(nl, h));
      R.push(c.clone().addScaledVector(n0, -h).addScaledVector(nl, -h));
    }
    L.push(base.clone().addScaledVector(nl, h), base.clone().addScaledVector(nl, H));
    R.push(base.clone().addScaledVector(nl, -h), base.clone().addScaledVector(nl, -H));
    const outline = [...L, tip, ...R.reverse()];

    // shape lives in (x, -z) so that rotating it flat lands it on (x, z)
    const shape = new THREE.Shape(outline.map((p) => new THREE.Vector2(p.x, -p.y)));
    const geo = new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = 0.012;
    mesh.renderOrder = 3;
    return mesh;
  }

  // ---------------------------------------------------------------- input
  // Left click = select/move. Left-drag a piece = drag it. Left-drag anywhere else = turn the camera.
  // Right click/drag = marks and arrows. Mouse wheel = zoom.
  _initInput() {
    const el = this.renderer.domElement;
    this._ray = new THREE.Raycaster();
    this._ptr = new THREE.Vector2();
    this._dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.45);
    this._boardPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    let down = null;   // left button press
    let rdown = null;  // right button press
    let drag = null;   // piece being dragged

    el.addEventListener("contextmenu", (e) => e.preventDefault());

    el.addEventListener("pointerdown", (e) => {
      if (e.button === 2) { rdown = this._squareAt(e); return; }
      if (e.button !== 0) return;
      down = { x: e.clientX, y: e.clientY };
      const sq = this._pick(e);
      if (sq && this.pieces[sq] && this.canDrag && this.canDrag(sq)) {
        this.controls.enabled = false; // grabbing a piece, don't spin the camera
        drag = { sq, piece: this.pieces[sq], started: false };
      }
    }, true);

    window.addEventListener("pointermove", (e) => {
      if (drag && down) {
        if (!drag.started && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) {
          drag.started = true;
          el.style.cursor = "grabbing";
          if (this.onDragStart) this.onDragStart(drag.sq);
        }
        if (drag.started) {
          const p = this._planeHit(e, this._dragPlane);
          if (p) drag.piece.position.set(Math.max(-4.6, Math.min(4.6, p.x)), 0.45, Math.max(-4.6, Math.min(4.6, p.z)));
          const sq = this._squareAt(e);
          this._showHover(sq);
        }
      }
    });

    el.addEventListener("pointermove", (e) => {
      if (drag && drag.started) return;
      const sq = this._pick(e);
      this._showHover(sq);
      this._hoverSq = sq;
      el.style.cursor = sq && this.canDrag && this.canDrag(sq) ? "grab"
        : sq && this.isClickable && this.isClickable(sq) ? "pointer" : "";
    });

    window.addEventListener("pointerup", (e) => {
      if (e.button === 2) {
        const sq = rdown && e.target === el ? this._squareAt(e) : null;
        if (rdown && sq) sq === rdown ? this.toggleMark(sq) : this.toggleArrow(rdown, sq);
        rdown = null;
        return;
      }
      if (e.button !== 0 || !down) return;
      if (this.isIdle && this.isIdle() && e.target === el && Math.hypot(e.clientX - down.x, e.clientY - down.y) <= 6) {
        down = null;
        this.controls.enabled = true;
        if (this.onIdleClick) this.onIdleClick();
        return;
      }
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      this.controls.enabled = true;
      if (drag && drag.started) {
        const from = drag.sq;
        drag = null;
        el.style.cursor = "";
        const to = this._squareAt(e);
        if (this.onDrop) this.onDrop(from, to && to !== from ? to : null);
        return;
      }
      drag = null;
      if (moved > 6 || e.target !== el) return; // that was a camera drag, not a click
      this.clearMarks();
      let sq = this._pick(e);
      const flat = this._squareAt(e);
      if (flat && flat !== sq && this.preferSquare && this.preferSquare(flat)) sq = flat;
      if (sq && this.onSquareClick) this.onSquareClick(sq);
    });

    el.addEventListener("pointerleave", () => { if (!drag) { this._hover.visible = false; this._hoverSq = null; } });
  }

  _showHover(sq) {
    if (sq) {
      const { x, z } = Board3D.sqToXZ(sq);
      this._hover.position.set(x, 0.001, z);
      this._hover.visible = true;
    } else this._hover.visible = false;
  }

  _setRay(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this._ptr.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    this._ray.setFromCamera(this._ptr, this.camera);
  }

  _planeHit(e, plane) {
    this._setRay(e);
    return this._ray.ray.intersectPlane(plane, new THREE.Vector3());
  }

  // the square on the board surface under the mouse (ignores pieces)
  _squareAt(e) {
    const p = this._planeHit(e, this._boardPlane);
    if (!p) return null;
    const f = Math.round(p.x + 3.5), r = Math.round(3.5 - p.z);
    if (f < 0 || f > 7 || r < 0 || r > 7) return null;
    return String.fromCharCode(97 + f) + (r + 1);
  }

  // the square under the mouse, counting a piece's whole body as its square
  _pick(e) {
    this._setRay(e);
    const targets = [...Object.values(this.pieces), ...this.squareMeshes];
    const hit = this._ray.intersectObjects(targets, true)[0];
    if (!hit) return null;
    let o = hit.object;
    while (o && !o.userData.square) o = o.parent;
    return o ? o.userData.square : null;
  }

  // put a dragged piece back on its square
  snapBack(sq) {
    const piece = this.pieces[sq];
    if (piece) return this._slide(piece, sq, 0, 180);
    return Promise.resolve();
  }

  // ---------------------------------------------------------------- camera
  setOrientation(color, instant = false) {
    this.orientation = color;
    const dist = this.camera.position.distanceTo(this.controls.target);
    // tilt from straight down: the normal view, or almost flat-on in "upper view"
    const tilt = this.topView ? Board3D.TOP_TILT : Math.atan2(10, 10.5);
    const target = new THREE.Vector3(0, Math.cos(tilt) * dist, (color === "w" ? 1 : -1) * Math.sin(tilt) * dist);
    if (instant) {
      this.camera.position.copy(target);
      this.controls.update();
      return Promise.resolve();
    }
    const start = this.camera.position.clone();
    // swing around the side instead of through the board
    return this._tween(1100, (t) => {
      const a0 = Math.atan2(start.x, start.z);
      const a1 = color === "w" ? 0 : Math.PI;
      const a = a0 + (a1 - a0) * t;
      const rad = Math.hypot(start.x, start.z) + (Math.hypot(target.x, target.z) - Math.hypot(start.x, start.z)) * t;
      const y = start.y + (target.y - start.y) * t;
      this.camera.position.set(Math.sin(a) * rad, y, Math.cos(a) * rad);
    });
  }

  // Upper view: look down on the board from above (2D-like, but still 3D).
  static get TOP_TILT() { return 0.14; }
  setTopView(on) {
    this.topView = on;
    const c = this.controls;
    c.minPolarAngle = 0.05;           // let the camera move freely while it swings
    c.maxPolarAngle = 0.95;
    c.target.set(0, 0, on ? 0 : 0.3); // look at the middle of the board from above
    this._resize();
    return this.setOrientation(this.orientation).then(() => {
      if (this.topView !== on) return;
      if (on) { c.minPolarAngle = Board3D.TOP_TILT; c.maxPolarAngle = Board3D.TOP_TILT; }
      else { c.minPolarAngle = 0.45; c.maxPolarAngle = 0.95; }
    });
  }

  // ---------------------------------------------------------------- animation
  _ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  _tween(ms, update) {
    return new Promise((resolve) => {
      this.tweens.push({ start: performance.now(), ms, update, resolve });
    });
  }

  // Carry a piece to a square like a real hand would: it lifts, sways back as it starts
  // moving, glides, leans forward as it brakes, then sets down with a little dust and a settle.
  _slide(piece, to, lift, ms, { land = true } = {}) {
    const from = piece.position.clone();
    const { x, z } = Board3D.sqToXZ(to);
    const dx = x - from.x, dz = z - from.z;
    const len = Math.hypot(dx, dz);
    const axis = new THREE.Vector3(len ? dz / len : 1, 0, len ? -dx / len : 0);
    const q0 = piece.quaternion.clone();
    const qt = new THREE.Quaternion();
    const sway = Math.min(0.22, 0.06 + len * 0.035);
    return this._tween(ms, (t) => {
      const e = t * t * t * (t * (t * 6 - 15) + 10);          // smooth start and stop
      piece.position.x = from.x + dx * e;
      piece.position.z = from.z + dz * e;
      piece.position.y = from.y * (1 - e) + Math.sin(Math.PI * Math.pow(t, 0.8)) * lift;
      qt.setFromAxisAngle(axis, -Math.sin(2 * Math.PI * t) * sway * (1 - 0.3 * t));
      piece.quaternion.copy(qt).multiply(q0);
    }).then(() => {
      piece.quaternion.copy(q0);
      this._yaw(piece);
      piece.position.set(x, 0, z);
      if (land) {
        this._puff(x, z, 0.7 + lift * 0.4);
        this._settle(piece);
      }
    });
  }

  // a tiny squash-and-wobble as the heavy stone lands
  _settle(piece) {
    return this._tween(260, (t) => {
      const d = Math.sin(Math.PI * t * 1.5) * Math.pow(1 - t, 2);
      piece.scale.set(1 + 0.045 * d, 1 - 0.07 * d, 1 + 0.045 * d);
    }).then(() => piece.scale.set(1, 1, 1));
  }

  // a soft ring of stone dust where a piece lands
  _puff(x, z, power = 1) {
    if (!this._dustTex) this._dustTex = this._glowTexture();
    const n = 10;
    for (let i = 0; i < n; i++) {
      const m = new THREE.SpriteMaterial({ map: this._dustTex, color: 0xd8cdb8, transparent: true, opacity: 0, depthWrite: false });
      const sp = new THREE.Sprite(m);
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      const dist = (0.3 + Math.random() * 0.25) * power;
      sp.position.set(x + Math.cos(a) * 0.24, 0.05, z + Math.sin(a) * 0.24);
      this.scene.add(sp);
      this._tween(520 + Math.random() * 240, (t) => {
        const e = 1 - Math.pow(1 - t, 3);
        sp.position.x = x + Math.cos(a) * (0.24 + dist * e);
        sp.position.z = z + Math.sin(a) * (0.24 + dist * e);
        sp.position.y = 0.05 + 0.14 * e;
        const sc = (0.2 + 0.45 * e) * power;
        sp.scale.set(sc, sc * 0.7, 1);
        m.opacity = 0.3 * (1 - t) * Math.min(1, t * 10);
      }).then(() => { this.scene.remove(sp); m.dispose(); });
    }
  }

  _vanish(piece) {
    // gentle fade (used when no smash is wanted)
    return this._tween(380, (t) => {
      const e = this._ease(t);
      piece.scale.setScalar(1 - e * 0.98);
      piece.position.y = -0.3 * e;
      piece.rotation.z = 0.5 * e;
    }).then(() => this.scene.remove(piece));
  }

  // A captured stone piece breaks apart into chunks that fly out, bounce and settle.
  _shatter(piece, { power = 1, flat = false } = {}) {
    const box = new THREE.Box3().setFromObject(piece);
    const h = Math.max(0.3, box.max.y - box.min.y);
    let mat = null;
    piece.traverse((o) => { if (!mat && o.isMesh) mat = Array.isArray(o.material) ? o.material[0] : o.material; });
    this.scene.remove(piece);
    if (!mat) return;
    this._chunkGeo = this._chunkGeo || [
      new THREE.DodecahedronGeometry(0.14, 0),
      new THREE.IcosahedronGeometry(0.12, 0),
      new THREE.TetrahedronGeometry(0.16, 0),
      new THREE.BoxGeometry(0.18, 0.12, 0.15),
    ].map((g) => this._plain(g));
    const c = piece.position;
    const n = 16 + Math.floor(Math.random() * 6);
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(this._chunkGeo[i % this._chunkGeo.length], mat);
      m.castShadow = true;
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 0.18;
      const y = flat ? 0.04 + Math.random() * 0.08 : 0.05 + Math.random() * h * 0.9;
      m.position.set(c.x + Math.cos(a) * r, y, c.z + Math.sin(a) * r);
      m.scale.setScalar((0.6 + Math.random() * 0.9) * (flat ? 1.1 : 1));
      if (flat) m.scale.y *= 0.45;
      m.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      const sp = (1.2 + Math.random() * 1.8) * power;
      this.debris.push({
        mesh: m,
        v: new THREE.Vector3(Math.cos(a) * sp, (flat ? 1.2 : 2.2) * power + Math.random() * 2, Math.sin(a) * sp),
        spin: new THREE.Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14),
        size: m.scale.x,
        age: 0,
        life: 1.4 + Math.random() * 0.6,
      });
      this.scene.add(m);
    }
    this.shake(0.06 * power, 260);
  }

  // A quick camera shake (strength in world units).
  shake(amp, ms) { this._shakeFx = { amp, ms, start: performance.now() }; }

  _updateDebris(dt) {
    if (!this.debris.length) return;
    const g = 9.8;
    this.debris = this.debris.filter((d) => {
      d.age += dt;
      const p = d.mesh.position;
      d.v.y -= g * dt;
      p.addScaledVector(d.v, dt);
      d.mesh.rotation.x += d.spin.x * dt;
      d.mesh.rotation.y += d.spin.y * dt;
      d.mesh.rotation.z += d.spin.z * dt;
      if (p.y < 0.06) {                // bounce on the board, losing energy
        p.y = 0.06;
        d.v.y = Math.abs(d.v.y) * 0.35;
        d.v.x *= 0.6; d.v.z *= 0.6;
        d.spin.multiplyScalar(0.6);
      }
      const fade = d.age > d.life - 0.4 ? Math.max(0, (d.life - d.age) / 0.4) : 1;
      d.mesh.scale.setScalar(d.size * fade);
      if (d.age >= d.life) { this.scene.remove(d.mesh); return false; }
      return true;
    });
  }

  // Animate a chess.js verbose move. Returns a promise that resolves when done.
  async animateMove(m) {
    const piece = this.pieces[m.from];
    if (!piece) return;
    delete this.pieces[m.from];

    // what gets captured (en passant captures a pawn beside the target square)
    let capSq = null;
    if (m.flags.includes("e")) capSq = m.to[0] + m.from[1];
    else if (m.captured) capSq = m.to;
    const captured = capSq ? this.pieces[capSq] : null;
    if (captured) delete this.pieces[capSq];

    const dist = Math.hypot(m.to.charCodeAt(0) - m.from.charCodeAt(0), m.to[1] - m.from[1]);
    const ms = 380 + dist * 60;
    const lift = m.piece === "n" ? 0.9 : 0.25 + dist * 0.04;
    const impact = () => { if (this.onImpact) this.onImpact(m); };

    const jobs = [];
    if (captured && m.piece === "n") {
      jobs.push(this._knightStomp(piece, captured, m.to, dist, impact));
    } else if (captured) {
      jobs.push(this._attack(piece, captured, m.to, m.piece, ms, impact));
    } else {
      jobs.push(this._slide(piece, m.to, lift, ms));
    }

    // castling: the rook jumps over too
    if (m.flags.includes("k") || m.flags.includes("q")) {
      const rank = m.from[1];
      const rf = m.flags.includes("k") ? "h" + rank : "a" + rank;
      const rt = m.flags.includes("k") ? "f" + rank : "d" + rank;
      const rook = this.pieces[rf];
      if (rook) {
        delete this.pieces[rf];
        rook.userData.square = rt;
        this.pieces[rt] = rook;
        jobs.push(new Promise((r) => setTimeout(r, 120)).then(() => this._slide(rook, rt, 0.5, ms)));
      }
    }

    piece.userData.square = m.to;
    this.pieces[m.to] = piece;
    await Promise.all(jobs);

    // promotion: swap the pawn for the new piece
    if (m.promotion) {
      this.scene.remove(piece);
      const np = this._placeNew(m.to, m.promotion, m.color);
      np.scale.setScalar(0.01);
      await this._tween(320, (t) => np.scale.setScalar(0.01 + this._ease(t) * 0.99));
    }
  }

  // Which way a piece faces (turn around the vertical axis), cleaned of any leftover tilt.
  _yaw(piece) {
    const f = new THREE.Vector3(0, 0, 1).applyQuaternion(piece.quaternion);
    const ry = Math.atan2(f.x, f.z);
    piece.rotation.set(0, ry, 0);
    return ry;
  }

  // Walk a piece to a point on the board (not necessarily a square centre).
  _walkTo(piece, x, z, ms, lift = 0.12) {
    const from = piece.position.clone();
    return this._tween(ms, (t) => {
      const e = t * t * t * (t * (t * 6 - 15) + 10);
      piece.position.x = from.x + (x - from.x) * e;
      piece.position.z = from.z + (z - from.z) * e;
      piece.position.y = Math.sin(Math.PI * t) * lift;
    });
  }

  // Every piece (except the knight, which stomps) fights in its own way:
  // it marches up, turns to face its victim, winds up and strikes, and the victim shatters.
  //   pawn: spear thrust    rook: battering-ram charge    bishop: overhead staff blow
  //   queen: spinning sweep king: two-handed sword chop
  async _attack(piece, victim, to, type, ms, impact) {
    const vx = victim.position.x, vz = victim.position.z;
    const { x: tx, z: tz } = Board3D.sqToXZ(to);
    const dx = vx - piece.position.x, dz = vz - piece.position.z;
    const len = Math.hypot(dx, dz) || 1;
    const ux = dx / len, uz = dz / len;
    const gap = type === "r" ? 0.75 : 0.62;                 // where it stops to strike from
    const sx = vx - ux * gap, sz = vz - uz * gap;
    const ry0 = this._yaw(piece);
    piece.rotation.order = "YXZ";
    // face the victim (shortest turn)
    let face = Math.atan2(ux, uz);
    while (face - ry0 > Math.PI) face -= Math.PI * 2;
    while (face - ry0 < -Math.PI) face += Math.PI * 2;

    // 1. march up while turning to face the victim
    const walkMs = Math.max(260, ms * 0.8);
    await Promise.all([
      this._walkTo(piece, sx, sz, walkMs, 0.12),
      this._tween(walkMs * 0.6, (t) => { piece.rotation.y = ry0 + (face - ry0) * this._ease(t); }),
    ]);
    piece.position.y = 0;
    const at = (k) => { piece.position.x = sx + ux * k; piece.position.z = sz + uz * k; };
    const hit = (power, shake, flat = false) => {
      impact();
      this._shatter(victim, { power, flat });
      this.shake(shake, 260);
      this._puff(vx, vz, 1.1);
    };

    // 2. wind up and strike
    if (type === "p") {
      await this._tween(170, (t) => { const e = this._ease(t); piece.rotation.x = -0.14 * e; at(-0.08 * e); });
      await this._tween(90, (t) => { piece.rotation.x = -0.14 + 0.38 * t; at(-0.08 + 0.4 * t); });
      hit(0.9, 0.05);
    } else if (type === "r") {
      await this._tween(200, (t) => { const e = this._ease(t); at(-0.18 * e); piece.scale.set(1 + 0.05 * e, 1 - 0.07 * e, 1 + 0.05 * e); });
      await this._tween(130, (t) => { at(-0.18 + 0.68 * t * t); piece.scale.set(1.05 - 0.05 * t, 0.93 + 0.07 * t, 1.05 - 0.05 * t); });
      hit(1.3, 0.12);
      await this._tween(120, (t) => at(0.5 - 0.1 * this._ease(t)));
    } else if (type === "b") {
      await this._tween(240, (t) => { const e = this._ease(t); piece.rotation.x = -0.32 * e; piece.position.y = 0.06 * e; });
      await this._tween(100, (t) => { piece.rotation.x = -0.32 + 0.8 * t * t; at(0.12 * t); piece.position.y = 0.06 * (1 - t); });
      hit(1, 0.08);
    } else if (type === "q") {
      await this._tween(160, (t) => { piece.rotation.x = -0.12 * this._ease(t); });
      await this._tween(320, (t) => {
        const e = t * t;
        piece.rotation.y = face + e * Math.PI * 2;
        piece.rotation.x = -0.12 + 0.3 * t;
        at(0.22 * t);
        piece.position.y = Math.sin(Math.PI * t) * 0.12;
      });
      piece.rotation.y = face;
      hit(1.1, 0.09);
    } else {
      await this._tween(280, (t) => { const e = this._ease(t); piece.rotation.x = -0.4 * e; piece.position.y = 0.14 * e; at(-0.05 * e); });
      await this._tween(110, (t) => { piece.rotation.x = -0.4 + 0.95 * t * t; piece.position.y = 0.14 * (1 - t); at(-0.05 + 0.2 * t); });
      hit(1.4, 0.16, true);
    }

    // 3. settle back up and step onto the square, turning back to face the enemy lines
    await this._tween(160, (t) => { piece.rotation.x *= 1 - this._ease(t); });
    piece.rotation.x = 0;
    const ry1 = piece.rotation.y;
    await Promise.all([
      this._walkTo(piece, tx, tz, 300, 0.08),
      this._tween(300, (t) => { piece.rotation.y = ry1 + (ry0 - ry1) * this._ease(t); }),
    ]);
    piece.rotation.set(0, ry0, 0);
    piece.rotation.order = "XYZ";
    piece.position.set(tx, 0, tz);
    piece.scale.set(1, 1, 1);
    this._puff(tx, tz, 0.7);
    this._settle(piece);
  }

  // The knight leaps high, comes crashing down on its target, squashes it flat,
  // and the flattened piece bursts into stone chunks.
  async _knightStomp(knight, victim, to, dist, impact) {
    const from = knight.position.clone();
    const { x, z } = Board3D.sqToXZ(to);
    const up = 520 + dist * 40;
    const ry0 = this._yaw(knight);     // keep the way the knight faces
    // 1. crouch
    await this._tween(110, (t) => knight.scale.set(1 + 0.12 * t, 1 - 0.2 * t, 1 + 0.12 * t));
    // 2. big leap, spinning a little, landing right on top of the victim
    const vh = new THREE.Box3().setFromObject(victim);
    const top = Math.max(0.3, vh.max.y - vh.min.y);
    await this._tween(up, (t) => {
      const e = t * t * (3 - 2 * t);
      knight.position.x = from.x + (x - from.x) * e;
      knight.position.z = from.z + (z - from.z) * e;
      knight.position.y = from.y * (1 - t) + Math.sin(Math.PI * t) * 2.0 + top * t;
      knight.rotation.y = ry0 + Math.sin(Math.PI * t) * 0.6;
      const k = Math.min(1, t * 4);   // spring out of the crouch, stretched while flying
      const stretch = 1 + 0.1 * Math.sin(Math.PI * t);
      knight.scale.set(1.12 - 0.12 * k, (0.8 + 0.2 * k) * stretch, 1.12 - 0.12 * k);
    });
    knight.rotation.y = ry0;
    impact();
    // 3. stomp: the victim gets squished flat while the knight sinks down onto the board
    const vs = victim.scale.clone();
    await this._tween(150, (t) => {
      const e = 1 - Math.pow(1 - t, 3);
      victim.scale.set(vs.x * (1 + 0.8 * e), vs.y * (1 - 0.88 * e), vs.z * (1 + 0.8 * e));
      knight.position.y = top * (1 - e);
      knight.scale.set(1 + 0.18 * e, 1 - 0.22 * e, 1 + 0.18 * e);
    });
    this.shake(0.1, 320);
    this._puff(x, z, 1.4);
    // 4. the pancake bursts, the knight bounces back to shape
    this._shatter(victim, { power: 0.8, flat: true });
    await this._tween(260, (t) => {
      const b = Math.sin(Math.PI * t) * (1 - t);
      knight.position.y = b * 0.25;
      knight.scale.set(1.18 - 0.18 * t, 0.78 + 0.22 * t + b * 0.1, 1.18 - 0.18 * t);
    });
    knight.position.y = 0;
    knight.scale.set(1, 1, 1);
  }

  // Play a move backwards (for takebacks). `m` is the chess.js move that was undone.
  async animateUndo(m) {
    let piece = this.pieces[m.to];
    if (!piece) return;
    delete this.pieces[m.to];
    const jobs = [];

    // a promoted piece turns back into a pawn
    if (m.promotion) {
      this.scene.remove(piece);
      piece = this._placeNew(m.to, "p", m.color);
      delete this.pieces[m.to];
    }
    piece.userData.square = m.from;
    this.pieces[m.from] = piece;
    const dist = Math.hypot(m.to.charCodeAt(0) - m.from.charCodeAt(0), m.to[1] - m.from[1]);
    const ms = 150 + dist * 20; // takebacks are quicker than normal moves
    jobs.push(this._slide(piece, m.from, m.piece === "n" ? 0.5 : 0.1, ms, { land: false }));

    // castling: rook goes home
    if (m.flags.includes("k") || m.flags.includes("q")) {
      const rank = m.from[1];
      const rf = m.flags.includes("k") ? "h" + rank : "a" + rank;
      const rt = m.flags.includes("k") ? "f" + rank : "d" + rank;
      const rook = this.pieces[rt];
      if (rook) {
        delete this.pieces[rt];
        rook.userData.square = rf;
        this.pieces[rf] = rook;
        jobs.push(this._slide(rook, rf, 0.4, ms, { land: false }));
      }
    }

    // a captured piece rises back up
    const capSq = m.flags.includes("e") ? m.to[0] + m.from[1] : m.captured ? m.to : null;
    if (capSq) {
      const back = this._placeNew(capSq, m.captured, m.color === "w" ? "b" : "w");
      back.scale.setScalar(0.01);
      jobs.push(new Promise((r) => setTimeout(r, ms * 0.25)).then(() =>
        this._tween(170, (t) => back.scale.setScalar(0.01 + this._ease(t) * 0.99))));
    }
    await Promise.all(jobs);
  }

  // ---------------------------------------------------------------- loop
  _resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = w + "px";
    this.renderer.domElement.style.height = h + "px";
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    // keep the whole board in view: back the camera up on narrower windows
    const fit = 13.2 * Math.max(1, 1.45 / this.camera.aspect) * (this.topView ? 1.12 : 1);
    this.controls.minDistance = fit;
    this.controls.maxDistance = fit;
    const dir = this.camera.position.clone().sub(this.controls.target).normalize();
    this.camera.position.copy(this.controls.target).addScaledVector(dir, fit);
    this.scene.fog.near = fit + 2;
    this.scene.fog.far = fit + 26;
  }

  _loop(now) {
    this.tweens = this.tweens.filter((tw) => {
      const t = Math.min(1, (now - tw.start) / tw.ms);
      tw.update(t);
      if (t >= 1) { tw.resolve(); return false; }
      return true;
    });
    // your pieces rise a little under the mouse, and more when selected
    for (const sq in this.pieces) {
      const body = this.pieces[sq].userData.body;
      if (!body) continue;
      const mine = this.canDrag && this.canDrag(sq);
      const target = sq === this._select ? 0.16 : sq === this._hoverSq && mine ? 0.07 : 0;
      body.position.y += (target - body.position.y) * 0.2;
    }
    const dt = Math.min(0.05, (now - (this._lastFrame || now)) / 1000);
    this._lastFrame = now;
    this._updateDebris(dt);
    if (this.onFrame) this.onFrame(now, dt);
    if (this.flames) this.flames.forEach((f) => {
      const k = 1 + 0.08 * Math.sin(now / 90 + f.seed) + 0.05 * Math.sin(now / 37 + f.seed * 3);
      f.flame.scale.set(0.22 * f.size * (2 - k), 0.44 * f.size * k, 1);
      f.halo.material.opacity = 0.4 + 0.08 * Math.sin(now / 70 + f.seed);
    });
    if (this.embers) {
      const p = this.embers.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const e = this._emberSeed[i];
        let y = p.getY(i) + e.speed * dt;
        if (y > 9) y = -4;
        p.setY(i, y);
        p.setX(i, p.getX(i) + Math.sin(now / 1400 + e.sway) * 0.12 * dt);
      }
      p.needsUpdate = true;
    }
    this.controls.update();
    // camera shake: nudge the camera just for this frame
    let off = null;
    if (this._shakeFx) {
      const k = (now - this._shakeFx.start) / this._shakeFx.ms;
      if (k >= 1) this._shakeFx = null;
      else {
        const a = this._shakeFx.amp * (1 - k);
        off = new THREE.Vector3((Math.random() - 0.5) * a, (Math.random() - 0.5) * a, (Math.random() - 0.5) * a);
        this.camera.position.add(off);
      }
    }
    this.renderer.render(this.scene, this.camera);
    if (off) this.camera.position.sub(off);
    requestAnimationFrame((t) => this._loop(t));
  }
}
