// Phase 4: Open-World Paris Realism — Haussmann Architecture Details, Flying Birds, Plaza Pigeons, Flowerbeds, Café Life & NPC Interactions
(function () {
  function createChatDotSprite(THREE) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(255, 250, 244, 0.92)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(12, 8, 104, 44, 22);
    else ctx.rect(12, 8, 104, 44);
    ctx.fill();
    ctx.strokeStyle = 'rgba(180, 140, 160, 0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
    [40, 64, 88].forEach((x) => {
      ctx.fillStyle = '#8e5a72';
      ctx.beginPath();
      ctx.arc(x, 30, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });
    return new THREE.CanvasTexture(c);
  }

  function createBird(THREE, colorHex, scale = 1) {
    const bird = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide });
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.48, 5), mat);
    body.rotation.x = Math.PI / 2;
    bird.add(body);

    const wingGeo = new THREE.BoxGeometry(0.55, 0.03, 0.22);
    const lWing = new THREE.Mesh(wingGeo, mat);
    lWing.position.set(-0.27, 0.02, 0.0);
    const rWing = new THREE.Mesh(wingGeo, mat);
    rWing.position.set(0.27, 0.02, 0.0);
    bird.add(lWing, rWing);

    bird.scale.setScalar(scale);
    return { bird, lWing, rWing };
  }

  function buildFlowerPlanter(THREE, x, z, colors) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.36, 0.52, 10),
      new THREE.MeshStandardMaterial({ color: 0xb06d54, roughness: 0.85 })
    );
    pot.position.y = 0.26;
    const foliage = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x4d804c, roughness: 0.9 })
    );
    foliage.scale.set(1.15, 0.65, 1.15);
    foliage.position.y = 0.58;
    g.add(pot, foliage);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 6, 6),
        new THREE.MeshBasicMaterial({ color: colors[i % colors.length] })
      );
      bloom.position.set(Math.cos(a) * 0.28, 0.72 + (i % 2) * 0.09, Math.sin(a) * 0.28);
      g.add(bloom);
    }
    return g;
  }

  function init(THREE, parisGroup, worldData) {
    const extra = new THREE.Group();
    parisGroup.add(extra);

    // 1. Overhead Sky Birds soaring peacefully in graceful ellipses
    const skyBirds = [];
    for (let i = 0; i < 10; i++) {
      const b = createBird(THREE, i % 4 === 0 ? 0xd9dce2 : 0xfafbfc, 0.95 + Math.random() * 0.4);
      extra.add(b.bird);
      skyBirds.push({
        ...b,
        cx: (Math.random() - 0.5) * 14,
        cz: -14 + (Math.random() - 0.5) * 28,
        rx: 12 + Math.random() * 14,
        rz: 10 + Math.random() * 18,
        yBase: 14 + Math.random() * 11,
        speed: 0.28 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
        flapPhase: Math.random() * 10
      });
    }

    // 2. Plaza Pigeons pecking & hopping around Fountain Plaza
    const pigeons = [];
    const pigeonSpots = [[-3.2, -1.8], [3.6, -2.5], [2.4, -7.2], [-2.8, -6.9], [4.1, -0.5]];
    pigeonSpots.forEach(([px, pz], i) => {
      const p = new THREE.Group();
      p.position.set(px, 0, pz);
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0x7b8291, roughness: 0.8 })
      );
      body.scale.set(0.85, 0.85, 1.35);
      body.position.y = 0.14;
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 7, 7),
        new THREE.MeshStandardMaterial({ color: 0x5c6a7a, roughness: 0.7 })
      );
      head.position.set(0, 0.26, 0.13);
      p.add(body, head);
      extra.add(p);
      pigeons.push({ group: p, head, baseX: px, baseZ: pz, phase: i * 1.4 });
    });

    // 3. Realistic Haussmann Roof Chimneys, Dormer Windows & Window Shutters
    const roofDetailMat = new THREE.MeshStandardMaterial({ color: 0xd9cdb8, roughness: 0.88 });
    const chimPotMat = new THREE.MeshStandardMaterial({ color: 0xb07259, roughness: 0.85 });
    const shutterMat = new THREE.MeshStandardMaterial({ color: 0x455f6e, roughness: 0.72 });
    const bldCoords = [
      { x: -19, z: 12, f: 1 }, { x: -19, z: -4, f: 1 }, { x: -19, z: -20, f: 1 },
      { x: 19, z: 12, f: -1 }, { x: 19, z: -4, f: -1 }, { x: 19, z: -20, f: -1 },
      { x: -19, z: 26, f: 1 }, { x: 19, z: 26, f: -1 }, { x: -19, z: -34, f: 1 }, { x: 19, z: -34, f: -1 }
    ];
    bldCoords.forEach((b, idx) => {
      const h = (idx >= 6 && idx <= 7) ? 10.5 : (idx >= 8 ? 10.8 : 11.5);
      // Terracotta Parisian chimney stack on mansard roof
      const chim = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.0, 2.6), roofDetailMat);
      chim.position.set(b.x, h + 2.4, b.z + (idx % 2 === 0 ? -1.8 : 1.8));
      extra.add(chim);
      [-0.75, 0, 0.75].forEach((oz) => {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.65, 8), chimPotMat);
        pot.position.set(b.x, h + 3.65, b.z + (idx % 2 === 0 ? -1.8 : 1.8) + oz);
        extra.add(pot);
      });

      // Decorative blue-slate shutters flanking upper floor windows
      const frontX = b.x + b.f * 5.06;
      [5.4, 8.6].forEach((fy) => {
        [-2.8, 0, 2.8].forEach((fz) => {
          [-0.86, 0.86].forEach((sz) => {
            const sh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.8, 0.42), shutterMat);
            sh.position.set(frontX, fy, b.z + fz + sz);
            extra.add(sh);
          });
        });
      });

      // Roof dormer windows
      [-2.5, 2.5].forEach((dz) => {
        const dormer = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.3, 1.15), roofDetailMat);
        dormer.position.set(b.x + b.f * 4.5, h + 0.85, b.z + dz);
        extra.add(dormer);
      });

      // Corner stone quoins & awning support struts for crisp Haussmann silhouettes
      const quoinMat = new THREE.MeshStandardMaterial({ color: 0xddd2c0, roughness: 0.85 });
      [-4.7, 4.7].forEach((qz) => {
        for (let qy = 4.2; qy <= h - 0.6; qy += 1.45) {
          const q = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.52, 0.52), quoinMat);
          q.position.set(b.x + b.f * 4.95, qy, b.z + qz);
          extra.add(q);
        }
      });
      const strutMat = new THREE.MeshStandardMaterial({ color: 0x262932, metalness: 0.6, roughness: 0.4 });
      [-2.4, 2.4].forEach((sz) => {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.35, 6), strutMat);
        strut.position.set(b.x + b.f * 5.65, 2.38, b.z + sz);
        strut.rotation.z = b.f * 0.65;
        extra.add(strut);
      });
    });

    // Stepping-stone garden path curving from the boulevard into the park swing & slide
    const paverMat = new THREE.MeshStandardMaterial({ color: 0xd8cfc2, roughness: 0.88 });
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const px = 6.2 + t * 2.1;
      const pz = -28.8 - t * 2.9;
      const paver = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.06, 12), paverMat);
      paver.position.set(px, 0.045, pz);
      paver.receiveShadow = true;
      extra.add(paver);
    }

    // 4. Flower Planters lining the Boulevard & Fountain Plaza
    const flowerPalette = [0xff7eb3, 0xffd166, 0xffb3d1, 0xffffff, 0xc77dff];
    [[-12.6, 15.8], [-12.6, 8.2], [-12.6, -0.2], [-12.6, -7.8], [12.6, 15.8], [12.6, 8.2], [12.6, -7.8], [12.6, -15.8], [-5.8, -11.5], [5.8, -11.5]].forEach(([fx, fz]) => {
      extra.add(buildFlowerPlanter(THREE, fx, fz, flowerPalette));
    });

    // 5. Classic Parisian Green Kiosk & Hanging Café String-Light Poles on Promenade
    const kioskMat = new THREE.MeshStandardMaterial({ color: 0x264c3d, roughness: 0.7 });
    const kiosk = new THREE.Group();
    kiosk.position.set(-7.6, 0, 23.5);
    const kBase = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.22, 2.6, 10), kioskMat);
    kBase.position.y = 1.3;
    const kRoof = new THREE.Mesh(new THREE.ConeGeometry(1.48, 1.35, 10), kioskMat);
    kRoof.position.y = 3.25;
    kiosk.add(kBase, kRoof);
    extra.add(kiosk);
    worldData.colliders.push({ minX: -8.9, maxX: -6.3, minZ: 22.2, maxZ: 24.8 });

    // 6. Floating Chat Indicators & Living NPC-to-NPC Interactions
    const chatTex = createChatDotSprite(THREE);
    const chatPairs = [];
    if (worldData.npcs && worldData.npcs.length >= 12) {
      // Idle chatting locals (indices 8,9 and 10,11) get gentle speech dots & animated gestures
      [[8, 9], [10, 11]].forEach(([a, b], idx) => {
        const na = worldData.npcs[a];
        const nb = worldData.npcs[b];
        if (!na || !nb) return;
        na.chatting = true; nb.chatting = true;
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: chatTex, transparent: true, opacity: 0.85 }));
        sp.position.set(
          (na.mesh.position.x + nb.mesh.position.x) / 2,
          2.35,
          (na.mesh.position.z + nb.mesh.position.z) / 2
        );
        sp.scale.set(0.75, 0.38, 1);
        extra.add(sp);
        chatPairs.push({ a: na, b: nb, sprite: sp, phase: idx * 2.1 });
      });
    }

    // 7. Ornate Dark-Green Cast-Iron Paris Street Signpost & Vintage Poster Stand (from reference photos)
    const signPostGroup = new THREE.Group();
    signPostGroup.position.set(-7.3, 0, -31.5);
    const greenIronMat = new THREE.MeshStandardMaterial({ color: 0x1e3830, roughness: 0.48, metalness: 0.45 });
    const spPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.8, 10), greenIronMat);
    spPole.position.y = 1.9;
    signPostGroup.add(spPole);

    const plaqueCanvas = document.createElement('canvas');
    plaqueCanvas.width = 256; plaqueCanvas.height = 128;
    const pCtx = plaqueCanvas.getContext('2d');
    pCtx.fillStyle = '#1b352d';
    pCtx.fillRect(0, 0, 256, 128);
    pCtx.strokeStyle = '#d4e2dd'; pCtx.lineWidth = 6; pCtx.strokeRect(8, 8, 240, 112);
    pCtx.fillStyle = '#f5f8f6'; pCtx.font = 'bold 26px Georgia, serif';
    pCtx.textAlign = 'center'; pCtx.textBaseline = 'middle';
    pCtx.fillText('PARIS AVENUE', 128, 48);
    pCtx.font = 'bold 20px Georgia, serif';
    pCtx.fillText('EIFFEL TOWER WALK', 128, 84);
    const plaqueTex = new THREE.CanvasTexture(plaqueCanvas);
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(1.65, 0.82, 0.1),
      new THREE.MeshBasicMaterial({ map: plaqueTex })
    );
    plaque.position.set(0, 3.6, 0);
    signPostGroup.add(plaque);
    extra.add(signPostGroup);

    // Vintage Paris Art & Souvenir Poster Stand near Photo Booth Studio
    const posterCanvas = document.createElement('canvas');
    posterCanvas.width = 256; posterCanvas.height = 192;
    const pstCtx = posterCanvas.getContext('2d');
    pstCtx.fillStyle = '#f2ece1'; pstCtx.fillRect(0, 0, 256, 192);
    pstCtx.fillStyle = '#1f232c'; pstCtx.font = 'bold 34px Georgia, serif';
    pstCtx.textAlign = 'center'; pstCtx.fillText('I LOVE PARIS', 128, 54);
    pstCtx.fillStyle = '#c43a56'; pstCtx.font = 'bold 28px Georgia, serif';
    pstCtx.fillText('♥   PARIS 75   ♥', 128, 102);
    pstCtx.fillStyle = '#383d4a'; pstCtx.font = 'italic 20px Georgia, serif';
    pstCtx.fillText('Souvenirs & Prints', 128, 148);
    const posterStand = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 1.35, 0.14),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(posterCanvas) })
    );
    posterStand.position.set(11.8, 1.05, 3.8);
    posterStand.rotation.y = -Math.PI / 2;
    extra.add(posterStand);

    // 8. Multi-Arrow Directional Street Signpost in English (inspired by 52123.jpg)
    const dirPost = new THREE.Group();
    dirPost.position.set(7.3, 0, 1.5);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x454a52, roughness: 0.5, metalness: 0.55 });
    const dPole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 3.6, 10), poleMat);
    dPole.position.y = 1.8;
    dirPost.add(dPole);

    const arrowLabels = [
      { text: '→ PARIS RESTAURANT', y: 3.35, ry: 0.15, bg: '#222b36' },
      { text: '← PARIS COFFEE SHOP', y: 3.00, ry: -0.25, bg: '#1e352d' },
      { text: '↑ KARAN AUJLA CONCERT', y: 2.65, ry: Math.PI / 2, bg: '#3b241c' },
      { text: '↑ EIFFEL TOWER WALK', y: 2.30, ry: Math.PI / 2, bg: '#242938' }
    ];
    arrowLabels.forEach((al) => {
      const c = document.createElement('canvas');
      c.width = 320; c.height = 56;
      const ctx = c.getContext('2d');
      ctx.fillStyle = al.bg; ctx.fillRect(0, 0, 320, 56);
      ctx.strokeStyle = '#d8e0e6'; ctx.lineWidth = 4; ctx.strokeRect(3, 3, 314, 50);
      ctx.fillStyle = '#f8f9fa'; ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(al.text, 160, 28);
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.3, 0.06),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })
      );
      blade.position.set(0, al.y, 0);
      blade.rotation.y = al.ry;
      dirPost.add(blade);
    });
    extra.add(dirPost);

    // 9. Illuminated Rooftop/Facade Billboard: "Arif loves Madiha" (beautiful glowing font)
    const bbCanvas = document.createElement('canvas');
    bbCanvas.width = 768; bbCanvas.height = 256;
    const bbCtx = bbCanvas.getContext('2d');

    // Rich dark midnight-plum backdrop with warm rose-gold border
    const bbGrad = bbCtx.createLinearGradient(0, 0, 768, 256);
    bbGrad.addColorStop(0, '#2a1236');
    bbGrad.addColorStop(0.5, '#471a42');
    bbGrad.addColorStop(1, '#221030');
    bbCtx.fillStyle = bbGrad;
    bbCtx.fillRect(0, 0, 768, 256);

    bbCtx.strokeStyle = '#ffd18c';
    bbCtx.lineWidth = 10;
    bbCtx.strokeRect(12, 12, 744, 232);
    bbCtx.strokeStyle = '#ff9ec7';
    bbCtx.lineWidth = 3;
    bbCtx.strokeRect(24, 24, 720, 208);

    // Subtle twinkling corner hearts/stars
    bbCtx.fillStyle = '#ffd996';
    bbCtx.font = '30px Georgia, serif';
    bbCtx.textAlign = 'center';
    bbCtx.fillText('✦', 58, 62); bbCtx.fillText('✦', 710, 62);
    bbCtx.fillText('✦', 58, 206); bbCtx.fillText('✦', 710, 206);

    // Main glowing script text: "Arif loves Madiha"
    const textGrad = bbCtx.createLinearGradient(120, 80, 648, 176);
    textGrad.addColorStop(0, '#fff2d6');
    textGrad.addColorStop(0.5, '#ffb3d1');
    textGrad.addColorStop(1, '#ffe099');
    bbCtx.fillStyle = textGrad;
    bbCtx.shadowColor = 'rgba(255, 110, 175, 0.85)';
    bbCtx.shadowBlur = 24;
    bbCtx.font = 'italic bold 74px Georgia, serif';
    bbCtx.textAlign = 'center';
    bbCtx.textBaseline = 'middle';
    bbCtx.fillText('Arif loves Madiha', 384, 128);
    bbCtx.shadowBlur = 0;

    // Small romantic subtitle
    bbCtx.fillStyle = '#f5dce8';
    bbCtx.font = 'italic 24px Georgia, serif';
    bbCtx.fillText('♥   Paris Forever   ♥', 384, 198);

    const bbTex = new THREE.CanvasTexture(bbCanvas);
    bbTex.anisotropy = 4;

    const bbGroup = new THREE.Group();
    // Mounted prominently on the upper building facade overlooking Paris Main Street
    bbGroup.position.set(-13.82, 7.3, -4.0);
    bbGroup.rotation.y = Math.PI / 2;

    const bbFrame = new THREE.Mesh(
      new THREE.BoxGeometry(8.8, 3.0, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x2b2030, metalness: 0.65, roughness: 0.35 })
    );
    const bbFace = new THREE.Mesh(
      new THREE.PlaneGeometry(8.4, 2.7),
      new THREE.MeshBasicMaterial({ map: bbTex })
    );
    bbFace.position.z = 0.16;
    bbGroup.add(bbFrame, bbFace);
    extra.add(bbGroup);


    // 10. Parisian Flower Stand (Mission 3: Buy Flowers for Madi) at (-7.5, -12.5)
    const flowerStand = new THREE.Group();
    flowerStand.position.set(-7.5, 0, -12.5);
    const fsWood = new THREE.MeshStandardMaterial({ color: 0x6e4730, roughness: 0.8 });
    const fsAwningMat = new THREE.MeshStandardMaterial({ color: 0xd94e78, roughness: 0.7 });
    const fsBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 1.2), fsWood);
    fsBase.position.y = 0.45; fsBase.castShadow = true; fsBase.receiveShadow = true;
    const fsTop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 1.5), fsAwningMat);
    fsTop.position.set(0, 2.25, 0); fsTop.rotation.x = 0.15; fsTop.castShadow = true;
    [-0.95, 0.95].forEach((px) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), fsWood);
      p.position.set(px, 1.1, -0.45); p.castShadow = true;
      flowerStand.add(p);
    });
    const bCols = [0xff4d79, 0xffd166, 0xff9ec7, 0xffffff, 0xc77dff];
    for (let i = 0; i < 5; i++) {
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.35, 8), new THREE.MeshStandardMaterial({ color: 0x3b4d5e, roughness: 0.6 }));
      bucket.position.set(-0.8 + i * 0.4, 1.05, 0.1);
      const bouquet = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshStandardMaterial({ color: bCols[i], roughness: 0.6 }));
      bouquet.position.set(-0.8 + i * 0.4, 1.32, 0.1); bouquet.castShadow = true;
      flowerStand.add(bucket, bouquet);
    }
    extra.add(flowerStand);
    worldData.colliders.push({ minX: -8.7, maxX: -6.3, minZ: -13.2, maxZ: -11.8 });

    // 11. Paris Park with Swing (Jhula) & Slide (Mission 4) at (8.5, -32.0)
    const parkGroup = new THREE.Group();
    parkGroup.position.set(8.5, 0, -32.0);
    const parkGrass = new THREE.Mesh(
      new THREE.CircleGeometry(4.8, 28),
      new THREE.MeshStandardMaterial({ color: 0xa86b2e, roughness: 0.95 })
    );
    parkGrass.rotation.x = -Math.PI / 2;
    parkGrass.position.y = 0.035;
    parkGrass.receiveShadow = true;
    parkGroup.add(parkGrass);

    // Swing Set (Jhula)
    const metalFrameMat = new THREE.MeshStandardMaterial({ color: 0x2c3e50, metalness: 0.45, roughness: 0.45 });
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd8c3a5, roughness: 0.9 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0xb85d3b, roughness: 0.7 });
    const swingFrame = new THREE.Group();
    swingFrame.position.set(-1.1, 0, 0);
    [-1.2, 1.2].forEach((sx) => {
      [-0.55, 0.55].forEach((sz) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 3.0, 8), metalFrameMat);
        leg.position.set(sx, 1.45, sz * 0.65);
        leg.rotation.x = sz > 0 ? -0.22 : 0.22;
        leg.castShadow = true;
        swingFrame.add(leg);
      });
    });
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 2.7, 8), metalFrameMat);
    topBar.rotation.z = Math.PI / 2;
    topBar.position.y = 2.85;
    topBar.castShadow = true;
    swingFrame.add(topBar);

    const swingPivot = new THREE.Group();
    swingPivot.position.set(0, 2.85, 0);
    [-0.5, 0.5].forEach((rx) => {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.15, 6), ropeMat);
      rope.position.set(rx, -1.08, 0);
      swingPivot.add(rope);
    });
    const swingSeat = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.42), seatMat);
    swingSeat.position.set(0, -2.15, 0);
    swingSeat.castShadow = true;
    swingPivot.add(swingSeat);
    swingFrame.add(swingPivot);
    parkGroup.add(swingFrame);

    // Park Slide (Slider)
    const slideGroup = new THREE.Group();
    slideGroup.position.set(1.8, 0, -0.4);
    const slideMat = new THREE.MeshStandardMaterial({ color: 0xe66a88, metalness: 0.25, roughness: 0.35 });
    const ladderMat = new THREE.MeshStandardMaterial({ color: 0xf0c25b, roughness: 0.5 });
    const platform = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.9), ladderMat);
    platform.position.set(0, 1.85, -0.6); platform.castShadow = true;
    [-0.4, 0.4].forEach((lx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.9, 6), ladderMat);
      post.position.set(lx, 0.95, -0.95); post.castShadow = true;
      slideGroup.add(post);
    });
    const chute = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 2.55), slideMat);
    chute.position.set(0, 1.0, 0.55);
    chute.rotation.x = 0.68;
    chute.castShadow = true; chute.receiveShadow = true;
    slideGroup.add(platform, chute);
    parkGroup.add(slideGroup);

    // Banner behind the park swing/slide: "I love you Madeeha"
    const bCanvas = document.createElement('canvas');
    bCanvas.width = 768; bCanvas.height = 180;
    const bCtx = bCanvas.getContext('2d');
    const bGrad = bCtx.createLinearGradient(0, 0, 768, 180);
    bGrad.addColorStop(0, '#3a1438');
    bGrad.addColorStop(0.5, '#6e1d52');
    bGrad.addColorStop(1, '#2b1236');
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(0, 0, 768, 180);
    bCtx.strokeStyle = '#ffd18c';
    bCtx.lineWidth = 8;
    bCtx.strokeRect(8, 8, 752, 164);
    bCtx.fillStyle = '#fff0f6';
    bCtx.font = 'italic bold 54px Georgia, serif';
    bCtx.textAlign = 'center';
    bCtx.textBaseline = 'middle';
    bCtx.shadowColor = 'rgba(255, 130, 190, 0.85)';
    bCtx.shadowBlur = 16;
    bCtx.fillText('I love you Madeeha', 384, 92);
    bCtx.shadowBlur = 0;
    const bannerTex = new THREE.CanvasTexture(bCanvas);
    bannerTex.anisotropy = 4;

    const bannerGroup = new THREE.Group();
    bannerGroup.position.set(0.3, 3.65, -3.4);
    const bBoard = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.75, 0.16), new THREE.MeshStandardMaterial({ color: 0x2b1d2e, metalness: 0.4, roughness: 0.5 }));
    const bFace = new THREE.Mesh(new THREE.PlaneGeometry(6.95, 1.55), new THREE.MeshBasicMaterial({ map: bannerTex }));
    bFace.position.z = 0.095;
    const bPostMat = new THREE.MeshStandardMaterial({ color: 0x3b2a35, metalness: 0.4, roughness: 0.6 });
    [-3.3, 3.3].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.7, 8), bPostMat);
      post.position.set(px, -1.8, 0);
      bannerGroup.add(post);
    });
    bannerGroup.add(bBoard, bFace);
    parkGroup.add(bannerGroup);

    extra.add(parkGroup);
    worldData.colliders.push({ minX: 6.2, maxX: 8.6, minZ: -32.6, maxZ: -31.4 });
    worldData.colliders.push({ minX: 9.7, maxX: 10.9, minZ: -33.5, maxZ: -30.8 });

    // Falling Autumn Leaves across the boulevard & park
    const leafColors = [0xd95f2b, 0xe89c2e, 0xb83a27, 0xf2be54];
    const leafCount = 90;
    const leafGeo = new THREE.PlaneGeometry(0.24, 0.16);
    const fallingLeaves = [];
    for (let i = 0; i < leafCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: leafColors[i % leafColors.length],
        side: THREE.DoubleSide
      });
      const lm = new THREE.Mesh(leafGeo, mat);
      lm.position.set(
        (Math.random() - 0.5) * 26,
        0.4 + Math.random() * 7.5,
        -42 + Math.random() * 68
      );
      lm.userData = {
        fallSpeed: 0.55 + Math.random() * 0.65,
        driftPhase: Math.random() * Math.PI * 2,
        spinSpeed: 1.5 + Math.random() * 2.5
      };
      extra.add(lm);
      fallingLeaves.push(lm);
    }

    let swingActive = false;
    let rideMode = null; // null | 'jhula' | 'slide'
    let rideTime = 0;

    function update(dt, elapsed, madihaPos) {
      for (let i = 0; i < fallingLeaves.length; i++) {
        const lf = fallingLeaves[i];
        const ud = lf.userData;
        lf.position.y -= ud.fallSpeed * dt;
        lf.position.x += Math.sin(elapsed * 1.4 + ud.driftPhase) * 0.42 * dt;
        lf.rotation.x += ud.spinSpeed * dt;
        lf.rotation.y += ud.spinSpeed * 0.7 * dt;
        if (lf.position.y < 0.08) {
          lf.position.y = 6.8 + Math.random() * 2.2;
          lf.position.x = (Math.random() - 0.5) * 26;
        }
      }
      const swingAngle = Math.sin(elapsed * (swingActive ? 3.2 : 1.1)) * (swingActive ? 0.48 : 0.08);
      swingPivot.rotation.x = swingAngle;
      // Soar & flap sky birds
      skyBirds.forEach((b) => {
        const t = elapsed * b.speed + b.phase;
        const x = b.cx + Math.cos(t) * b.rx;
        const z = b.cz + Math.sin(t) * b.rz;
        const y = b.yBase + Math.sin(t * 2) * 1.4;
        const dx = -Math.sin(t) * b.rx;
        const dz = Math.cos(t) * b.rz;
        b.bird.position.set(x, y, z);
        b.bird.rotation.y = Math.atan2(dx, dz);
        const flap = Math.sin(elapsed * 9.5 + b.flapPhase) * 0.55;
        b.lWing.rotation.z = flap;
        b.rWing.rotation.z = -flap;
      });

      // Plaza pigeons pecking / subtly hopping away if Madiha walks close
      pigeons.forEach((p) => {
        const d = Math.hypot(madihaPos.x - p.group.position.x, madihaPos.z - p.group.position.z);
        if (d < 2.2) {
          p.group.position.y = Math.abs(Math.sin(elapsed * 11 + p.phase)) * 0.25;
        } else {
          p.group.position.y *= 0.85;
          p.head.rotation.x = Math.sin(elapsed * 5.2 + p.phase) > 0.5 ? 0.55 : 0;
        }
      });

      // Living NPC-to-NPC chatting gestures & pulsing bubbles
      chatPairs.forEach((cp) => {
        const turnA = Math.atan2(cp.b.mesh.position.x - cp.a.mesh.position.x, cp.b.mesh.position.z - cp.a.mesh.position.z);
        const turnB = Math.atan2(cp.a.mesh.position.x - cp.b.mesh.position.x, cp.a.mesh.position.z - cp.b.mesh.position.z);
        cp.a.mesh.rotation.y = turnA;
        cp.b.mesh.rotation.y = turnB;
        const talk = Math.sin(elapsed * 2.2 + cp.phase);
        cp.a.mesh.userData.rightArm.rotation.x = talk > 0 ? -0.55 - Math.sin(elapsed * 6) * 0.22 : -0.1;
        cp.b.mesh.userData.rightArm.rotation.x = talk <= 0 ? -0.55 - Math.cos(elapsed * 6) * 0.22 : -0.1;
        cp.b.mesh.userData.head.rotation.x = Math.sin(elapsed * 3.5 + cp.phase) * 0.1;
        cp.sprite.position.y = 2.38 + Math.sin(elapsed * 3.0 + cp.phase) * 0.08;
        cp.sprite.material.opacity = 0.55 + Math.abs(Math.sin(elapsed * 1.4 + cp.phase)) * 0.42;
      });
    }

    function startRide(modeName, madiha, arif) {
      rideMode = modeName;
      rideTime = 0;
      swingActive = modeName === 'jhula';
      if (modeName === 'jhula') {
        madiha.userData.actionPose = 'jhula_ride';
        arif.userData.actionPose = 'jhula_ride';
      } else if (modeName === 'slide') {
        madiha.userData.actionPose = 'slide_ride';
        arif.userData.actionPose = 'slide_ride';
      }
    }

    function stopRide(madiha, arif) {
      rideMode = null;
      swingActive = false;
      if (madiha) {
        madiha.userData.actionPose = null;
        madiha.position.set(6.4, 0, -29.2);
        madiha.rotation.set(0, 0, 0);
      }
      if (arif) {
        arif.userData.actionPose = null;
        arif.position.set(7.6, 0, -29.2);
        arif.rotation.set(0, 0, 0);
      }
    }

    function updateRide(dt, elapsed, madiha, arif, camera) {
      if (!rideMode || !madiha || !arif) return false;
      rideTime += dt;
      const worldCenter = parkGroup.position;

      if (rideMode === 'jhula') {
        const angle = swingPivot.rotation.x;
        const seatLocal = new THREE.Vector3(0, -2.15, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), angle);
        const pivotWorld = new THREE.Vector3(worldCenter.x - 1.1, 2.85, worldCenter.z);
        const seatWorld = pivotWorld.clone().add(seatLocal);

        madiha.position.set(seatWorld.x - 0.34, seatWorld.y - 0.25, seatWorld.z);
        arif.position.set(seatWorld.x + 0.34, seatWorld.y - 0.25, seatWorld.z);
        madiha.rotation.set(angle * 0.7, 0, 0);
        arif.rotation.set(angle * 0.7, 0, 0);

        [madiha, arif].forEach((ch) => {
          const u = ch.userData;
          if (u.leftLeg) u.leftLeg.rotation.x = -1.25;
          if (u.rightLeg) u.rightLeg.rotation.x = -1.25;
          if (u.leftKnee) u.leftKnee.rotation.x = 1.15;
          if (u.rightKnee) u.rightKnee.rotation.x = 1.15;
          if (u.leftArm) u.leftArm.rotation.x = -1.15;
          if (u.rightArm) u.rightArm.rotation.x = -1.15;
        });

        if (camera) {
          camera.position.lerp(new THREE.Vector3(worldCenter.x - 1.1, 2.35, worldCenter.z + 5.8), Math.min(1, dt * 5));
          camera.lookAt(seatWorld.x, seatWorld.y + 0.65, seatWorld.z);
        }
        if (rideTime > 7.5) stopRide(madiha, arif);
        return true;
      }

      if (rideMode === 'slide') {
        const t = Math.min(1, rideTime / 3.2);
        const sx = worldCenter.x + 1.8;
        const sy = 1.85 - t * 1.45;
        const sz = worldCenter.z - 0.4 - 0.6 + t * 2.55;
        madiha.position.set(sx - 0.22, sy, sz);
        arif.position.set(sx + 0.22, sy, sz + 0.35);
        madiha.rotation.set(0.55, 0, 0);
        arif.rotation.set(0.55, 0, 0);
        if (camera) {
          camera.position.lerp(new THREE.Vector3(sx + 3.8, 2.4, sz + 3.6), Math.min(1, dt * 5));
          camera.lookAt(sx, sy + 0.5, sz);
        }
        if (rideTime >= 3.6) stopRide(madiha, arif);
        return true;
      }
      return false;
    }

    return {
      update,
      setSwingActive: (v) => { swingActive = Boolean(v); },
      startRide,
      stopRide,
      updateRide,
      isRiding: () => Boolean(rideMode)
    };
  }

  window.LivingParis = { init };
})();
