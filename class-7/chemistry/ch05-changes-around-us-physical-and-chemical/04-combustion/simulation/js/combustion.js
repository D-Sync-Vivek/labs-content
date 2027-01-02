/* Class 7 Chemistry · Chapter 5 · Topic 4: Combustion
 * Three top tabs sharing one offline Three.js WebGL scene on a warm oak wooden lab bench
 * with a bright minimal studio backdrop (0xeaf0f7) and Nano Banana PBR textures:
 *   Tab 1 (triangle): Fire Triangle — wax candle + inverted 3D glass bell jar, live O2 % depletion & smoke
 *   Tab 2 (zones):    Candle Flame Zones — sculpted 3-layer 3D flame + glass slide in steel tongs (soot ring)
 *   Tab 3 (ignition): Ignition Temperature — side-by-side Dry Paper Cup vs. Water-Filled Paper Cup over spirit lamps
 */
(function () {
  var activeTab = 'triangle';

  // World constants matching Class 6/7 warm oak wooden bench
  var TABLE_W = 9.2;
  var TABLE_D = 5.6;
  var TABLE_THICK = 0.28;
  var FLOOR_Y = -3.35;

  var CAM_PRESETS = {
    triangle: { theta: 0.16, phi: 1.16, radius: 8.4, tx: 0, ty: 1.65 },
    zones:    { theta: 0.14, phi: 1.24, radius: 6.5, tx: 0.22, ty: 2.10 },
    ignition: { theta: 0.06, phi: 1.18, radius: 9.2, tx: 0, ty: 1.48 }
  };

  var ZONE_INFO = {
    outer: {
      key: 'outer',
      name: 'Outer zone (Faint blue)',
      short: 'Outer blue',
      comb: 'Complete combustion (plenty of O₂)',
      temp: '~1400 °C (Hottest)',
      y: 3.16,
      obs: 'Clean glass — glowing hot, zero soot!',
      shortObs: 'Clean (no soot)',
      cls: 'pos',
      note: 'The <b>outermost faint blue zone</b> gets abundant oxygen from the surrounding air, so wax vapour undergoes <b>complete combustion</b>. It is the <b>hottest part</b> (~1400 °C) and leaves no carbon soot on the glass slide — goldsmiths blow air to use this zone for melting gold and silver!'
    },
    middle: {
      key: 'middle',
      name: 'Middle zone (Luminous yellow)',
      short: 'Middle yellow',
      comb: 'Partial / incomplete combustion',
      temp: '~1000 °C (Moderately hot)',
      y: 2.40,
      obs: 'Circular black carbon soot ring deposited!',
      shortObs: 'Black soot ring',
      cls: 'pos',
      note: 'The <b>middle luminous yellow zone</b> has limited oxygen, causing <b>incomplete combustion</b>. Glowing unburnt carbon particles make this zone shine bright yellow and deposit a unmistakable <b>black circular carbon soot ring</b> onto the glass slide!'
    },
    inner: {
      key: 'inner',
      name: 'Innermost dark zone (Around wick)',
      short: 'Inner dark',
      comb: 'Unburnt wax vapour (no oxygen)',
      temp: '~600 °C (Least hot)',
      y: 1.90,
      obs: 'Faint milky wax vapour film, no black soot',
      shortObs: 'Unburnt wax mist',
      cls: 'neg',
      note: 'The <b>innermost dark zone</b> just around the wick consists of hot <b>unburnt wax vapour</b> because oxygen cannot reach the centre of the flame. It is the <b>least hot zone</b> (~600 °C) and condenses a faint whitish wax film on cool glass.'
    }
  };

  var state = {
    tri: {
      fuel: true,
      jarLowered: false,
      jarY: 2.66,        // 2.66 lifted, 0.085 lowered
      burning: true,
      o2: 21.0,          // 21.0% -> 12.0%
      ember: 0,          // glowing wick ember right after extinguishing
      smokeTimer: 0,
      testedJar: false,
      testedRelight: false
    },
    zones: {
      selected: 'outer',
      holding: false,
      slideX: 1.78,      // 1.78 rest, 0.0 inside flame
      slideY: 3.16,
      dwell: 0,          // 0..1 exposure progress inside current zone
      sootAmt: 0,        // 0..1 black carbon soot ring on slide
      waxAmt: 0,         // 0..1 whitish wax mist ring on slide
      heatGlow: 0,       // 0..1 subtle hot thermal shimmer in outer zone
      testedZones: {},
      log: []
    },
    ign: {
      lit: false,
      paused: false,
      lampFlameScale: 0,
      lampSmokeTimer: 0,
      tempDry: 25.0,     // climbs past 233 C -> ignites!
      tempWet: 25.0,     // climbs to 100 C -> boils!
      dryChar: 0,        // 0..1 charring progression
      dryBurning: false,
      wetBoiling: false,
      completed: false
    }
  };

  // Shared 3D engine state
  var initialized3D = false;
  var canvas3d, chipEl, toolsEl;
  var renderer, scene, camera;
  var triangleGroup, zonesGroup, ignitionGroup;
  var cam = {
    theta: 0.16, phi: 1.16, radius: 8.4, tx: 0, ty: 1.65,
    tTheta: 0.16, tPhi: 1.16, tRadius: 8.4, tTx: 0, tTy: 1.65
  };
  var targetVec = new THREE.Vector3(0, 1.65, 0);
  var paperImg = null;
  var clockT = 0;

  // Tab 1 3D refs
  var triCandleGroup, triFlameGroup, triFlameLight, triEmberMat;
  var triJarGroup, triJarHaloMat, triJarMistMat;
  var triSmokePool = [];
  var hoveredJar = false;

  // Tab 2 3D refs
  var zoneOuterMesh, zoneMidMesh, zoneInnerMesh, zoneLight, zoneRingMesh, zoneRingMat;
  var tongsGroup, tongsHaloMat, slideCanvas, slideTex, slideHeatMat;
  var hoveredTongs = false;
  var lastSlideKey = '';

  // Tab 3 3D refs
  var ignLampFlameL, ignLampFlameR, ignLightL, ignLightR;
  var ignLampPickGroups = [], ignLampHaloMats = [], hoveredLamp = false;
  var lampSmokePool = [];
  var dryCupCanvas, dryCupTex, wetCupCanvas, wetCupTex;
  var dryFireGroup, dryFireLight;
  var dryFlameSprites = [];
  var dryEmberPool = [];
  var drySmokePool = [];
  var wetSteamPool = [];
  var wetBubbles = [];
  var lastDryCharStep = -1;

  // Pointer & raycaster
  var raycaster = new THREE.Raycaster();
  var pointerNdc = new THREE.Vector2();
  var activePointers = {};
  var pointerMode = null;
  var downPos = { x: 0, y: 0 };
  var lastPtr = { x: 0, y: 0 };
  var pinchDist0 = 0;
  var setZoneSeg = null;

  function seeded(seed) {
    var v = seed;
    return function () {
      v = (v * 16807) % 2147483647;
      return (v - 1) / 2147483646;
    };
  }

  function setSRGB(tex) {
    if (!tex) return;
    if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    else if ('encoding' in tex && THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  }

  /* ───────────────────────── Nano Banana Texture Loaders + Procedural Fallbacks ───────────────────────── */
  function loadTexturePair(src, fallbackFn, repX, repY) {
    var cAlb = document.createElement('canvas');
    cAlb.width = 512; cAlb.height = 512;
    fallbackFn(cAlb.getContext('2d'), 512, 512);

    var cBump = document.createElement('canvas');
    cBump.width = 256; cBump.height = 256;
    var bCtx = cBump.getContext('2d');
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, 256, 256);

    var tAlb = new THREE.CanvasTexture(cAlb);
    setSRGB(tAlb);
    tAlb.anisotropy = 4;

    var tBump = new THREE.CanvasTexture(cBump);

    if (repX || repY) {
      [tAlb, tBump].forEach(function (t) {
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(repX || 1, repY || 1);
      });
    }

    var img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function () {
      cAlb.getContext('2d').drawImage(img, 0, 0, 512, 512);
      tAlb.needsUpdate = true;
      bCtx.filter = 'grayscale(100%) contrast(145%)';
      bCtx.drawImage(img, 0, 0, 256, 256);
      bCtx.filter = 'none';
      tBump.needsUpdate = true;
    };
    img.src = src;
    return { albedo: tAlb, bump: tBump };
  }

  function makeFallbackWood(ctx, w, h) {
    ctx.fillStyle = '#8c5c36';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(70504);
    for (var p = 0; p < 5; p++) {
      var py = p * (h / 5);
      ctx.fillStyle = p % 2 === 0 ? 'rgba(0,0,0,0.04)' : 'rgba(255,225,188,0.04)';
      ctx.fillRect(0, py, w, h / 5);
      ctx.fillStyle = 'rgba(42,20,8,0.18)';
      ctx.fillRect(0, py, w, 2);
    }
    for (var i = 0; i < 320; i++) {
      ctx.fillStyle = rand() > 0.4 ? 'rgba(46,22,8,0.08)' : 'rgba(198,144,94,0.08)';
      ctx.fillRect(0, rand() * h, w, 1 + rand() * 2.5);
    }
  }

  function makeFallbackCeramic(ctx, w, h) {
    ctx.fillStyle = '#f6f8fb';
    ctx.fillRect(0, 0, w, h);
    var rand = seeded(70544);
    for (var i = 0; i < 160; i++) {
      ctx.fillStyle = 'rgba(148,163,184,0.12)';
      ctx.fillRect(rand() * w, rand() * h, 2, 2);
    }
  }

  function makeFallbackWall(ctx, w, h) {
    ctx.fillStyle = '#eaf0f7';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(148,163,184,0.22)';
    for (var x = 128; x < w; x += 128) ctx.fillRect(x, 0, 2, h);
  }

  function makeFloorTexture() {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#e7edf4';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 510, 510);
    ctx.beginPath();
    ctx.moveTo(256, 0); ctx.lineTo(256, 512);
    ctx.moveTo(0, 256); ctx.lineTo(512, 256);
    ctx.stroke();
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(12, 12);
    return tex;
  }

  function makeTeardropGeometry(maxR, height, segs) {
    var pts = [];
    var steps = 22;
    for (var i = 0; i <= steps; i++) {
      var u = i / steps; // 0 at bottom, 1 at tip
      var y = u * height;
      // Classic sculpted candle flame profile: rounded belly near bottom third, tapering gracefully to fine tip
      var r = maxR * Math.sin(Math.pow(u, 0.62) * Math.PI) * Math.pow(1 - u * 0.25, 0.7);
      if (i === 0 || i === steps) r = 0.001;
      pts.push(new THREE.Vector2(Math.max(0.001, r), y));
    }
    return new THREE.LatheGeometry(pts, segs || 28);
  }

  /* ───────────────────────── Studio Backdrop & Warm Oak Wooden Bench ───────────────────────── */
  function buildStudioBackdrop(wallPair) {
    var g = new THREE.Group();
    var floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 36),
      new THREE.MeshStandardMaterial({ map: makeFloorTexture(), roughness: 0.86, metalness: 0.02 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = FLOOR_Y;
    floor.receiveShadow = true;
    g.add(floor);

    var wallMat = new THREE.MeshStandardMaterial({
      map: wallPair.albedo,
      bumpMap: wallPair.bump,
      bumpScale: 0.006,
      roughness: 0.90,
      metalness: 0.02
    });
    var backWall = new THREE.Mesh(new THREE.PlaneGeometry(24, 12.5), wallMat);
    backWall.position.set(0, FLOOR_Y + 6.25, -5.8);
    backWall.receiveShadow = true;
    g.add(backWall);

    var sideMat = new THREE.MeshStandardMaterial({ color: 0xe6edf4, roughness: 0.92, metalness: 0.01 });
    [-11.8, 11.8].forEach(function (sx) {
      var side = new THREE.Mesh(new THREE.PlaneGeometry(16, 12.5), sideMat);
      side.position.set(sx, FLOOR_Y + 6.25, 1.2);
      side.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      side.receiveShadow = true;
      g.add(side);
    });

    var trimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65, metalness: 0.05 });
    var baseboard = new THREE.Mesh(new THREE.BoxGeometry(24, 0.32, 0.12), trimMat);
    baseboard.position.set(0, FLOOR_Y + 0.16, -5.74);
    baseboard.receiveShadow = true;
    g.add(baseboard);

    var rail = new THREE.Mesh(new THREE.BoxGeometry(24, 0.10, 0.08), trimMat);
    rail.position.set(0, 0.35, -5.76);
    g.add(rail);

    return g;
  }

  function buildWoodenTable(woodPair) {
    var g = new THREE.Group();
    var woodTopMat = new THREE.MeshStandardMaterial({
      map: woodPair.albedo,
      bumpMap: woodPair.bump,
      bumpScale: 0.012,
      roughness: 0.62,
      metalness: 0.04
    });
    var woodLegMat = new THREE.MeshStandardMaterial({
      map: woodPair.albedo,
      color: 0xe2ccb8,
      roughness: 0.72,
      metalness: 0.03
    });
    var apronMat = new THREE.MeshStandardMaterial({ color: 0x6b4224, roughness: 0.76, metalness: 0.03 });

    var topMesh = new THREE.Mesh(new THREE.BoxGeometry(TABLE_W, TABLE_THICK, TABLE_D), woodTopMat);
    topMesh.position.y = -TABLE_THICK * 0.5;
    topMesh.receiveShadow = true;
    topMesh.castShadow = true;
    g.add(topMesh);

    var apronH = 0.34;
    var insetX = TABLE_W - 0.72;
    var insetZ = TABLE_D - 0.72;
    var apronY = -TABLE_THICK - apronH * 0.5;
    [
      { w: insetX, d: 0.14, x: 0, z: insetZ * 0.5 },
      { w: insetX, d: 0.14, x: 0, z: -insetZ * 0.5 },
      { w: 0.14, d: insetZ, x: insetX * 0.5, z: 0 },
      { w: 0.14, d: insetZ, x: -insetX * 0.5, z: 0 }
    ].forEach(function (r) {
      var rail = new THREE.Mesh(new THREE.BoxGeometry(r.w, apronH, r.d), apronMat);
      rail.position.set(r.x, apronY, r.z);
      rail.castShadow = true;
      rail.receiveShadow = true;
      g.add(rail);
    });

    var legH = Math.abs(FLOOR_Y) - TABLE_THICK;
    var legGeo = new THREE.CylinderGeometry(0.18, 0.13, legH, 16);
    var lx = TABLE_W * 0.5 - 0.52;
    var lz = TABLE_D * 0.5 - 0.52;
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(function (p) {
      var leg = new THREE.Mesh(legGeo, woodLegMat);
      leg.position.set(p[0], -TABLE_THICK - legH * 0.5, p[1]);
      leg.castShadow = true;
      leg.receiveShadow = true;
      g.add(leg);
    });

    return g;
  }

  /* ───────────────────────── Tab 1 Builder: Fire Triangle (Candle + Glass Bell Jar) ───────────────────────── */
  function buildTriangleScene(ceramicPair) {
    var root = new THREE.Group();

    var porcelainMat = new THREE.MeshStandardMaterial({
      map: ceramicPair.albedo,
      bumpMap: ceramicPair.bump,
      bumpScale: 0.004,
      color: 0xffffff,
      roughness: 0.22,
      metalness: 0.04
    });
    var brassMat = new THREE.MeshStandardMaterial({
      color: 0xd6a53c,
      roughness: 0.24,
      metalness: 0.88
    });

    // 1. Wide Porcelain Plate resting cleanly on bench at y = 0 (inner well y = 0.08, outer radius 1.65)
    var platePts = [
      new THREE.Vector2(0.001, 0.00),
      new THREE.Vector2(1.22,  0.00),
      new THREE.Vector2(1.58,  0.06),
      new THREE.Vector2(1.66,  0.14),
      new THREE.Vector2(1.60,  0.16),
      new THREE.Vector2(1.28,  0.085),
      new THREE.Vector2(0.001, 0.085)
    ];
    var plate = new THREE.Mesh(new THREE.LatheGeometry(platePts, 48), porcelainMat);
    plate.castShadow = true;
    plate.receiveShadow = true;
    root.add(plate);

    // 2. Turned Brass Candle Holder resting on plate well at y = 0.085
    var holderPts = [
      new THREE.Vector2(0.001, 0.085),
      new THREE.Vector2(0.56,  0.085),
      new THREE.Vector2(0.58,  0.14),
      new THREE.Vector2(0.46,  0.17),
      new THREE.Vector2(0.16,  0.22),
      new THREE.Vector2(0.14,  0.30),
      new THREE.Vector2(0.32,  0.34),
      new THREE.Vector2(0.34,  0.46),
      new THREE.Vector2(0.28,  0.46),
      new THREE.Vector2(0.27,  0.36),
      new THREE.Vector2(0.001, 0.36)
    ];
    var holder = new THREE.Mesh(new THREE.LatheGeometry(holderPts, 36), brassMat);
    holder.castShadow = true;
    holder.receiveShadow = true;
    root.add(holder);

    // 3. Wax Candle + Wick (toggled by Fuel switch)
    triCandleGroup = new THREE.Group();
    root.add(triCandleGroup);

    var waxMat = new THREE.MeshStandardMaterial({
      color: 0xfbf3df,
      roughness: 0.42,
      metalness: 0.02
    });
    var waxBody = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.26, 1.24, 32), waxMat);
    waxBody.position.y = 0.36 + 0.62;
    waxBody.castShadow = true;
    waxBody.receiveShadow = true;
    triCandleGroup.add(waxBody);

    // Subtle melted wax rim lip at top of candle
    var waxRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.036, 10, 28), waxMat);
    waxRim.rotation.x = Math.PI / 2;
    waxRim.position.y = 1.60;
    triCandleGroup.add(waxRim);

    // Charred cotton wick
    var wick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.019, 0.22, 10),
      new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.95 })
    );
    wick.position.y = 1.71;
    triCandleGroup.add(wick);

    // Glowing red ember tip shown briefly when flame extinguishes
    triEmberMat = new THREE.MeshBasicMaterial({ color: 0xff4500, transparent: true, opacity: 0 });
    var emberDot = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), triEmberMat);
    emberDot.position.y = 1.82;
    triCandleGroup.add(emberDot);

    // 4. Flickering 3D Candle Flame anchored at wick tip (y = 1.80)
    triFlameGroup = new THREE.Group();
    triFlameGroup.position.set(0, 1.80, 0);
    triCandleGroup.add(triFlameGroup);

    var outerFlame = new THREE.Mesh(
      makeTeardropGeometry(0.145, 0.62, 24),
      new THREE.MeshBasicMaterial({ color: 0xffa726, transparent: true, opacity: 0.72, depthWrite: false })
    );
    outerFlame.renderOrder = 4;
    triFlameGroup.add(outerFlame);

    var innerFlame = new THREE.Mesh(
      makeTeardropGeometry(0.088, 0.42, 20),
      new THREE.MeshBasicMaterial({ color: 0xfff5b8, transparent: true, opacity: 0.94, depthWrite: false })
    );
    innerFlame.position.y = 0.04;
    innerFlame.renderOrder = 5;
    triFlameGroup.add(innerFlame);

    var blueBase = new THREE.Mesh(
      makeTeardropGeometry(0.095, 0.16, 18),
      new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.65, depthWrite: false })
    );
    blueBase.renderOrder = 5;
    triFlameGroup.add(blueBase);

    triFlameLight = new THREE.PointLight(0xffae42, 1.65, 8.5, 1.8);
    triFlameLight.position.set(0, 0.35, 0);
    triFlameGroup.add(triFlameLight);

    // 5. Inverted 3D Clear Glass Bell Jar poised above the candle (clickable!)
    triJarGroup = new THREE.Group();
    triJarGroup.position.y = state.tri.jarY;
    root.add(triJarGroup);

    var jarPts = [
      new THREE.Vector2(1.09, 0.00), // bottom glass rim inner edge
      new THREE.Vector2(1.16, 0.00), // bottom thickened rim outer
      new THREE.Vector2(1.16, 0.06),
      new THREE.Vector2(1.12, 0.08),
      new THREE.Vector2(1.12, 1.85)  // straight cylinder wall
    ];
    for (var s = 1; s <= 12; s++) {
      var ang = (s / 12) * (Math.PI * 0.5);
      jarPts.push(new THREE.Vector2(Math.cos(ang) * 1.12, 1.85 + Math.sin(ang) * 0.80));
    }
    jarPts.push(new THREE.Vector2(0.001, 2.65));

    var jarGlassMat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff,
      roughness: 0.06,
      metalness: 0.14,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var jarBody = new THREE.Mesh(new THREE.LatheGeometry(jarPts, 44), jarGlassMat);
    jarBody.renderOrder = 7;
    triJarGroup.add(jarBody);

    // Crisp glass rim highlight at bottom & top glass knob handle
    var rimMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.18,
      metalness: 0.25,
      transparent: true,
      opacity: 0.58
    });
    var jarRim = new THREE.Mesh(new THREE.TorusGeometry(1.125, 0.022, 12, 44), rimMat);
    jarRim.rotation.x = Math.PI / 2;
    jarRim.position.y = 0.02;
    triJarGroup.add(jarRim);

    var knobNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.16, 20), jarGlassMat);
    knobNeck.position.y = 2.71;
    knobNeck.renderOrder = 7;
    triJarGroup.add(knobNeck);

    var knobTop = new THREE.Mesh(new THREE.SphereGeometry(0.20, 24, 18), jarGlassMat);
    knobTop.scale.set(1, 0.78, 1);
    knobTop.position.y = 2.90;
    knobTop.renderOrder = 7;
    triJarGroup.add(knobTop);

    // Subtle warm condensation mist inside upper dome as O2 depletes
    triJarMistMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.85,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.BackSide
    });
    var mistDome = new THREE.Mesh(new THREE.SphereGeometry(1.06, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), triJarMistMat);
    mistDome.scale.set(1, 0.72, 1);
    mistDome.position.y = 1.85;
    mistDome.renderOrder = 6;
    triJarGroup.add(mistDome);

    // Subtle hover highlight halo on the glass knob/rim
    triJarHaloMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0 });
    var jarHalo = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.022, 10, 44), triJarHaloMat);
    jarHalo.rotation.x = Math.PI / 2;
    jarHalo.position.y = 0.04;
    triJarGroup.add(jarHalo);

    // 6. Translucent grey smoke wisp pool (22 soft puffs rising from extinguished wick)
    var smokeGeo = new THREE.SphereGeometry(0.068, 12, 10);
    for (var i = 0; i < 22; i++) {
      var sMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.95,
        transparent: true,
        opacity: 0,
        depthWrite: false
      });
      var sMesh = new THREE.Mesh(smokeGeo, sMat);
      sMesh.visible = false;
      sMesh.renderOrder = 6;
      root.add(sMesh);
      triSmokePool.push({
        mesh: sMesh, mat: sMat,
        x: 0, y: 1.82, z: 0,
        vx: 0, vy: 0, vz: 0,
        life: 0, maxLife: 2.2, phase: i * 0.7
      });
    }

    return root;
  }

  /* ───────────────────────── Tab 2 Builder: Close-Up 3-Layer Candle Flame + Steel Tongs & Glass Slide ───────────────────────── */
  function paintGlassSlide(sootAmt, waxAmt) {
    if (!slideCanvas) return;
    var ctx = slideCanvas.getContext('2d');
    var w = slideCanvas.width, h = slideCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Base clear borosilicate glass tint + crisp bevel edge
    ctx.fillStyle = 'rgba(220, 238, 255, 0.24)';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);

    var cx = w * 0.48, cy = h * 0.50;

    // Whitish unburnt wax vapour film (Inner dark zone)
    if (waxAmt > 0.01) {
      var wg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 78);
      wg.addColorStop(0.0, 'rgba(248, 250, 252,' + (0.62 * waxAmt).toFixed(2) + ')');
      wg.addColorStop(0.55, 'rgba(241, 245, 249,' + (0.44 * waxAmt).toFixed(2) + ')');
      wg.addColorStop(1.0, 'rgba(241, 245, 249, 0)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(cx, cy, 78, 0, Math.PI * 2);
      ctx.fill();
    }

    // Authentic circular black CARBON SOOT RING (Middle luminous yellow zone!)
    if (sootAmt > 0.01) {
      var outerR = 62 + sootAmt * 34;
      var innerR = 16 + sootAmt * 12;
      var sg = ctx.createRadialGradient(cx, cy, innerR * 0.3, cx, cy, outerR);
      var aMax = Math.min(0.96, sootAmt * 1.12);
      sg.addColorStop(0.00, 'rgba(28, 26, 26,' + (aMax * 0.36).toFixed(2) + ')'); // slightly lighter centre (ring!)
      sg.addColorStop(0.38, 'rgba(15, 14, 14,' + (aMax * 0.94).toFixed(2) + ')'); // dense jet-black ring
      sg.addColorStop(0.68, 'rgba(24, 22, 20,' + (aMax * 0.82).toFixed(2) + ')');
      sg.addColorStop(0.86, 'rgba(52, 42, 34,' + (aMax * 0.35).toFixed(2) + ')');
      sg.addColorStop(1.00, 'rgba(52, 42, 34, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fill();
    }

    slideTex.needsUpdate = true;
  }

  function buildZonesScene() {
    var root = new THREE.Group();

    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd6a53c, roughness: 0.24, metalness: 0.88 });
    var waxMat   = new THREE.MeshStandardMaterial({ color: 0xfbf3df, roughness: 0.40, metalness: 0.02 });
    var steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.90 });

    // 1. Polished Brass Saucer resting flush on bench at y = 0
    var saucerPts = [
      new THREE.Vector2(0.001, 0.00),
      new THREE.Vector2(0.76,  0.00),
      new THREE.Vector2(0.96,  0.10),
      new THREE.Vector2(0.92,  0.16),
      new THREE.Vector2(0.62,  0.10),
      new THREE.Vector2(0.42,  0.10),
      new THREE.Vector2(0.42,  0.22),
      new THREE.Vector2(0.36,  0.22),
      new THREE.Vector2(0.36,  0.10),
      new THREE.Vector2(0.001, 0.10)
    ];
    var saucer = new THREE.Mesh(new THREE.LatheGeometry(saucerPts, 40), brassMat);
    saucer.castShadow = true;
    saucer.receiveShadow = true;
    root.add(saucer);

    // 2. Tall Close-Up Wax Candle (y = 0.10 to y = 1.50, radius 0.34)
    var candle = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.345, 1.40, 36), waxMat);
    candle.position.y = 0.80;
    candle.castShadow = true;
    candle.receiveShadow = true;
    root.add(candle);

    var waxTopLip = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.048, 12, 32), waxMat);
    waxTopLip.rotation.x = Math.PI / 2;
    waxTopLip.position.y = 1.49;
    root.add(waxTopLip);

    // Braided dark wick (y = 1.48 to y = 1.72)
    var wick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.022, 0.25, 12),
      new THREE.MeshStandardMaterial({ color: 0x1a1715, roughness: 0.95 })
    );
    wick.position.y = 1.60;
    root.add(wick);

    // 3. Clearly Sculpted, Glowing 3-Layer 3D Candle Flame (y = 1.62 to y = 3.38)
    // Layer A: Innermost Dark Zone (unburnt wax vapour — least hot ~600 C)
    zoneInnerMesh = new THREE.Mesh(
      makeTeardropGeometry(0.115, 0.46, 24),
      new THREE.MeshStandardMaterial({
        color: 0x161b29,
        emissive: 0x101524,
        emissiveIntensity: 0.4,
        roughness: 0.6,
        transparent: true,
        opacity: 0.92
      })
    );
    zoneInnerMesh.position.y = 1.66;
    zoneInnerMesh.renderOrder = 2;
    root.add(zoneInnerMesh);

    // Layer B: Middle Luminous Bright Yellow Zone (partial combustion ~1000 C)
    zoneMidMesh = new THREE.Mesh(
      makeTeardropGeometry(0.265, 1.20, 28),
      new THREE.MeshBasicMaterial({
        color: 0xffce2e,
        transparent: true,
        opacity: 0.72,
        depthWrite: false
      })
    );
    zoneMidMesh.position.y = 1.72;
    zoneMidMesh.renderOrder = 3;
    root.add(zoneMidMesh);

    // Layer C: Outer Faint Blue Zone (complete combustion, hottest ~1400 C)
    zoneOuterMesh = new THREE.Mesh(
      makeTeardropGeometry(0.38, 1.76, 32),
      new THREE.MeshBasicMaterial({
        color: 0x3b9eff,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    );
    zoneOuterMesh.position.y = 1.62;
    zoneOuterMesh.renderOrder = 4;
    root.add(zoneOuterMesh);

    // Subtle target zone indicator ring around selected height
    zoneRingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 });
    zoneRingMesh = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.012, 10, 40), zoneRingMat);
    zoneRingMesh.rotation.x = Math.PI / 2;
    zoneRingMesh.position.y = ZONE_INFO.outer.y;
    root.add(zoneRingMesh);

    zoneLight = new THREE.PointLight(0xffb84d, 1.8, 9.0, 1.8);
    zoneLight.position.set(0, 2.35, 0.25);
    root.add(zoneLight);

    // 4. 3D Clear Glass Slide Held in Stainless Steel Tongs (clickable!)
    tongsGroup = new THREE.Group();
    tongsGroup.position.set(state.zones.slideX, state.zones.slideY, 0);
    root.add(tongsGroup);

    slideCanvas = document.createElement('canvas');
    slideCanvas.width = 512; slideCanvas.height = 256;
    slideTex = new THREE.CanvasTexture(slideCanvas);
    setSRGB(slideTex);
    paintGlassSlide(0, 0);

    var slideMat = new THREE.MeshStandardMaterial({
      map: slideTex,
      roughness: 0.08,
      metalness: 0.10,
      transparent: true,
      opacity: 0.96
    });
    var slideMesh = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.036, 0.56), slideMat);
    slideMesh.renderOrder = 5;
    slideMesh.castShadow = true;
    tongsGroup.add(slideMesh);

    // Warm orange-red thermal glow overlay when held in hottest outer blue zone
    slideHeatMat = new THREE.MeshBasicMaterial({
      color: 0xff6b2b,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    var heatDisc = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24), slideHeatMat);
    heatDisc.rotation.x = -Math.PI / 2;
    heatDisc.position.y = 0.022;
    heatDisc.renderOrder = 6;
    tongsGroup.add(heatDisc);

    // Stainless steel laboratory crucible tongs gripping right end of glass slide (x = +0.52 to +2.35)
    var jawTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.024, 0.09), steelMat);
    jawTop.position.set(0.56, 0.032, 0);
    tongsGroup.add(jawTop);

    var jawBot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.024, 0.09), steelMat);
    jawBot.position.set(0.56, -0.032, 0);
    tongsGroup.add(jawBot);

    // Two sleek crossed tong arms extending to the right
    [-1, 1].forEach(function (side) {
      var arm = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.55, 12), steelMat);
      arm.rotation.z = Math.PI / 2;
      arm.rotation.y = side * 0.075;
      arm.position.set(1.42, 0, side * 0.065);
      arm.castShadow = true;
      tongsGroup.add(arm);

      // Oval finger loop at end of each handle
      var loop = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.024, 10, 24), steelMat);
      loop.rotation.x = Math.PI / 2;
      loop.position.set(2.26, 0, side * 0.16);
      tongsGroup.add(loop);
    });

    // Brass pivot rivet pin
    var rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.09, 16), brassMat);
    rivet.position.set(1.08, 0, 0);
    tongsGroup.add(rivet);

    // Hover glow ring on tongs pivot
    tongsHaloMat = new THREE.MeshBasicMaterial({ color: 0xffc20e, transparent: true, opacity: 0 });
    var tongsHalo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 10, 24), tongsHaloMat);
    tongsHalo.rotation.x = Math.PI / 2;
    tongsHalo.position.set(1.08, 0.06, 0);
    tongsGroup.add(tongsHalo);

    return root;
  }

  /* ───────────────────────── Tab 3 Builder: Ignition Temperature (Dry vs Water-Filled Paper Cups) ───────────────────────── */
  function makeFlamePlumeTexture(mode) {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 384;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 384);

    // Paint an organic, softly feathered flickering flame plume (no hard polygon edges)
    var lean = mode === 'left' ? -22 : (mode === 'right' ? 22 : 0);
    var isCore = mode === 'core';

    // Build layered soft blurred organic flame teardrops from outer glow -> bright hot core
    var layers = isCore ? [
      { r: 58, h: 205, yBase: 332, c0: 'rgba(255,255,235,0.98)', c1: 'rgba(255,226,112,0.78)', c2: 'rgba(255,152,24,0.0)' },
      { r: 34, h: 145, yBase: 334, c0: 'rgba(255,255,255,0.98)', c1: 'rgba(255,248,196,0.85)', c2: 'rgba(255,212,96,0.0)' }
    ] : [
      { r: 94, h: 325, yBase: 346, c0: 'rgba(232,68,12,0.72)',  c1: 'rgba(218,52,10,0.44)',  c2: 'rgba(180,28,4,0.0)' },
      { r: 72, h: 280, yBase: 342, c0: 'rgba(255,126,18,0.88)', c1: 'rgba(255,94,14,0.58)',  c2: 'rgba(240,56,8,0.0)' },
      { r: 48, h: 215, yBase: 338, c0: 'rgba(255,214,68,0.95)', c1: 'rgba(255,168,28,0.68)', c2: 'rgba(255,104,16,0.0)' },
      { r: 26, h: 132, yBase: 336, c0: 'rgba(255,250,210,0.95)',c1: 'rgba(255,224,104,0.65)',c2: 'rgba(255,180,40,0.0)' }
    ];

    layers.forEach(function (ly) {
      var steps = 26;
      for (var i = 0; i < steps; i++) {
        var u = i / (steps - 1); // 0 = base, 1 = tip
        var yy = ly.yBase - u * ly.h;
        var taper = Math.sin(Math.pow(u, 0.58) * Math.PI) * Math.pow(1 - u * 0.36, 0.85);
        var rad = Math.max(4, ly.r * (0.22 + taper * 0.92));
        var waveX = 128 + lean * Math.pow(u, 1.35) + Math.sin(u * Math.PI * 2.1 + (mode === 'right' ? 1.4 : 0)) * (ly.r * 0.14) * u;
        var g = ctx.createRadialGradient(waveX, yy, 0, waveX, yy, rad);
        var alphaScale = (1 - u * 0.45);
        g.addColorStop(0.0, ly.c0);
        g.addColorStop(0.48, ly.c1);
        g.addColorStop(1.0, ly.c2);
        ctx.save();
        ctx.globalAlpha = 0.24 * alphaScale;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(waveX, yy, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });

    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    return tex;
  }

  function makeEmberBedTexture() {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);
    var g = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    g.addColorStop(0.0, 'rgba(255,232,128,0.95)');
    g.addColorStop(0.42, 'rgba(255,126,24,0.88)');
    g.addColorStop(0.75, 'rgba(138,32,10,0.78)');
    g.addColorStop(0.92, 'rgba(34,20,14,0.82)');
    g.addColorStop(1.0, 'rgba(22,16,14,0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.fill();
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    return tex;
  }

  function makeSoftPuffTexture(r, g, b) {
    var c = document.createElement('canvas');
    c.width = 192; c.height = 192;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 192, 192);
    var lobes = [
      { x: 96, y: 96, rad: 78, a: 0.42 },
      { x: 74, y: 88, rad: 56, a: 0.30 },
      { x: 118, y: 92, rad: 52, a: 0.28 },
      { x: 94, y: 74, rad: 48, a: 0.26 },
      { x: 96, y: 116, rad: 50, a: 0.22 }
    ];
    lobes.forEach(function (lb) {
      var gr = ctx.createRadialGradient(lb.x, lb.y, 0, lb.x, lb.y, lb.rad);
      gr.addColorStop(0.0, 'rgba(' + r + ',' + g + ',' + b + ',' + lb.a + ')');
      gr.addColorStop(0.55, 'rgba(' + r + ',' + g + ',' + b + ',' + (lb.a * 0.48).toFixed(3) + ')');
      gr.addColorStop(1.0, 'rgba(' + r + ',' + g + ',' + b + ',0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(lb.x, lb.y, lb.rad, 0, Math.PI * 2);
      ctx.fill();
    });
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    return tex;
  }

  function paintPaperCup(canvas, tex, charAmt, isWet) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var w = canvas.width, h = canvas.height;

    // Clean warm off-white paper cup base
    ctx.fillStyle = '#f8f4ea';
    ctx.fillRect(0, 0, w, h);

    if (paperImg) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.55;
      ctx.drawImage(paperImg, 0, 0, w, h);
      ctx.restore();
    }

    // Subtle printed paper-cup rim stripe near top
    ctx.fillStyle = isWet ? '#1f74d6' : '#d97706';
    ctx.fillRect(0, 14, w, 14);

    // Label printed neatly around cup wall
    ctx.fillStyle = '#0f2744';
    ctx.font = '800 32px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var txt = isWet ? 'WATER CUP' : 'DRY CUP';
    ctx.fillText(txt, w * 0.25, h * 0.36);
    ctx.fillText(txt, w * 0.75, h * 0.36);

    // Realistic organic wavy bottom-up paper scorching & charring on dry cup (no cartoon polka dots!)
    if (charAmt > 0.01) {
      var u = LAB.clamp(charAmt, 0, 1);

      function burnFrontY(x) {
        var t = (x / w) * Math.PI * 2;
        var wave = Math.sin(t * 3 + 0.4) * 14
                 + Math.sin(t * 7 + 1.8) * 7
                 + Math.cos(t * 13 + 0.9) * 3.5;
        return h * (1 - 0.14 - u * 0.70) + wave * (0.45 + u * 0.55);
      }

      // 1. Soft toasted tan heat-scorch band above the dark char edge
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (var x0 = 0; x0 <= w; x0 += 8) {
        ctx.lineTo(x0, burnFrontY(x0) - 24 - u * 20);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      var gHeat = ctx.createLinearGradient(0, h * (1 - 0.26 - u * 0.72), 0, h);
      gHeat.addColorStop(0.0, 'rgba(186, 118, 48, 0)');
      gHeat.addColorStop(0.32, 'rgba(154, 82, 26, ' + (0.42 * u).toFixed(2) + ')');
      gHeat.addColorStop(0.68, 'rgba(84, 38, 16, ' + (0.76 * u).toFixed(2) + ')');
      gHeat.addColorStop(1.0, 'rgba(28, 18, 14, ' + Math.min(0.95, u * 1.15).toFixed(2) + ')');
      ctx.fillStyle = gHeat;
      ctx.fill();
      ctx.restore();

      // 2. Deep charcoal charred lower body following the organic wavy burn line
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (var x1 = 0; x1 <= w; x1 += 6) {
        ctx.lineTo(x1, burnFrontY(x1));
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      var gChar = ctx.createLinearGradient(0, h * (1 - 0.14 - u * 0.70), 0, h);
      gChar.addColorStop(0.0, 'rgba(72, 34, 14, ' + (0.75 * u).toFixed(2) + ')');
      gChar.addColorStop(0.22, 'rgba(34, 21, 15, ' + Math.min(0.94, u * 1.1).toFixed(2) + ')');
      gChar.addColorStop(1.0, 'rgba(18, 14, 12, ' + Math.min(0.98, u * 1.3).toFixed(2) + ')');
      ctx.fillStyle = gChar;
      ctx.fill();
      ctx.restore();

      // 3. Fine fibrous soot & ash grain speckles (soft feathered, subtle texture)
      var rand = seeded(6061);
      for (var i = 0; i < Math.floor(u * 95); i++) {
        var sx = rand() * w;
        var front = burnFrontY(sx);
        var sy = front - 14 + rand() * (h - front + 14);
        var sr = 3 + rand() * 8;
        var sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
        var isAsh = i % 5 === 0;
        sg.addColorStop(0, isAsh ? 'rgba(92,82,74,' + (0.22 * u).toFixed(2) + ')' : 'rgba(18,12,9,' + (0.34 * u).toFixed(2) + ')');
        sg.addColorStop(1, 'rgba(18,12,9,0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Subtle smoldering glowing ember edge along the wavy char front when ignited
      if (u > 0.72) {
        var emb = (u - 0.72) / 0.28;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255, 118, 28, ' + (0.62 * emb).toFixed(2) + ')';
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (var x2 = 0; x2 <= w; x2 += 8) {
          var fy = burnFrontY(x2) + 2;
          if (x2 === 0) ctx.moveTo(x2, fy); else ctx.lineTo(x2, fy);
        }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 214, 96, ' + (0.48 * emb).toFixed(2) + ')';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
    }

    tex.needsUpdate = true;
  }

  function makeStationPlaque(text, subText, accentHex) {
    var c = document.createElement('canvas');
    c.width = 640; c.height = 152;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#0f2744';
    ctx.fillRect(0, 0, 640, 152);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 628, 140);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 46px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(text, 320, 58);
    ctx.fillStyle = accentHex;
    ctx.font = '700 26px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(subText, 320, 112);
    var tex = new THREE.CanvasTexture(c);
    setSRGB(tex);
    tex.anisotropy = 4;
    return tex;
  }

  function buildSpiritLampAndStand(stationX, isWet, ironMat, steelMat, brassMat) {
    var st = new THREE.Group();
    st.position.set(stationX, 0, 0);

    // 1. Generously sized cast-iron retort stand base (z = -1.22 to +0.72) supporting BOTH the rod and the entire spirit lamp!
    var base = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.09, 1.94), ironMat);
    base.position.set(0, 0.045, -0.25);
    base.castShadow = true;
    base.receiveShadow = true;
    st.add(base);

    // Vertical steel rod (z = -0.98, y = 0.09 to y = 2.75)
    var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 2.66, 16), steelMat);
    rod.position.set(0, 1.42, -0.98);
    rod.castShadow = true;
    st.add(rod);

    // Bosshead clamp at y = 1.63
    var boss = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.24), ironMat);
    boss.position.set(0, 1.63, -0.94);
    st.add(boss);

    // Horizontal stem to iron support ring
    var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.48, 12), ironMat);
    stem.rotation.x = Math.PI / 2;
    stem.position.set(0, 1.63, -0.72);
    st.add(stem);

    // Iron ring centered at (0, 1.63, 0)
    var ring = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.032, 12, 36), ironMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 1.63, 0);
    ring.castShadow = true;
    st.add(ring);

    // Fine metallic wire gauze mesh disc sitting flush on top of ring (y = 1.645)
    var gauze = new THREE.Mesh(
      new THREE.CylinderGeometry(0.51, 0.51, 0.014, 28),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.72, metalness: 0.65 })
    );
    gauze.position.set(0, 1.645, 0);
    gauze.receiveShadow = true;
    st.add(gauze);

    // 2. Clickable Glass Spirit Lamp seated cleanly ON TOP of the enlarged iron base (y = 0.094, zero overlap!)
    var lampPick = new THREE.Group();
    lampPick.position.y = 0.094;
    st.add(lampPick);

    var lampPts = [
      new THREE.Vector2(0.001, 0.00),
      new THREE.Vector2(0.44,  0.00),
      new THREE.Vector2(0.48,  0.14),
      new THREE.Vector2(0.44,  0.48),
      new THREE.Vector2(0.24,  0.66),
      new THREE.Vector2(0.18,  0.76),
      new THREE.Vector2(0.16,  0.76),
      new THREE.Vector2(0.16,  0.66),
      new THREE.Vector2(0.41,  0.46),
      new THREE.Vector2(0.42,  0.05),
      new THREE.Vector2(0.001, 0.05)
    ];
    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xf4f9ff,
      roughness: 0.08,
      metalness: 0.14,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var lampBody = new THREE.Mesh(new THREE.LatheGeometry(lampPts, 32), glassMat);
    lampBody.renderOrder = 4;
    lampBody.castShadow = true;
    lampPick.add(lampBody);

    // Methylated spirit liquid inside lamp reservoir
    var spirit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.41, 0.43, 0.40, 28),
      new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.12, transparent: true, opacity: 0.52 })
    );
    spirit.position.y = 0.25;
    spirit.renderOrder = 3;
    lampPick.add(spirit);

    // Brass wick holder collar + white cotton wick
    var collar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.14, 20), brassMat);
    collar.position.y = 0.80;
    lampPick.add(collar);

    var wick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.042, 0.16, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.95 })
    );
    wick.position.y = 0.92;
    lampPick.add(wick);

    // Subtle hover highlight halo around lamp base + generous invisible click hitbox
    var lampHaloMat = new THREE.MeshBasicMaterial({ color: 0xffc20e, transparent: true, opacity: 0 });
    var lampHalo = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.024, 10, 32), lampHaloMat);
    lampHalo.rotation.x = Math.PI / 2;
    lampHalo.position.y = 0.04;
    lampPick.add(lampHalo);

    var lampHit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.56, 1.38, 16),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    lampHit.position.y = 0.69;
    lampPick.add(lampHit);

    // Spirit lamp flame (from y = 1.044 to y = 1.564, cleanly beneath wire gauze at y = 1.63!)
    var lFlame = new THREE.Group();
    lFlame.position.set(0, 1.044, 0);
    lFlame.visible = false;
    st.add(lFlame);

    var fBlue = new THREE.Mesh(
      makeTeardropGeometry(0.13, 0.46, 20),
      new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.62, depthWrite: false })
    );
    fBlue.renderOrder = 5;
    lFlame.add(fBlue);

    var fGold = new THREE.Mesh(
      makeTeardropGeometry(0.085, 0.52, 18),
      new THREE.MeshBasicMaterial({ color: 0xffb732, transparent: true, opacity: 0.85, depthWrite: false })
    );
    fGold.position.y = 0.04;
    fGold.renderOrder = 6;
    lFlame.add(fGold);

    var lLight = new THREE.PointLight(0xff9f38, 0, 5.5, 2.0);
    lLight.position.set(0, 0.30, 0);
    lFlame.add(lLight);

    // 3. Paper Cup resting cleanly on the wire gauze (y = 1.655 to y = 2.545)
    var cupCanvas = document.createElement('canvas');
    cupCanvas.width = 512; cupCanvas.height = 256;
    var cupTex = new THREE.CanvasTexture(cupCanvas);
    setSRGB(cupTex);
    paintPaperCup(cupCanvas, cupTex, 0, isWet);

    var cupMat = new THREE.MeshStandardMaterial({
      map: cupTex,
      roughness: 0.84,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
    // Hollow tapered paper cup wall (open top)
    var cupWall = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.35, 0.89, 32, 1, true), cupMat);
    cupWall.position.y = 2.10;
    cupWall.castShadow = true;
    cupWall.receiveShadow = true;
    st.add(cupWall);

    // Paper cup bottom disc
    var cupBottom = new THREE.Mesh(
      new THREE.CircleGeometry(0.35, 28),
      new THREE.MeshStandardMaterial({ color: 0xf3ede0, roughness: 0.88, side: THREE.DoubleSide })
    );
    cupBottom.rotation.x = -Math.PI / 2;
    cupBottom.position.y = 1.658;
    st.add(cupBottom);

    // Rolled rim at top of paper cup
    var cupRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.51, 0.022, 10, 32),
      new THREE.MeshStandardMaterial({ color: 0xf8f4ea, roughness: 0.78 })
    );
    cupRim.rotation.x = Math.PI / 2;
    cupRim.position.y = 2.545;
    st.add(cupRim);

    // Tall, angled tabletop lectern plaque cleanly separated in front of the enlarged iron base
    var plaqueStand = new THREE.Mesh(
      new THREE.BoxGeometry(2.44, 0.58, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0b1c32, roughness: 0.55, metalness: 0.12 })
    );
    plaqueStand.position.set(0, 0.23, 1.24);
    plaqueStand.rotation.x = -0.68;
    plaqueStand.castShadow = true;
    plaqueStand.receiveShadow = true;
    st.add(plaqueStand);

    var plaqueFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.36, 0.54),
      new THREE.MeshStandardMaterial({
        map: makeStationPlaque(
          isWet ? 'WATER-FILLED CUP' : 'DRY PAPER CUP',
          isWet ? 'BOILS AT 100 °C · UNBURNT' : 'IGNITES PAST 233 °C',
          isWet ? '#38bdf8' : '#f59e0b'
        ),
        roughness: 0.35
      })
    );
    plaqueFace.position.set(0, 0, 0.044);
    plaqueStand.add(plaqueFace);

    return {
      group: st,
      lampPick: lampPick,
      lampHaloMat: lampHaloMat,
      lampFlame: lFlame,
      lampLight: lLight,
      cupCanvas: cupCanvas,
      cupTex: cupTex
    };
  }

  function buildIgnitionScene() {
    var root = new THREE.Group();
    var ironMat  = new THREE.MeshStandardMaterial({ color: 0x263241, roughness: 0.56, metalness: 0.65 });
    var steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.24, metalness: 0.88 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd6a53c, roughness: 0.24, metalness: 0.88 });

    // Left Station: Dry Paper Cup (x = -1.92)
    var leftSt = buildSpiritLampAndStand(-1.92, false, ironMat, steelMat, brassMat);
    root.add(leftSt.group);
    ignLampFlameL = leftSt.lampFlame;
    ignLightL     = leftSt.lampLight;
    dryCupCanvas  = leftSt.cupCanvas;
    dryCupTex     = leftSt.cupTex;
    ignLampPickGroups.push(leftSt.lampPick);
    ignLampHaloMats.push(leftSt.lampHaloMat);

    // Organic volumetric 3D fire rising cleanly from inside the Dry Paper Cup mouth past 233 C (zero wall clipping!)
    dryFireGroup = new THREE.Group();
    dryFireGroup.position.set(-1.92, 2.45, 0);
    dryFireGroup.visible = false;
    root.add(dryFireGroup);

    // Glowing ember bed nestled just inside the cup rim (never pokes through outer wall)
    var emberBed = new THREE.Mesh(
      new THREE.CircleGeometry(0.43, 32),
      new THREE.MeshBasicMaterial({ map: makeEmberBedTexture(), transparent: true, opacity: 0.94, depthWrite: false, side: THREE.DoubleSide })
    );
    emberBed.rotation.x = -Math.PI / 2;
    emberBed.position.y = 0.035;
    emberBed.renderOrder = 5;
    dryFireGroup.add(emberBed);

    var texFlameC = makeFlamePlumeTexture('center');
    var texFlameL = makeFlamePlumeTexture('left');
    var texFlameR = makeFlamePlumeTexture('right');
    var texFlameCore = makeFlamePlumeTexture('core');

    [
      { x:  0.00, y: 0.00, z:  0.00, sx: 0.96, sy: 1.46, tex: texFlameC,    op: 0.92, add: false, ph: 0.0, spd: 9.2, tilt: 0.07 },
      { x: -0.17, y: 0.01, z:  0.09, sx: 0.68, sy: 1.10, tex: texFlameL,    op: 0.84, add: false, ph: 1.4, spd: 11.4, tilt: 0.14 },
      { x:  0.17, y: 0.01, z: -0.08, sx: 0.66, sy: 1.04, tex: texFlameR,    op: 0.84, add: false, ph: 2.7, spd: 10.6, tilt: -0.13 },
      { x: -0.08, y: 0.02, z: -0.14, sx: 0.60, sy: 0.96, tex: texFlameR,    op: 0.78, add: false, ph: 3.9, spd: 12.1, tilt: 0.10 },
      { x:  0.10, y: 0.02, z:  0.13, sx: 0.56, sy: 0.90, tex: texFlameL,    op: 0.76, add: false, ph: 5.1, spd: 13.0, tilt: -0.11 },
      { x:  0.00, y: 0.02, z:  0.03, sx: 0.56, sy: 0.86, tex: texFlameCore, op: 0.92, add: true,  ph: 0.8, spd: 14.5, tilt: 0.05 },
      { x:  0.04, y: 0.03, z: -0.03, sx: 0.44, sy: 0.70, tex: texFlameCore, op: 0.82, add: true,  ph: 2.2, spd: 16.0, tilt: -0.06 }
    ].forEach(function (cfg) {
      var spMat = new THREE.SpriteMaterial({
        map: cfg.tex,
        transparent: true,
        opacity: cfg.op,
        depthWrite: false,
        blending: cfg.add ? THREE.AdditiveBlending : THREE.NormalBlending
      });
      var sp = new THREE.Sprite(spMat);
      sp.center.set(0.5, 0.12);
      sp.position.set(cfg.x, cfg.y, cfg.z);
      sp.scale.set(cfg.sx, cfg.sy, 1);
      sp.renderOrder = cfg.add ? 7 : 6;
      dryFireGroup.add(sp);
      dryFlameSprites.push({
        sprite: sp, mat: spMat,
        bx: cfg.x, by: cfg.y, bz: cfg.z,
        sx: cfg.sx, sy: cfg.sy, baseOp: cfg.op,
        ph: cfg.ph, spd: cfg.spd, tilt: cfg.tilt
      });
    });

    dryFireLight = new THREE.PointLight(0xff7b1c, 0, 8.5, 1.8);
    dryFireLight.position.set(0, 0.65, 0);
    dryFireGroup.add(dryFireLight);

    // Rising glowing orange ember sparks drifting out of the burning cup
    var embGeo = new THREE.SphereGeometry(0.017, 6, 6);
    for (var ei = 0; ei < 14; ei++) {
      var embMat = new THREE.MeshBasicMaterial({
        color: ei % 2 === 0 ? 0xffd166 : 0xff6b1a,
        transparent: true,
        opacity: 0,
        depthWrite: false
      });
      var embMesh = new THREE.Mesh(embGeo, embMat);
      embMesh.visible = false;
      embMesh.renderOrder = 8;
      root.add(embMesh);
      dryEmberPool.push({ mesh: embMesh, mat: embMat, x: -1.92, y: 2.6, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1.1, ph: ei * 0.9 });
    }

    // Soft wispy smoke sprites rising from burning dry paper cup (replaces hard grey spheres)
    var drySmokeTex = makeSoftPuffTexture(72, 82, 96);
    for (var si = 0; si < 18; si++) {
      var smMat = new THREE.SpriteMaterial({ map: drySmokeTex, transparent: true, opacity: 0, depthWrite: false });
      var smSp = new THREE.Sprite(smMat);
      smSp.visible = false;
      smSp.renderOrder = 7;
      root.add(smSp);
      drySmokePool.push({ mesh: smSp, mat: smMat, x: -1.92, y: 2.95, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1.9, rot: Math.random() * 6.28, rSpd: (Math.random() - 0.5) * 0.8 });
    }

    // Right Station: Water-Filled Paper Cup (x = +1.92)
    var rightSt = buildSpiritLampAndStand(1.92, true, ironMat, steelMat, brassMat);
    root.add(rightSt.group);
    ignLampFlameR = rightSt.lampFlame;
    ignLightR     = rightSt.lampLight;
    wetCupCanvas  = rightSt.cupCanvas;
    wetCupTex     = rightSt.cupTex;
    ignLampPickGroups.push(rightSt.lampPick);
    ignLampHaloMats.push(rightSt.lampHaloMat);

    // Soft fizzle-out smoke wisps rising from both spirit lamp wicks when paused/extinguished
    var lampSmokeTex = makeSoftPuffTexture(196, 208, 222);
    for (var lsi = 0; lsi < 14; lsi++) {
      var lSmMat = new THREE.SpriteMaterial({ map: lampSmokeTex, transparent: true, opacity: 0, depthWrite: false });
      var lSmSp = new THREE.Sprite(lSmMat);
      lSmSp.visible = false;
      lSmSp.renderOrder = 7;
      root.add(lSmSp);
      lampSmokePool.push({
        mesh: lSmSp, mat: lSmMat,
        baseX: lsi % 2 === 0 ? -1.92 : 1.92,
        x: 0, y: 1.09, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1.1, rot: Math.random() * 6.28
      });
    }

    // Crystal-clear water inside right paper cup (y = 1.67 to y = 2.34)
    var waterBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.345, 0.67, 28),
      new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.12, transparent: true, opacity: 0.56, depthWrite: false })
    );
    waterBody.position.set(1.92, 2.005, 0);
    waterBody.renderOrder = 4;
    root.add(waterBody);

    var waterTop = new THREE.Mesh(
      new THREE.CircleGeometry(0.458, 28),
      new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.06, metalness: 0.10, transparent: true, opacity: 0.72 })
    );
    waterTop.rotation.x = -Math.PI / 2;
    waterTop.position.set(1.92, 2.342, 0);
    waterTop.renderOrder = 5;
    root.add(waterTop);

    // Rising boiling bubbles inside water at 100 C
    var bubGeo = new THREE.SphereGeometry(0.032, 8, 8);
    var bubMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.08, transparent: true, opacity: 0.78 });
    for (var bi = 0; bi < 14; bi++) {
      var bMesh = new THREE.Mesh(bubGeo, bubMat);
      bMesh.visible = false;
      root.add(bMesh);
      wetBubbles.push({
        mesh: bMesh,
        ang: (bi / 14) * Math.PI * 2,
        rad: 0.06 + (bi % 4) * 0.08,
        y: 1.71 + (bi / 14) * 0.60,
        spd: 0.55 + (bi % 3) * 0.25
      });
    }

    // Soft wispy white steam sprites rising from boiling water cup at 100 C
    var wetSteamTex = makeSoftPuffTexture(248, 252, 255);
    for (var ti = 0; ti < 20; ti++) {
      var stMat = new THREE.SpriteMaterial({ map: wetSteamTex, transparent: true, opacity: 0, depthWrite: false });
      var stSp = new THREE.Sprite(stMat);
      stSp.visible = false;
      stSp.renderOrder = 7;
      root.add(stSp);
      wetSteamPool.push({ mesh: stSp, mat: stMat, x: 1.92, y: 2.39, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1.9, rot: Math.random() * 6.28, rSpd: (Math.random() - 0.5) * 0.6 });
    }

    return root;
  }

  /* ───────────────────────── Per-Tab Simulation Steps & UI Sync ───────────────────────── */
  function updateTriangleUI() {
    var ts = state.tri;

    // 3 Essentials toggle buttons
    var fBtn = LAB.$('tri-tog-fuel'), oBtn = LAB.$('tri-tog-oxy'), hBtn = LAB.$('tri-tog-heat');
    fBtn.setAttribute('aria-pressed', String(ts.fuel));
    LAB.$('tri-tog-fuel-st').textContent = ts.fuel ? 'Wax ON' : 'Removed';

    var oxyOpen = !ts.jarLowered;
    oBtn.setAttribute('aria-pressed', String(oxyOpen));
    LAB.$('tri-tog-oxy-st').textContent = oxyOpen ? 'Open Air' : 'Jar Sealed';

    hBtn.setAttribute('aria-pressed', String(ts.burning));
    LAB.$('tri-tog-heat-st').textContent = ts.burning ? 'Lit' : 'Off';

    LAB.$('tri-jar-btn').textContent = ts.jarLowered ? 'Lift glass bell jar' : 'Lower glass bell jar';
    LAB.$('tri-ignite').disabled = ts.burning || !ts.fuel;

    // Readouts
    LAB.$('tri-r-fuel').textContent = ts.fuel ? 'Present (Wax candle)' : 'Removed (No fuel)';
    LAB.$('tri-r-fuel').className = ts.fuel ? '' : 'pos';

    var o2El = LAB.$('tri-r-o2');
    o2El.textContent = ts.o2.toFixed(1) + '% (' + (ts.jarLowered ? (ts.o2 <= 12.2 ? 'Depleted!' : 'Falling…') : 'Open air') + ')';
    o2El.className = ts.o2 < 16 ? 'pos' : 'neg';

    var hEl = LAB.$('tri-r-heat');
    hEl.textContent = ts.burning ? (ts.o2 < 16 ? 'Flickering weakly…' : 'Burning steadily') : 'Extinguished (No flame)';
    hEl.className = ts.burning ? 'pos' : '';

    var vEl = LAB.$('tri-verdict');
    if (ts.burning) {
      vEl.textContent = ts.jarLowered ? 'Using trapped O₂ inside jar…' : 'All 3 present — Burning!';
      vEl.className = 'pos';
    } else if (!ts.fuel) {
      vEl.textContent = 'Missing Fuel — Cannot burn';
      vEl.className = '';
    } else if (ts.jarLowered && ts.o2 < 16) {
      vEl.textContent = 'Oxygen depleted — Extinguished!';
      vEl.className = 'neg';
    } else {
      vEl.textContent = 'Missing Heat — Click Ignite';
      vEl.className = '';
    }

    // Pedagogical note
    if (!ts.fuel) {
      LAB.$('tri-explain').innerHTML = 'Without a combustible <b>fuel</b> (the wax candle), combustion is impossible even with oxygen and heat. Click <b>Fuel</b> above to return the candle.';
    } else if (ts.jarLowered && !ts.burning) {
      LAB.$('tri-explain').innerHTML = 'Lowering the <b>glass bell jar</b> cut off fresh air. The candle consumed trapped <b>oxygen (O₂)</b> down from 21% to ~12% — below the level needed to support burning — so the flame went out and released grey <b>smoke</b>!';
    } else if (ts.jarLowered && ts.burning) {
      LAB.$('tri-explain').innerHTML = 'The bell jar seals off fresh air! Watch the live <b>Oxygen (O₂) %</b> fall as the candle burns the trapped oxygen — once it drops near 12%, the flame will shrink and extinguish.';
    } else if (!ts.burning) {
      LAB.$('tri-explain').innerHTML = 'Both <b>fuel</b> (wax) and <b>oxygen</b> (21% open air) are ready, but combustion also needs <b>heat</b> to reach ignition temperature. Press <b>Ignite candle</b>!';
    } else {
      LAB.$('tri-explain').innerHTML = 'Combustion needs all three sides of the <b>Fire Triangle</b>: <b>Fuel</b> (wax), <b>Oxygen</b> (air), and <b>Heat</b>. Click the <b>3D glass bell jar</b> to cut off oxygen and see what happens!';
    }

    var step = (ts.testedJar && ts.testedRelight) ? 3 : (ts.testedJar ? 2 : 1);
    LAB.steps('tri-steps', step);

    if (activeTab === 'triangle' && chipEl) {
      chipEl.textContent = 'O₂: ' + ts.o2.toFixed(1) + '% · ' + (ts.burning ? 'Burning' : 'Extinguished');
    }
  }

  function renderZonesTable() {
    var log = state.zones.log;
    if (!log.length) return '<span class="sub">No flame zones tested yet.</span>';
    var rows = log.map(function (r) {
      return '<tr><td>' + r.short + '</td><td><b>' + r.shortObs + '</b></td><td>' + r.temp + '</td></tr>';
    }).join('');
    return '<table><thead><tr><th>Zone</th><th>Glass Slide</th><th>Temp</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  function updateZonesUI() {
    var zs = state.zones;
    var info = ZONE_INFO[zs.selected];

    LAB.$('zone-name').textContent = info.name;
    LAB.$('zone-comb').textContent = info.comb;
    LAB.$('zone-temp').textContent = info.temp;
    LAB.$('zone-temp').className = info.cls;

    var obsEl = LAB.$('zone-obs');
    if (zs.holding) {
      obsEl.textContent = zs.dwell >= 0.75 ? info.obs : 'Holding glass slide in flame…';
      obsEl.className = zs.dwell >= 0.75 ? info.cls : '';
    } else if (zs.testedZones[zs.selected]) {
      obsEl.textContent = info.obs;
      obsEl.className = info.cls;
    } else {
      obsEl.textContent = 'Click Hold slide to test';
      obsEl.className = '';
    }

    LAB.$('zone-hold').textContent = zs.holding ? 'Withdraw glass slide' : 'Hold glass slide in zone';
    LAB.$('zone-table').innerHTML = renderZonesTable();
    LAB.$('zone-explain').innerHTML = info.note;

    var testedCount = Object.keys(zs.testedZones).length;
    var step = (zs.testedZones.middle && zs.testedZones.outer) ? 3 : (testedCount >= 1 ? 2 : 1);
    LAB.steps('zone-steps', step);

    if (activeTab === 'zones' && chipEl) {
      chipEl.textContent = info.short + ' (' + info.temp.split(' ')[0] + ') · ' + (zs.holding ? 'Testing slide' : 'Click tongs to test');
    }
  }

  function updateIgnitionUI() {
    var is = state.ign;
    var tdEl = LAB.$('ign-t-dry'), sdEl = LAB.$('ign-s-dry');
    var twEl = LAB.$('ign-t-wet'), swEl = LAB.$('ign-s-wet');

    tdEl.textContent = Math.round(is.tempDry) + ' °C';
    tdEl.className = is.tempDry >= 190 ? 'pos' : '';

    if (is.dryBurning) {
      sdEl.textContent = 'Caught fire! (> 233 °C)';
      sdEl.className = 'pos';
    } else if (is.tempDry > 150) {
      sdEl.textContent = 'Charring dark brown-black…';
      sdEl.className = 'pos';
    } else if (is.lit) {
      sdEl.textContent = 'Heating up rapidly…';
      sdEl.className = '';
    } else {
      sdEl.textContent = 'Room temperature';
      sdEl.className = '';
    }

    twEl.textContent = Math.round(is.tempWet) + ' °C';
    twEl.className = is.wetBoiling ? 'neg' : '';

    if (is.wetBoiling) {
      swEl.textContent = 'Water boiling at 100 °C — Cup unburnt!';
      swEl.className = 'neg';
    } else if (is.lit) {
      swEl.textContent = 'Conducting heat into water…';
      swEl.className = '';
    } else {
      swEl.textContent = 'Room temperature';
      swEl.className = '';
    }

    LAB.$('ign-start').textContent = is.lit ? 'Extinguish both spirit lamps' : 'Ignite both spirit lamps';
    LAB.$('ign-pause').disabled = !is.lit;
    LAB.$('ign-pause').textContent = is.paused ? 'Resume heating' : 'Pause heating';

    if (is.dryBurning && is.wetBoiling) {
      LAB.$('ign-explain').innerHTML = 'The <b>dry paper cup</b> reached its <b>ignition temperature (~233 °C)</b> and caught fire! Meanwhile, heat supplied to the <b>water-filled paper cup</b> passed continuously into the water by conduction, boiling the water at <b>100 °C</b> so the paper stayed well below 233 °C and <b>never burnt</b>!';
    } else if (is.lit) {
      LAB.$('ign-explain').innerHTML = 'Both spirit lamps supply heat equally. Watch the live temperatures: the <b>dry cup</b> climbs straight toward 233 °C while the <b>water-filled cup</b> transfers its heat into the water!';
    } else {
      LAB.$('ign-explain').innerHTML = '<b>Ignition temperature</b> is the lowest temperature at which a substance catches fire. Press <b>Ignite both spirit lamps</b> to compare a dry paper cup with one holding water!';
    }

    var step = (is.dryBurning && is.wetBoiling) ? 3 : (is.lit ? 2 : 1);
    LAB.steps('ign-steps', step);

    if (activeTab === 'ignition' && chipEl) {
      chipEl.textContent = 'Dry: ' + Math.round(is.tempDry) + ' °C  |  Water cup: ' + Math.round(is.tempWet) + ' °C';
    }
  }

  /* ───────────────────────── Animation Steps per Tab ───────────────────────── */
  function stepTriangle(dt) {
    var ts = state.tri;

    // Smooth bell jar elevation
    var targetY = ts.jarLowered ? 0.085 : 2.66;
    ts.jarY += (targetY - ts.jarY) * Math.min(1, dt * 6.5);
    triJarGroup.position.y = ts.jarY;

    // Candle fuel visibility
    triCandleGroup.visible = ts.fuel;
    if (!ts.fuel && ts.burning) {
      ts.burning = false;
      updateTriangleUI();
    }

    // Oxygen depletion when jar is lowered & candle is burning
    var jarSealed = ts.jarLowered && ts.jarY < 0.35;
    if (ts.burning && jarSealed) {
      ts.o2 = Math.max(12.0, ts.o2 - dt * 2.75);
      if (ts.o2 <= 12.05) {
        ts.o2 = 12.0;
        ts.burning = false;
        ts.ember = 1.0;
        ts.smokeTimer = 3.2;
      }
      updateTriangleUI();
    } else if (!ts.jarLowered && ts.o2 < 21.0) {
      ts.o2 = Math.min(21.0, ts.o2 + dt * 9.5);
      updateTriangleUI();
    }

    // Flame flicker & shrinkage as O2 falls below 16%
    if (ts.burning && ts.fuel) {
      triFlameGroup.visible = true;
      var o2Factor = LAB.clamp((ts.o2 - 12.0) / 5.0, 0.18, 1.0);
      var flick = 1 + Math.sin(clockT * 17) * 0.05 + Math.cos(clockT * 27) * 0.04;
      var wobble = Math.sin(clockT * 11) * 0.06 * (1.8 - o2Factor);
      triFlameGroup.scale.set(o2Factor * flick, o2Factor * (0.95 + flick * 0.08), o2Factor * flick);
      triFlameGroup.rotation.z = wobble;
      triFlameLight.intensity = 1.65 * o2Factor * flick;
    } else {
      triFlameGroup.visible = false;
      triFlameLight.intensity = 0;
    }

    // Glowing red wick ember fades out after extinction
    if (ts.ember > 0) {
      ts.ember = Math.max(0, ts.ember - dt * 0.45);
      triEmberMat.opacity = ts.ember;
    } else {
      triEmberMat.opacity = 0;
    }

    // Faint condensation inside lowered bell jar
    var mistTgt = (ts.jarLowered && ts.o2 < 18) ? LAB.clamp((18 - ts.o2) / 6 * 0.24, 0, 0.24) : 0;
    triJarMistMat.opacity += (mistTgt - triJarMistMat.opacity) * Math.min(1, dt * 4);

    // Rising translucent grey smoke wisps after extinguishing
    if (ts.smokeTimer > 0) ts.smokeTimer = Math.max(0, ts.smokeTimer - dt);
    var ceilingY = ts.jarLowered ? (ts.jarY + 2.48) : 4.6;
    for (var i = 0; i < triSmokePool.length; i++) {
      var p = triSmokePool[i];
      if (p.life > 0) {
        p.life -= dt;
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(clockT * 2.4 + p.phase) * 0.14) * dt;
        p.z += (p.vz + Math.cos(clockT * 2.1 + p.phase) * 0.14) * dt;
        if (p.y > ceilingY) {
          p.y = ceilingY;
          p.vy *= 0.2;
          p.vx += (Math.random() - 0.5) * 0.4 * dt;
        }
        var u = 1 - p.life / p.maxLife;
        var sc = 0.65 + u * 2.4;
        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.scale.set(sc, sc * 0.85, sc);
        p.mat.opacity = Math.sin(u * Math.PI) * 0.36;
        if (p.life <= 0) p.mesh.visible = false;
      } else if (ts.smokeTimer > 0 && ts.fuel && Math.random() < dt * 7.5) {
        p.life = 1.7 + Math.random() * 1.1;
        p.maxLife = p.life;
        p.x = (Math.random() - 0.5) * 0.04;
        p.y = 1.84;
        p.z = (Math.random() - 0.5) * 0.04;
        p.vx = (Math.random() - 0.5) * 0.10;
        p.vy = 0.52 + Math.random() * 0.24;
        p.vz = (Math.random() - 0.5) * 0.10;
        p.mesh.visible = true;
      }
    }

    var haloTgt = hoveredJar ? 0.72 : 0;
    triJarHaloMat.opacity += (haloTgt - triJarHaloMat.opacity) * Math.min(1, dt * 10);
  }

  function stepZones(dt) {
    var zs = state.zones;
    var info = ZONE_INFO[zs.selected];

    // Gentle organic candle flame flicker on all 3 layers
    var f1 = 1 + Math.sin(clockT * 14) * 0.03 + Math.cos(clockT * 23) * 0.02;
    var sw = Math.sin(clockT * 7.5) * 0.025;
    zoneOuterMesh.scale.set(f1, 0.98 + f1 * 0.03, f1);
    zoneOuterMesh.rotation.z = sw;
    zoneMidMesh.scale.set(f1, 0.98 + f1 * 0.04, f1);
    zoneMidMesh.rotation.z = sw * 0.85;
    zoneInnerMesh.scale.set(1, 0.98 + f1 * 0.02, 1);
    zoneLight.intensity = 1.75 * f1;

    // Move target zone ring smoothly to chosen zone height
    zoneRingMesh.position.y += (info.y - zoneRingMesh.position.y) * Math.min(1, dt * 9);
    var rCol = zs.selected === 'outer' ? 0x38bdf8 : (zs.selected === 'middle' ? 0xffc20e : 0x64748b);
    zoneRingMat.color.setHex(rCol);

    // Glide tongs & glass slide horizontally into selected zone height
    var tgtX = zs.holding ? 0.0 : 1.78;
    var tgtY = info.y;
    zs.slideX += (tgtX - zs.slideX) * Math.min(1, dt * 6.0);
    zs.slideY += (tgtY - zs.slideY) * Math.min(1, dt * 7.5);
    tongsGroup.position.set(zs.slideX, zs.slideY, 0);

    // When glass slide is centered inside the flame, accumulate zone-specific effect!
    var inFlame = zs.holding && Math.abs(zs.slideX) < 0.22;
    if (inFlame) {
      zs.dwell = Math.min(1, zs.dwell + dt * 0.58);
      if (zs.selected === 'middle') {
        zs.sootAmt = Math.min(1, zs.sootAmt + dt * 0.52);
        zs.heatGlow = Math.max(0, zs.heatGlow - dt * 1.5);
      } else if (zs.selected === 'outer') {
        zs.heatGlow = Math.min(1, zs.heatGlow + dt * 0.85);
      } else {
        zs.waxAmt = Math.min(1, zs.waxAmt + dt * 0.52);
        zs.heatGlow = Math.max(0, zs.heatGlow - dt * 1.5);
      }

      if (zs.dwell >= 0.78 && !zs.testedZones[zs.selected]) {
        zs.testedZones[zs.selected] = true;
        var exists = zs.log.some(function (r) { return r.key === zs.selected; });
        if (!exists) {
          zs.log.unshift({ key: zs.selected, short: info.short, shortObs: info.shortObs, temp: info.temp.split(' ')[0] });
        }
        updateZonesUI();
      }
    } else {
      zs.heatGlow = Math.max(0, zs.heatGlow - dt * 1.2);
    }

    slideHeatMat.opacity = zs.heatGlow * 0.42;

    var slideKey = Math.round(zs.sootAmt * 30) + ':' + Math.round(zs.waxAmt * 30);
    if (slideKey !== lastSlideKey) {
      paintGlassSlide(zs.sootAmt, zs.waxAmt);
      lastSlideKey = slideKey;
    }

    var haloTgt = hoveredTongs ? 0.80 : 0;
    tongsHaloMat.opacity += (haloTgt - tongsHaloMat.opacity) * Math.min(1, dt * 10);
  }

  function stepIgnition(dt) {
    var is = state.ign;
    var activeHeat = is.lit && !is.paused;

    // Smoothly flare up when actively burning, and sputter/fizzle out when paused or extinguished!
    if (activeHeat) {
      is.lampFlameScale = Math.min(1.0, is.lampFlameScale + dt * 4.8);
    } else {
      is.lampFlameScale = Math.max(0.0, is.lampFlameScale - dt * 2.6);
    }

    var fs = is.lampFlameScale;
    var showFlame = fs > 0.02;
    ignLampFlameL.visible = showFlame;
    ignLampFlameR.visible = showFlame;
    if (showFlame) {
      var sputter = activeHeat ? 0 : Math.sin(clockT * 42) * 0.14 * fs;
      var fl = (1 + Math.sin(clockT * 18) * 0.06 + Math.cos(clockT * 29) * 0.04 + sputter);
      var sx = Math.max(0.04, fs * fl);
      var sy = Math.max(0.04, fs * (0.96 + fl * 0.06));
      ignLampFlameL.scale.set(sx, sy, sx);
      ignLampFlameR.scale.set(sx, sy, sx);
      ignLightL.intensity = 1.25 * fs * fl;
      ignLightR.intensity = 1.25 * fs * fl;
    } else {
      ignLightL.intensity = 0;
      ignLightR.intensity = 0;
    }

    // Fizzle-out smoke wisps rising off both spirit lamp wicks on pause/extinguish
    if (is.lampSmokeTimer > 0) is.lampSmokeTimer = Math.max(0, is.lampSmokeTimer - dt);
    for (var lsi = 0; lsi < lampSmokePool.length; lsi++) {
      var lp = lampSmokePool[lsi];
      if (lp.life > 0) {
        lp.life -= dt;
        lp.y += lp.vy * dt;
        lp.x += lp.vx * dt;
        lp.z += lp.vz * dt;
        var lu = 1 - lp.life / lp.maxLife;
        var lsc = 0.20 + lu * 0.42;
        lp.mesh.position.set(lp.x, lp.y, lp.z);
        lp.mesh.scale.set(lsc, lsc, 1);
        lp.mat.rotation = lp.rot + lu * 0.7;
        lp.mat.opacity = Math.sin(lu * Math.PI) * 0.56;
        if (lp.life <= 0) lp.mesh.visible = false;
      } else if (is.lampSmokeTimer > 0 && !activeHeat && Math.random() < dt * 10) {
        lp.life = 0.85 + Math.random() * 0.55;
        lp.maxLife = lp.life;
        lp.x = lp.baseX + (Math.random() - 0.5) * 0.06;
        lp.y = 1.09;
        lp.z = (Math.random() - 0.5) * 0.06;
        lp.vx = (Math.random() - 0.5) * 0.14;
        lp.vy = 0.48 + Math.random() * 0.24;
        lp.vz = (Math.random() - 0.5) * 0.14;
        lp.mesh.visible = true;
      }
    }

    // Hover highlight on clickable 3D spirit lamps when unlit or paused
    var lampGlowTgt = (hoveredLamp && !activeHeat) ? 0.82 : 0;
    ignLampHaloMats.forEach(function (hm) {
      hm.opacity += (lampGlowTgt - hm.opacity) * Math.min(1, dt * 12);
    });

    if (activeHeat) {
      // Left Dry Paper Cup rockets smoothly past 233 C ignition temp!
      if (is.tempDry < 268) {
        is.tempDry = Math.min(268, is.tempDry + dt * 36.0);
      }
      if (is.tempDry >= 145) {
        is.dryChar = LAB.clamp((is.tempDry - 145) / 100, 0, 1);
      }
      if (is.tempDry >= 233) {
        is.dryBurning = true;
      }

      // Right Water-Filled Paper Cup rises toward 100 C and plateaus cleanly as water boils!
      if (is.tempWet < 100.0) {
        is.tempWet = Math.min(100.0, is.tempWet + dt * 15.5);
      }
      if (is.tempWet >= 99.2) {
        is.wetBoiling = true;
      }

      updateIgnitionUI();
    } else if (!is.lit) {
      // Gentle cool down when extinguished
      var changed = false;
      if (is.tempDry > 25) { is.tempDry = Math.max(25, is.tempDry - dt * 28); changed = true; }
      if (is.tempWet > 25) { is.tempWet = Math.max(25, is.tempWet - dt * 22); changed = true; }
      if (is.tempDry < 200) is.dryBurning = false;
      if (is.tempWet < 95) is.wetBoiling = false;
      if (changed) updateIgnitionUI();
    }

    // Repaint dry paper cup texture as charring grows
    var charStep = Math.round(is.dryChar * 24);
    if (charStep !== lastDryCharStep) {
      paintPaperCup(dryCupCanvas, dryCupTex, is.dryChar, false);
      lastDryCharStep = charStep;
    }

    // Organic multi-layered Dry Paper Cup flames + drifting glowing embers!
    dryFireGroup.visible = is.dryBurning;
    if (is.dryBurning) {
      var ff = 1 + Math.sin(clockT * 15) * 0.07 + Math.cos(clockT * 24) * 0.05;
      dryFireLight.intensity = 2.1 * ff;
      for (var fi = 0; fi < dryFlameSprites.length; fi++) {
        var f = dryFlameSprites[fi];
        var t = clockT * f.spd + f.ph;
        var stretch = 0.90 + Math.sin(t) * 0.12 + Math.cos(t * 1.63) * 0.06;
        var pinch   = 0.94 + Math.cos(t * 1.15) * 0.07;
        f.sprite.scale.set(f.sx * pinch, f.sy * stretch, 1);
        f.sprite.position.set(
          f.bx + Math.sin(t * 0.72) * 0.032,
          f.by + Math.sin(t * 1.1) * 0.02,
          f.bz + Math.cos(t * 0.65) * 0.025
        );
        f.mat.rotation = f.tilt + Math.sin(t * 0.85) * 0.12;
        f.mat.opacity = LAB.clamp(f.baseOp * (0.88 + Math.sin(t * 1.4) * 0.12), 0.5, 1.0);
      }
    } else {
      dryFireLight.intensity = 0;
    }

    // Drifting glowing orange ember sparks rising from the burning paper cup
    for (var ei = 0; ei < dryEmberPool.length; ei++) {
      var ep = dryEmberPool[ei];
      if (ep.life > 0) {
        ep.life -= dt;
        ep.y += ep.vy * dt;
        ep.x += (ep.vx + Math.sin(clockT * 4.5 + ep.ph) * 0.22) * dt;
        ep.z += (ep.vz + Math.cos(clockT * 4.1 + ep.ph) * 0.22) * dt;
        var eu = 1 - ep.life / ep.maxLife;
        var esc = Math.max(0.15, (1 - eu * 0.75) * (0.85 + Math.sin(clockT * 22 + ep.ph) * 0.25));
        ep.mesh.position.set(ep.x, ep.y, ep.z);
        ep.mesh.scale.set(esc, esc, esc);
        ep.mat.opacity = Math.sin(eu * Math.PI) * 0.95;
        if (ep.life <= 0) ep.mesh.visible = false;
      } else if (is.dryBurning && Math.random() < dt * 9) {
        ep.life = 0.75 + Math.random() * 0.65;
        ep.maxLife = ep.life;
        ep.x = -1.92 + (Math.random() - 0.5) * 0.34;
        ep.y = 2.65 + Math.random() * 0.25;
        ep.z = (Math.random() - 0.5) * 0.34;
        ep.vx = (Math.random() - 0.5) * 0.18;
        ep.vy = 1.05 + Math.random() * 0.65;
        ep.vz = (Math.random() - 0.5) * 0.18;
        ep.mesh.visible = true;
      }
    }

    // Soft wispy smoke sprites rising from burning dry paper cup
    for (var si = 0; si < drySmokePool.length; si++) {
      var sp = drySmokePool[si];
      if (sp.life > 0) {
        sp.life -= dt;
        sp.y += sp.vy * dt;
        sp.x += (sp.vx + Math.sin(clockT * 1.9 + si) * 0.14) * dt;
        sp.z += sp.vz * dt;
        var su = 1 - sp.life / sp.maxLife;
        var ssc = 0.42 + su * 1.15;
        sp.mesh.position.set(sp.x, sp.y, sp.z);
        sp.mesh.scale.set(ssc, ssc * 0.92, 1);
        sp.mat.rotation = sp.rot + su * sp.rSpd;
        sp.mat.opacity = Math.sin(su * Math.PI) * 0.42;
        if (sp.life <= 0) sp.mesh.visible = false;
      } else if (is.dryBurning && Math.random() < dt * 6.5) {
        sp.life = 1.4 + Math.random() * 0.9;
        sp.maxLife = sp.life;
        sp.x = -1.92 + (Math.random() - 0.5) * 0.22;
        sp.y = 3.12;
        sp.z = (Math.random() - 0.5) * 0.22;
        sp.vx = (Math.random() - 0.5) * 0.20;
        sp.vy = 0.82 + Math.random() * 0.36;
        sp.vz = (Math.random() - 0.5) * 0.20;
        sp.mesh.visible = true;
      }
    }

    // Boiling water bubbles & soft wispy white steam on the Water-Filled Paper Cup!
    for (var bi = 0; bi < wetBubbles.length; bi++) {
      var b = wetBubbles[bi];
      if (is.wetBoiling && !is.paused) {
        b.mesh.visible = true;
        b.y += b.spd * dt;
        if (b.y > 2.31) b.y = 1.71;
        b.mesh.position.set(1.92 + Math.cos(b.ang + clockT * 2) * b.rad, b.y, Math.sin(b.ang + clockT * 2) * b.rad);
      } else {
        b.mesh.visible = false;
      }
    }

    for (var ti = 0; ti < wetSteamPool.length; ti++) {
      var wp = wetSteamPool[ti];
      if (wp.life > 0) {
        wp.life -= dt;
        wp.y += wp.vy * dt;
        wp.x += (wp.vx + Math.sin(clockT * 1.6 + ti) * 0.10) * dt;
        wp.z += wp.vz * dt;
        var wu = 1 - wp.life / wp.maxLife;
        var wsc = 0.38 + wu * 1.05;
        wp.mesh.position.set(wp.x, wp.y, wp.z);
        wp.mesh.scale.set(wsc, wsc * 0.92, 1);
        wp.mat.rotation = wp.rot + wu * wp.rSpd;
        wp.mat.opacity = Math.sin(wu * Math.PI) * 0.56;
        if (wp.life <= 0) wp.mesh.visible = false;
      } else if (is.wetBoiling && !is.paused && Math.random() < dt * 8) {
        wp.life = 1.4 + Math.random() * 0.8;
        wp.maxLife = wp.life;
        wp.x = 1.92 + (Math.random() - 0.5) * 0.32;
        wp.y = 2.40;
        wp.z = (Math.random() - 0.5) * 0.32;
        wp.vx = (Math.random() - 0.5) * 0.15;
        wp.vy = 0.72 + Math.random() * 0.32;
        wp.vz = (Math.random() - 0.5) * 0.15;
        wp.mesh.visible = true;
      }
    }
  }

  /* ───────────────────────── Camera, Raycasting & Pointer Controls ───────────────────────── */
  function applyCamPreset(tabKey, immediate) {
    var p = CAM_PRESETS[tabKey] || CAM_PRESETS.triangle;
    cam.tTheta = p.theta;
    cam.tPhi = p.phi;
    cam.tRadius = p.radius;
    cam.tTx = p.tx;
    cam.tTy = p.ty;
    if (immediate) {
      cam.theta = p.theta;
      cam.phi = p.phi;
      cam.radius = p.radius;
      cam.tx = p.tx;
      cam.ty = p.ty;
    }
  }

  function updateCamera(dt) {
    var k = Math.min(1, dt * 10);
    cam.theta  += (cam.tTheta  - cam.theta)  * k;
    cam.phi    += (cam.tPhi    - cam.phi)    * k;
    cam.radius += (cam.tRadius - cam.radius) * k;
    cam.tx     += (cam.tTx     - cam.tx)     * k;
    cam.ty     += (cam.tTy     - cam.ty)     * k;

    targetVec.set(cam.tx, cam.ty, 0);
    var sp = Math.sin(cam.phi);
    camera.position.set(
      cam.tx + cam.radius * sp * Math.sin(cam.theta),
      cam.ty + cam.radius * Math.cos(cam.phi),
      cam.radius * sp * Math.cos(cam.theta)
    );
    camera.lookAt(targetVec);
  }

  function raycastStage(clientX, clientY) {
    if (!canvas3d || !camera) return null;
    var rect = canvas3d.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);

    if (activeTab === 'triangle' && triJarGroup) {
      if (raycaster.intersectObject(triJarGroup, true).length > 0) return 'jar';
    } else if (activeTab === 'zones' && tongsGroup) {
      if (raycaster.intersectObject(tongsGroup, true).length > 0) return 'tongs';
    } else if (activeTab === 'ignition' && ignLampPickGroups.length) {
      if (raycaster.intersectObjects(ignLampPickGroups, true).length > 0) return 'spiritLamp';
    }
    return null;
  }

  function toggleBellJar() {
    var ts = state.tri;
    ts.jarLowered = !ts.jarLowered;
    if (ts.jarLowered) ts.testedJar = true;
    updateTriangleUI();
  }

  function toggleHoldSlide() {
    var zs = state.zones;
    zs.holding = !zs.holding;
    if (zs.holding) zs.dwell = 0;
    updateZonesUI();
  }

  function wirePointerControls() {
    canvas3d.addEventListener('pointerdown', function (ev) {
      activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      try { canvas3d.setPointerCapture(ev.pointerId); } catch (e) {}

      var ids = Object.keys(activePointers);
      if (ids.length === 2) {
        var p0 = activePointers[ids[0]], p1 = activePointers[ids[1]];
        pinchDist0 = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        pointerMode = 'pinch';
        return;
      }
      downPos.x = ev.clientX;
      downPos.y = ev.clientY;
      lastPtr.x = ev.clientX;
      lastPtr.y = ev.clientY;
      var hit = raycastStage(ev.clientX, ev.clientY);
      pointerMode = hit ? 'clickCandidate' : 'orbit';
    });

    canvas3d.addEventListener('pointermove', function (ev) {
      if (activePointers[ev.pointerId]) {
        activePointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      }
      var ids = Object.keys(activePointers);
      if (ids.length === 2 && pointerMode === 'pinch') {
        var p0 = activePointers[ids[0]], p1 = activePointers[ids[1]];
        var dist = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        if (pinchDist0 > 0) {
          cam.tRadius = LAB.clamp(cam.tRadius * (pinchDist0 / dist), 4.0, 13.5);
          pinchDist0 = dist;
        }
        return;
      }

      if (pointerMode === 'clickCandidate') {
        if (Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) > 7) {
          pointerMode = 'orbit';
        }
      }

      if (pointerMode === 'orbit') {
        var dx = ev.clientX - lastPtr.x;
        var dy = ev.clientY - lastPtr.y;
        lastPtr.x = ev.clientX;
        lastPtr.y = ev.clientY;
        cam.tTheta = LAB.clamp(cam.tTheta - dx * 0.0075, -1.25, 1.25);
        cam.tPhi   = LAB.clamp(cam.tPhi   - dy * 0.0065,  0.55, 1.48);
        return;
      }

      var hit = raycastStage(ev.clientX, ev.clientY);
      hoveredJar   = (hit === 'jar');
      hoveredTongs = (hit === 'tongs');
      hoveredLamp  = (hit === 'spiritLamp');
      canvas3d.style.cursor = hit ? 'pointer' : 'grab';
    });

    function onUp(ev) {
      if (pointerMode === 'clickCandidate') {
        var hit = raycastStage(ev.clientX, ev.clientY);
        if (hit === 'jar') toggleBellJar();
        else if (hit === 'tongs') toggleHoldSlide();
        else if (hit === 'spiritLamp') {
          state.ign.lit = true;
          state.ign.paused = false;
          state.ign.lampSmokeTimer = 0;
          updateIgnitionUI();
        }
      }
      delete activePointers[ev.pointerId];
      try { canvas3d.releasePointerCapture(ev.pointerId); } catch (e) {}
      if (Object.keys(activePointers).length === 0) pointerMode = null;
    }
    canvas3d.addEventListener('pointerup', onUp);
    canvas3d.addEventListener('pointercancel', onUp);

    canvas3d.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      cam.tRadius = LAB.clamp(cam.tRadius + ev.deltaY * 0.0055, 4.0, 13.5);
    }, { passive: false });
  }

  /* ───────────────────────── Shared Renderer Initialization ───────────────────────── */
  function resize3D() {
    if (!canvas3d || !renderer || !camera) return;
    var r = canvas3d.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
  }

  function init3DOnce() {
    if (initialized3D) return;
    initialized3D = true;

    canvas3d = LAB.$('c-lab3d');
    chipEl = LAB.$('lab3d-chip');
    toolsEl = LAB.$('lab3d-tools');

    renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    } else if ('outputEncoding' in renderer && THREE.sRGBEncoding) {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeaf0f7);
    scene.fog = new THREE.Fog(0xeaf0f7, 16, 30);

    camera = new THREE.PerspectiveCamera(36, 1.35, 0.1, 60);

    // Bright minimal studio lighting
    var hemi = new THREE.HemisphereLight(0xf8fbff, 0xbfa98e, 0.72);
    scene.add(hemi);

    var key = new THREE.DirectionalLight(0xfff9f0, 1.25);
    key.position.set(4.8, 7.6, 5.4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 24;
    key.shadow.camera.left = -5.5;
    key.shadow.camera.right = 5.5;
    key.shadow.camera.top = 5.5;
    key.shadow.camera.bottom = -4.5;
    key.shadow.bias = -0.0005;
    scene.add(key);

    var fill = new THREE.DirectionalLight(0xd8e8ff, 0.50);
    fill.position.set(-5.2, 4.4, 3.2);
    scene.add(fill);

    var rim = new THREE.DirectionalLight(0xffffff, 0.34);
    rim.position.set(0.5, 4.0, -5.5);
    scene.add(rim);

    // Load Nano Banana PBR textures with clean fallbacks
    var woodPair    = loadTexturePair('textures/wood-albedo.jpg', makeFallbackWood, 2, 1);
    var ceramicPair = loadTexturePair('textures/ceramic-albedo.jpg', makeFallbackCeramic, 1, 1);
    var wallPair    = loadTexturePair('textures/wall-albedo.jpg', makeFallbackWall, 3, 2);

    // Load fibrous Nano Banana paper texture for paper cups in Tab 3
    var pImg = new Image();
    pImg.crossOrigin = 'anonymous';
    pImg.onload = function () {
      paperImg = pImg;
      paintPaperCup(dryCupCanvas, dryCupTex, state.ign.dryChar, false);
      paintPaperCup(wetCupCanvas, wetCupTex, 0, true);
    };
    pImg.src = 'textures/paper-albedo.jpg';

    scene.add(buildStudioBackdrop(wallPair));
    scene.add(buildWoodenTable(woodPair));

    triangleGroup = buildTriangleScene(ceramicPair);
    zonesGroup    = buildZonesScene();
    ignitionGroup = buildIgnitionScene();
    scene.add(triangleGroup);
    scene.add(zonesGroup);
    scene.add(ignitionGroup);

    wirePointerControls();
    LAB.$('btn-reset-view').addEventListener('click', function () {
      applyCamPreset(activeTab, false);
    });

    if (window.ResizeObserver) {
      new ResizeObserver(resize3D).observe(canvas3d);
    } else {
      window.addEventListener('resize', resize3D);
    }

    applyCamPreset('triangle', true);
    resize3D();
  }

  /* ───────────────────────── Main Animation Loop ───────────────────────── */
  function step3D(dt) {
    if (!initialized3D) return;
    clockT += dt;

    if (activeTab === 'triangle') stepTriangle(dt);
    else if (activeTab === 'zones') stepZones(dt);
    else if (activeTab === 'ignition') stepIgnition(dt);

    updateCamera(dt);
    renderer.render(scene, camera);
  }

  /* ───────────────────────── Tab Switching & Wiring ───────────────────────── */
  function activateTab(tabKey) {
    init3DOnce();
    activeTab = tabKey;

    var stage = LAB.$('stage-' + tabKey);
    if (stage && canvas3d.parentNode !== stage) {
      stage.insertBefore(canvas3d, stage.firstChild);
      stage.appendChild(chipEl);
      stage.appendChild(toolsEl);
    }

    triangleGroup.visible = (tabKey === 'triangle');
    zonesGroup.visible    = (tabKey === 'zones');
    ignitionGroup.visible = (tabKey === 'ignition');

    applyCamPreset(tabKey, false);
    if (tabKey === 'triangle') updateTriangleUI();
    else if (tabKey === 'zones') updateZonesUI();
    else updateIgnitionUI();

    resize3D();
  }

  function wireTriangleControls() {
    LAB.$('tri-tog-fuel').addEventListener('click', function () {
      state.tri.fuel = !state.tri.fuel;
      if (!state.tri.fuel) state.tri.burning = false;
      updateTriangleUI();
    });

    LAB.$('tri-tog-oxy').addEventListener('click', toggleBellJar);

    LAB.$('tri-tog-heat').addEventListener('click', function () {
      var ts = state.tri;
      if (ts.burning) {
        ts.burning = false;
        ts.ember = 0.9;
        ts.smokeTimer = 2.0;
      } else if (ts.fuel && (!ts.jarLowered || ts.o2 > 16)) {
        ts.burning = true;
        if (ts.testedJar) ts.testedRelight = true;
      }
      updateTriangleUI();
    });

    LAB.$('tri-jar-btn').addEventListener('click', toggleBellJar);

    LAB.$('tri-ignite').addEventListener('click', function () {
      var ts = state.tri;
      if (!ts.fuel) return;
      if (ts.jarLowered) {
        ts.jarLowered = false;
        ts.o2 = 21.0;
      }
      ts.burning = true;
      ts.smokeTimer = 0;
      if (ts.testedJar) ts.testedRelight = true;
      updateTriangleUI();
    });

    LAB.$('tri-reset').addEventListener('click', function () {
      var ts = state.tri;
      ts.fuel = true;
      ts.jarLowered = false;
      ts.burning = true;
      ts.o2 = 21.0;
      ts.ember = 0;
      ts.smokeTimer = 0;
      ts.testedJar = false;
      ts.testedRelight = false;
      applyCamPreset('triangle', false);
      updateTriangleUI();
    });
  }

  function wireZonesControls() {
    setZoneSeg = LAB.seg('zone-sel', function (v) {
      state.zones.selected = v;
      state.zones.dwell = 0;
      updateZonesUI();
    });

    LAB.$('zone-hold').addEventListener('click', toggleHoldSlide);

    LAB.$('zone-clean').addEventListener('click', function () {
      state.zones.sootAmt = 0;
      state.zones.waxAmt = 0;
      state.zones.heatGlow = 0;
      state.zones.dwell = 0;
      lastSlideKey = '';
      paintGlassSlide(0, 0);
      updateZonesUI();
    });

    LAB.$('zone-reset').addEventListener('click', function () {
      var zs = state.zones;
      zs.selected = 'outer';
      zs.holding = false;
      zs.dwell = 0;
      zs.sootAmt = 0;
      zs.waxAmt = 0;
      zs.heatGlow = 0;
      zs.testedZones = {};
      zs.log = [];
      lastSlideKey = '';
      paintGlassSlide(0, 0);
      if (setZoneSeg) setZoneSeg('outer', true);
      applyCamPreset('zones', false);
      updateZonesUI();
    });
  }

  function wireIgnitionControls() {
    LAB.$('ign-start').addEventListener('click', function () {
      var is = state.ign;
      is.lit = !is.lit;
      if (is.lit) {
        is.paused = false;
        is.lampSmokeTimer = 0;
      } else {
        is.lampSmokeTimer = 1.6;
      }
      updateIgnitionUI();
    });

    LAB.$('ign-pause').addEventListener('click', function () {
      if (!state.ign.lit) return;
      state.ign.paused = !state.ign.paused;
      if (state.ign.paused) {
        state.ign.lampSmokeTimer = 1.6;
      } else {
        state.ign.lampSmokeTimer = 0;
      }
      updateIgnitionUI();
    });

    LAB.$('ign-reset').addEventListener('click', function () {
      var is = state.ign;
      is.lit = false;
      is.paused = false;
      is.lampFlameScale = 0;
      is.lampSmokeTimer = 0;
      is.tempDry = 25.0;
      is.tempWet = 25.0;
      is.dryChar = 0;
      is.dryBurning = false;
      is.wetBoiling = false;
      lastDryCharStep = -1;
      paintPaperCup(dryCupCanvas, dryCupTex, 0, false);
      paintPaperCup(wetCupCanvas, wetCupTex, 0, true);
      applyCamPreset('ignition', false);
      updateIgnitionUI();
    });
  }

  /* ───────────────────────── Register 3 Top Tabs with kit main.js ───────────────────────── */
  LAB.register('triangle', {
    init: function () {
      init3DOnce();
      wireTriangleControls();
      updateTriangleUI();
    },
    show: function () {
      activateTab('triangle');
    },
    frame: function (dt) {
      step3D(dt);
    }
  });

  LAB.register('zones', {
    init: function () {
      init3DOnce();
      wireZonesControls();
      updateZonesUI();
    },
    show: function () {
      activateTab('zones');
    },
    frame: function (dt) {
      step3D(dt);
    }
  });

  LAB.register('ignition', {
    init: function () {
      init3DOnce();
      wireIgnitionControls();
      updateIgnitionUI();
    },
    show: function () {
      activateTab('ignition');
    },
    frame: function (dt) {
      step3D(dt);
    }
  });
})();
