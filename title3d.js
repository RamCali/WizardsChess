// Title-screen background in 3D: looking down a giant marble chessboard in a dark stone hall,
// the two stone armies lined up on either side, small fires burning along the board's edges.
// Original scene built from the game's own carved pieces. Rendered once (no animation).
// If WebGL isn't available, the drawn art from art.js stays as the background.

(() => {
  const scene2d = document.getElementById("scene");
  let b;
  try {
    const el = document.createElement("div");
    el.className = "scene3d";
    el.setAttribute("aria-hidden", "true");
    scene2d.after(el);
    b = new Board3D(el);
  } catch (err) {
    document.querySelector(".scene3d")?.remove();
    return; // keep the drawn background
  }
  scene2d.style.display = "none";

  // darker and moodier than the game: the fires do most of the lighting
  const mood = () => {
    b.setGraphics(localStorage.getItem("wc.graphics") || "simple");
    b.renderer.toneMappingExposure *= 0.85;
    b.keyLight.intensity *= 0.55;
    b.hemi.intensity *= 0.6;
    b.hemi.color.setHex(0x8fa4ff);                 // cool, blue-ish hall light
    b.keyLight.color.setHex(0xaab8ff);
    // strongly veined marble: white with grey veins, deep blue-black with pale veins
    b.mat.light.map = (b._veinL = b._veinL || b._marbleTexture("#eceaf0", "#4a4a5c", 5, 0.75));
    b.mat.light.color.setHex(0x74727e);
    // weathered stone instead of polished game pieces: grey limestone and dark slate
    b.mat.white.color.setHex(0x8a857c);
    b.mat.white.roughness = 0.92;
    b.mat.white.bumpScale = 0.05;
    b.mat.black.color.setHex(0x111014);
    b.mat.black.roughness = 0.88;
    b.mat.black.bumpScale = 0.05;
    b.mat.white.envMapIntensity = b.mat.black.envMapIntensity = 0.1;
    b.renderer.toneMappingExposure *= 0.9;
    b.mat.dark.map = (b._veinD = b._veinD || b._marbleTexture("#121838", "#c4ccf0", 9, 0.85));
    b.mat.dark.color.setHex(0xffffff);
    [b.mat.light, b.mat.dark].forEach((m) => { m.needsUpdate = true; });
    if (b.poolLight) b.poolLight.intensity *= 0.6;
  };
  mood();
  b.setPieceStyle("figures");
  b.setPosition(new Chess());
  b.setCoords(false);
  b.controls.enabled = false;
  b._loop = () => {};                       // a still picture: we render by hand
  if (b.embers) { b.scene.remove(b.embers); b.embers = null; }

  // blue-black marble for the dark squares, stone instead of a wooden table
  // every square shows a different patch of marble
  b.squareMeshes.forEach((m, i) => {
    const g = m.geometry.clone();
    const uv = g.attributes.uv;
    const ox = ((i * 37) % 64) / 64, oy = ((i * 23) % 64) / 64;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 0.45 + ox, uv.getY(k) * 0.45 + oy);
    m.geometry = g;
  });
  b.mat.wood.map = b.mat.stone.map;
  b.mat.wood.color.setHex(0x8a8496);
  b.mat.woodEdge.map = b.mat.stone.map;
  b.mat.woodEdge.color.setHex(0x6f6a7a);
  [b.mat.wood, b.mat.woodEdge, b.mat.dark].forEach((m) => (m.needsUpdate = true));

  // little fires along both long edges and the far end of the board
  const s = b.scene;
  const fire = (x, z, light) => {
    const y = 0.02;
    // a little stone bowl with a fire in it
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.08, 0.1, 16), b.mat.stone);
    bowl.position.set(x, y + 0.05, z);
    s.add(bowl);
    b.fire(x, y + 0.09, z, 2.1);
    if (light) {
      const l = new THREE.PointLight(0xff8a38, 1.8, 8, 2);
      l.position.set(x, 0.6, z);
      s.add(l);
    }
  };
  for (let i = 0; i < 8; i++) {
    const x = i - 3.5;
    fire(x, 4.95, i % 3 === 1);
    fire(x, -4.95, i % 3 === 1);
  }
  [-2.5, 0, 2.5].forEach((z) => fire(4.95, z, z === 0));
  [-2.5, 0, 2.5].forEach((z) => fire(-4.95, z, false));

  // broken stone rubble beyond the far end of the board
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 26; i++) {
    const r = 0.08 + rnd() * 0.22;
    const g = new THREE.DodecahedronGeometry(r, 0);
    g.scale(1, 0.6 + rnd() * 0.5, 1 + rnd() * 0.4);
    const m = new THREE.Mesh(g, b.mat.stone);
    m.position.set(5.0 + rnd() * 1.6, r * 0.3, -4.2 + rnd() * 8.4);
    m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    m.castShadow = m.receiveShadow = true;
    s.add(m);
  }

  // tall stone pillars lining both sides of the hall, fading into the dark
  for (let i = 0; i < 7; i++) {
    const x = -4 + i * 2.2;
    [-6.6, 6.6].forEach((z) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 9, 16), b.mat.stone);
      col.position.set(x, 4.3, z);
      col.receiveShadow = true;
      s.add(col);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.35, 1.2), b.mat.stone);
      cap.position.set(x, 0.0, z);
      s.add(cap);
    });
  }
  b.scene.fog.color.setHex(0x07060c);

  // turn the statues a little toward the viewer, like a lineup
  Object.values(b.pieces).forEach((p) => {
    p.rotation.y += p.userData.color === "w" ? 0.35 : -0.35;
    p.scale.setScalar(1.3);                      // giant statues
  });

  // camera: standing above the near end of the board, looking down its length
  const place = () => {
    const w = window.innerWidth, h = window.innerHeight;
    b.renderer.setSize(w, h, false);
    b.renderer.domElement.style.width = "100%";
    b.renderer.domElement.style.height = "100%";
    b.camera.fov = 50;
    b.camera.aspect = w / h;
    b.camera.position.set(-7.2, 4.6, 0);
    b.camera.lookAt(2.6, -1.1, 0);
    b.camera.updateProjectionMatrix();
    b.scene.fog.near = 9;
    b.scene.fog.far = 30;
    b.renderer.render(b.scene, b.camera);
  };
  b._resize = place;
  place();
  // the Graphics setting can change while you're on the title screen
  window.addEventListener("storage", () => { mood(); place(); });
  window.wcTitleScene = { refresh: () => { mood(); place(); } };
})();
