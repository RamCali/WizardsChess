// Wizards Chess — the 3D board.
// Builds the scene (chamber, board, pieces, lights), handles clicks on squares,
// and animates moves smoothly. Chess rules live elsewhere (chess.js + game.js).

class Board3D {
  constructor(container) {
    this.container = container;
    this.pieces = {};          // square -> piece group
    this.tweens = [];          // running animations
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
        bumpMap: this._carveTexture(3), bumpScale: 0.018,
      }),
      black: new THREE.MeshStandardMaterial({
        color: 0x0f0d13, roughness: 0.5, metalness: 0,
        map: this._marbleTexture("#ffffff", "#8a8498", 21, 0.3), envMapIntensity: 0.35,
        bumpMap: this._carveTexture(8), bumpScale: 0.018,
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
      const flame = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xffd08a })
      );
      flame.scale.y = 1.6;
      flame.position.copy(light.position);
      s.add(flame);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: this._glowTexture(), color: 0xff9a48, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      halo.scale.set(2.6, 2.6, 1);
      halo.position.copy(light.position);
      s.add(halo);
    });

    // distant glowing archway
    const arch = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this._glowTexture(), color: 0x6f7cff, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    arch.scale.set(14, 10, 1);
    arch.position.set(0, 4, -22);
    s.add(arch);
    this.arch = arch;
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
  _lathe(base, body, smooth = true) {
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
    const g = new THREE.LatheGeometry(pts, 64);
    g.computeVertexNormals();
    return g;
  }

  _base(R) {
    return [[0, 0], [R, 0], [R, 0.05], [R - 0.02, 0.08], [R - 0.035, 0.1], [R - 0.08, 0.14]];
  }

  _buildPieceTemplates() {
    const parts = {};
    const gems = { p: [], r: [], n: [], b: [], q: [], k: [] };
    const sphere = (r, y) => { const g = new THREE.SphereGeometry(r, 32, 24); g.translate(0, y, 0); return g; };
    const box = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g; };

    parts.p = [
      this._lathe(this._base(0.35), [[0.21, 0.2], [0.15, 0.3], [0.12, 0.4], [0.19, 0.43], [0.19, 0.46], [0.1, 0.49], [0, 0.495]]),
      sphere(0.15, 0.61),
    ];

    const rook = [
      this._lathe(this._base(0.38), [[0.27, 0.2], [0.24, 0.3], [0.22, 0.6]], true),
      this._lathe([[0.22, 0.6], [0.29, 0.66], [0.29, 0.86], [0.21, 0.86], [0.21, 0.8], [0, 0.8]], [], false),
    ];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const g = box(0.12, 0.1, 0.1, 0, 0.91, 0);
      const m =new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0.245, 0, 0));
      g.applyMatrix4(m);
      rook.push(g);
    }
    parts.r = rook;
    gems.r = [];

    // knight: turned pedestal + carved horse head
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
      depth: 0.2, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.035, bevelSegments: 5, curveSegments: 40,
    });
    headGeo.translate(0, 0.24, -0.1);
    parts.n = [
      this._lathe(this._base(0.37), [[0.26, 0.2], [0.24, 0.25], [0, 0.26]]),
      headGeo,
    ];
    gems.n = [
      sphere(0.034, 0).translate(-0.12, 0.86, 0.13),  // eyes
      sphere(0.034, 0).translate(-0.12, 0.86, -0.13),
    ];

    parts.b = [
      this._lathe(this._base(0.37), [[0.22, 0.2], [0.16, 0.36], [0.11, 0.62], [0.2, 0.66], [0.2, 0.69], [0.1, 0.72],
        [0.14, 0.78], [0.17, 0.86], [0.15, 0.95], [0.1, 1.02], [0.04, 1.06], [0, 1.07]]),
    ];
    gems.b = [sphere(0.06, 1.11)];

    const queen = [
      this._lathe(this._base(0.4), [[0.26, 0.2], [0.18, 0.4], [0.12, 0.78], [0.23, 0.82], [0.23, 0.86], [0.13, 0.89],
        [0.15, 0.96], [0.23, 1.12], [0.18, 1.14], [0, 1.09]]),
      sphere(0.08, 1.2),
    ];
    queen.pop(); // orb becomes a gem
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const spike = new THREE.ConeGeometry(0.04, 0.13, 12);
      spike.translate(Math.cos(a) * 0.205, 1.19, Math.sin(a) * 0.205);
      queen.push(spike);
    }
    parts.q = queen;
    gems.q = [sphere(0.09, 1.21)];

    parts.k = [
      this._lathe(this._base(0.4), [[0.27, 0.2], [0.19, 0.42], [0.13, 0.86], [0.24, 0.9], [0.24, 0.94], [0.14, 0.97],
        [0.16, 1.04], [0.21, 1.18], [0.17, 1.2], [0, 1.17]]),
      box(0.09, 0.34, 0.09, 0, 1.36, 0),
      box(0.27, 0.09, 0.09, 0, 1.4, 0),
    ];
    gems.k = [];

    // carved decorative bead rings
    const bead = (R, y, tube = 0.022) => {
      const g = new THREE.TorusGeometry(R, tube, 12, 64);
      g.rotateX(Math.PI / 2);
      g.translate(0, y, 0);
      return g;
    };
    parts.p.push(bead(0.215, 0.2));
    parts.r.push(bead(0.27, 0.2), bead(0.225, 0.6, 0.026));
    parts.n.push(bead(0.255, 0.21));
    parts.b.push(bead(0.22, 0.2), bead(0.12, 0.62, 0.02));
    parts.q.push(bead(0.26, 0.2), bead(0.125, 0.79, 0.022));
    parts.k.push(bead(0.27, 0.2), bead(0.135, 0.87, 0.022));

    this.templates = parts;
    this.gemTemplates = gems;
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
    // invisible, generous click area so pieces are easy to grab
    const H = { p: 0.8, r: 1.0, n: 1.1, b: 1.2, q: 1.32, k: 1.55 }[type];
    if (!this._hitMat) this._hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, H + 0.1, 12), this._hitMat);
    hit.position.y = (H + 0.1) / 2;
    group.add(hit);
    if (type === "n") group.rotation.y = color === "w" ? -Math.PI / 4 : (3 * Math.PI) / 4; // knights face the enemy, turned so you see the head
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
    const k = dist / Math.hypot(10.5, 10);
    const target = new THREE.Vector3(0, 10.5 * k, (color === "w" ? 10 : -10) * k);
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

  // ---------------------------------------------------------------- animation
  _ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  _tween(ms, update) {
    return new Promise((resolve) => {
      this.tweens.push({ start: performance.now(), ms, update, resolve });
    });
  }

  _slide(piece, to, lift, ms) {
    const from = piece.position.clone();
    const { x, z } = Board3D.sqToXZ(to);
    return this._tween(ms, (t) => {
      const e = this._ease(t);
      piece.position.x = from.x + (x - from.x) * e;
      piece.position.z = from.z + (z - from.z) * e;
      piece.position.y = from.y * (1 - e) + Math.sin(Math.PI * e) * lift;
    });
  }

  _vanish(piece) {
    // captured: the piece crumbles down into the board
    return this._tween(380, (t) => {
      const e = this._ease(t);
      piece.scale.setScalar(1 - e * 0.98);
      piece.position.y = -0.3 * e;
      piece.rotation.z = 0.5 * e;
    }).then(() => this.scene.remove(piece));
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
    const ms = 320 + dist * 55;
    const lift = m.piece === "n" ? 0.9 : 0.25 + dist * 0.04;

    const jobs = [this._slide(piece, m.to, lift, ms)];
    if (captured) jobs.push(new Promise((r) => setTimeout(r, ms * 0.6)).then(() => this._vanish(captured)));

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
    jobs.push(this._slide(piece, m.from, m.piece === "n" ? 0.5 : 0.1, ms));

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
        jobs.push(this._slide(rook, rf, 0.4, ms));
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
    const fit = 13.2 * Math.max(1, 1.45 / this.camera.aspect);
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
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame((t) => this._loop(t));
  }
}
