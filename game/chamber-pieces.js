// Wizards Chess — the Enchanted Chamber's stone, marble and wizard pieces.
// Shared by chamber.html and the Play Bots board in the other game modes (game/chamber-style.js),
// so both use exactly the same pieces. Needs a global THREE (any version from r128 to r160).
// Exposes window.ChamberArt.

(() => {
  const THREE = window.THREE;
  // =========================================================================
  // 2. PROCEDURAL STONE & MARBLE TEXTURES
  // =========================================================================
  function createStoneTexture({ baseColor, veinColor, speckleColor, roughness = false }) {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = Math.random() * 2.2;
      ctx.fillStyle = speckleColor;
      ctx.globalAlpha = Math.random() * 0.14;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = veinColor;
    for (let v = 0; v < 22; v++) {
      ctx.globalAlpha = 0.08 + Math.random() * 0.12;
      ctx.lineWidth = 0.8 + Math.random() * 2.4;
      ctx.beginPath();
      let x = Math.random() * size;
      let y = Math.random() * size;
      ctx.moveTo(x, y);
      for (let s = 0; s < 10; s++) {
        x += (Math.random() - 0.5) * 90;
        y += (Math.random() - 0.5) * 90;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (!roughness) {
      if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace; // three r152+
      else tex.encoding = THREE.sRGBEncoding;                           // older three (Play Bots board)
    }
    return tex;
  }

  const ivoryAlbedo = createStoneTexture({
    baseColor: '#d9ceb8',
    veinColor: '#8d7d63',
    speckleColor: '#5c503e'
  });
  const obsidianAlbedo = createStoneTexture({
    baseColor: '#29272e',
    veinColor: '#524b44',
    speckleColor: '#0e0d11'
  });
  const bumpTex = createStoneTexture({
    baseColor: '#808080',
    veinColor: '#303030',
    speckleColor: '#d0d0d0',
    roughness: true
  });

  const whitePieceMat = new THREE.MeshStandardMaterial({
    map: ivoryAlbedo,
    bumpMap: bumpTex,
    bumpScale: 0.018,
    roughness: 0.52,
    metalness: 0.08
  });

  const blackPieceMat = new THREE.MeshStandardMaterial({
    map: obsidianAlbedo,
    bumpMap: bumpTex,
    bumpScale: 0.022,
    roughness: 0.44,
    metalness: 0.18
  });

  const bronzeAccentMat = new THREE.MeshStandardMaterial({
    color: 0x8c6d3f,
    roughness: 0.38,
    metalness: 0.72
  });

  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x3b3840,
    roughness: 0.4,
    metalness: 0.75
  });

  // =========================================================================
  // 3. STONE-CARVED WIZARD PIECES (Ram's designs: pedestal, pawn, rook,
  //    knight, bishop; queen and king carved to match)
  // =========================================================================
  // Weathered micro-pitting bump map shared by every piece
  function createPieceStoneBump() {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 25000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const radius = Math.random() * 2.5;
      const shade = Math.floor(Math.random() * 255);
      ctx.fillStyle = `rgba(${shade},${shade},${shade},0.15)`;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    return texture;
  }
  const pieceStoneBump = createPieceStoneBump();

  // Aged ivory/limestone vs. dark obsidian/basalt
  const whiteStonePieceMat = new THREE.MeshStandardMaterial({
    color: 0xd8cfc0,
    roughness: 0.65,
    metalness: 0.05,
    bumpMap: pieceStoneBump,
    bumpScale: 0.03
  });
  const blackStonePieceMat = new THREE.MeshStandardMaterial({
    color: 0x26282e,
    roughness: 0.5,
    metalness: 0.15,
    bumpMap: pieceStoneBump,
    bumpScale: 0.03
  });

  // The designs are drawn about 2.5x board size; this shrinks them to fit a square.
  const PIECE_SCALE = 0.4;

  // Every piece of the same kind shares its geometry, so 32 pieces stay cheap.
  const pieceGeoCache = new Map();
  function cachedGeo(key, make) {
    if (!pieceGeoCache.has(key)) pieceGeoCache.set(key, make());
    return pieceGeoCache.get(key);
  }
  function latheGeo(key, points, segments = 32) {
    return cachedGeo(key, () => {
      const geo = new THREE.LatheGeometry(points.map((p) => new THREE.Vector2(p[0], p[1])), segments);
      geo.computeVertexNormals();
      return geo;
    });
  }

  const PEDESTAL_PROFILE = [
    [0.0, 0.0], [1.0, 0.0], [1.05, 0.15], [0.95, 0.25],
    [0.98, 0.35], [0.80, 0.55], [0.85, 0.65], [0.72, 0.75], [0.0, 0.75]
  ];

  function buildWizardPiece(type, color) {
    const mat = color === 'w' ? whiteStonePieceMat : blackStonePieceMat;
    const metalMat = color === 'w' ? bronzeAccentMat : darkIronMat;
    const root = new THREE.Group();
    root.userData = { type, color };

    // Everything below is authored in design units and scaled down once here.
    const carved = new THREE.Group();
    carved.scale.setScalar(PIECE_SCALE);
    root.add(carved);

    function add(geo, m = mat, opts = {}) {
      const mesh = new THREE.Mesh(geo, m);
      mesh.castShadow = opts.shadow !== false;
      if (opts.receive) mesh.receiveShadow = true;
      (opts.parent || carved).add(mesh);
      return mesh;
    }
    function addLathe(key, profile, segments) {
      return add(latheGeo(key, profile, segments));
    }
    function addPedestal(scale) {
      const ped = add(latheGeo('pedestal', PEDESTAL_PROFILE, 36), mat, { receive: true });
      ped.scale.setScalar(scale);
    }

    // Weapons stay so the capture strike still has something to swing.
    const weaponPivot = new THREE.Group();
    carved.add(weaponPivot);

    if (type === 'p') {
      // Hooded / helmeted foot soldier
      addPedestal(0.85);
      addLathe('pawn-body', [[0.62, 0.6], [0.65, 1.0], [0.50, 1.6], [0.55, 1.75], [0.35, 1.85]], 24);
      addLathe('pawn-head', [[0.32, 1.85], [0.38, 2.1], [0.34, 2.35], [0.15, 2.55], [0.0, 2.6]], 24);
      const visor = add(cachedGeo('pawn-visor', () => new THREE.BoxGeometry(0.45, 0.12, 0.3)));
      visor.position.set(0, 2.22, 0.25);

      weaponPivot.position.set(0.66, 1.35, 0.2);
      weaponPivot.rotation.x = 0.25;
      add(cachedGeo('pawn-hilt', () => new THREE.BoxGeometry(0.4, 0.1, 0.1)), metalMat, { parent: weaponPivot });
      const blade = add(cachedGeo('pawn-blade', () => new THREE.BoxGeometry(0.11, 1.4, 0.22)), metalMat, { parent: weaponPivot });
      blade.position.y = 0.7;
    } else if (type === 'r') {
      // Fortified citadel tower
      addPedestal(1.0);
      addLathe('rook-tower', [[0.72, 0.7], [0.68, 1.2], [0.58, 2.4], [0.72, 2.6], [0.72, 2.8], [0.55, 2.8], [0.0, 2.8]], 32);
      const merlonGeo = cachedGeo('rook-merlon', () => new THREE.BoxGeometry(0.24, 0.32, 0.16));
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const merlon = add(merlonGeo);
        merlon.position.set(Math.cos(angle) * 0.64, 2.95, Math.sin(angle) * 0.64);
        merlon.rotation.y = -angle + Math.PI / 2;
      }
    } else if (type === 'n') {
      // Armored warhorse
      addPedestal(1.0);
      const horseGeo = cachedGeo('knight-horse', () => {
        const shape = new THREE.Shape();
        shape.moveTo(-0.45, 0.7);
        shape.lineTo(0.45, 0.7);   // Chest base
        shape.lineTo(0.55, 1.4);   // Chest curve
        shape.lineTo(0.35, 2.0);   // Throat
        shape.lineTo(0.65, 2.15);  // Muzzle bottom
        shape.lineTo(0.72, 2.35);  // Nose
        shape.lineTo(0.25, 2.75);  // Forehead
        shape.lineTo(0.15, 3.05);  // Ears tip
        shape.lineTo(-0.05, 2.8);  // Back of head
        shape.lineTo(-0.35, 2.2);  // Arched mane
        shape.lineTo(-0.52, 1.4);  // Back
        shape.closePath();
        const geo = new THREE.ExtrudeGeometry(shape, {
          steps: 2, depth: 0.36, bevelEnabled: true,
          bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 4
        });
        geo.center();
        return geo;
      });
      const horse = add(horseGeo);
      horse.position.set(0, 1.85, 0);
      // Side-on so the horse's profile reads from the player's seat
      horse.rotation.y = 0;

      weaponPivot.position.set(0.5, 2.0, 0.1);
      const lance = add(cachedGeo('knight-lance', () => new THREE.ConeGeometry(0.09, 2.2, 8)), metalMat, { parent: weaponPivot });
      lance.rotation.x = Math.PI / 2 - 0.18;
      lance.position.set(0, 0.2, 0.75);
    } else if (type === 'b') {
      // Mitred cleric / sorcerer
      addPedestal(0.95);
      addLathe('bishop-robe', [[0.68, 0.7], [0.62, 1.5], [0.45, 2.3], [0.58, 2.45], [0.35, 2.6]], 32);
      addLathe('bishop-mitre', [[0.36, 2.6], [0.44, 2.9], [0.35, 3.3], [0.12, 3.65], [0.0, 3.75]], 24);
      const finial = add(cachedGeo('bishop-finial', () => new THREE.SphereGeometry(0.1, 12, 10)));
      finial.position.y = 3.8;

      weaponPivot.position.set(0.7, 1.8, 0.3);
      const staff = add(cachedGeo('bishop-staff', () => new THREE.CylinderGeometry(0.06, 0.075, 3.2, 10)), metalMat, { parent: weaponPivot });
      staff.position.y = 0.45;
      const crook = add(cachedGeo('bishop-crook', () => new THREE.TorusGeometry(0.22, 0.06, 8, 16, Math.PI * 1.45)), metalMat, { parent: weaponPivot });
      crook.position.y = 2.1;
    } else if (type === 'q') {
      // Sorceress queen: flowing gown, ruffed collar, spiked coronet
      addPedestal(1.0);
      addLathe('queen-gown', [
        [0.70, 0.7], [0.66, 1.2], [0.52, 1.9], [0.40, 2.4],
        [0.46, 2.62], [0.64, 2.78], [0.58, 2.86], [0.28, 2.92]
      ], 32);
      addLathe('queen-head', [[0.27, 2.9], [0.34, 3.06], [0.32, 3.26], [0.22, 3.4], [0.0, 3.44]], 24);
      addLathe('queen-coronet', [[0.31, 3.22], [0.38, 3.44], [0.34, 3.46], [0.28, 3.26]], 32);
      const spikeGeo = cachedGeo('queen-spike', () => new THREE.ConeGeometry(0.06, 0.3, 6));
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const spike = add(spikeGeo);
        spike.position.set(Math.cos(a) * 0.35, 3.58, Math.sin(a) * 0.35);
      }
      const orb = add(cachedGeo('queen-orb', () => new THREE.SphereGeometry(0.13, 14, 12)));
      orb.position.y = 3.56;

      weaponPivot.position.set(0.62, 2.0, 0.35);
      const scepter = add(cachedGeo('queen-scepter', () => new THREE.CylinderGeometry(0.055, 0.065, 1.9, 10)), metalMat, { parent: weaponPivot });
      scepter.position.y = 0.6;
      const gem = add(cachedGeo('queen-gem', () => new THREE.OctahedronGeometry(0.19, 0)), metalMat, { parent: weaponPivot });
      gem.position.y = 1.6;
    } else if (type === 'k') {
      // Warlock king: heavy mantle, battlemented crown, orb and cross
      addPedestal(1.05);
      addLathe('king-robe', [
        [0.74, 0.75], [0.70, 1.3], [0.54, 2.1], [0.50, 2.5],
        [0.66, 2.7], [0.68, 2.85], [0.34, 2.98]
      ], 32);
      addLathe('king-head', [[0.32, 2.96], [0.38, 3.18], [0.36, 3.38], [0.0, 3.42]], 24);
      addLathe('king-crown', [[0.35, 3.3], [0.44, 3.62], [0.40, 3.64], [0.32, 3.34]], 32);
      const pointGeo = cachedGeo('king-point', () => new THREE.BoxGeometry(0.16, 0.2, 0.08));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const point = add(pointGeo);
        point.position.set(Math.cos(a) * 0.41, 3.72, Math.sin(a) * 0.41);
        point.rotation.y = -a + Math.PI / 2;
      }
      addLathe('king-dome', [[0.34, 3.4], [0.31, 3.64], [0.16, 3.84], [0.0, 3.88]], 24);
      const orb = add(cachedGeo('king-orb', () => new THREE.SphereGeometry(0.12, 14, 12)));
      orb.position.y = 3.96;
      const crossV = add(cachedGeo('king-cross-v', () => new THREE.BoxGeometry(0.1, 0.46, 0.1)));
      crossV.position.y = 4.28;
      const crossH = add(cachedGeo('king-cross-h', () => new THREE.BoxGeometry(0.34, 0.1, 0.1)));
      crossH.position.y = 4.34;

      weaponPivot.position.set(0.68, 2.05, 0.6);
      weaponPivot.rotation.z = 0.42;
      add(cachedGeo('king-guard', () => new THREE.BoxGeometry(0.6, 0.12, 0.15)), metalMat, { parent: weaponPivot });
      const kingBlade = add(cachedGeo('king-blade', () => new THREE.BoxGeometry(0.16, 1.95, 0.27)), metalMat, { parent: weaponPivot });
      kingBlade.position.y = 0.9;
    }

    root.rotation.y = color === 'w' ? Math.PI : 0;
    root.userData.weaponPivot = weaponPivot;
    return root;
  }

  // three r152+ treats hex colors as sRGB; older three (the Play Bots board, r128) uses them as-is.
  // Convert so the stone looks the same on both.
  if (Number(THREE.REVISION) < 152) {
    [whitePieceMat, blackPieceMat, bronzeAccentMat, darkIronMat, whiteStonePieceMat, blackStonePieceMat]
      .forEach((m) => m.color.convertSRGBToLinear());
  }

  window.ChamberArt = { createStoneTexture, ivoryAlbedo, obsidianAlbedo, bumpTex, whitePieceMat, blackPieceMat, bronzeAccentMat, darkIronMat, pieceStoneBump, whiteStonePieceMat, blackStonePieceMat, PIECE_SCALE, cachedGeo, latheGeo, PEDESTAL_PROFILE, buildWizardPiece };
})();
