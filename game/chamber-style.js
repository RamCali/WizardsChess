// Wizards Chess — the Enchanted Chamber's board, pieces and move animations on the Play Bots board.
// Used by every game mode (play-bot.html?mode=...): the room, table, camera and side panel stay
// the Play Bots ones, while the board, the stone wizard pieces and the way they move and fight
// are the Enchanted Chamber's (same code: see game/chamber-pieces.js and chamber.html).
// Call board.enableChamberStyle() once after the board is built (instead of enableArcane).

(() => {
  const P = Board3D.prototype;
  const SQ = 1.15;      // the Chamber's square size
  const S = 1 / SQ;     // the Play Bots board uses 1-unit squares, so the Chamber's art is scaled by this

  P.enableChamberStyle = function () {
    if (this.chamberStyle) return;
    const A = window.ChamberArt;
    this.chamberStyle = true;

    // ---- the board: hide the Play Bots board and lay the Chamber's in its place ----
    const hide = new Set([this.mat.frame, this.mat.brass]);
    this.scene.traverse((o) => { if (o.isMesh && hide.has(o.material)) o.visible = false; });
    this.scene.children.forEach((o) => {   // the thin dark lip under the squares
      if (o.isMesh && o.geometry && o.geometry.parameters && o.geometry.parameters.width === 8.16) o.visible = false;
    });
    this.squareMeshes.forEach((m) => { m.visible = false; });   // still used for clicking

    const board = new THREE.Group();
    board.scale.setScalar(S);
    this.scene.add(board);
    this.chamberBoard = board;

    // Outer stone plinth frame (as in chamber.html)
    const frameMesh = new THREE.Mesh(
      new THREE.BoxGeometry(SQ * 8 + 0.9, 0.36, SQ * 8 + 0.9),
      new THREE.MeshStandardMaterial({ map: A.obsidianAlbedo, bumpMap: A.bumpTex, bumpScale: 0.03, roughness: 0.55, metalness: 0.25 })
    );
    frameMesh.position.y = -0.2;
    frameMesh.receiveShadow = true;
    board.add(frameMesh);

    // Recessed bronze inlay collar just below the squares
    const trimMesh = new THREE.Mesh(new THREE.BoxGeometry(SQ * 8 + 0.16, 0.295, SQ * 8 + 0.16), A.bronzeAccentMat);
    trimMesh.position.y = -0.2275;
    board.add(trimMesh);

    const lightSquareMat = new THREE.MeshStandardMaterial({ map: A.ivoryAlbedo, bumpMap: A.bumpTex, bumpScale: 0.015, roughness: 0.48, metalness: 0.06 });
    const darkSquareMat = new THREE.MeshStandardMaterial({ map: A.obsidianAlbedo, bumpMap: A.bumpTex, bumpScale: 0.02, roughness: 0.45, metalness: 0.16 });
    const sqGeo = new THREE.BoxGeometry(SQ * 0.985, 0.08, SQ * 0.985);
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const isLight = (r + c) % 2 === 0;
        const m = new THREE.Mesh(sqGeo, isLight ? lightSquareMat : darkSquareMat);
        m.position.set((c - 3.5) * SQ, -0.04, (r - 3.5) * SQ);
        m.receiveShadow = true;
        board.add(m);
      }
    }
    // the letters and numbers sit on the stone frame
    if (this.coordLabels) this.coordLabels.position.y = 0.003;

    // ---- the pieces: the Chamber's stone wizards ----
    if (!this._hitMat) this._hitMat = new THREE.MeshBasicMaterial({ visible: false });
    this._makePiece = (type, color) => {
      const group = new THREE.Group();
      const body = new THREE.Group();     // lifted when selected
      group.add(body);
      const root = A.buildWizardPiece(type, color);
      root.scale.setScalar(S);
      body.add(root);
      // invisible, generous click area so pieces are easy to grab
      const H = { p: 1.05, r: 1.1, n: 1.25, b: 1.35, q: 1.5, k: 1.75 }[type] || 1.2;
      const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, H, 12), this._hitMat);
      hit.position.y = H / 2;
      group.add(hit);
      group.userData = { type, color, body, root, weaponPivot: root.userData.weaponPivot };
      return group;
    };

    // ---- shattering stone debris (as in chamber.html) ----
    const debris = new THREE.Group();
    debris.scale.setScalar(S);
    this.scene.add(debris);
    this._chamberDebris = [];
    this._chamberDebrisGroup = debris;
    this._shardGeos = [
      new THREE.TetrahedronGeometry(0.11, 0),
      new THREE.DodecahedronGeometry(0.09, 0),
      new THREE.BoxGeometry(0.12, 0.08, 0.09),
    ];
    this._sparkGeo = new THREE.OctahedronGeometry(0.055, 0);
    this._sparkMat = new THREE.MeshBasicMaterial({ color: 0xffb84d });
    if (Number(THREE.REVISION) < 152) this._sparkMat.color.convertSRGBToLinear();

    this.animateMove = (m) => this._chamberMove(m);
    const prevFrame = this.onFrame;
    this.onFrame = (now, dt) => { if (prevFrame) prevFrame(now, dt); this._chamberFrame(now, dt); };
  };

  // spawnShatterEffect from chamber.html; pos is a point on the board in Play Bots units
  P._chamberShatter = function (x, z, pieceColor) {
    const A = window.ChamberArt;
    const mat = pieceColor === "w" ? A.whiteStonePieceMat : A.blackStonePieceMat;
    const wx = x / S, wz = z / S;   // into the Chamber's units
    for (let i = 0; i < 34; i++) {
      const mesh = new THREE.Mesh(this._shardGeos[i % this._shardGeos.length], mat);
      mesh.position.set(wx + (Math.random() - 0.5) * 0.45, 0.25 + Math.random() * 0.95, wz + (Math.random() - 0.5) * 0.45);
      const scale = 0.6 + Math.random() * 1.1;
      mesh.scale.set(scale, scale, scale);
      mesh.castShadow = true;
      this._chamberDebrisGroup.add(mesh);
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 4.2;
      this._chamberDebris.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(angle) * speed, 2.4 + Math.random() * 3.8, Math.sin(angle) * speed),
        rotVel: new THREE.Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14),
        life: 2.2 + Math.random() * 0.8,
      });
    }
    for (let s = 0; s < 18; s++) {
      const spark = new THREE.Mesh(this._sparkGeo, this._sparkMat);
      spark.position.set(wx, 0.65, wz);
      this._chamberDebrisGroup.add(spark);
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 4.5;
      this._chamberDebris.push({
        mesh: spark,
        vel: new THREE.Vector3(Math.cos(angle) * speed, 1.5 + Math.random() * 3.5, Math.sin(angle) * speed),
        rotVel: new THREE.Vector3(8, 8, 8),
        life: 0.75,
        isSpark: true,
      });
    }
  };

  // the camera jolts on impact (chamber.html: screenShake = 0.28, fading over ~0.2 s)
  P._chamberShake = function (amount = 0.28) {
    this._shakeFx = { start: performance.now(), ms: (amount / 1.4) * 1000, amp: amount };
  };

  P._chamberFrame = function (now, dt) {
    // updateDebris from chamber.html
    const list = this._chamberDebris;
    for (let i = list.length - 1; i >= 0; i--) {
      const d = list[i];
      d.life -= dt;
      if (d.life <= 0) { this._chamberDebrisGroup.remove(d.mesh); list.splice(i, 1); continue; }
      d.vel.y -= 13.5 * dt;
      d.mesh.position.addScaledVector(d.vel, dt);
      d.mesh.rotation.x += d.rotVel.x * dt;
      d.mesh.rotation.y += d.rotVel.y * dt;
      d.mesh.rotation.z += d.rotVel.z * dt;
      if (!d.isSpark && d.mesh.position.y < 0.06) {
        d.mesh.position.y = 0.06;
        d.vel.y = Math.abs(d.vel.y) * 0.42;
        d.vel.x *= 0.72;
        d.vel.z *= 0.72;
        d.rotVel.multiplyScalar(0.65);
      }
      if (d.life < 0.5) d.mesh.scale.multiplyScalar(0.93);
    }
    // the selected piece floats and bobs, as in the Chamber
    const sel = this._select && this.pieces[this._select];
    if (sel && sel.userData.body) sel.userData.body.position.y = (0.16 + Math.sin(now / 1000 * 4.5) * 0.05) * S;
  };

  // executeAnimatedMove / updateMoveAnimation / finalizeMoveAnimation from chamber.html
  P._chamberMove = async function (m) {
    const piece = this.pieces[m.from];
    if (!piece) return;
    delete this.pieces[m.from];
    const root = piece.userData.root || piece;

    let capSq = null;
    if (m.flags.includes("e")) capSq = m.to[0] + m.from[1];
    else if (m.captured) capSq = m.to;
    const victim = capSq ? this.pieces[capSq] : null;
    if (victim) delete this.pieces[capSq];

    const a = Board3D.sqToXZ(m.from), b = Board3D.sqToXZ(m.to);
    const startPos = new THREE.Vector3(a.x, 0, a.z);
    const endPos = new THREE.Vector3(b.x, 0, b.z);
    const travelTarget = victim ? startPos.clone().lerp(endPos, 0.68) : endPos.clone();
    const isKnight = piece.userData.type === "n";
    piece.userData.square = m.to;
    this.pieces[m.to] = piece;
    piece.position.copy(startPos);

    // move: ease in and out; knights leap, everything else grinds along the stone
    await this._tween(580, (p) => {
      const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      piece.position.lerpVectors(startPos, travelTarget, ease);
      if (isKnight) piece.position.y = Math.sin(p * Math.PI) * 1.15 * S;
      else {
        piece.position.y = Math.abs(Math.sin(p * Math.PI * 10)) * 0.018 * S;
        root.rotation.z = Math.sin(p * Math.PI * 12) * 0.025;
      }
    });
    piece.position.y = 0;
    root.rotation.z = 0;

    if (victim) {
      // strike: wind up the weapon, swing, and the victim shatters
      const pivot = piece.userData.weaponPivot;
      const restRotX = pivot ? pivot.rotation.x : 0;
      let shattered = false;
      await this._tween(480, (p) => {
        if (p < 0.35) {
          const w = p / 0.35;
          if (pivot) pivot.rotation.x = restRotX - 0.85 * w;
          root.rotation.x = -0.14 * w;
        } else {
          const s = (p - 0.35) / 0.65;
          if (pivot) pivot.rotation.x = restRotX - 0.85 + 2.1 * Math.sin(s * Math.PI * 0.65);
          root.rotation.x = -0.14 + 0.28 * Math.sin(s * Math.PI * 0.65);
        }
        if (p >= 0.55 && !shattered) {
          shattered = true;
          this.scene.remove(victim);
          const v = Board3D.sqToXZ(capSq);
          this._chamberShatter(v.x, v.z, victim.userData.color);
          this._chamberShake(0.28);
          if (this.onImpact) this.onImpact(m);
        }
      });
      if (pivot) pivot.rotation.x = restRotX;
      root.rotation.x = 0;
      // settle onto the square
      await this._tween(240, (p) => piece.position.lerpVectors(travelTarget, endPos, p));
    }
    piece.position.copy(endPos);

    // castling: the rook steps across
    if (m.flags.includes("k") || m.flags.includes("q")) {
      const rank = m.from[1];
      const rf = (m.flags.includes("k") ? "h" : "a") + rank;
      const rt = (m.flags.includes("k") ? "f" : "d") + rank;
      const rook = this.pieces[rf];
      if (rook) {
        delete this.pieces[rf];
        rook.userData.square = rt;
        this.pieces[rt] = rook;
        const r = Board3D.sqToXZ(rt);
        rook.position.set(r.x, 0, r.z);
      }
    }

    // promotion: the pawn becomes the new piece in a burst of stone
    if (m.promotion) {
      this.scene.remove(piece);
      this._placeNew(m.to, m.promotion, m.color);
      this._chamberShatter(endPos.x, endPos.z, m.color);
    }
  };
})();
